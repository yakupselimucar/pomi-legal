#!/usr/bin/env python3
"""Yeni lig dilleri için hafif, statik tanıtım sayfaları üretir: de/ es/ fr/ it/ id/ ar/ sq/ index.html.

Neden ayrı ve hafif: ana sayfanın JS sözlüğüne 7 dil eklemek hem pahalı hem kırılgan.
Arama motorları ve yapay zeka botları için kendi dilinde, kendi adresinde düz HTML yeter.
İçerik `countries.json`'da (ilk hali pomi deposundaki mağaza metinlerinden alındı).

    python3 .github/blog-tools/build_countries.py
"""
import html
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, "..", ".."))
SITE = "https://pomifocus.com/"
APP_ID = "6784132034"
PLAY = "https://play.google.com/store/apps/details?id=com.yakupselimucar.pomi"
DATA = json.load(open(os.path.join(HERE, "countries.json"), encoding="utf-8"))

# Ana sayfa dil kümesi: (hreflang, yol, görünen ad). Hepsi birbirine bağlanır.
HOMES = [("tr", "", "Türkçe"), ("en", "en/", "English"), ("pt-BR", "pt/", "Português")]
HOMES += [(code, code + "/", d["name"]) for code, d in DATA.items()]


def alternates():
    lines = [f'  <link rel="alternate" hreflang="{c}" href="{SITE}{p}" />' for c, p, _ in HOMES]
    lines.append(f'  <link rel="alternate" hreflang="x-default" href="{SITE}" />')
    return "\n".join(lines)


def page(code, d):
    e = html.escape
    url = f"{SITE}{code}/"
    rtl = ' dir="rtl"' if code == "ar" else ""
    ios = f"https://apps.apple.com/app/id{APP_ID}"
    android = f"{PLAY}&hl={code}"
    graph = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebPage", "@id": url + "#webpage", "url": url, "name": d["title"], "description": d["desc"],
         "inLanguage": code, "isPartOf": {"@id": SITE + "#website"}, "about": {"@id": SITE + "#app"}},
        {"@type": "MobileApplication", "@id": SITE + "#app", "name": "Pomi", "alternateName": "PomiFocus",
         "url": SITE, "operatingSystem": "iOS, Android", "applicationCategory": "ProductivityApplication",
         "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
         "installUrl": [ios, PLAY]},
        {"@type": "FAQPage", "@id": url + "#faq", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in d["faq"]]},
    ]}
    sections = "".join(
        f"      <h2>{e(h)}</h2>\n      <ul>\n" + "".join(f"        <li>{e(i)}</li>\n" for i in items) + "      </ul>\n"
        for h, items in d["sections"])
    faq = "".join(f"        <details><summary>{e(q)}</summary><p>{e(a)}</p></details>\n" for q, a in d["faq"])
    stores = (f'<div class="stores"><a class="store" href="{ios}" rel="noopener">App Store</a>'
              f'<a class="store" href="{android}" rel="noopener">Google Play</a></div>')
    langs = " · ".join(
        f'<a href="/{p}" hreflang="{c}" lang="{c}">{n}</a>' for c, p, n in HOMES if c != code)
    legal = " · ".join(f'<a href="{href}">{e(label)}</a>' for label, href in d["legal"])
    return f"""<!DOCTYPE html>
<html lang="{code}"{rtl}>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{e(d["title"])}</title>
  <meta name="description" content="{e(d["desc"])}" />
  <meta name="theme-color" content="#FDFAF2" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <meta name="apple-itunes-app" content="app-id={APP_ID}" />
  <link rel="canonical" href="{url}" />
{alternates()}
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Pomi" />
  <meta property="og:title" content="{e(d["title"])}" />
  <meta property="og:description" content="{e(d["desc"])}" />
  <meta property="og:url" content="{url}" />
  <meta property="og:image" content="{SITE}assets/og-default.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="icon" href="/favicon.ico" sizes="48x48" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  <link rel="stylesheet" href="/assets/fonts/fonts.css" />
  <link rel="stylesheet" href="/blog/blog.css" />
  <style>.stores{{display:flex;flex-wrap:wrap;gap:12px;margin-top:20px}}.stores a{{padding:12px 22px;border-radius:12px;background:#27223D;color:#fff;font-weight:700;text-decoration:none}}</style>
  <script type="application/ld+json">{json.dumps(graph, ensure_ascii=False)}</script>
</head>
<body>
  <main id="main">
    <header class="article-head landing-head">
      <div class="wrap">
        <p class="kicker">Pomi · PomiFocus</p>
        <h1>{e(d["h1"])}</h1>
        <p class="lead">{e(d["lead"])}</p>
        {stores}
      </div>
    </header>
    <article class="article-body">
{sections}
      <h2>{e(d["faq_title"])}</h2>
      <div class="faq">
{faq}      </div>
      <section class="cta">
        <h2>{e(d["cta"])}</h2>
        {stores}
      </section>
      <p>{legal}</p>
      <p>{langs}</p>
    </article>
  </main>
</body>
</html>
"""


if __name__ == "__main__":
    for code, d in DATA.items():
        os.makedirs(os.path.join(ROOT, code), exist_ok=True)
        with open(os.path.join(ROOT, code, "index.html"), "w", encoding="utf-8") as f:
            f.write(page(code, d))
    print("built", ", ".join(c + "/" for c in DATA))
