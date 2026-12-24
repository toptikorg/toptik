import 'server-only';
import { resolveArticleProduct } from './product-reference';

// Temporary store withdrawal must hide the purchase offer, not destroy reviewed source assets.
export async function isKnirpsT200Published(): Promise<boolean> {
  const result = await resolveArticleProduct('knirps-9532011000');
  return Boolean(result.product && !result.replaced && result.product.id === '15641049792762' && result.product.handle === 'knirps-9532011000');
}
