import { ReaderGuideIndex } from "@/lib/editorial/reader-guides";
import { SamsoniteFilms } from "@/lib/editorial/SamsoniteFilms";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import CarouselPageClient from "./CarouselPageClient";
import { firstPagePreload } from "@/lib/carousel/first-page-request";
import { preload } from "react-dom";
import { getFirstGalleryImageHint } from "@/lib/carousel/first-image-hint";
import { COMPACT_CARD_MEDIA } from "@/lib/carousel/trim-src";
import { GalleryContentSections } from "@/components/carousel/GalleryContentSections";
import { CarouselStoreIndex } from "@/components/carousel/CarouselStoreIndex";
import { CarouselBuyerNeeds } from "@/components/carousel/CarouselBuyerNeeds";
import { BellagioLifestyle } from "@/components/carousel/BellagioLifestyle";
import { SecridFinishComparison } from "@/components/carousel/SecridFinishComparison";
import { getPublicCarouselPayload } from "@/lib/carousel/public-payload";
import { isUnavailableCarouselPayload } from "@/lib/carousel/fallback-data";
import { isCarouselEnabled } from "@/lib/carousel/feature-flag";
import {
  CAROUSEL_DESCRIPTION,
  CAROUSEL_PATH,
  CAROUSEL_TITLE,
  SITE_NAME,
  absoluteUrl,
} from "@/lib/seo/site";
import { carouselStructuredData, jsonLdString } from "@/lib/seo/structured-data";
import "./gallery-fonts.css";

// The server-rendered store index below reads the live catalog; refresh it
// every five minutes so the crawlable list follows catalog changes.
export const revalidate = 300;

// Tal explicitly reopened gallery indexing on 2026-12-13.
export const metadata: Metadata = {
  robots: { index: true, follow: true },
  title: CAROUSEL_TITLE,
  description: CAROUSEL_DESCRIPTION,
  alternates: { canonical: CAROUSEL_PATH },
  openGraph: {
    type: "website",
    locale: "he_IL",
    siteName: SITE_NAME,
    title: CAROUSEL_TITLE,
    description: CAROUSEL_DESCRIPTION,
    url: absoluteUrl(CAROUSEL_PATH),
  },
  twitter: {
    card: "summary",
    title: CAROUSEL_TITLE,
    description: CAROUSEL_DESCRIPTION,
  },
};

export default async function CarouselPage() {
  if (!isCarouselEnabled()) {
    redirect("/");
  }

  const catalogRequest = getPublicCarouselPayload().catch((error) => {
    console.error("Carousel public catalog failed", error);
    return null;
  });
  const firstImage = await getFirstGalleryImageHint();
  if (firstImage) {
    preload(firstImage.regular, { as: "image", fetchPriority: "high", media: firstImage.compact ? `not all and ${COMPACT_CARD_MEDIA}` : undefined });
    if (firstImage.compact) preload(firstImage.compact, { as: "image", fetchPriority: "high", media: COMPACT_CARD_MEDIA });
  }

  const payload = await catalogRequest;
  const catalog = payload && !isUnavailableCarouselPayload(payload) ? payload : null;

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: firstPagePreload }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(carouselStructuredData()) }}
      />
      <CarouselPageClient />
      <GalleryContentSections />
      <BellagioLifestyle payload={catalog} />
      <CarouselBuyerNeeds payload={catalog} />
      <SecridFinishComparison />
      <SamsoniteFilms />
      <ReaderGuideIndex section="gallery" />
      <nav dir="rtl" aria-labelledby="choose-by-use" style={{ textAlign: "right", background: "#f5f2ed", color: "#252220", padding: "24px max(5%, 18px)", lineHeight: 1.9 }}>
        <h2 id="choose-by-use">איך בוחרים מזוודה או תיק לנסיעה?</h2>
        <p>לעלייה למטוס, השוו את המידות החיצוניות של הטרולי למידות שמותרות בכרטיס הטיסה שלכם. נוסעים עם מחשב? בדקו אם יש לו תא נפרד שאפשר לפתוח בלי לפתוח את כל התיק.</p>
        <ul style={{ listStyle: "disc", paddingInlineStart: 20, textDecoration: "underline" }}>
          <li><Link href="/journal/suitcase-types-compared">מה ההבדלים בין סוגי המזוודות?</Link></li>
          <li><Link href="/journal/lightweight-suitcases-brand-comparison">איזו מזוודה גדולה היא הקלה ביותר?</Link></li>
          <li><Link href="/journal/brics-bellagio-legacy-cream-inside">איך נראית החלוקה הפנימית במזוודת בריקס בלג׳יו?</Link></li>
          <li><Link href="/journal/samsonite-hard-vs-soft-intuo-vs-urbify">מזוודה קשיחה או רכה של סמסונייט?</Link></li>
          <li><Link href="/journal/mandarina-duck-suitcases-comparison">השוואת מזוודות מנדרינה דאק לפי סוג הנסיעה</Link></li>
          <li><Link href="/journal/one-bag-work-to-weekend">בחירת תיק לעבודה ולסוף השבוע</Link></li>
        </ul>
      </nav>
      <section aria-label="סרטוני TopTik" dir="rtl" style={{ textAlign: "center", padding: "28px 18px", background: "#f5f2ed", color: "#252220" }}>
        <h2 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: 8 }}>איך נראים התיקים והמזוודות מבפנים?</h2>
        <p style={{ marginBottom: 12 }}>צפו בפתיחת התאים ובהרחבת המזוודות לפני שתבחרו דגם.</p>
        <Link href="/videos" style={{ display: "inline-block", padding: "12px 20px", background: "#1d2626", color: "#fff", fontWeight: 700 }}>לגלריית הסרטונים</Link>
      </section>
      <CarouselStoreIndex payload={catalog} />
      <footer className="carousel-footer-links" aria-label="קישורי שירות בגלריה" dir="rtl">
        <Link href="/accessibility">הצהרת נגישות</Link>
        <Link className="carousel-footer-home" href="https://www.toptik.co.il/">חזרה לחנות</Link>
        <nav className="carousel-social-links" aria-label="עקבו אחרינו">
          <span>עקבו אחרינו</span>
          <a href="https://www.facebook.com/TopTik.il/">פייסבוק</a>
          <a href="https://www.instagram.com/toptikltd/">אינסטגרם</a>
          <a href="https://www.youtube.com/user/MandarinaDuck09">יוטיוב</a>
        </nav>
      </footer>
    </>
  );
}
