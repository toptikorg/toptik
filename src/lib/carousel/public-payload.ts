import { getCarouselPayload, type GetCarouselPayloadOptions } from "@/lib/carousel/repository";
import { isUnavailableCarouselPayload } from "@/lib/carousel/fallback-data";
import { appendSamsoniteItems } from "@/lib/carousel/samsonite-catalog";
import { appendKnirpsItems } from "./knirps-catalog";
import { readStoreClassification, applyStoreClassification, appendNewPublishedStoreProducts } from "./store-classification";
import { publicCollectionItems } from "./brands";
import { appendLuggageScale, readPublicLuggageScale } from "./luggage-scale";
import { appendReviewedCases } from "./reviewed-cases";

/**
 * The public gallery catalog includes reviewed Samsonite and Knirps supplements and
 * excludes rows hidden by an editor. Reuse this in every public surface so
 * article product cards resolve against the same active SKUs as /api/carousel.
 */
export async function getPublicCarouselPayload(onTiming?: (name: string, ms: number) => void, options: Pick<GetCarouselPayloadOptions, "selectionOnly"> = {}) {
  const timed = async <T>(name: string, promise: Promise<T>): Promise<T> => {
    const start = performance.now();
    try { return await promise; }
    finally { onTiming?.(name, performance.now() - start); }
  };
  const specs = process.env.VERCEL_ENV === "production" && process.env.SHOPIFY_TYPED_SPEC_SYNC === "enabled_v1"
    ? import("@/lib/shopify/typed-spec-public").then(module => module.readPublicTypedSpecOverlay())
    : Promise.resolve(null);
  const [payload, classification, applySpecs, luggageScale] = await Promise.all([
    timed("catalog", getCarouselPayload({ includeInactive: true, ...options })),
    timed("classification", readStoreClassification()),
    timed("specs", specs),
    timed("luggageScale", readPublicLuggageScale()),
  ]);
  if (isUnavailableCarouselPayload(payload)) return payload;

  const reviewed = appendReviewedCases(payload.items, classification);
  const curated = appendLuggageScale(appendKnirpsItems(appendSamsoniteItems(reviewed), classification), luggageScale);
  let items = appendNewPublishedStoreProducts(curated, classification).filter((item) => item.isActive)
    .filter((item) => item.shopifyLink?.isPublished !== false);
  if (applySpecs) items = applySpecs(items);
  const classified = applyStoreClassification(items, classification);
  // Monitor the same brand/publication filter used by the client. Raw API
  // presence alone must not count a product that disappears from the gallery.
  const visibleProductHandles = [...new Set(publicCollectionItems(classified).flatMap(item =>
    item.shopifyLink?.isPublished === true ? [item.shopifyLink.handle] : []))];
  return { ...payload, items: classified, visibleProductHandles };
}
