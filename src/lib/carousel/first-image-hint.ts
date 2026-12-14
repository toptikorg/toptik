import { unstable_cache } from "next/cache";
import { getPublicCarouselPayload } from "./public-payload";
import { orderedPublicItems } from "./ordered-items";
import { availableBrands, filterByBrand, defaultBrand } from "./brands";
import { ownProductImagePaths } from "./product-image";
import { galleryCardImageHints } from "./trim-src";

// Cache ONLY an image URL hint, never product data, prices or availability.
// Filtered visits still resolve their live selection in the existing client.
// A stale hint can at most prefetch an unused image; it cannot display a product.
const getFirstGalleryImageSource = unstable_cache(async (): Promise<string | null> => {
  try {
    const payload = await getPublicCarouselPayload();
    const items = orderedPublicItems(payload.items);
    const item = filterByBrand(items, defaultBrand(availableBrands(items)))[0];
    return item ? ownProductImagePaths(item)[0] ?? null : null;
  } catch {
    return null;
  }
}, ["gallery-first-image-source-v2"], { revalidate: 300 });

export async function getFirstGalleryImageHint() {
  const src = await getFirstGalleryImageSource();
  return src ? galleryCardImageHints(src) : null;
}
