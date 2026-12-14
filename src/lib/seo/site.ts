// SEO constants for the public gallery and editorial routes.

// Host decision (evidence in docs/seo/SEO-CANDIDATE-REPORT.md): the gallery's
// canonical host is landing.toptik.co.il. site.toptik.co.il, admin.toptik.co.il
// and toptik-iota.vercel.app serve the same app and must canonicalise to it.
export const SITE_ORIGIN = "https://landing.toptik.co.il";
export const STORE_ORIGIN = "https://www.toptik.co.il";
export const SITE_NAME = "TopTik";

export const HOME_PATH = "/";
export const CAROUSEL_PATH = "/carousel";


// Keep the customer-facing heading and CollectionPage name in sync.
// Only the tab and share titles need the store suffix.
export const CAROUSEL_VISIBLE_HEADING =
  "מזוודות, טרולי ותיקים לפי מותג וסדרה";

export const CAROUSEL_TITLE = `${CAROUSEL_VISIBLE_HEADING} | טופ תיק`;
export const CAROUSEL_DESCRIPTION =
  "מחפשים טרולי למטוס, מזוודה גדולה או תיק גב? בחרו מותג וסדרה, ראו תמונות של דגמי סמסונייט, בריקס ומנדרינה דאק ועברו לחנות טופ תיק לרכישה.";

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_ORIGIN).href;
}
