import Link from "next/link";

/** The Bellagio 70.5 close-up film. The watch page owns the video's search data. */
export function BellagioFilm({ heading, text }: { heading: string; text: string }) {
  return <section>
    <h2>{heading}</h2>
    <p>{text}</p>
    <video controls playsInline preload="none" width={1080} height={1920} poster="/videos/07-bellagio-suitcase.webp"
      aria-label="מזוודת Bric’s Bellagio קרם מקרוב: פינות עור, ידית, מנעול, גלגלים ופנים"
      style={{ width: "auto", height: "auto", maxWidth: "100%", maxHeight: "70vh", marginInline: "auto", borderRadius: 12, display: "block" }}>
      <source src="/videos/07-bellagio-suitcase.mp4" type="video/mp4" />
      <track kind="captions" srcLang="he" label="עברית" src="/videos/07-bellagio-suitcase.he.vtt" />
    </video>
    <p><Link href="/videos/brics-bellagio-suitcase-close-up">לעמוד הסרטון, עם המידות והקישור לדגם</Link></p>
  </section>;
}
