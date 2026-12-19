/** Short presentation copy only. The complete description remains available. */
export function productCardSummary(description: string, limit = 180): string {
  const first = description.trim().split(/\n\s*\n/)[0].replace(/\s+/g, " ");
  const characters = Array.from(first);
  if (characters.length <= limit) return first;
  const bounded = characters.slice(0, limit).join("");
  const word = bounded.lastIndexOf(" ");
  return `${(word > limit / 2 ? bounded.slice(0, word) : bounded).trimEnd()}…`;
}

// The gallery still has a null catalog number for these two legacy products.
// TopTik confirmed both serial numbers as SKUs; only the exact pair of
// existing Shopify identifiers can opt those cards in. Never guess from a title.
const reviewedSerialProducts = [
  { sku: "910.07", handle: "rimowa-aluminum-business-case-bronze", variantId: "68681439478010" },
  { sku: "900.12.00.0", handle: "rimowa-aluminum-business-case-silver", variantId: "68681676226810" },
] as const;

/** Prefer the gallery's explicit SKU. Legacy exceptions match handle AND variant. */
export function reviewedProductCardSummary(
  catalogNumber: string | null | undefined,
  copy: Readonly<Record<string, { readonly text: string }>>,
  shopifyLink?: { handle?: string | null; variantId?: string | null } | null,
): string {
  const key = catalogNumber || reviewedSerialProducts.find((legacy) =>
    legacy.handle === shopifyLink?.handle && legacy.variantId === shopifyLink.variantId
  )?.sku;
  return key && Object.hasOwn(copy, key)
    ? copy[key].text
    : "";
}
