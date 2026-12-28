import "server-only";
import type { CarouselItem } from "./types";
import { brandForItem } from "./brands";
import { REVIEWED_SERIES, type GallerySeries } from "./series";
import type { ProductCategory } from "./categories";

type StoreImage = { id?: number | string; src?: string; variant_ids?: Array<number | string> };
type StoreVariant = { sku: string | null; id?: string | number; title?: string; option1?: string; option2?: string; option3?: string; featured_image?: StoreImage | null };
type StoreProduct = { id?: number | string; images?: StoreImage[]; title?: string; vendor: string; product_type: string; tags: string[]; handle?: string; variants: StoreVariant[]; created_at?: string; published_at?: string | null; options?: { name?: string; position?: number }[] };
export type StoreClassification = { brand: string; series: GallerySeries | null; category: ProductCategory | null;
  purchaseLink?: CarouselItem["shopifyLink"];
  identity?: { sku: string; handle: string; variantId: string; vendor: string };
  reviewedVariant?: { productId: string; handle: string; vendor: string; sku: string | null; images: string[]; featuredImage: string | null } };
type Classification = StoreClassification;
const brands: Record<string,string> = { "mandarina duck":"mandarina-duck", mandarinaduck:"mandarina-duck", "bric's":"brics", "bric’s":"brics", brics:"brics", samsonite:"samsonite", "american tourister":"american-tourister", verage:"brand:verage" };
const categories: Record<string,ProductCategory> = {
  "מזוודה":"suitcase", "checked luggage":"suitcase", "טרולי":"carryon", "carry-on luggage":"carryon",
  "תיק צד":"fashion-bags", "תיק כתף":"fashion-bags", "תיק יד":"fashion-bags", "crossbody bag":"fashion-bags", "shoulder bag":"fashion-bags",
  "תיק גב":"backpacks", backpack:"backpacks", "תיק גב למחשב":"laptop-bags", "תיק מחשב":"laptop-bags", "laptop bag":"laptop-bags",
  "תיק נסיעות":"travel-bags", "travel bag":"travel-bags", "ארנק":"wallets", "ארנק עור":"wallets", wallet:"wallets",
  "נרתיק":"pouches", "תיק רחצה":"pouches", pouch:"pouches", "toiletry bag":"pouches",
};
const normalize = (sku: string) => sku.normalize("NFKC").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^(P[0-9]{2}.*)TU$/, "$1");
const exactSku = (sku: string) => sku.normalize("NFKC").trim().toUpperCase();

function hasDeclaredBrand(item: CarouselItem): boolean {
  return (item.techSpecs?.specs ?? []).some(section => section.items.some(spec =>
    ["מותג", "brand"].includes(spec.label.normalize("NFKC").trim()
      .replace(/\s+/g, " ").replace(/:$/, "").trim().toLowerCase())));
}

export function classificationIndex(products: StoreProduct[]): Map<string,Classification | null> {
  const index = new Map<string,Classification | null>();
  for (const product of products) {
    const vendor = product.vendor.trim().toLowerCase();
    const brand = vendor === "knirps" ? "brand:knirps" : brands[vendor];
    if (!brand || !Array.isArray(product.tags) || !Array.isArray(product.variants)) continue;
    const matches = REVIEWED_SERIES.filter(s => s.brand === brand && product.tags.includes(`tt-series:${s.key}`));
    const classification = { brand, series: matches.length === 1 ? matches[0] : null,
      category: categories[product.product_type.trim().toLowerCase()] ?? null };
    for (const variant of product.variants) {
      if (typeof variant.sku !== "string" || !variant.sku.trim()) continue;
      const key = normalize(variant.sku);
      const variantId = String(variant.id ?? "");
      const purchaseLink = brand === "brand:knirps" && typeof product.handle === "string" &&
        /^[a-z0-9][a-z0-9-]{0,254}$/.test(product.handle) && /^\d+$/.test(variantId)
        ? { handle: product.handle, variantId, isPublished: true } : undefined;
      const identity = typeof product.handle === "string" && product.handle.length <= 255 &&
        /^[A-Za-z0-9א-ת][A-Za-z0-9א-ת-]*$/.test(product.handle) && /^\d+$/.test(variantId)
        ? { sku: exactSku(variant.sku), handle: product.handle, variantId, vendor: product.vendor.trim() } : undefined;
      index.set(key, index.has(key) ? null : { ...classification,
        ...(purchaseLink ? { purchaseLink } : {}), ...(identity ? { identity } : {}) });
    }
  }
  return index;
}

type Index = Map<string, Classification | null>;
type Binding = { handle: string; sku: string; title?: string };
const snapshots = new WeakMap<Index, Map<string, Binding>>();

/**
 * Read-only onboarding of genuinely new storefront products. Older catalog
 * records keep their individually reviewed projection, including old removals.
 * For products created after the complete 476/476 reconciliation on Dec 25,
 * Shopify's public product and variant/image associations are the source.
 * A Shopify tag tt-gallery-hidden is the durable opt-out for projected cards;
 * existing editor rows (including inactive/unpublished) always take precedence.
 */
export const AUTO_GALLERY_ONBOARDING_SINCE = "2026-12-25T18:20:00Z";
export const AUTO_GALLERY_EXCLUSION_TAG = "tt-gallery-hidden";
type NewProductGroup = { productId: string; handle: string; cards: CarouselItem[] };
const newProductSnapshots = new WeakMap<Index, NewProductGroup[]>();

function safeText(value: unknown, maxLength = 250): string | null {
  if (typeof value !== "string") return null;
  const text = value.trim();
  return text && text.length <= maxLength && !/[<>\u0000-\u001f\u007f]/.test(text) ? text : null;
}

function exactStoreDate(value: unknown): number {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value)) return NaN;
  return Date.parse(value);
}

function safeOwnedImage(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 2048) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "cdn.shopify.com" &&
      !url.port && !url.username && !url.password && !url.hash &&
      /^\/s\/files\/1\/0622\/8082\/7130\/(?:files|products)\/[^/]+\.(?:avif|webp|png|jpe?g)$/i.test(url.pathname);
  } catch { return false; }
}

function galleryColor(product: StoreProduct, variant: StoreVariant): string | null {
  if (!Array.isArray(product.options)) return null;
  const positions = product.options.flatMap(option =>
    option && typeof option.name === "string" && ["color", "colour", "צבע"].includes(option.name.trim().toLowerCase()) &&
    [1, 2, 3].includes(Number(option.position)) ? [Number(option.position)] : []);
  if (positions.length !== 1) return null;
  return safeText([variant.option1, variant.option2, variant.option3][positions[0] - 1], 100);
}

/** Only source images physically associated with this exact public product.
 * A multivariant product needs an explicit, unique image for every variant.
 * Never reuse an unbound image across colors or create a speculative card.
 */
function variantImages(product: StoreProduct, variant: StoreVariant): string[] | null {
  const id = String(variant.id);
  const photos = product.images;
  if (!Array.isArray(photos) || !photos.length) return null;
  const matches = photos.filter(photo => photo && safeOwnedImage(photo.src) &&
    Array.isArray(photo.variant_ids) && photo.variant_ids.map(String).includes(id));
  const featured = variant.featured_image;
  let cover: StoreImage | undefined;
  if (featured != null) {
    // When Shopify supplies both ID and src, both must agree.
    if (!safeOwnedImage(featured.src)) return null;
    const featuredId = featured.id == null ? null : String(featured.id);
    const found = photos.filter(photo => photo && photo.src === featured.src &&
      (featuredId === null || String(photo.id) === featuredId));
    if (found.length !== 1) return null;
    cover = found[0];
    if (Array.isArray(cover.variant_ids) && cover.variant_ids.length &&
        !cover.variant_ids.map(String).includes(id)) return null;
  } else if (matches.length) {
    cover = matches[0];
  } else if (product.variants.length === 1) {
    // Only one variant exists, so the first real product image is unambiguous.
    cover = photos[0];
    if (Array.isArray(cover.variant_ids) && cover.variant_ids.length &&
        !cover.variant_ids.map(String).includes(id)) return null;
  }
  if (!cover || !safeOwnedImage(cover.src)) return null;
  if (product.variants.length > 1 && Array.isArray(cover.variant_ids) && cover.variant_ids.length > 1) return null;
  // Extra images for single-variant products can be used only when the source
  // has explicitly associated them with this variant; generic product images
  // might include size charts or other colors and never become extra angles.
  const associated = matches.filter(photo => photo.variant_ids?.length === 1);
  const urls = [...new Set([cover.src, ...associated.map(photo => photo.src).filter(safeOwnedImage)])];
  return urls;
}

function buildNewProductSnapshots(products: StoreProduct[]): NewProductGroup[] {
  const ids = new Set<string>();
  const skuCounts = new Map<string, number>();
  for (const product of products) {
    const id = String(product.id ?? "");
    if (!/^\d+$/.test(id) || ids.has(id)) return [];
    ids.add(id);
    for (const variant of product.variants) {
      const sku = typeof variant.sku === "string" ? normalize(variant.sku) : "";
      if (sku) skuCounts.set(sku, (skuCounts.get(sku) ?? 0) + 1);
    }
  }
  const groups: NewProductGroup[] = [];
  const since = Date.parse(AUTO_GALLERY_ONBOARDING_SINCE);
  for (const product of products) {
    const created = exactStoreDate(product.created_at);
    const published = exactStoreDate(product.published_at);
    // A pre-existing or previously withdrawn product is not a new upload.
    if (!Number.isFinite(created) || !Number.isFinite(published) ||
        created < since || published < created || published > Date.now() ||
        !Array.isArray(product.tags) ||
        product.tags.some(tag => typeof tag !== "string" || tag.trim().toLowerCase() === AUTO_GALLERY_EXCLUSION_TAG)) continue;
    const handle = product.handle;
    const title = safeText(product.title);
    const brand = safeText(product.vendor, 100);
    if (!handle || !/^[A-Za-z0-9א-ת][A-Za-z0-9א-ת-]{0,254}$/.test(handle) || !title || !brand) continue;
    const cards: CarouselItem[] = [];
    const covers = new Set<string>(), variantLabels = new Set<string>();
    for (const variant of product.variants) {
      const variantId = String(variant.id ?? "");
      const variantTitle = safeText(variant.title, 150);
      if (product.variants.length > 1 && (!variantTitle || variantTitle === "Default Title" ||
          variantLabels.has(variantTitle))) break;
      if (variantTitle) variantLabels.add(variantTitle);
      const sku = safeText(variant.sku, 100);
      // Missing SKU is permitted only with the exact unique variant ID. A
      // duplicate or malformed nonempty SKU is not a safe join.
      if ((variant.sku && !sku) || (sku && skuCounts.get(normalize(sku)) !== 1)) break;
      const images = variantImages(product, variant);
      if (!images || covers.has(images[0])) break;
      covers.add(images[0]);
      const color = galleryColor(product, variant);
      const name = product.variants.length > 1 ? title + " – " + variantTitle : title;
      const description = "לתמונות ולפרטים המלאים, למחיר העדכני ולרכישה עברו לעמוד המוצר בחנות טופ תיק.";
      const id = "shopify-" + variantId;
      const sourceUrl = "https://www.toptik.co.il/products/" + encodeURIComponent(handle);
      cards.push({
        id, title: name, description, seoTitle: name + " | טופ תיק", seoDescription: description,
        catalogNumber: sku, color, sourceUrl, shopifyLink: { handle, variantId, isPublished: true },
        coverImagePath: images[0], coverImageAlt: name, displayOrder: 0, isActive: true, colors: [],
        techSpecs: { specs: [{ heading: "פרטי מוצר", items: [
          { label: "מותג", value: brand }, ...(color ? [{ label: "צבע", value: color }] : []),
        ] }], colors: [], category: categories[product.product_type?.trim().toLowerCase()] ?? null },
        angles: images.map((imagePath, angleOrder) => ({
          id: id + "-angle-" + (angleOrder + 1), itemId: id,
          angleKey: "angle-" + (angleOrder + 1), imagePath,
          imageAlt: name + ", תמונה " + (angleOrder + 1), angleOrder,
        })),
      });
    }
    // The monitor sees the whole product as missing if any color is ambiguous;
    // never silently pass a product with only a subset of its new variants.
    if (cards.length === product.variants.length && cards.length > 0)
      groups.push({ productId: String(product.id), handle, cards });
  }
  return groups;
}

function sameProductPath(raw: string | null | undefined, handle: string): boolean {
  if (!raw) return false;
  try {
    const url = new URL(raw);
    return url.protocol === "https:" && ["www.toptik.co.il", "toptik.co.il"].includes(url.hostname) &&
      decodeURIComponent(url.pathname.replace(/\/$/, "")) === "/products/" + handle;
  } catch { return false; }
}

export function appendNewPublishedStoreProducts(items: readonly CarouselItem[], index: Index | null): CarouselItem[] {
  const result = [...items];
  const groups = index ? newProductSnapshots.get(index) : undefined;
  if (!groups) return result;
  let order = items.reduce((max, item) => Math.max(max, item.displayOrder), -1);
  for (const group of groups) {
    const ids = new Set(group.cards.map(card => card.id));
    const variants = new Set(group.cards.map(card => card.shopifyLink?.variantId));
    const skus = new Set(group.cards.map(card => normalize(card.catalogNumber ?? "")).filter(Boolean));
    const covers = new Set(group.cards.map(card => card.coverImagePath));
    // All curated and hidden rows are still present at this stage. The entire
    // handle is blocked on any collision, even when a SKU-less hidden row has
    // only its exact source URL or photo left. No rows are written or changed.
    if (result.some(item =>
      ids.has(item.id) || item.shopifyLink?.handle === group.handle ||
      item.previousStoreHandle === group.handle ||
      (item.shopifyLink?.variantId && variants.has(item.shopifyLink.variantId)) ||
      skus.has(normalize(item.catalogNumber ?? "")) ||
      covers.has(item.coverImagePath) || (item.angles ?? []).some(angle => covers.has(angle.imagePath)) ||
      sameProductPath(item.sourceUrl, group.handle))) continue;
    for (const card of group.cards) result.push({ ...card, displayOrder: ++order });
  }
  return result;
}


// Only a complete public catalog may retire links. Never infer a new variant
// from a similar name, and never replace a manually reviewed gallery photo.
export function completeIndex(products: StoreProduct[]): Index {
  const index = classificationIndex(products);
  const variants = new Map<string, Binding>();
  const handles = new Set<string>();
  for (const product of products) {
    const handle = product.handle;
    if (!handle || handles.has(handle) || !product.variants.length) return index;
    handles.add(handle);
    for (const variant of product.variants) {
      const id = String(variant.id ?? "");
      if (!/^\d+$/.test(id) || variants.has(id)) return index;
      variants.set(id, { handle, sku: normalize(variant.sku || ""),
        title: product.variants.length === 1 ? product.title?.trim() : undefined });
    }
  }
  if (variants.size) {
    snapshots.set(index, variants);
    try { newProductSnapshots.set(index, buildNewProductSnapshots(products)); }
    catch { console.warn("AUTO_GALLERY_ONBOARDING_UNAVAILABLE"); }
    // Exact public identity evidence for explicitly reviewed supplements only.
    // Added only after the complete-catalog uniqueness checks. This projection
    // does not authorize new items or mutate stored editor rows.
    for (const product of products) {
      if (!["Secrid", "Toptik.co.il", "The Amazing Pocket Chair"].includes(product.vendor) ||
          !product.handle || !/^\d+$/.test(String(product.id ?? "")) ||
          !Array.isArray(product.images)) continue;
      const images = product.images.flatMap(image => image && typeof image.src === "string" ? [image.src] : []);
      for (const variant of product.variants) {
        const id = String(variant.id ?? "");
        index.set("reviewed-variant:" + id, { brand: "brand:" + product.vendor.toLowerCase(), series: null, category: null,
          reviewedVariant: { productId: String(product.id), handle: product.handle,
            vendor: product.vendor, sku: variant.sku || null, images,
            featuredImage: variant.featured_image?.src ?? null } });
      }
    }
  }
  return index;
}

export async function readStoreClassification(): Promise<Map<string,Classification | null> | null> {
  // Read public catalog data only, never prices, stock, credentials or customers.
  // Bound total cold-fetch time; an unavailable store must not take down gallery.
  const signal = AbortSignal.timeout(2500);
  const products: StoreProduct[] = [];
  try {
    for (let page = 1; page <= 8; page++) {
      const response = await fetch(`https://www.toptik.co.il/products.json?limit=250&page=${page}`, {
        next: { revalidate: 300 }, signal,
      });
      if (!response.ok) throw new Error("STORE_CLASSIFICATION_READ_FAILED");
      const body = await response.json();
      if (!Array.isArray(body.products)) throw new Error("STORE_CLASSIFICATION_SHAPE_INVALID");
      products.push(...body.products);
      if (body.products.length < 250) return completeIndex(products);
    }
    throw new Error("STORE_CLASSIFICATION_INCOMPLETE");
  } catch {
    console.warn("STORE_CLASSIFICATION_UNAVAILABLE");
    return null;
  }
}

export function applyStoreClassification(items: CarouselItem[], index: Map<string,Classification | null> | null): CarouselItem[] {
  if (!index) return items;
  const bindings = snapshots.get(index);
  // New public cards already carry the exact storefront title (and explicit
  // variant label). The legacy dash-to-color rewrite can mislabel such titles.
  const automaticCards = new Map((newProductSnapshots.get(index) ?? [])
    .flatMap(group => group.cards.map(card => [card.id, card] as const)));
  const verified = items.flatMap(item => {
    const link = item.shopifyLink;
    if (!bindings || !item.isActive || !link?.isPublished) return [item];
    const current = bindings.get(link.variantId);
    if (!current) return [];
    const moved = current.handle !== link.handle;
    const key = normalize(item.catalogNumber ?? "");
    const identity = index.get(key)?.identity;
    if (moved && (!key || key !== current.sku || identity?.variantId !== link.variantId ||
      identity.handle !== current.handle)) return [];
    if (!moved && (!current.sku || current.sku !== key)) return [item];
    const automatic = automaticCards.get(item.id);
    const exactAutomaticCard = automatic && automatic.shopifyLink?.variantId === link.variantId &&
      automatic.title === item.title && automatic.coverImagePath === item.coverImagePath;
    return [{ ...item, title: exactAutomaticCard ? item.title : current.title?.replace(/ – /g, " בצבע ") || item.title,
      ...(moved ? { previousStoreHandle: link.handle, shopifyLink: { ...link, handle: current.handle } } : {}) }];
  });
  return verified.map(item => {
    const value = index.get(normalize(item.catalogNumber ?? ""));
    if (!value) return item;
    let classified = item;
    if (!brandForItem(item)) {
      const identity = value.identity;
      const link = item.shopifyLink;
      // The public store is the source for a missing brand only when the exact
      // published purchase identity agrees. Never infer it from a title/SKU
      // prefix, override explicit conflicting data, or revive a hidden item.
      if (!item.isActive || hasDeclaredBrand(item) || !identity || link?.isPublished !== true ||
        exactSku(item.catalogNumber ?? "") !== identity.sku ||
        link.handle !== identity.handle || link.variantId !== identity.variantId) return item;
      classified = { ...item, techSpecs: { ...(item.techSpecs ?? { specs: [], colors: [] }),
        specs: [...(item.techSpecs?.specs ?? []), { heading: "פרטי מוצר", items: [{ label: "מותג", value: identity.vendor }] }] } };
    }
    if (value.brand !== brandForItem(classified)?.key) return item;
    // One existing gallery item has a separately created storefront listing.
    // Require the exact, unique public variant. A draft, a missing catalog,
    // an unpublished binding or a different colour cannot supply this link.
    const identity = value.identity;
    if (classified.isActive && classified.shopifyLink == null &&
        classified.id === "1e38395c-0c91-4a31-9df8-9645a4f555b2" &&
        classified.catalogNumber === "P10ZJT06-24U-TU" && value.brand === "mandarina-duck" &&
        identity?.sku === "P10ZJT0624U" && identity.handle === "p10zjt0624u" &&
        identity.variantId === "68867140845818") {
      classified = { ...classified, shopifyLink: {
        handle: identity.handle, variantId: identity.variantId, isPublished: true,
      } };
    }
    return { ...classified, series: value.series,
      ...(value.category ? { techSpecs: { ...(classified.techSpecs ?? { specs: [], colors: [] }), category: value.category } } : {}) };
  });
}
