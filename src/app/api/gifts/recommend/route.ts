import type { NextRequest } from "next/server";
import { runTask } from "@/lib/ai/service";
import { recommendRequestSchema } from "@/lib/schemas";
import { handle } from "@/lib/server/http";

export const runtime = "nodejs";
export const maxDuration = 60;

export function POST(req: NextRequest) {
  return handle(req, "recommend", { max: 20, windowMs: 60 * 60_000 }, recommendRequestSchema, (i) =>
    runTask(i.profile, { kind: "recommend", mode: i.mode }, i.previousGifts, { skipCache: i.fresh }),
  );
}
