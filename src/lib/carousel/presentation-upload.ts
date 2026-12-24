import sharp from "sharp";

const formats: Readonly<Record<string, string>> = { jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };

/** Validate before any storage call. Do not re-encode or flatten the supplied original. */
export async function validatePresentationUpload(bytes: ArrayBuffer, mime: string, requireCutout: boolean) {
  const decoder = sharp(Buffer.from(bytes), { limitInputPixels: 45_000_000 });
  const meta = await decoder.metadata();
  if (!meta.format || formats[meta.format] !== mime || !meta.width || !meta.height) {
    throw new Error("פורמט התמונות אינו תואם לקובץ. יש לבחור קובץ תמונה תקין.");
  }
  if (!requireCutout) {
    await decoder.resize(32, 32, { fit: "inside", withoutEnlargement: true }).png().toBuffer();
    return;
  }
  if ((meta.format !== "png" && meta.format !== "webp") || !meta.hasAlpha) {
    throw new Error("תמונת שער צריכה להיות PNG או WebP עם רקע שקוף אמיתי, לא רקע לבן.");
  }
  const { data, info } = await decoder.resize(128, 128, { fit: "inside", withoutEnlargement: true }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let edge = 0, transparent = 0, opaque = 0;
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
    const alpha = data[(y * info.width + x) * 4 + 3];
    if (alpha >= 220) opaque++;
    if (x === 0 || y === 0 || x === info.width - 1 || y === info.height - 1) {
      edge++; if (alpha <= 15) transparent++;
    }
  }
  if (transparent < edge * 0.5 || opaque < info.width * info.height * 0.025) {
    throw new Error("נדרש צילום מוצר עם רקע שקוף סביב המוצר; שקיפות פורמלית או קובץ ריק אינם מספיקים.");
  }
}
