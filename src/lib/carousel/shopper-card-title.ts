// Format storefront labels only. Never change the saved title, identity or analytics data.
export function shopperCardTitle(
  item: { title: string; catalogNumber?: string | null; description?: string | null },
  swatches: readonly { isCurrent: boolean; name: string }[] = [],
): string {
  const label = item.title.replace(/\s+[–—-]\s+/gu, ", ");
  const sku = item.catalogNumber;
  if ((sku === "BAH08454006" || sku === "BAH08454078") &&
      label.startsWith("מזוודה Bric’s Taormina 82 ס״מ מתרחב, ")) {
    return label.replace("מזוודה Bric’s Taormina 82 ס״מ מתרחב,", "מזוודת Bric’s Taormina מתרחבת 82 ס״מ,");
  }
  if (sku === "BXL44649001" && label === "תיק גב Bric’s X-Collection Metro, שחור" &&
      item.description?.includes("עם גימורי עור שחורים")) {
    return label + " עם גימורי עור שחורים";
  }
  // Shared canonical links have no selected variant and must stay colour neutral.
  if (label === "פאוץ׳ Mandarina Duck MD20 QMMM1" && /^P10QMMM1(?:651|465|09K)$/.test(sku ?? "")) {
    const current = swatches.filter(swatch => swatch.isCurrent);
    if (current.length === 1 && current[0].name.trim()) return label + " בצבע " + current[0].name.trim();
  }
  return label;
}

// The store index links to the parent page. Remove the colour only when
// two titles for that same destination differ solely by their colour suffix.
export function sharedStoreTitle(first: string, next: string): string {
  if (first === next) return first;
  const [base, firstColor, tail] = first.split(" בצבע ");
  const [other, nextColor, extra] = next.split(" בצבע ");
  return base && base === other && firstColor && nextColor && tail === undefined && extra === undefined ? base : first;
}
