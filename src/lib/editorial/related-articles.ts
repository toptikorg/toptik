type Linkable = { slug: string; category: string };
type Options<T> = {
  words: (article: T) => ReadonlySet<string>;
  reviewed: Readonly<Record<string, readonly string[]>>;
  limit?: number;
};

/**
 * Picks the "more in the magazine" links for every article at once.
 * Each article keeps its closest matches. Equal matches go to the article that
 * has the fewest incoming links, so list order no longer hides later articles.
 * An article that nobody picked is added to its own closest match.
 */
export function buildRelatedIndex<T extends Linkable>(
  articles: readonly T[],
  { words, reviewed, limit = 3 }: Options<T>,
): (slug: string) => T[] {
  const bySlug = new Map(articles.map((article) => [article.slug, article]));
  const wordSets = new Map(articles.map((article) => [article.slug, words(article)]));
  const incoming = new Map(articles.map((article) => [article.slug, 0]));
  const related = new Map<string, T[]>();

  const score = (a: T, b: T) => {
    const target = wordSets.get(b.slug)!;
    const shared = [...wordSets.get(a.slug)!].filter((word) => target.has(word)).length;
    return shared * 2 + (a.category === b.category ? 1 : 0);
  };
  const add = (from: string, to: T) => {
    related.get(from)!.push(to);
    incoming.set(to.slug, incoming.get(to.slug)! + 1);
  };

  for (const current of articles) {
    related.set(current.slug, []);
    const chosen = new Set([current.slug]);
    for (const key of reviewed[current.slug] ?? []) {
      const article = bySlug.get(key);
      if (!article || chosen.has(key) || chosen.size > limit) continue;
      chosen.add(key);
      add(current.slug, article);
    }
    const ranked = articles
      .filter((article) => !chosen.has(article.slug))
      .map((article, index) => ({ article, index, score: score(current, article) }))
      .sort((a, b) => b.score - a.score
        || incoming.get(a.article.slug)! - incoming.get(b.article.slug)!
        || a.index - b.index);
    for (const { article } of ranked.slice(0, limit + 1 - chosen.size)) add(current.slug, article);
  }

  for (const orphan of articles) {
    if (incoming.get(orphan.slug)! > 0) continue;
    const [host] = articles
      .filter((article) => article.slug !== orphan.slug)
      .map((article, index) => ({ article, index, score: score(article, orphan) }))
      .sort((a, b) => b.score - a.score
        || related.get(a.article.slug)!.length - related.get(b.article.slug)!.length
        || a.index - b.index);
    if (host) add(host.article.slug, orphan);
  }

  return (slug) => related.get(slug) ?? [];
}
