import type { NextRequest } from "next/server";
import { runTask } from "@/lib/ai/service";
import { moreLikeThisRequestSchema } from "@/lib/schemas";
import { handle } from "@/lib/server/http";

export const runtime = "nodejs";
export const maxDuration = 60;

export function POST(req: NextRequest) {
  return handle(req, "more-like-this", { max: 20, windowMs: 60 * 60_000 }, moreLikeThisRequestSchema, (i) =>
    runTask(i.profile, { kind: "more-like-this", liked: i.likedGift }, i.previousGifts),
  );
}
