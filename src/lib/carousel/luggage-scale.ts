import type { CarouselItem } from "./types";

// Exact existing store identity and photo verified 2026-12-08. No fabricated SKU,
// price, stock or cart action: shoppers read the current terms on the product page.
export const SCALE_HANDLE = "משקל-דיגיטלי-למזוודות-עד-40-ק-ג";
const variantId = "68652510281978";
const image = "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/luggage-scale.png?v=1796570401";
type PublicProduct = { id?: number; handle?: string; vendor?: string; title?: string;
  images?: { src?: string }[]; variants?: { id?: number }[] };

export function appendLuggageScale(items: readonly CarouselItem[], product: PublicProduct | null): CarouselItem[] {
  const result = [...items];
  const id = `shopify-${variantId}`;
  // An existing editor row, including a hidden one, always takes precedence.
  if (items.some(item => item.id === id || item.shopifyLink?.handle === SCALE_HANDLE ||
      item.shopifyLink?.variantId === variantId || item.coverImagePath === image ||
      item.sourceUrl === `https://www.toptik.co.il/products/${encodeURIComponent(SCALE_HANDLE)}` ||
      item.sourceUrl === `https://www.toptik.co.il/products/${SCALE_HANDLE}`)) return result;
  if (product?.id !== 15633876484346 || product.handle !== SCALE_HANDLE ||
      product.vendor !== "Toptik.co.il" || typeof product.title !== "string" || !product.title.trim() ||
      !Array.isArray(product.variants) || product.variants.length !== 1 || String(product.variants[0]?.id) !== variantId ||
      !Array.isArray(product.images) || !product.images.some(entry => entry?.src === image)) return result;
  result.push({ id, title: product.title, catalogNumber: null,
    description: "למחיר העדכני ולתנאי רכישת האביזר בקנייה מעל 500 ₪, עברו לעמוד המשקל בחנות טופ תיק.",
    sourceUrl: `https://www.toptik.co.il/products/${encodeURIComponent(SCALE_HANDLE)}`,
    shopifyLink: { handle: SCALE_HANDLE, variantId, isPublished: true },
    coverImagePath: image, coverImageAlt: "משקל דיגיטלי לבן לשקילת מזוודות",
    displayOrder: items.reduce((max, item) => Math.max(max, item.displayOrder), -1) + 1,
    isActive: true, colors: [],
    angles: [{ id: `${id}-angle-1`, itemId: id, angleKey: "angle-1", imagePath: image,
      imageAlt: "משקל דיגיטלי לבן לשקילת מזוודות", angleOrder: 0 }],
    techSpecs: { specs: [{ heading: "פרטי מוצר", items: [{ label: "מותג", value: "Toptik.co.il" }] }], colors: [] },
  });
  return result;
}

export async function readPublicLuggageScale(): Promise<PublicProduct | null> {
  try {
    const response = await fetch(`https://www.toptik.co.il/products/${encodeURIComponent(SCALE_HANDLE)}.json`, {
      next: { revalidate: 300 }, signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) return null;
    return (await response.json()).product ?? null;
  } catch { return null; }
}
