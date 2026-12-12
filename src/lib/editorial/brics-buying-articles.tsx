import Image from "next/image";
import Link from "next/link";
import type { GalleryArticle } from "./gallery-articles";
import stories from "./brics-buying-stories.json";
import { EditorialProductLink } from "@/components/editorial/EditorialProductReference";

// Each model guide covers its exact colour SKUs. This keeps colour variants
// together instead of publishing near-identical articles for each photograph.
export const bricsBuyingArticles: readonly GalleryArticle[] = stories.map((story) => ({
  slug: story.slug,
  category: "מכירים את הדגם",
  title: `${story.name} של בריקס | ${story.family} בתמונות`,
  description: story.description,
  standfirst: story.gallery[0][1],
  publishedAt: "2026-12-06",
  updatedAt: "2026-12-12",
  readingMinutes: 3,
  byline: "מערכת מגזין טופ תיק",
  sourceUrls: story.sourceUrls,
  hero: story.hero,
  content: <>
    {story.gallery.map(([heading, ...paragraphs]) => <section key={heading}>
      <h2>{heading}</h2>
      {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    </section>)}
    <section>
      <h2>הפרטים של {story.family}</h2>
      <ul>{story.facts.map((fact) => <li key={fact}>{fact}</li>)}</ul>
    </section>
    <section>
      <h2>התמונות והמק״טים לבחירה</h2>
      <p>כל תמונה כאן שייכת לצבע ולמק״ט שמופיעים לצדה. בעמוד החנות אפשר לבדוק את המחיר והזמינות העדכניים לפני הבחירה.</p>
      {story.products.map((product) => <figure key={product.sku}>
        <Image src={product.image.src} alt={product.image.alt} width={product.image.width} height={product.image.height} sizes="(max-width: 780px) 94vw, 560px" loading="lazy" unoptimized />
        <figcaption>{product.title}. מק״ט <span dir="ltr">{product.sku}</span>.</figcaption>
        <p><EditorialProductLink href={product.url}>לפרטים ולרכישת {product.title}</EditorialProductLink></p>
      </figure>)}
    </section>
    <section>
      <h2>איך בודקים התאמה לפני הרכישה?</h2>
      <p>התמונות עוזרות להכיר את המבנה ואת הגימורים. כדי להעריך נוחות, כדאי להשוות את המידות לציוד הרגיל שלך ולבדוק את הגישה לפתחים ואת התחושה עם משקל. אין להסיק מצילום לבדו על עמידות, אטימות או התאמה למכשיר שלא נבדקו.</p>
      <p><a href={story.storeUrl}>למדריך הבחירה של הדגם בחנות טופ תיק</a>, עם הסבר נוסף על השימוש ועל השאלות שכדאי לבדוק.</p>
      <p><Link href="/carousel?brand=brics">להשוואת המוצרים בגלריית Bric’s</Link> · <a href="https://www.toptik.co.il/collections/brics">למבחר Bric’s בחנות</a></p>
    </section>
  </>,
}));
