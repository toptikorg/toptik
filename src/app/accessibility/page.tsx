import type { Metadata } from "next";
import Link from "next/link";
import { AccessibilityStatement } from "@/components/AccessibilityStatement";
import { AccessibilityWidget } from "@/components/AccessibilityWidget";

const copy = {
  title: "הצהרת נגישות",
  description: "איך מגדילים את הטקסט, מנווטים במקלדת ומקבלים עזרה בגלישה באתר טופ תיק? פרטי הנגישות באתר ובסניפים ודרכי יצירת קשר.",
};

export const metadata: Metadata = {
  ...copy,
  openGraph: { ...copy, type: "website", locale: "he_IL", siteName: "TopTik", url: "/accessibility" },
  twitter: { ...copy, card: "summary" },
  alternates: { canonical: "/accessibility" },
};

export default function AccessibilityPage() {
  return <main id="main-content" className="accessibility-page" dir="rtl">
    <nav aria-label="ניווט ראשי"><Link href="/carousel">לגלריית המוצרים</Link><Link href="/journal">למגזין</Link><Link href="/">לדף הבית</Link></nav>
    <h1>הצהרת נגישות</h1>
    <AccessibilityStatement />
    <AccessibilityWidget />
  </main>;
}
