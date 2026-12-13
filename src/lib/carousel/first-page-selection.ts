import type { CarouselItem } from "./types";
import { orderedPublicItems } from "./ordered-items";
import { availableBrands, brandForItem, filterByBrand, parseBrandParam } from "./brands";
import { availableSeries, filterBySeries } from "./series";
import { filterByCategory, parseCategoryParam } from "./categories";

export function selectFirstGalleryPage(items: CarouselItem[], params: URLSearchParams) {
  const ordered = orderedPublicItems(items);
  const brands = availableBrands(ordered);
  const brand = parseBrandParam(params.get("brand"), brands);
  const brandItems = filterByBrand(ordered, brand);
  const series = availableSeries(brandItems);
  const requestedSeries = params.get("series") ?? "all";
  const activeSeries = series.some(entry => entry.key === requestedSeries) ? requestedSeries : "all";
  const category = parseCategoryParam(params.get("category"));
  const filtered = filterByCategory(filterBySeries(brandItems, activeSeries), category);
  return { items: filtered.slice(0, 12), total: filtered.length, brands,
    selection: { brand, series: activeSeries, category } };
}

/** Explicit public card allowlist. No commerce/cache fields or source HTML. */
export function firstPageCard(current: CarouselItem): CarouselItem {
  if (!current.isActive || current.shopifyLink?.isPublished === false) throw new Error("GALLERY_SELECTION_CHANGED");
  const brand = brandForItem(current);
  return { id: current.id, title: current.title, description: current.description,
    catalogNumber: current.catalogNumber, shopifyLink: current.shopifyLink,
    sourceUrl: current.sourceUrl,
    coverImagePath: current.coverImagePath, coverImageAlt: current.coverImageAlt,
    displayOrder: current.displayOrder, isActive: current.isActive,
    // The full response supplies interactive details. Until then only this
    // exact cover may decode; a failed cover stays hidden until full recovery.
    angles: [], techSpecs: { category: current.techSpecs?.category,
      specs: brand ? [{ heading: "פרטי מוצר", items: [{ label: "מותג", value: brand.label }] }] : [],
      colors: [] }, series: current.series };
}
