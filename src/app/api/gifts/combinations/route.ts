import type { NextRequest } from "next/server";
import { runTask } from "@/lib/ai/service";
import { combinationsRequestSchema } from "@/lib/schemas";
import { handle } from "@/lib/server/http";

export const runtime = "nodejs";
export const maxDuration = 60;

export function POST(req: NextRequest) {
  return handle(req, "combinations", { max: 15, windowMs: 60 * 60_000 }, combinationsRequestSchema, (i) =>
    runTask(i.profile, { kind: "combinations", preferredGifts: i.preferredGifts }, i.previousGifts),
  );
}
