import { recommendationResultSchema, type RecommendationResult } from "./schemas";

export class ApiError extends Error {}

/** Posts to an API route and validates the response before it reaches the UI. */
export async function callApi(path: string, body: unknown): Promise<RecommendationResult> {
  let res: Response;
  try {
    res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Network error. Check your connection and try again.");
  }
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    const detail = json?.issues?.[0]?.message;
    throw new ApiError(detail ? `${json.error} ${detail}` : (json?.error ?? "Request failed."));
  }
  const parsed = recommendationResultSchema.safeParse(json);
  if (!parsed.success) throw new ApiError("Received an unexpected response from the server.");
  return parsed.data;
}
