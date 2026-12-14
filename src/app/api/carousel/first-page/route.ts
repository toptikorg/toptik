import { NextResponse } from "next/server";
import { getPublicCarouselPayload } from "@/lib/carousel/public-payload";
import { isUnavailableCarouselPayload } from "@/lib/carousel/fallback-data";
import { firstPageCard, selectFirstGalleryPage } from "@/lib/carousel/first-page-selection";
import { readFirstPageAngles } from "@/lib/carousel/repository";
import { buildModelSiblingSwatches } from "@/lib/carousel/colors";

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
    const ownAngles = await readFirstPageAngles(ids);
    const items = first.items.map(item => {
      if (!ids.includes(item.id)) return firstPageCard(item);
      const angles = ownAngles.get(item.id) ?? [];
      if (angles.length !== item.angleCount) throw new Error("GALLERY_SELECTION_CHANGED");
      return firstPageCard({ ...item, angles });
    });
    timings.push(`selectedAngles;dur=${(performance.now() - started).toFixed(1)}`);
    const siblings = buildModelSiblingSwatches(first.allFilteredItems);
    const swatches = Object.fromEntries(first.items.map(item => [item.id,
      (siblings.get(item.id) ?? []).map(swatch => ({ ...swatch, angles: [] }))]));
    return NextResponse.json({ items, settings: payload.settings, total: first.total,
      brands: first.brands, selection: first.selection, swatches },
      { headers: { ...headers, "Server-Timing": timings.join(", ") } });
  } catch {
    return NextResponse.json({ error: "First gallery page unavailable" }, { status: 503, headers });
  }
}
