"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import Image from "next/image";
import { A11y, Keyboard, Virtual } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { CarouselItem } from "@/lib/carousel/types";
import { shopperCardTitle } from "@/lib/carousel/shopper-card-title";
import { buildModelSiblingSwatches, colorSwatchStyle, resolveItemSwatches, type ResolvedSwatch } from "@/lib/carousel/colors";
import { productSourceAlt } from "@/lib/carousel/product-image";
import { trimmedProductSrc, CARD_IMG_WIDTH, COMPACT_CARD_IMG_WIDTH, COMPACT_CARD_MEDIA, MODAL_IMG_WIDTH } from "@/lib/carousel/trim-src";
import { purchaseUrlFor } from "@/lib/carousel/purchase-links";
import { descriptionWithoutCatalogNumber } from "@/lib/carousel/description";
import { productCardSummary, reviewedProductCardSummary } from "@/lib/carousel/card-summary";
import buyerCardCopy from "@/lib/carousel/buyer-card-copy.json";
import { productImageIdentity } from "@/lib/carousel/product-image";
import { statusLine } from "@/lib/carousel/selection-summary";
import { carouselRenderKey } from "@/lib/carousel/render-key";
import { scheduleImageHeight, syncSlideHeight, syncSlideInteraction } from "@/lib/carousel/slide-interaction";
import type { CategoryKey } from "@/lib/carousel/categories";
import { ReliableProductImage, type ProductImageState } from "./ReliableProductImage";

import "swiper/css";

type CarouselGridProps = {
  brandLabel: string;
  category: CategoryKey;
  items: CarouselItem[];
  pending?: boolean;
  totalCount?: number;
  selectionKey?: string;
  initialSwatches?: Record<string, ResolvedSwatch[]>;
  /** Deprecated and ignored: the gallery no longer moves by itself. Kept so callers still compile. */
  autoplayMs?: number;
  /** Preview-only choice of control placement: "side" (arrows on the card sides) or "bar" (bottom control bar). */
  onOpenItem: (item: CarouselItem, opener?: HTMLElement) => void;
  onOpenTechSpecs: (item: CarouselItem, opener?: HTMLElement) => void;
  onNavigateToItem: (itemId: string, opener?: HTMLElement) => void;
};

// Warm a card's first few angle images when the user signals open-intent
// (hover/touch). These are loaded at the MODAL width tier — the EXACT trim URL
// the product modal will request — so opening it paints from cache. The modal
// itself then warms the remaining angles and every other colour. Capped to keep
// the on-hover cost bounded (esp. on mobile touch).
function preloadAngleImages(item: CarouselItem) {
  if (typeof window === "undefined") return;
  const paths = (item.angles.length > 0
    ? item.angles.map((a) => a.imagePath)
    : [item.coverImagePath]
  )
    .filter((p): p is string => Boolean(p))
    .slice(0, 4);
  for (const path of paths) {
    const image = new window.Image();
    image.decoding = "async";
    image.src = trimmedProductSrc(path, MODAL_IMG_WIDTH, productSourceAlt(item, path));
  }
}

// Warm a single colour image at the CARD width — the EXACT URL the card renders
// when that swatch is clicked. Browser-cached (immutable), so repeat warms are
// free; a subsequent swatch click paints from cache.
function warmCardImage(path: string | null | undefined, width: number) {
  if (typeof window === "undefined" || !path) return;
  const image = new window.Image();
  image.decoding = "async";
  image.src = trimmedProductSrc(path, width);
}

// Warm EVERY swatch colour of a card at card width, so picking a colour IN THE
// GRID (before the modal is ever opened) is instant — the same preload-on-intent
// methodology used inside the modal. Triggered on card hover/touch/focus.
function preloadCardSwatches(swatches: ResolvedSwatch[], width: number) {
  for (const swatch of swatches) warmCardImage(swatch.imagePath, width);
}

function extractCatalogNumber(item: CarouselItem) {
  const explicit = item.catalogNumber?.trim();
  if (explicit) return explicit;
  const titleToken = item.title.match(/[A-Z0-9]{2,}(?:[-_/][A-Z0-9]{2,})+/i)?.[0];
  return titleToken ?? "";
}

function chunkItems(items: CarouselItem[], size: number) {
  const chunks: CarouselItem[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

// Every card and every automatic image fallback belong to one exact item.
export function CatalogCard({
  item,
  swatches,
  onOpenItem,
  onOpenTechSpecs,
  onNavigate,
  onImageUnavailable,
  onImageReady,
  interactive = true,
  imageWidth = CARD_IMG_WIDTH,
  priority = false,
  controlsDisabled = false,
}: {
  item: CarouselItem;
  swatches: ResolvedSwatch[];
  onOpenItem: (item: CarouselItem, opener?: HTMLElement) => void;
  onOpenTechSpecs: (item: CarouselItem, opener?: HTMLElement) => void;
  onNavigate: (itemId: string, opener?: HTMLElement) => void;
  /** false = editorial embed: keep the image, details and store button, but no
   *  overlays or dialogs of any kind (nothing an extension could block). */
  interactive?: boolean;
  imageWidth?: number;
  priority?: boolean;
  controlsDisabled?: boolean;
  onImageUnavailable: (identity: string) => void;
  onImageReady: () => void;
}) {
  const displayed = item.coverImagePath;
  const [imageState, setImageState] = useState<ProductImageState>("loading");
  const imageReady = imageState === "ready";
  const catalog = extractCatalogNumber(item);
  const label = shopperCardTitle(item, swatches);
  const purchaseUrl = purchaseUrlFor(item.catalogNumber, item.shopifyLink);
  const description = descriptionWithoutCatalogNumber(item.description, catalog);

  const shortDescription = reviewedProductCardSummary(item.catalogNumber, buyerCardCopy, item.shopifyLink) || productCardSummary(description);

  const namedSwatches = swatches.some(swatch => !swatch.hex);
  const colorChooser = interactive && swatches.length > 0 && (
    <div className="catalog-card-colors" dir="rtl">
      <span className="catalog-card-colors-label">צבעים</span>
      <div className="catalog-card-colors-dots">
        {swatches.map((swatch) => {
          const actionable = Boolean(swatch.imagePath);
          return (
            <button
              key={swatch.key}
              type="button"
              disabled={controlsDisabled}
              tabIndex={controlsDisabled ? -1 : undefined}
              className={`catalog-card-color-dot${!swatch.hex ? " is-color-name" : ""}${swatch.isCurrent ? " is-current" : ""}${actionable ? " is-actionable" : ""}`}
              title={swatch.name}
              aria-label={swatch.name}
              aria-current={swatch.isCurrent || undefined}
              onMouseEnter={() => { if (!controlsDisabled) warmCardImage(swatch.imagePath, imageWidth); }}
              onFocus={() => { if (!controlsDisabled) warmCardImage(swatch.imagePath, imageWidth); }}
              onTouchStart={() => { if (!controlsDisabled) warmCardImage(swatch.imagePath, imageWidth); }}
              onClick={(e) => {
                e.stopPropagation();
                // Each swatch IS its own product — navigate to it (unless
                // it's the colour already shown on this card).
                if (!swatch.isCurrent && swatch.itemId) onNavigate(swatch.itemId, e.currentTarget);
              }}
              onKeyDown={(e) => e.stopPropagation()}
            >
              {!swatch.hex ? swatch.name : (
                <span aria-hidden="true" style={colorSwatchStyle(swatch)} />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <article
      className={`catalog-card${namedSwatches ? " has-named-colors" : ""}`}
      style={{ visibility: imageReady ? undefined : "hidden" }}
      aria-hidden={!imageReady || undefined}
      aria-busy={!imageReady}
    >
      <div className="catalog-card-body swiper-no-swiping">
        {catalog && <div className="catalog-card-catalog">מספר קטלוגי: {catalog}</div>}
        <div className="catalog-card-main">
          <div className="catalog-card-title">{label}</div>
          {shortDescription && (
            <div className="catalog-card-short-description">
              <p className="catalog-card-description">{shortDescription}</p>
              {description && <details className="catalog-card-full-description">
                <summary>לתיאור המלא</summary>
                <div className="catalog-card-description">{description}</div>
              </details>}
            </div>
          )}
        </div>
        <div className="catalog-card-actions">
          {purchaseUrl && (
            <a
              className="catalog-card-buy-btn"
              /* GAL-027: same tab; one Back returns to the gallery */
              href={purchaseUrl}
              data-mobile-store-link=""
              data-product-name={item.title}
              onClick={(e) => e.stopPropagation()}
              aria-label={`להמשך רכישה בחנות TopTik: ${label}`}
            >
              <span>להמשך רכישה בחנות TopTik</span>
            </a>
          )}
          {interactive && (item.sourceUrl || (item.techSpecs?.specs?.length ?? 0) > 0) && (
            <button
              className="catalog-card-tech-btn"
              disabled={controlsDisabled}
              tabIndex={controlsDisabled ? -1 : undefined}
              onClick={(e) => {
                e.stopPropagation();
                onOpenTechSpecs({ ...item, title: label }, e.currentTarget);
              }}
              aria-label={`פרטי הדגם ${label}`}
            >
              <span>פרטי הדגם</span>
            </button>
          )}
        </div>
      </div>
      <div className="catalog-card-visual">
        <div
          className="catalog-card-image-wrap"
          onMouseEnter={() => { if (!controlsDisabled) { preloadAngleImages(item); preloadCardSwatches(swatches, imageWidth); } }}
          onFocus={() => { if (!controlsDisabled) { preloadAngleImages(item); preloadCardSwatches(swatches, imageWidth); } }}
          onTouchStart={() => { if (!controlsDisabled) { preloadAngleImages(item); preloadCardSwatches(swatches, imageWidth); } }}
          onClick={interactive && !controlsDisabled ? (event) => onOpenItem(item, event.currentTarget) : undefined}
          role={interactive ? "button" : undefined}
          tabIndex={interactive ? (controlsDisabled ? -1 : 0) : undefined}
          aria-disabled={controlsDisabled || undefined}
          aria-label={interactive ? `הגדלת התמונה של ${label}` : undefined}
          onKeyDown={interactive ? (event) => {
            if (controlsDisabled) return;
            if (event.target !== event.currentTarget) return;
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              onOpenItem(item, event.currentTarget);
            }
          } : undefined}
        >
          <ReliableProductImage
            priority={priority}
            item={item}
            preferredSrc={displayed}
            width={imageWidth}
            className="catalog-card-image"
            onStateChange={(state) => {
              setImageState(state);
              if (state === "unavailable") onImageUnavailable(productImageIdentity(item));
              if (state === "ready") onImageReady();
            }}
          />

          {/* The entire image already opens this view by pointer, Enter or Space. */}
          {interactive && (
            <span className="catalog-card-cta catalog-card-cta--icon" aria-hidden="true">
              <Image src="/magnifier.png" width={53} height={53} alt="" className="catalog-card-cta-icon" />
            </span>
          )}
        </div>
        {/* Keep colour buttons outside the image's keyboard and pointer target. */}
        {colorChooser}
      </div>
    </article>
  );
}

export function CarouselGrid({ items, brandLabel, category, onOpenItem, onOpenTechSpecs, onNavigateToItem, pending = false, totalCount, selectionKey, initialSwatches }: CarouselGridProps) {
  // Mounted only after fresh data arrives on the client. Starting at four on
  // a phone used to mount desktop images and immediately throw the slides away.
  const [perPage, setPerPage] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches ? 2 : 4,
  );
  const [imageWidth, setImageWidth] = useState(() =>
    typeof window !== "undefined" && window.matchMedia(COMPACT_CARD_MEDIA).matches ? COMPACT_CARD_IMG_WIDTH : CARD_IMG_WIDTH,
  );
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const compact = window.matchMedia(COMPACT_CARD_MEDIA);
    const apply = () => {
      setPerPage(mq.matches ? 2 : 4);
      setImageWidth(compact.matches ? COMPACT_CARD_IMG_WIDTH : CARD_IMG_WIDTH);
    };
    apply();
    mq.addEventListener("change", apply);
    compact.addEventListener("change", apply);
    return () => {
      mq.removeEventListener("change", apply);
      compact.removeEventListener("change", apply);
    };
  }, []);
  const [unavailableImages, setUnavailableImages] = useState<Set<string>>(() => new Set());
  // Presentation-only filter. Keep the supplied catalog and persisted rows intact.
  const visibleItems = useMemo(
    () => unavailableImages.size === 0
      ? items
      : items.filter((item) => !unavailableImages.has(productImageIdentity(item))),
    [items, unavailableImages],
  );
  const pages = useMemo(() => chunkItems(visibleItems, perPage), [visibleItems, perPage]);
  // Expanding a first page is not a new selection: do not remount its images.
  // Other consumers keep their original behavior; filters/media failures reset.
  const swiperKey = useMemo(() => carouselRenderKey(perPage, visibleItems, selectionKey, unavailableImages.size),
    [visibleItems, perPage, selectionKey, unavailableImages.size]);
  // The first response already includes colours across the full selection.
  // Fall back to a local map if a partial response lacks even one entry.
  const modelSiblings = useMemo(() => {
    if (initialSwatches && visibleItems.every(item => Array.isArray(initialSwatches[item.id]))) return null;
    return buildModelSiblingSwatches(visibleItems);
  }, [initialSwatches, visibleItems]);
  const [swiperInstance, setSwiperInstance] = useState<SwiperType | null>(null);
  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const movingRef = useRef(false);
  const syncInteraction = (swiper: SwiperType, moving: boolean) => {
    movingRef.current = moving;
    syncSlideInteraction(swiper.el, swiper.activeIndex, moving);
    setIsTransitioning(moving);
  };
  const total = totalCount ?? visibleItems.length;
  const first = Math.min(total, activeIndex * perPage + 1);
  const last = Math.min(total, (activeIndex + 1) * perPage);
  const status = statusLine({ brandLabel, category, first, last, total });
  const progressPct = pages.length > 0 ? Math.round((Math.min(activeIndex + 1, pages.length) / pages.length) * 100) : 0;
  const prevDisabled = pending || isBeginning;
  const nextDisabled = pending || isEnd;

  return (
    <section
      className="catalog-carousel"
      aria-label="בחירת מוצר"
      data-nav-variant="top"
    >
      {visibleItems.length < items.length && (
        <p role="status">חלק מתמונות המוצרים אינן זמינות כרגע. הפריטים האלה הוסתרו זמנית מהגלריה.</p>
      )}
      {pages.length > 0 && <>
      <div className="carousel-navrow" role="group" aria-label="ניווט בין מוצרים" dir="rtl">
        <button
          type="button"
          className="carousel-navrow-btn"
          aria-label="מוצרים קודמים"
          aria-disabled={prevDisabled}
          disabled={prevDisabled}
          onClick={() => { if (!movingRef.current) swiperInstance?.slidePrev(); }}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          <span className="carousel-navrow-label">מוצרים קודמים</span>
        </button>
        <div className="carousel-navrow-info">
          <p className="carousel-position" role="status" aria-live="polite" data-testid="carousel-position">
            {status}
          </p>
          {pages.length > 1 && <p className="carousel-browse-help">לצפייה בהמשך המבחר, לחצו על ״מוצרים נוספים״</p>}
          <div className="carousel-progress" aria-hidden="true"><span style={{ width: `${progressPct}%` }} /></div>
        </div>
        <button
          type="button"
          className="carousel-navrow-btn"
          aria-label="מוצרים נוספים"
          aria-disabled={nextDisabled}
          disabled={nextDisabled}
          onClick={() => { if (!movingRef.current) swiperInstance?.slideNext(); }}
        >
          <span className="carousel-navrow-label">מוצרים נוספים</span>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
      </div>
      <Swiper
        key={swiperKey}
        // Text selection and links keep native pointer behavior; images still swipe.
        noSwiping={true}
        noSwipingClass="swiper-no-swiping"
        modules={[Keyboard, A11y, Virtual]}
        // One slide per view already keeps both immediate neighbours in the
        // virtual window. Extra slides make far-off photos compete for decode.
        virtual={{ enabled: true, cache: false, addSlidesBefore: 0, addSlidesAfter: 0 }}
        slidesPerView={1}
        autoHeight={true}
        initialSlide={0}
        speed={450}
        preventInteractionOnTransition={true}
        navigation={false}
        pagination={false}
        keyboard={{ enabled: true, onlyInViewport: true }}
        a11y={{
          enabled: true,
          scrollOnFocus: false,
          prevSlideMessage: "מוצרים קודמים",
          nextSlideMessage: "מוצרים הבאים",
        }}
        onSwiper={(s) => { setSwiperInstance(s); setIsBeginning(s.isBeginning); setIsEnd(s.isEnd); setActiveIndex(s.activeIndex); syncInteraction(s, false); }}
        onSlidesUpdated={(s) => syncSlideHeight(s, "slides")}
        onSlideChange={(s) => { setIsBeginning(s.isBeginning); setIsEnd(s.isEnd); setActiveIndex(s.activeIndex); syncInteraction(s, true); }}
        onBeforeTransitionStart={(s, speed) => syncInteraction(s, speed > 0)}
        onTransitionEnd={(s) => syncInteraction(s, false)}
        onSliderFirstMove={(s) => syncInteraction(s, true)}
        onTouchEnd={(s) => requestAnimationFrame(() => {
          // A short/reversed gesture may settle without a slide change.
          if (!s.destroyed && !s.animating) syncInteraction(s, false);
        })}
      >
        {/* Give Swiper lightweight page shells. Only virtual slides that mount
            should resolve photos, keys and card props for their products. */}
        {pages.map((page, pageIndex) => (
          <SwiperSlide key={`page-${pageIndex}`} virtualIndex={pageIndex}>
            {() => (
              <div
                className="catalog-grid"
                inert={pageIndex !== activeIndex || isTransitioning}
                aria-hidden={pageIndex !== activeIndex || isTransitioning || undefined}
                onClickCapture={(event) => {
                  // Also cover the interval before the inert render commits.
                  if (movingRef.current || swiperInstance?.animating || pageIndex !== swiperInstance?.activeIndex) {
                    event.preventDefault();
                    event.stopPropagation();
                  }
                }}
              >
                {page.map((item) => (
                  <CatalogCard
                    imageWidth={imageWidth}
                    controlsDisabled={pending}
                    priority={item.id === visibleItems[0]?.id}
                    key={productImageIdentity(item)}
                    item={item}
                    swatches={Array.isArray(initialSwatches?.[item.id])
                      ? initialSwatches[item.id]
                      : resolveItemSwatches(modelSiblings?.get(item.id))}
                    onOpenItem={onOpenItem}
                    onOpenTechSpecs={onOpenTechSpecs}
                    onNavigate={onNavigateToItem}
                    onImageUnavailable={(identity) => setUnavailableImages((previous) => {
                      if (previous.has(identity)) return previous;
                      return new Set([...previous, identity]);
                    })}
                    onImageReady={() => {
                      if (swiperInstance) scheduleImageHeight(swiperInstance);
                    }}
                  />
                ))}
              </div>
            )}
          </SwiperSlide>
        ))}
      </Swiper>
      </>}
    </section>
  );
}
