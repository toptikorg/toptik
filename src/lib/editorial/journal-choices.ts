// Journal-only selections. Each link was checked against the public Shopify product page.
// The note says what to compare rather than assuming a fit or promising stock.
type Choice = readonly [handle: string, name: string, compare: string];
export const journalChoices: Readonly<Partial<Record<string, readonly Choice[]>>> = {
  "view-case": [
    ["samsonite-intuo-69-black-kl909002", "Samsonite Intuo 69", "בדקו את רוחב 48 ס״מ מול פתח תא המטען."],
    ["samsonite-urbify-68-black-ko709006", "Samsonite Urbify 68", "השוו את הרוחב של 43 ס״מ לפני שמעמידים מזוודה נוספת לצידה."],
  ],
  "pack-case": [
    ["samsonite-upscape-81-lava-kj17176004", "Samsonite Upscape 81", "השוו נפח סגור ומורחב ובדקו איזו מחיצה נגישה ראשונה."],
    ["p10osn0105j", "תיק רחצה Mandarina Duck Eco Coated OSN01", "דוגמה לערכת לילה נפרדת שקל להעביר בין מזוודות."],
  ],
  "view-cabin": [
    ["samsonite-intuo-55-black-kl909001", "Samsonite Intuo 55", "20 ס״מ בסגירה, 23 ס״מ בהרחבה. בדקו את יתר תנאי הכרטיס."],
    ["samsonite-urbify-55-black-ko709005", "Samsonite Urbify 55", "23 ס״מ בסגירה, 26 ס״מ בהרחבה. בדקו את יתר תנאי הכרטיס."],
  ],
  "pack-cabin": [
    ["samsonite-intuo-55-easy-access-black-kl909005", "Samsonite Intuo 55 Easy Access", "דוגמה לטרולי עם גישה קדמית. בדקו מראש אם הנרתיק שלכם עובר בפתח."],
    ["p10osn0205j", "תיק רחצה Mandarina Duck Eco Coated OSN02", "השוו את מידות הנרתיק לכיס שממנו מתכננים לשלוף אותו."],
  ],
  "view-work": [
    ["american-tourister-urban-groove-15-6-black-24g09064", "American Tourister Urban Groove 15.6", "השוו את פתח התא למידות החיצוניות של השרוול, לא רק לאלכסון המסך."],
    ["american-tourister-at-work-nxt-17-3-black-mk609005", "American Tourister At Work NXT 17.3", "השוו לתא שמיועד למסך גדול יותר, בלי להניח שהשרוול נכנס."],
  ],
  "pack-work": [
    ["samsonite-biz2go-15-6-black-ki109005", "Samsonite Biz2Go 15.6", "בדקו בתמונות איפה יושב המטען ביחס לתא המחשב."],
    ["km209008", "Samsonite PRO-DLX 6 15.6", "השוו את פתיחת כיס האביזרים לפני שקובעים מקום קבוע לכבלים."],
  ],
  "view-day": [
    ["mandarina-duck-district-kpt01-16z", "תיק גב Mandarina Duck District", "השוו את אורך הגב ומיקום חיבור הכתפיות לתיק שנוח לכם."],
    ["bxl44649001", "תיק גב Bric’s Metro", "בדקו בתמונת הגב איפה התיק עשוי לשבת בישיבה."],
  ],
  "pack-day": [
    ["bxl43756101", "תיק גב Bric’s Urban", "השוו את הפתח ואת נפח התכולה עם שכבת לבוש מקופלת."],
    ["p10qmt17465", "תיק גב Mandarina Duck MD20 QMT17", "בדקו אם טלפון ומפתח נשארים נגישים כשהתא הראשי מלא."],
  ],
  "view-side": [
    ["bxg45052078", "תיק צד Bric’s X-Collection, חצי ירח בינוני", "השוו את מיקום חיבור הרצועה לגובה שבו נוח לכם לשאת את התיק."],
    ["p10oxt03645", "תיק כתף Mandarina Duck Revival OXT03", "בדקו מול דף המוצר את אורך הרצועה מעל המעיל שלכם."],
  ],
  "pack-side": [
    ["bxg45781078", "תיק צד Bric’s X-Collection, חצי ירח קטן", "בדקו אם רוחב הרוכסן מאפשר להחזיר את הארנק כשהתיק על הגוף."],
    ["p10oxt04b11", "תיק כתף Mandarina Duck Revival OXT04", "השוו את כיוון הפתיחה ואת המקום שנשאר כשהארנק בפנים."],
  ],
  "view-hand": [
    ["bxg45281078", "תיק יד גדול Bric’s X-Collection", "מדדו את המרווח מהשפה עד לשיא הידית כשהתיק מלא."],
    ["p10oxt05645", "תיק יד Mandarina Duck Revival OXT05", "השוו את מבנה הידיות והמרווח לזרוע לפני בחירה."],
  ],
  "pack-hand": [
    ["p10fzt0328s", "תיק כתף Mandarina Duck Mellow Leather FZT03", "השתמשו במידות התיק הקטן לקביעת גודל הערכה שעוברת איתכם."],
    ["p10qmn01b09", "תיק רחצה Mandarina Duck MD20 QMN01", "השוו מידות כדי לבדוק אם הערכה עוברת בפתח של שני התיקים."],
  ],
  "view-organizer": [
    ["p10oxm02001", "נרתיק Mandarina Duck Revival OXM02", "השוו את עומק הבסיס הפתוח לשטח הפנוי ליד הכיור."],
    ["p10oxm04001", "נרתיק Mandarina Duck Revival OXM04", "בדקו בתמונות אם הנרתיק מתאים לאחסון מספר בקבוקים זה לצד זה."],
  ],
  "pack-organizer": [
    ["p10otn01651", "תיק רחצה Mandarina Duck Zephyr OTN01", "השוו נפח לערכה המשותפת לפני שסוגרים את המזוודה."],
    ["p10osn0105j", "תיק רחצה Mandarina Duck Eco Coated OSN01", "בדקו התאמה לנרתיק אישי שנשאר בתיק של אחד הנוסעים."],
  ],
  "view-pocket": [
    ["p10fzp61b01", "ארנק עור Mandarina Duck Mellow Leather FZP61", "מדדו את הארנק כשהוא מלא וסגור."],
    ["p10qmmm3b03", "פאוץ׳ Mandarina Duck MD20 QMMM3", "השוו את מדידת הארנק לפתח הפאוץ׳ כשהרוכסן פתוח."],
  ],
  "pack-pocket": [
    ["p10ost02651", "תיק מנשא Mandarina Duck Eco Coated OST02", "השוו את מיקום האבזם ואת תחושת התיק בהליכה."],
    ["p10qmmm3b10", "פאוץ׳ Mandarina Duck MD20 QMMM3 Cosmic", "בדקו אם אפשר להפריד את הטלפון מהמפתחות בלי להעמיס על הפתח."],
  ],
  "view-rain": [
    ["knirps-22001001", "מטרייה מתקפלת Knirps U.200", "השוו את קוטר החופה הפתוחה לרוחב הכתפיים עם התיק."],
    ["knirps-00501001", "מטרייה מתקפלת Knirps US.050", "השוו את הקוטר, ולא רק את האורך כשהמטרייה מקופלת."],
  ],
  "pack-rain": [
    ["knirps-74001000", "מטרייה מתקפלת Knirps A.400", "בדקו אם חופה רחבה אחת מכסה את שניכם עם התיקים."],
    ["knirps-00501201", "מטרייה מתקפלת Knirps US.050, נייבי", "השוו מול האפשרות שכל אחד נושא מטרייה קומפקטית משלו."],
  ],
  "view-duffel": [
    ["bxl42192078", "תיק נסיעה Bric’s X-Collection", "בדקו איך הרוכסן נפתח כשהידיות נופלות לצדדים."],
    ["p10oxb01001", "תיק נסיעה Mandarina Duck Revival OXB01", "השוו את מסלול הרוכסן, לא רק את אורך התיק."],
  ],
  "pack-duffel": [
    ["samsonite-urbify-3-black-ko709011", "תיק Samsonite Urbify בשלוש צורות נשיאה", "השוו את נפח התיק לציוד ללילה ואת המידה לתנאי הכרטיס אם טסים."],
    ["p10osn0205j", "תיק רחצה Mandarina Duck Eco Coated OSN02", "השתמשו בנרתיק להפרדה בתוך התיק; לציוד לח השתמשו בשקית סגורה."],
  ],
  "view-extras": [
    ["rainbow-luggage-strap", "רצועה צבעונית למזוודה", "בדקו שהאבזם לא יושב ליד הגלגלים כשהרצועה מהודקת."],
    ["luggage-name-tag", "תג שם למזוודה", "בחרו נקודת חיבור קבועה שאינה מפריעה לפתיחת ידית הגרירה."],
  ],
  "pack-extras": [
    ["travel-money-belt", "חגורת כסף", "השאירו מסמכים נגישים, ובדקו שלא נשארו בתיק שנמסר."],
    ["%D7%9E%D7%A9%D7%A7%D7%9C-%D7%93%D7%99%D7%92%D7%99%D7%98%D7%9C%D7%99-%D7%9C%D7%9E%D7%96%D7%95%D7%95%D7%93%D7%95%D7%AA-%D7%A2%D7%93-40-%D7%A7-%D7%92", "משקל דיגיטלי למזוודות", "שקלו את הכבודה הסגורה אחרי שהוספתם את הפריטים האחרונים."],
  ],
  "switch-to-a-small-bag": [
    ["bxg45781078", "תיק צד Bric’s X-Collection, חצי ירח קטן", "בדקו את פתח התיק מול שלושת הדברים שאתם לוקחים בכל יציאה."],
    ["p10fzp61b01", "ארנק עור Mandarina Duck Mellow Leather FZP61", "השוו את מידות הארנק כשהוא מלא לרוחב הפתח בתיק."],
  ],
  "beauty-case-daily-routine": [
    ["p10otn01651", "תיק רחצה Mandarina Duck Zephyr OTN01", "בדקו את עומק הנרתיק מול המקום הפנוי ליד הכיור."],
    ["p10oxm02001", "נרתיק Mandarina Duck Revival OXM02", "השוו את הפתח לגודל הפריטים הקטנים שלוקחים כל יום."],
  ],
};
