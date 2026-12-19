import Link from "next/link";
import type { GalleryArticle } from "./gallery-articles";
import { GuideBody, guideReadingMinutes, storeGuideUrl } from "./guide-body";
import { topics } from "./field-topics";

export const fieldGuides: readonly GalleryArticle[] = topics.flatMap((topic) =>
  [true, false].map((gallery) => {
    const guide = gallery ? topic.gallery : topic.journal;
    const other = gallery ? topic.journal : topic.gallery;
    const video = `/videos/${topic.film}`;
    return {
      slug: `${gallery ? "view-" : "pack-"}${topic.key}`,
      category: gallery ? "השוואה בגלריה" : "שימוש ואריזה",
      title: guide.title, description: guide.description, standfirst: guide.intro,
      publishedAt: "2026-12-13", updatedAt: "2026-12-19", readingMinutes: guideReadingMinutes(guide),
      byline: "מערכת טופ תיק", sourceUrls: [storeGuideUrl(guide.guide)],
      content: <GuideBody guide={guide} media={topic.film && gallery ? <figure>
        <video controls playsInline preload="none" poster={`${video}.webp`} style={{ width: "100%", maxHeight: "60vh" }} aria-label={topic.filmTitle}>
          <source src={`${video}.mp4`} type="video/mp4" />
          <track default kind="captions" srcLang="he" label="עברית" src={`${video}.he.vtt`} />
        </video><figcaption>{topic.filmTitle}</figcaption>
      </figure> : undefined}>
        {gallery && topic.key === "cabin" && <p><Link href="/journal/samsonite-carry-on-55-sku-dimensions">כל דגמי הטרולי של סמסונייט בעומק 20 ס״מ, לפי צבע</Link></p>}
        {gallery && topic.key === "extras" && <p>בחנות: <a href="https://www.toptik.co.il/products/rainbow-luggage-strap">רצועה צבעונית למזוודה</a> · <a href="https://www.toptik.co.il/products/luggage-name-tag">תג שם למזוודה</a></p>}
        <p><Link href={`/journal/${gallery ? "pack-" : "view-"}${topic.key}`}>{other.title}</Link></p>
      </GuideBody>,
    };
  }));
