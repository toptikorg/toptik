import Link from "next/link";

const films = [
  {
    "slug": "samsonite-intuo-55-vs-easy-access",
    "file": "01-intuo-vs-upscape",
    "title": "מה משתנה כשפותחים את ההרחבה בטרולי 55 ס״מ?",
    "tip": "הסרטון מציג את המראה של סדרות Intuo ו־Upscape. קישורי הקנייה כאן מובילים לגרסאות Easy Access עם תא קדמי, בעומק 23 ס״מ במצב סגור ו־26 ס״מ בהרחבה. אם המחשב נוסע איתכם, בדקו בתמונות ובמפרט של הגרסה המקושרת איך התא הקדמי נפתח. גם כשהגובה נשאר זהה, מדדו את העומק לאחר האריזה והשוו למידות שמותרות בכרטיס שלכם.",
    "gallery": "חפשו בתמונות את הרוכסן שמקיף את התא הקדמי. בדקו לאיזה צד התא נפתח והיכן תניחו את המטען כדי שלא יפריע לשליפת המחשב.",
    "products": [
      {
        "title": "Intuo 55 Easy Access בצבע ליים",
        "href": "https://www.toptik.co.il/products/samsonite-intuo-55-easy-access-lime-kl974005"
      },
      {
        "title": "Upscape 55 Easy Access בירוק",
        "href": "https://www.toptik.co.il/products/samsonite-upscape-55-easy-access-climbing-ivy-kj114007"
      }
    ],
    "guide": "https://www.toptik.co.il/blogs/%D7%9E%D7%93%D7%A8%D7%99%D7%9B%D7%99%D7%9D/%D7%98%D7%A8%D7%95%D7%9C%D7%99-%D7%A1%D7%9E%D7%A1%D7%95%D7%A0%D7%99%D7%99%D7%98-55-%D7%A1%D7%9E-easy-access-%D7%90%D7%95-%D7%9E%D7%AA%D7%A8%D7%97%D7%91"
  },
  {
    "slug": "samsonite-laptop-backpacks-pro-dlx-6-vs-biz2go-vs-guardit",
    "file": "03-pro-dlx",
    "title": "כמה מקום מוסיפה הרחבה לתיק מחשב?",
    "tip": "בדגם השחור שבסרטון הנפח גדל מ 21 ל 26 ליטר והעומק גדל מ 15 ל 21 ס״מ. אם אתם מניחים את התיק מתחת לשולחן או בתא אחסון, מדדו תחילה את המקום הפנוי. מחשב בגודל עד 15.6 אינץ׳ הוא נקודת התחלה לבדיקה. השוו גם את רוחב המחשב עם הכיסוי לפתח התא.",
    "gallery": "הסתכלו על תמונת הצד של התיק. אם אתם עוברים בין משרד לרכבת, בדקו איזה כיס נשאר נגיש כשהתיק עומד לצדכם והיכן ישב המטען כשהתא הראשי מלא.",
    "products": [
      {
        "title": "תיק מחשב שחור של סמסונייט בגודל 15.6 אינץ׳",
        "href": "https://www.toptik.co.il/products/km209008"
      }
    ],
    "guide": "https://www.toptik.co.il/blogs/%D7%9E%D7%93%D7%A8%D7%99%D7%9B%D7%99%D7%9D/%D7%AA%D7%99%D7%A7-%D7%92%D7%91-%D7%9C%D7%9E%D7%97%D7%A9%D7%91-%D7%9C%D7%98%D7%99%D7%A1%D7%94-%D7%95%D7%9C%D7%A2%D7%91%D7%95%D7%93%D7%94"
  }
] as const;

export function SamsoniteFilms({ slug }: { slug?: string }) {
  const matches = films.filter(item => !slug || item.slug === slug);
  if (!matches.length) return null;
  return <div dir="rtl" style={{ textAlign: "right", lineHeight: 1.8, maxWidth: 960, margin: "24px auto", paddingInline: 16 }}>
    {matches.map(item => <section key={item.slug} id={item.file} style={{ marginBlock: 28 }}>
      <h2 style={{ fontSize: "1.35rem", fontWeight: 700 }}>{item.title}</h2>
      <p>{slug ? item.tip : item.gallery}</p>
      <video controls playsInline preload="none" {...(!slug && { loading: "lazy", width: 1080, height: 1920 })} poster={`/videos/${item.file}.webp`} aria-label={item.title}
        style={{ display: "block", width: "100%", maxHeight: "55vh", marginBlock: 12, background: "#151515" }}>
        <source src={`/videos/${item.file}.mp4`} type="video/mp4" />
        <track default kind="captions" srcLang="he" label="עברית" src={`/videos/${item.file}.he.vtt`} />
      </video>
      <ul>{item.products.map(product => <li key={product.href}><a style={{ textDecoration: "underline" }} href={product.href}>{product.title} בחנות</a>{item.file === "01-intuo-vs-upscape" && <span>, עומק 23 ס״מ סגור ו־26 ס״מ בהרחבה</span>}</li>)}</ul>
      {item.file === "01-intuo-vs-upscape" && <p>מגבלת עומק של 20 ס״מ? <Link href="/journal/samsonite-carry-on-55-sku-dimensions" style={{ textDecoration: "underline" }}>השוו את דגמי ה־20 ס״מ</Link>.</p>}
      <p><a style={{ textDecoration: "underline" }} href={item.guide}>למדריך הקנייה בחנות</a> · <Link style={{ textDecoration: "underline" }} href={slug ? "/carousel#" + item.file : "/journal/" + item.slug}>{slug ? "לתצוגת הדגמים בגלריה" : "להשוואת הדגמים במגזין"}</Link></p>
    </section>)}
  </div>;
}
