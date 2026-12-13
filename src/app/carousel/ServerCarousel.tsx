import CarouselPageClient from "./CarouselPageClient";
import { getServerCarouselPayload } from "@/lib/carousel/server-payload";
import { preload } from "react-dom";
import { orderedPublicItems } from "@/lib/carousel/ordered-items";
import { availableBrands, filterByBrand, parseBrandParam } from "@/lib/carousel/brands";
import { availableSeries, filterBySeries } from "@/lib/carousel/series";
import { filterByCategory, parseCategoryParam } from "@/lib/carousel/categories";
import { productImageCandidates } from "@/lib/carousel/product-image";
import { CARD_IMG_WIDTH } from "@/lib/carousel/trim-src";

export type GallerySearch = Record<string, string | string[] | undefined>;

export default async function ServerCarousel({ searchParams }: { searchParams?: Promise<GallerySearch> }) {
  const [payload, params] = await Promise.all([getServerCarouselPayload(), searchParams]);
  const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;
  const items = orderedPublicItems(payload.items);
  const brands = availableBrands(items);
  const brandItems = filterByBrand(items, parseBrandParam(first(params?.brand), brands));
  const requestedSeries = first(params?.series) ?? "all";
  const series = availableSeries(brandItems).some(entry => entry.key === requestedSeries) ? requestedSeries : "all";
  const visible = filterByCategory(filterBySeries(brandItems, series), parseCategoryParam(first(params?.category)));
  const item = visible[0];
  const image = item && productImageCandidates(item, item.coverImagePath, CARD_IMG_WIDTH)[0];
  // Swiper virtual slides need browser initialization. Discover the exact
  // first image in server HTML anyway, without decoding the entire catalog or
  // exposing unverified images before the existing exact-SKU quality gate.
  if (image) preload(image.src, { as: "image", fetchPriority: "high" });
  return <CarouselPageClient initialPayload={payload} initialFilters={{
    brand: first(params?.brand) ?? null,
    category: first(params?.category) ?? null,
    series: first(params?.series) ?? "all",
  }} />;
}
