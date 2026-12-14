import { readCompletePages } from "./read-complete-pages";

type Page<T> = { data: T[] | null; error: unknown; count: number | null };

/** Fresh, bounded parallel reads for the first-page identity projection only.
 * The existing completeness/count/duplicate validator remains authoritative.
 * Promises belong to one request, never a cache across requests. */
export async function readPublicAngleProjection<T extends { id: string }>(
  fetchPage: (from: number, to: number) => PromiseLike<Page<T>>,
  pageSize = 1000,
): Promise<T[]> {
  const pending = new Map<number, Promise<Page<T>> | undefined>();
  const read = (from: number) => Promise.resolve(fetchPage(from, from + pageSize - 1))
    .catch(error => ({ data: null, error, count: null }));
  return readCompletePages(async (from) => {
    const result = await (pending.get(from) ?? read(from));
    pending.set(from, undefined);
    if (!result.error && Array.isArray(result.data) && result.data.length === pageSize &&
        Number.isInteger(result.count) && result.count! > from + pageSize && result.count! <= 100_000) {
      for (let next = from + pageSize; next < Math.min(result.count!, from + pageSize * 3); next += pageSize) {
        if (!pending.has(next)) pending.set(next, read(next));
      }
    }
    return result;
  }, 100_000, pageSize);
}
