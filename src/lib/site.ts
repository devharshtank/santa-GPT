const DEFAULT_SITE_URL = "https://santaagpt.vercel.app";

/** Public support link. NEXT_PUBLIC_BUYMEACOFFEE_URL overrides it. */
export const COFFEE_URL = process.env.NEXT_PUBLIC_BUYMEACOFFEE_URL || "https://buymeacoffee.com/devharshtank";

/** Empty or invalid values fall back to localhost so the build never fails on a blank env var. */
function resolveSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return DEFAULT_SITE_URL;
  try {
    return new URL(raw).origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}
export const siteUrl = resolveSiteUrl();
