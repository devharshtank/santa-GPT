import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import type { z } from "zod";
import { AiServiceError } from "../ai/provider";
import { rateLimit } from "./rateLimit";

const MAX_BODY_BYTES = 30_000;

/** Shared route wrapper: rate limit, body size, validation, error mapping. */
export async function handle<S extends z.ZodType>(
  req: NextRequest,
  bucket: string,
  limit: { max: number; windowMs: number },
  schema: S,
  run: (input: z.infer<S>) => Promise<unknown>,
): Promise<NextResponse> {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rl = rateLimit(`${bucket}:${ip}`, limit.max, limit.windowMs);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a bit and try again." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } },
    );
  }

  let body: unknown;
  try {
    const text = await req.text();
    if (text.length > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "Request is too large." }, { status: 413 });
    }
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid input.",
        issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
      },
      { status: 400 },
    );
  }

  try {
    return NextResponse.json(await run(parsed.data));
  } catch (err) {
    if (err instanceof AiServiceError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
    }
    console.error("[api] unexpected error:", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
