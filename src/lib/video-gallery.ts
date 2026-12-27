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
  transcriptLabel?: string;
  editorial?: readonly { heading: string; text: string }[];
  relatedLinks?: readonly { name: string; url: string }[];
  durationSeconds?: number;
  firstPublishedOn: string;
  collection?: { name: string; url: string };
  listingCta?: "collection";
  products: readonly VideoProduct[];
};

export const galleryVideos: readonly GalleryVideo[] = [
  {
    "slug": "biz2go-laptop-fit",
    "file": "biz2go-laptop-fit",
    "title": "מה מודדים כשהמחשב בתוך כיסוי? | Samsonite Biz2Go",
    "seoTitle": "מה מודדים כשהמחשב בתוך כיסוי? | Samsonite Biz2Go | טופ תיק",
    "seoDescription": "רוחב, עומק ועובי עם הכיסוי יעזרו לבדוק התאמה לתא המרופד. גודל המסך לבדו לא מספיק. תיק גב למחשב 15.6 אינץ׳ Samsonite Biz2Go, שחור.",
    "liveCopy": [
      "רוחב, עומק ועובי עם הכיסוי יעזרו לבדוק התאמה לתא המרופד. גודל המסך לבדו לא מספיק."
    ],
    "eyebrow": "תיק למחשב 15.6 אינץ׳ עם כיסוי",
    "description": "רוחב, עומק ועובי עם הכיסוי יעזרו לבדוק התאמה לתא המרופד. גודל המסך לבדו לא מספיק.",
    "transcript": "מחשב עם כיסוי צריך מקום שמתאים לו. ביז טו גו של סמסונייט כולל תא מרופד למחשב עד 15.6 אינץ׳. לפני שבוחרים, בודקים גם את מידות המחשב בפועל, ולא רק את גודל המסך. לפרטי הדגם ולרכישה, בטופ תיק.",
    "durationSeconds": 19,
    "firstPublishedOn": "2026-12-27",
    "products": [
      {
        "name": "תיק גב למחשב 15.6 אינץ׳ Samsonite Biz2Go, שחור",
        "url": "https://www.toptik.co.il/products/samsonite-biz2go-15-6-black-ki109005"
      }
    ]
  },
  {
    "slug": "c-lite-75-empty-weight",
    "file": "c-lite-75-empty-weight",
    "title": "כמה משקל נשאר לאריזה? | Samsonite C-Lite",
    "seoTitle": "כמה משקל נשאר לאריזה? | Samsonite C-Lite | טופ תיק",
    "seoDescription": "המזוודה הריקה שוקלת 2.8 ק״ג. החסירו את המשקל הזה מהמכסה בכרטיס לפני שמתחילים לארוז. מזוודה 75 ס״מ Samsonite C-Lite, שחור.",
    "liveCopy": [
      "המזוודה הריקה שוקלת 2.8 ק״ג. החסירו את המשקל הזה מהמכסה בכרטיס לפני שמתחילים לארוז."
    ],
    "eyebrow": "משקל מזוודה ריקה 75 ס״מ",
    "description": "המזוודה הריקה שוקלת 2.8 ק״ג. החסירו את המשקל הזה מהמכסה בכרטיס לפני שמתחילים לארוז.",
    "transcript": "לפני שממלאים מזוודה גדולה כדאי לבדוק כמה היא שוקלת כשהיא ריקה. סי לייט של סמסונייט בגודל 75 סנטימטרים שוקלת שני קילוגרמים ו־800 גרם לפי המפרט. את מגבלת המשקל של הכרטיס בודקים בנפרד. לפרטים ולרכישה, בטופ תיק.",
    "durationSeconds": 21,
    "firstPublishedOn": "2026-12-27",
    "products": [
      {
        "name": "מזוודה 75 ס״מ Samsonite C-Lite, שחור",
        "url": "https://www.toptik.co.il/products/samsonite-c-lite-75-black-s209004"
      }
    ]
  },
  {
    "slug": "intuo-expansion-depth",
    "file": "intuo-expansion-depth",
    "title": "מה משתנה כשפותחים את ההרחבה? | Samsonite Intuo 55",
    "seoTitle": "מה משתנה כשפותחים את ההרחבה? | Samsonite Intuo 55 | טופ תיק",
    "seoDescription": "העומק גדל מ־20 ל־23 ס״מ. בדקו את מגבלת הכבודה בכרטיס לפי המצב שבו תטוסו. טרולי 55 ס״מ מתרחב Samsonite Intuo, שחור.",
    "liveCopy": [
      "העומק גדל מ־20 ל־23 ס״מ. בדקו את מגבלת הכבודה בכרטיס לפי המצב שבו תטוסו."
    ],
    "eyebrow": "עומק טרולי מתרחב",
    "description": "העומק גדל מ־20 ל־23 ס״מ. בדקו את מגבלת הכבודה בכרטיס לפי המצב שבו תטוסו.",
    "transcript": "טרולי מתרחב נותן עוד מקום, אבל ההרחבה משנה גם את המידות. באינטואו הרגיל של סמסונייט, העומק עולה מ־20 ל־23 סנטימטרים. לפני הטיסה, משווים את המידה במצב שבו נוסעים למגבלה של הכרטיס. לפרטי הדגם ולרכישה, בטופ תיק.",
    "durationSeconds": 21,
    "firstPublishedOn": "2026-12-27",
    "products": [
      {
        "name": "טרולי 55 ס״מ מתרחב Samsonite Intuo, שחור",
        "url": "https://www.toptik.co.il/products/samsonite-intuo-55-black-kl909001"
      }
    ]
  },
  {
    "slug": "intuo-easy-access-choice",
    "file": "intuo-easy-access-choice",
    "title": "צריך להוציא מחשב בדרך? | Samsonite Intuo Easy Access",
    "seoTitle": "צריך להוציא מחשב בדרך? | Samsonite Intuo Easy Access | טופ תיק",
    "seoDescription": "התא הקדמי מאפשר להגיע למחשב בנפרד. כדאי לבדוק גם את עומק הטרולי לפני הטיסה. טרולי 55 ס״מ Easy Access Samsonite Intuo, שחור.",
    "liveCopy": [
      "התא הקדמי מאפשר להגיע למחשב בנפרד. כדאי לבדוק גם את עומק הטרולי לפני הטיסה."
    ],
    "eyebrow": "טרולי עם גישה קדמית למחשב",
    "description": "התא הקדמי מאפשר להגיע למחשב בנפרד. כדאי לבדוק גם את עומק הטרולי לפני הטיסה.",
    "transcript": "כשנוסעים עם מחשב, כדאי לבדוק גם איך מגיעים אליו בדרך. באינטואו איזי אקסס של סמסונייט יש תא קדמי למחשב. זה דגם שונה מהאינטואו הרגיל, וגם העומק שלו שונה. בדקו את המידות לפני הטיסה. לפרטי הדגם ולרכישה, בטופ תיק.",
    "durationSeconds": 21,
    "firstPublishedOn": "2026-12-27",
    "products": [
      {
        "name": "טרולי 55 ס״מ Easy Access Samsonite Intuo, שחור",
        "url": "https://www.toptik.co.il/products/samsonite-intuo-55-easy-access-black-kl909005"
      }
    ]
  },
  {
    "slug": "volterra-three-compartments",
    "file": "volterra-three-compartments",
    "title": "מה כדאי לשמור בתא עם רוכסן? | Bric’s Volterra",
    "seoTitle": "מה כדאי לשמור בתא עם רוכסן? | Bric’s Volterra | טופ תיק",
    "seoDescription": "אפשר להפריד מסמכים מחפצים קטנים בשלושת התאים ולשמור את מה שחשוב בתא הסגור. תיק גב מעור Bric’s Volterra בצבע Tobacco.",
    "liveCopy": [
      "אפשר להפריד מסמכים מחפצים קטנים בשלושת התאים ולשמור את מה שחשוב בתא הסגור."
    ],
    "eyebrow": "תיק גב עם שלושה תאים",
    "description": "אפשר להפריד מסמכים מחפצים קטנים בשלושת התאים ולשמור את מה שחשוב בתא הסגור.",
    "transcript": "כשבוחרים תיק גב, כדאי להסתכל גם על החלוקה הפנימית. וולטרה של בריקס כולל שלושה תאים, ובהם תא עם רוכסן. לפני הקנייה, חושבים אילו פריטים רוצים להפריד ואילו צריכים להיות נגישים. לתמונות ולפרטי הדגם, בטופ תיק.",
    "durationSeconds": 18,
    "firstPublishedOn": "2026-12-27",
    "products": [
      {
        "name": "תיק גב מעור Bric’s Volterra בצבע Tobacco",
        "url": "https://www.toptik.co.il/products/boo05956003"
      }
    ]
  },
  {
    "slug": "xcollection-55-front-pockets",
    "file": "xcollection-55-front-pockets",
    "title": "איך מוצאים את הכבל בלי לפרוק? | Bric’s X-Collection 55",
    "seoTitle": "איך מוצאים את הכבל בלי לפרוק? | Bric’s X-Collection 55 | טופ תיק",
    "seoDescription": "שני כיסים קדמיים עם רוכסן מאפשרים להפריד את הכבל מחפצים קטנים אחרים. טרולי עלייה למטוס Bric's X-Collection 55 ס\"מ, שחור.",
    "liveCopy": [
      "שני כיסים קדמיים עם רוכסן מאפשרים להפריד את הכבל מחפצים קטנים אחרים."
    ],
    "eyebrow": "טרולי עם שני כיסים קדמיים",
    "description": "שני כיסים קדמיים עם רוכסן מאפשרים להפריד את הכבל מחפצים קטנים אחרים.",
    "transcript": "לפני שסוגרים טרולי, כדאי לחשוב מה עוד נצטרך בדרך. באקס קולקשן השחור של בריקס יש שני כיסים קדמיים עם רוכסן. זו אפשרות להפריד פריטים קטנים מהאריזה הראשית. בתמונות אפשר לבדוק את המבנה לפני הבחירה. לפרטי הדגם ולרכישה, בטופ תיק.",
    "durationSeconds": 20,
    "firstPublishedOn": "2026-12-27",
    "products": [
      {
        "name": "טרולי עלייה למטוס Bric's X-Collection 55 ס\"מ, שחור",
        "url": "https://www.toptik.co.il/products/bxl58117-101"
      }
    ]
  },
  {
    "slug": "logoduck-silver-packing-division",
    "file": "logoduck-silver-packing-division",
    "title": "איך שומרים על סדר כשפותחים את הטרולי? | Mandarina Duck Logoduck+",
    "seoTitle": "איך שומרים על סדר כשפותחים את הטרולי? | Mandarina Duck Logoduck+ | טופ תיק",
    "seoDescription": "השתמשו ברצועות לקיבוע הבגדים ובמחיצה להפרדה בין שני הצדדים. טרולי מתרחב Mandarina Duck Logoduck+ SZV24 בצבע כסוף.",
    "liveCopy": [
      "השתמשו ברצועות לקיבוע הבגדים ובמחיצה להפרדה בין שני הצדדים."
    ],
    "eyebrow": "חלוקה פנימית בטרולי",
    "description": "השתמשו ברצועות לקיבוע הבגדים ובמחיצה להפרדה בין שני הצדדים.",
    "transcript": "לפני שסוגרים טרולי, כדאי לחשוב איך מחלקים את האריזה. בלוגו דאק פלאס הכסוף של מנדרינה דאק יש חלוקה פנימית, מחיצה ורצועות קיבוע. בתמונות אפשר לבדוק אם הסידור הזה מתאים לדרך שבה אורזים. לפרטי הדגם ולרכישה, בטופ תיק.",
    "durationSeconds": 21,
    "firstPublishedOn": "2026-12-27",
    "products": [
      {
        "name": "טרולי מתרחב Mandarina Duck Logoduck+ SZV24 בצבע כסוף",
        "url": "https://www.toptik.co.il/products/%D7%98%D7%A8%D7%95%D7%9C%D7%99-%D7%9B%D7%97%D7%95%D7%9C-logoduck-m"
      }
    ]
  },
  {
    "slug": "mellow-fzt51-everyday-organization",
    "file": "mellow-fzt51-everyday-organization",
    "title": "מה כדאי להשאיר בהישג יד? | Mandarina Duck FZT51",
    "seoTitle": "מה כדאי להשאיר בהישג יד? | Mandarina Duck FZT51 | טופ תיק",
    "seoDescription": "הקצו כיס קבוע לפריטים קטנים ובדקו את התא המרופד מול מידות המחשב. תיק גב Mandarina Duck Mellow Leather FZT51 בצבע Warm Taupe.",
    "liveCopy": [
      "הקצו כיס קבוע לפריטים קטנים ובדקו את התא המרופד מול מידות המחשב."
    ],
    "eyebrow": "תיק גב לעבודה עם תא מחשב",
    "description": "הקצו כיס קבוע לפריטים קטנים ובדקו את התא המרופד מול מידות המחשב.",
    "transcript": "בתיק גב לעבודה, לא מספיק שיהיה מקום. כדאי לבדוק מה צריך להיות נגיש במהלך היום. מלו לדר של מנדרינה דאק, דגם FZT51, כולל כיסים ותא מחשב מרופד. בדקו התאמה לציוד האישי. לפרטים ולרכישה, בטופ תיק.",
    "durationSeconds": 20,
    "firstPublishedOn": "2026-12-27",
    "products": [
      {
        "name": "תיק גב Mandarina Duck Mellow Leather FZT51 בצבע Warm Taupe",
        "url": "https://www.toptik.co.il/products/p10fzt51a28"
      }
    ]
  },
  {
    "slug": "mellow-fzta7-travel-connection",
    "file": "mellow-fzta7-travel-connection",
    "title": "איך מפנים יד בדרך לרכבת? | Mandarina Duck FZTA7",
    "seoTitle": "איך מפנים יד בדרך לרכבת? | Mandarina Duck FZTA7 | טופ תיק",
    "seoDescription": "בדקו איך השרוול בגב התיק מתיישב על ידית הטרולי שלכם לפני היציאה. תיק גב Mandarina Duck Mellow Leather FZTA7 בצבע Espresso.",
    "liveCopy": [
      "בדקו איך השרוול בגב התיק מתיישב על ידית הטרולי שלכם לפני היציאה."
    ],
    "eyebrow": "חיבור תיק גב לידית טרולי",
    "description": "בדקו איך השרוול בגב התיק מתיישב על ידית הטרולי שלכם לפני היציאה.",
    "transcript": "כשנוסעים עם תיק גב וטרולי, כדאי לבדוק גם את החיבור ביניהם. מלו לדר של מנדרינה דאק, דגם FZTA7, כולל רצועת חיבור למזוודה. לפני הנסיעה, בודקים התאמה לידית של המזוודה האישית. לפרטים ולרכישה, בטופ תיק.",
    "durationSeconds": 20,
    "firstPublishedOn": "2026-12-27",
    "products": [
      {
        "name": "תיק גב Mandarina Duck Mellow Leather FZTA7 בצבע Espresso",
        "url": "https://www.toptik.co.il/products/p10fzta7b01"
      }
    ]
  },
  {
    "slug": "c-lite-86-size-before-trip",
    "file": "c-lite-86-size-before-trip",
    "title": "האם המזוודה תיכנס לתא המטען? | Samsonite C-Lite",
    "seoTitle": "האם המזוודה תיכנס לתא המטען? | Samsonite C-Lite | טופ תיק",
    "seoDescription": "השוו את מידות המזוודה, 86 על 58 על 36 ס״מ, גם לפתח תא המטען ברכב. מזוודה 86 ס״מ Samsonite C-Lite, לבנדר.",
    "liveCopy": [
      "השוו את מידות המזוודה, 86 על 58 על 36 ס״מ, גם לפתח תא המטען ברכב."
    ],
    "eyebrow": "מידות מזוודה 86 ס״מ",
    "description": "השוו את מידות המזוודה, 86 על 58 על 36 ס״מ, גם לפתח תא המטען ברכב.",
    "transcript": "כשבוחרים מזוודה גדולה במיוחד, כדאי לבדוק יותר מהנפח. סי לייט של סמסונייט בגודל 86 סנטימטרים מיועדת למי שצריך מקום רב. לפני ההזמנה, בודקים את כל המידות ואת תנאי הכבודה בכרטיס. לפרטי הדגם ולרכישה, בטופ תיק.",
    "durationSeconds": 21,
    "firstPublishedOn": "2026-12-27",
    "products": [
      {
        "name": "מזוודה 86 ס״מ Samsonite C-Lite, לבנדר",
        "url": "https://www.toptik.co.il/products/samsonite-c-lite-86-lavender-s281006"
      }
    ]
  },
  {
    slug: "brics-bellagio-suitcase-close-up",
    file: "07-bellagio-suitcase",
    firstPublishedOn: "2026-12-20",
    durationSeconds: 28.3,
    title: "מזוודת יוקרה מקרוב: Bric’s Bellagio בצבע קרם",
    seoTitle: "מזוודת יוקרה Bric’s Bellagio מקרוב, סרטון",
    seoDescription: "איך נראית מזוודת יוקרה איטלקית מקרוב? צפו ב־Bric’s Bellagio קרם: פינות עור, תפרים, ידית צד, מנעול TSA, גלגלים והחלוקה מבפנים. 70.5 ס״מ.",
    liveCopy: ["פינות עור, תפרים, מנעול TSA ומבט פנימה, ב־28 שניות.", "מזוודה בינונית באורך 70.5 ס״מ, עם אפשרות הרחבה."],
    eyebrow: "מזוודות יוקרה",
    description: "הסרטון מתקרב לפרטים של מזוודת Bric’s Bellagio בצבע קרם: פינות ורצועות עור חומות, ידית צד, מנעול TSA וארבעה גלגלים. אחר כך המזוודה נפתחת ורואים את הבטנה ואת הכיסים עם הרוכסן. הסרטון ערוך מתמונות היצרן של הדגם.",
    transcript: "מה רואים, כשמסתכלים על מזוודה מקרוב? פינות ורצועות עור. תפר, אחרי תפר. ידית עור בצד, ומנעול TSA. ארבעה גלגלים. ומבפנים? בטנה, וכיסים עם רוכסן. Bellagio של Bric’s, בצבע קרם. יש מזוודות שצריך לגעת בהן. כתבו לנו, ונגיד באיזה סניף היא נמצאת.",
    products: [
      { name: "Bric’s Bellagio 70.5 ס״מ קרם", url: "https://www.toptik.co.il/products/bbg38303014" },
      { name: "טרולי Bric’s Bellagio 55 ס״מ קרם", url: "https://www.toptik.co.il/products/bbg38301014" },
    ],
    editorial: [
      { heading: "מה המידות של Bellagio 70.5?", text: "המזוודה מודדת 70.5 × 48 × 27 ס״מ. כשפותחים את ההרחבה, העומק גדל ל־31 ס״מ. סכום הצלעות הוא 145.5 ס״מ במצב רגיל ו־149.5 ס״מ בהרחבה. רוב חברות התעופה מגבילות מזוודה לבטן המטוס ל־158 ס״מ, אבל בדקו את הכרטיס שלכם." },
      { heading: "70.5 או 55: איזו מתאימה לכם?", text: "ה־70.5 נשלחת לבטן המטוס ומתאימה לשבוע של חופשה. הטרולי של 55 ס״מ מודד 55 × 38 × 23 ס״מ ומתאים לסוף שבוע. אם הכרטיס מגביל את העומק ל־20 ס״מ, הוא עמוק מדי לעלייה למטוס." },
      { heading: "איך שומרים על גימורי העור?", text: "מנגבים במטלית רכה ויבשה, ומייבשים מיד אחרי גשם. צבע קרם מראה סימנים ממסוע המזוודות מהר יותר מצבע כהה. כיסוי למזוודה עוזר למי שטס הרבה." },
    ],
    relatedLinks: [
      { name: "השוואת מזוודות יוקרה: Porsche Design, Bric’s ו־RIMOWA", url: "/journal/luxury-suitcases-compared" },
      { name: "כמה Bellagio 70.5 מתרחבת, ולמי היא מתאימה?", url: "/journal/brics-bbg38303-details" },
      { name: "כל דגמי Bric’s בחנות טופ תיק", url: "https://www.toptik.co.il/collections/brics" },
      { name: "באיזה סניף היא נמצאת? שאלו אותנו", url: "https://www.toptik.co.il/pages/contact" },
    ],
  },
  {
    slug: "brics-bellagio-legacy-cream-inside",
    file: "06-bellagio-legacy",
    firstPublishedOn: "2026-12-07",
    durationSeconds: 18.3,
    title: "איך מחולק תיק בריקס Bellagio Legacy בצבע קרם?",
    seoTitle: "תיק בריקס Bellagio Legacy בצבע קרם מבפנים",
    seoDescription: "צפו בתיק Bric’s Bellagio Legacy קרם מבחוץ ומבפנים: שני תאים וכיס רוכסן ביניהם. מדריך לבדיקת התאמה לפריטים האישיים וקישור לדגם BB608370.014 בטופ תיק.",
    liveCopy: ["מבט בתיק הקרם ובשני התאים הפנימיים.", "לפני הבחירה משווים את המידות לפריטים שלוקחים בכל יום."],
    eyebrow: "תיקי צד קטנים",
    description: "בסרטון מוצג תיק Bellagio Legacy של Bric’s בצבע קרם עם עיטורי עור חומים, ולאחר מכן מבט פנימי בשני התאים ובכיס הרוכסן שביניהם. החלוקה יכולה לעזור להפריד פריטים קטנים. כדאי לבדוק התאמה למידות הטלפון והארנק לפני הרכישה; המחיר והזמינות העדכניים מופיעים בעמוד הדגם בחנות.",
    transcript: "מה יש בתוך התיק הקטן הזה? בלג׳יו לגאסי של בריקס, בצבע קרם עם עיטורי עור חומים. שני תאים וכיס רוכסן עוזרים להפריד בין הפריטים. אלף חמש מאות ושבעים שקלים. לתמונות ולרכישה, בטופ תיק.",
    products: [{ name: "Bric’s Bellagio Legacy קרם BB608370.014", url: "https://www.toptik.co.il/products/bb608370014" }],
    editorial: [
      { heading: "מה מראה הסרטון על התיק?", text: "תחילה רואים את המעטפת הקרמית, הרצועה ועיטורי העור החומים. תמונת הפנים מראה שני חללים פתוחים וכיס עם רוכסן ביניהם. זהו מבט בדגם המדויק BB608370.014, ואפשר לעבור לעמוד המוצר כדי לעיין בתמונות נוספות ובפרטים העדכניים." },
      { heading: "איך בודקים אם תיק קטן מתאים לך?", text: "מידות היצרן החיצוניות הן 20 על 12 על 6 ס״מ. אלה אינן מידות פנימיות: המסגרת, החלוקה והכיס תופסים חלק מן הנפח. כדאי למדוד את הטלפון עם הכיסוי ואת הארנק, ולחשוב אילו פריטים צריכים להיות נגישים. אין להסיק מתמונה התאמה למכשיר מסוים." },
      { heading: "לקרוא, להשוות ולבחור", text: "סקירת תמונות הפנים בגלריה מדגישה את החלוקה והפרטים הנראים בתמונות; מדריך הקנייה בחנות עוסק בהתאמה לציוד ולדרך הנשיאה. בעמוד המוצר אפשר לבדוק את המחיר הנוכחי ואת אפשרויות הרכישה, ובירור זמינות בסניף חשוב לפני הגעה לצבע מסוים." }
    ],
    relatedLinks: [
      { name: "לסקירת תמונות הפנים בגלריית טופ תיק", url: "/journal/brics-bellagio-legacy-cream-inside" },
      { name: "למדריך התאמת Bellagio Legacy בחנות", url: "https://www.toptik.co.il/blogs/מדריכים/brics-bellagio-legacy-cream-buying-guide" },
      { name: "למבחר Bric’s בחנות טופ תיק", url: "https://www.toptik.co.il/collections/brics" }
    ]
  },
  {
  "slug": "mandarina-duck-florence-store",
  "file": "05-mandarina-florence",
  "firstPublishedOn": "2026-12-04",
  "durationSeconds": 21.7,
  "title": "מנדרינה דאק בפירנצה: סיור בחנות והשראה לבחירת תיק",
  "seoTitle": "סיור בחנות מנדרינה דאק בפירנצה ובחירת תיק",
  "seoDescription": "צפו בסיור בחנות Mandarina Duck בפירנצה: תיקים צבעוניים, תיקי גב ומזוודות. קבלו רעיונות לבחירת תיק ועברו למבחר מנדרינה דאק בחנות טופ תיק בישראל.",
  "liveCopy": [
    "סיור קצר בין תיקים ומזוודות בחנות Mandarina Duck בפירנצה.",
    "להשראה מהחנות באיטליה ולבחירת תיק מתוך המבחר בישראל."
  ],
  "eyebrow": "Mandarina Duck, פירנצה וישראל",
  "description": "תיקים בגוונים בהירים וכהים, תיקי גב ומזוודות מסודרים זה לצד זה בסיור המצולם בחנות מנדרינה דאק בפירנצה. הסרטון מאפשר להתרשם מהצבעוניות ומהתצוגה לפני המעבר למבחר המותג בחנות טופ תיק. הדגמים שבסרטון אינם מעידים על המלאי בישראל.",
  "transcript": "סיור בחנות מנדרינה דאק בפירנצה. על המדפים תיקים בצבעים שונים, תיקי גב ומזוודות. המצלמה עוברת בין אזורי התצוגה ומראה את חלל החנות.",
  "transcriptLabel": "תיאור חזותי של הסרטון",
  "listingCta": "collection",
  "collection": {
    "name": "למבחר מנדרינה דאק בטופ תיק בישראל",
    "url": "https://www.toptik.co.il/collections/mandarina-duck"
  },
  "products": [
    {
      "name": "טרולי Mandarina Duck Logoduck+ צהוב",
      "url": "https://www.toptik.co.il/products/logoduck-i-%D7%98%D7%A8%D7%95%D7%9C%D7%99"
    }
  ],
  "editorial": [
    {
      "heading": "מה רואים בסיור בחנות בפירנצה?",
      "text": "במשך כ־22 שניות המצלמה עוברת בין מדפים של תיקי יד, תיקי גב ומזוודות. הצבעים, מאפור ושחור ועד צהוב, ירוק וורוד, מדגישים עד כמה הצבע משנה את מראה התיק. זהו סיור בחלל החנות, ולא סקירת מפרט של דגם מסוים."
    },
    {
      "heading": "איך הופכים השראה לבחירת תיק מתאים?",
      "text": "כדאי להתחיל במה שנושאים בכל יום: טלפון וארנק, בקבוק, מסמכים או מחשב. לאחר מכן בודקים בעמוד המוצר את המידות, החלוקה הפנימית ודרך הנשיאה. תיק צד, תיק יד ותיק גב נותנים מענה שונה; הצבע הוא חלק מהבחירה, לצד המבנה והנוחות."
    },
    {
      "heading": "אילו תיקים של מנדרינה דאק אפשר לקנות בישראל?",
      "text": "אפשר לעבור למבחר Mandarina Duck בטופ תיק ולבחון את תמונות הדגם מכמה זוויות. המחיר, המפרט והזמינות העדכניים מופיעים בחנות. הסרטון צולם בחנות בפירנצה; המבחר בטופ תיק נפרד, ואין להסיק שכל תיק שנראה בסיור מוצע בישראל. קישור הטרולי כאן הוא הצעה מתוך המבחר המקומי, ולא זיהוי של דגם מסוים בסרטון."
    }
  ],
  "relatedLinks": [
    {
      "name": "מדריך תיק הגב המתקפל Revival Moire UXT08",
      "url": "/journal/mandarina-revival-moire-uxt08"
    },
    {
      "name": "מדריך Revival Moire בחנות טופ תיק",
      "url": "https://www.toptik.co.il/blogs/מדריכים/mandarina-revival-moire-foldable-backpack"
    },
    {
      "name": "חנות Firenze במאתר החנויות הרשמי של Mandarina Duck",
      "url": "https://mandarinaduck.com/it/a/store-locator/mandarina-duck-firenze-via-port-santa-maria.html"
    }
  ]
},
  {
    slug: "knirps-umbrella-in-the-city",
    file: "04-knirps-city",
    firstPublishedOn: "2026-11-22",
    durationSeconds: 20,
    title: "מטריית Knirps מתקפלת ליום גשום בעיר",
    seoTitle: "מטרייה מתקפלת Knirps US.050 ליום בעיר",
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
    title: "טרולי סמסונייט Intuo Easy Access עם תא קדמי למחשב",
    seoTitle: "טרולי סמסונייט Intuo Easy Access בגודל 55 ס״מ עם תא למחשב",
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
