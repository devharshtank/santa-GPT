import type { NextRequest } from "next/server";
import { runTask } from "@/lib/ai/service";
import { refineRequestSchema } from "@/lib/schemas";
import { handle } from "@/lib/server/http";

export const runtime = "nodejs";
export const maxDuration = 60;

export function POST(req: NextRequest) {
  return handle(req, "refine", { max: 15, windowMs: 60 * 60_000 }, refineRequestSchema, (i) =>
    runTask(i.profile, { kind: "refine", instruction: i.instruction, history: i.history }, i.previousGifts),
  );
}
