import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export type HandoffConfig = { enabled: boolean; copyApproved: boolean; testOnly: boolean; secret: string; shop: string; origin: string };
export type ShippingGroup = { locationId: string; orders: Array<{ fulfillmentOrderId: string; fulfillmentOrderLineItems: Array<{ id: string; quantity: number }> }> };
export type HandoffOrder = { id: string; name: string; customerName: string; test: boolean; paid: boolean; cancelled: boolean; refunded: boolean; hasShipping: boolean; groups: ShippingGroup[]; blocked: boolean };
export type HandoffRecord = { state: "processing" | "complete" | "uncertain"; fulfillment_ids: string[] };
export type HandoffDeps = {
  config: HandoffConfig; now: () => number;
  fetchOrder: (id: string) => Promise<HandoffOrder | null>;
  read: (id: string) => Promise<HandoffRecord | null>;
  claim: (id: string) => Promise<string | null>;
  save: (id: string, claim: string, record: HandoffRecord) => Promise<void>;
  fulfill: (group: ShippingGroup) => Promise<string>;
};
const DAY = 86400;
const validId = (id: string) => /^[1-9]\d{0,24}$/.test(id);
function validConfig(c: HandoffConfig) {
  return c.secret.length >= 32 && /^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(c.shop) && c.origin === "https://landing.toptik.co.il";
}
function mac(c: HandoffConfig, text: string) { return createHmac("sha256", c.secret).update(`toptik-handoff-v1\n${c.shop}\n${text}`).digest("hex"); }
function equal(a: string, b: string) { return /^[a-f0-9]{64}$/.test(a) && timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex")); }
export function signedHandoffUrl(c: HandoffConfig, orderId: string, now = Date.now()) {
  const id = orderId.replace(/^gid:\/\/shopify\/Order\//, "");
  if (!c.enabled || !c.copyApproved) return null;
  if (!validConfig(c) || !validId(id)) throw new Error("HANDOFF_CONFIG_INVALID");
  const issued = Math.floor(now / 1000).toString();
  return `${c.origin}/shipped?order=${id}&issued=${issued}&signature=${mac(c, `view\n${id}\n${issued}`)}`;
}
function parseLink(params: URLSearchParams, c: HandoffConfig, now: number) {
  const id = params.get("order") || "", issued = params.get("issued") || "", signature = params.get("signature") || "";
  if (!["order", "issued", "signature"].every(k => params.getAll(k).length === 1)) return null;
  if (!validConfig(c) || !validId(id) || !/^\d{10}$/.test(issued)) return null;
  const age = Math.floor(now / 1000) - Number(issued);
  if (age < -60 || age > 30 * DAY || !equal(signature, mac(c, `view\n${id}\n${issued}`))) return null;
  return { id, issued, signature };
}
function digest(order: HandoffOrder) { return createHash("sha256").update(JSON.stringify(order.groups)).digest("hex"); }
function escape(value: string) { return value.replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!); }
export function handoffHtml(title: string, detail: string, form = "") {
  return `<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><title>טופ תיק | מסירה לדואר</title><style>body{margin:0;background:#f5f2eb;color:#202020;font:22px/1.65 Arial,sans-serif;text-align:right}main{max-width:520px;margin:32px auto;padding:26px;background:white;border-radius:16px;box-sizing:border-box}h1{font-size:30px}button{width:100%;min-height:76px;border:0;border-radius:12px;background:#222;color:#fff;font:bold 25px Arial,sans-serif;padding:18px;cursor:pointer}p{overflow-wrap:anywhere}@media(max-width:580px){main{margin:16px 12px;padding:22px}}small{font-size:18px;color:#555}</style><main><strong>טופ תיק</strong><h1>${escape(title)}</h1><p>${escape(detail)}</p>${form}</main></html>`;
}
function response(title: string, detail: string, status = 200, form = "") {
  return new Response(handoffHtml(title, detail, form), { status, headers: {
    "content-type": "text/html; charset=utf-8", "cache-control": "private, no-store, max-age=0", "referrer-policy": "no-referrer",
    "x-robots-tag": "noindex, nofollow, noarchive", "x-frame-options": "DENY", "x-content-type-options": "nosniff",
    "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
  } });
}
const invalid = () => response("הקישור אינו זמין", "יש לפתוח את הקישור מתוך מייל ההזמנה. אם צריך, אפשר לפנות לטל.", 403);
const pending = () => response("הדיווח כבר בטיפול", "אין צורך ללחוץ שוב. אם לא מופיע אישור, יש לפנות לטל כדי לבדוק את הרישום.", 202);
const completed = () => response("כבר נרשם", "המסירה לדואר כבר נרשמה עבור הזמנה זו. תודה, אין צורך בפעולה נוספת.");
function eligible(order: HandoffOrder, c: HandoffConfig) { return order.paid && !order.cancelled && !order.refunded && (!c.testOnly || order.test) && !order.blocked; }

export async function handoffRequest(request: Request, deps: HandoffDeps): Promise<Response> {
  const { config: c } = deps;
  if (!c.enabled || !c.copyApproved || !validConfig(c)) return response("האפשרות עדיין אינה פעילה", "לא בוצע שום שינוי בהזמנה.", 503);
  let id: string | null = null, claim: string | null = null;
  const ids: string[] = [];
  try {
    const url = new URL(request.url);
    if (request.method !== "GET" && request.method !== "POST") return response("פעולה לא נתמכת", "לא בוצע שינוי.", 405);
    let params = url.searchParams;
    if (request.method === "POST") {
      if (request.headers.get("origin") !== c.origin || request.headers.get("sec-fetch-site") === "cross-site") return invalid();
      if (!/^application\/x-www-form-urlencoded(?:;|$)/i.test(request.headers.get("content-type") || "")) return invalid();
      if (Number(request.headers.get("content-length") || 0) > 4096) return invalid();
      const body = await request.text(); if (Buffer.byteLength(body) > 4096) return invalid();
      params = new URLSearchParams(body);
    }
    const link = parseLink(params, c, deps.now()); if (!link) return invalid(); id = link.id;
    if (request.method === "POST") {
      const expires = params.get("expires") || "", plan = params.get("plan") || "", approval = params.get("approval") || "";
      if (!["expires", "plan", "approval", "confirm"].every(k => params.getAll(k).length === 1) || params.get("confirm") !== "yes") return invalid();
      const remaining = Number(expires) - Math.floor(deps.now() / 1000);
      if (!/^\d{10}$/.test(expires) || !/^[a-f0-9]{64}$/.test(plan) || remaining < 0 || remaining > 900 || !equal(approval, mac(c, `confirm\n${id}\n${link.signature}\n${expires}\n${plan}`))) return invalid();
    }
    // Validation precedes every privileged read. GET never claims or writes.
    const order = await deps.fetchOrder(id);
    if (!order || order.id !== `gid://shopify/Order/${id}` || !eligible(order, c)) return response("נדרשת בדיקה של טל", "הזמנה זו אינה זמינה לרישום משלוח באמצעות הכפתור. לא בוצע שינוי.", 409);
    if (!order.hasShipping) return response("זו הזמנה ללא משלוח בדואר", "אין צורך לדווח על מסירה לדואר עבור פריטי איסוף עצמי.", 409);
    if (!order.groups.length) return completed();
    const existing = await deps.read(id);
    if (existing) return existing.state === "complete" ? completed() : pending();
    const plan = digest(order);
    if (request.method === "GET") {
      const expires = String(Math.floor(deps.now() / 1000) + 900);
      const fields = { order: id, issued: link.issued, signature: link.signature, expires, plan, approval: mac(c, `confirm\n${id}\n${link.signature}\n${expires}\n${plan}`) };
      const inputs = Object.entries(fields).map(([k, v]) => `<input type="hidden" name="${k}" value="${escape(v)}">`).join("");
      return response(`הזמנה ${order.name}`, `עבור ${order.customerName}`, 200, `<p>האם מסרת לדואר את כל הפריטים שבמשלוח בהזמנה הזו?</p><form method="post" action="/shipped">${inputs}<button type="submit" name="confirm" value="yes">כן, מסרתי לדואר</button></form><p><small>יש ללחוץ רק אחרי המסירה בדואר. פריטי איסוף עצמי אינם נכללים.</small></p>`);
    }
    if (params.get("plan") !== plan) return response("ההזמנה עודכנה", "יש לפתוח שוב את הקישור מהמייל ולבדוק לפני אישור המסירה.", 409);
    claim = await deps.claim(id); if (!claim) return pending();
    const fresh = await deps.fetchOrder(id);
    if (!fresh || fresh.id !== order.id || !eligible(fresh, c) || digest(fresh) !== plan) throw new Error("HANDOFF_ORDER_CHANGED");
    // A timeout/crash never releases this claim automatically: the provider may
    // have completed the shipment and sent an email even if its reply was lost.
    for (const group of order.groups) {
      ids.push(await deps.fulfill(group));
      await deps.save(id, claim, { state: "processing", fulfillment_ids: [...ids] });
    }
    await deps.save(id, claim, { state: "complete", fulfillment_ids: ids });
    return response("המסירה לדואר נרשמה", "תודה! ההזמנה עודכנה והמערכת התבקשה לשלוח ללקוח הודעת משלוח. אין צורך בפעולה נוספת.");
  } catch {
    if (id && claim) await deps.save(id, claim, { state: "uncertain", fulfillment_ids: ids }).catch(() => {});
    return response("צריך לבדוק את הרישום", "כדי למנוע דיווח כפול, אין ללחוץ שוב. יש לפנות לטל לבדיקה. לא נשלח ניסיון נוסף באופן אוטומטי.", 503);
  }
}
