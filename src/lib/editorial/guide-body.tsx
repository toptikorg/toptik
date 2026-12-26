import { Fragment, type ReactNode } from "react";
import { ArticleProductCards } from "@/components/editorial/ArticleProductCards";
import type { FieldGuide } from "./field-topics";
import { SearchGuideTable } from "./search-guides";

export const storeGuideUrl = (slug: string) => `https://www.toptik.co.il/blogs/מדריכים/${slug}`;

export function guideReadingMinutes(guide: FieldGuide) {
  const copy = [guide.short, ...guide.sections.flatMap((s) => [...(s.text ?? []), ...(s.list ?? []), ...(s.table?.rows.flat() ?? [])])].join(" ");
  return Math.max(2, Math.ceil(copy.split(/\s+/).length / 180));
}

/** Answer first, then comparison, products and practical checks. */
export function GuideBody({ guide, media, mediaFirst, children }: { guide: FieldGuide; media?: ReactNode; mediaFirst?: boolean; children?: ReactNode }) {
  return <div dir="rtl" style={{ textAlign: "right" }}>
    <p><strong>בקצרה:</strong> {guide.short}</p>
    {guide.sections.map((section, index) => <Fragment key={section.heading}>
      <section>
        <h2>{section.heading}</h2>
        {section.text?.map((text) => <p key={text}>{text}</p>)}
        {section.table && <SearchGuideTable {...section.table} />}
        {section.list && <ul>{section.list.map((item) => <li key={item}>{item}</li>)}</ul>}
      </section>
      {index === 0 && mediaFirst && media}
      {index === 0 && <ArticleProductCards skus={guide.skus} />}
      {index === 0 && !mediaFirst && media}
    </Fragment>)}
    <p>פרטי המוצרים נלקחו מדפי החנות ב־19 בדצמבר 2026. בדקו את המפרט של הצבע שבחרתם לפני ההזמנה.</p>
    {guide.collection && <p><a href={guide.collection.href}>{guide.collection.label}</a></p>}
    {children}
    <p><a href={storeGuideUrl(guide.guide)}>{guide.more}, במדריך החנות</a></p>
  </div>;
}
