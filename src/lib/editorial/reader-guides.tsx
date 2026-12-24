import Link from "next/link";
import data from "./reader-guides.json";
import { topics } from "./field-topics";
import { GuideBody, guideReadingMinutes, storeGuideUrl } from "./guide-body";
import { readerNeeds } from "./reader-needs";
import type { GalleryArticle } from "./gallery-articles";

const products: Record<string, typeof data.products["2"]> = data.products;

export function ReaderGuideIndex({ section }: { section: "journal" | "gallery" }) {
  const gallery = section === "gallery";
  return <nav id="reader-guides" dir="rtl" aria-labelledby="reader-title"
    style={{textAlign:"right", padding:"24px max(5%, 18px)", lineHeight:1.8, ...(gallery ? {background:"#f5f2ed",color:"#252220"} : {})}}>
    <h2 id="reader-title" style={{fontSize:"1.45rem",fontWeight:700}}>{gallery ? "מבט מקרוב על הדגמים" : "מדריכי אריזה ובחירת תיקים לנסיעה"}</h2>
    <ul style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%, 285px),1fr))",columnGap:24,marginBlock:16}}>
      {topics.map(t => <li key={t.key}><Link prefetch={false} style={{display:"block",paddingBlock:10,textDecoration:"underline",textUnderlineOffset:4}} href={"/journal/"+(gallery ? "view-" : "pack-")+t.key}>{(gallery ? t.gallery : t.journal).title}</Link></li>)}
      {data.stories.filter(s => s.section === section).map(s =>
        <li key={s.slug}><Link prefetch={false} style={{display:"block",paddingBlock:10,textDecoration:"underline",textUnderlineOffset:4}} href={"/journal/"+s.slug}>{readerNeeds[s.slug].title}</Link></li>)}
    </ul>
    <p><Link href="/knirps">מטריות Knirps, השוואת דגמים ובחירת מנגנון פתיחה</Link></p>
    <Link style={{textDecoration:"underline"}} href={gallery ? "/journal#reader-guides" : "/carousel#reader-guides"}>{gallery ? "למדריכי האריזה והנסיעה במגזין" : "להשוואות לפי תמונות ומידות בגלריה"}</Link>
  </nav>;
}

export const readerGuides: readonly GalleryArticle[] = data.stories.map(s => {
  const guide = readerNeeds[s.slug];
  const first = products[s.products[0]];
  const gallery = s.section === "gallery";
  return {
    slug:s.slug, category:gallery ? "מבט מקרוב בגלריה" : "מדריכים לדרך",
    title:guide.title, description:guide.description, standfirst:guide.intro,
    publishedAt:"2026-12-12", updatedAt:"2026-12-19", readingMinutes:guideReadingMinutes(guide),
    byline:"מערכת טופ תיק", sourceUrls:[storeGuideUrl(guide.guide), ...s.products.map(id => products[id].href)],
    hero:{...first,caption:first.alt},
    content:<GuideBody guide={guide}>
      <p><Link href={gallery ? "/journal#reader-guides" : "/carousel#reader-guides"}>{gallery ? "לתכנון הנסיעה במגזין" : "להשוואת הדגמים בגלריה"}</Link></p>
    </GuideBody>
  };
});
