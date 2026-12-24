import { NextRequest, NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

export const runtime = "nodejs";
export const revalidate = false;
const CACHE_HEADERS: HeadersInit = {
  "cache-control": "public, max-age=31536000, s-maxage=31536000, immutable",
};
const ERROR_HEADERS = { "cache-control": "no-store", "X-Robots-Tag": "noindex, nofollow" };

function localProductPhoto(source: string): boolean {
  return source === "/editorial/bellagio-legacy-20261207/front.jpg" || /^\/images\/journal\/(?:brics-20261206|mandarina-20261012|products-20261004)\/[A-Za-z0-9._-]+\.(?:jpe?g|png|webp)$/i.test(source) ||
    /^\/knirps\/(?:00501001|00501201|00501501|22001001|22001201|90511000|72011000|72011201|72011351|72011502|74001000)-[12]\.jpg$/i.test(source);
}

function allowedRemote(url: URL): boolean {
  if (url.protocol !== "https:" || url.username || url.password || url.port) return false;
  return (url.hostname.endsWith(".supabase.co") && url.pathname.startsWith("/storage/v1/object/public/")) ||
    (url.hostname === "cdn.shopify.com" && url.pathname.startsWith("/s/files/1/0622/8082/7130/")) ||
    (url.hostname === "www.toptik.co.il" && url.pathname.startsWith("/cdn/shop/files/"));
}

// Only remove the nearly uniform, light neutral matte connected to the OUTER
// canvas. Do not segment product pixels, erase enclosed white details, flatten
// existing alpha, or modify/archive the source asset. Ambiguous photos keep
// their original presentation. Bounds include every remaining visible pixel.
async function productDisplay(bytes: Buffer, width: number | null): Promise<Uint8Array> {
  const base = sharp(bytes, { limitInputPixels: 45_000_000 }).rotate()
    .resize({ width: width ?? 2048, height: 2048, fit: "inside", withoutEnlargement: true });
  const { data, info } = await base.clone().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const w = info.width, h = info.height;
  if (info.channels !== 4 || w < 32 || h < 32) return base.webp({ quality: 82 }).toBuffer();
  const n = w * h, matte = new Uint8Array(n);
  const corners = [0, w - 1, (h - 1) * w, n - 1].map(p => Array.from(data.subarray(p * 4, p * 4 + 4)));
  const originalAlpha = corners.some(c => c[3] < 250) || data.some((v, i) => i % 4 === 3 && v < 250);
  if (!originalAlpha) {
    const ref = corners[0];
    const neutral = Math.min(...ref.slice(0, 3)) >= 220 && Math.max(...ref.slice(0, 3)) - Math.min(...ref.slice(0, 3)) <= 15;
    const match = (p: number) => {
      const i = p * 4;
      return data[i + 3] >= 250 && Math.min(data[i], data[i + 1], data[i + 2]) >= 215 &&
        Math.abs(data[i] - ref[0]) <= 6 && Math.abs(data[i + 1] - ref[1]) <= 6 && Math.abs(data[i + 2] - ref[2]) <= 6;
    };
    if (!neutral || !corners.every((_, i) => match([0, w - 1, (h - 1) * w, n - 1][i]))) return base.webp({ quality: 82 }).toBuffer();
    let edge = 0, same = 0;
    // Confirm a uniform matte on all four boundaries first.
    for (let x = 0; x < w; x++) for (const p of [x, (h - 1) * w + x]) { edge++; if (match(p)) same++; }
    for (let y = 1; y < h - 1; y++) for (const p of [y * w, y * w + w - 1]) { edge++; if (match(p)) same++; }
    if (same / edge < 0.92) return base.webp({ quality: 82 }).toBuffer();
    const queue = new Int32Array(n);
    let head = 0, tail = 0;
    const push = (p: number) => { if (!matte[p] && match(p)) { matte[p] = 1; queue[tail++] = p; } };
    for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
    for (let y = 1; y < h - 1; y++) { push(y * w); push(y * w + w - 1); }
    while (head < tail) {
      const p = queue[head++], x = p % w, y = Math.floor(p / w);
      if (x > 0) push(p - 1);
      if (x + 1 < w) push(p + 1);
      if (y > 0) push(p - w);
      if (y + 1 < h) push(p + w);
    }
    // Near-empty or near-full masks cannot establish a reliable cutout.
    if (tail < n * 0.02 || n - tail < n * 0.025) return base.webp({ quality: 82 }).toBuffer();
    // High-contrast product photos can show a pale fringe or studio shadow
    // against a dark page. Extend the edge-connected mask only a small, fixed
    // distance and only through near-neutral light pixels. Do not use this
    // on pale/white or highly patterned products; enclosed details stay intact.
    let strongColor = 0, lightNeutral = 0;
    const remaining = n - tail;
    for (let p = 0; p < n; p++) {
      if (matte[p]) continue;
      const i = p * 4, lo = Math.min(data[i], data[i + 1], data[i + 2]), hi = Math.max(data[i], data[i + 1], data[i + 2]);
      if (lo < 180 || hi - lo > 35) strongColor++;
      if (lo >= 190 && hi - lo <= 30) lightNeutral++;
    }
    if (strongColor / remaining >= 0.82 && lightNeutral / remaining <= 0.15) {
      const strictCount = tail;
      let from = 0, to = tail;
      const maxLayers = Math.max(3, Math.min(16, Math.round(Math.max(w, h) * 0.014)));
      const soft = (p: number) => {
        if (matte[p]) return;
        const i = p * 4, lo = Math.min(data[i], data[i + 1], data[i + 2]), hi = Math.max(data[i], data[i + 1], data[i + 2]);
        if (data[i + 3] < 250 || lo < 185 || hi - lo > 28 ||
            Math.abs(data[i] - ref[0]) > 55 || Math.abs(data[i + 1] - ref[1]) > 55 || Math.abs(data[i + 2] - ref[2]) > 55) return;
        matte[p] = 2; queue[tail++] = p;
      };
      for (let layer = 0; layer < maxLayers && from < to; layer++) {
        for (let j = from; j < to; j++) {
          const p = queue[j], x = p % w, y = Math.floor(p / w);
          if (x > 0) soft(p - 1);
          if (x + 1 < w) soft(p + 1);
          if (y > 0) soft(p - w);
          if (y + 1 < h) soft(p + w);
        }
        from = to; to = tail;
      }
      // Guard against ambiguous silhouettes: never materially reduce foreground
      // in the second pass. Only mask exterior halo pixels, not the product.
      if (tail - strictCount > remaining * 0.10) {
        for (let j = strictCount; j < tail; j++) matte[queue[j]] = 0;
      }
    }

  }
  let x0 = w, y0 = h, x1 = -1, y1 = -1, strong = 0;
  for (let p = 0; p < n; p++) {
    const i = p * 4;
    if (matte[p]) data[i + 3] = 0;
    if (data[i + 3] > 0) {
      const x = p % w, y = Math.floor(p / w);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      if (Math.min(data[i], data[i + 1], data[i + 2]) < 210 || Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]) > 22) strong++;
    }
  }
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
  // A white-on-white silhouette cannot be safely separated without a reviewed
  // cutout. Retain the full original instead of mistaking its shadow for the
  // product. An already transparent manufacturer image needs no such gate.
  if (bw < 32 || bh < 32 || bw / bh > 4 || bh / bw > 4 ||
    (!originalAlpha && strong < bw * bh * 0.08)) return base.webp({ quality: 82 }).toBuffer();
  const left = Math.max(0, x0 - 2), top = Math.max(0, y0 - 2);
  const cropWidth = Math.min(w, x1 + 3) - left, cropHeight = Math.min(h, y1 + 3) - top;
  return sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left, top, width: cropWidth, height: cropHeight }).webp({ quality: 82, alphaQuality: 100 }).toBuffer();
}

export async function GET(req: NextRequest) {
  const source = req.nextUrl.searchParams.get("u");
  if (!source) return NextResponse.json({ error: "missing u" }, { status: 400, headers: ERROR_HEADERS });
  const local = localProductPhoto(source);
  let parsed: URL | null = null;
  if (!local) {
    try { parsed = new URL(source); } catch { return NextResponse.json({ error: "invalid u" }, { status: 400, headers: ERROR_HEADERS }); }
    if (!allowedRemote(parsed)) return NextResponse.json({ error: "forbidden host" }, { status: 403, headers: ERROR_HEADERS });
  }
  const imageHeaders: HeadersInit = {
    ...(local ? { "cache-control": "public, max-age=3600, s-maxage=86400" } : CACHE_HEADERS),
    "X-Robots-Tag": req.headers.get("host") === "landing.toptik.co.il" &&
      parsed?.hostname === "ekgpaoavsavrtbhlbwdg.supabase.co" &&
      parsed.pathname.startsWith("/storage/v1/object/public/carousel-media/") ? "index, follow" : "noindex, nofollow",
  };
  const widthRaw = req.nextUrl.searchParams.get("w");
  const targetWidth = widthRaw ? Math.min(Math.max(Number.parseInt(widthRaw, 10) || 0, 64), 2048) : null;
  let sourceBytes: Buffer;
  try {
    if (local) sourceBytes = await readFile(join(process.cwd(), "public", source.slice(1)));
    else {
      const upstream = parsed!;
      if (targetWidth && (upstream.hostname === "cdn.shopify.com" || upstream.hostname === "www.toptik.co.il")) {
        const existing = Number(upstream.searchParams.get("width"));
        upstream.searchParams.set("width", String(existing > 0 ? Math.min(existing, targetWidth) : targetWidth));
      }
      const res = await fetch(upstream.toString(), { cache: "no-store", redirect: "error", headers: { accept: "image/*" }, signal: AbortSignal.timeout(15000) });
      if (!res.ok) return NextResponse.json({ error: "source " + res.status }, { status: 502, headers: ERROR_HEADERS });
      const length = Number(res.headers.get("content-length") || 0);
      if (length > 25 * 1024 * 1024) return NextResponse.json({ error: "source too large" }, { status: 502, headers: ERROR_HEADERS });
      sourceBytes = Buffer.from(await res.arrayBuffer());
    }
    if (sourceBytes.length > 25 * 1024 * 1024) return NextResponse.json({ error: "source too large" }, { status: 502, headers: ERROR_HEADERS });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "fetch failed" }, { status: 502, headers: ERROR_HEADERS });
  }
  try {
    const display = await productDisplay(sourceBytes, targetWidth);
    return new NextResponse(new Uint8Array(display), { headers: { ...imageHeaders, "content-type": "image/webp" } });
  } catch {
    // Decode an unchanged visual fallback; never cache HTML as an image.
    try {
      const validImage = await sharp(sourceBytes, { limitInputPixels: 45_000_000 }).rotate()
        .resize({ width: targetWidth ?? 2048, height: 2048, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
      return new NextResponse(new Uint8Array(validImage), { headers: { ...imageHeaders, "content-type": "image/webp" } });
    } catch {
      return NextResponse.json({ error: "invalid source image" }, { status: 502, headers: ERROR_HEADERS });
    }
  }
}
