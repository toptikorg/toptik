import Link from "next/link";
import type { GalleryArticle } from "./gallery-articles";
import { topics } from "./field-topics";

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
      </div>
    };
  }));
