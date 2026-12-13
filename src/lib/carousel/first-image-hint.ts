import { unstable_cache } from "next/cache";
import { getPublicCarouselPayload } from "./public-payload";
import { orderedPublicItems } from "./ordered-items";
import { availableBrands, filterByBrand, defaultBrand } from "./brands";
import { productImageCandidates } from "./product-image";
import { CARD_IMG_WIDTH } from "./trim-src";

// Cache ONLY an image URL hint, never product data, prices or availability.
// Filtered visits still resolve their live selection in the existing client.
// A stale hint can at most prefetch an unused image; it cannot display a product.
export const getFirstGalleryImageHint = unstable_cache(async (): Promise<string | null> => {
  try {
    const payload = await getPublicCarouselPayload();
    const items = orderedPublicItems(payload.items);
    const item = filterByBrand(items, defaultBrand(availableBrands(items)))[0];
    return item ? productImageCandidates(item, item.coverImagePath, CARD_IMG_WIDTH)[0]?.src ?? null : null;
  } catch {
    return null;
  }
}, ["gallery-first-image-hint-v1"], { revalidate: 300 });
