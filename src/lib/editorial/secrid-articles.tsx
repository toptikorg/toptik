import Link from "next/link";
import type { GalleryArticle } from "./gallery-articles";

export const secridArticles: readonly GalleryArticle[] = [
  {
    slug: "secrid-rfid-cardprotector",
    category: "היכרות עם הדגם",
    title: "ארנק RFID של Secrid Miniwallet: מה מוגן?",
    description: "איפה הכרטיסים מוגנים מקריאה אלחוטית, איך שולפים כרטיס בקופה, ומה ההבדל בין מארז האלומיניום לכיסים במעטפת?",
    standfirst: "ב־Secrid Miniwallet ההגנה מקריאה אלחוטית חלה על הכרטיסים בתוך מארז האלומיניום, ה־Cardprotector. אין להניח שכרטיס בכיסי המעטפת מוגן באותה צורה.",
    publishedAt: "2026-12-21",
    updatedAt: "2026-12-21",
    readingMinutes: 2,
    byline: "מערכת מגזין TopTik",
    sourceUrls: ["https://secrid.com/en-us/miniwallet-original-black/", "https://www.igimik.co.il/pages/%D7%9E%D7%93%D7%A8%D7%99%D7%9A-%D7%9C%D7%9E%D7%A9%D7%AA%D7%9E%D7%A9"],
    content: <>
      <h2>אילו כרטיסים מוגנים בארנק RFID?</h2>
      <p>שימו בו את כרטיסי התשלום שאתם שולפים ביום־יום. הכיסים שבמעטפת נשארים זמינים לכרטיסים נוספים או לכרטיסי ביקור.</p>
      <h2>איך שולפים כרטיס מארנק Secrid?</h2>
      <p>לוחצים על ידית השליפה, בוחרים את הכרטיס שרוצים ומוציאים אותו כדי להצמיד למסוף. אחר כך מחזירים אותו למארז.</p>
      <p><a href="https://www.youtube.com/shorts/eW1c3PbCukA">לצפייה: איך שולפים כרטיס מ־Secrid Miniwallet</a></p>
      <h2>למי מתאים ארנק Secrid Miniwallet?</h2>
      <p>אם רוב התשלומים שלכם בטלפון, ההגנה לבדה לא צריכה להכריע. בדקו אם השליפה והחזרת הכרטיס נוחות לכם. המארז אינו הבטחה מפני כל סוג של הונאה.</p>
      <p><a href="https://www.toptik.co.il/products/secrid-miniwallet-matte-black">לצילומי הפנים ולקנייה: Secrid Miniwallet Matte Black</a></p>
      <p><Link href="/carousel#secrid-finishes">להשוואת הגימורים בגלריה</Link></p>
    </>,
  },
];
