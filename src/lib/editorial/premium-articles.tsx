import Link from "next/link";
import type { GalleryArticle } from "./gallery-articles";
import stories from "./premium-stories.json";
import readerGuideData from "./reader-guides.json";
import { GuideBody, guideReadingMinutes, storeGuideUrl } from "./guide-body";
import { premiumNeeds, type PremiumGuide } from "./premium-needs";
import { BellagioFilm } from "./BellagioFilm";
import { EditorialProductLink } from '@/components/editorial/EditorialProductReference';

const storeUrl = (path: string) => `https://www.toptik.co.il/${path}`;

/** Each link answers one need of this reader and opens the exact store product. */
function PremiumPicks({ guide }: { guide: PremiumGuide }) {
  return <section>
    <h2>{guide.picksHeading}</h2>
    {guide.picksIntro && <p>{guide.picksIntro}</p>}
    <ul>{guide.picks.map((item) => <li key={item.handle}>
      {item.need}: <EditorialProductLink href={storeUrl(`products/${item.handle}`)} note={item.note}>{item.label}</EditorialProductLink>
    </li>)}</ul>
  </section>;
}

function PremiumStore() {
  return <section>
    <h2>איך בודקים מזוודה לפני רכישה בחנות?</h2>
    <p>טופ תיק פועלת מאז 1984, עם שלושה סניפים בתל אביב ומשלוחים לכל הארץ. בסניף אפשר לבדוק את הגלגלים, הידית והחלוקה הפנימית ביד. <a href={storeUrl("pages/contact")}>שאלו אותנו באיזה סניף הדגם נמצא</a> לפני שמגיעים.</p>
    <p><a href={storeUrl("collections/brics")}>כל דגמי Bric’s</a> · <a href={storeUrl("collections/mandarina-duck")}>כל דגמי Mandarina Duck</a></p>
  </section>;
}

const luxury = premiumNeeds["luxury-suitcases-compared"];
const luxuryHero = readerGuideData.products["8"];

const luxuryArticle: GalleryArticle = {
  slug: "luxury-suitcases-compared", category: "נסיעות פרימיום ולייף־סטייל",
  title: luxury.title, description: luxury.description, standfirst: luxury.intro,
  publishedAt: "2026-12-19", updatedAt: "2026-12-20", readingMinutes: guideReadingMinutes(luxury),
  byline: "מערכת מגזין טופ תיק", sourceUrls: [storeGuideUrl(luxury.guide)],
  hero: { ...luxuryHero, caption: luxuryHero.alt },
  content: <GuideBody guide={luxury} media={<>
    <BellagioFilm heading="איך נראית מזוודת יוקרה מקרוב?" text="בסרטון קצר אפשר לראות את פינות העור, התפרים והמנעול של Bric’s Bellagio בגודל 70.5 ס״מ, וגם איך היא מחולקת מבפנים." />
    <PremiumPicks guide={luxury} />
  </>}>
    <PremiumStore />
  </GuideBody>,
};

const storyArticles: readonly GalleryArticle[] = stories.map((story) => ({
  slug: story.slug,
  category: "נסיעות פרימיום ולייף־סטייל",
  title: story.title,
  description: story.description,
  standfirst: story.standfirst,
  publishedAt: "2026-10-03",
  updatedAt: story.updatedAt ?? "2026-10-03",
  readingMinutes: 3,
  byline: "מערכת מגזין טופ תיק",
  sourceUrls: story.sourceUrls,
  hero: {
    src: `/images/journal/premium-20261003/${story.slug}.jpg`,
    alt: story.alt,
    width: 1536,
    height: 1024,
    href: "/carousel",
    caption: "תמונת אווירה להמחשה. את צילומי הדגמים עצמם תוכלו לראות בעמודי המוצרים.",
  },
  content: <>
    {story.sections.map((section) => <section key={section.heading}>
      <h2>{section.heading}</h2>
      {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    </section>)}
    <h2>דגמים לעיון בטופ תיק</h2>
    <p>לבדיקת המידות, התמונות והמחיר העדכני בחנות:</p>
    <ul>{story.products.map((product) => <li key={product.url}><EditorialProductLink href={product.url}>{product.title}</EditorialProductLink></li>)}</ul>
    {story.sourceUrls.length > 0 && <p>תנאי זכאות, זמינות והטבות עשויים להשתנות; בדקו את התנאים העדכניים של הספק והמנפיק שלכם לפני הזמנה.</p>}
    <h2>להמשך הקריאה</h2>
    <p><a href={story.related.url}>{story.related.title}</a> במרכז המידע של החנות.</p>
  </>,
}));

export const premiumArticles: readonly GalleryArticle[] = [luxuryArticle, ...storyArticles.map((article) => {
  const guide = premiumNeeds[article.slug];
  return guide ? {
    ...article, title: guide.title, description: guide.description, standfirst: guide.intro,
    updatedAt: guide.picksFirst ? "2026-12-26" : article.slug === "travel-concierge-how-to" ? "2026-12-20" : "2026-12-19", readingMinutes: guideReadingMinutes(guide), sourceUrls: guide.sources ?? article.sourceUrls,
    content: <GuideBody guide={guide} mediaFirst={guide.picksFirst} media={<PremiumPicks guide={guide} />}>
      {article.slug === "travel-concierge-how-to" && <BellagioFilm heading="המזוודה שמגיעה איתכם למלון" text="הנהג הוזמן והשולחן שמור. כך נראית מקרוב Bric’s Bellagio בצבע קרם, מזוודה של 70.5 ס״מ עם גימורי עור, לשבוע של חופשה." />}
      <PremiumStore />
      <p>תנאי כרטיסים, תעריפים והטבות משתנים. בדקו אותם מול הספק לפני ההזמנה.</p>
      <p><Link href="/journal/luxury-suitcases-compared">{luxury.title}</Link></p>
    </GuideBody>,
  } : article;
})];
