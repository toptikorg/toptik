import 'server-only';
import { resolveArticleProduct } from './product-reference';

// Temporary store withdrawal must hide the purchase offer, not destroy reviewed source assets.
export async function isKnirpsT200Published(): Promise<boolean> {
  const result = await resolveArticleProduct('knirps-9532011000');
  return Boolean(result.product && !result.replaced && result.product.id === '15641049792762' && result.product.handle === 'knirps-9532011000');
}

export async function isSalsaPublished(): Promise<boolean> {
  const handle = 'knirps-72011502';
  const { product, replaced } = await resolveArticleProduct(handle);
  return !replaced && product?.id === '15554285732090' && product.handle === handle;
}
