import type { ReactNode } from 'react';
import { resolveArticleProduct } from './product-reference';

const identities = new Map([
  ['https://www.toptik.co.il/products/samsonite-intuo-55-black-kl909001', '9382883393786'],
  ['https://www.toptik.co.il/products/samsonite-intuo-55-easy-access-black-kl909005', '9382883688698'],
]);

// Keep the editorial comparison while the exact black model is off the storefront.
export async function IntuoLink({ href, children, fallback = null }: {
  href: string; children: ReactNode; fallback?: ReactNode;
}) {
  const expected = identities.get(href);
  if (!expected) return children;
  const handle = href.split('/').pop()!;
  const { product, replaced } = await resolveArticleProduct(handle);
  if (replaced || product?.id !== expected || product.handle !== handle) return fallback;
  return children;
}
