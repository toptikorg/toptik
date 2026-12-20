import type { Metadata } from "next";
import { galleryVideos } from "@/lib/video-gallery";
import { VideoCard } from "@/components/video-gallery/VideoCard";
import { VideoHeader } from "@/components/video-gallery/VideoHeader";
import styles from "@/components/video-gallery/VideoGallery.module.css";

const copy = {
  title: "מזוודות, תיקים ומטריות בסרטונים קצרים | טופ תיק",
  description: "צפו במזוודת יוקרה של בריקס מקרוב, בתא הקדמי של טרולי סמסונייט ובמטרייה מתקפלת של קנירפס. מכל סרטון אפשר להמשיך לבחירה בחנות טופ תיק.",
};

export const metadata: Metadata = {
  ...copy,
  openGraph: { ...copy, type: "website", locale: "he_IL", siteName: "TopTik", url: "/videos" },
  twitter: { ...copy, card: "summary" },
  robots: { index: true, follow: true },
  alternates: { canonical: "/videos" },
};

export default function VideosPage() {
  return (
    <main className={styles.shell}>
      <VideoHeader />
      <div className={styles.hero}>
        <p className={styles.eyebrow}>TOPTIK VIDEO</p>
        <h1>סרטוני מזוודות, תיקים ומטריות</h1>
        <p>היכרות עם מזוודות, תיקים ומטריות לדרך, עם תמונות מוצר וקישורים לבחירת הדגם בחנות.</p>
        <p>מחפשים את הדגם הבא לנסיעה? גלו את מבחר ה<a href="https://www.toptik.co.il/collections/מזוודות">מזוודות</a> בחנות TopTik.</p>
      </div>
      <section className={styles.grid} aria-label="סרטוני מזוודות, תיקים ומטריות">
        {galleryVideos.map((video) => <VideoCard key={video.slug} video={video} />)}
      </section>
      <footer className={styles.footer}>משלוח חינם לכל הארץ · <a href="https://www.toptik.co.il/">לחנות TopTik</a></footer>
    </main>
  );
}
