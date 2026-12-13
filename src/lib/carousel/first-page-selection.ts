import type { CarouselItem } from "./types";
import { orderedPublicItems } from "./ordered-items";
import { availableBrands, filterByBrand, parseBrandParam } from "./brands";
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
export function firstPageCard(selected: CarouselItem, current: CarouselItem | undefined): CarouselItem {
  if (!current || !current.isActive || current.shopifyLink?.isPublished === false ||
      current.catalogNumber !== selected.catalogNumber || current.coverImagePath !== selected.coverImagePath ||
      current.displayOrder !== selected.displayOrder) throw new Error("GALLERY_SELECTION_CHANGED");
  return { id: current.id, title: current.title, description: current.description,
    catalogNumber: current.catalogNumber, shopifyLink: current.shopifyLink,
    sourceUrl: current.sourceUrl,
    coverImagePath: current.coverImagePath, coverImageAlt: current.coverImageAlt,
    displayOrder: current.displayOrder, isActive: current.isActive,
    color: current.color, dimensions: current.dimensions, weight: current.weight,
    sizes: current.sizes, availableColors: current.availableColors,
    angles: current.angles, colors: current.colors,
    techSpecs: selected.techSpecs, series: selected.series,
    typedSpecsOverlay: selected.typedSpecsOverlay };
}
