import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { KnirpsFit } from "@/lib/editorial/KnirpsFit";
import products from "@/lib/editorial/knirps-products.json";
import stories from "@/lib/editorial/knirps-stories.json";
import { isKnirpsT200Published, isSalsaPublished } from "@/lib/editorial/knirps-availability";
import styles from "@/components/editorial/Journal.module.css";
import local from "./page.module.css";

const copy = {
  title: "מטרייה מתקפלת לתיק קטן או לרוח? השוואת Knirps | טופ תיק",
  description: "השוו בין מטרייה מתקפלת קלה ושטוחה לתיק קטן לבין דגם אוטומטי עם חופה רחבה יותר: Knirps US.050 מול דגמים אוטומטיים, עם מידות, מבחני רוח וקישורים לדגמים בחנות.",
};

export const metadata: Metadata = {
  ...copy,
  openGraph: { ...copy, type: "website", locale: "he_IL", siteName: "TopTik", url: "/knirps" },
  twitter: { ...copy, card: "summary" },
  alternates: { canonical: "/knirps" },
  robots: { index: true, follow: true },
};

export const dynamic = "force-dynamic";

export default async function KnirpsPage() {
  const [t200Published, salsaPublished] = await Promise.all([isKnirpsT200Published(), isSalsaPublished()]);
  const displayProducts = products.filter(product =>
    (product.sku !== "9532011000" || t200Published) &&
    (product.sku !== "72011502" || salsaPublished)
  );
  return <main className={styles.archive} dir="rtl"><div className={styles.archiveInner}>
    <nav className={styles.topline} aria-label="ניווט ראשי">
      <Link href="/carousel">גלריית TopTik</Link>
      <Link href="/journal">המגזין</Link>
      <a href="https://www.toptik.co.il/">לחנות TopTik</a>
    </nav>
    <header className={styles.archiveHero}>
      <p className={styles.eyebrow}>KNIRPS</p>
      <h1>מטרייה מתקפלת לתיק קטן או ליום עם רוחות?</h1>
      <p>אם חשוב לכם שהמטרייה תישאר בתיק בלי לתפוס הרבה מקום, התחילו מ־US.050. אם יש לכם מקום לעוד 7 ס״מ בתיק ואתם מעדיפים חופה רחבה יותר ופתיחה בלחיצה, השוו אותה ל־{t200Published ? "T.200" : "A.200"}.</p>
    </header>
    <section aria-labelledby="knirps-quick-compare">
      <h2 id="knirps-quick-compare" className={local.heading}>US.050 מול {t200Published ? "T.200" : "A.200"}: מה מקבלים בכל דגם?</h2>
      <div className={styles.archiveGrid}>
        <article className={styles.archiveCard}>
          <h3>Knirps US.050: דגם ידני לתיק קטן</h3>
          <p>21 ס״מ כשהיא סגורה, 115 גרם וקוטר חופה של 90 ס״מ. נפתחת ידנית.</p>
          <a href="https://www.toptik.co.il/products/knirps-00501001" className={styles.cardLink}>למחיר ולמלאי של US.050 השחורה</a>
        </article>
        <article className={styles.archiveCard}>
          <h3>Knirps {t200Published ? "T.200" : "A.200"}: חופה רחבה יותר ופתיחה בלחיצה</h3>
          <p>28 ס״מ כשהיא סגורה וקוטר חופה של {t200Published ? "97" : "98"} ס״מ. החופה נפתחת ונסגרת בלחיצה.</p>
          <a href={t200Published ? "https://www.toptik.co.il/products/knirps-9532011000" : "https://www.toptik.co.il/products/knirps-72011000"} className={styles.cardLink}>למחיר ולמלאי של {t200Published ? "T.200" : "A.200"} השחורה</a>
        </article>
      </div>
      <p>לפי Knirps, <a href="https://knirps.com/ultra-light-umbrellas/">US.050 נבדקה עד 100 קמ״ש</a>{t200Published && <> ו־<a href="https://knirps.com/953201-t-200-medium-duomatic-new.html">T.200 עד 150 קמ״ש</a></>} במנהרת רוח. אלו בדיקות מעבדה, לא הבטחה לעמידות במשבי רוח ברחוב.</p>
    </section>
    <KnirpsFit gallery />
    <Link href="/videos/knirps-umbrella-in-the-city" className={styles.cardLink}>לצפייה בעמוד הסרטון</Link>
    <section aria-labelledby="knirps-guides">
      <h2 id="knirps-guides" className={local.heading}>לפני שבוחרים מטרייה</h2>
      <div className={styles.archiveGrid}>{stories.map(story => <article className={styles.archiveCard} key={story.slug}>
        <h2><Link href={`/journal/${story.slug}`}>{story.title}</Link></h2>
        <p>{story.description}</p>
        <Link className={styles.cardLink} href={`/journal/${story.slug}`}>למדריך המלא</Link>
      </article>)}</div>
    </section>
    <section aria-labelledby="knirps-products"><h2 id="knirps-products" className={local.heading}>דגמים וצבעים בחנות טופ תיק</h2>
      <div className={styles.archiveGrid}>{displayProducts.map(product => <article className={styles.archiveCard} key={product.sku}>
        <div className={local.images}>{product.images.map(image => <a href={product.purchaseUrl} key={image.src}><Image src={image.src} alt={image.alt} width={750} height={750} sizes="(max-width: 767px) 40vw, 230px" className={local.productImage} /></a>)}</div>
        <h2><a href={product.purchaseUrl}>{product.title}</a></h2>
        <p>למפרט, למחיר העדכני ולרכישה בחנות:</p>
        <a href={product.purchaseUrl} className={styles.cardLink}>לבחירת המטרייה</a>
      </article>)}</div>
    </section>
  </div></main>;
}
