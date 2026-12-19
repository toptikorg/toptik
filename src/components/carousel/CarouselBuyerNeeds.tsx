import { selectBuyerNeeds } from "@/lib/carousel/buyer-needs";
import type { CarouselPayload } from "@/lib/carousel/types";

export function CarouselBuyerNeeds({ payload }: { payload: CarouselPayload | null }) {
  const groups = payload ? selectBuyerNeeds(payload) : [];
  if (!groups.length) return null;

  return (
    <section dir="rtl" aria-labelledby="carousel-buyer-needs" data-carousel-buyer-needs=""
      style={{ textAlign: "right", background: "#f5f2ed", color: "#252220", padding: "24px max(5%, 18px)", lineHeight: 1.8 }}>
      <h2 id="carousel-buyer-needs" style={{ fontSize: "1.5rem", fontWeight: 700 }}>בחרו לפי מה שאתם צריכים</h2>
      {groups.map(({ title, guide, guideTitle, products }, index) => (
        <section key={guide} aria-labelledby={`carousel-need-${index}`} style={{ marginBlock: 22 }}>
          <h3 id={`carousel-need-${index}`} style={{ fontSize: "1.125rem", fontWeight: 700 }}>{title}</h3>
          <ul style={{ listStyle: "disc", paddingInlineStart: 20 }}>
            {products.map((product) => (
              <li key={product.sku} data-need-product={product.sku} style={{ marginBlock: 10 }}>
                <a href={product.href} style={{ fontWeight: 700, textDecoration: "underline" }}>{product.title}</a>
                <p>{product.description}</p>
                {product.dimensionsCm && (
                  <p data-a4-comparison="">מידות חיצוניות: <bdi dir="ltr">{product.dimensionsCm}</bdi> ס״מ. דף A4: <bdi dir="ltr">21×29.7</bdi> ס״מ.</p>
                )}
              </li>
            ))}
          </ul>
          <a href={guide} style={{ textDecoration: "underline" }}>{guideTitle}</a>
        </section>
      ))}
    </section>
  );
}
