import { ReaderGuideIndex } from "@/lib/editorial/reader-guides";
import type { Metadata } from "next";
import { journalShareImage } from "@/lib/editorial/journal-share";
import Link from "next/link";
import { ProductPresentationImage } from "@/components/editorial/ProductPresentationImage";
import styles from "@/components/editorial/Journal.module.css";
import { publishableGalleryArticles } from "@/lib/editorial/gallery-articles";
import { absoluteUrl, SITE_NAME } from "@/lib/seo/site";
import { jsonLdString } from "@/lib/seo/structured-data";
import { shopTrustLinks } from "@/lib/seo/home-guide";
import { resolveArticleHero } from '@/lib/editorial/product-reference';
import { STORE_BRANDS, STORE_MAIN_CATEGORIES } from '@/lib/editorial/store-categories';
import { STORE_ORIGIN } from '@/lib/seo/site';
import { comparisonArticles } from '@/lib/editorial/comparison-articles';
import { bricsBuyingArticles } from "@/lib/editorial/brics-buying-articles";
export const dynamic = 'force-dynamic';

const JOURNAL_TITLE = "איך בוחרים מזוודה, טרולי או תיק לנסיעה?";
const JOURNAL_DESCRIPTION = "איזה טרולי מתאים לטיסה, כמה שוקלת מזוודה ריקה ואיזה תיק גב מתאים למחשב שלכם? השוו מידות, משקל ונפח בדגמים של סמסונייט, בריקס ומנדרינה דאק.";

const JOURNAL_CATEGORY_PRIORITY = new Map([
  ["השוואת דגמים", 0],
  ["השוואת מידות וארגון", 1],
  ["השוואת גרסאות", 2],
  ["מידות לפי סדרה", 3],
  ["מידות לפי דגם", 4],
  ["היכרות עם הדגם", 5],
  ["תיקים ליום יום ולעבודה", 6],
]);

const orderedJournalArticles = publishableGalleryArticles
  .map((article, index) => ({ article, index }))
  .sort((a, b) =>
    (JOURNAL_CATEGORY_PRIORITY.get(a.article.category) ?? Number.MAX_SAFE_INTEGER)
      - (JOURNAL_CATEGORY_PRIORITY.get(b.article.category) ?? Number.MAX_SAFE_INTEGER)
    || a.index - b.index)
  .map(({ article }) => article);

export const metadata: Metadata = {
  title: JOURNAL_TITLE,
  description: JOURNAL_DESCRIPTION,
  alternates: { canonical: "/journal" },
  openGraph: {
    type: "website",
    locale: "he_IL",
    siteName: SITE_NAME,
    title: JOURNAL_TITLE,
    description: JOURNAL_DESCRIPTION,
    url: absoluteUrl("/journal"),
    images: [journalShareImage],
  },
  twitter: { card: "summary_large_image", title: JOURNAL_TITLE, description: JOURNAL_DESCRIPTION, images: [journalShareImage.url] },
};

function archiveStructuredData() {
  const url = absoluteUrl("/journal");
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#page`,
    url,
    name: JOURNAL_TITLE,
    description: JOURNAL_DESCRIPTION,
    inLanguage: "he",
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: absoluteUrl("/") },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: orderedJournalArticles.map((article, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: absoluteUrl(`/journal/${article.slug}`),
        name: article.title,
      })),
    },
  };
}

export default async function JournalArchivePage() {
  const articles = await Promise.all(orderedJournalArticles.map(async article => ({ ...article, hero: await resolveArticleHero(article.hero) })));
  return (
    <main className={styles.archive} dir="rtl">
      <div className={styles.archiveInner}>
        <nav className={styles.topline} aria-label="ניווט ראשי">
          <Link href="/carousel">גלריית TopTik</Link>
          <span>מגזין</span>
        </nav>
        <header className={styles.archiveHero}>
          <p className={styles.eyebrow}>מגזין טופ תיק</p>
          <h1>{JOURNAL_TITLE}</h1>
          <p>{JOURNAL_DESCRIPTION}</p>
        </header>
        <nav className={styles.storeGuides} aria-labelledby="needs-heading" dir="rtl" style={{ textAlign: "right" }}>
          <h2 id="needs-heading">מה תרצו לקחת איתכם?</h2>
          <ul>
            <li><Link href="/journal/suitcase-types-compared">ההבדלים בין סוגי המזוודות</Link></li>
            <li><Link href="/journal/luxury-suitcases-compared">מזוודות יוקרה: Porsche Design, Bric’s או RIMOWA</Link></li>
            <li><Link href="/journal/how-to-spot-a-good-suitcase">8 בדיקות לזיהוי מזוודה טובה</Link></li>
            <li><Link href="/journal/lightweight-suitcases-brand-comparison">מזוודות קלות לפי משקל ונפח</Link></li>
            <li><Link href="/journal/samsonite-intuo-vs-upscape-hard-suitcases">מזוודה קשיחה של סמסונייט לפי משקל ונפח</Link></li>
            <li><Link href="/journal/american-tourister-deep-dive-vs-nitestream-soft-luggage">מזוודת בד קלה או יותר מקום לאריזה?</Link></li>
            <li><Link href="/journal/choosing-suitcase-for-home-space">בחירת מזוודה לפי המקום בארון</Link></li>
            <li><Link href="/journal/airport-morning-your-own-pace">סידור תיק יד לשדה התעופה</Link></li>
            <li><Link href="/journal/couple-travel-different-rhythms">תיק יום משותף או שני תיקים בטיול זוגי</Link></li>
            <li><Link href="/journal/wallet-for-your-daily-routine">בחירת ארנק שמתאים לכיס התיק</Link></li>
            <li><Link href="/journal/travel-notebook-small-memories">איך לארוז מחברת מסע בתיק יום</Link></li>
          </ul>
        </nav>
        <ReaderGuideIndex section="journal" />
        <nav className={styles.storeGuides} aria-labelledby="journal-store-heading" data-journal-store-links="">
          <h2 id="journal-store-heading">לקנייה בחנות TopTik</h2>
          <p>בדפי המוצר בחנות תוכלו לראות מחיר, מלאי ואפשרויות משלוח ואיסוף.</p>
          <ul>
            {STORE_MAIN_CATEGORIES.map((link) => <li key={link.href}><a href={link.href}>{link.title}</a></li>)}
          </ul>
          <ul>
            {STORE_BRANDS.map((link) => <li key={link.href}><a href={link.href}>{link.title}</a></li>)}
            <li><a href={`${STORE_ORIGIN}/`}>לדף הבית של החנות</a></li>
          </ul>
        </nav>
        <nav className={styles.storeGuides} aria-labelledby="journal-comparisons-heading" data-journal-comparison-links="">
          <h2 id="journal-comparisons-heading">מה ההבדל בין הדגמים?</h2>
          <p>השוו בין הגדלים, החומרים והחלוקה לתאים לפני הקנייה.</p>
          <ul>
            {comparisonArticles.map((article) => (
              <li key={article.slug}><Link href={`/journal/${article.slug}`}>{article.title}</Link></li>
            ))}
          </ul>
        </nav>
        <nav className={styles.storeGuides} aria-labelledby="brics-guides" dir="rtl" style={{ textAlign: "right" }}>
          <h2 id="brics-guides">מדריכי בריקס לפי דגם</h2>
          <p>בחרו תיק או מזוודה כדי לראות את החלוקה לתאים, המידות והצבעים.</p>
          <ul>{bricsBuyingArticles.filter(item => articles.some(a => a.slug === item.slug)).map(item =>
            <li key={item.slug}><Link href={`/journal/${item.slug}`}>{item.title}</Link></li>
          )}</ul>
        </nav>
        <section className={styles.archiveGrid} aria-label="מאמרים במגזין">
          {articles.map((article) => (
            <article className={styles.archiveCard} key={article.slug}>
              {article.hero && <Link className={styles.archiveImageLink} prefetch={false} href={`/journal/${article.slug}`} tabIndex={-1} aria-hidden="true">
                <ProductPresentationImage mode="archive" className={styles.archiveImage} src={article.hero.src} alt={article.hero.alt || article.title} width={article.hero.width} height={article.hero.height} sizes="(max-width: 680px) 90vw, 480px" quality={75} unoptimized />
              </Link>}
              <p className={styles.cardCategory}>{article.category}</p>
              <h2><Link prefetch={false} href={`/journal/${article.slug}`}>{article.title}</Link></h2>
              <p>{article.description}</p>
              <div className={styles.archiveCardFooter}>
                <span>{article.readingMinutes} דקות קריאה</span>
                <Link prefetch={false} className={styles.cardLink} href={`/journal/${article.slug}`}>לקריאה <span aria-hidden="true">←</span></Link>
              </div>
            </article>
          ))}
        </section>
        <footer className={styles.articleFooter}>
          <Link className={styles.backLink} href="/carousel">חזרה לגלריה <span aria-hidden="true">←</span></Link>
          <nav aria-label="שירות ומידע על טופ תיק" className="mt-4">
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {shopTrustLinks.map(({ href, label }) => (
                <li key={href}><a className="underline underline-offset-4" href={href}>{label}</a></li>
              ))}
            </ul>
          </nav>
        </footer>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(archiveStructuredData()) }} />
      </div>
    </main>
  );
}
