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
  return appendIncidentProducts(result, store);
}

// 25.12.2026: exact product identities and existing storefront media for the
// sixteen products reported missing by run 51800585864 (19 color-specific cards).
// The chair uses the reference photograph, not generated product imagery.
export const reviewedIncidentProducts = [
  {
    "productId": "15716065116410",
    "variant": "69124818534650",
    "sku": "MV-Chocolate",
    "handle": "secrid-miniwallet-vintage-chocolate",
    "title": "ארנק Secrid Miniwallet Vintage Chocolate",
    "brand": "Secrid",
    "category": "wallets",
    "color": "חום שוקולד",
    "description": "ארנק עור קומפקטי בצבע חום שוקולד, עם סגירת תיק־תק ומנגנון לשליפה מהירה של כרטיסים.",
    "images": [
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/secrid-mv-chocolate.jpg?v=1797839183",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/mv-chocolate-4-open.png?v=1797844477",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/mv-chocolate-3-open.png?v=1797844477"
    ],
    "featuredImage": null
  },
  {
    "productId": "15716065083642",
    "variant": "69124818501882",
    "sku": "MV-Blue",
    "handle": "secrid-miniwallet-vintage-blue",
    "title": "ארנק Secrid Miniwallet Vintage Blue",
    "brand": "Secrid",
    "category": "wallets",
    "color": "כחול",
    "description": "ארנק עור קומפקטי בצבע כחול, עם סגירת תיק־תק ומנגנון לשליפה מהירה של כרטיסים.",
    "images": [
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/secrid-mv-blue.jpg?v=1797839182",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/mv-blue-4-open.png?v=1797844479",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/mv-blue-3-expl.png?v=1797844479"
    ],
    "featuredImage": null
  },
  {
    "productId": "15716064985338",
    "variant": "69124818305274",
    "sku": "MV-Black",
    "handle": "secrid-miniwallet-vintage-black",
    "title": "ארנק Secrid Miniwallet Vintage Black",
    "brand": "Secrid",
    "category": "wallets",
    "color": "שחור",
    "description": "ארנק עור קומפקטי בצבע שחור, עם סגירת תיק־תק ומנגנון לשליפה מהירה של כרטיסים.",
    "images": [
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/secrid-mv-black.jpg?v=1797839182",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/mv-black-4-open.png?v=1797844482",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/mv-black-3-open.png?v=1797844482"
    ],
    "featuredImage": null
  },
  {
    "productId": "15716064854266",
    "variant": "69124817813754",
    "sku": "MV-Cognac Brown",
    "handle": "secrid-miniwallet-vintage-cognac-brown",
    "title": "ארנק Secrid Miniwallet Vintage Cognac Brown",
    "brand": "Secrid",
    "category": "wallets",
    "color": "חום קוניאק",
    "description": "ארנק עור קומפקטי בצבע חום קוניאק, עם סגירת תיק־תק ומנגנון לשליפה מהירה של כרטיסים.",
    "images": [
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/secrid-mv-cognac-brown.jpg?v=1797839181",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/mv-cognac-brown-4-open.png?v=1797844475",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/mv-cognac-brown-3-expl.png?v=1797844475"
    ],
    "featuredImage": null
  },
  {
    "productId": "15716064821498",
    "variant": "69124817780986",
    "sku": "MM-Gray Lime",
    "handle": "secrid-miniwallet-matte-gray-lime",
    "title": "ארנק Secrid Miniwallet Matte Gray Lime",
    "brand": "Secrid",
    "category": "wallets",
    "color": "אפור עם ליים",
    "description": "ארנק עור קומפקטי בצבע אפור עם ליים, עם סגירת תיק־תק ומנגנון לשליפה מהירה של כרטיסים.",
    "images": [
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/secrid-mm-gray-lime.jpg?v=1797839181",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/WEB_Large-Matte-Miniwallet-Grey_Lime-Lime-Open.jpg?v=1797844471",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/WEB_Large-Matte-Miniwallet-Grey_Lime-Lime-Expl.jpg?v=1797844471"
    ],
    "featuredImage": null
  },
  {
    "productId": "15716064723194",
    "variant": "69124817551610",
    "sku": "MM-Night Blue Orange",
    "handle": "secrid-miniwallet-night-blue-orange",
    "title": "ארנק Secrid Miniwallet Night Blue Orange",
    "brand": "Secrid",
    "category": "wallets",
    "color": "כחול כהה עם כתום",
    "description": "ארנק עור קומפקטי בצבע כחול כהה עם כתום, עם סגירת תיק־תק ומנגנון לשליפה מהירה של כרטיסים.",
    "images": [
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/secrid-mm-night-blue-orange.jpg?v=1797839180",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/mw-matte-nightblue-orange-4-open.png?v=1797844467",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/mw-matte-nightblue-orange-3-expl.png?v=1797844466"
    ],
    "featuredImage": null
  },
  {
    "productId": "15716064624890",
    "variant": "69124816568570",
    "sku": "MM-Black Blue",
    "handle": "secrid-miniwallet-matte-black-blue",
    "title": "ארנק Secrid Miniwallet Matte Black Blue",
    "brand": "Secrid",
    "category": "wallets",
    "color": "שחור עם כחול",
    "description": "ארנק עור קומפקטי בצבע שחור עם כחול, עם סגירת תיק־תק ומנגנון לשליפה מהירה של כרטיסים.",
    "images": [
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/secrid-mm-black-blue.jpg?v=1797839180",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/mm-black-blue-4-open.png?v=1797844469",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/mm-black-blue-3-expl.png?v=1797844469"
    ],
    "featuredImage": null
  },
  {
    "productId": "15716064526586",
    "variant": "69124816470266",
    "sku": "MM-Black Red",
    "handle": "secrid-miniwallet-matte-black-red",
    "title": "ארנק Secrid Miniwallet Matte Black Red",
    "brand": "Secrid",
    "category": "wallets",
    "color": "שחור עם אדום",
    "description": "ארנק עור קומפקטי בצבע שחור עם אדום, עם סגירת תיק־תק ומנגנון לשליפה מהירה של כרטיסים.",
    "images": [
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/secrid-mm-black-red.jpg?v=1797839179",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/mm-black-red-4-open.png?v=1797844463",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/mm-black-red-3-expl.png?v=1797844463"
    ],
    "featuredImage": null
  },
  {
    "productId": "15716064461050",
    "variant": "69124816142586",
    "sku": "MM-Black",
    "handle": "secrid-miniwallet-matte-black",
    "title": "ארנק Secrid Miniwallet Matte Black",
    "brand": "Secrid",
    "category": "wallets",
    "color": "שחור מט",
    "description": "ארנק עור קומפקטי בצבע שחור מט, עם סגירת תיק־תק ומנגנון לשליפה מהירה של כרטיסים.",
    "images": [
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/secrid-mm-black.jpg?v=1797839179",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/mm-black-4-open.png?v=1797844448",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/mm-black-3-open.png?v=1797844448"
    ],
    "featuredImage": null
  },
  {
    "productId": "15716064329978",
    "variant": "69124815913210",
    "sku": "MC-Crisple Black",
    "handle": "secrid-miniwallet-crisple-black",
    "title": "ארנק Secrid Miniwallet Crisple Black",
    "brand": "Secrid",
    "category": "wallets",
    "color": "שחור",
    "description": "ארנק עור קומפקטי בצבע שחור, עם סגירת תיק־תק ומנגנון לשליפה מהירה של כרטיסים.",
    "images": [
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/secrid-mc-crisple-black.jpg?v=1797839178",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/mc-black-4-open.png?v=1797844456",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/mc-black-3-open.png?v=1797844456"
    ],
    "featuredImage": null
  },
  {
    "productId": "15716064264442",
    "variant": "69124815749370",
    "sku": "M-Black Brown",
    "handle": "secrid-miniwallet-original-black-brown",
    "title": "ארנק Secrid Miniwallet Original Black Brown",
    "brand": "Secrid",
    "category": "wallets",
    "color": "שחור עם חום",
    "description": "ארנק עור קומפקטי בצבע שחור עם חום, עם סגירת תיק־תק ומנגנון לשליפה מהירה של כרטיסים.",
    "images": [
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/secrid-m-black-brown.jpg?v=1797839178",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/m-black-brown-4-open.png?v=1797844452",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/m-black-brown-3-expl.png?v=1797844452"
    ],
    "featuredImage": null
  },
  {
    "productId": "15716064166138",
    "variant": "69124815552762",
    "sku": "M-Black Navy",
    "handle": "secrid-miniwallet-original-black-navy",
    "title": "ארנק Secrid Miniwallet Original Black Navy",
    "brand": "Secrid",
    "category": "wallets",
    "color": "שחור עם כחול נייבי",
    "description": "ארנק עור קומפקטי בצבע שחור עם כחול נייבי, עם סגירת תיק־תק ומנגנון לשליפה מהירה של כרטיסים.",
    "images": [
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/secrid-m-black-navy.jpg?v=1797839177",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/m-black_navy-4-open.png?v=1797844459",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/m-black_navy-3-expl.png?v=1797844459"
    ],
    "featuredImage": null
  },
  {
    "productId": "15716063838458",
    "variant": "69124813783290",
    "sku": "M-Black",
    "handle": "secrid-miniwallet-original-black",
    "title": "ארנק Secrid Miniwallet Original Black",
    "brand": "Secrid",
    "category": "wallets",
    "color": "שחור",
    "description": "ארנק עור קומפקטי בצבע שחור, עם סגירת תיק־תק ומנגנון לשליפה מהירה של כרטיסים.",
    "images": [
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/secrid-m-black.jpg?v=1797839174",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/m-black-4-open.png?v=1797844433",
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/m-black-3-open.png?v=1797844433"
    ],
    "featuredImage": null
  },
  {
    "productId": "15731447038202",
    "variant": "69203787415802",
    "sku": null,
    "handle": "sports-bag-4656-shoe-compartment",
    "title": "תיק ספורט 4656 עם תא נפרד לנעליים בצבע אפור ושחור",
    "brand": "Toptik.co.il",
    "category": "travel-bags",
    "color": "אפור ושחור",
    "description": "תיק ספורט לאימון ולנסיעות עם תא נעליים נפרד ואפשרות נשיאה ביד או על הכתף.",
    "images": [
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/raw_8b8b3c30-3a2d-4985-b628-38d6195a44e7.jpg?v=1798125949"
    ],
    "featuredImage": "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/raw_8b8b3c30-3a2d-4985-b628-38d6195a44e7.jpg?v=1798125949"
  },
  {
    "productId": "15731447038202",
    "variant": "69203787448570",
    "sku": null,
    "handle": "sports-bag-4656-shoe-compartment",
    "title": "תיק ספורט 4656 עם תא נפרד לנעליים בצבע כחול ושחור",
    "brand": "Toptik.co.il",
    "category": "travel-bags",
    "color": "כחול ושחור",
    "description": "תיק ספורט לאימון ולנסיעות עם תא נעליים נפרד ואפשרות נשיאה ביד או על הכתף.",
    "images": [
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/raw_cc984a5f-efb6-4277-ae75-aa4c6b2b5165.jpg?v=1798125949"
    ],
    "featuredImage": "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/raw_cc984a5f-efb6-4277-ae75-aa4c6b2b5165.jpg?v=1798125949"
  },
  {
    "productId": "15731446939898",
    "variant": "69203786236154",
    "sku": null,
    "handle": "sports-travel-bag-42l",
    "title": "תיק ספורט ונסיעות 42 ליטר עם תא נפרד לנעליים בצבע ירוק זית",
    "brand": "Toptik.co.il",
    "category": "travel-bags",
    "color": "ירוק זית",
    "description": "תיק לנסיעה קצרה או לאימון, עם כיס צד לנעליים, ידיות נשיאה ורצועת כתף.",
    "images": [
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/raw_bab50f50-6e56-4f14-8823-cf04bfcb3eaa.jpg?v=1798125949"
    ],
    "featuredImage": "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/raw_bab50f50-6e56-4f14-8823-cf04bfcb3eaa.jpg?v=1798125949"
  },
  {
    "productId": "15731446939898",
    "variant": "69203786268922",
    "sku": null,
    "handle": "sports-travel-bag-42l",
    "title": "תיק ספורט ונסיעות 42 ליטר עם תא נפרד לנעליים בצבע כחול",
    "brand": "Toptik.co.il",
    "category": "travel-bags",
    "color": "כחול",
    "description": "תיק לנסיעה קצרה או לאימון, עם כיס צד לנעליים, ידיות נשיאה ורצועת כתף.",
    "images": [
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/raw_bdd587ed-0c27-4b6a-8690-88d8d0febf4c.jpg?v=1798125949"
    ],
    "featuredImage": "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/raw_bdd587ed-0c27-4b6a-8690-88d8d0febf4c.jpg?v=1798125949"
  },
  {
    "productId": "15731446939898",
    "variant": "69203786301690",
    "sku": null,
    "handle": "sports-travel-bag-42l",
    "title": "תיק ספורט ונסיעות 42 ליטר עם תא נפרד לנעליים בצבע אפור בהיר",
    "brand": "Toptik.co.il",
    "category": "travel-bags",
    "color": "אפור בהיר",
    "description": "תיק לנסיעה קצרה או לאימון, עם כיס צד לנעליים, ידיות נשיאה ורצועת כתף.",
    "images": [
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/raw_92f6f196-cb64-4c1a-8244-3ff3c4e23bee.jpg?v=1798125949"
    ],
    "featuredImage": "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/raw_92f6f196-cb64-4c1a-8244-3ff3c4e23bee.jpg?v=1798125949"
  },
  {
    "productId": "15720945582330",
    "variant": "69152966967546",
    "sku": null,
    "handle": "the-amazing-pocket-chair-red",
    "title": "כיסא כיס מתקפל The Amazing Pocket Chair – אדום",
    "brand": "The Amazing Pocket Chair",
    "category": null,
    "color": "אדום",
    "description": "שרפרף מתקפל קטן ללא משענת, עם נרתיק נשיאה. בעמוד המוצר מופיעות הוראות שימוש ובטיחות.",
    "images": [
      "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/pocket-chair-reference-photo.jpg?v=1797935986"
    ],
    "featuredImage": null
  }
] as const;

const normalizedSku = (sku: string | null | undefined) =>
  (sku ?? "").normalize("NFKC").toUpperCase().replace(/[^A-Z0-9]/g, "");

export function appendIncidentProducts(
  items: readonly CarouselItem[],
  store: ReadonlyMap<string, StoreClassification | null> | null,
): CarouselItem[] {
  const result = [...items];
  if (!store) return result;
  let order = items.reduce((max, item) => Math.max(max, item.displayOrder), -1);
  for (const record of reviewedIncidentProducts) {
    const proof = store.get("reviewed-variant:" + record.variant)?.reviewedVariant;
    if (!proof || proof.productId !== record.productId ||
        proof.handle !== record.handle || proof.vendor !== record.brand ||
        proof.sku !== record.sku ||
        !record.images.every(image => proof.images.includes(image)) ||
        (record.featuredImage !== null && proof.featuredImage !== record.featuredImage)) continue;
    const id = "shopify-" + record.variant;
    const sourceUrl = "https://www.toptik.co.il/products/" + encodeURIComponent(record.handle);
    // Match original active and inactive editor rows by all established identities.
    // An existing row for a multicolor product takes precedence over all supplements.
    // The separate, reviewed colors in this batch have precise variant IDs.
    if (items.some(item => item.id === id || item.shopifyLink?.variantId === record.variant ||
        item.shopifyLink?.handle === record.handle ||
        (record.sku && normalizedSku(item.catalogNumber) === normalizedSku(record.sku)) ||
        record.images.some(image => image === item.coverImagePath) ||
        item.sourceUrl?.split(/[?#]/)[0] === sourceUrl)) continue;
    result.push({
      id, title: record.title, catalogNumber: record.sku, color: record.color,
      description: record.description, seoTitle: record.title + " | טופ תיק",
      seoDescription: record.description,
      sourceUrl, shopifyLink: { handle: record.handle, variantId: record.variant, isPublished: true },
      coverImagePath: record.images[0], coverImageAlt: record.title,
      displayOrder: ++order, isActive: true, colors: [],
      techSpecs: { specs: [{ heading: "פרטי מוצר", items: [
        { label: "מותג", value: record.brand }, { label: "צבע", value: record.color },
      ] }], colors: [], category: record.category },
      angles: record.images.map((imagePath, angleOrder) => ({
        id: id + "-angle-" + (angleOrder + 1), itemId: id,
        angleKey: "angle-" + (angleOrder + 1), imagePath,
        imageAlt: record.title + ", תמונה " + (angleOrder + 1), angleOrder,
      })),
    });
  }
  return result;
}
