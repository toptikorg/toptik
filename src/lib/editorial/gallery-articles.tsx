import { IntuoLink } from "./IntuoLink";
import { buildRelatedIndex } from "./related-articles";
import { fieldGuides } from "./field-guides";
import { readerGuides } from "./reader-guides";
import { knirpsArticles } from "./knirps-articles";
import { hunterMoireArticles } from "./hunter-moire-articles";
import { revivalMoireArticles } from "./revival-moire-articles";
import { productGuideArticles } from "./product-guide-articles";
import { bricsBuyingArticles } from "./brics-buying-articles";
import { bellagioLegacyArticles } from "./bellagio-legacy-articles";
import { suitcaseHomeArticles } from "./suitcase-home-articles";
import { mandarinaHubArticles } from "./mandarina-hub-articles";
import type { ReactNode } from "react";
import { selectionNotes } from "./selection-notes";
import { secridArticles } from "./secrid-articles";
import { premiumArticles } from "./premium-articles";
import { lifestyleArticles } from "./lifestyle-articles";
import { practicalArticles } from "./practical-articles";
import { collectionArticles } from "./collection-articles";
import { comparisonArticles } from "./comparison-articles";
import { suitcaseArticles } from "./suitcase-articles";
import { searchGuides } from "./search-guides";
import { ArticleProductCards } from "@/components/editorial/ArticleProductCards";
import type { StoreCategoryLink } from "./store-categories";

export type GalleryArticle = {
  slug: string;
  category: string;
  title: string;
  description: string;
  standfirst: string;
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
  byline: string;
  sourceUrls: readonly string[];
  storeCategoryLinks?: readonly StoreCategoryLink[];
  releaseBlocker?: string;
  hero?: { src: string; alt: string; width: number; height: number; caption: string; href?: string };
  content: ReactNode;
};

const CARRYON_55_ROWS = [
  ["KL909001", "Intuo 55 · שחור", "55×40×20", "55×40×23", "39/45 ל׳", "פוליפרופילן"],
  ["KL901001", "Intuo 55 · כחול לילה", "55×40×20", "55×40×23", "39/45 ל׳", "פוליפרופילן"],
  ["KL924001", "Intuo 55 · ירוק זית", "55×40×20", "55×40×23", "39/45 ל׳", "פוליפרופילן"],
  ["KL966001", "Intuo 55 · צהוב הדרים", "55×40×20", "55×40×23", "39/45 ל׳", "פוליפרופילן"],
  ["KL974001", "Intuo 55 · ליים", "55×40×20", "55×40×23", "39/45 ל׳", "פוליפרופילן"],
  ["KL909005", "Intuo 55 Easy Access · שחור", "55×40×23", "55×40×26", "42/48 ל׳", "פוליפרופילן"],
  ["KL901005", "Intuo 55 Easy Access · כחול לילה", "55×40×23", "55×40×26", "42/48 ל׳", "פוליפרופילן"],
  ["KL924005", "Intuo 55 Easy Access · ירוק זית", "55×40×23", "55×40×26", "42/48 ל׳", "פוליפרופילן"],
  ["KL966005", "Intuo 55 Easy Access · צהוב הדרים", "55×40×23", "55×40×26", "42/48 ל׳", "פוליפרופילן"],
  ["KL974005", "Intuo 55 Easy Access · ליים", "55×40×23", "55×40×26", "42/48 ל׳", "פוליפרופילן"],
  ["KJ109001", "Upscape 55 · שחור", "55×40×20", "55×40×23", "39/45 ל׳", "פוליפרופילן"],
  ["KJ111001", "Upscape 55 · כחול", "55×40×20", "55×40×23", "39/45 ל׳", "פוליפרופילן"],
  ["KJ114001", "Upscape 55 · ירוק", "55×40×20", "55×40×23", "39/45 ל׳", "פוליפרופילן"],
  ["KJ106001", "Upscape 55 · צהוב", "55×40×20", "55×40×23", "39/45 ל׳", "פוליפרופילן"],
  ["KJ114007", "Upscape 55 Easy Access · ירוק", "55×40×23", "55×40×26", "42/48 ל׳", "פוליפרופילן"],
  ["KJ106007", "Upscape 55 Easy Access · צהוב", "55×40×23", "55×40×26", "42/48 ל׳", "פוליפרופילן"],
  ["KO709005", "Urbify 55 · שחור", "55×40×23", "55×40×26", "39/46 ל׳", "פוליאסטר ממוחזר"],
  ["KO701005", "Urbify 55 · כחול נייבי", "55×40×23", "55×40×26", "39/46 ל׳", "פוליאסטר ממוחזר"],
  ["KO704005", "Urbify 55 · ירוק אורן", "55×40×23", "55×40×26", "39/46 ל׳", "פוליאסטר ממוחזר"],
  ["KO776005", "Urbify 55 · לבה", "55×40×23", "55×40×26", "39/46 ל׳", "פוליאסטר ממוחזר"],
] as const;

function SizesTable() {
  return (
    <div className="journal-table-scroll" role="region" aria-label="מידות יצרן לפי מק״ט" tabIndex={0}>
      <table className="journal-table">
        <caption>מידות היצרן בסנטימטרים (גובה × רוחב × עומק)</caption>
        <thead><tr><th scope="col">מק״ט</th><th scope="col">דגם וצבע</th><th scope="col">מידות</th><th scope="col">בהרחבה</th><th scope="col">נפח</th><th scope="col">חומר</th></tr></thead>
        <tbody>{CARRYON_55_ROWS.map((row) => <tr key={row[0]}><th scope="row" dir="ltr">{row[0]}</th><td>{row[1]}</td><td dir="ltr">{row[2]}</td><td dir="ltr">{row[3]}</td><td>{row[4]}</td><td>{row[5]}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

function IntuoColorsTable() {
  const colors = [
    ["שחור", "KL909001", "KL909005"],
    ["כחול לילה", "KL901001", "KL901005"],
    ["ירוק זית", "KL924001", "KL924005"],
    ["צהוב הדרים", "KL966001", "KL966005"],
    ["ליים", "KL974001", "KL974005"],
  ] as const;
  return (
    <div className="journal-table-scroll" role="region" aria-label="צבעי Intuo 55 לפי מק״ט" tabIndex={0}>
      <table className="journal-table"><thead><tr><th scope="col">צבע</th><th scope="col">Intuo 55</th><th scope="col">Intuo 55 Easy Access</th></tr></thead><tbody>
        {colors.map((row) => <tr key={row[0]}><th scope="row">{row[0]}</th><td dir="ltr">{row[1]}</td><td dir="ltr">{row[2]}</td></tr>)}
      </tbody></table>
    </div>
  );
}

const carryOnSizesContent: ReactNode = <>
  <h2>שני דגמים בעומק 20 ס״מ כשההרחבה סגורה</h2>
  <div className="journal-table-scroll" role="region" aria-label="השוואת דגמי הטרולי בעומק 20 ס״מ" tabIndex={0}>
    <table className="journal-table">
      <caption>דגמים בעומק 20 ס״מ כשההרחבה סגורה</caption>
      <thead><tr><th scope="col">דגם ומק״ט</th><th scope="col">מידות סגורות</th><th scope="col">מידות בהרחבה</th><th scope="col">בחנות</th></tr></thead>
      <tbody>
        <tr><th scope="row">Intuo 55 שחור <bdi>KL909001</bdi></th><td><bdi>55×40×20</bdi> ס״מ</td><td><bdi>55×40×23</bdi> ס״מ</td><td><IntuoLink href="https://www.toptik.co.il/products/samsonite-intuo-55-black-kl909001" fallback="אין כרגע קישור לדגם זה"><a href="https://www.toptik.co.il/products/samsonite-intuo-55-black-kl909001">מחיר ומלאי של Intuo 55</a></IntuoLink></td></tr>
        <tr><th scope="row">Upscape 55 שחור <bdi>KJ109001</bdi></th><td><bdi>55×40×20</bdi> ס״מ</td><td><bdi>55×40×23</bdi> ס״מ</td><td><a href="https://www.toptik.co.il/products/samsonite-upscape-55-black-kj109001">מחיר ומלאי של Upscape 55</a></td></tr>
      </tbody>
    </table>
  </div>
  <p>כשבודקים התאמה למגבלת כבודת יד, מודדים מבחוץ, כולל הגלגלים והידית כשהיא סגורה. אם בכרטיס שלכם מותר עומק של עד 20 ס״מ, השאירו את ההרחבה סגורה. זו השוואת מידות של דגמים, לא אישור לעלייה למטוס.</p>
  <h2>השוואת מידות לפי דגם ומק״ט</h2>
  <SizesTable />
  <p className="journal-note">כאשר מופיעים שני ערכי נפח, הראשון מתייחס למזוודה כשההרחבה סגורה והשני כשהיא פתוחה. נפח המזוודה אינו מעיד על התאמה למגבלת המידות של חברת התעופה.</p>
  <h2>איך משווים מידות טרולי ונפח בהרחבה?</h2>
  <ul><li><strong>בהרחבה:</strong> עומק המזוודה כשהרוכסן ההיקפי פתוח.</li><li><strong>נפח כפול:</strong> הנתון הראשון הוא הנפח הסגור והשני הוא הנפח לאחר הרחבה.</li><li><strong>מק״ט:</strong> מזהה את השילוב המדויק של דגם וגרסה, ולא רק את שם הסדרה.</li></ul>
  <p>מידות כבודת היד והכללת טרולי בכרטיס הטיסה נקבעות לפי חברת התעופה, סוג הכרטיס והמסלול. כדאי לבדוק את המידע העדכני ישירות מול חברת התעופה לפני הנסיעה.</p>
  <h2>מתי כדאי לבדוק גם טרולי מבד?</h2>
  <p>אם אתם מעדיפים כיס קדמי וגוף מבד, Urbify 55 מופיע בטבלת הדגמים. עומקו 23 ס״מ כשהוא סגור, ולכן הוא לא מתאים למגבלת עומק של 20 ס״מ.</p>
  <h2>איפה אפשר לראות טרולי ברמת אביב?</h2>
  <p>אם אתם רוצים לנסות את הידית או להרגיש את המשקל לפני הקנייה, סניף טופ תיק נמצא בברודצקי 43, ליד קניון רמת אביב ולא בתוך הקניון. <a href="https://www.toptik.co.il/pages/%D7%97%D7%A0%D7%95%D7%AA-%D7%9E%D7%96%D7%95%D7%95%D7%93%D7%95%D7%AA-%D7%A8%D7%9E%D7%AA-%D7%90%D7%91%D7%99%D7%91">לשעות הפתיחה ולהוראות הגעה לסניף ברודצקי</a>. כדאי לברר מראש אם הדגם והצבע שאתם מחפשים זמינים בסניף.</p>
</>;

const intuoContent: ReactNode = <>
  <p><strong>אם מגבלת העומק בכרטיס שלכם היא 20 ס״מ, בחרו ב־Intuo 55 הרגילה והשאירו את ההרחבה סגורה.</strong> העומק שלה הוא 20 ס״מ כשהיא סגורה ו־23 ס״מ בהרחבה. בדקו גם את הגובה, הרוחב והמשקל המותרים לפני הטיסה.</p>
  <p><strong>אם חשוב לכם לשלוף את המחשב בלי לפתוח את תא הבגדים, בדקו את Easy Access.</strong> יש לה תא קדמי למחשב נייד עד 15.6 אינץ׳. עומק הדגם הוא 23 ס״מ כשהוא סגור ו־26 ס״מ בהרחבה, ולכן הוא לא עומד במגבלת עומק של 20 ס״מ גם כשההרחבה סגורה.</p>
  <ul>
    <IntuoLink href="https://www.toptik.co.il/products/samsonite-intuo-55-black-kl909001"><li><a href="https://www.toptik.co.il/products/samsonite-intuo-55-black-kl909001">Intuo 55 רגילה בשחור, מק״ט KL909001</a></li></IntuoLink>
    <IntuoLink href="https://www.toptik.co.il/products/samsonite-intuo-55-easy-access-black-kl909005"><li><a href="https://www.toptik.co.il/products/samsonite-intuo-55-easy-access-black-kl909005">Intuo 55 Easy Access בשחור, מק״ט KL909005</a></li></IntuoLink>
  </ul>
  <h2>Intuo 55 מול Easy Access: מידות ונפח</h2>
  <div className="journal-table-scroll" role="region" aria-label="השוואת Intuo 55 ו-Easy Access" tabIndex={0}>
    <table className="journal-table"><thead><tr><th scope="col">נתון יצרן</th><th scope="col">Intuo 55</th><th scope="col">Intuo 55 Easy Access</th></tr></thead><tbody>
      <tr><th scope="row">מידות סגורות</th><td dir="ltr">55×40×20 ס״מ</td><td dir="ltr">55×40×23 ס״מ</td></tr>
      <tr><th scope="row">מידות בהרחבה</th><td dir="ltr">55×40×23 ס״מ</td><td dir="ltr">55×40×26 ס״מ</td></tr>
      <tr><th scope="row">נפח סגור / מורחב</th><td>39 / 45 ליטר</td><td>42 / 48 ליטר</td></tr>
    </tbody></table>
  </div>
  <p>לפי הנתונים האלה, Easy Access עמוקה ב-3 ס״מ ומציעה כ-3 ליטר נוספים בשני מצבי ההרחבה. זהו הבדל במידות ובנפח, לא קביעה איזו גרסה מתאימה יותר לכל נוסע.</p>
  <h2>בסרטון: המידות של Intuo 55 הרגילה</h2>
  <figure className="my-6">
    <video controls playsInline preload="none" width={360} height={640} className="h-auto max-w-full rounded-xl" aria-label="מידות Intuo 55 רגילה, כולל גלגלים וידית סגורה">
      <source src="/media/samsonite-intuo-55-dimensions-he.mp4" type="video/mp4" />
      <track kind="captions" src="/media/samsonite-intuo-55-dimensions-he.vtt" srcLang="he" label="עברית" default />
      הדפדפן אינו תומך בנגן. <a href="/media/samsonite-intuo-55-dimensions-he.mp4">פתחו את הסרטון</a>.
    </video>
    <figcaption>Intuo 55 הרגילה: 55×40×20 ס״מ במצב סגור, 55×40×23 ס״מ עם ההרחבה.</figcaption>
  </figure>
  <h2>טרולי Intuo רגיל ו־Easy Access בתמונות</h2>
  <p>התמונות בגלריה מאפשרות לבדוק את החזית, הצד, הפתיחה והפרטים החיצוניים של כל גרסה. אפשר לפתוח כל מוצר, לעבור בין הזוויות, ואז להמשיך לעמוד הדגם המדויק בחנות.</p>
  <ArticleProductCards skus={["KL909001", "KL909005"]} />
  <h2>טרולי Intuo 55: צבעים וגרסאות</h2>
  <IntuoColorsTable />
  <p>הצבעים והמק״טים בטבלה מתייחסים למוצרים המוצגים בגלריה בזמן עדכון העמוד. תמונות המוצר מאפשרות להשוות את המראה בין הגרסאות; מחיר, מלאי וזמינות רכישה מוצגים בחנות.</p>
  <p className="journal-note">מידות כבודת היד בפועל תלויות במדיניות חברת התעופה ובכרטיס שנרכש. יש לבדוק את התנאים העדכניים מול המפעיל לפני הטיסה.</p>
</>;

const intuoSizeLadderContent: ReactNode = <>
  <p>בתוך סדרת Intuo, גובה חיצוני לבדו לא מספר את כל הסיפור. כשעוברים מ-55 ל-69 ואז ל-81 ס״מ, גם הרוחב והעומק גדלים, והנפח הרשמי עולה בהתאם. הטבלה משווה שלושה גדלים שהמק״טים שלהם מוצגים כעת בגלריה; היא מתארת מידות מוצר, לא התאמה לכל חברת תעופה או משך נסיעה.</p>
  <h2>Intuo 55, 69 ו־81: מידות ונפח</h2>
  <div className="journal-table-scroll" role="region" aria-label="השוואת מידות Intuo 55, 69 ו-81 ס״מ" tabIndex={0}>
    <table className="journal-table">
      <caption>מידות חיצוניות: גובה × רוחב × עומק; נפח סגור/מורחב</caption>
      <thead><tr><th scope="col">גודל</th><th scope="col">מידות סגורות</th><th scope="col">בהרחבה</th><th scope="col">נפח</th><th scope="col">מק״ט מוצג</th></tr></thead>
      <tbody>
        <tr><th scope="row">55 ס״מ</th><td dir="ltr">55×40×20</td><td dir="ltr">55×40×23</td><td>39/45 ל׳</td><td dir="ltr">KL909001</td></tr>
        <tr><th scope="row">69 ס״מ</th><td dir="ltr">69×48×28</td><td dir="ltr">69×48×31</td><td>79/87 ל׳</td><td dir="ltr">KL909002</td></tr>
        <tr><th scope="row">81 ס״מ</th><td dir="ltr">81×54×33</td><td dir="ltr">81×54×36</td><td>132/144 ל׳</td><td dir="ltr">KL909004</td></tr>
      </tbody>
    </table>
  </div>
  <h2>כמה נפח נוסף כשעוברים למזוודה גדולה יותר?</h2>
  <p>בין 55 ל-69 ס״מ, הגובה גדל ב-14 ס״מ והרוחב ב-8 ס״מ. הנפח שמפרסם Samsonite עולה מ-39/45 ליטר ל-79/87 ליטר. בין 69 ל-81 ס״מ מתווספים 12 ס״מ לגובה ו-6 ס״מ לרוחב, והנפח עולה ל-132/144 ליטר. אלה הבדלים בין נתוני הדגמים, לא הבטחה לכמות מסוימת של פריטים שתיכנס בפועל.</p>
  <p>לכל אחד משלושת הדגמים יש רוכסן הרחבה, והיצרן מציג לכל אחד תוספת עומק של 3 ס״מ. תוספת הנפח אינה אחידה: 6 ליטר בגודל 55, 8 ליטר בגודל 69 ו-12 ליטר בגודל 81. לכן כדאי להשוות גם את מצב הסגירה וגם את מצב ההרחבה, ולא להסתפק בכותרת המציינת גובה.</p>
  <h2>שלושת גדלי המזוודה Intuo בתמונות</h2>
  <p>בגלריה אפשר לפתוח כל דגם, לעבור בין התמונות ולבחון את החזית, הצד והחלוקה הפנימית. הכרטיסים הבאים מובילים לדגמים המדויקים בחנות; צבע ומחיר נבדקים שם לפי הווריאנט העדכני.</p>
  <ArticleProductCards skus={["KL909001", "KL909002", "KL909004"]} />
  <p className="journal-note">מידות כבודת יד, כבודה לבטן המטוס ותנאי הכרטיס משתנים בין חברות תעופה ומסלולים. בדקו את הכללים העדכניים ישירות מול המפעיל לפני הנסיעה.</p>
</>;

const bricsPilotCaseContent: ReactNode = <>
  <p>תיק פיילוט על גלגלים יושב בין תיק עבודה למזוודת קבינה: המידות שלו קומפקטיות, אבל בפנים יש חלוקה שנועדה גם למחשב וגם לבגדים. דגם BXL38124 של Bric&apos;s X-Collection מציע שתי דרכי נשיאה ביד וגלגלים לנסיעה קצרה; המדריך הזה מפרט מה היצרן מציג בו ואיך לבדוק את המבנה בתמונות הגלריה.</p>
  <ArticleProductCards skus={["BXL38124078"]} />
  <h2>חלוקה פנימית לשני תאים</h2>
  <p>לפי עמוד היצרן, בתא הראשון נמצאים כיס מרופד למחשב ושני כיסים לארגון כבלים ואביזרים. התא השני כולל רצועה לבגדים או לחולצות ושלושה כיסים שטוחים. הדופן הצדדית נסגרת ברצועת ולקרו, שבעזרתה אפשר לווסת את פתיחת התיק.</p>
  <p>היצרן לא מפרסם בעמוד הזה מידות פנימיות לכיס המחשב, ולכן אין להסיק ממנו התאמה לגודל מסך מסוים. לפני בחירה, כדאי להשוות את המחשב עצמו למידות שהיצרן מספק בחנות או לפנות אליה לבירור.</p>
  <h2>ידית, גלגלים ושתי דרכי נשיאה</h2>
  <p>ידית המשיכה מתכווננת לגבהים שונים ומתקפלת לתוך תא סגור ברוכסן כשהיא אינה בשימוש. שתי ידיות עליונות עם סגירת כפתור מאפשרות נשיאה ביד. בבסיס נמצאים שני גלגלים ושתי רגליות תמיכה — מבנה שונה מטרולי ארבעה-גלגלים, ולכן כדאי להתבונן בתחתית ובצדדים ולא להסתמך רק על צילום החזית.</p>
  <h2>מידות וחומרים</h2>
  <p>מידות הדגם הן 40.5×35×16 ס״מ. היצרן מציין פוליאמיד עם ציפוי PVC, ובפרטי הטיפול — 100% פוליאמיד וכביסה ביד. פרטי החומר והטיפול מובאים כפי שמופיעים בעמוד Bric&apos;s; אין בכך הבטחה לעמידות בפני גשם או הגנה למחשב מעבר לכיס המרופד.</p>
  <p>בגלריה אפשר לעבור בין הזוויות של הצבעים השונים ולבדוק מקרוב את הידיות, הרוכסנים, החלוקה והגלגלים. כפתור הרכישה בכרטיס מוביל לווריאנט המדויק בחנות.</p>
</>;

const bricsTaorminaSizesContent: ReactNode = <>
  <p>משפחת Taormina של Bric&apos;s כוללת ארבעה גדלים עם אותה שפה חיצונית: 55, 69, 75 ו-82 ס״מ. הנתונים שלהלן מגיעים מעמודי היצרן ומציגים את הגובה, הרוחב והעומק לפני פתיחת ההרחבה ואחריה. זו השוואת מידות בין הדגמים, לא המלצה לגודל מסוים או אישור לכללי כבודה.</p>
  <h2>ארבעת הגדלים לפי Bric&apos;s</h2>
  <div className="journal-table-scroll" role="region" aria-label="מידות דגמי Taormina לפי גודל" tabIndex={0}>
    <table className="journal-table"><caption>גובה × רוחב × עומק, בסנטימטרים</caption><thead><tr><th scope="col">גודל</th><th scope="col">מידות</th><th scope="col">דגם יצרן</th></tr></thead><tbody>
      <tr><th scope="row">55</th><td dir="ltr">40×55×22/26</td><td dir="ltr">BAH08451.001</td></tr>
      <tr><th scope="row">69</th><td dir="ltr">47×69×26/30</td><td dir="ltr">BAH08452</td></tr>
      <tr><th scope="row">75</th><td dir="ltr">52×75×28/32</td><td dir="ltr">BAH08453.001</td></tr>
      <tr><th scope="row">82</th><td dir="ltr">57×82×30/34</td><td dir="ltr">BAH08454.001</td></tr>
    </tbody></table>
  </div>
  <p>בכל אחד מארבעת הגדלים הנתון האחרון משתנה כשההרחבה פתוחה. התוספת לעומק שמציג היצרן היא 4 ס״מ ל-55, ל-69 ול-75; בדגם 82 היא גם 4 ס״מ. בדקו את המידות של הדגם והווריאנט המדויקים, משום ששם הסדרה לבדו אינו אומר מהו הגודל.</p>
  <h2>השוואת גדלי מזוודות Taormina בתמונות</h2>
  <p>הגדילו את התמונה כדי לראות את הרוכסנים ואת הידיות. לבדיקת המחיר והזמינות בחרו בדגם הרצוי בחנות.</p>
  <ArticleProductCards skus={["BAH08451.001", "BAH08453.001", "BAH08454.001"]} />
  <p className="journal-note">המידות והמאפיינים עשויים להשתנות לפי דגם ושוק. הנתונים כאן מתייחסים לדפי Bric&apos;s המקושרים במרשם המקורות, שנבדקו ב-30 בספטמבר 2026.</p>
</>;

const bricsXCollectionSizesContent: ReactNode = <>
  <p>בסדרת X-Collection של בריקס אפשר לבחור בין טרולי קטן בגודל 55 ס״מ למזוודה גדולה בגודל 77 ס״מ. שניהם עשויים מבד מצופה. ההבדלים במידות, בכיסים ובגלגלים עוזרים להחליט מה לקחת לנסיעה.</p>
  <h2>טרולי בריקס 55 מול מזוודה 77: מידות ונפח</h2>
  <div className="journal-table-scroll" role="region" aria-label="השוואת X-Collection בגודל 55 ו-77" tabIndex={0}>
    <table className="journal-table"><caption>מידות חיצוניות ופרטים מעמודי Bric&apos;s</caption><thead><tr><th scope="col">דגם</th><th scope="col">מידות</th><th scope="col">מבנה מתועד</th></tr></thead><tbody>
      <tr><th scope="row">Carry-on · BXL58117</th><td dir="ltr">36×55×23 ס״מ</td><td>4 גלגלים כפולים, שני כיסים קדמיים, כיסים פנימיים ורצועות אריזה</td></tr>
      <tr><th scope="row">XL · BXL58145</th><td dir="ltr">48×77×26 ס״מ</td><td>4 גלגלים כפולים, שני כיסים קדמיים, כיסים פנימיים ורצועות אריזה</td></tr>
    </tbody></table>
  </div>
  <p>בשני עמודי המוצר Bric&apos;s מתארת את המבנה הפנימי ואת הכיסים הקדמיים, ומציינת גלגלים שקועים שמטרתם למקסם את המקום הפנימי. פירושו של דבר אינו הבטחה לנפח מסוים: הנפח לא פורסם בעמודים ששימשו כאן, ולכן לא הוספנו הערכת ליטרים.</p>
  <h2>מזוודות בריקס X-Collection: דגמים וצבעים</h2>
  <p>הכרטיסים מציגים את הצבעים הזמינים בגלריה. לחיצה על כפתור החנות פותחת את עמוד המוצר ואת הווריאנט המדויק באותה לשונית.</p>
  <ArticleProductCards skus={["BXL58117.101", "BXL58145.101"]} />
</>;

const urbifySizesContent: ReactNode = <>
  <p>Urbify היא סדרת מזוודות רכות של Samsonite שמוצגת בגלריה בשלושה גבהים: 55, 68 ו-78 ס״מ. ההשוואה כאן מתמקדת במידות החיצוניות ובעומק ההרחבה כפי שמופיעים בעמודי המותג; היא אינה משווה כמה ציוד ייכנס בפועל.</p>
  <h2>מידות מזוודות Urbify ב־55, 68 ו־78 ס״מ</h2>
  <div className="journal-table-scroll" role="region" aria-label="מידות Urbify 55, 68 ו-78" tabIndex={0}>
    <table className="journal-table"><caption>גובה × רוחב × עומק, בסנטימטרים</caption><thead><tr><th scope="col">גודל</th><th scope="col">סגור</th><th scope="col">בהרחבה</th><th scope="col">SKU יצרן במקור</th></tr></thead><tbody>
      <tr><th scope="row">55</th><td dir="ltr">55×40×23</td><td dir="ltr">55×40×26</td><td dir="ltr">150715-1693</td></tr>
      <tr><th scope="row">68</th><td dir="ltr">68×43×27</td><td dir="ltr">68×43×31</td><td dir="ltr">150716-1693</td></tr>
      <tr><th scope="row">78</th><td dir="ltr">78×48×30</td><td dir="ltr">78×48×34</td><td dir="ltr">150717-1693</td></tr>
    </tbody></table>
  </div>
  <p>כל שלושת הדגמים הם טרולים רכים עם ארבעה גלגלים והרחבה. מידות הרוחב והעומק גדלות יחד עם הגובה; לכן לא כדאי לבחור לפי המספר שבשם בלבד. השוו את שלושת הצירים ואת מצב ההרחבה, ואז בדקו את מגבלות הכבודה הספציפיות לנסיעה מול חברת התעופה.</p>
  <ArticleProductCards skus={["KO709005", "KO709006", "KO709007"]} />
</>;

const mandarinaMetalSetContent: ReactNode = <>
  <p>בגלריה מופיעים שני פריטים בגימור Logoduck+ Metal בגוון Lunar: טרולי קבינה ותיק יופי. התאמת העיצוב מאפשרת לראות אותם יחד, אבל לכל אחד תפקיד ומבנה משלו.</p>
  <h2>מה נכנס לביוטי קייס Logoduck+ Metal?</h2>
  <p>לפי Mandarina Duck, תיק היופי עשוי מעטפת קשיחה, כולל רצועת כתף נשלפת, חלוקה לשני תאים, מחיצה פנימית וכיס רוכסן. רצועה בגב התיק מיועדת לחיבור לידית הטרולי. מידות היצרן הן 28.5×26.5×16.5 ס״מ; הסדר כאן מציג את אותם שלושה צירים כפי שנמסרו בעמוד.</p>
  <h2>Logoduck+ Metal: טרולי וביוטי קייס בתמונות</h2>
  <p>תמונות הגלריה מציגות את המרקם המתכתי ואת ההבדל בין צורת הטרולי לתיק היופי. בחרו בכל אחד מהפריטים כדי לראות אותו בחנות.</p>
  <ArticleProductCards skus={["P10OUV24-A89-TU", "P10OUN01-A89-TU"]} />
  <p className="journal-note">בדקו את המחיר ואת אפשרויות הרכישה של הטרולי ושל תיק היופי בנפרד.</p>
</>;

const ecoCoatedOrganizationContent: ReactNode = <>
  <p>ב-Mandarina Duck Eco Coated Large, המבט בתמונות החזית והפתיחה עוזר להבין איך מחולק הטרולי הרך. עמוד היצרן מתאר תא ראשי אחד, כיס קדמי גדול, כיס עליון עם מחזיק אלסטי לתיק, ושלושה כיסים פנימיים עם רוכסן.</p>
  <h2>איך מקבעים את הבגדים בתא הראשי?</h2>
  <p>רצועות פנימיות עם אבזמים נועדו לקבע פריטים בתוך התא הראשי. הידית נשלפת ומתכווננת לכמה שלבים, ובדף היצרן מצוינים גם ידית עליונה וידית צדדית ומנעול TSA משולב. אם נוסעים ברכבת, בדקו איזו ידית נוחה לכם יותר בהרמת המזוודה.</p>
  <h2>ממה עשוי הבד החיצוני?</h2>
  <p>Mandarina Duck מתארת את הבד החיצוני כ-100% פוליאסטר ממוחזר עם ציפוי. המותג מציין גם כי למשטח יש ציפוי עמיד במים; ניסוח זה מתאר את הצהרת היצרן בלבד ואינו דירוג אטימות או הבטחה לשימוש בגשם כבד.</p>
  <ArticleProductCards skus={["P10OSV04-05J-TU"]} />
</>;

const activeLuxPocketMapContent: ReactNode = <>
  <p>תיק ה-Shopper של Active Lux מציג במבט אחד כמה אזורי אחסון: כיסי רוכסן בחוץ לצד חלוקה קטנה לפריטים בתוך התיק. העמוד הזה ממפה את הכיסים לפי תיאור Mandarina Duck, כדי שאפשר יהיה להשוות בין מראה התיק בגלריה לבין המבנה המתואר.</p>
  <h2>מפת הכיסים</h2>
  <ul><li><strong>בחוץ:</strong> כיס קדמי אחד עם רוכסן, כיס אחורי אחד עם רוכסן ושני כיסי צד קטנים עם רוכסן.</li><li><strong>בפנים:</strong> כיס פנימי אחד עם רוכסן ושני כיסי טלאי לטלפון.</li><li><strong>נשיאה:</strong> לפי היצרן אפשר לשאת ביד או על הכתף; רצועת הסרט מתכווננת באמצעות טבעת הזזה.</li></ul>
  <p>המידות שמופיעות בדף הרשמי הן 30×35×16 ס״מ. כדאי לראות בתמונות כיצד הכיסים ממוקמים, ובחנות לבדוק את הדגם והצבע המדויקים לפני רכישה. אם יש לכם נרתיק קשיח, מדדו גם את רוחב הפתח של הכיס שבו תרצו לשים אותו.</p>
  <ArticleProductCards skus={["P10ZJT06-24U-TU"]} />
</>;

const bricsTaorminaCabinDetailsContent: ReactNode = <>
  <p>עמוד מידות Taormina משווה את ארבעת הגבהים של הסדרה. כאן מתמקדים בדגם הקבינה BAH08451: בפרטי המבנה והארגון הפנימי שמופיעים בתיאור הרשמי ובתמונות המוצר.</p>
  <h2>טרולי Taormina 55: חלוקה פנימית</h2>
  <p>Bric’s מציינת בטנה מפוליאסטר, משטח פנימי שקל לנקות, רוכסן פנימי ורצועות שמחזיקות בגדים. התמונות בגלריה מאפשרות לראות את החלוקה ואת מיקום הרצועות בלי להסתמך על הדמיה של מוצר אחר.</p>
  <h2>טרולי Taormina 55: גלגלים, הרחבה ו־USB</h2>
  <p>לפי היצרן, המעטפת עשויה פוליקרבונט, והרוכסן ההיקפי מאפשר הרחבה. בדגם מצוינים גם מנעול TSA, רוכסן נגד חדירה, שקע USB מובנה, ארבעה גלגלים כפולים שקטים, מערכת גרירה רב-מצבית וידית עליונה מעור רך.</p>
  <p className="journal-note">היצרן מציין שקע USB, אך בעמוד המקור שנבדק לא מפורט אם מקור מתח נכלל. אין לראות בשקע עצמו הוכחה שסוללה או power bank מגיעים עם הטרולי.</p>
  <ArticleProductCards skus={["BAH08451.001"]} />
</>;

const samsoniteCLite75vs86Content: ReactNode = <>
  <p><strong>אם 94 ליטר מספיקים, בחרו ב־C-Lite 75.</strong> היא תופסת פחות מקום בתא המטען ובבית. דגם 86 ס״מ נותן 144 ליטר, תוספת של 50 ליטר, אם אתם אורזים לשניים במזוודה אחת או צריכים מקום לפריטים גדולים. לפני שמחליטים, בדקו את המידות המותרות בכרטיס: סכום המידות החיצוניות הוא 157 ס״מ בדגם 75 ו־180 ס״מ בדגם 86. אם הכרטיס מגביל ל־158 ס״מ בסך הכול, רק דגם 75 עומד במגבלת המידות הזאת; מגבלת המשקל נבדקת בנפרד.</p>
  <ul>
    <li><a href="https://www.toptik.co.il/products/samsonite-c-lite-75-black-s209004?variant=50148812325114">C-Lite 75 ס״מ בשחור, מחיר וזמינות בחנות</a></li>
    <li><a href="https://www.toptik.co.il/products/samsonite-c-lite-86-lavender-s281006?variant=50148814749946">C-Lite 86 ס״מ בלבנדר, מחיר וזמינות בחנות</a></li>
  </ul>
  <h2>C-Lite 75 מול 86: מידות ונפח</h2>
  <div className="journal-table-scroll" role="region" aria-label="השוואת Samsonite C-Lite 75 ו-86 ס״מ" tabIndex={0}>
    <table className="journal-table"><thead><tr><th scope="col">נתון יצרן</th><th scope="col">C-Lite 75 · שחור</th><th scope="col">C-Lite 86 · לבנדר</th></tr></thead><tbody>
      <tr><th scope="row">מידות חיצוניות</th><td dir="ltr">75×51×31 ס״מ</td><td dir="ltr">86×58×36 ס״מ</td></tr>
      <tr><th scope="row">נפח</th><td>94 ליטר</td><td>144 ליטר</td></tr>
      <tr><th scope="row">גודל לפי היצרן</th><td>Large</td><td>XXL</td></tr>
      <tr><th scope="row">חומר המעטפת</th><td>Curv™ — פוליפרופילן ארוג</td><td>Curv™ — פוליפרופילן ארוג</td></tr>
    </tbody></table>
  </div>
  <p>ההפרש בין שני המפרטים הוא 11 ס״מ בממד הארוך, 7 ס״מ ברוחב, 5 ס״מ בעומק ו-50 ליטר בנפח הרשמי. המספרים מתארים את הדגמים הספציפיים; הם לא אומדן לכמות פריטים שתיכנס בפועל.</p>
  <h2>תכונות משותפות של מזוודות C-Lite</h2>
  <p>בשני עמודי Samsonite מצוינים מעטפת Curv™, מנעול קומבינציה עם TSA, ידיות עליונה, צדית ותחתונה, ידית משיכה דו-צינורית וארבעה גלגלים עם מתלה שמפחית רעש וזעזועים. בפנים, תחתית עם רצועות ותא עליון עם מחיצה מרופדת.</p>
  <p className="journal-note">לפני נסיעה, בדקו בנפרד את מגבלות המידות והמשקל של חברת התעופה. ההשוואה אינה קובעת שאחד הגדלים מתקבל בטיסה מסוימת.</p>
  <ArticleProductCards skus={["S209004", "S281006"]} />
</>;

const samsoniteRespark79MaterialsContent: ReactNode = <>
  <p>בעמוד הרשמי של Samsonite, Respark Spinner 79/29 מתואר כמזוודה מתרחבת בצבע Light Sage. הנה הנתונים של הדגם המדויק שמופיע בגלריה, לצד פירוט חומרי המיחזור כפי שהיצרן עצמו מגדיר אותם.</p>
  <h2>Respark 79: מידות ונפח לפני ואחרי הרחבה</h2>
  <p>המידות הן 79×48×31 ס״מ כשהמזוודה סגורה ו-79×48×35 ס״מ כשההרחבה פתוחה. Samsonite מציינת נפח של 124/140 ליטר. לכן, בבדיקת מקום אחסון או תנאי כבודה, חשוב להביא בחשבון גם את עומק ה-35 ס״מ במצב המורחב.</p>
  <h2>כמה חומר ממוחזר יש בבד החיצוני ובבטנה?</h2>
  <p>לפי עמוד היצרן, הבד החיצוני מכיל לפחות 80% PET ממוחזר מפסולת צרכנית, והבטנה הפנימית לפחות 95% PET ממוחזר מאותו מקור. האחוזים מתייחסים לרכיבים האלה לפי משקל; הם אינם טענה שכל חלקי המזוודה עשויים מחומר ממוחזר או מדד להשפעה הסביבתית הכוללת שלה.</p>
  <h2>מזוודת Respark בצבע ירוק מרווה</h2>
  <p>כרטיס המוצר מציג את המק״ט של TopTik עבור Respark 79 בגוון Light Sage. אפשר לפתוח את תמונות הדגם בגלריה, ואז לעבור לעמוד המוצר המדויק בחנות.</p>
  <ArticleProductCards
    skus={["KJ344007"]}
    descriptionOverrides={{ KJ344007: "Respark 79 בגוון מרווה בהירה: נפח 124 ליטר, עם הרחבה ל־140 ליטר; עומק המזוודה גדל מ־31 ל־35 ס״מ." }}
  />
</>;

export const galleryArticles: readonly GalleryArticle[] = [
  ...secridArticles,
  ...readerGuides,
  ...fieldGuides,
  ...bellagioLegacyArticles,
  ...suitcaseHomeArticles,
  ...bricsBuyingArticles,
  ...revivalMoireArticles,
  ...hunterMoireArticles,
  ...comparisonArticles,
  ...searchGuides,
  ...suitcaseArticles,
  ...productGuideArticles,
  ...knirpsArticles,
  ...mandarinaHubArticles,
  ...premiumArticles,
  ...collectionArticles,
  ...practicalArticles,
  ...lifestyleArticles,
  {
    slug: "samsonite-carry-on-55-sku-dimensions",
    category: "מידות לפי דגם",
    title: "טרולי סמסונייט 55×40×20: השוואת דגמים",
    description: "אילו טרולים של Samsonite עומדים במידה 55×40×20 ס״מ? השוו Intuo, Upscape ו־Urbify לפי עומק חיצוני כשההרחבה סגורה ופתוחה.",
    standfirst: "Intuo ו־Upscape הרגילות עומדות במידה כשההרחבה סגורה. גרסאות Easy Access ברשימה ו־Urbify בעומק 23 ס״מ כבר חורגות ממגבלת 20 ס״מ.",
    publishedAt: "2026-09-30",
    updatedAt: "2026-12-18",
    readingMinutes: 4,
    byline: "מערכת מגזין TopTik",
    sourceUrls: [
      "https://www.samsonite.fi/intuo-spinner-expandable-55cm--black/146913-1041.html",
      "https://www.samsonite.fi/intuo-spinner-55-20-exp-easy-access-55cm--black/150720-1041.html",
      "https://www.samsonite.com.au/upscape/spinner-55-exp/ss-143108-9199.html",
      "https://www.samsonite.co.uk/urbify-spinner-expandable-55cm-pine-green/150715-1693.html",
    ],
    content: carryOnSizesContent,
  },
  {
    slug: "samsonite-intuo-55-vs-easy-access",
    category: "השוואת גרסאות",
    title: "Samsonite Intuo 55 מול Easy Access",
    description: "Intuo 55 רגילה בעומק 20 ס״מ, או Easy Access עם תא קדמי למחשב בעומק 23 ס״מ? השוו עומק סגור ומורחב, נפח ומק״טים לפני הקנייה.",
    standfirst: "שני הדגמים בגודל 55 ס״מ. מה משתנה בעומק ובנפח כשבוחרים בגרסה עם התא הקדמי?",
    publishedAt: "2026-09-30",
    updatedAt: "2026-12-18",
    readingMinutes: 3,
    byline: "מערכת מגזין TopTik",
    sourceUrls: [
      "https://www.toptik.co.il/products/samsonite-intuo-55-black-kl909001",
      "https://www.toptik.co.il/products/samsonite-intuo-55-easy-access-black-kl909005",
    ],
    content: intuoContent,
  },
  {
    slug: "samsonite-intuo-sizes-55-69-81",
    category: "מידות לפי סדרה",
    title: "Samsonite Intuo 55, 69 ו־81: מידות ונפח",
    description: "כמה ליטרים מכילה כל מזוודה בסדרת Intuo? השוו את המידות והנפח של שלושת הגדלים לפני ואחרי פתיחת ההרחבה.",
    standfirst: "מידות המזוודה משתנות יחד עם הרוחב, העומק והנפח. כך נראים שלושה גדלי Intuo זה לצד זה לפי מפרט Samsonite.",
    publishedAt: "2026-09-30",
    updatedAt: "2026-10-22",
    readingMinutes: 3,
    byline: "מערכת מגזין TopTik",
    sourceUrls: [
      "https://www.samsonite.fi/intuo-spinner-expandable-55cm--black/146913-1041.html",
      "https://www.samsonite.fi/intuo-spinner-expandable-69cm--black/146914-1041.html",
      "https://www.samsonite.fi/intuo-spinner-expandable-81cm--black/146916-1041.html",
    ],
    content: intuoSizeLadderContent,
  },
  {
    slug: "brics-x-collection-wheeled-pilot-case-bxl38124",
    category: "מבט מקרוב על הדגם",
    title: "Bric's X-Collection BXL38124: תיק פיילוט על גלגלים מבפנים",
    description: "סקירה של מבנה תיק הפיילוט BXL38124 לפי מפרט Bric's: חלוקת תאים, כיס מרופד למחשב, ידיות, גלגלים ומידות.",
    standfirst: "שני תאים, כיס מרופד למחשב, רצועת בגדים וגלגלים דו-גלגליים — כך בנוי דגם BXL38124 לפי היצרן.",
    publishedAt: "2026-09-30",
    updatedAt: "2026-09-30",
    readingMinutes: 3,
    byline: "מערכת מגזין TopTik",
    sourceUrls: ["https://www.bricsmilano.com/en-eu/collections/x-collection/products/laptop-bag-with-wheels-in-recycled-fabric-bxl38124"],
    content: bricsPilotCaseContent,
  },
  {
    slug: "brics-taormina-four-sizes-dimensions",
    category: "מידות לפי סדרה",
    title: "מזוודות בריקס Taormina: טבלת מידות",
    description: "טבלת מידות לדגמי Bric’s Taormina בגודל 55, 69, 75 או 82 ס״מ. השוו את הרוחב ואת העומק של כל מזוודה לפני פתיחת רוכסן ההרחבה ואחריה.",
    standfirst: "ארבעה גדלים באותה סדרה: כך משתנות המידות החיצוניות לפי מפרט Bric's.",
    publishedAt: "2026-09-30",
    updatedAt: "2026-10-22",
    readingMinutes: 3,
    byline: "מערכת מגזין TopTik",
    sourceUrls: [
      "https://www.bricsmilano.com/en-eu/collections/new-arrivals/products/taormina-ultra-light-cabin-trolley-bah08451",
      "https://www.bricsmilano.com/en-eu/collections/new-arrivals/products/taormina-ultra-light-medium-trolley-bah08452",
      "https://www.bricsmilano.com/en-eu/collections/new-arrivals/products/taormina-ultra-light-large-trolley-bah08453",
      "https://www.bricsmilano.com/en-eu/collections/new-arrivals/products/taormina-ultra-light-xl-trolley-bah08454",
    ],
    content: bricsTaorminaSizesContent,
  },
  {
    slug: "brics-x-collection-soft-trolley-55-vs-77",
    category: "השוואת מידות וארגון",
    title: "בריקס X-Collection: טרולי 55 מול מזוודה 77 ס״מ",
    description: "מה משותף לשתי המזוודות הרכות של בריקס ומה ההבדל ביניהן? השוואת מידות, כיסים, גלגלים וחלוקה פנימית.",
    standfirst: "שני טרולים רכים באותה קולקציה, עם מידות שונות ופרטי ארגון שאפשר לבדוק בתמונות.",
    publishedAt: "2026-09-30",
    updatedAt: "2026-10-22",
    readingMinutes: 3,
    byline: "מערכת מגזין TopTik",
    sourceUrls: [
      "https://www.bricsmilano.com/en-eu/collections/new-arrivals/products/trolley-carry-on-x-collection-bxl58117",
      "https://www.bricsmilano.com/en-eu/collections/large-trolleys/products/xl-trolley-x-collection-bxl58145",
    ],
    content: bricsXCollectionSizesContent,
  },
  {
    slug: "samsonite-urbify-55-68-78-dimensions",
    category: "מידות לפי סדרה",
    title: "Samsonite Urbify 55, 68 ו־78: מידות והרחבה",
    description: "כמה מקום תופסת כל מזוודה כשההרחבה פתוחה? השוו את הרוחב והעומק של שלוש מזוודות רכות מסדרת Samsonite Urbify לפני ואחרי הרחבה.",
    standfirst: "שלושה גדלים של Urbify, עם שינוי הדרגתי במידות החיצוניות לפני ואחרי הרחבה.",
    publishedAt: "2026-09-30",
    updatedAt: "2026-10-22",
    readingMinutes: 3,
    byline: "מערכת מגזין TopTik",
    sourceUrls: [
      "https://www.samsonite.co.uk/urbify-spinner-expandable-55cm-pine-green/150715-1693.html",
      "https://www.samsonite.co.uk/urbify-spinner-expandable-68cm-pine-green/150716-1693.html",
      "https://www.samsonite.co.uk/urbify-spinner-expandable-78cm-pine-green/150717-1693.html",
    ],
    content: urbifySizesContent,
  },
  {
    slug: "mandarina-logoduck-metal-trolley-beauty-case",
    category: "התאמה חזותית",
    title: "מנדרינה דאק Logoduck+ Metal: טרולי וביוטי קייס",
    description: "איך מחולק תיק היופי בגוון Lunar לשני תאים ואיך משתמשים ברצועה האחורית כדי להצמיד אותו לידית הטרולי?",
    standfirst: "אותו גימור מתכתי בשני פריטים נפרדים — תיק יופי עם רצועת כתף ורצועה לחיבור לטרולי.",
    publishedAt: "2026-09-30",
    updatedAt: "2026-09-30",
    readingMinutes: 3,
    byline: "מערכת מגזין TopTik",
    sourceUrls: [
      "https://mandarinaduck.com/en-us/products/logoduck-metal-cabin-expandable-lunar-ouv24a89",
      "https://mandarinaduck.com/en-gb/products/logoduck-metal-beauty-case-lunar-oun01a89",
    ],
    content: mandarinaMetalSetContent,
  },
  {
    slug: "mandarina-eco-coated-large-interior-map",
    category: "מבט מקרוב על הדגם",
    title: "מזוודת מנדרינה דאק Eco Coated Large: כיסים ותאים",
    description: "איפה שומרים פריטים שרוצים לשלוף בדרך? היכרות עם הכיסים החיצוניים, שלושת כיסי הרוכסן הפנימיים ורצועות הקיבוע במזוודה הגדולה של מנדרינה דאק.",
    standfirst: "כיס קדמי גדול, כיס עליון ושלושה כיסים פנימיים — כך מתוארת החלוקה בדגם Eco Coated Large.",
    publishedAt: "2026-09-30",
    updatedAt: "2026-09-30",
    readingMinutes: 3,
    byline: "מערכת מגזין TopTik",
    sourceUrls: ["https://mandarinaduck.com/en-us/products/eco-coated-trolley-large-expandable-duck-yellow-osv0405j"],
    content: ecoCoatedOrganizationContent,
  },
  {
    slug: "mandarina-active-lux-shopper-pocket-layout",
    category: "מבט מקרוב על הדגם",
    title: "Mandarina Duck Active Lux Shopper: איפה נמצא כל כיס",
    description: "מפת כיסים ותיאור נשיאה של Active Lux Shopper לפי Mandarina Duck, יחד עם תמונת הדגם המדויקת בגלריה.",
    standfirst: "כיסי רוכסן בחזית, בגב ובצדדים, לצד חלוקה פנימית לטלפון ולאביזרים.",
    publishedAt: "2026-09-30",
    updatedAt: "2026-09-30",
    readingMinutes: 2,
    byline: "מערכת מגזין TopTik",
    releaseBlocker: "אין מיפוי מאומת לעמוד מוצר Shopify של המק״ט P10ZJT06-24U-TU.",
    sourceUrls: ["https://mandarinaduck.com/en-us/products/active-lux-shopper-gun-metal-zjt0624u"],
    content: activeLuxPocketMapContent,
  },
  {
    slug: "brics-taormina-55-interior-and-features",
    category: "מבט מקרוב על הדגם",
    title: "טרולי בריקס Taormina 55: חלוקה פנימית והרחבה",
    description: "מה יש בתוך טרולי Bric’s Taormina מדגם BAH08451 ואילו פרטים רואים מבחוץ? מבט על רצועות האריזה, רוכסן ההרחבה ושקע USB.",
    standfirst: "איך מקבעים את הבגדים, איפה נמצא רוכסן ההרחבה ומה כדאי לדעת על שקע הטעינה לפני הטיסה?",
    publishedAt: "2026-09-30",
    updatedAt: "2026-09-30",
    readingMinutes: 2,
    byline: "מערכת מגזין TopTik",
    sourceUrls: ["https://www.bricsmilano.com/en-eu/collections/new-arrivals/products/taormina-ultra-light-cabin-trolley-bah08451"],
    content: bricsTaorminaCabinDetailsContent,
  },
  {
    slug: "samsonite-c-lite-75-vs-86",
    category: "השוואת מידות וארגון",
    title: "Samsonite C-Lite 75 או 86 ס״מ: מידות ונפח",
    description: "94 ליטר או 144 ליטר? השוו את שתי מזוודות סמסונייט C-Lite לפי המידות החיצוניות והנפח, בדקו חריגה ממגבלת 158 ס״מ וראו את הדגמים בחנות.",
    standfirst: "דגם 75 ס״מ תופס פחות מקום. דגם 86 ס״מ מוסיף 50 ליטר, אבל כדאי לבדוק אם המידות שלו מותרות בכרטיס הטיסה.",
    publishedAt: "2026-09-30",
    updatedAt: "2026-12-18",
    readingMinutes: 3,
    byline: "מערכת מגזין TopTik",
    sourceUrls: [
      "https://www.samsonite.co.uk/c-lite-spinner-75cm-black/122861-1041.html",
      "https://www.samsonite.co.uk/c-lite-spinner-86cm-lavender/122863-1491.html",
    ],
    content: samsoniteCLite75vs86Content,
  },
  {
    slug: "samsonite-respark-79-recycled-materials",
    category: "היכרות עם הדגם",
    title: "Samsonite Respark 79: מידות ונפח בהרחבה",
    description: "מזוודת Samsonite Respark מכילה 124 ליטר כשהיא סגורה. אחרי ההרחבה הנפח הוא 140 ליטר. כמה עומק מוסיפה ההרחבה ומה שיעור החומר הממוחזר בבד החיצוני ובבטנה?",
    standfirst: "כמה ליטרים נוספים מקבלים כשפותחים את רוכסן ההרחבה, ואילו חלקים במזוודה עשויים מחומר ממוחזר?",
    publishedAt: "2026-09-30",
    updatedAt: "2026-10-22",
    readingMinutes: 2,
    byline: "מערכת מגזין TopTik",
    sourceUrls: ["https://www.samsonite.de/respark-spinner-79-29-exp-79cm-light-sage/143331-2570.html"],
    content: samsoniteRespark79MaterialsContent,
  },
];

const THIN_CONTENT_REDIRECT_SLUGS = new Set([
  "samsonite-pro-dlx6-17-work-trip",
  "mandarina-md20-qmtx5-city-day",
  "mandarina-fzt73-light-daily-carry",
  "brics-x-collection-wheeled-pilot-case-bxl38124",
]);

// Customer copy revisions cover only pages actually edited, independent of the publication date.
const copyReviewedDecember14 = new Set([
  "airport-morning-your-own-pace",
  "american-tourister-urban-groove-ug16-vs-ug25-backpacks",
  "backpack-pocket-map",
  "beauty-case-daily-routine",
  "brics-bbg38301-details",
  "brics-bbg38303-details",
  "brics-bellagio-legacy-cream-inside",
  "brics-bxg45052-details",
  "brics-bxg45081-details",
  "brics-bxg45085-details",
  "brics-bxg45281-details",
  "brics-bxg45781-details",
  "brics-bxl42192-details",
  "brics-bxl43756-details",
  "brics-bxl44649-details",
  "brics-bxl58117-details",
  "brics-metro-backpack-city-routine",
  "brics-taormina-55-interior-and-features",
  "brics-taormina-four-sizes-dimensions",
  "brics-taormina-vs-x-collection-hard-and-soft-luggage",
  "brics-x-collection-soft-trolley-55-vs-77",
  "business-first-class-choose",
  "business-trip-evening-for-yourself",
  "carryon-packing-rehearsal",
  "choosing-suitcase-for-home-space",
  "couple-travel-different-rhythms",
  "family-city-break-one-anchor",
  "first-hour-in-a-hotel",
  "handbag-three-compartments",
  "hotel-breakfast-or-neighborhood-cafe",
  "italian-travel-style",
  "knirps-manual-or-duomatic",
  "knirps-umbrella-care-after-rain",
  "knirps-umbrella-for-daily-bag",
  "lightweight-suitcases-brand-comparison",
  "lounge-access-couples-family",
  "mandarina-duck-city-bags-compared",
  "mandarina-duck-md20-vs-md20-leather-vs-md20-lux-bags",
  "mandarina-duck-mellow-leather-vs-revival-vs-daisy-bags",
  "mandarina-duck-pouches-toiletry-compared",
  "mandarina-duck-suitcase-and-weekender",
  "mandarina-duck-suitcases-comparison",
  "mandarina-duck-trolleys-logoduck-vs-zephyr-vs-eco-coated",
  "mandarina-eco-coated-large-interior-map",
  "mandarina-hunter-moire-qht08-qht25",
  "mandarina-logoduck-metal-trolley-beauty-case",
  "matching-suitcase-set-by-size",
  "moire-zip-shape",
  "multigenerational-holiday-together-and-apart",
  "one-bag-work-to-weekend",
  "pack-extras",
  "pack-pocket",
  "pack-side",
  "premium-city-weekend",
  "premium-connections-lounge-time",
  "premium-family-travel",
  "premium-hotels-benefits",
  "rainy-city-day-looking-closer",
  "rigid-soft-crossbody",
  "samsonite-c-lite-75-vs-86",
  "samsonite-c-lite-curv-vs-intuo-large-suitcases",
  "samsonite-carry-on-55-sku-dimensions",
  "samsonite-hard-vs-soft-intuo-vs-urbify",
  "samsonite-intuo-55-vs-easy-access",
  "samsonite-intuo-sizes-55-69-81",
  "samsonite-intuo-vs-upscape-hard-suitcases",
  "samsonite-laptop-backpacks-pro-dlx-6-vs-biz2go-vs-guardit",
  "samsonite-respark-79-recycled-materials",
  "samsonite-urbify-55-68-78-dimensions",
  "shoulder-crossbody-or-backpack",
  "suitcase-opening-space",
  "switch-to-a-small-bag",
  "train-luggage-rack",
  "travel-concierge-how-to",
  "travel-notebook-small-memories",
  "travel-style-day-to-evening",
  "trolley-front-pocket",
  "two-bags-one-handle",
  "two-travelers-one-case",
  "underseat-and-wheeled-business-bags-urbify-vs-brics-vs-eco-coated",
  "urban-metro-profile",
  "view-case",
  "view-extras",
  "view-rain",
  "view-side",
  "wallet-for-your-daily-routine",
  "weekender-handles",
  "what-to-keep-reachable-on-a-trip",
]);

// Search-intent title and subheading review, 2026-12-24.
const reviewedDecember24 = new Set([
  "samsonite-intuo-vs-upscape-hard-suitcases",
  "samsonite-hard-vs-soft-intuo-vs-urbify",
  "american-tourister-deep-dive-vs-nitestream-soft-luggage",
  "brics-taormina-vs-x-collection-hard-and-soft-luggage",
  "mandarina-duck-trolleys-logoduck-vs-zephyr-vs-eco-coated",
  "lightweight-suitcases-brand-comparison",
  "mandarina-duck-suitcases-comparison",
  "mandarina-duck-city-bags-compared",
  "mandarina-duck-pouches-toiletry-compared",
  "mandarina-duck-suitcase-and-weekender",
  "samsonite-c-lite-curv-vs-intuo-large-suitcases",
  "matching-suitcase-set-by-size",
  "brics-x-collection-soft-trolley-55-vs-77",
  "samsonite-c-lite-75-vs-86",
  "samsonite-intuo-55-vs-easy-access",
  "samsonite-intuo-sizes-55-69-81",
  "brics-taormina-four-sizes-dimensions",
  "samsonite-urbify-55-68-78-dimensions",
  "samsonite-carry-on-55-sku-dimensions",
  "secrid-rfid-cardprotector",
  "samsonite-respark-79-recycled-materials",
  "samsonite-laptop-backpacks-pro-dlx-6-vs-biz2go-vs-guardit",
  "american-tourister-urban-groove-ug16-vs-ug25-backpacks",
  "mandarina-duck-md20-vs-md20-leather-vs-md20-lux-bags",
  "mandarina-duck-mellow-leather-vs-revival-vs-daisy-bags",
  "underseat-and-wheeled-business-bags-urbify-vs-brics-vs-eco-coated",
  "brics-volterra-everyday-leather-backpack",
  "brics-metro-backpack-city-routine",
  "train-luggage-rack",
  "winter-shoes-packing",
  "two-travelers-one-case",
  "umbrella-bag-fit",
  "day-trip-locker",
  "work-gym-bag",
  "family-flight-seats",
  "museum-small-bag",
  "foldable-bag-market",
  "rainy-commute",
  "crescent-phone-fit",
  "trolley-front-pocket",
  "urban-metro-profile",
  "rigid-soft-crossbody",
  "front-or-rear-zip",
  "luggage-depth-expanded",
  "handbag-three-compartments",
  "weekender-handles",
  "moire-zip-shape",
  "belt-bag-or-crossbody",
  "view-case",
  "pack-case",
  "view-cabin",
  "pack-cabin",
  "view-work",
  "pack-work",
  "view-day",
  "pack-day",
  "view-side",
  "pack-side",
  "view-hand",
  "pack-hand",
  "view-organizer",
  "pack-organizer",
  "view-pocket",
  "pack-pocket",
  "view-rain",
  "pack-rain",
  "view-duffel",
  "pack-duffel",
  "view-extras",
  "pack-extras",
  "brics-bellagio-legacy-cream-inside",
  "choosing-suitcase-for-home-space",
  "brics-bxl42192-details",
  "brics-bxg45052-details",
  "brics-bxg45781-details",
  "brics-bxg45281-details",
  "brics-bxg45081-details",
  "brics-bxl58117-details",
  "brics-bxg45085-details",
  "brics-bxl43756-details",
  "brics-bbg38301-details",
  "brics-bbg38303-details",
  "brics-bxl44649-details",
  "mandarina-revival-moire-uxt08",
  "mandarina-hunter-moire-qht08-qht25",
  "suitcase-types-compared",
  "how-to-spot-a-good-suitcase",
  "knirps-umbrella-for-daily-bag",
  "knirps-manual-or-duomatic",
  "knirps-umbrella-care-after-rain",
  "luxury-suitcases-compared",
  "lounge-access-couples-family",
  "business-first-class-choose",
  "premium-hotels-benefits",
  "travel-concierge-how-to",
  "premium-connections-lounge-time",
  "italian-travel-style",
  "premium-family-travel",
  "premium-city-weekend",
  "switch-to-a-small-bag",
  "shoulder-crossbody-or-backpack",
  "wallet-for-your-daily-routine",
  "what-to-keep-reachable-on-a-trip",
  "one-bag-work-to-weekend",
  "beauty-case-daily-routine",
  "suitcase-opening-space",
  "backpack-pocket-map",
  "carryon-packing-rehearsal",
  "two-bags-one-handle",
  "airport-morning-your-own-pace",
  "first-hour-in-a-hotel",
  "family-city-break-one-anchor",
  "business-trip-evening-for-yourself",
  "travel-style-day-to-evening",
  "hotel-breakfast-or-neighborhood-cafe",
  "couple-travel-different-rhythms",
  "multigenerational-holiday-together-and-apart",
  "rainy-city-day-looking-closer",
  "travel-notebook-small-memories",
  "mandarina-logoduck-metal-trolley-beauty-case",
  "mandarina-eco-coated-large-interior-map",
  "brics-taormina-55-interior-and-features"
]);

export const publishableGalleryArticles = galleryArticles.filter(
  (article) => !article.releaseBlocker && !THIN_CONTENT_REDIRECT_SLUGS.has(article.slug),
).map(article => {
  const note = selectionNotes[article.slug];
  const changedOn = copyReviewedDecember14.has(article.slug) ? "2026-12-14" : note ? "2026-12-12" : "";
  const editorialDate = reviewedDecember24.has(article.slug) ? "2026-12-24" : "";
  const updatedAt = [article.updatedAt, changedOn, editorialDate].sort().at(-1)!;
  return { ...article, updatedAt, content: note ? <>{article.content}{note}</> : article.content };
});

export function getGalleryArticle(slug: string): GalleryArticle | undefined {
  return publishableGalleryArticles.find((article) => article.slug === slug);
}

// Up to three other publishable articles, ranked by relevance: shared brand or
// model words in the title (Latin words, e.g. "Samsonite", "Intuo") weigh most,
// then a shared category. Ties go to the article with the fewest incoming links.
const latinWords = (title: string) => new Set(title.toLowerCase().match(/[a-z][a-z'’-]{3,}/g) ?? []);

// Reviewed relationships complement the lexical scorer.
const REVIEWED_RELATED: Record<string, string[]> = {
  "luxury-suitcases-compared": ["business-first-class-choose", "brics-bellagio-legacy-cream-inside", "travel-concierge-how-to"],
  "business-first-class-choose": ["luxury-suitcases-compared", "lounge-access-couples-family"],
  "lounge-access-couples-family": ["luxury-suitcases-compared", "business-first-class-choose"],
  "travel-concierge-how-to": ["luxury-suitcases-compared", "premium-hotels-benefits"],
  "premium-hotels-benefits": ["luxury-suitcases-compared"],
  "italian-travel-style": ["luxury-suitcases-compared"],
  "suitcase-types-compared": ["how-to-spot-a-good-suitcase", "lightweight-suitcases-brand-comparison", "samsonite-hard-vs-soft-intuo-vs-urbify"],
  "how-to-spot-a-good-suitcase": ["suitcase-types-compared", "lightweight-suitcases-brand-comparison"],
  "lightweight-suitcases-brand-comparison": ["suitcase-types-compared", "how-to-spot-a-good-suitcase", "samsonite-c-lite-curv-vs-intuo-large-suitcases"],
  "samsonite-hard-vs-soft-intuo-vs-urbify": ["suitcase-types-compared"],
  "samsonite-c-lite-curv-vs-intuo-large-suitcases": ["lightweight-suitcases-brand-comparison"],
  "samsonite-intuo-sizes-55-69-81": ["samsonite-intuo-55-vs-easy-access"],
  "samsonite-intuo-55-vs-easy-access": ["samsonite-intuo-sizes-55-69-81", "samsonite-carry-on-55-sku-dimensions"],
  "samsonite-intuo-vs-upscape-hard-suitcases": ["samsonite-intuo-sizes-55-69-81"],
  "carryon-packing-rehearsal": ["samsonite-carry-on-55-sku-dimensions"],
};

const relatedReader = buildRelatedIndex(publishableGalleryArticles, {
  words: (article) => latinWords(article.title),
  reviewed: REVIEWED_RELATED,
});

export function getRelatedGalleryArticles(slug: string): GalleryArticle[] {
  return relatedReader(slug);
}
