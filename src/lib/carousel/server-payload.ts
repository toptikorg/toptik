import { cache } from "react";
import { getPublicCarouselPayload } from "./public-payload";
import { fallbackCarouselPayload } from "./fallback-data";

// Request-scoped memoization only: the interactive gallery and crawlable index
// share one fresh public read, never an admin client or a persistent stale cache.
export const getServerCarouselPayload = cache(async () => {
  try {
    return await getPublicCarouselPayload();
  } catch {
    return fallbackCarouselPayload;
  }
});
