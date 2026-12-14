#!/usr/bin/env python3
"""de/es/fr/it/id/ar/sq sayfalarının görsel ve harita verisini üretir (yalnız kaynak değişince).

- Ekranlar: masaüstündeki mağaza maketlerinden telefon ekranı kesilir → assets/screens/<ad>-<dil>.webp
- Haritalar: uygulama reposundaki bölge modellerinden → .github/blog-tools/maps.json
Gerektirir: Pillow.
"""
import json
import math
import os
import re

from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, "..", ".."))
STORE = os.path.expanduser("~/Desktop/Pomi/Pomi-yeni-ulkeler-magaza")
MODELS = os.path.expanduser("~/Documents/GitHub/pomi/lib/features/region_war/models")

FOLDERS = {"de": "de-DE", "es": "es-419", "fr": "fr-FR", "it": "it-IT", "id": "id", "ar": "ar", "sq": "sq"}
SHOTS = {"map": 1, "garden": 2, "timer": 3, "ranking": 4, "collection": 5}

# dil → (model dosyası, örnekte öne çıkan bölge — mağaza görselindeki lider)
MAPS = {"de": ("germany", "Bayern"), "es": ("ecuador", "Pichincha"), "fr": ("canada", "Qu"),
        "it": ("italy", "Lombardia"), "id": ("indonesia", "Jawa Barat"),
        "ar": ("morocco", "Casablanca"), "sq": ("albania", "Tiran")}
COLORS = ["#FF5B6E", "#FFC23D", "#9B6DD6", "#2FB99B", "#4FA3E3", "#F58E6F"]


def screens():
    for code, folder in FOLDERS.items():
        for name, index in SHOTS.items():
            im = Image.open(f"{STORE}/{folder}/iphone65/{index}.png").convert("RGB")
            bg = im.getpixel((200, 1500 if name != "map" else 760))
            if sum(bg) < 600:
                bg = (251, 244, 228)
            mask = Image.new("L", im.size, 0)
            ImageDraw.Draw(mask).rounded_rectangle((180, 630, 1104, 2634), radius=132, fill=255)
            flat = Image.composite(im, Image.new("RGB", im.size, bg), mask)
            body = flat.crop((180, 738, 1104, 2634))          # durum çubuğu ve ada dışarıda
            height = round(924 * 844 / 390)
            out = Image.new("RGB", (924, height), bg)
            out.paste(body, (0, height - body.height))
            out.resize((390, 844), Image.LANCZOS).save(f"{ROOT}/assets/screens/{name}-{code}.webp", quality=84)


def num(src, name):
    return float(re.search(rf"const \w+ {name} = ([-\d.]+);", src).group(1))


def war_map(model, leader):
    src = open(f"{MODELS}/{model}_regions.dart", encoding="utf-8").read()
    cols, rows = int(num(src, "_cols")), int(num(src, "_rows"))
    lon0, lonk, lat0, latk = (num(src, n) for n in ("_lonOrigin", "_lonScale", "_latOrigin", "_latScale"))
    block = lambda start: src[src.index(start):src.index("\n};" if "Map" in start else "\n];", src.index(start))]
    spans = {}
    for row in re.finditer(r"(\d+):\s*\[((?:\s*\[\s*\d+,\s*\d+\s*\],?)+)\s*\]", block("const Map<int, List<List<int>>> _landSpans")):
        spans[row.group(1)] = [[int(a), int(b)] for a, b in re.findall(r"\[\s*(\d+),\s*(\d+)\s*\]", row.group(2))]
    sea = [[float(a), float(b)] for a, b in re.findall(r"\[\s*([\d.]+),\s*([\d.]+)\s*\]", block("const List<List<double>> _seaDots"))]
    regions = []
    for m in re.finditer(r"name:\s*(['\"])((?:\\.|(?!\1).)*)\1,\s*(?:aliases:[^\]]*\],\s*)?lat:\s*([-\d.]+),\s*lon:\s*([-\d.]+)", src, re.S):
        name = m.group(2).replace("\\'", "'")
        regions.append((name, round((float(m.group(4)) - lon0) * lonk, 2), round((lat0 - float(m.group(3))) * latk, 2)))
    assert spans and len(regions) >= 12, (model, len(spans), len(regions))
    # Lider + birbirinden en uzak 10 bölge: harita her yanından boyansın.
    picked = [next(r for r in regions if r[0].startswith(leader))]
    while len(picked) < min(11, len(regions)):
        picked.append(max((r for r in regions if r not in picked),
                          key=lambda r: min(math.dist(r[1:], p[1:]) for p in picked)))
    cells = sum(b - a + 1 for row in spans.values() for a, b in row)
    radius = max(2.2, 1.15 * math.sqrt(cells / len(picked) / math.pi))
    cities = [[name, COLORS[i % len(COLORS)], round(radius * (1.15 - i * 0.02), 2), "", i + 1, x, y,
               f"{24.8 / (1 + i * 0.45):.1f}"] for i, (name, x, y) in enumerate(picked)]
    live = [[x, y, 3 - i % 3] for i, (_, x, y) in enumerate(picked)]
    return {"cols": cols, "rows": rows, "me": picked[0][0], "cities": cities, "spans": spans, "sea": sea, "live": live}


if __name__ == "__main__":
    screens()
    maps = {code: war_map(*args) for code, args in MAPS.items()}
    with open(os.path.join(HERE, "maps.json"), "w", encoding="utf-8") as f:
        json.dump(maps, f, ensure_ascii=False, separators=(",", ":"))
    for code, m in maps.items():
        print(code, m["cols"], m["rows"], len(m["spans"]), m["me"], [c[0] for c in m["cities"][1:4]])
