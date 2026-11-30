export type VideoProduct = { name: string; url: string };
export type GalleryVideo = {
  slug: string;
  file: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  liveCopy: readonly string[];
  eyebrow: string;
  description: string;
  transcript: string;
  durationSeconds?: number;
  firstPublishedOn: string;
  collection?: { name: string; url: string };
  guide?: { name: string; url: string };
  products: readonly VideoProduct[];
};

export const galleryVideos: readonly GalleryVideo[] = [
  {
    slug: "sjt03-soldier-city",
    file: "05-sjt03-soldier",
    firstPublishedOn: "2026-11-30",
    durationSeconds: 18,
    title: "תיק סלינג Mandarina Duck SJT03 בצבע Soldier",
    seoTitle: "תיק סלינג מנדרינה דאק SJT03 ירוק זית: סרטון מוצר",
    seoDescription: "צפו בתיק הסלינג Mandarina Duck MD Urban SJT03 בצבע Soldier. תמונות מקוריות, רצועה וגב מרופדים וקישור למחיר ולרכישה בטופ תיק.",
    liveCopy: ["תיק סלינג מסדרת MD Urban בגוון ירוק זית.", "מק״ט P10SJT0306I, למחיר ולזמינות העדכניים בחנות."],
    eyebrow: "תיקי צד וסלינג",
    description: "סרטון מוצר של תיק הסלינג SJT03 בצבע Soldier, עם תמונות חזית, צד וגב. למידות, לפרטים, למחיר ולזמינות העדכניים ממשיכים לעמוד המוצר בטופ תיק.",
    transcript: "קונים באתר טופ תיק, או מגיעים לגן העיר, אבן גבירול שבעים ואחת.",
    collection: { name: "למבחר תיקי הצד והסלינג", url: "https://www.toptik.co.il/collections/side-bags" },
    guide: { name: "איך בוחרים תיק סלינג ליום בעיר?", url: "/journal/mandarina-duck-sjt03-soldier-daily-sling" },
    products: [{ name: "SJT03 בצבע ירוק זית Soldier", url: "https://www.toptik.co.il/products/%D7%AA%D7%99%D7%A7-%D7%A1%D7%9C%D7%99%D7%A0%D7%92-mandarina-duck-md-urban-sjt03-%D7%91%D7%A6%D7%91%D7%A2-%D7%99%D7%A8%D7%95%D7%A7-%D7%96%D7%99%D7%AA-soldier" }],
  },
  {
    slug: "knirps-umbrella-in-the-city",
    file: "04-knirps-city",
    firstPublishedOn: "2026-11-22",
    durationSeconds: 20,
    title: "מטריית Knirps מתקפלת ליום גשום בעיר",
    seoTitle: "מטרייה מתקפלת Knirps ליום בעיר",
    seoDescription: "מטריית קנירפס US.050 אדומה בתנועה בעיר ובתמונות פתוחות וסגורות. צפו בסרטון ובחרו מטרייה מתקפלת בחנות טופ תיק.",
    liveCopy: ["גשם בעיר, וקצת צבע בדרך.", "מטריית Knirps US.050 אדומה עם פתיחה ידנית."],
    eyebrow: "מטריות ליום יום",
    description: "מטרייה מתקפלת שאפשר לצרף לתיק היומי. בסרטון מופיעה Knirps US.050 באדום. למפרט, למחיר ולזמינות העדכניים עברו לעמוד המוצר בחנות.",
    transcript: "גשם בעיר, וקצת צבע בדרך. מטרייה מתקפלת של קנירפס, באתר טופ תיק.",
    collection: { name: "למבחר המטריות ולמדריכי הבחירה", url: "/knirps" },
    products: [{ name: "מטריית Knirps US.050 אדומה", url: "https://www.toptik.co.il/products/knirps-00501501" }],
  },
  {
    slug: "intuo-upscape",
    file: "01-intuo-vs-upscape",
    firstPublishedOn: "2026-11-06",
    title: "מזוודות סמסונייט Intuo ו־Upscape: טרולי 55 ס״מ לנסיעה",
    seoTitle: "מזוודות סמסונייט Intuo ו־Upscape: טרולי 55 ס״מ",
    seoDescription: "מחפשים מזוודה לנסיעת עבודה או לחופשה קצרה? הכירו בסרטון את דגמי סמסונייט Intuo ו־Upscape Easy Access בגודל 55 ס״מ, עם תא קדמי למחשב.",
    liveCopy: ["למי שמחפשים מזוודה לנסיעת עבודה או לחופשה קצרה.", "Samsonite Intuo Easy Access: מזוודה מתרחבת עם תא קדמי למחשב ולטאבלט.", "Samsonite Upscape Easy Access: מזוודה מתרחבת עם תא קדמי למחשב ובטנה נשלפת לכביסה."],
    eyebrow: "מזוודות וטרולי",
    collection: { name: "לכל המזוודות", url: "https://www.toptik.co.il/collections/מזוודות" },
    description: "שתי מזוודות טרולי של סמסונייט בגודל 55 ס״מ, עם גישה קדמית למחשב. צפו בדגמים ובדקו את מידות הכבודה מול חברת התעופה לפני הבחירה.",
    transcript: "מתלבטים בין אינטואו לאפסקייפ? שתי מזוודות טרולי של סמסונייט בגודל חמישים וחמישה סנטימטרים. בחרו את הדגם והצבע שמתאימים לכם והזמינו באתר טופ תיק, עם משלוח חינם.",
    products: [
      { name: "Intuo Easy Access בצבע ליים", url: "https://www.toptik.co.il/products/samsonite-intuo-55-easy-access-lime-kl974005" },
      { name: "Upscape Easy Access בצבע ירוק", url: "https://www.toptik.co.il/products/samsonite-upscape-55-easy-access-climbing-ivy-kj114007" },
    ],
  },
  {
    slug: "choosing-55cm-trolley",
    file: "02-cabin-trolley",
    firstPublishedOn: "2026-11-06",
    title: "מזוודת סמסונייט Intuo 55 ס״מ לנסיעות עבודה וחופשות",
    seoTitle: "מזוודת סמסונייט Intuo 55 ס״מ: טרולי עם תא למחשב",
    seoDescription: "מחפשים מזוודה לנסיעת עבודה או לחופשה קצרה? הכירו את Samsonite Intuo Easy Access בגודל 55 ס״מ, עם תא קדמי למחשב ואפשרות הרחבה.",
    liveCopy: ["מזוודת טרולי למי שרוצים שהמחשב יהיה נגיש במהלך הנסיעה.", "Samsonite Intuo Easy Access: תא קדמי למחשב ולטאבלט ואפשרות הרחבה."],
    eyebrow: "מדריך לנסיעה",
    collection: { name: "לכל המזוודות", url: "https://www.toptik.co.il/collections/מזוודות" },
    description: "דגם Intuo Easy Access בגודל 55 ס״מ מיועד למי שמחפשים גישה נוחה למחשב בנסיעה. בדקו את מידות הכבודה המותרות אצל חברת התעופה לפני הבחירה.",
    transcript: "מחפשים טרולי לנסיעה? לפני שבוחרים, בדקו את מידות הכבודה המותרות אצל חברת התעופה שלכם. באתר טופ תיק תוכלו לבחור מבין דגמי סמסונייט ולהזמין במשלוח חינם.",
    products: [{ name: "Intuo Easy Access בצבע ליים", url: "https://www.toptik.co.il/products/samsonite-intuo-55-easy-access-lime-kl974005" }],
  },
  {
    slug: "samsonite-pro-dlx-6",
    file: "03-pro-dlx",
    // Publication planned for 6 Nov; update if the first public rollout occurs later.
    firstPublishedOn: "2026-11-06",
    title: "תיק גב למחשב סמסונייט PRO-DLX 6 עד 15.6 אינץ׳",
    seoTitle: "תיק גב למחשב סמסונייט PRO-DLX 6 לנסיעות עבודה",
    seoDescription: "מחפשים תיק גב למחשב לעבודה ולנסיעות? הכירו את Samsonite PRO-DLX 6 השחור, המתרחב, עם תא למחשב עד 15.6 אינץ׳.",
    liveCopy: ["תיק גב למי שנושאים מחשב לעבודה או בנסיעות.", "Samsonite PRO-DLX 6: תא למחשב עד 15.6 אינץ׳ ואפשרות הרחבה."],
    eyebrow: "עבודה ונסיעות",
    description: "תיק גב שחור עם אפשרות הרחבה ותא למחשב עד 15.6 אינץ׳. מומלץ לבדוק את מידות המחשב לפני הבחירה.",
    transcript: "מחפשים תיק גב למחשב? פרו די אל אקס שש של סמסונייט מתרחב ומתאים למחשב בגודל עד חמש עשרה נקודה שש אינץ׳. גלו את התיק השחור באתר טופ תיק, עם משלוח חינם.",
    products: [{ name: "PRO-DLX 6 שחור", url: "https://www.toptik.co.il/products/km209008" }],
  },
];

export function findGalleryVideo(slug: string): GalleryVideo | undefined {
  return galleryVideos.find((video) => video.slug === slug);
}

// This data describes the one video visible on its dedicated watch page.
export function videoStructuredData(video: GalleryVideo, origin: string) {
  const watchUrl = new URL(`/videos/${video.slug}`, origin).href;
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    "@id": `${watchUrl}#video`,
    name: video.title,
    description: video.description,
    thumbnailUrl: new URL(`/videos/${video.file}.webp`, origin).href,
    contentUrl: new URL(`/videos/${video.file}.mp4`, origin).href,
    uploadDate: video.firstPublishedOn,
    ...(video.durationSeconds ? { duration: `PT${video.durationSeconds}S` } : {}),
    inLanguage: "he",
  };
}
