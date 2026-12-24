import { ProductPresentationImage } from "@/components/editorial/ProductPresentationImage";
import Link from "next/link";
import type { GalleryArticle } from "./gallery-articles";
import { EditorialProductLink } from "@/components/editorial/EditorialProductReference";
import story from "./bellagio-legacy-story.json";

export const bellagioLegacyArticles: readonly GalleryArticle[] = [{
  slug: story.slug,
  category: "מכירים את הדגם",
  title: story.galleryTitle,
  description: story.description,
  standfirst: story.gallery[0][1],
  publishedAt: "2026-12-07",
  updatedAt: "2026-12-07",
  readingMinutes: 3,
  byline: "מערכת מגזין טופ תיק",
  sourceUrls: story.sourceUrls,
  hero: story.hero,
  content: <>
    {story.gallery.map(([heading, ...paragraphs]) => <section key={heading}>
      <h2>{heading}</h2>
      {paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
    </section>)}
    <section>
      <h2>מידות ופרטים של התיק בצבע קרם</h2>
      <ul>{story.facts.map(fact => <li key={fact}>{fact}</li>)}</ul>
      {story.images.map(image => <figure key={image.src}>
        <ProductPresentationImage mode="inline" src={image.src} alt={image.alt} width={image.width} height={image.height}
          sizes="(max-width: 780px) 94vw, 560px" loading="lazy" unoptimized />
        <figcaption>{image.caption}</figcaption>
      </figure>)}
      <p><EditorialProductLink href={story.purchaseUrl}>לפרטים ולרכישת Bellagio Legacy קרם, מק״ט BB608370.014</EditorialProductLink></p>
      <p><a href={story.storeUrl}>למדריך ההתאמה והבחירה בחנות טופ תיק</a></p>
      <p><Link href="/videos/brics-bellagio-legacy-cream-inside">לסרטון המבט הפנימי בתיק Bellagio Legacy קרם</Link></p>
      <p><Link href="/carousel?brand=brics">לגלריית Bric’s</Link> · <a href="https://www.toptik.co.il/collections/brics">למבחר Bric’s בחנות</a></p>
    </section>
  </>,
}];
