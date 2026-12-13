import { NextResponse } from "next/server";
import { getPublicCarouselPayload } from "@/lib/carousel/public-payload";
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
    const items = first.items.map(firstPageCard);
    return NextResponse.json({ items, settings: payload.settings, total: first.total,
      brands: first.brands, selection: first.selection },
      { headers: { ...headers, "Server-Timing": timings.join(", ") } });
  } catch {
    return NextResponse.json({ error: "First gallery page unavailable" }, { status: 503, headers });
  }
}
