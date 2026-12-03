/** Empty or invalid values fall back to localhost so the build never fails on a blank env var. */
function resolveSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return "http://localhost:3000";
  try {
    return new URL(raw).origin;
  } catch {
    return "http://localhost:3000";
  }
}
export const siteUrl = resolveSiteUrl();
