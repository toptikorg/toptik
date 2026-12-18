import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-2xl space-y-5 px-5 py-14 text-right leading-relaxed">
      <h1 className="text-3xl font-semibold">העמוד לא נמצא</h1>
      <p>ייתכן שהכתובת השתנתה. אפשר להמשיך להשוואת מוצרים בגלריה, למצוא מדריך במגזין או לעבור לחנות טופ תיק.</p>
      <ul className="space-y-2 underline underline-offset-4">
        <li><Link href="/">דף הבית של הגלריה</Link></li>
        <li><Link href="/carousel">גלריית הדגמים</Link></li>
        <li><Link href="/journal">מגזין ומדריכי קנייה</Link></li>
        <li><a href="https://www.toptik.co.il/">החנות של טופ תיק</a></li>
        <li><a href="/sitemap.xml">מפת האתר</a></li>
      </ul>
    </main>
  );
}
