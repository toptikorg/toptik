import type { HandoffOrder, ShippingGroup } from "./handoff";

export const HANDOFF_ORDER_QUERY = `query PostalHandoff($id: ID!) {
  order(id: $id) {
    id name test cancelledAt displayFinancialStatus
    totalRefundedSet { shopMoney { amount } }
    risk { recommendation }
    shippingAddress { name address1 city }
    fulfillmentOrders(first: 100) {
      pageInfo { hasNextPage }
      nodes {
        id status deliveryMethod { methodType }
        assignedLocation { location { id } }
        supportedActions { action }
        lineItems(first: 100) {
          pageInfo { hasNextPage }
          nodes { id remainingQuantity requiresShipping sku }
        }
      }
    }
  }
}`;
type Line = { id: string; remainingQuantity: number; requiresShipping: boolean; sku: string | null };
export type HandoffSnapshot = {
  id: string; name: string; test: boolean; cancelledAt: string | null; displayFinancialStatus: string;
  totalRefundedSet: { shopMoney: { amount: string } }; risk: { recommendation: string };
  shippingAddress: { name: string | null; address1: string | null; city: string | null } | null;
  fulfillmentOrders: { pageInfo: { hasNextPage: boolean }; nodes: Array<{
    id: string; status: string; deliveryMethod: { methodType: string } | null;
    assignedLocation: { location: { id: string } | null }; supportedActions: Array<{ action: string }>;
    lineItems: { pageInfo: { hasNextPage: boolean }; nodes: Line[] };
  }> };
};
export function parseHandoffOrder(o: HandoffSnapshot): HandoffOrder {
  let blocked = o.fulfillmentOrders.pageInfo.hasNextPage || !o.fulfillmentOrders.nodes.length || o.risk?.recommendation !== "ACCEPT";
  let hasShipping = false;
  const groups = new Map<string, ShippingGroup>();
  for (const fo of o.fulfillmentOrders.nodes) {
    if (fo.lineItems.pageInfo.hasNextPage) blocked = true;
    const method = fo.deliveryMethod?.methodType;
    // Unknown delivery types are never silently treated as postal shipping.
    if (method !== "SHIPPING" && method !== "PICK_UP") { blocked = true; continue; }
    if (method === "PICK_UP") continue;
    const physical = fo.lineItems.nodes.filter(l => l.requiresShipping);
    if (physical.length) hasShipping = true;
    if (physical.length && fo.status !== "OPEN" && fo.status !== "CLOSED") blocked = true;
    if (physical.some(l => !Number.isSafeInteger(l.remainingQuantity) || l.remainingQuantity < 0)) blocked = true;
    const lines = physical.filter(l => l.remainingQuantity > 0);
    if (!lines.length) continue;
    const location = fo.assignedLocation.location?.id;
    if (!location || !/^gid:\/\/shopify\/Location\/\d+$/.test(location) ||
        !/^gid:\/\/shopify\/FulfillmentOrder\/\d+$/.test(fo.id) || fo.status !== "OPEN" ||
        !fo.supportedActions.some(a => a.action === "CREATE_FULFILLMENT") ||
        lines.some(l => !l.sku?.trim() || !/^gid:\/\/shopify\/FulfillmentOrderLineItem\/\d+$/.test(l.id))) {
      blocked = true; continue;
    }
    const group = groups.get(location) || { locationId: location, orders: [] };
    group.orders.push({ fulfillmentOrderId: fo.id, fulfillmentOrderLineItems: lines.map(l => ({ id: l.id, quantity: l.remainingQuantity })) });
    groups.set(location, group);
  }
  if (hasShipping && (!o.shippingAddress?.name || !o.shippingAddress.address1 || !o.shippingAddress.city)) blocked = true;
  const refunded = Number(o.totalRefundedSet.shopMoney.amount);
  return {
    id: o.id, name: o.name, customerName: o.shippingAddress?.name || "הלקוח", test: o.test === true,
    paid: o.displayFinancialStatus === "PAID", cancelled: !!o.cancelledAt,
    refunded: !Number.isFinite(refunded) || refunded !== 0, hasShipping, blocked, groups: [...groups.values()],
  };
}
export const HANDOFF_FULFILLMENT_MUTATION = `mutation PostalHandoffCreate($fulfillment: FulfillmentInput!) {
  fulfillmentCreate(fulfillment: $fulfillment) { fulfillment { id status } userErrors { field message } }
}`;
export function fulfillmentVariables(group: ShippingGroup) {
  return { fulfillment: { lineItemsByFulfillmentOrder: group.orders, notifyCustomer: true } };
}
