import Image from "next/image";
import Link from "next/link";
import data from "./reader-guides.json";
import { topics } from "./field-topics";
import type { GalleryArticle } from "./gallery-articles";

const products: Record<string, typeof data.products["2"]> = data.products;

export function ReaderGuideIndex({ section }: { section: "journal" | "gallery" }) {
  const gallery = section === "gallery";
  return <nav id="reader-guides" dir="rtl" aria-labelledby="reader-title"
    style={{textAlign:"right", padding:"24px max(5%, 18px)", lineHeight:1.8, ...(gallery ? {background:"#f5f2ed",color:"#252220"} : {})}}>
    <h2 id="reader-title" style={{fontSize:"1.45rem",fontWeight:700}}>{gallery ? "מבט מקרוב על הדגמים" : "מדריכים חדשים לדרך"}</h2>
    <ul style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%, 285px),1fr))",columnGap:24,marginBlock:16}}>
      {topics.map(t => <li key={t.key}><Link prefetch={false} style={{display:"block",paddingBlock:10,textDecoration:"underline",textUnderlineOffset:4}} href={"/journal/"+(gallery ? "view-" : "pack-")+t.key}>{(gallery ? t.gallery : t.journal).title}</Link></li>)}
      {data.stories.filter(s => s.section === section).map(s =>
        <li key={s.slug}><Link prefetch={false} style={{display:"block",paddingBlock:10,textDecoration:"underline",textUnderlineOffset:4}} href={"/journal/"+s.slug}>{s.title}</Link></li>)}
    </ul>
    <p><Link href="/knirps">מטריות Knirps, השוואת דגמים ובחירת מנגנון פתיחה</Link></p>
    <Link style={{textDecoration:"underline"}} href={gallery ? "/journal#reader-guides" : "/carousel#reader-guides"}>{gallery ? "למדריכי האריזה והנסיעה במגזין" : "להשוואות לפי תמונות ומידות בגלריה"}</Link>
  </nav>;
}

export const readerGuides: readonly GalleryArticle[] = data.stories.map(s => {
  const items = s.products.map(id => products[id]);
  const [first, second] = items;
  const gallery = s.section === "gallery";
  return {
    slug:s.slug, category:gallery ? "מבט מקרוב בגלריה" : "מדריכים לדרך",
    title:s.title, description:s.description, standfirst:s.intro,
    publishedAt:"2026-12-12", updatedAt:"2026-12-12", readingMinutes:2,
    byline:"מערכת טופ תיק", sourceUrls:items.map(p => p.href),
    hero:{...first,caption:first.alt},
    content:<div dir="rtl" style={{textAlign:"right"}}>
      <section><h2>{s.h1}</h2><p>{s.a}</p><p>{s.b}</p>
        <p><a href={first.href}>{first.alt}</a></p>
        {second && <figure><a href={second.href}>
          <Image src={second.src} width={second.width} height={second.height} alt={second.alt} unoptimized
            style={{maxWidth:"100%",width:"auto",height:"auto",maxHeight:440,marginInline:"auto",objectFit:"contain"}} />
          <span>{second.alt}</span></a></figure>}
      </section>
      <section><h2>{s.h2}</h2><p>{s.c}</p>
        <p><a href={"https://www.toptik.co.il/blogs/"+encodeURIComponent("מדריכים")+"/"+s.guide}>{s.guideTitle}</a></p>
        <p><Link href={gallery ? "/journal#reader-guides" : "/carousel#reader-guides"}>{gallery ? "לתכנון הנסיעה במגזין" : "להשוואת הדגמים בגלריה"}</Link></p>
      </section>
    </div>
  };
});
