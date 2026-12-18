import Link from "next/link";
import Image from "next/image";
import { getPublicCarouselPayload } from "@/lib/carousel/public-payload";
import { purchaseUrlFor } from "@/lib/carousel/purchase-links";
import type { GalleryArticle } from "./gallery-articles";
import handles from "./field-handles.json";
import { topics } from "./field-topics";

async function Choices({ group }: { group: readonly string[] }) {
  const { items } = await getPublicCarouselPayload();
  const seen = new Set<string>();
  const rows = items.flatMap(item => {
    if (!item.isActive || !item.coverImagePath) return [];
    const href = purchaseUrlFor(item.catalogNumber, item.shopifyLink);
    if (!href) return [];
    const handle = decodeURIComponent(new URL(href).pathname.slice("/products/".length));
    if ((!group.includes(handle) && !group.includes(item.previousStoreHandle ?? "")) || seen.has(handle)) return [];
    seen.add(handle);
    return [{ item, href, name: item.title.replace(/[-־–—]+/g," ") }];
  }).sort((a,b) => a.name.localeCompare(b.name,"he"));
  if (!rows.length) return null;
  const sections = new Map<string, typeof rows>();
  for (const row of rows) {
    const key = row.name.split(" בצבע ")[0].trim();
    sections.set(key, [...(sections.get(key) ?? []), row]);
  }
  return <section>
    <h2>השוואת דגמים בחנות</h2>
    <p>פתחו את שמות הדגמים כדי להשוות תמונות ומידות. לחיצה על תמונה תוביל למוצר בחנות.</p>
    {Array.from(sections, ([name, list], index) =>
      <details key={name} open={index === 0} style={{borderBottom:"1px solid #95857366",paddingBlock:10}}>
        <summary style={{cursor:"pointer",paddingBlock:8}}>{name}{list.length > 1 && " ("+list.length+")"}</summary>
        <div style={{display:"grid",gap:16,gridTemplateColumns:"repeat(auto-fit,minmax(min(100%, 190px),1fr))"}}>
          {list.map(({item,href,name:title}) =>
            <a key={href} href={href} style={{display:"grid",gap:6,overflowWrap:"anywhere"}}>
              <Image src={item.coverImagePath} width={240} height={180} alt="" unoptimized
                style={{width:"100%",height:180,objectFit:"contain"}} />
              <span>{title} {item.color && !title.includes(item.color) && item.color}</span>
              {item.dimensions && <span>מידות <bdi>{item.dimensions}</bdi></span>}
              <small><bdi>{item.catalogNumber}</bdi> · לפרטים ורכישה</small>
            </a>)}
        </div>
      </details>)}
  </section>;
}

export const fieldGuides: readonly GalleryArticle[] = topics.flatMap(topic =>
  [true,false].map(gallery => {
    const [title, intro, h1, a, h2, b] = gallery ? topic.gallery : topic.journal;
    const guide = "https://www.toptik.co.il/blogs/מדריכים/"+topic.guide;
    const video = "/videos/"+topic.film;
    return {
      slug:(gallery ? "view-" : "pack-")+topic.key, category:gallery ? "השוואה בגלריה" : "שימוש ואריזה",
      title, description:intro, standfirst:intro, publishedAt:"2026-12-13", updatedAt:"2026-12-13",
      readingMinutes:2, byline:"מערכת טופ תיק", sourceUrls:[guide],
      content:<div dir="rtl" style={{textAlign:"right"}}>
        {gallery && topic.key === "cabin" && <p><Link href="/journal/samsonite-carry-on-55-sku-dimensions">צריכים טרולי בעומק 20 ס״מ? השוו את דגמי סמסונייט לפי מידה ומק״ט</Link>.</p>}
        <h2>{h1}</h2><p>{a}</p>
        {topic.film && gallery && <figure>
          <video controls playsInline preload="none" poster={video+".webp"} style={{width:"100%",maxHeight:"60vh"}} aria-label={topic.filmTitle}>
            <source src={video+".mp4"} type="video/mp4" />
            <track default kind="captions" srcLang="he" label="עברית" src={video+".he.vtt"} />
          </video><figcaption>{topic.filmTitle}</figcaption>
        </figure>}
        <h2>{h2}</h2><p>{b}</p>
        <p><Link href={"/journal/"+(gallery ? "pack-" : "view-")+topic.key}>{(gallery ? topic.journal : topic.gallery)[0]}</Link></p>
        <p><a href={guide}>{topic.more} במדריך החנות</a></p>
        <Choices group={handles[topic.key as keyof typeof handles]} />
      </div>
    };
  }));
