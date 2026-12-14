// Only selection keys belong in the public read. Keep marketing identifiers
// and other query parameters out of this URL, including on filtered entries.
const path = "/api/carousel/first-page";
const keys = ["brand", "category", "series"] as const;

export function firstPageUrl(search: string): string {
  const params = new URLSearchParams(search);
  const query = new URLSearchParams();
  for (const key of keys) {
    const value = params.get(key);
    if (value) query.set(key, value);
  }
  return path + (query.size ? `?${query}` : "");
}

// Static HTML cannot know the current filters. Start exactly one matching
// high-priority preload before hydration. No data or user input is serialized
// into the script. The ordinary fetch still works on client navigation, or if
// this hint is blocked. A link hint is not an application response cache.
export const firstPagePreload = `(() => {
  const params = new URLSearchParams(location.search);
  const query = new URLSearchParams();
  for (const key of ${JSON.stringify(keys)}) {
    const value = params.get(key);
    if (value) query.set(key, value);
  }
  const hint = document.createElement("link");
  hint.rel = "preload";
  hint.as = "fetch";
  hint.crossOrigin = "anonymous";
  hint.fetchPriority = "high";
  hint.href = ${JSON.stringify(path)} + (query.size ? "?" + query : "");
  document.head.appendChild(hint);
})();`;
