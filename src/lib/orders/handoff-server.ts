import "server-only";
import { randomUUID } from "node:crypto";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/service-role";
import { createShopifyClientCredentialsProvider } from "@/lib/shopify/client-credentials";
import { signedHandoffUrl, type HandoffConfig, type HandoffDeps, type HandoffRecord } from "./handoff";
import { HANDOFF_ORDER_QUERY, HANDOFF_FULFILLMENT_MUTATION, parseHandoffOrder, fulfillmentVariables, type HandoffSnapshot } from "./handoff-shopify";

export function handoffConfig(): HandoffConfig {
  return { enabled: process.env.ORDER_SHIPPED_ENABLED === "true", copyApproved: process.env.ORDER_SHIPPED_CUSTOMER_COPY_APPROVED === "true",
    testOnly: process.env.ORDER_SHIPPED_TEST_ONLY !== "false", secret: process.env.ORDER_SHIPPED_HMAC_SECRET || "",
    shop: process.env.SHOPIFY_SHOP_DOMAIN?.trim().toLowerCase() || "", origin: "https://landing.toptik.co.il" };
}
export function handoffDeps(): HandoffDeps {
  const config = handoffConfig();
  // Lazy dependencies: a disabled/invalid bearer route never touches Shopify or Supabase.
  const client = () => createSupabaseServiceRoleClient();
  let provider: ReturnType<typeof createShopifyClientCredentialsProvider> | undefined;
  async function graphql<T>(query: string, variables: Record<string, unknown>): Promise<T> {
    const clientId = process.env.SHOPIFY_CLIENT_ID, clientSecret = process.env.SHOPIFY_CLIENT_SECRET;
    const version = process.env.SHOPIFY_API_VERSION || "2026-07";
    if (!clientId || !clientSecret || !/^20\d{2}-(01|04|07|10)$/.test(version)) throw new Error("HANDOFF_SHOPIFY_CONFIG");
    provider ||= createShopifyClientCredentialsProvider({ shopDomain: config.shop, clientId, clientSecret,
      requiredScopes: ["read_orders", "read_merchant_managed_fulfillment_orders", "write_merchant_managed_fulfillment_orders"] });
    const token = await provider();
    // Never retry a fulfillment mutation after an ambiguous network failure.
    const response = await fetch(`https://${config.shop}/admin/api/${version}/graphql.json`, {
      method: "POST", redirect: "error", signal: AbortSignal.timeout(15_000),
      headers: { "content-type": "application/json", "x-shopify-access-token": token }, body: JSON.stringify({ query, variables }),
    });
    if (!response.ok) throw new Error("HANDOFF_SHOPIFY_HTTP");
    const result = await response.json();
    if (result.errors?.length || !result.data) throw new Error("HANDOFF_SHOPIFY_RESPONSE");
    return result.data as T;
  }
  return { config, now: Date.now,
    async fetchOrder(id) {
      const result = await graphql<{ order: HandoffSnapshot | null }>(HANDOFF_ORDER_QUERY, { id: `gid://shopify/Order/${id}` });
      return result.order ? parseHandoffOrder(result.order) : null;
    },
    async read(id) {
      const { data, error } = await client().from("toptik_order_handoffs").select("state,fulfillment_ids").eq("shop_domain", config.shop).eq("order_gid", `gid://shopify/Order/${id}`).maybeSingle();
      if (error) throw new Error("HANDOFF_STATE_READ");
      return data as HandoffRecord | null;
    },
    async claim(id) {
      const claimId = randomUUID();
      const { error } = await client().from("toptik_order_handoffs").insert({ shop_domain: config.shop, order_gid: `gid://shopify/Order/${id}`, claim_id: claimId });
      if (error?.code === "23505") return null;
      if (error) throw new Error("HANDOFF_STATE_CLAIM");
      return claimId;
    },
    async save(id, claimId, record) {
      const { data, error } = await client().from("toptik_order_handoffs").update({ ...record, updated_at: new Date().toISOString() })
        .eq("shop_domain", config.shop).eq("order_gid", `gid://shopify/Order/${id}`).eq("claim_id", claimId).select("order_gid").maybeSingle();
      if (error || !data) throw new Error("HANDOFF_STATE_SAVE");
    },
    async fulfill(group) {
      const result = await graphql<{ fulfillmentCreate: { fulfillment: { id: string; status: string } | null; userErrors: unknown[] } }>(HANDOFF_FULFILLMENT_MUTATION, fulfillmentVariables(group));
      const payload = result.fulfillmentCreate;
      if (payload.userErrors.length || !payload.fulfillment || !/^gid:\/\/shopify\/Fulfillment\/\d+$/.test(payload.fulfillment.id) || payload.fulfillment.status !== "SUCCESS") throw new Error("HANDOFF_FULFILLMENT_FAILED");
      return payload.fulfillment.id;
    },
  };
}
export async function orderHandoffLink(orderGid: string): Promise<string | null> {
  const deps = handoffDeps();
  // Default-off deployment makes no additional calls in the existing order worker.
  if (!deps.config.enabled || !deps.config.copyApproved) return null;
  const url = signedHandoffUrl(deps.config, orderGid);
  const order = await deps.fetchOrder(orderGid.replace(/^gid:\/\/shopify\/Order\//, ""));
  if (!order || order.id !== orderGid || order.blocked || !order.paid || order.cancelled || order.refunded || !order.hasShipping || !order.groups.length || (deps.config.testOnly && !order.test)) return null;
  return url;
}
