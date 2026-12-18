import { acceptsGalleryMarkdown } from "@/lib/seo/home-guide";

const sitemap = "https://landing.toptik.co.il/sitemap.xml";
const journal = "https://landing.toptik.co.il/journal";

function notFound(request: Request, sendBody: boolean) {
  const markdown = acceptsGalleryMarkdown(request.headers.get("accept") ?? "");
  const body = markdown
    ? `# העמוד לא נמצא\n\nהכתובת שביקשתם אינה קיימת בגלריית טופ תיק. אפשר למצוא את העמוד המעודכן ב[מפת האתר](${sitemap}) או לחזור ל[מגזין](${journal}).\n`
    : `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>העמוד לא נמצא</title></head><body><main><h1>העמוד לא נמצא</h1><p><a href="${sitemap}">מפת האתר</a> · <a href="${journal}">מגזין טופ תיק</a></p></main></body></html>`;
  return new Response(sendBody ? body : null, {
    status: 404,
    headers: {
      "Content-Type": markdown ? "text/markdown; charset=utf-8" : "text/html; charset=utf-8",
      "Content-Language": "he",
      "Cache-Control": "private, no-store",
      "Vary": "Accept",
      "X-Robots-Tag": "noindex",
    },
  });
}

export function GET(request: Request) {
  return notFound(request, true);
}

export function HEAD(request: Request) {
  return notFound(request, false);
}
