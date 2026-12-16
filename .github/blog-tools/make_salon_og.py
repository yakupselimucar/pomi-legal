"""Canlı salon sayfalarının 1200x630 paylaşım görseli: assets/og/salon-{tr,en,pt}.jpg.

    python3 .github/blog-tools/make_salon_og.py

Zemin (salon_og_scene.jpg) salonun tuvalinden alınmış bir karedir; kişi adı içermez.
make_og.py'den ayrı durur, çünkü o betik aynı adlı dosyaların üstüne marka sahnesini yazar.
"""
import os

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "assets", "og")
FONT = os.path.join(HERE, "PixelifySans-Bold.ttf")
TEXT = {
    "tr": ("Pomi Salonu", "canlı çalışma salonu"),
    "en": ("Pomi Study Hall", "study together, live"),
    "pt": ("Salão Pomi", "estude junto, ao vivo"),
}

for lang, (title, sub) in TEXT.items():
    img = Image.open(os.path.join(HERE, "salon_og_scene.jpg")).convert("RGB")
    draw = ImageDraw.Draw(img)
    big, small = ImageFont.truetype(FONT, 54), ImageFont.truetype(FONT, 28)
    draw.text((40, 30), title, font=big, fill="#FDFAF2")
    draw.ellipse((42, 108, 58, 124), fill="#FF5B6E")
    draw.text((68, 99), sub, font=small, fill="#FFD877")
    img.save(os.path.join(OUT, f"salon-{lang}.jpg"), quality=88, optimize=True, progressive=True)
    print("salon-%s.jpg" % lang)
