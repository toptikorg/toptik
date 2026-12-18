export const galleryIntro = [
  "גלריית טופ תיק מיועדת למי שמשווה מזוודות, טרולי ותיקי נסיעות לפני קנייה. בגלריה אפשר לבחון תמונות מזוויות שונות, להשוות צבעים ודגמים, ולבדוק מידות חיצוניות, משקל, נפח וחלוקה פנימית. בין המותגים בגלריה: סמסונייט, בריקס, מנדרינה דאק ואמריקן טוריסטר.",
  "במגזין תוכלו לבדוק מה ההבדל בין מזוודה קשיחה לרכה, מה משתנה כשפותחים את רוכסן ההרחבה ואיך מודדים טרולי כולל גלגלים וידיות. התחילו במידה שמופיעה בכרטיס הטיסה שלכם, השוו את המפרטים, ואז עברו לעמוד הדגם המדויק בחנות.",
  "הגלריה והמגזין מספקים מידע והשוואות לפני קנייה. המחירים, המלאי, הזמנת המוצרים ואפשרויות המשלוח והאיסוף מופיעים בחנות הרשמית של טופ תיק. אם תרצו לראות מוצר בחנות פיזית, בדקו זמינות מול הסניף לפני הגעה.",
] as const;

export const shopTrustLinks = [
  { href: "https://www.toptik.co.il/pages/%D7%90%D7%95%D7%93%D7%95%D7%AA", label: "אודות טופ תיק" },
  { href: "https://www.toptik.co.il/pages/contact", label: "סניפים ושירות לקוחות" },
  { href: "https://www.toptik.co.il/policies/privacy-policy", label: "מדיניות פרטיות" },
] as const;

export const galleryMainLinks = [
  { href: "/carousel", label: "גלריית הדגמים" },
  { href: "/journal", label: "מגזין ומדריכי קנייה" },
  { href: "/videos", label: "סרטוני מוצרים" },
  { href: "https://www.toptik.co.il/", label: "החנות הרשמית של טופ תיק" },
  ...shopTrustLinks,
] as const;

const landingOrigin = "https://landing.toptik.co.il";

export function galleryHomeMarkdown() {
  return [
    "# גלריית טופ תיק: מזוודות, טרולי ותיקי נסיעות",
    ...galleryIntro,
    "## לאן ממשיכים?",
    ...galleryMainLinks.map(({ href, label }) => `- [${label}](${new URL(href, landingOrigin).href})`),
  ].join("\n\n") + "\n";
}

export function acceptsGalleryMarkdown(accept: string) {
  const preferences = new Map<string, number>();
  for (const choice of accept.toLowerCase().split(",")) {
    const [type, ...parameters] = choice.trim().split(";");
    const q = parameters.map(v => v.trim()).find(v => v.startsWith("q="));
    const weight = q ? Number(q.slice(2)) : 1;
    if (Number.isFinite(weight) && weight >= 0 && weight <= 1) {
      preferences.set(type.trim(), weight);
    }
  }
  const markdown = preferences.get("text/markdown") ?? 0;
  return markdown > 0 && markdown >= (preferences.get("text/html") ?? 0);
}
