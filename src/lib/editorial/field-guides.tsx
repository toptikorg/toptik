import Link from "next/link";
import { ArticleProductCards } from "@/components/editorial/ArticleProductCards";
import type { GalleryArticle } from "./gallery-articles";
import { SearchGuideTable } from "./search-guides";
import { topics } from "./field-topics";

const guideUrl = (slug: string) => `https://www.toptik.co.il/blogs/מדריכים/${slug}`;

export const fieldGuides: readonly GalleryArticle[] = topics.flatMap((topic) =>
  [true, false].map((gallery) => {
    const guide = gallery ? topic.gallery : topic.journal;
    const other = gallery ? topic.journal : topic.gallery;
    const video = `/videos/${topic.film}`;
    const copy = [guide.short, ...guide.sections.flatMap((s) => [...(s.text ?? []), ...(s.list ?? []), ...(s.table?.rows.flat() ?? [])])].join(" ");
    return {
      slug: `${gallery ? "view-" : "pack-"}${topic.key}`,
      category: gallery ? "השוואה בגלריה" : "שימוש ואריזה",
      title: guide.title, description: guide.description, standfirst: guide.intro,
      publishedAt: "2026-12-13", updatedAt: "2026-12-19",
      readingMinutes: Math.max(2, Math.ceil(copy.split(/\s+/).length / 180)),
      byline: "מערכת טופ תיק", sourceUrls: [guideUrl(guide.guide)],
      content: <div dir="rtl" style={{ textAlign: "right" }}>
        <p><strong>בקצרה:</strong> {guide.short}</p>
        {guide.sections.map((section, index) => <section key={section.heading}>
          <h2>{section.heading}</h2>
          {section.text?.map((text) => <p key={text}>{text}</p>)}
          {section.table && <SearchGuideTable {...section.table} />}
          {section.list && <ul>{section.list.map((item) => <li key={item}>{item}</li>)}</ul>}
          {index === 0 && <ArticleProductCards skus={guide.skus} />}
          {index === 0 && topic.film && gallery && <figure>
            <video controls playsInline preload="none" poster={`${video}.webp`} style={{ width: "100%", maxHeight: "60vh" }} aria-label={topic.filmTitle}>
              <source src={`${video}.mp4`} type="video/mp4" />
              <track default kind="captions" srcLang="he" label="עברית" src={`${video}.he.vtt`} />
            </video><figcaption>{topic.filmTitle}</figcaption>
          </figure>}
        </section>)}
        {gallery && topic.key === "cabin" && <p><Link href="/journal/samsonite-carry-on-55-sku-dimensions">כל דגמי הטרולי של סמסונייט בעומק 20 ס״מ, לפי צבע</Link></p>}
        <p>המידות והמשקלים נלקחו מדפי המוצרים בחנות ב־19 בדצמבר 2026. בדקו את המפרט של הצבע שבחרתם לפני ההזמנה.</p>
        <p><Link href={`/journal/${gallery ? "pack-" : "view-"}${topic.key}`}>{other.title}</Link></p>
        <p><a href={guideUrl(guide.guide)}>{guide.more}, במדריך החנות</a></p>
      </div>,
    };
  }));
