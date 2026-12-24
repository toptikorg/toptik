import { ProductPresentationImage } from "@/components/editorial/ProductPresentationImage";
import Link from "next/link";
import type { GalleryArticle } from "./gallery-articles";
import stories from "./brics-buying-stories.json";
import { BellagioFilm } from "./BellagioFilm";
import { EditorialProductLink } from "@/components/editorial/EditorialProductReference";

// Each model guide covers its exact colour SKUs. This keeps colour variants
// together instead of publishing near-identical articles for each photograph.
export const bricsBuyingArticles: readonly GalleryArticle[] = stories.map((story) => ({
  slug: story.slug,
  category: "מכירים את הדגם",
  title: story.galleryTitle,
  description: story.description,
  standfirst: story.description,
  publishedAt: "2026-12-06",
  updatedAt: story.family === "BBG38303" ? "2026-12-20" : "2026-12-19",
  readingMinutes: 3,
  byline: "מערכת מגזין טופ תיק",
  sourceUrls: story.sourceUrls,
  hero: story.hero,
  content: <>
    {story.gallery.map(([heading, ...paragraphs]) => <section key={heading}>
      <h2>{heading}</h2>
      {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    </section>)}
    {story.family === "BBG38303" && <BellagioFilm heading="המזוודה מקרוב, בסרטון" text="ב־28 שניות רואים את גימורי העור, את המנעול ואת הגלגלים, ואת שני הצדדים מבפנים." />}
    <section>
      <h2>{story.detailsHeading}</h2>
      <ul>{story.facts.map((fact) => <li key={fact}>{fact}</li>)}</ul>
    </section>
    <section>
      <h2>{story.products.length > 1 ? "השוואת הצבעים בתמונות" : "תמונות הדגם ופרטים בחנות"}</h2>
      <p>בחרו את הקישור שמתחת לתמונה כדי לבדוק את המחיר ואת הזמינות בחנות.</p>
      {story.products.map((product) => <figure key={product.sku}>
        <ProductPresentationImage mode="inline" src={product.image.src} alt={product.image.alt} width={product.image.width} height={product.image.height} sizes="(max-width: 780px) 94vw, 560px" loading="lazy" unoptimized />
        <figcaption>{product.title}. מק״ט <span dir="ltr">{product.sku}</span>.</figcaption>
        <p><EditorialProductLink href={product.url}>לפרטים ולרכישת {product.title}</EditorialProductLink></p>
      </figure>)}
    </section>
    <section>
      <h2>איך בודקים התאמה לפני הרכישה?</h2>
      <p>השוו את המידות לדגם שכבר נוח לכם לשאת. אם אתם לוקחים נרתיק קשיח או מחשב, כדאי למדוד גם אותם ולבדוק שהם עוברים בפתח התא.</p>
      <p><a href={story.storeUrl}>למדריך הבחירה של הדגם בחנות טופ תיק</a></p>
      <p><Link href="/carousel?brand=brics">להשוואת המוצרים בגלריית Bric’s</Link> · <a href="https://www.toptik.co.il/collections/brics">למבחר Bric’s בחנות</a></p>
    </section>
  </>,
}));
