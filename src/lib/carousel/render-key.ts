/** A larger response for the same selection must not recreate the first cards. */
export function carouselRenderKey(perPage: number, items: ReadonlyArray<{ id: string }>, selectionKey?: string, unavailableCount = 0) {
  return selectionKey ? `${perPage}:${selectionKey}:${unavailableCount}`
    : `${perPage}:${items.map(item => item.id).join("|")}`;
}
