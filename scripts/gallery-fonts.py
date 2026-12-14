"""Rebuild the two gallery faces locally, from the licensed originals only.

Use Python 3.14 with fonttools==4.69.1, brotli==1.2.0, uharfbuzz==0.57.0.
Run python scripts/gallery-fonts.py --write, then run without flags to verify.
Not a build dependency. Keep src/app/fonts/licenses/{heebo,rubik}-OFL.txt.
"""
import argparse
import io
import re
import string
from pathlib import Path

import uharfbuzz as hb
from fontTools import subset
from fontTools.ttLib import TTFont

APP = Path(__file__).resolve().parents[1] / "src" / "app"
HEBREW = "".join(map(chr, range(0x5D0, 0x5EB))) + "־׳״"
TITLE = re.search(r'CAROUSEL_VISIBLE_HEADING\s*=\s*"([^"]+)"',
                  (APP.parent / "lib/seo/site.ts").read_text("utf8"))[1]
TEASERS = re.findall(r'title: "([^"]+)"', (APP.parent / "components/carousel/GalleryContentSections.tsx").read_text("utf8"))
HEADINGS = [TITLE, "לראות את ההבדלים מקרוב", "כל המותגים", *TEASERS]
COMMON = HEBREW + string.ascii_letters + string.digits + string.punctuation + "  ·₪€£×°®™©–—‘’“”•…«»‹›Éé"


def shape_font(path):
    sfnt = TTFont(path)
    sfnt.flavor = None
    buf = io.BytesIO()
    sfnt.save(buf)
    return hb.Font(hb.Face(buf.getvalue()))


def positions(font, text, weight):
    font.set_variations({"wght": weight})
    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()
    hb.shape(font, buf)
    return [(info.cluster, pos.x_advance, pos.y_advance, pos.x_offset, pos.y_offset)
            for info, pos in zip(buf.glyph_infos, buf.glyph_positions)]


def generate(name, chars, samples, write):
    src = APP / "fonts" / f"{name}[wght].woff2"
    dst = APP / "carousel" / f"gallery-{name.lower()}.woff2"
    face = TTFont(src, recalcTimestamp=False)
    codepoints = set(map(ord, chars)) & set(face.getBestCmap())
    options = subset.Options()
    options.layout_features = ["*"]
    options.notdef_outline = True
    options.recommended_glyphs = True
    sub = subset.Subsetter(options=options)
    sub.populate(unicodes=codepoints)
    sub.subset(face)
    data = io.BytesIO()
    face.save(data)
    if write:
        dst.write_bytes(data.getvalue())
    if dst.read_bytes() != data.getvalue():
        raise ValueError(f"{dst.name}: rebuild with --write")
    original, compact = TTFont(src), TTFont(dst)
    if set(compact.getBestCmap()) != codepoints:
        raise ValueError("incomplete character map")
    for key in (0, 13, 14):
        if original["name"].getDebugName(key) != compact["name"].getDebugName(key):
            raise ValueError("copyright or license metadata missing")
    before, after = shape_font(src), shape_font(dst)
    for weight in range(int(original["fvar"].axes[0].minValue), 701, 100):
        for line in samples:
            if positions(before, line, weight) != positions(after, line, weight):
                raise ValueError(f"{name} {weight}: spacing changed for {line}")
    print(name, len(codepoints), src.stat().st_size, dst.stat().st_size, "verified")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    generate("Heebo", HEBREW + "".join(HEADINGS), HEADINGS, args.write)
    generate("Rubik", COMMON, [*HEADINGS, COMMON, "מספר קטלוגי: P10JNV05465", "Smile & Go", "Bric’s", "₪ 1,234.50"], args.write)
