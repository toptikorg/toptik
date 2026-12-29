import Image from "next/image";
import type { CarouselItem } from "@/lib/carousel/types";
import { bellagioLifestyleItems } from "@/lib/carousel/bellagio-lifestyle";
import { purchaseUrlFor } from "@/lib/carousel/purchase-links";

export function BellagioLifestyle({ payload }: {
  payload: { items: CarouselItem[]; visibleProductHandles?: string[] } | null;
}) {
  if (!payload?.visibleProductHandles) return null;
  const products = bellagioLifestyleItems(payload.items, payload.visibleProductHandles);
  if (!products) return null;
  const links = products.map(({ label, item }) => ({
    label, href: purchaseUrlFor(item.catalogNumber, item.shopifyLink),
  }));
  if (links.some(link => !link.href)) return null;
  return (
    <section dir="rtl" aria-labelledby="bellagio-lifestyle-heading"
      style={{ padding: "28px max(5%, 18px)", background: "#f5f2ed", color: "#252220" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(300px,100%),1fr))", gap: 24, maxWidth: 1100, marginInline: "auto", alignItems: "center" }}>
        <figure style={{ margin: 0 }}>
          <Image src="/images/editorial/brics-bellagio-cream-lifestyle.png" width={1536} height={1024}
            sizes="(max-width: 680px) 90vw, 50vw" loading="lazy"
            alt="אישה עם תיק צד Bellagio Legacy על הכתף אוחזת בידית מזוודת Bellagio קרם, ולפניה טרולי קטן תואם."
            style={{ width: "100%", height: "auto", borderRadius: 12 }} />
          <figcaption style={{ marginBlockStart: 6, fontSize: "0.875rem", color: "#56504a" }}>המחשת אווירה שנוצרה בבינה מלאכותית. תמונות המוצר המקוריות מופיעות בדפי הדגמים.</figcaption>
        </figure>
        <div>
          <h2 id="bellagio-lifestyle-heading" style={{ fontSize: "1.5rem", fontWeight: 700, marginBlockEnd: 12 }}>Bric’s Bellagio בקרם: שלושה פריטים תואמים לנסיעה</h2>
          <p>מזוודה, טרולי ותיק צד תואם, עם גימורי עור בגוון חום. כל פריט נמכר בנפרד. בדפי המוצרים תוכלו לראות את התמונות, המפרט והמחיר.</p>
          <ul style={{ display: "grid", gap: 8, marginBlockStart: 16 }}>
            {links.map(link => (
              <li key={link.label}>
                <a href={link.href!} style={{ display: "flex", alignItems: "center", minHeight: 44, color: "#302923", textDecoration: "underline", fontWeight: 600 }}>
                  {link.label} בחנות <span aria-hidden="true"> ←</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
