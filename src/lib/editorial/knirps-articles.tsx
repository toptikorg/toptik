import type { GalleryArticle } from "./gallery-articles";
import Link from "next/link";
import { KnirpsFit } from "./KnirpsFit";
import stories from "./knirps-stories.json";
import { EditorialProductLink } from "@/components/editorial/EditorialProductReference";
import { isKnirpsT200Published } from "./knirps-availability";

async function KnirpsStoryContent({ story }: { story: typeof stories[number] }) {
  const t200Published = await isKnirpsT200Published();
  return <>
    {story.sections.map(section => <section key={section.heading}>
      <h2>{section.heading}</h2>
      {section.paragraphs.filter(paragraph => t200Published || !paragraph.includes("9532011000")).map(paragraph => <p key={paragraph}>{!t200Published ? paragraph.replace("T.200, U.200", "U.200") : paragraph}</p>)}
    </section>)}
    <h2>לפרטים ולרכישה בטופ תיק</h2>
    <ul>{story.products.filter(product => t200Published || !product.url.endsWith("/knirps-9532011000")).map(product => <li key={product.url}><EditorialProductLink href={product.url}>{product.title}</EditorialProductLink></li>)}</ul>
  </>;
}

export const knirpsArticles: readonly GalleryArticle[] = stories.map(story => ({
  slug: story.slug,
  category: "מטריות ליום יום",
  title: story.title,
  description: story.description,
  standfirst: story.standfirst,
  publishedAt: "2026-11-22",
  updatedAt: story.updatedAt ?? "2026-11-22",
  readingMinutes: 3,
  byline: "מערכת מגזין טופ תיק",
  sourceUrls: story.sourceUrls,
  hero: story.hero,
  content: <>
    {story.slug === "knirps-umbrella-for-daily-bag" && <KnirpsFit />}
    <KnirpsStoryContent story={story} />
    <p><Link href="/videos/knirps-umbrella-in-the-city">לצפייה במטריית Knirps בעיר</Link></p>
    <h2>להמשך הקריאה</h2>
    <ul>{story.related.map(link => <li key={link.url}><a href={link.url}>{link.title}</a></li>)}</ul>
    <p><a href="/knirps">למבחר המטריות ולמדריכי הבחירה</a></p>
  </>,
}));
