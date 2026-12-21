import Image from "next/image";
import Link from "next/link";

const finishes = [
  {
    "name": "Original Black",
    "note": "עור חלק במראה קלאסי.",
    "url": "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/secrid-m-black.jpg?v=1797839174",
    "width": 1200,
    "height": 1440,
    "href": "https://www.toptik.co.il/products/secrid-miniwallet-original-black"
  },
  {
    "name": "Matte Black",
    "note": "גימור מט למי שמעדיף מראה בלי ברק בולט.",
    "url": "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/secrid-mm-black.jpg?v=1797839179",
    "width": 1200,
    "height": 1439,
    "href": "https://www.toptik.co.il/products/secrid-miniwallet-matte-black"
  },
  {
    "name": "Crisple Black",
    "note": "טקסטורה מוטבעת שאפשר לראות ולהרגיש.",
    "url": "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/secrid-mc-crisple-black.jpg?v=1797839178",
    "width": 1200,
    "height": 1440,
    "href": "https://www.toptik.co.il/products/secrid-miniwallet-crisple-black"
  }
];

export function SecridFinishComparison() {
  return (
    <section dir="rtl" aria-labelledby="secrid-finishes" style={{ padding: "28px max(5%, 18px)", background: "#f5f2ed", color: "#252220" }}>
      <h2 id="secrid-finishes">שלושה ארנקי Secrid שחורים: מה ההבדל בגימור?</h2>
      <p>שלושתם Miniwallet עם כפתור סגירה ומנגנון שליפה. ההבדל כאן הוא בגימור החיצוני, לא במספר הכרטיסים.</p>
      <ul style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(190px, 100%), 1fr))", gap: "18px", marginBlock: "16px" }}>
        {finishes.map((finish) => (
          <li key={finish.name}>
            <Image src={finish.url} width={finish.width} height={finish.height} alt={`Secrid Miniwallet ${finish.name}, מבט חיצוני`} sizes="(max-width: 600px) 90vw, 24vw" style={{ width: "100%", height: "auto", maxWidth: 200 }} />
            <h3><bdi>{finish.name}</bdi></h3>
            <p>{finish.note}</p>
            <a href={finish.href} style={{ textDecoration: "underline" }}>לתמונות הפנים ולקנייה: <bdi>{finish.name}</bdi></a>
          </li>
        ))}
      </ul>
      <p><Link href="/journal/secrid-rfid-cardprotector" style={{ textDecoration: "underline" }}>מה הגנת RFID של הארנק מכסה?</Link></p>
    </section>
  );
}
