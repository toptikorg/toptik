import type { GalleryArticle } from "./gallery-articles";
import Link from "next/link";
import { ArticleProductCards } from "@/components/editorial/ArticleProductCards";

const productUrl = "https://www.toptik.co.il/products/%D7%AA%D7%99%D7%A7-%D7%A1%D7%9C%D7%99%D7%A0%D7%92-mandarina-duck-md-urban-sjt03-%D7%91%D7%A6%D7%91%D7%A2-%D7%99%D7%A8%D7%95%D7%A7-%D7%96%D7%99%D7%AA-soldier";

export const sjt03Articles: readonly GalleryArticle[] = [{
  slug: "mandarina-duck-sjt03-soldier-daily-sling",
  category: "תיקי צד וסלינג",
  title: "תיק סלינג ירוק זית ליום בעיר: SJT03 Soldier",
  description: "מכירים את תיק הסלינג Mandarina Duck MD Urban SJT03 בצבע Soldier: תמונות, מידות, רצועה מרופדת וקישור לרכישה בטופ תיק.",
  standfirst: "כשהיום כולל הליכה, תחבורה ופגישות, כדאי להתחיל במה שבאמת צריך לשאת. תיק הסלינג SJT03 בגוון Soldier מציע דרך אחרת לארגן את הפריטים היומיים בלי לעבור אוטומטית לתיק גב גדול.",
  publishedAt: "2026-11-30", updatedAt: "2026-11-30", readingMinutes: 3,
  byline: "מערכת מגזין טופ תיק",
  sourceUrls: ["https://mandarinaduck.com/products/md-urban-sling-bag-soldier-sjt0306i"],
  storeCategoryLinks: [{title: "תיקי צד ותיקי סלינג", href: "https://www.toptik.co.il/collections/side-bags"}],
  hero: {src: "/images/editorial/sjt03-soldier/front.jpg", alt: "תיק סלינג Mandarina Duck MD Urban SJT03 בצבע ירוק זית Soldier", width:1698,height:2000,caption:"Mandarina Duck MD Urban SJT03, צבע Soldier",href:productUrl},
  content: <>
    <h2>מתחילים מהתכולה, ואז בוחרים תיק</h2>
    <p>טלפון, ארנק, מפתחות ועוד כמה פריטים קטנים הם נקודת פתיחה טובה לבחירת תיק ליום בעיר. לפני הרכישה כדאי להניח יחד את מה שנושאים בדרך כלל, ולבדוק את המידות של כל פריט מול מפרט התיק. התמונה עוזרת להכיר את הצורה; היא אינה מבטיחה שחפץ מסוים ייכנס לתא.</p>
    <p>SJT03 הוא תיק סלינג מסדרת MD Urban של Mandarina Duck. בגוון Soldier, ירוק זית, הוא משתלב עם גוונים ניטרליים ועם לבוש יומי. בחירת הצבע היא אישית, ולכן כדאי להשוות בין צילום חזית לצילום צד באותו עמוד מוצר, ולא להסתמך רק על שם הגוון.</p>
    <h2>מה כדאי לדעת על SJT03</h2>
    <p>הדגם עשוי ניילון, כולל רצועה וגב מרופדים וכיסים פנימיים וחיצוניים. המידות המופיעות במפרט הן 30 × 20.5 × 9 ס״מ, והמשקל הוא 0.3 ק״ג. אלה נתוני המוצר; מידת הנוחות בפועל תלויה גם בתכולה ובאופן התאמת הרצועה.</p>
    <p>החלוקה לכיסים עוזרת לתכנן מקום קבוע לכל פריט. אפשר להפריד בין מה שצריך בהישג יד לבין מה שמוציאים לעיתים רחוקות יותר, ולכוון את הרצועה בהתאם לאופן הנשיאה הנוח. לפריטים גדולים כדאי להשוות את המידות לפני ההזמנה.</p>
    <h2>איך בודקים את הצבע והדגם הנכונים</h2>
    <p>המק״ט של גרסת Soldier הוא P10SJT0306I. הקוד מזהה את הדגם והצבע יחד. כשממשיכים מהגלריה לחנות, בודקים שכותרת המוצר מציינת SJT03 ו־Soldier ושהתמונה מציגה את התיק בירוק זית. כך מבדילים בין הדגם הזה לבין SJT04 או צבע שחור מאותה משפחה.</p>
    <p>בתמונות אפשר לבחון את קווי המתאר, את מיקום הרצועה ואת הצד האחורי. כדאי להקדיש רגע גם לפרטי הכיסים ולמידות, ולבדוק שהסידור מתאים לפריטים שנושאים. צילום החזית מציג את הצורה הכללית, וצילומי הצד והגב משלימים את ההיכרות עם הדגם.</p>
    <h2>סלינג או תיק צד אחר?</h2>
    <p>בקטגוריית תיקי הצד אפשר להשוות את SJT03 לדגמים נוספים לפי צורת הנשיאה, החלוקה והמידות. עדיף לבחור על סמך הצורך היומי: מה צריך להיות נגיש, כמה נושאים ולכמה זמן. אין צורך לבחור את התיק הגדול ביותר אם התכולה קטנה, וגם תיק קטן אינו מתאים אוטומטית לכל יום.</p>
    <p><a href="https://www.toptik.co.il/collections/side-bags">למבחר תיקי הצד והסלינג בחנות</a></p>
    <h2>לצפייה ולרכישה</h2>
    <ArticleProductCards skus={["P10SJT0306I"]} />
    <p><a href={productUrl}>למחיר העדכני ולרכישת SJT03 בצבע Soldier</a>. המחיר והזמינות נבדקים בעמוד הרכישה בעת ההזמנה.</p>
    <p><Link href="/videos/sjt03-soldier-city">לסרטון המוצר SJT03 Soldier</Link></p>
    <p><a href="https://www.toptik.co.il/blogs/%D7%9E%D7%93%D7%A8%D7%99%D7%9B%D7%99%D7%9D/sjt03-soldier-side-bag-guide">למאמר הבחירה בחנות טופ תיק</a></p>
    <p><Link href="/carousel?brand=mandarina-duck&amp;category=fashion-bags">לצפייה בתיקי Mandarina Duck בגלריה</Link></p>
  </>,
}];
