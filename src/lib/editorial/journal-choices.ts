// Journal-only selections. Each link was checked against the public Shopify product page.
// The note says what to compare rather than assuming a fit or promising stock.
type Choice = readonly [handle: string, name: string, compare: string];
export const journalChoices: Readonly<Partial<Record<string, readonly Choice[]>>> = {
  "switch-to-a-small-bag": [
    ["bxg45781078", "תיק צד Bric’s X-Collection, חצי ירח קטן", "בדקו את פתח התיק מול שלושת הדברים שאתם לוקחים בכל יציאה."],
    ["p10fzp61b01", "ארנק עור Mandarina Duck Mellow Leather FZP61", "השוו את מידות הארנק כשהוא מלא לרוחב הפתח בתיק."],
  ],
  "beauty-case-daily-routine": [
    ["p10otn01651", "תיק רחצה Mandarina Duck Zephyr OTN01", "בדקו את עומק הנרתיק מול המקום הפנוי ליד הכיור."],
    ["p10oxm02001", "נרתיק Mandarina Duck Revival OXM02", "השוו את הפתח לגודל הפריטים הקטנים שלוקחים כל יום."],
  ],
};
