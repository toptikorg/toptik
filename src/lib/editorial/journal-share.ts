import homePageImage from "../../../images/images_from_mandarina/Home_page.png";
import { absoluteUrl } from "@/lib/seo/site";

// Match the existing public homepage share asset. Use the optimized variant,
// not the original image, and keep the article hero when one is available.
export const journalShareImage = {
  url: absoluteUrl(`/_next/image?url=${encodeURIComponent(homePageImage.src)}&w=1200&q=75`),
  width: 1200,
  height: Math.round(homePageImage.height * 1200 / homePageImage.width),
  alt: "מזוודות ותיקי נסיעות בטופ תיק",
};
