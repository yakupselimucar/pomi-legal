#!/usr/bin/env python3
"""Ana sayfanın statik İngilizce ve Portekizce kopyalarını üretir: en/index.html, pt/index.html.

Neden ayrı sayfa: index.html dili tarayıcıda JS ile değiştirir; arama motorları
ve yapay zeka tarayıcıları çoğunlukla yalnız ilk HTML'i okur. "pomodoro timer",
"pomodoro app" gibi İngilizce ve Brezilya'dan gelen Portekizce aramalar ancak
kendi dilinde, kendi adresinde bir sayfa varsa eşleşir. Çeviriler en/ ve pt/
altında HTML'e işlenir (hreflang ile ana sayfaya bağlı). Sayfa yine aynı betiği
çalıştırır, yani dil düğmeleri ve fetih haritası çalışmaya devam eder.

Kaynak tek: index.html içindeki `en: { ... }` ve `pt: { ... }` sözlükleri. Metin değişince:

    python3 .github/blog-tools/build_locales.py

Elle düzenlenen en/index.html ve pt/index.html bir sonraki çalıştırmada ezilir.
"""
import html as htmllib
import json
import os
import re
import sys

import build_countries
from locale_strings import PLANT_IDS, REGIONS, S, SHOT_EXTRA

# Ana sayfadaki canlı salon duyurusu (salonun kendisi bu dillerde İngilizce sayfada).
SALON_STRIP = {
    "de": ("Personen lernen gerade", "Zum Lernraum"),
    "es": ("personas se están concentrando ahora", "Ver la sala de estudio"),
    "fr": ("personnes se concentrent en ce moment", "Voir la salle d’étude"),
    "it": ("persone si stanno concentrando ora", "Vai alla sala studio"),
    "id": ("orang sedang fokus sekarang", "Lihat ruang belajar"),
    "ar": ("شخصًا يركّزون الآن", "ادخل قاعة الدراسة"),
    "sq": ("persona po fokusohen tani", "Shiko sallën e studimit"),
}

MAPS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "maps.json"), encoding="utf-8"))

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SITE = "https://pomifocus.com/"
ENTRY = re.compile(r"""(?:'([\w-]+)'|([A-Za-z_]\w*))\s*:\s*'((?:[^'\\]|\\.)*)'""")

# dil → (html lang, og:locale, dizin)
LOCALES = {
    "en": ("en", "en_US", "en"),
    "pt": ("pt-BR", "pt_BR", "pt"),
    "de": ("de", "de_DE", "de"),
    "es": ("es", "es_ES", "es"),
    "fr": ("fr", "fr_FR", "fr"),
    "it": ("it", "it_IT", "it"),
    "id": ("id", "id_ID", "id"),
    "ar": ("ar", "ar_AR", "ar"),
    "sq": ("sq", "sq_AL", "sq"),
}


def country_dict(code):
    """locale_strings + countries.json → index.html sözlüğüyle aynı anahtarlar."""
    d = dict(S[code])
    c = build_countries.DATA[code]
    plants = [p.strip() for p in d.pop("plants").split(",")]
    assert len(plants) == len(PLANT_IDS), code
    d["plants"] = dict(zip(PLANT_IDS, plants))
    d["step3p-t"] = d.pop("step3t")
    d.update(title=c["title"], description=c["desc"], mapS1b=REGIONS[code],
             timerHref="/pomodoro-timer/", libraryHref="/study-together/", salonHref="/study-together/#salon",
             salonNow=SALON_STRIP[code][0], salonGo=SALON_STRIP[code][1],
             guideHref="/blog/what-is-the-pomodoro-technique.html", blogHref="/blog/en.html",
             privacyHref=f"/{code}/privacy.html", termsHref=f"/{code}/terms.html")
    # Mağaza görsellerinde Pomicon/canlı kütüphane yok: yerlerine koleksiyon ve sıralama.
    extra = SHOT_EXTRA[code]
    d.update(shotPomiconCap=extra[0], shotPomiconAlt=extra[1], shotLibraryCap=extra[2],
             shotLibraryAlt=extra[3], screensLead=extra[4], mapHint=extra[5])
    for key, name in (("Timer", "timer"), ("Garden", "garden"), ("Map", "map"),
                      ("Pomicon", "collection"), ("Library", "ranking")):
        d["shot" + key] = f"/assets/screens/{name}-{code}.webp"
    return d


def extras(code, html):
    """Ülke sayfasına özgü ekler: SSS, FAQPage şeması, sözlük, RTL, ek yasal bağlantılar."""
    c = build_countries.DATA[code]
    d = country_dict(code)
    e = htmllib.escape
    store = {"ios": "https://apps.apple.com/app/id" + build_countries.APP_ID,
             "android": build_countries.PLAY + "&hl=" + code}
    dump = lambda o: json.dumps(o, ensure_ascii=False).replace("</", "<\\/")
    html = html.replace(f"window.POMI_PAGE_LANG = '{code}';",
                        f"window.POMI_PAGE_LANG = '{code}'; window.POMI_PAGE_STORE = {dump(store)}; "
                        f"window.POMI_PAGE_DICT = {dump(d)}; window.POMI_PAGE_MAP = {dump(MAPS[code])};", 1)
    faq_ld = {"@context": "https://schema.org", "@type": "FAQPage", "@id": f"{SITE}{code}/#faq",
              "inLanguage": code, "mainEntity": [
                  {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}}
                  for q, a in c["faq"]]}
    html = html.replace('<figure class="shot shot-wide">', '<figure class="shot">', 1)
    html = html.replace('width="844" height="390"', 'width="390" height="844"', 1)
    css = ("<style>.shots{grid-template-columns:repeat(5,minmax(0,1fr))}"
           "@media(max-width:860px){.shots{grid-template-columns:repeat(3,minmax(0,1fr))}}"
           "@media(max-width:640px){.shots{grid-template-columns:repeat(2,minmax(0,1fr))}}</style>")
    css += ("<style>.faq details{background:var(--paper);border:1px solid var(--line);border-radius:16px;"
           "padding:1rem 1.3rem;margin-bottom:.7rem}.faq summary{cursor:pointer;font-weight:700}"
           ".faq p{margin-top:.6rem;color:var(--ink-soft)}</style>")
    if code == "ar":
        css += ("<style>.skip{left:auto;right:-999px}.skip:focus{left:auto;right:0}.lang--menu .lang-panel{right:auto!important;left:0}.lang--menu .lang-panel .lang-btn"
                "{text-align:right!important}.brand{margin-right:0;margin-left:auto}.fc-clock,.store b{direction:ltr}</style>")
        html = html.replace('<html lang="ar">', '<html lang="ar" dir="rtl">', 1)
    html = html.replace("</head>", f'  {css}\n  <script type="application/ld+json">{dump(faq_ld)}</script>\n</head>', 1)
    faq = "".join(f"          <details><summary>{e(q)}</summary><p>{e(a)}</p></details>\n" for q, a in c["faq"])
    band = (f'<section class="band" id="faq" style="padding-top:0">\n      <div class="wrap">\n'
            f'        <div class="band-head"><h2>{e(c["faq_title"])}</h2></div>\n'
            f'        <div class="faq">\n{faq}        </div>\n      </div>\n    </section>\n\n    ')
    mark = "<!-- ══ Yasal / destek ══ -->"
    assert mark in html
    html = html.replace(mark, band + mark, 1)
    # etkin dil düğmesi (lang-menu.js bunu menüye taşır)
    html = html.replace('type="button">PT</button>',
                        f'type="button">PT</button>\n        <button class="lang-btn active" data-lang="{code}" type="button">{code.upper()}</button>', 1)
    more = "".join(f'<a href="{href}">{e(label)}</a>' for label, href in c["legal"][2:])
    if more:
        html = html.replace('<a href="mailto:support@pomifocus.com">', more + '<a href="mailto:support@pomifocus.com">', 1)
    return html
TR_TITLE_JS = "Pomi: Pomodoro Sayacı & Birlikte Ders Çalış | PomiFocus"


def read_dict(html, lang):
    """index.html'deki `<lang>: {` çeviri bloğunu (plants hariç) {anahtar: metin} olarak döndürür."""
    start = html.index(f"      {lang}: {{\n        title:")   # STORE.pt ile karışmasın
    end = html.index("plants: {", start)
    out = {}
    for m in ENTRY.finditer(html[start:end]):
        key = m.group(1) or m.group(2)
        out[key] = m.group(3).replace("\\'", "'")
    if "title" not in out or "heroTitle" not in out:
        sys.exit(f"{lang} sözlüğü okunamadı")
    return out


def esc_attr(s):
    return s.replace("&", "&amp;").replace('"', "&quot;")


def build(lang):
    html_lang, og_locale, folder = LOCALES[lang]
    url = SITE + folder + "/"
    html = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
    d = country_dict(lang) if lang in S else read_dict(html, lang)

    # 1) data-i18n içerikleri
    missing = []

    def fill(m):
        open_tag, tag, key, close = m.group(1), m.group(2), m.group(3), m.group(5)
        if key not in d:
            missing.append(key)
            return m.group(0)
        value = esc_attr(d[key]) if tag == "title" else d[key]
        return open_tag + value + close

    html = re.sub(r'(<(\w+)\b[^>]*\bdata-i18n="([\w-]+)"[^>]*>)(.*?)(</\2>)', fill, html, flags=re.S)
    if missing:
        sys.exit(f"{lang}'de eksik anahtar: " + ", ".join(sorted(set(missing))))

    # 1b) dile göre değişen bağlantılar (web sayacı, online kütüphane…)
    def fill_href(m):
        tag = m.group(0)
        key = re.search(r'data-i18n-href="([\w-]+)"', tag).group(1)
        if key not in d:
            sys.exit(f"{lang}'de eksik href anahtarı: {key}")
        return re.sub(r'href="[^"]*"', f'href="{d[key]}"', tag, count=1)

    html = re.sub(r'<a\b[^>]*\bdata-i18n-href="[\w-]+"[^>]*>', fill_href, html)

    # 1c) dile göre değişen görseller (ekran görüntüleri): data-i18n-src / data-i18n-alt
    def fill_img(m):
        tag = m.group(0)
        for attr, marker in (("src", "data-i18n-src"), ("alt", "data-i18n-alt")):
            km = re.search(marker + r'="([\w-]+)"', tag)
            if not km:
                continue
            if km.group(1) not in d:
                sys.exit(f"{lang}'de eksik görsel anahtarı: {km.group(1)}")
            tag = re.sub(r'(?<![\w-])' + attr + r'="[^"]*"', lambda _: f'{attr}="{esc_attr(d[km.group(1)])}"', tag, count=1)
        return tag

    html = re.sub(r'<img\b[^>]*\bdata-i18n-(?:src|alt)="[\w-]+"[^>]*>', fill_img, html, flags=re.S)

    def sub1(old, new, count=1):
        nonlocal html
        if html.count(old) < 1:
            sys.exit("bulunamadı: " + old[:70])
        html = html.replace(old, new, count)

    # 2) dil, başlık, açıklama, canonical, Open Graph
    sub1('<html lang="tr">', f'<html lang="{html_lang}">')
    sub1('<meta name="description" data-i18n-attr="description" content="',
         '<meta name="description" content="')
    html = re.sub(r'(<meta name="description" content=")[^"]*(")',
                  lambda m: m.group(1) + esc_attr(d["description"]) + m.group(2), html, count=1)
    html = re.sub(r'(<meta property="og:title" content=")[^"]*(")',
                  lambda m: m.group(1) + esc_attr(d["title"]) + m.group(2), html, count=1)
    html = re.sub(r'(<meta property="og:description" content=")[^"]*(")',
                  lambda m: m.group(1) + esc_attr(d["description"]) + m.group(2), html, count=1)
    sub1('<meta property="og:url" content="https://pomifocus.com/" />',
         f'<meta property="og:url" content="{url}" />')
    others = [l for l in ("tr_TR", "en_US", "pt_BR") if l != og_locale]
    sub1('<meta property="og:locale" content="tr_TR" />\n  <meta property="og:locale:alternate" content="en_US" />\n  <meta property="og:locale:alternate" content="pt_BR" />',
         f'<meta property="og:locale" content="{og_locale}" />\n'
         f'  <meta property="og:locale:alternate" content="{others[0]}" />\n'
         f'  <meta property="og:locale:alternate" content="{others[1]}" />')
    html = re.sub(r'  <link rel="alternate" hreflang="[^\n]*\n', '', html)   # ana sayfanın alternates'ı
    sub1('<link rel="canonical" href="https://pomifocus.com/" />',
         f'<link rel="canonical" href="{url}" />\n' + build_countries.alternates())

    # 3) JSON-LD: sayfa adı/açıklaması/dili
    sub1(f'"name": "{TR_TITLE_JS}",', f'"name": "{d["title"]}",')
    html = re.sub(r'("@id": "https://pomifocus.com/#webpage",\s*"url": ")[^"]*(")',
                  lambda m: m.group(1) + url + m.group(2), html, count=1)
    html = re.sub(r'("@id": "https://pomifocus.com/#webpage".*?"description": ")[^"]*(")',
                  lambda m: m.group(1) + d["description"].replace('"', '\\"') + m.group(2), html, count=1, flags=re.S)
    html = re.sub(r'("@id": "https://pomifocus.com/#webpage".*?"inLanguage": ")tr(")',
                  lambda m: m.group(1) + html_lang + m.group(2), html, count=1, flags=re.S)

    # 4) Dil düğmeleri: bu dil etkin
    sub1('<button class="lang-btn active" data-lang="tr"', '<button class="lang-btn" data-lang="tr"')
    if lang not in S:
        sub1(f'<button class="lang-btn" data-lang="{lang}"', f'<button class="lang-btn active" data-lang="{lang}"')

    # 5) Bu sayfa kendi dilinde açılır (kayıtlı tercih/tarayıcı dili sayfa dilini ezmesin)
    sub1("<script>document.documentElement.classList.add('js');</script>",
         f"<script>document.documentElement.classList.add('js'); window.POMI_PAGE_LANG = '{lang}';</script>")

    # 6) Göreli bağlantılar bir üst dizine; blog yazıları EN
    html = html.replace('href="blog/"', 'href="../blog/en.html"')
    html = re.sub(r'href="(?!https?:|mailto:|#|\.\./|/|data:|javascript:)([\w.-]+\.html)"',
                  r'href="../\1"', html)
    html = html.replace('href="./#', 'href="../#')

    if lang in S:
        html = extras(lang, html)

    out_dir = os.path.join(ROOT, folder)
    os.makedirs(out_dir, exist_ok=True)
    with open(os.path.join(out_dir, "index.html"), "w", encoding="utf-8") as f:
        f.write(html)
    print(f"{folder}/index.html yazıldı ({len(d)} anahtar)")


if __name__ == "__main__":
    for code in LOCALES:
        build(code)
