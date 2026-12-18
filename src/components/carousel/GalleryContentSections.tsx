import Link from "next/link";
import styles from "@/components/editorial/Journal.module.css";

// Keep the collection page focused on browsing products. Full editorial pieces
// live at crawlable, independently addressable URLs in the Gallery journal.
const features = [
  {
    slug: "mandarina-revival-moire-uxt08",
    category: "תיקים ליום יום",
    title: "Revival Moire: תיק גב מתקפל",
    summary: "תיק נוסף לנסיעה שאפשר לשאת ביד או על הגב ולקפל כשאין בו צורך.",
  },
  {
    slug: "mandarina-hunter-moire-qht08-qht25",
    category: "תיקים ליום יום",
    title: "Hunter Moire: תיק גב או תיק צד?",
    summary: "מה נוח יותר ליום בעיר, תיק קטן לצד הגוף או תיק גב שמשאיר את הידיים פנויות?",
  },
  {
    slug: "samsonite-carry-on-55-sku-dimensions",
    category: "טרולי למטוס",
    title: "מידות טרולי Samsonite בגודל 55 ס״מ",
    summary: "אילו דגמים עומדים במידה 55 על 40 על 20 ס״מ? בדקו את המידות עם ההרחבה סגורה ופתוחה.",
  },
  {
    slug: "samsonite-intuo-55-vs-easy-access",
    category: "מזוודות עם תא קדמי",
    title: "Intuo 55 מול Easy Access",
    summary: "בדקו איך התא הקדמי משפיע על מקום האריזה בטרולי.",
  },
];

export function GalleryContentSections() {
  return (
    <section className={styles.collectionTeasers} aria-labelledby="gallery-journal-heading" dir="rtl">
      <div className={styles.collectionTeasersHeader}>
        <div>
          <p className={styles.eyebrow}><Link href="/journal" className={styles.magazineHomeLink}>TopTik · מגזין</Link></p>
          <h2 id="gallery-journal-heading">לראות את ההבדלים מקרוב</h2>
        </div>
        <Link className={styles.textLink} href="/journal">לכל הכתבות במגזין <span aria-hidden="true">←</span></Link>
      </div>
      <div className={styles.teaserGrid}>
        {features.map((article) => (
          <article className={styles.teaserCard} key={article.slug}>
            <p className={styles.cardCategory}>{article.category}</p>
            <h3><Link href={`/journal/${article.slug}`}>{article.title}</Link></h3>
            <p>{article.summary}</p>
            <Link className={styles.cardLink} href={`/journal/${article.slug}`}>לקריאה <span aria-hidden="true">←</span></Link>
          </article>
        ))}
      </div>
    </section>
  );
}
