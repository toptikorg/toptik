import type { GalleryArticle } from "./gallery-articles";
import { EditorialProductLink } from "@/components/editorial/EditorialProductReference";

const productUrl = "https://www.toptik.co.il/products/%D7%AA%D7%99%D7%A7-%D7%92%D7%91-%D7%9E%D7%AA%D7%A7%D7%A4%D7%9C-%D7%9E%D7%A0%D7%93%D7%A8%D7%99%D7%A0%D7%94-%D7%93%D7%90%D7%A7-revival-moire-uxt08-%D7%91%D7%94%D7%93%D7%A4%D7%A1-%D7%9E%D7%95%D7%90%D7%A8%D7%94";

export const revivalMoireArticles: readonly GalleryArticle[] = [{
  slug: "mandarina-revival-moire-uxt08",
  category: "תיקים ליום יום",
  title: "תיק גב מתקפל מנדרינה דאק Revival Moire UXT08",
  description: "מבט מקרוב על תיק הגב המתקפל Mandarina Duck Revival Moire UXT08 בהדפס A92, עם תמונות, דרכי נשיאה וקישור לרכישה בטופ תיק.",
  standfirst: "ידיות נשיאה ורצועות גב באותו תיק, עם הדפס מוארה כהה ובהיר. כך בוחנים את המבנה של UXT08 לפני שבוחרים.",
  publishedAt: "2026-11-30",
  updatedAt: "2026-11-30",
  readingMinutes: 2,
  byline: "מערכת מגזין טופ תיק",
  sourceUrls: [
    productUrl,
    "https://robinzon.ru/product/ryukzak-mandarina-duck-uxt08-revival-moire-foldable-backpack/",
  ],
  hero: {
    src: "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/07524dd093b4cff9733747060edaebbb.jpg?v=1796066227",
    alt: "תיק גב מתקפל מנדרינה דאק Revival Moire UXT08 בהדפס מוארה A92",
    width: 1350,
    height: 1800,
    caption: "Revival Moire UXT08, הדפס A92",
    href: productUrl,
  },
  content: <>
    <h2>תיק גב Revival Moire: הדפס ומבנה</h2>
    <p>הדפס מוארה יוצר קווים גליים בהירים וכהים לאורך חזית התיק. בדגם UXT08 של מנדרינה דאק אפשר לראות ידיות נשיאה עליונות, רצועות גב ורוכסן. תמונות מכמה זוויות עוזרות להפריד בין מראה ההדפס לבין הפרטים שמשפיעים על השימוש.</p>
    <h2>תיק גב Revival Moire: דרכי נשיאה</h2>
    <p>רצועות הגב מאפשרות להשאיר את הידיים פנויות בהליכה. הידיות העליונות נותנות אפשרות להחזיק את התיק ביד כשנוח יותר להוריד אותו מהגב. כדאי לעבור גם על תמונת הגב לפני הבחירה.</p>
    <h2>איך מתקפל תיק הגב Revival Moire?</h2>
    <p>תיק מתקפל יכול להצטרף למטען כתיק נוסף ולצאת ממנו כשצריך. לפני הרכישה כדאי לחשוב מה רוצים לשאת בו, לעיין בתמונות ולבדוק שדרך הנשיאה מתאימה לשימוש המתוכנן.</p>
    <p><EditorialProductLink href={productUrl}>לכל התמונות ולרכישת UXT08A92 בטופ תיק</EditorialProductLink></p>
    <h2>לרכישת תיק גב Revival Moire</h2>
    <p><a href="/carousel?brand=mandarina-duck&series=mandarina-duck-revival-moire">לתיק בגלריית טופ תיק</a></p>
    <p><a href="https://www.toptik.co.il/blogs/%D7%9E%D7%93%D7%A8%D7%99%D7%9B%D7%99%D7%9D/mandarina-revival-moire-foldable-backpack">מדריך החנות: תיק גב מתקפל ליום שמשתנה</a></p>
    <p><a href="https://www.toptik.co.il/collections/toptik-promotions">למבצעים בחנות טופ תיק</a></p>
  </>,
}];
