import { track } from "@vercel/analytics";

type EventName = "quest_started" | "gifts_generated" | "gift_opened" | "card_shared" | "results_shared";

/** Fire-and-forget event. Sends no personal data, only the event name and an optional kind. */
export function trackEvent(name: EventName, kind?: string) {
  try {
    track(name, kind ? { kind } : undefined);
  } catch {
    // analytics must never break the game
  }
}
