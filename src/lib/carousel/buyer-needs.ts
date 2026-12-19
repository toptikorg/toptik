import type { CarouselPayload } from "./types";
import reviewedCopy from "./buyer-card-copy.json";
import needs from "./buyer-needs.json";
import { purchaseUrlFor } from "./purchase-links";

const copy: Record<string, { text: string } | undefined> = reviewedCopy;

export function selectBuyerNeeds(payload: CarouselPayload) {
  const bySku = new Map(payload.items.map((item) => [item.catalogNumber, item]));
  return needs.flatMap(({ title, guide, guideTitle, products }) => {
    const rows = products.flatMap(({ sku, handle, variantId, dimensionsCm }) => {
      const item = bySku.get(sku);
      const link = item?.shopifyLink;
      const description = copy[sku]?.text;
      if (!item?.isActive || !link?.isPublished || link.handle !== handle
        || link.variantId !== variantId || !description) return [];
      const href = purchaseUrlFor(sku, link);
      return href ? [{ sku, title: item.title, description, href, dimensionsCm }] : [];
    });
    return rows.length ? [{ title, guide, guideTitle, products: rows }] : [];
  });
}
