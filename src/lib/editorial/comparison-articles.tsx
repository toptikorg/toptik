import { IntuoLink } from "./IntuoLink";
import type { ReactNode } from "react";
import { ArticleProductCards } from "@/components/editorial/ArticleProductCards";
import type { GalleryArticle } from "./gallery-articles";
import type { StoreCategoryLink } from "./store-categories";

const STORE = "https://www.toptik.co.il";

const link = (handle: string, title: string): StoreCategoryLink => ({
  title,
  href: `${STORE}/collections/${encodeURIComponent(handle)}`,
});

const Table = ({ label, headings, rows }: { label: string; headings: readonly string[]; rows: readonly (readonly ReactNode[])[] }) => (
  <div className="journal-table-scroll" role="region" aria-label={label} tabIndex={0}>
    <table className="journal-table">
      <thead><tr>{headings.map((heading) => <th key={heading} scope="col">{heading}</th>)}</tr></thead>
      <tbody>{rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => cellIndex === 0 ? <th key={cellIndex} scope="row">{cell}</th> : <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody>
    </table>
  </div>
);

const common = {
  publishedAt: "2026-10-22",
  updatedAt: "2026-10-31",
  byline: "מערכת מגזין TopTik",
} as const;

const intuoUpscapeContent = <>
  <p><strong>אם בכרטיס הטיסה מוגדר עומק מרבי של 20 ס״מ, שני דגמי ה־55 ס״מ הרגילים מתאימים במידות כשההרחבה סגורה: 55×40×20 ס״מ. גרסאות Easy Access מתחילות בעומק 23 ס״מ.</strong> בדקו גם את מגבלת המשקל ואת יתר התנאים בכרטיס.</p>
  <p><strong>מתלבטים בין הדגמים הרגילים של 55 ס״מ?</strong> המידות, הנפח והמשקל זהים. בחרו ב־Upscape אם חשוב לכם מתלה גלגלים בולם זעזועים, או ב־Intuo אם אתם רוצים להרכיב סט בכמה גדלים באותו צבע.</p>
  <p>במזוודות בגודל 81 ס״מ, ה־Upscape קלה ב־200 גרם, אך עמוקה בסנטימטר אחד. טבלת המידות למטה משווה גם את גרסאות Easy Access.</p>
  <ul>
    <IntuoLink href="https://www.toptik.co.il/products/samsonite-intuo-55-black-kl909001"><li><a href="https://www.toptik.co.il/products/samsonite-intuo-55-black-kl909001">Intuo 55 בשחור, מחיר וזמינות בחנות</a></li></IntuoLink>
    <li><a href="https://www.toptik.co.il/products/samsonite-upscape-55-black-kj109001">Upscape 55 בשחור, מחיר וזמינות בחנות</a></li>
  </ul>
  <h2>מידות, משקל ונפח של Intuo ו־Upscape</h2>
  <Table label="השוואת Samsonite Intuo מול Upscape" headings={["דגם וגודל", "מק״ט בגלריה", "מידות חיצוניות", "נפח", "משקל", "מאפיינים בולטים"]} rows={[
    ["Intuo בגודל של 55 ס״מ", "KL909001", "55 × 40 × 20 / 23 ס״מ", "39 / 45 ליטר", "2.3 ק״ג", "גלגלים כפולים, מנעול TSA ובטנה נשלפת"],
    ["Upscape בגודל של 55 ס״מ", "KJ109001", "55 × 40 × 20 / 23 ס״מ", "39 / 45 ליטר", "2.3 ק״ג", "גלגלים כפולים בולמי זעזועים ובטנה נשלפת"],
    ["Intuo Easy Access בגודל של 55 ס״מ", "KL909005", "55 × 40 × 23 / 26 ס״מ", "42 / 48 ליטר", "2.7 ק״ג", "תא קדמי למחשב בגודל של 15.6 אינץ׳ ולטאבלט"],
    ["Upscape Easy Access בגודל של 55 ס״מ", "KJ114007", "55 × 40 × 23 / 26 ס״מ", "42 / 48 ליטר", "2.6 ק״ג", "תא קדמי נגיש למחשב וגלגלים בולמי זעזועים"],
    ["Intuo בגודל של 81 ס״מ", "KL909004", "81 × 54 × 33 / 36 ס״מ", "132 / 144 ליטר", "4.1 ק״ג", "ארבעה גדלים וחמישה צבעים בסדרה"],
    ["Upscape בגודל של 81 ס״מ", "KJ17176004", "81 × 54 × 34 / 37 ס״מ", "133 / 145 ליטר", "3.9 ק״ג", "מתלה גלגלים בולם זעזועים ורעש"],
  ]} />
  <h2>מה משותף למזוודות Intuo ו־Upscape?</h2>
  <p>שתי הסדרות מיוצרות מפוליפרופילן וכוללות בטנה פנימית עם רוכסן הניתנת לפירוק ולשטיפה ידנית. בדגם הבסיסי בגודל של 55 ס״מ הן מציגות מידות, נפח ומשקל זהים. בשתיהן קיימת גם גרסת Easy Access עם פתח קדמי למחשב נייד בגודל של עד 15.6 אינץ׳ ולטאבלט בגודל של עד 10.5 אינץ׳.</p>
  <h2>Intuo מול Upscape: ההבדלים לפני הקנייה</h2>
  <p>Intuo זמינה בארבע מידות ובחמישה צבעים תואמים, ולכן מתאימה להרכבת סט באותו גוון. Upscape מוסיפה גלגלים כפולים עם מתלה בולם זעזועים, ובדגם בגודל של 81 ס״מ היא קלה ב־200 גרם ומציעה ליטר נוסף בכל אחד ממצבי הנפח.</p>
  <ArticleProductCards skus={["KL909001", "KJ109001", "KL909005", "KJ114007", "KL909004", "KJ17176004"]} />
</>;

const hardSoftContent = <>
  <p>כאשר משווים בין מזוודה קשיחה למזוודה רכה בתוך קטלוג סמסונייט, שתי הסדרות המקבילות המלאות בגלריה הן Intuo, בעלת מעטפת פוליפרופילן קשיחה, ו־Urbify, בעלת מעטפת בד מפוליאסטר ממוחזר. שתיהן כוללות ארבעה גלגלים כפולים, מנעול TSA ואפשרות הרחבה בכל המידות.</p>
  <p>משווים בין שני דגמי ה־55 ס״מ? הדגמים בהשוואה: <IntuoLink href="https://www.toptik.co.il/products/samsonite-intuo-55-black-kl909001" fallback="Intuo 55 הקשיחה בשחור (KL909001)"><a href="https://www.toptik.co.il/products/samsonite-intuo-55-black-kl909001">Intuo 55 הקשיחה בשחור (KL909001)</a></IntuoLink> או <a href="https://www.toptik.co.il/products/samsonite-urbify-55-black-ko709005?variant=50148825989370">Urbify 55 הרכה בשחור (KO709005)</a>.</p>
  <p><strong>פותחים את המזוודה בחדר קטן?</strong> ל־Urbify יש תא עמוק ומכסה קדמי, ולכן לא צריך לפרוס שני חצאים על הרצפה. מחפשים טרולי בעומק 20 ס״מ? בדגם Intuo 55 הרגיל זה העומק כשההרחבה סגורה; ל־Urbify 55 עומק 23 ס״מ.</p>
  <h2>מזוודות קשיחות ורכות של סמסונייט: מידות ומשקל</h2>
  <Table label="השוואת Intuo הקשיחה מול Urbify הרכה" headings={["קטגוריית גודל", "דגם ומק״ט", "חומר", "מידות סגור / מורחב", "נפח", "משקל"]} rows={[
    ["טרולי עלייה למטוס", "Intuo 55, KL909001", "פוליפרופילן", "55 × 40 × 20 / 23 ס״מ", "39 / 45 ליטר", "2.3 ק״ג"],
    ["טרולי עלייה למטוס", "Urbify 55, KO709005", "פוליאסטר ממוחזר", "55 × 40 × 23 / 26 ס״מ", "39 / 46 ליטר", "2.3 ק״ג"],
    ["מזוודה בינונית", "Intuo 69, KL909002", "פוליפרופילן", "69 × 48 × 28 / 31 ס״מ", "79 / 87 ליטר", "3.1 ק״ג"],
    ["מזוודה בינונית", "Urbify 68, KO709006", "פוליאסטר ממוחזר", "68 × 43 × 27 / 31 ס״מ", "68 / 76 ליטר", "2.8 ק״ג"],
    ["מזוודה גדולה", "Intuo 75, KL909003", "פוליפרופילן", "75 × 52 × 31 / 34 ס״מ", "105 / 115 ליטר", "3.6 ק״ג"],
    ["מזוודה גדולה", "Urbify 78, KO709007", "פוליאסטר ממוחזר", "78 × 48 × 30 / 34 ס״מ", "107 / 115 ליטר", "3.1 ק״ג"],
    ["מזוודה גדולה מאוד", "Intuo 81, KL909004", "פוליפרופילן", "81 × 54 × 33 / 36 ס״מ", "132 / 144 ליטר", "4.1 ק״ג"],
  ]} />
  <h2>מה ההבדל בין מזוודה קשיחה למזוודת בד?</h2>
  <p><strong>אופן הפתיחה:</strong> Intuo נפתחת באמצע לשני תאים שווים. Urbify נפתחת במבנה של תא עמוק אחד ומכסה קדמי, ולכן דורשת פחות שטח רצפה בעת הפתיחה.</p>
  <p><strong>המשקל העצמי:</strong> בטרולי בגודל של 55 ס״מ שתי הסדרות שוקלות 2.3 ק״ג. בנפח מורחב של 115 ליטר, Urbify בגודל של 78 ס״מ קלה בחצי קילוגרם מ־Intuo בגודל של 75 ס״מ.</p>
  <p><strong>כיסים מול מעטפת:</strong> Urbify כוללת כיס קדמי חיצוני. Intuo שומרת על מבנה קשיח וקבוע.</p>
  <ArticleProductCards skus={["KL909001", "KO709005", "KL909002", "KO709006", "KL909004", "KO709007"]} />
</>;

const largeSuitcasesContent = <>
  <p>בבחירת מזוודה קשיחה גדולה לבטן המטוס, המשקל העצמי של המזוודה הריקה הוא נתון חשוב. בגלריה מוצגות שתי גישות של Samsonite: סדרת C-Lite העשויה מחומר Curv™, פוליפרופילן ארוג, וסדרת Intuo העשויה מפוליפרופילן קשיח עם מנגנון הרחבה.</p>
  <h2>משקל, נפח ואחריות בכל גודל</h2>
  <Table label="השוואת C-Lite מול Intuo בגדלים הגדולים" headings={["דגם וגודל", "מק״ט", "מידות", "נפח", "משקל", "אחריות"]} rows={[
    ["C-Lite בגודל של 75 ס״מ", "S209004", "75 × 51 × 31 ס״מ", "94 ליטר", "2.8 ק״ג", "10 שנים"],
    ["Intuo בגודל של 75 ס״מ", "KL909003", "75 × 52 × 31 / 34 ס״מ", "105 / 115 ליטר", "3.6 ק״ג", "5 שנים"],
    ["C-Lite בגודל של 86 ס״מ", "S281006", "86 × 58 × 36 ס״מ", "144 ליטר", "3.6 ק״ג", "10 שנים"],
    ["Intuo בגודל של 81 ס״מ", "KL909004", "81 × 54 × 33 / 36 ס״מ", "132 / 144 ליטר", "4.1 ק״ג", "5 שנים"],
  ]} />
  <h2>C-Lite או Intuo: הבדל במשקל ובנפח</h2>
  <p>בגודל של 75 ס״מ, C-Lite קלה ב־800 גרם מ־Intuo. דגם C-Lite בגודל של 86 ס״מ מציע 144 ליטר במשקל של 3.6 ק״ג, בעוד Intuo בגודל של 81 ס״מ מגיעה ל־144 ליטר לאחר פתיחת ההרחבה ושוקלת 4.1 ק״ג.</p>
  <p>C-Lite בנויה ללא רוכסן הרחבה וכוללת אחריות בינלאומית מוגבלת ל־10 שנים. Intuo מאפשרת להוסיף 10 עד 12 ליטר באמצעות רוכסן ההרחבה וכוללת בטנה נשלפת לשטיפה.</p>
  <ArticleProductCards skus={["S209004", "KL909003", "S281006", "KL909004"]} />
</>;

const laptopBackpacksContent = <>
  <p>בחירת תיק גב למחשב נייד של סמסונייט תלויה בגודל המחשב, במשקל העצמי על הגב ובשאלה אם התיק משמש רק למשרד או גם לנסיעות עבודה. בגלריה זמינות חמש סדרות עסקיות: PRO-DLX 6, Biz2Go, Guardit Classy 2.0, Guardit 3.0 ו־Mysight.</p>
  <ul>
    <li><strong>מחשב 15.6 אינץ׳ לעבודה יומיומית:</strong> <a href="https://www.toptik.co.il/products/%D7%AA%D7%99%D7%A7-%D7%92%D7%91-%D7%9C%D7%9E%D7%97%D7%A9%D7%91-15-6-%D7%90%D7%99%D7%A0%D7%A5-samsonite-guardit-3-0-%D7%91%D7%A6%D7%91%D7%A2-%D7%A9%D7%97%D7%95%D7%A8?variant=67936405291258">Guardit 3.0, מחיר וזמינות</a>.</li>
    <li><strong>מחשב 17.3 אינץ׳ ותיק מתרחב:</strong> <a href="https://www.toptik.co.il/products/km203009?variant=67620374937850">PRO-DLX 6, מחיר וזמינות</a>.</li>
  </ul>
  <p>אם המחשב בתוך שרוול, מדדו את הרוחב והעומק עם השרוול והשוו לתא. גודל המסך לבדו לא מבטיח התאמה.</p>
  <h2>מידות, נפח ומשקל לפי גודל המחשב</h2>
  <Table label="השוואת תיקי גב למחשב של Samsonite" headings={["דגם", "מק״ט", "מחשב וטאבלט", "מידות", "נפח", "משקל"]} rows={[
    ["Guardit 3.0", "KR209001 / KR201001", "14.1 ו־10.5 אינץ׳", "40 × 29 × 18 ס״מ", "17.5 ליטר", "0.7 ק״ג"],
    ["Guardit 3.0", "KR209002", "15.6 ו־10.5 אינץ׳", "44 × 30 × 20 ס״מ", "22.5 ליטר", "0.7 ק״ג"],
    ["Mysight", "KF909003 / KF901003", "14.1 ו־10.5 אינץ׳", "40 × 28 × 13.5 ס״מ", "16.5 ליטר", "0.9 ק״ג"],
    ["Guardit Classy 2.0", "KT009004", "15.6 ו־10.5 אינץ׳", "44 × 30 × 20 ס״מ", "22.5 ליטר", "0.7 ק״ג"],
    ["Biz2Go", "KI109005", "15.6 ו־10.5 אינץ׳", "44 × 33 × 20 ס״מ", "22.5 ליטר", "1.1 ק״ג"],
    ["PRO-DLX 6 מתרחב", "KM209003", "15.6 ו־10.5 אינץ׳", "43 × 30 × 15 / 21 ס״מ", "21 / 26 ליטר", "1.3 ק״ג"],
    ["PRO-DLX 6 מתרחב", "KM203009", "17.3 ו־10.5 אינץ׳", "46 × 32 × 18 / 24 ס״מ", "24.5 / 31 ליטר", "1.5 ק״ג"],
  ]} />
  <h2>איזה תיק גב למחשב של סמסונייט לבחור?</h2>
  <p><strong>לתיק קל ופשוט לעבודה:</strong> דגמי Guardit 3.0 שוקלים 700 גרם. גרסת 14.1 אינץ׳ מציעה 17.5 ליטר, וגרסת 15.6 אינץ׳ מציעה 22.5 ליטר.</p>
  <p><strong>לתיק קומפקטי עם חיבור USB:</strong> Mysight בגודל של 14.1 אינץ׳ מציע 16.5 ליטר, תא לטאבלט ומערכת Easy Pass להעברת כבלים בין התאים.</p>
  <p><strong>למשקל מינימלי עם קו עיצוב נפרד:</strong> Guardit Classy 2.0 שוקל 700 גרם ומציע נפח של 22.5 ליטר, שני תאים מרכזיים ושרוול להלבשה על ידית טרולי.</p>
  <p><strong>לנסיעות יומיות:</strong> Biz2Go מוסיף יציאת USB, פרטים מחזירי אור, רצועות גב ארגונומיות ושרוול למזוודה.</p>
  <p><strong>לנסיעות עסקים:</strong> PRO-DLX 6 כולל הרחבה, הגנת RFID ויציאת USB. רוכסן ההרחבה מוסיף שישה ס״מ לעומק.</p>
  <ArticleProductCards skus={["KR209001", "KR201001", "KR209002", "KF909003", "KF901003", "KM203009", "KI109005", "KT009004"]} />
</>;

const urbanGrooveBackpacksContent = <>
  <p>סדרת Urban Groove של אמריקן טוריסטר כוללת כמה מבנים של תיקי גב. ההשוואה כאן מתמקדת בשני הדגמים החדשים בגלריה: UG16 לשימוש יום יומי ו־UG25 Tote עם תא למחשב בגודל של עד 15.6 אינץ׳. הנתונים המספריים נלקחו מעמודי המוצר הרשמיים של המותג.</p>
  <h2>Urban Groove UG16 מול UG25 Tote</h2>
  <Table label="השוואת תיקי גב American Tourister Urban Groove" headings={["דגם", "מק״טים בגלריה", "מידות", "נפח", "משקל", "התאמה"]} rows={[
    ["UG16", "24G09048", "36 × 25 × 20 ס״מ", "17 ליטר", "0.4 ק״ג", "תיק גב יום יומי"],
    ["UG25 Tote", "24G09057 / 24G54057 / 24GA4057 / 24G77057", "42.5 × 30.5 × 21 ס״מ", "20.5 ליטר", "0.6 ק״ג", "תא למחשב עד 15.6 אינץ׳"],
  ]} />
  <h2>תיקי Urban Groove: מה ההבדל בשימוש?</h2>
  <p>UG16 קטן וקל יותר, ולכן מתאים למי שמחפש תיק יום יומי בסיסי. UG25 Tote מוסיף נפח, תא למחשב בגודל של עד 15.6 אינץ׳, כיס לבקבוק ושרוול לחיבור לידית מזוודה. המבנה העליון המתקפל מאפשר לסגור את התיק באבזם.</p>
  <h2>תיקי Urban Groove: צבעים זמינים</h2>
  <p>UG16 מופיע בשחור. UG25 Tote מופיע בשחור, ירוק, כחול אבן וכחול כהה. ההבדל בין ארבעת המק״טים הוא הצבע, בעוד המידות, הנפח והמשקל זהים לפי דפי הסדרה.</p>
  <ArticleProductCards skus={["24G09048", "24G09057", "24G54057", "24GA4057", "24G77057"]} />
</>;

const americanTouristerContent = <>
  <p>אמריקן טוריסטר (American Tourister), מותג מקבוצת Samsonite, מיוצג בגלריה בשתי סדרות של מזוודות בד רכות: Deep Dive ו־Nitestream. שתי הסדרות מגיעות בטרולי בגודל של 55 ס״מ, מזוודה בינונית בגודל של 66 ס״מ ומזוודה גדולה בגודל של 77 ס״מ.</p>
  <p><strong>מחפשים טרולי בד בגודל 55 ס״מ?</strong> ל־Deep Dive נפח של 38 ליטר, לעומת 36 ליטר ל־Nitestream. במזוודות הגדולות כדאי להשוות את הנפח והמשקל בטבלה בנפרד.</p>
  <ul>
    <li><a href="https://www.toptik.co.il/products/american-tourister-deep-dive-55-navy-blue-2694-55navy-blue?variant=50148794892538">Deep Dive 55, מחיר וזמינות</a></li>
    <li><a href="https://www.toptik.co.il/products/american-tourister-nitestream-55-olive-orange-mj7014901s?variant=50148886184186">Nitestream 55, מחיר וזמינות</a></li>
  </ul>
  <h2>Deep Dive מול Nitestream</h2>
  <Table label="השוואת American Tourister Deep Dive מול Nitestream" headings={["גודל", "סדרה ומק״ט", "נפח", "משקל", "חומר", "צבעים"]} rows={[
    ["55 ס״מ", "Deep Dive, 2694-55NAVY BLUE", "38 ליטר", "2.4 ק״ג", "פוליאסטר", "נייבי, טורקיז או שחור"],
    ["55 ס״מ", "Nitestream, MJ7014901S", "36 ליטר", "לא מצוין", "פוליאסטר ארוג", "זית וכתום"],
    ["66 ס״מ", "Deep Dive, 1062-66BLACK GRE", "69 / 74 ליטר", "3.33 ק״ג", "פוליאסטר", "שחור, נייבי או טורקיז"],
    ["66 ס״מ", "Nitestream, MJ7014902L", "59 ליטר", "3.0 ק״ג", "פוליאסטר ארוג", "זית וכתום"],
    ["77 ס״מ", "Deep Dive, 2694-77NAVY BLUE", "108 / 118 ליטר", "4.05 ק״ג", "פוליאסטר", "נייבי, שחור או טורקיז"],
    ["77 ס״מ", "Nitestream, MJ7014903", "92 ליטר", "3.5 ק״ג", "פוליאסטר ארוג", "זית וכתום"],
  ]} />
  <h2>Deep Dive מול Nitestream: ההבדלים</h2>
  <p>בדגמים בטבלה, Deep Dive מציעה יותר נפח בכל אחד משלושת הגדלים. בטרולי של 55 ס״מ ההבדל הוא 38 ליטר לעומת 36 ליטר. לטרולי Nitestream בגודל הזה לא מוצג משקל השוואתי עד לאימות המפרט לפי המק״ט.</p>
  <ArticleProductCards skus={["2694-55NAVY BLUE", "MJ7014901S", "1062-66BLACK GRE", "MJ7014902L", "2694-77NAVY BLUE", "MJ7014903"]} />
</>;

const bricsContent = <>
  <p>בית המזוודות האיטלקי בריקס (Bric&apos;s Milano), שנוסד ב־1952, מציג בגלריה שתי קולקציות נסיעה בעלות אופי חומרי שונה: Taormina בעלת מעטפת פוליקרבונט קשיחה עם אפשרות הרחבה, ו־X-Collection העשויה מבד פוליאמיד או ניילון בציפוי PVC ובשילוב פרטי עור.</p>
  <h2>Taormina מול X-Collection</h2>
  <Table label="השוואת Bric's Taormina מול X-Collection" headings={["דגם וגודל", "מק״ט", "חומר", "מידות", "נפח", "משקל"]} rows={[
    ["Taormina טרולי 55", "BAH08451.001", "פוליקרבונט", "55 × 40 × 22 / 26 ס״מ", "42 ליטר", "2.3 ק״ג"],
    ["Taormina 55 עם כיס קדמי", "BAH08450001", "פוליקרבונט", "55 × 40 × 23 / 27 ס״מ", "43 ליטר", "2.8 ק״ג"],
    ["X-Collection טרולי 55", "BXL58117101", "ניילון ופרטי עור", "55 × 36 × 23 ס״מ", "42 ליטר", "2.5 ק״ג"],
    ["Taormina 75", "BAH08453.001", "פוליקרבונט", "75 × 52 × 28 / 32 ס״מ", "לא פורסם", "3.6 ק״ג"],
    ["X-Collection 77", "BXL58145101", "פוליאמיד בציפוי PVC ופרטי עור", "77 × 48 × 26 ס״מ", "לא פורסם", "3.9 ק״ג"],
    ["Taormina 82", "BAH08454.001", "פוליקרבונט", "82 × 57 × 30 / 34 ס״מ", "128 / 135 ליטר", "4.2 ק״ג"],
  ]} />
  <h2>מזוודת בריקס קשיחה או רכה: איך לבחור?</h2>
  <p>כל דגמי Taormina מתרחבים בארבעה ס״מ. בגודל של 55 ס״מ קיימת בחירה בין טרולי קלאסי לבין גרסה עם תא קדמי נגיש למחשב נייד. X-Collection מתאימה למי שמעדיף שני כיסים חיצוניים ורוצה לשלב מזוודה עם תיק פיילוט, תיק גב או תיק יד מאותה קולקציה.</p>
  <ArticleProductCards skus={["BAH08451.001", "BAH08450001", "BXL58117.101", "BAH08453.001", "BXL58145.101", "BAH08454.001"]} />
</>;

const mandarinaTrolleysContent = <>
  <p>בקטגוריית הטרולי לעלייה למטוס של מנדרינה דאק, הקטלוג מתחלק לארבע סדרות: Logoduck+ הקשיחה, Zephyr הרכה והקלה, Eco Coated מבד בציפוי מגן, ו־Smile & Go המשלבת טרולי דו־גלגלי עם רצועות תרמיל גב.</p>
  <h2>השוואת מידות ומשקל של טרולי מנדרינה דאק</h2>
  <Table label="השוואת טרולי Mandarina Duck" headings={["סדרה", "מק״ט", "מבנה", "מידות", "משקל", "חומר"]} rows={[
    ["Logoduck+ / Metal", "P10OUV24-A89-TU / P10SZV24-05J-TU", "קשיח, מתרחב, ארבעה גלגלים כפולים", "55 × 40 × 20 ס״מ", "2.4 ק״ג", "פוליקרבונט"],
    ["Zephyr OTV01", "P10OTV01651", "רך, ארבעה גלגלים כפולים", "55 × 40 × 20 ס״מ", "2.2 ק״ג", "בד סינתטי"],
    ["Eco Coated OSV01", "P10OSV0116Q", "רך, ארבעה גלגלים", "55 × 40 × 20 ס״מ", "2.4 ק״ג", "בד ממוחזר בציפוי"],
    ["Smile & Go JNV05", "P10JNV05465", "טרולי ותרמיל גב", "מידת קבינה", "לא פורסם", "פוליאסטר"],
  ]} />
  <h2>איזה טרולי מנדרינה דאק מתאים לנסיעה?</h2>
  <p>Logoduck+ מציעה מעטפת קשיחה והרחבה. Zephyr היא הקלה ביותר מבין הדגמים המושווים וכוללת כיסים חיצוניים. Eco Coated מוסיפה בד ממוחזר בציפוי עמיד במים. Smile & Go מיועדת למעבר בין גרירה לנשיאה על הגב.</p>
  <ArticleProductCards skus={["P10OUV24-A89-TU", "P10SZV24-05J-TU", "P10OTV01651", "P10OSV0116Q", "P10JNV05465"]} />
</>;

const md20Content = <>
  <p>סדרת MD20 מזוהה עם מנדרינה דאק בזכות הלוגו התלת־ממדי וחלוקת הכיסים. בגלריה מופיעה הקולקציה בשלוש מהדורות חומר השומרות על גזרות מבוקשות של תיקי צד ותיקי גב: MD20 הקלאסית, MD20 Leather ו־MD20 Lux 2.0.</p>
  <h2>MD20 בד, עור וגימור מבריק: מה ההבדל?</h2>
  <Table label="השוואת מהדורות MD20" headings={["תת־סדרה", "חומר וגימור", "דגמי תיקי גב", "תיקי צד", "גוונים"]} rows={[
    ["MD20", "בד Mitrix סינתטי קל", "QMT39, QMT71, QMTZ4", "QMTX5, QMT58, QMTV8", "שחור, פלדה, טאופ, ענבר, בורדו ועוד"],
    ["MD20 Leather", "עור במרקם טבעי", "TKTZ4", "TKTV8, TKT34", "שחור וטאופ חם"],
    ["MD20 Lux 2.0", "בד בגימור מבריק ומתכתי", "UYT39, UYTT1, UYTZ4", "UYTX5, UYTV1, UYTV8", "כסוף וחום עמוק"],
  ]} />
  <h2>איך בוחרים תיק MD20 באותה גזרה?</h2>
  <p>הסיומת של דגם המשפחה מסמנת גזרה מקבילה. כך, גזרת תיק הגב 39 קיימת ב־MD20 וב־Lux 2.0, וגזרת Z4 קיימת בשלוש המהדורות. גם גזרת תיק הצד V8 קיימת בבד, בעור וב־Lux 2.0.</p>
  <p>בסדרת MD20 הקלאסית אפשר להשלים את התיק בנרתיק ארגון, תיק רחצה או פאוץ׳ בגוונים תואמים.</p>
  <ArticleProductCards skus={["P10QMT3901V", "P10QMTX501V", "P10QMT5809K", "P10TKTV8001", "P10TKTZ4001", "P10UYT39466", "P10UYTX5466"]} />
</>;

const mandarinaBagsContent = <>
  <p>מעבר לסדרת MD20, קטלוג התיקים של מנדרינה דאק כולל שלוש סדרות מרכזיות: Mellow Leather, קולקציית עור רך, Revival 2.0, קולקציית בד קלה וגמישה לעיר ולנסיעה, ו־Daisy, סדרת תיקי צד בקו נקי.</p>
  <h2>השוואת תיקי מנדרינה דאק מעור ומבד</h2>
  <Table label="השוואת Mellow Leather, Revival 2.0 ו-Daisy" headings={["סדרה", "חומר", "סוגי פריטים", "דגמים", "מאפיין עיקרי"]} rows={[
    ["Mellow Leather", "עור רך במרקם מגורען", "תיקי צד, כתף, גב, פאוצ׳ים וארנקים", "FZT46, FZT12, FZT82, FZP61", "מבחר רחב של גזרות וגוונים"],
    ["Revival 2.0", "בד קל וגמיש", "תיקי צד, יד, גב, נרתיקים ותיקי נסיעות", "OXT01, OXT03, OXT08, OXB01", "משקל נמוך ופריטים תואמים לנסיעה"],
    ["Daisy", "בד סינתטי", "תיקי צד וקרוסבודי", "UKT01, UKT03, UKT04, UKT07", "קו מינימליסטי בשחור ובטאופ"],
  ]} />
  <h2>איך לבחור בין Mellow Leather, Revival ו־Daisy?</h2>
  <p>Mellow Leather מציעה תיקי עבודה, כתף וגב לצד ארנקים ופאוצ׳ים תואמים. Revival 2.0 זמינה בחמישה צבעים ומאפשרת לשלב תיק יומיומי עם נרתיקים ותיק סוף שבוע. Daisy מיועדת למי שמחפש תיק צד בקו נקי ומינימליסטי.</p>
  <ArticleProductCards skus={["P10FZT46A28", "P10FZT12A28", "P10FZT82001", "P10FZP61A28", "P10OXT01001", "P10OXT03001", "P10OXT08001", "P10UKT01001"]} />
</>;

const travelBagsContent = <>
  <p>לא כל נסיעה קצרה או טיסת עבודה מחייבת טרולי קשיח. לעיתים עדיף תיק שנכנס מתחת למושב, תיק פיילוט עסקי על גלגלים שמפריד בין המחשב לבגדים, או תיק סוף שבוע גמיש שמתלבש על ידית המזוודה.</p>
  <h2>השוואת תיקי נסיעות ותיקים על גלגלים</h2>
  <Table label="השוואת תיקי נסיעות ועבודה" headings={["דגם", "מותג וסדרה", "מק״ט", "נשיאה", "חומר", "שימוש"]} rows={[
    ["תיק נסיעות בשלוש דרכי נשיאה", "Samsonite Urbify", "סדרת Urbify", "יד, כתף או גב, ושרוול לטרולי", "פוליאסטר ממוחזר", "תיק אישי מתחת למושב, בכפוף לתנאי החברה"],
    ["תיק פיילוט על גלגלים", "Bric's X-Collection", "BXL38124101", "גלגלים, ידית טלסקופית וידיות עליונות", "פוליאמיד בציפוי PVC ופרטי עור", "נסיעת עבודה קצרה"],
    ["תיק גב על גלגלים OSV06", "Mandarina Duck Eco Coated", "P10OSV06651", "גרירה או נשיאה על הגב", "בד ממוחזר בציפוי", "מעבר בין שדה התעופה להליכה עירונית"],
    ["תיק מנשא OST02", "Mandarina Duck Eco Coated", "P10OST02651", "ידית, רצועת כתף ושרוול לטרולי", "בד ממוחזר בציפוי", "תיק קבינה משלים"],
    ["תיק סוף שבוע OXB01", "Mandarina Duck Revival 2.0", "משפחת P10OXB01", "יד, כתף ושרוול לידית מזוודה", "בד קל וגמיש", "חופשת סוף שבוע או תא נוסעים"],
  ]} />
  <h2>איך לבחור תיק נסיעות על גלגלים?</h2>
  <p>Urbify מתאים למי שמעדיף שלוש דרכי נשיאה. תיק הפיילוט BXL38124 מפריד בין תא מחשב ומסמכים לבין תא בגדים. OSV06 עובר מגרירה לנשיאה על הגב. OST02 ו־OXB01 הם פתרונות גמישים שמתחברים לידית המזוודה.</p>
  <ArticleProductCards skus={["BXL38124101", "P10OSV06651", "P10OST02651", "P10OXB01001", "P10OXB0129O", "P10OXB01645", "P10OXB01A96", "P10OXB01B11"]} />
</>;

export const comparisonArticles: readonly GalleryArticle[] = [
  {
    ...common,
    slug: "samsonite-intuo-vs-upscape-hard-suitcases",
    updatedAt: "2026-12-18",
    category: "השוואת דגמים",
    title: "Samsonite Intuo או Upscape: השוואת מזוודות",
    description: "Intuo או Upscape? השוו גלגלים, נפח ומידות סגור ובהרחבה בדגמי ה־55 וה־81 ס״מ. ראו מה שונה ב־Easy Access ובדקו מחיר וזמינות לדגם המדויק.",
    standfirst: "אותה מידה כשהטרולי סגור, אבל הבדל בגלגלים ובעומק של דגמי Easy Access. הנה ההשוואה של 55 ו־81 ס״מ.",
    readingMinutes: 4,
    hero: { src: `${STORE}/cdn/shop/files/01-868538ee7e64.jpg?v=1788460841&width=1200`, alt: "מזוודת טרולי קשיחה סמסונייט Upscape בגודל של 55 ס״מ בצבע שחור", width: 1200, height: 1200, caption: "Samsonite Upscape בגודל של 55 ס״מ" },
    sourceUrls: ["https://www.samsonite.ro/cataloage/EXPERIENCE_1H2026.pdf", `${STORE}/collections/samsonite-intuo`, `${STORE}/collections/samsonite-upscape`],
    storeCategoryLinks: [link("מזוודות-סמסונייט", "מזוודות סמסונייט"), link("samsonite", "סמסונייט ישראל"), link("samsonite-intuo", "סדרת Samsonite Intuo"), link("samsonite-upscape", "סדרת Samsonite Upscape")],
    content: intuoUpscapeContent,
  },
  {
    ...common,
    slug: "samsonite-hard-vs-soft-intuo-vs-urbify",
    updatedAt: "2026-12-18",
    category: "השוואת דגמים",
    title: "מזוודת סמסונייט קשיחה או רכה: Intuo מול Urbify",
    description: "מתלבטים בין מזוודה קשיחה למזוודת בד של סמסונייט? השוואת Samsonite Intuo מפוליפרופילן מול Urbify מפוליאסטר ממוחזר לפי מידות, נפח ומשקל בכל הגדלים.",
    standfirst: "השוואה בין מעטפת קשיחה למעטפת בד, לפי מידות, נפח, משקל ואופן הפתיחה בכל גודל.",
    readingMinutes: 4,
    hero: { src: `${STORE}/cdn/shop/files/01-432f62498d3c.jpg?v=1787391235&width=1200`, alt: "השוואת מזוודות סמסונייט קשיחות מסדרת Intuo ומזוודות רכות מסדרת Urbify", width: 1200, height: 1200, caption: "Samsonite Intuo הקשיחה מול Urbify הרכה" },
    sourceUrls: ["https://www.samsonite.ro/cataloage/EXPERIENCE_1H2026.pdf", `${STORE}/collections/samsonite-intuo`, `${STORE}/collections/samsonite-urbify`],
    storeCategoryLinks: [link("מזוודות-סמסונייט", "מזוודות סמסונייט"), link("samsonite", "סמסונייט ישראל"), link("samsonite-intuo", "סדרת Samsonite Intuo"), link("samsonite-urbify", "סדרת Samsonite Urbify")],
    content: hardSoftContent,
  },
  {
    ...common,
    slug: "samsonite-c-lite-curv-vs-intuo-large-suitcases",
    updatedAt: "2026-11-05",
    category: "השוואת מידות וארגון",
    title: "סמסונייט C-Lite מול Intuo: מזוודות גדולות וקלות",
    description: "השוואת משקל ונפח בין שתי מזוודות בגודל 75 ס״מ, וגם בין C-Lite בגודל 86 ס״מ לבין Intuo בגודל 81 ס״מ. מה מוסיפה ההרחבה של Intuo?",
    standfirst: "C-Lite הקלה מול Intuo המתרחבת, עם נתוני משקל, נפח, חומר ואחריות בגדלים הגדולים.",
    readingMinutes: 3,
    hero: { src: `${STORE}/cdn/shop/files/01-ed7a6e3065b6.jpg?v=1787390986&width=1200`, alt: "מזוודה קשיחה גדולה Samsonite C-Lite מחומר Curv לצד Samsonite Intuo", width: 1200, height: 1200, caption: "Samsonite C-Lite לצד Samsonite Intuo" },
    sourceUrls: ["https://www.samsonite.ro/cataloage/EXPERIENCE_1H2026.pdf", `${STORE}/collections/samsonite-c-lite`, `${STORE}/collections/samsonite-intuo`],
    storeCategoryLinks: [link("מזוודות-סמסונייט", "מזוודות סמסונייט"), link("samsonite", "סמסונייט ישראל"), link("samsonite-c-lite", "סדרת Samsonite C-Lite"), link("samsonite-intuo", "סדרת Samsonite Intuo")],
    content: largeSuitcasesContent,
  },
  {
    ...common,
    slug: "samsonite-laptop-backpacks-pro-dlx-6-vs-biz2go-vs-guardit",
    updatedAt: "2026-12-18",
    category: "תיקים ליום יום ולעבודה",
    title: "תיק גב סמסונייט למחשב: 14.1, 15.6 או 17.3 אינץ׳",
    description: "איזה תיק סמסונייט מתאים למחשב 14.1, 15.6 או 17.3 אינץ׳? השוו את Guardit, Mysight, Biz2Go ו־PRO-DLX 6 לפי גודל מחשב, נפח ושימוש.",
    standfirst: "חמש סדרות עסקיות של Samsonite בהשוואת גודל מחשב, מידות, נפח, משקל ואבזור.",
    readingMinutes: 5,
    hero: { src: `${STORE}/cdn/shop/files/KM203009-front.jpg?v=1790926266&width=1200`, alt: "תיקי גב למחשב נייד של סמסונייט מסדרות PRO-DLX 6, Biz2Go, Guardit ו־Mysight", width: 1200, height: 1200, caption: "תיקי גב למחשב של Samsonite" },
    sourceUrls: [
      "https://www.samsonite.az/en/products/guardit-30-laptbackpack-m-156-100641",
      "https://www.samsonite.az/en/products/mysight-lpt-backpack-141",
      `${STORE}/collections/samsonite-pro-dlx-6`,
      `${STORE}/collections/samsonite-biz2go`,
      `${STORE}/collections/samsonite-guardit-classy-2-0`,
    ],
    storeCategoryLinks: [link("תיקי-סמסונייט", "תיקי סמסונייט"), link("samsonite", "סמסונייט ישראל"), link("samsonite-guardit-3-0", "סדרת Samsonite Guardit 3.0"), link("samsonite-mysight", "סדרת Samsonite Mysight")],
    content: laptopBackpacksContent,
  },
  {
    ...common,
    slug: "american-tourister-urban-groove-ug16-vs-ug25-backpacks",
    category: "תיקים ליום יום ולעבודה",
    title: "American Tourister Urban Groove: UG16 מול UG25",
    description: "מה ההבדל בין תיקי הגב Urban Groove של אמריקן טוריסטר? השוואת מידות, משקל ונפח של UG16 ושל UG25 Tote, כולל תא המחשב בדגם הגדול יותר.",
    standfirst: "UG16 הקל לשימוש יום יומי מול UG25 Tote עם תא למחשב בגודל של עד 15.6 אינץ׳, בארבעה צבעים.",
    readingMinutes: 3,
    hero: { src: `${STORE}/cdn/shop/files/24G09057.webp?v=1792839461&width=1200`, alt: "תיק גב למחשב American Tourister Urban Groove UG25 Tote בצבע שחור", width: 1200, height: 1200, caption: "American Tourister Urban Groove UG25 Tote" },
    sourceUrls: [
      "https://www.samsonite.az/en/products/urban-groove-ug16-backpack-city",
      "https://samsonite.ua/urban-groove-ryukzak-dlya-noutbuka-156-24g09057",
    ],
    storeCategoryLinks: [link("american-tourister", "אמריקן טוריסטר American Tourister"), link("american-tourister-urban-groove", "סדרת American Tourister Urban Groove"), link("תיקי-גב-למחשב", "תיקי גב למחשב"), link("backpacks", "תיקי גב")],
    content: urbanGrooveBackpacksContent,
  },
  {
    ...common,
    slug: "american-tourister-deep-dive-vs-nitestream-soft-luggage",
    updatedAt: "2026-12-18",
    category: "השוואת דגמים",
    title: "מזוודות בד American Tourister: Deep Dive מול Nitestream",
    description: "טרולי 55 ס״מ או מזוודת בד גדולה? השוו את Deep Dive ו־Nitestream בגדלים 55, 66 ו־77 ס״מ, ובדקו מחיר וזמינות לדגמי הטרולי בחנות.",
    standfirst: "שתי סדרות רכות בשלושה גדלים. השוואה של נפח, משקל כשנתון זמין, וחומר לפי הדגם.",
    readingMinutes: 3,
    hero: { src: `${STORE}/cdn/shop/files/01-3bcc1eeda99e.jpg?v=1787390815&width=1200`, alt: "מזוודות רכות אמריקן טוריסטר American Tourister מסדרות Deep Dive ו־Nitestream", width: 1200, height: 1200, caption: "American Tourister Deep Dive ו־Nitestream" },
    sourceUrls: [`${STORE}/collections/american-tourister-deep-dive`, `${STORE}/collections/american-tourister-nitestream`],
    storeCategoryLinks: [link("american-tourister", "אמריקן טוריסטר American Tourister"), link("american-tourister-deep-dive", "סדרת American Tourister Deep Dive"), link("american-tourister-nitestream", "סדרת American Tourister Nitestream"), link("מזוודות-רכות", "מזוודות רכות")],
    content: americanTouristerContent,
  },
  {
    ...common,
    slug: "brics-taormina-vs-x-collection-hard-and-soft-luggage",
    category: "השוואת דגמים",
    title: "מזוודות בריקס קשיחות או רכות: Taormina מול X-Collection",
    description: "השוו את המשקל, המידות והכיסים של מזוודות בריקס בשתי הסדרות. מה מקבלים בטרולי בגודל 55 ס״מ ומה משתנה בדגמים הגדולים?",
    standfirst: "Taormina הקשיחה מול X-Collection הרכה, מהטרולי בגודל של 55 ס״מ ועד מזוודה גדולה בגודל של 82 ס״מ.",
    readingMinutes: 4,
    hero: { src: `${STORE}/cdn/shop/files/bah08454078-front.jpg?v=1791050091&width=1200`, alt: "מזוודות בריקס Bric's Taormina בירוק זית לצד קולקציית X-Collection", width: 1200, height: 1200, caption: "Bric's Taormina ו־X-Collection" },
    sourceUrls: [`${STORE}/collections/brics-taormina`, `${STORE}/collections/brics-x-collection`],
    storeCategoryLinks: [link("brics", "כל מוצרי בריקס Bric's"), link("brics-taormina", "סדרת Bric's Taormina"), link("brics-x-collection", "סדרת Bric's X-Collection"), link("מזוודות-קשיחות", "מזוודות קשיחות")],
    content: bricsContent,
  },
  {
    ...common,
    slug: "mandarina-duck-trolleys-logoduck-vs-zephyr-vs-eco-coated",
    category: "השוואת דגמים",
    title: "טרולי מנדרינה דאק: Logoduck+, Zephyr ו-Eco Coated",
    description: "במה נבדלים ארבעה דגמי טרולי של מנדרינה דאק? השוו בין מעטפת קשיחה, בד רך וטרולי שאפשר לשאת גם על הגב.",
    standfirst: "ארבע סדרות טרולי של Mandarina Duck, עם השוואת חומר, משקל ואופן נשיאה.",
    readingMinutes: 4,
    hero: { src: `${STORE}/cdn/shop/files/P10OTV01651-01.jpg?v=1790853604&width=1200`, alt: "טרולי מנדרינה דאק Mandarina Duck לעלייה למטוס בגודל של 55 ס״מ", width: 1200, height: 1200, caption: "טרולי Mandarina Duck לעלייה למטוס" },
    sourceUrls: [`${STORE}/collections/mandarina-duck-logoduck`, `${STORE}/collections/mandarina-duck-zephyr`, `${STORE}/collections/mandarina-duck-eco-coated`],
    storeCategoryLinks: [link("mandarina-duck", "כל מוצרי מנדרינה דאק Mandarina Duck"), link("טרולי-carry-on", "טרולי לעלייה למטוס"), link("mandarina-duck-zephyr", "סדרת Mandarina Duck Zephyr"), link("mandarina-duck-logoduck", "סדרת Mandarina Duck Logoduck+")],
    content: mandarinaTrolleysContent,
  },
  {
    ...common,
    slug: "mandarina-duck-md20-vs-md20-leather-vs-md20-lux-bags",
    category: "תיקים ליום יום ולעבודה",
    title: "מנדרינה דאק MD20: בד, עור או Lux?",
    description: "מה ההבדל בין MD20, גרסת העור MD20 Leather וגרסת הבד המבריקה MD20 Lux 2.0? כך מוצאים את אותה גזרה של תיק גב או תיק צד בגימורים שונים.",
    standfirst: "אותן גזרות מבוקשות בשלוש מהדורות חומר וגימור שונות של משפחת MD20.",
    readingMinutes: 4,
    hero: { src: "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/P10QMT3901V-01.jpg?v=1790851433", alt: "תיקי גב ותיקי צד מנדרינה דאק Mandarina Duck מסדרת MD20", width: 1200, height: 1200, caption: "משפחת תיקי Mandarina Duck MD20" },
    sourceUrls: [`${STORE}/collections/mandarina-duck-md20`, `${STORE}/collections/mandarina-duck-md20-leather`, `${STORE}/collections/mandarina-duck-md20-lux-2-0`],
    storeCategoryLinks: [link("mandarina-duck-md20", "סדרת Mandarina Duck MD20"), link("mandarina-duck-md20-leather", "סדרת Mandarina Duck MD20 Leather"), link("mandarina-duck-md20-lux-2-0", "סדרת Mandarina Duck MD20 Lux 2.0"), link("fashion-bags", "תיקי צד ותיקי כתף")],
    content: md20Content,
  },
  {
    ...common,
    slug: "mandarina-duck-mellow-leather-vs-revival-vs-daisy-bags",
    category: "תיקים ליום יום ולעבודה",
    title: "תיק מנדרינה דאק מעור או בד: השוואת סדרות",
    description: "השוו את תיקי העור של Mellow Leather לתיקי הבד של Revival 2.0 ולתיקי הצד של Daisy לפי צורת הנשיאה והשימוש היומיומי.",
    standfirst: "שלוש משפחות תיקים של Mandarina Duck, מעור רך ועד בד קל וגמיש ליום יום ולנסיעות.",
    readingMinutes: 4,
    hero: { src: `${STORE}/cdn/shop/files/P10FZP61B09-01.jpg?v=1790852586&width=1200`, alt: "קולקציית Mandarina Duck Mellow Leather לצד סדרות Revival 2.0 ו־Daisy", width: 1200, height: 1200, caption: "Mellow Leather, Revival 2.0 ו־Daisy" },
    sourceUrls: [`${STORE}/collections/mandarina-duck-mellow-leather`, `${STORE}/collections/mandarina-duck-revival-2-0`, `${STORE}/collections/mandarina-duck-daisy`],
    storeCategoryLinks: [link("mandarina-duck-mellow-leather", "סדרת Mandarina Duck Mellow Leather"), link("mandarina-duck-revival-2-0", "סדרת Mandarina Duck Revival 2.0"), link("mandarina-duck-daisy", "סדרת Mandarina Duck Daisy"), link("wallets", "ארנקי עור")],
    content: mandarinaBagsContent,
  },
  {
    ...common,
    slug: "underseat-and-wheeled-business-bags-urbify-vs-brics-vs-eco-coated",
    category: "תיקים ליום יום ולעבודה",
    title: "תיק נסיעות עם גלגלים: פיילוט, תיק גב או טרולי?",
    description: "תיק נסיעות של סמסונייט, תיק פיילוט של בריקס או אחד משלושת התיקים של מנדרינה דאק? השוו דרכי נשיאה ואפשרויות חיבור לטרולי.",
    standfirst: "פתרונות לנסיעה קצרה ולעבודה, מתיק אישי מתחת למושב ועד תיק פיילוט ותיק גב על גלגלים.",
    readingMinutes: 4,
    hero: { src: `${STORE}/cdn/shop/files/P10OXB01001-01.jpg?width=1200`, alt: "תיקי נסיעות, תיקי פיילוט ותיקי גב על גלגלים של סמסונייט, בריקס ומנדרינה דאק", width: 1200, height: 1200, caption: "תיקי נסיעות ועבודה של Samsonite, Bric's ו־Mandarina Duck" },
    sourceUrls: [`${STORE}/collections/תיקי-נסיעות`, `${STORE}/collections/brics-x-collection`, `${STORE}/collections/mandarina-duck-eco-coated`, `${STORE}/collections/mandarina-duck-revival-2-0`],
    storeCategoryLinks: [link("תיקי-נסיעות", "תיקי נסיעות"), link("samsonite-urbify", "סדרת Samsonite Urbify"), link("brics-x-collection", "סדרת Bric's X-Collection"), link("mandarina-duck-eco-coated", "סדרת Mandarina Duck Eco Coated")],
    content: travelBagsContent,
  },
];
