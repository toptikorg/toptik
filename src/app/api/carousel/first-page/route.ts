import { NextResponse } from "next/server";
import { getPublicCarouselPayload } from "@/lib/carousel/public-payload";
import { getCarouselPayload } from "@/lib/carousel/repository";
import { isUnavailableCarouselPayload } from "@/lib/carousel/fallback-data";
import { firstPageCard, selectFirstGalleryPage } from "@/lib/carousel/first-page-selection";

// Fresh public reads only. No browser, edge or data cache for this response.
export const revalidate = 0;
const headers = { "Cache-Control": "no-store, max-age=0, must-revalidate" };

export async function GET(request: Request) {
  try {
    const timings: string[] = [];
    const payload = await getPublicCarouselPayload((name, ms) => timings.push(`${name};dur=${ms.toFixed(1)}`), { selectionOnly: true });
    if (isUnavailableCarouselPayload(payload)) throw new Error("GALLERY_READ_INCOMPLETE");
    const first = selectFirstGalleryPage(payload.items, new URL(request.url).searchParams);
    const ids = first.items.filter(item => /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(item.id)).map(item => item.id);
    const started = performance.now();
    const hydrated = ids.length ? await getCarouselPayload({ includeInactive: true, itemIds: ids }) : null;
    if (hydrated && isUnavailableCarouselPayload(hydrated)) throw new Error("GALLERY_READ_INCOMPLETE");
    const byId = new Map(hydrated?.items.map(item => [item.id, item]) ?? []);
    const items = first.items.map(selected => {
      const current = ids.includes(selected.id) ? byId.get(selected.id) : selected;
      // A concurrent hide or identity/image edit must fall back to the full read,
      // never display a stale, withdrawn or differently coloured card.
      return firstPageCard(selected, current);
    });
    timings.push(`hydrate;dur=${(performance.now() - started).toFixed(1)}`);
    return NextResponse.json({ items, settings: payload.settings, total: first.total,
      brands: first.brands, selection: first.selection },
      { headers: { ...headers, "Server-Timing": timings.join(", ") } });
  } catch {
    return NextResponse.json({ error: "First gallery page unavailable" }, { status: 503, headers });
  }
}
