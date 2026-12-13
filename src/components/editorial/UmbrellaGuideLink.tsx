import Link from "next/link";

const umbrellaArticles = new Set(["umbrella-bag-fit", "rainy-commute", "view-rain", "pack-rain"]);

export function UmbrellaGuideLink({ slug }: { slug: string }) {
  if (!umbrellaArticles.has(slug)) return null;
  return <p>לבחירת מטרייה לתיק ולנסיעה, <Link href="/knirps">השוו מטריות Knirps לפי גודל ומנגנון פתיחה</Link>.</p>;
}
