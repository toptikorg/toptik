import "server-only";
import type { CarouselItem } from "./types";
import { brandForItem } from "./brands";
import { REVIEWED_SERIES, type GallerySeries } from "./series";
import type { ProductCategory } from "./categories";

type StoreProduct = { id?: number | string; images?: { src?: string }[]; title?: string; vendor: string; product_type: string; tags: string[]; handle?: string; variants: { sku: string; id?: string | number; featured_image?: { src?: string } | null }[] };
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
    return [{ ...item, title: current.title?.replace(/ – /g, " בצבע ") || item.title,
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
