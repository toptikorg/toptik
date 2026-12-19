import { NextRequest, NextResponse } from "next/server";
import { getCarouselPayload } from "@/lib/carousel/repository";
import { saveCarouselPayload } from "@/lib/carousel/repository-admin";
import { requireGalleryAdmin, authorizeGalleryAdmin } from "@/lib/admin/gallery-access";
import { CAROUSEL_UNAVAILABLE_MESSAGE, isUnavailableCarouselPayload } from "@/lib/carousel/fallback-data";
import { scheduleMediaSyncWakeup } from "@/lib/shopify/media-schedule";
import { scheduleShopifySync } from "@/lib/shopify/schedule-sync";
import { prepareExistingCatalogSave, visibleAdminCatalog } from "@/lib/shopify/creation-catalog-bridge";

import { mediaReviewMessage } from "@/lib/shopify/reviewed-media-guard";

import { assertReviewedCatalogSave } from "@/lib/shopify/reviewed-media-policy";

export const runtime = "nodejs";
export const maxDuration = 60;

const SAFE_RPC_CONFLICT_CODES = new Set([
  "SYNC_COPY_BUSY_RETRY", "SYNC_COPY_STALE_EDIT_RELOAD", "GALLERY_EDITOR_STALE_RELOAD",
  "GALLERY_EDITOR_SETTINGS_STALE_RELOAD", "GALLERY_EDITOR_REVISION_REQUIRED",
]);

export async function GET(req: NextRequest) {
  const denied = await requireGalleryAdmin(req);
  if (denied) return denied;

  try {
    const payload = await getCarouselPayload({ includeInactive: true, rawAdmin: true });
    if (isUnavailableCarouselPayload(payload)) {
      return NextResponse.json({ error: CAROUSEL_UNAVAILABLE_MESSAGE }, { status: 503 });
    }
    return NextResponse.json(await visibleAdminCatalog(payload));
  } catch (error) {
    console.error("GET /api/admin/carousel failed", error);
    if (error instanceof Error && error.message.startsWith("Missing Supabase admin env vars.")) {
      return NextResponse.json({ error: "ניהול הגלריה אינו זמין: חסרה הגדרת שרת בסביבת הפריסה. יש להשלים את ההגדרה לפני טעינה חוזרת.",
        code: "GALLERY_ADMIN_CONFIGURATION_MISSING" }, { status: 503 });
    }
    return NextResponse.json({ error: "Failed to load admin data" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await authorizeGalleryAdmin(req);
  if (!auth.ok) return auth.response;

  try {
    // A coordinated edit may persist its guarded changes without waking the
    // shop-wide queues. This does not bypass media review or the catalog CAS.
    const wakeup = req.headers.get("x-toptik-sync-wakeup");
    if (wakeup !== null && wakeup !== "none") throw new Error("SYNC_WAKEUP_MODE_INVALID");
    const body = await req.json();
    const current = await getCarouselPayload({ includeInactive: true, rawAdmin: true });
    if (isUnavailableCarouselPayload(current)) throw new Error(CAROUSEL_UNAVAILABLE_MESSAGE);
    const candidate = await prepareExistingCatalogSave(body, current);
    await assertReviewedCatalogSave(candidate, current, Date.now() + 35000);
    // Media removal provenance uses its existing fixed token principal. Keep
    // the shared authorization actor unchanged for copy/other audited paths.
    const mediaActor = auth.authMethod === "session"
      ? { actorType: "supabase_user" as const, actorId: auth.actorId }
      : { actorType: "admin_panel_token" as const, actorId: "configured-admin-panel" };
    await saveCarouselPayload(candidate, mediaActor);
    if (wakeup !== "none") {
      scheduleShopifySync();
      scheduleMediaSyncWakeup();
    }
    return NextResponse.json({ ok: true, ...(wakeup === "none" ? { wakeup: "none" } : {}) });
  } catch (error) {
    console.error("PUT /api/admin/carousel failed", error);
    // Supabase RPC errors are plain objects. Surface only these exact safe
    // concurrency codes so a rolled-back lock or revision conflict raised under
    // the row locks (after the JS pre-check passed) remains a 409; never expose
    // other SQL details.
    const rpcCode = typeof error === "object" && error !== null && "message" in error &&
      typeof error.message === "string" && SAFE_RPC_CONFLICT_CODES.has(error.message) ? error.message : null;
    const message = mediaReviewMessage(error) ?? (error instanceof Error ? error.message : rpcCode ?? "Failed to save carousel data");
    const status = message.includes("Missing Supabase admin env vars") ? 500 : /STALE|BUSY|REVISION_REQUIRED/.test(message) ? 409 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
