// Wrap a product image URL so it gets whitespace-trimmed via /api/img-trim.
// TopTik product photos use the trimmer; other paths pass through.
//
// The trimmer now ALSO resizes to `width` and returns the final, display-ready
// WebP. Callers render this directly with <Image unoptimized>, so there is a
// SINGLE image pipeline (no /_next/image AVIF re-encode on top). Always pass the
// width tier the element renders at so preloads resolve to the exact same URL.
//
// `v` is a cache-buster: bump it whenever the trim algorithm changes so the
// edge/immutable cache recomputes existing images.
// v2 = threshold 12 + area-ratio fallback; v3 = keep tight crop (degenerate-only
// fallback) so small-in-canvas colours fill the frame; v4 = resize-before-trim +
// single pipeline (served directly, no next/image optimizer pass).
const TRIM_VERSION = 6;

// Width tiers. CARD = catalog grid thumbnail (small slot); MODAL = product modal
// gallery (the large zoomed view + every angle/colour we preload for it).
export const CARD_IMG_WIDTH = 720;
export const COMPACT_CARD_IMG_WIDTH = 480;
// The gallery slot is at most 230 CSS pixels here. Use the same condition
// for the browser's preload scanner and the first client render.
export const COMPACT_CARD_MEDIA = "(max-width: 440px) and (max-resolution: 2dppx)";
export const MODAL_IMG_WIDTH = 1280;

export function galleryCardImageHints(src: string) {
  const regular = trimmedProductSrc(src, CARD_IMG_WIDTH);
  const compact = trimmedProductSrc(src, COMPACT_CARD_IMG_WIDTH);
  // Local assets and already-small derivatives need one unconditional hint.
  return { regular, compact: compact === regular ? null : compact };
}

// Only product-photo sources owned by TopTik use this display derivative.
export function isProductPresentationSource(src: string): boolean {
  if (src === "/editorial/bellagio-legacy-20261207/front.jpg") return true;
  if (/^\/images\/journal\/(?:brics-20261206|mandarina-20261012|products-20261004)\/[A-Za-z0-9._-]+\.(?:jpe?g|png|webp)$/i.test(src)) return true;
  if (/^\/knirps\/(?:00501001|00501201|00501501|22001001|22001201|90511000|72011000|72011201|72011351|72011502|74001000)-[12]\.jpg$/i.test(src)) return true;
  try {
    const url = new URL(src);
    if (url.protocol !== "https:" || url.username || url.password || url.port) return false;
    return (url.hostname === "cdn.shopify.com" && url.pathname.startsWith("/s/files/1/0622/8082/7130/")) ||
      (url.hostname === "www.toptik.co.il" && url.pathname.startsWith("/cdn/shop/files/")) ||
      (/^[a-z0-9-]+\.supabase\.co$/i.test(url.hostname) && url.pathname.startsWith("/storage/v1/object/public/"));
  } catch { return false; }
}

// An on-body or lifestyle photograph is a scene, not a cutout. Preserve it.
export function isLifestylePhoto(src: string, alt?: string | null): boolean {
  let pathname = src;
  try { pathname = new URL(src, "https://landing.toptik.co.il").pathname; } catch { /* original label */ }
  return /(?:\blifestyle\b|\bon[-_ ]?body\b|\bworn\b|\bmodel[-_ ](?:wearing|shot)\b|תמונת אווירה|צילום אווירה|על הגוף|דוגמנית|דוגמן|על דוגמנית|על דוגמן)/iu.test((alt ?? "") + " " + pathname.replace(/_/g, " "));
}

export function trimmedProductSrc(
  src: string | null | undefined,
  width?: number,
  alt?: string | null,
): string {
  if (!src) return "";
  if (isLifestylePhoto(src, alt)) return src;
  if (isProductPresentationSource(src)) {
    let effective = width;
    if (width && /^https:\/\//i.test(src)) {
      const url = new URL(src);
      const existing = Number(url.searchParams.get("width"));
      if (existing > 0) effective = Math.min(existing, width);
    }
    return "/api/img-trim?u=" + encodeURIComponent(src) + (effective ? "&w=" + effective : "") + "&v=" + TRIM_VERSION;
  }
  // Unrelated Shopify accounts are never proxied through this store's trimmer.
  if (width && /^https:\/\/cdn\.shopify\.com\/s\/files\//i.test(src)) {
    const url = new URL(src);
    const existing = Number(url.searchParams.get("width"));
    url.searchParams.set("width", String(existing > 0 ? Math.min(existing, width) : width));
    return url.toString();
  }
  return src;
}
