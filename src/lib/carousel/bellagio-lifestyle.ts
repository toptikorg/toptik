import type { CarouselItem } from "./types";

// This is an editorial composition of three existing products, never a new
// gallery product or a purchase bundle. Any missing or changed live mapping
// hides the entire feature; its original product cards remain untouched.
export const BELLAGIO_LIFESTYLE_PRODUCTS = [
  { sku: "BBG38303014", handle: "bbg38303014", variantId: "68637345186042", label: "מזוודה 70.5 ס״מ" },
  { sku: "BBG38301014", handle: "bbg38301014", variantId: "68637345153274", label: "טרולי 55 ס״מ" },
  { sku: "BB608370.014", handle: "bb608370014", variantId: "68667032633594", label: "תיק צד Bellagio Legacy" },
] as const;

export function bellagioLifestyleItems(
  items: readonly CarouselItem[],
  visibleProductHandles: readonly string[],
) {
  const results = BELLAGIO_LIFESTYLE_PRODUCTS.map(product => {
    const matches = items.filter(item =>
      item.isActive && item.catalogNumber === product.sku &&
      item.shopifyLink?.isPublished === true &&
      item.shopifyLink.handle === product.handle &&
      item.shopifyLink.variantId === product.variantId &&
      visibleProductHandles.includes(product.handle),
    );
    return matches.length === 1 ? { label: product.label, item: matches[0] } : null;
  });
  return results.every(result => result !== null) ? results : null;
}
