"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { CarouselGrid } from "@/components/carousel/CarouselGrid";
import BrandPicker from "@/components/carousel/BrandPicker";
import { CategoryNav } from "@/components/carousel/CategoryNav";
import { ProductModal } from "@/components/carousel/ProductModal";
import { lockModalScroll } from "@/lib/carousel/modal-scroll-lock";
import { MobileStoreBar } from '@/components/commerce/MobileStoreBar';
import { TechSpecsModal } from "@/components/carousel/TechSpecsModal";
import { AccessibilityWidget } from "@/components/AccessibilityWidget";
import { ReviewWidget } from "@/components/reviews/ReviewWidget";
import { CarouselItem, CarouselPayload } from "@/lib/carousel/types";
import {
  CAROUSEL_UNAVAILABLE_MESSAGE,
  fallbackCarouselPayload,
  isUnavailableCarouselPayload,
} from "@/lib/carousel/fallback-data";
import { buildModelSiblingSwatches, resolveItemSwatches, type ResolvedSwatch } from "@/lib/carousel/colors";
import { availableSeries, filterBySeries } from "@/lib/carousel/series";
import {
  availableBrands,
  filterByBrand,
  parseBrandParam,
  urlWithBrand,
} from "@/lib/carousel/brands";
import {
  CategoryKey,
  DEFAULT_CATEGORY,
  filterByCategory,
  parseCategoryParam,
} from "@/lib/carousel/categories";
import { CAROUSEL_VISIBLE_HEADING } from "@/lib/seo/site";
import { orderedPublicItems } from "@/lib/carousel/ordered-items";
import type { GalleryBrand } from "@/lib/carousel/brands";

export default function CarouselPageClient() {
  const [payload, setPayload] = useState<CarouselPayload>(fallbackCarouselPayload);
  const [isLoading, setIsLoading] = useState(true);
  const [firstPage, setFirstPage] = useState<{ brands: GalleryBrand[]; total: number; swatches: Record<string, ResolvedSwatch[]>; selection: { brand: string; series: string; category: CategoryKey } } | null>(null);
  const [catalogFailed, setCatalogFailed] = useState(false);
  const [selectedItem, setSelectedItem] = useState<CarouselItem | null>(null);
  const [techSpecsItem, setTechSpecsItem] = useState<CarouselItem | null>(null);
  const hasProductDialog = Boolean(selectedItem || techSpecsItem);
  useEffect(() => {
    if (hasProductDialog) return lockModalScroll(window);
  }, [hasProductDialog]);
  const productOpener = useRef<HTMLElement | null>(null);
  const specsOpener = useRef<HTMLElement | null>(null);
  const [requestedSeries, setRequestedSeries] = useState(() =>
    typeof window === "undefined" ? "all" : new URL(window.location.href).searchParams.get("series") ?? "all");
  const [requestedBrand, setRequestedBrand] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    return new URL(window.location.href).searchParams.get("brand");
  });
  const [activeCategory, setActiveCategory] = useState<CategoryKey>(() => {
    if (typeof window === "undefined") return DEFAULT_CATEGORY;
    const param = new URL(window.location.href).searchParams.get("category");
    return parseCategoryParam(param);
  });

  const onApplyFilters = useCallback((series: string, category: CategoryKey) => {
    setRequestedSeries(series);
    setActiveCategory(category);
    setSelectedItem(null);
    setTechSpecsItem(null);
    const url = new URL(window.location.href);
    if (series === "all") url.searchParams.delete("series");
    else url.searchParams.set("series", series);
    if (category === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", category);
    window.history.replaceState(window.history.state, "", url.toString());
  }, []);
  const onChangeCategory = useCallback((key: CategoryKey) => {
    setActiveCategory(key);
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (key === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", key);
    window.history.replaceState(window.history.state, "", url.toString());
  }, []);

  const onChangeBrand = useCallback((key: string) => {
    setRequestedBrand(key);
    setRequestedSeries("all");
    setActiveCategory(DEFAULT_CATEGORY);
    setSelectedItem(null);
    setTechSpecsItem(null);
    const url = new URL(urlWithBrand(window.location.href, key));
    url.searchParams.delete("series");
    url.searchParams.delete("category");
    window.history.replaceState(window.history.state, "", url.toString());
  }, []);

  // GAL-027: the purchase button navigates to the store in the same tab. The
  // brand and category already live in the URL; this keeps the scroll position
  // too, so one Back drops the visitor exactly where they left the gallery.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const save = () => {
      try { sessionStorage.setItem(`carousel-scroll:${window.location.search}`, document.body.dataset.modalScrollY ?? String(window.scrollY)); } catch { /* private mode */ }
    };
    window.addEventListener("pagehide", save);
    return () => window.removeEventListener("pagehide", save);
  }, []);

  useEffect(() => {
    if (isLoading || firstPage) return;
    const key = `carousel-scroll:${window.location.search}`;
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (nav?.type === "back_forward") {
      try {
        const saved = Number(sessionStorage.getItem(key));
        if (Number.isFinite(saved) && saved > 0) {
          requestAnimationFrame(() => window.scrollTo(0, saved));
        }
      } catch { /* private mode */ }
    }
  }, [isLoading, firstPage]);

  useEffect(() => {
    const onPopState = () => {
      const params = new URL(window.location.href).searchParams;
      setRequestedBrand(params.get("brand"));
      setActiveCategory(parseCategoryParam(params.get("category")));
      setRequestedSeries(params.get("series") ?? "all");
      setSelectedItem(null);
      setTechSpecsItem(null);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let hasFirstPage = false;
    let completeReadFinished = false;
    const first = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const query = new URLSearchParams();
        for (const key of ["brand", "category", "series"]) {
          const value = params.get(key);
          if (value) query.set(key, value);
        }
        const url = "/api/carousel/first-page" + (query.size ? `?${query}` : "");
        const response = await fetch(url, { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(3000)]) });
        if (!response.ok) return;
        const data = await response.json();
        if (controller.signal.aborted || completeReadFinished || !Array.isArray(data.items) || data.items.length === 0 || data.items.length > 12 ||
            !data.settings || !Array.isArray(data.brands) || !data.selection || !data.swatches || !Number.isInteger(data.total)) return;
        setPayload(data);
        hasFirstPage = true;
        setFirstPage({ brands: data.brands, total: data.total, selection: data.selection, swatches: data.swatches });
        setIsLoading(false);
      } catch { /* The original complete read remains the fallback. */ }
    };
    void first();
    fetch("/api/carousel", { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to fetch carousel payload");
        return res.json();
      })
      .then((data: CarouselPayload) => {
        if (controller.signal.aborted) return;
        if (!data || !Array.isArray(data.items) || !data.settings) {
          throw new Error("Invalid carousel payload");
        }
        completeReadFinished = true;
        setPayload(data);
        setFirstPage(null);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        console.warn("Carousel unavailable", error);
        if (!hasFirstPage) setPayload(fallbackCarouselPayload);
        setCatalogFailed(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, []);

  const modelSiblings = useMemo(() => buildModelSiblingSwatches(payload.items.filter(i => i.isActive)), [payload.items]);

  const activeItems = useMemo(() => orderedPublicItems(payload.items), [payload.items]);

  const brands = useMemo(() => firstPage?.brands ?? availableBrands(activeItems), [activeItems, firstPage]);
  const galleryUnavailable = isUnavailableCarouselPayload(payload);
  const activeBrand = parseBrandParam(requestedBrand, brands);
  const brandLabel = brands.find(brand => brand.key === activeBrand)?.label ?? "כל המותגים";

  const onOpenItem = useCallback((item: CarouselItem, opener?: HTMLElement) => {
    productOpener.current = opener ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    const orderedAngles = [...item.angles].sort((a, b) => a.angleOrder - b.angleOrder);
    setSelectedItem({ ...item, angles: orderedAngles });
  }, []);

  // Clicking a colour swatch navigates to THAT colour's product (each colour is
  // its own catalog item). Opens/replaces the product modal with the target.
  const onNavigateToItem = useCallback(
      (id: string, opener?: HTMLElement) => {
      const target = payload.items.find((i) => i.id === id);
      if (!target) return;
        // Keep the original card when a modal swatch replaces the open product.
        if (!selectedItem) productOpener.current = opener ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
      const orderedAngles = [...target.angles].sort((a, b) => a.angleOrder - b.angleOrder);
      setSelectedItem({ ...target, angles: orderedAngles });
    },
    [payload.items, selectedItem],
  );

  const restoreOpener = useCallback((opener: HTMLElement | null) => {
    requestAnimationFrame(() => {
      if (opener?.isConnected && !opener.closest("[inert], [aria-hidden='true']")) {
        opener.focus({ preventScroll: true });
      }
    });
  }, []);
  const onCloseModal = useCallback(() => {
    setSelectedItem(null);
    restoreOpener(productOpener.current);
  }, [restoreOpener]);
  const onOpenTechSpecs = useCallback((item: CarouselItem, opener?: HTMLElement) => {
    specsOpener.current = opener ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    setTechSpecsItem(item);
  }, []);
  const onCloseTechSpecs = useCallback(() => {
    setTechSpecsItem(null);
    restoreOpener(specsOpener.current);
  }, [restoreOpener]);

  const brandItems = useMemo(() => filterByBrand(activeItems, activeBrand), [activeItems, activeBrand]);
  const series = useMemo(() => availableSeries(brandItems), [brandItems]);
  const activeSeries = series.some(entry => entry.key === requestedSeries) ? requestedSeries : "all";
  const seriesItems = useMemo(() => filterBySeries(brandItems, activeSeries), [brandItems, activeSeries]);
  const visibleItems = useMemo(() => filterByCategory(seriesItems, activeCategory), [seriesItems, activeCategory]);
  const firstPageMatches = !firstPage || (firstPage.selection.brand === activeBrand &&
    firstPage.selection.category === activeCategory && firstPage.selection.series === requestedSeries);

  return (
    <main className="carousel-page" id="main-content" data-mobile-store-page="carousel">
      <MobileStoreBar page="carousel" />
      {/* Black-leather background — texture generated entirely by SVG filters
          (no image asset), with 5 stacked lighting/texture layers above a
          #070605 base. Sits behind all content. */}
      <svg width="0" height="0" className="leather-defs" aria-hidden="true">
        <filter id="leatherGrain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.5 0.5" numOctaves="3" seed="14" stitchTiles="stitch" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.4 1.1" result="alpha" />
          <feSpecularLighting in="noise" surfaceScale="4.2" specularConstant="0.9" specularExponent="14" lightingColor="#8a7d6c" result="spec">
            <feDistantLight azimuth="245" elevation="42" />
          </feSpecularLighting>
          <feDiffuseLighting in="noise" surfaceScale="4.0" diffuseConstant="1.15" lightingColor="#6a5e52" result="diff">
            <feDistantLight azimuth="245" elevation="42" />
          </feDiffuseLighting>
          <feComposite in="spec" in2="diff" operator="over" result="emboss" />
          <feComposite in="emboss" in2="alpha" operator="in" result="grain" />
        </filter>
        <filter id="leatherPores" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.5 1.5" numOctaves="1" seed="9" stitchTiles="stitch" result="n" />
          <feDiffuseLighting in="n" surfaceScale="2.0" diffuseConstant="1.1" lightingColor="#4a423a" result="e">
            <feDistantLight azimuth="245" elevation="55" />
          </feDiffuseLighting>
        </filter>
      </svg>
      <div className="carousel-leather-bg" aria-hidden="true">
        <div className="leather-layer leather-grain" />
        <div className="leather-layer leather-pores" />
        <div className="leather-layer leather-glow" />
        <div className="leather-layer leather-rake" />
        <div className="leather-layer leather-vignette" />
      </div>

      <Link
        href="/admin"
        className="carousel-admin-secret-zone"
        aria-label="כניסת אדמין"
      />
      <header className="carousel-header">
        <div className="carousel-title-block" id="brand-selection" tabIndex={-1}>
          <BrandPicker
            brands={brands}
            value={activeBrand}
            onChange={onChangeBrand}
            disabled={isLoading || galleryUnavailable || Boolean(firstPage)}
          />
          <h1 className="collection-title">{CAROUSEL_VISIBLE_HEADING}</h1>
        </div>
        <div className="carousel-header-actions">
          <Link className="carousel-back-link" href="https://www.toptik.co.il/">
            חזרה לחנות
          </Link>
        </div>
        <ReviewWidget />
      </header>

      <p className="carousel-showroom-note" dir="rtl">
        הגלריה של TopTik מאפשרת להכיר כל דגם, להשוות תמונות, זוויות ומידות, ולבחור בביטחון.
        <br />
        <span id="carousel-brand-help">לבחירת מותג, לחצו על שם המותג מעל הקולקציה</span>
      </p>

      <p className="carousel-whatsapp-contact" dir="rtl">
        <a href="https://wa.me/972544444918" target="_blank" rel="noopener noreferrer">
          שאלה על מוצר? דברו איתנו בוואטסאפ
        </a>
      </p>

      {isLoading || !firstPageMatches ? (
        <div className="carousel-loading carousel-loading--pending" role="status" aria-live="polite"><h2>טוענים את המוצרים…</h2><p>אפשר להמתין כאן. הגלריה תופיע כשהטעינה תסתיים.</p></div>
      ) : galleryUnavailable ? (
        <div id="carousel-brand-results" className="carousel-loading carousel-brand-empty" role="status" dir="rtl">
          <p>{CAROUSEL_UNAVAILABLE_MESSAGE}</p>
          <button type="button" onClick={() => window.location.reload()}>ניסיון נוסף</button>
        </div>
      ) : (
        <div className="carousel-page-body" dir="rtl">
          <CategoryNav key={activeBrand} items={brandItems} active={activeCategory}
            disabled={Boolean(firstPage)}
            brandLabel={activeBrand === "all" ? undefined : brandLabel}
            activeSeries={activeSeries} onApply={onApplyFilters} />
          <div id="carousel-brand-results" className="carousel-brand-results">
            <p className="carousel-brand-status" role="status">
              {brandLabel}: {firstPage?.total ?? visibleItems.length} מוצרים בקטלוג בסינון הנבחר
            </p>
            {visibleItems.length > 0 ? (
              <CarouselGrid
                items={visibleItems}
                pending={Boolean(firstPage)}
                totalCount={firstPage?.total}
                selectionKey={JSON.stringify([activeBrand, activeSeries, activeCategory])}
                initialSwatches={firstPage?.swatches}
                brandLabel={brandLabel}
                category={activeCategory}
                onOpenItem={onOpenItem}
                onOpenTechSpecs={onOpenTechSpecs}
                onNavigateToItem={onNavigateToItem}
              />
            ) : (
              <div className="carousel-brand-empty" role="status">
                <p>{activeItems.length === 0
                  ? "אין כרגע מוצרים להצגה בגלריה."
                  : `לא נמצאו מוצרים של ${brandLabel} בקטגוריה זו.`}</p>
                {activeCategory !== "all" && (
                  <button type="button" onClick={() => onChangeCategory("all")}>
                    הצגת כל המוצרים של {brandLabel}
                  </button>
                )}
              </div>
            )}
          </div>
          <p className="carousel-catalog-progress" role="status" aria-live="polite">
            {firstPage ? (catalogFailed ? "טעינת יתר המוצרים לא הושלמה." : "טוענים את יתר המוצרים…") : ""}
            {firstPage && catalogFailed && <button type="button" onClick={() => window.location.reload()}>ניסיון נוסף</button>}
          </p>
        </div>
      )}

      <ProductModal
        key={selectedItem?.id ?? "none"}
        item={selectedItem}
        colors={selectedItem ? resolveItemSwatches(modelSiblings.get(selectedItem.id)) : []}
        onClose={onCloseModal}
        onOpenTechSpecs={onOpenTechSpecs}
        onNavigateToItem={onNavigateToItem}
      />

      <TechSpecsModal item={techSpecsItem} onClose={onCloseTechSpecs} />

      <AccessibilityWidget />
    </main>
  );
}
