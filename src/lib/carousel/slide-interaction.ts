import type { Swiper } from "swiper";

/** Virtual slides are inserted after Swiper's first auto-height calculation,
 * which can leave a 0px wrapper even with an active slide. Measure as soon as
 * React commits that slide, before paint, and keep normal image remeasurement. */
export function syncSlideHeight(swiper: Swiper, source: "slides" | "image") {
  if (swiper.destroyed) return;
  const measured = swiper.el.dataset.catalogMeasured;
  if (source === "slides" && (measured || swiper.animating)) return;
  if (!swiper.slides.some(slide => slide.dataset.swiperSlideIndex === String(swiper.activeIndex))) return;
  swiper.updateAutoHeight();
  if (!measured && Number.parseFloat(swiper.wrapperEl.style.height) > 0) {
    swiper.el.dataset.catalogMeasured = "true";
  }
}

// A batch of decoded images changes one active slide. Measure its final height
// once per frame per instance, including after filters replace the Swiper.
const pendingHeight = new WeakSet<Swiper>();
export function scheduleImageHeight(swiper: Swiper) {
  if (swiper.destroyed || pendingHeight.has(swiper)) return;
  pendingHeight.add(swiper);
  requestAnimationFrame(() => {
    pendingHeight.delete(swiper);
    syncSlideHeight(swiper, "image");
  });
}

/** Swiper transforms pages; they must never acquire a second native scroll offset.
 * Keep this synchronous with Swiper events, before React commits the next render.
 */
export function syncSlideInteraction(
  container: HTMLElement,
  activeIndex: number,
  moving: boolean,
) {
  const grids = container.querySelectorAll<HTMLElement>(".swiper-slide .catalog-grid");
  const focus = container.ownerDocument.activeElement;
  for (const grid of grids) {
    const slide = grid.closest<HTMLElement>(".swiper-slide");
    const index = Number(slide?.getAttribute("data-swiper-slide-index"));
    const blocked = moving || index !== activeIndex;
    // Move focus before hiding its old page, without scrolling either axis.
    if (blocked && focus && grid.contains(focus)) {
      const navigation = container.closest(".catalog-carousel")
        ?.querySelector<HTMLElement>(".carousel-navrow-btn:not(:disabled)");
      navigation?.focus({ preventScroll: true });
    }
    grid.inert = blocked;
    if (blocked) grid.setAttribute("aria-hidden", "true");
    else grid.removeAttribute("aria-hidden");
  }
  container.scrollLeft = 0;
}
