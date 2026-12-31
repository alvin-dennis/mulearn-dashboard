/**
 * Hosts the Next.js image optimizer may fetch from. Shared by `next.config.ts`
 * and `RemoteImage`, so the two can't drift apart.
 */
export const OPTIMIZED_IMAGE_HOSTS = [
  "mulearn.org",
  "dev.mulearn.org",
  "app.mulearn.org",
  "staging.app.mulearn.org",
  "media.mulearn.org",
  "media-dev.mulearn.org",
  "s3.ap-south-1.amazonaws.com",
] as const;

const OPTIMIZED_HOSTS: ReadonlySet<string> = new Set(OPTIMIZED_IMAGE_HOSTS);

export type ImageSourceKind = "optimized" | "direct" | "invalid";

/**
 * How an image address can be rendered:
 * - `optimized`: local file or known host, safe for the optimizer
 * - `direct`: loadable, but only by the browser itself
 * - `invalid`: `next/image` would throw, so show a fallback
 */
export function classifyImageSource(src: string): ImageSourceKind {
  if (src.startsWith("/") && !src.startsWith("//")) return "optimized";
  try {
    const url = new URL(src);
    if (url.protocol === "https:" && OPTIMIZED_HOSTS.has(url.hostname)) {
      return "optimized";
    }
    return ["https:", "http:", "blob:", "data:"].includes(url.protocol)
      ? "direct"
      : "invalid";
  } catch {
    return "invalid";
  }
}
