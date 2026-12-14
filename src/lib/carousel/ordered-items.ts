import type { CarouselItem } from "./types";
import { publicCollectionItems } from "./brands";

// One selection order for server image discovery and the hydrated gallery.
export function orderedPublicItems(items: CarouselItem[]): CarouselItem[] {
  const deduped = new Map<string, CarouselItem>();
  items.filter(item => item.isActive).sort((a, b) =>
    a.displayOrder - b.displayOrder || (a.catalogNumber ?? "").localeCompare(b.catalogNumber ?? "") || a.title.localeCompare(b.title),
  ).forEach(item => {
    const catalog = item.catalogNumber?.trim().toLowerCase();
    const key = catalog ? `catalog:${catalog}` : `${item.title.trim().toLowerCase()}|${item.coverImagePath.trim().toLowerCase()}`;
    const previous = deduped.get(key);
    if (!previous || (item.angleCount ?? item.angles.length) > (previous.angleCount ?? previous.angles.length)) deduped.set(key, item);
  });
  return publicCollectionItems([...deduped.values()]);
}
