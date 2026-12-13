import Link from "next/link";


export function KnirpsFit({ gallery = false }: { gallery?: boolean }) {
  return <section dir="rtl" style={{ textAlign: "right", lineHeight: 1.8, marginBlock: 24 }}>
    <h2>{gallery ? "מה רואים כשהמטרייה סגורה ופתוחה?" : "איזו מטריית Knirps תיכנס לתיק קטן?"}</h2>
    <p>{gallery
      ? "בתמונה של מטרייה פתוחה קשה להעריך כמה מקום היא תתפוס בתיק. בסרטון חפשו את הצורה השטוחה של הדגם האדום כשהוא מקופל. אחר כך השוו את אורך המטרייה לפתח התא בתיק שלכם."
      : "סמנו על דף שתי נקודות במרחק 21 ס״מ והכניסו אותו לתא לצד הארנק. אם הרוכסן לא נסגר, בדקו תא אחר. הבדיקה מדמה את אורך המטרייה בלבד, לכן השאירו מקום גם לידית ולבד המקופל."}</p>
    <video controls playsInline preload="none" poster="/videos/04-knirps-city.webp"
      aria-label="מטריית קנירפס אדומה בעיר, פתוחה ומקופלת"
      style={{ width: "100%", maxHeight: "60vh", background: "#171717", display: "block" }}>
      <source src="/videos/04-knirps-city.mp4" type="video/mp4" />
      <track default kind="captions" srcLang="he" label="עברית" src="/videos/04-knirps-city.he.vtt" />
    </video>
    <p>בסרטון מופיעה <a href="https://www.toptik.co.il/products/knirps-00501501">מטריית US.050 האדומה</a>. אורכה המקופל 21 ס״מ ומשקלה 115 גרם.</p>
    <p>אם אתם הולכים יחד, החופה של <a href="https://www.toptik.co.il/products/knirps-74001000">מטריית A.400 השחורה</a> רחבה יותר. הקוטר שלה 126 ס״מ לעומת 90 ס״מ. בתיק היא תדרוש עוד 17 ס״מ לאורך ותוסיף 395 גרם לעומת הדגם האדום.</p>
    <p><a href="https://www.toptik.co.il/blogs/%D7%9E%D7%93%D7%A8%D7%99%D7%9B%D7%99%D7%9D/knirps-compact-or-wide-umbrella-guide">להשוואת המידות וצורות הפתיחה בחנות</a> · <Link href={gallery ? "/journal/knirps-umbrella-for-daily-bag" : "/knirps"}>{gallery ? "למדריך הבחירה במגזין" : "לצבעים ולדגמים בגלריה"}</Link></p>
  </section>;
}
