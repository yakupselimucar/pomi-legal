"""Yazı ve açılış sayfaları için 1200x630 paylaşım (og:image) görselleri üretir.

    python3 .github/blog-tools/make_og.py        # assets/og/<slug>.png + <slug>.webp

Neden betikle: görsel modeller metni güvenilir çizmez; marka sahnesi (og_scene.jpg, agy ile
üretildi) sabit kalır, başlık Pixelify Sans ile burada yazılır. Her sayfa için iki dosya:
  <slug>.png   1200x630, sosyal paylaşım (og:image, twitter:image, BlogPosting.image)
  <slug>.webp  720x378, yazı içi görsel (sayfa ağırlığı artmasın)
Başlıklar seo_meta.py'den geldiği için (<= 60 karakter) en fazla 4 satıra sığar.
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build_blog as b  # noqa: E402  (POSTS + landing PAGES, seo_meta uygulanmış)

ROOT = b.ROOT
OUT = os.path.join(ROOT, "assets", "og")
# PIL woff2 okuyamaz; Pixelify Sans Bold TTF (OFL) araç klasöründe durur.
FONT_TTF = os.path.join(HERE, "PixelifySans-Bold.ttf")

W, H = 1200, 630
INK, SOFT, TOMATO = "#27223D", "#5A5470", "#C8283E"
TEXT_W = 520          # başlık sütun genişliği (sol)
ART_X = 640           # marka sahnesinin başladığı x


def wrap(draw, text, font, width):
    lines, cur = [], ""
    for word in text.split():
        trial = (cur + " " + word).strip()
        if draw.textlength(trial, font=font) <= width:
            cur = trial
        else:
            if cur:
                lines.append(cur)
            cur = word
    if cur:
        lines.append(cur)
    return lines


def fit_title(draw, text):
    for size in range(64, 33, -2):
        font = ImageFont.truetype(FONT_TTF, size)
        lines = wrap(draw, text, font, TEXT_W)
        if len(lines) <= 4 and all(draw.textlength(l, font=font) <= TEXT_W for l in lines):
            return font, lines
    font = ImageFont.truetype(FONT_TTF, 34)
    return font, wrap(draw, text, font, TEXT_W)[:4]


def scene():
    """Özgün (nicemlenmemiş) 1376x768 sahne → 1200x630; zemin rengi ve sağdaki domates+bahçe kırpığı."""
    raw = Image.open(os.path.join(HERE, "og_scene.jpg")).convert("RGB")
    ch = round(raw.width * H / W)
    top = (raw.height - ch) // 2 + 5
    base = raw.crop((0, top, raw.width, top + ch)).resize((W, H), Image.LANCZOS)
    return base.getpixel((20, 20)), base.crop((ART_X, 40, W, H - 40))


def main():
    os.makedirs(OUT, exist_ok=True)
    bg, art = scene()          # sayfa zemini sahnenin zemin rengi: panel kenarı görünmesin
    count = 0
    for q in b.POSTS + b.landing_content.PAGES:
        title = q["title"].replace(" | Pomi", "")
        section = (q.get("section") or "").strip()
        im = Image.new("RGB", (W, H), bg)
        im.paste(art, (ART_X, 40))
        d = ImageDraw.Draw(im)
        d.text((60, 56), "POMI", font=ImageFont.truetype(FONT_TTF, 26), fill=INK)
        d.rectangle([60, 94, 110, 99], fill=TOMATO)
        y = 128
        if section and section.lower() != "pomi":      # "POMI" iki kez yazılmasın
            label = section.replace("i", "İ").replace("ı", "I") if q["lang"] == "tr" else section   # Python upper() Türkçe bilmez
            d.text((60, y), label.upper()[:26], font=ImageFont.truetype(FONT_TTF, 24), fill=TOMATO)
            y = 180
        else:
            y = 150
        font, lines = fit_title(d, title)
        lh = int(font.size * 1.22)
        for ln in lines:
            d.text((60, y), ln, font=font, fill=INK)
            y += lh
        d.text((60, H - 66), "pomifocus.com", font=ImageFont.truetype(FONT_TTF, 26), fill=SOFT)
        im.resize((720, 378), Image.LANCZOS).save(os.path.join(OUT, q["slug"] + ".webp"), quality=82, method=6)
        im.quantize(128, method=Image.MEDIANCUT, dither=Image.NONE).save(
            os.path.join(OUT, q["slug"] + ".png"), optimize=True)
        count += 1
    for ext in ("png", "webp"):
        sizes = [os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT) if f.endswith(ext)]
        print(f"{ext}: {len(sizes)} dosya, ortalama {sum(sizes) // len(sizes) // 1024} KB, en büyük {max(sizes) // 1024} KB")


if __name__ == "__main__":
    main()
