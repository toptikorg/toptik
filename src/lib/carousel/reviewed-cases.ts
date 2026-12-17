import type { CarouselItem } from "./types";
import type { StoreClassification } from "./store-classification";

// Public Shopify photos and variant identities reviewed 2026-12-15.
// The public classification pass checks these bindings against the store.
const reviewed = [
  {
    "variant": "42361680920826",
    "sku": "P10KPT01465",
    "handle": "תיק-גב-אורבני-עגול-מבית-מנדרינה-דאק",
    "title": "תיק גב למחשב Mandarina Duck District בצבע פלדה",
    "brand": "Mandarina Duck",
    "category": "backpacks",
    "color": "פלדה",
    "images": [
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/products/KPT01_465_01.jpg?v=1643052102",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/products/KPT01_465_02.jpg?v=1643052114",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/products/KPT01_465_03.jpg?v=1643052130"
    ]
  },
  {
    "variant": "68681439478010",
    "sku": null,
    "handle": "rimowa-aluminum-business-case-bronze",
    "title": "תיק עסקים מאלומיניום RIMOWA בצבע ברונזה",
    "brand": "RIMOWA",
    "color": "ברונזה",
    "images": [
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/rimowa-bronze-front-original-mask-20261213.jpg?v=1797170905",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/rimowa-bronze-clean-front.jpg?v=1796725536",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/rimowa-bronze-clean-inside.jpg?v=1796725535",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/rimowa-bronze-clean-locks.jpg?v=1796725535"
    ]
  },
  {
    "variant": "68681676226810",
    "sku": null,
    "handle": "rimowa-aluminum-business-case-silver",
    "title": "תיק עסקים מאלומיניום RIMOWA בצבע כסוף",
    "brand": "RIMOWA",
    "color": "כסוף",
    "images": [
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/rimowa-silver-front.jpg?v=1796725007",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/rimowa-silver-inside.jpg?v=1796725007",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/rimowa-silver-locks.jpg?v=1796725007"
    ]
  },
  {
    // Reviewed 2026-12-17. Only the two actual product views, not the warranty graphic.
    "variant": "68976421273850",
    "sku": "V21998",
    "handle": "verage-visionary-v-underseat-gm17016-10dw-navy",
    "title": "טרולי מתחת למושב VERAGE Visionary V בצבע כחול נייבי",
    "brand": "VERAGE",
    "category": "carryon",
    "requireStoreMatch": true,
    "color": "כחול נייבי",
    "images": [
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/vrg_img_d10d4907f427_822207c11088886114949090.jpg?v=1797499969",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/vrg_img_3c8dfd858062_6d257c7d1088886114949091.jpg?v=1797499968"
    ],
    "views": ["מבט מלפנים", "מבט מהצד ומלפנים"]
  }
];

export function appendReviewedCases(
  items: readonly CarouselItem[],
  store: ReadonlyMap<string, StoreClassification | null> | null,
): CarouselItem[] {
  const result = [...items];
  let order = items.reduce((max, item) => Math.max(max, item.displayOrder), -1);
  for (const { variant, sku, handle, title, brand, color, images, views, category, requireStoreMatch } of reviewed) {
    if (requireStoreMatch) {
      const entry = sku && store?.get(sku);
      if (!entry || entry.category !== category || entry.identity?.sku !== sku ||
          entry.identity.vendor !== brand || entry.identity.handle !== handle ||
          entry.identity.variantId !== variant) continue;
    }
    const id = `shopify-${variant}`;
    const sourceUrl = `https://www.toptik.co.il/products/${encodeURIComponent(handle)}`;
    // Include hidden rows in the duplicate check. SKU-less cases have separate variants.
    if (result.some(item => item.id === id || item.shopifyLink?.variantId === variant ||
      item.shopifyLink?.handle === handle || images.includes(item.coverImagePath) ||
      [sourceUrl, `https://www.toptik.co.il/products/${handle}`].includes(item.sourceUrl?.split(/[?#]/)[0] ?? "") ||
      (sku && item.catalogNumber?.toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/TU$/, "") === sku))) continue;
    result.push({
      id, title, color, description: null, catalogNumber: sku, sourceUrl, displayOrder: ++order,
      isActive: true, shopifyLink: { handle, variantId: variant, isPublished: true },
      coverImagePath: images[0], coverImageAlt: title, colors: [],
      angles: images.map((imagePath, angleOrder) => ({
        id: `${id}-angle-${angleOrder + 1}`, itemId: id, angleKey: `angle-${angleOrder + 1}`,
        imagePath, imageAlt: `${title}, ${views?.[angleOrder] ?? `תמונה ${angleOrder + 1}`}`, angleOrder,
      })),
      techSpecs: { specs: [{ heading: "פרטי מוצר", items: [
        { label: "מותג", value: brand }, { label: "צבע", value: color },
      ] }], colors: [], category: category ?? null },
    });
  }
  return result;
}
