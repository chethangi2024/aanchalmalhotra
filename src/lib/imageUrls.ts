/**
 * Shared pure URL helpers for local static image assets.
 * Ensures paths with spaces, double spaces, commas, or accented UTF-8 characters (e.g. "Orléans")
 * are percent-encoded per segment so Next.js 16 production `/_next/image` and CDNs always return 200 OK.
 */

export function normalizeLocalAssetPath(src: string): string {
  if (!src || !src.startsWith("/")) return src;
  return src
    .split("/")
    .map((segment, idx) => {
      if (idx === 0 || !segment) return "";
      try {
        return decodeURIComponent(segment);
      } catch {
        return segment;
      }
    })
    .join("/");
}

export function encodeStaticAssetUrl(src: string): string {
  if (!src || !src.startsWith("/") || src.startsWith("/_next/")) return src;
  const normalized = normalizeLocalAssetPath(src);
  return normalized
    .split("/")
    .map((segment, idx) => (idx === 0 ? "" : encodeURIComponent(segment)))
    .join("/");
}

/**
 * Returns the Next.js WebP-optimized high-quality slideshow URL (w=1200, q=85),
 * matching configured `deviceSizes` and `qualities` in `next.config.ts`.
 */
export function getOptimizedSlideshowUrl(src: string): string {
  if (!src || !src.startsWith("/") || src.startsWith("/_next/")) return src;
  const encodedPath = encodeStaticAssetUrl(src);
  return `/_next/image?url=${encodeURIComponent(encodedPath)}&w=1200&q=85`;
}
