def source_li(src):
    doi = source_doi(src)
    if doi:
        return f'{src} <a href="https://doi.org/{doi}" rel="noopener">doi:{doi}</a>'
    url = source_url(src)
    if url:
        host = url.split("/")[2].replace("www.", "")
        return f'{src} <a href="{url}" rel="noopener">{host}</a>'
    return src


# -*- coding: utf-8 -*-
"""Pomi blog üretici.

posts*.py modüllerindeki içerikten şunları üretir:
  blog/<slug>.html   her yazı (BlogPosting + BreadcrumbList + FAQPage [+ ItemList] JSON-LD)
  blog/index.html    Türkçe dizin (kategori gruplu)
  blog/en.html       İngilizce dizin
  blog/pt.html       Brezilya Portekizcesi dizin
  blog/feed.xml      RSS
  sitemap.xml        kök sitemap (statik sayfalar + tüm yazılar)
  llms-full.txt      tüm yazıların düz metni (yapay zeka botları için)
  llms.txt           yalnızca <!-- blog:start --> ... <!-- blog:end --> arası yenilenir
  pomodoro-sayaci/, pomodoro-timer/, online-kutuphane/, study-together/
                     anahtar kelime açılış sayfaları (içerik: landing_content.py)

Neden tek betik: yeni yazı eklenince sitemap/llms/feed'in elle güncellenmesi
unutuluyordu; her şey tek kaynaktan türeyince tutarsızlık kalmıyor.
"""
import json, html, os, re, sys, unicodedata
from html.parser import HTMLParser
sys.path.insert(0, os.path.dirname(__file__))
from brand_mark import BRAND_SVG
import qr
import posts, posts_technique, posts_students, posts_product, posts_en, posts_pt, posts_changelog, posts_countries, landing_content, seo_meta

POSTS = (posts.POSTS + posts_technique.POSTS + posts_students.POSTS + posts_product.POSTS
         + posts_en.POSTS + posts_pt.POSTS + posts_changelog.POSTS + posts_countries.POSTS)

# Arama sonucu başlık/açıklama uzunlukları seo_meta.py'den (hedef: title<=60, desc<=160).
SEO_WARNINGS = seo_meta.apply(POSTS + landing_content.PAGES)

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
OUT = os.path.join(ROOT, "blog")
SITE = "https://pomifocus.com/"
BLOG = SITE + "blog/"
LOGO = SITE + "assets/pomi-logo-512.png"          # schema logosu (kendi alan adımızda, kalıcı)
OG_IMAGE = SITE + "assets/og-default.png"         # 1200x630 paylaşım görseli (og:image, twitter:image, BlogPosting.image)

def og_png(slug):
    """Yazıya özel 1200x630 paylaşım görseli (make_og.py); yoksa ortak görsel."""
    return SITE + f"assets/og/{slug}.png" if os.path.exists(os.path.join(ROOT, "assets", "og", slug + ".png")) else OG_IMAGE


# Rehber yazılarına gerçek uygulama ekranları (assets/screens/*.webp). slug -> [(kaçıncı <h2>, ekran)].
# Görsel ilgili bölümün ilk paragrafından sonra girer. Ekrandaki sayılar örnek veridir; alt metin iddia kurmaz.
POST_SCREENS = {
    "pomi-nasil-kullanilir": [(0, "timer"), (1, "garden"), (3, "map")],
    "how-to-use-pomi": [(0, "timer"), (1, "garden"), (3, "map")],
    "como-usar-o-pomi": [(0, "timer"), (1, "garden"), (3, "map")],
    "pomi-fetih-haritasi-nasil-calisir": [(0, "map")],
}
SCREEN_ALT = {
    "tr": {"timer": "Pomi'nin pomodoro sayacı ekranı: 25:00 geri sayım halkası ve başlat düğmesi",
           "garden": "Pomi'nin piksel bahçe ekranı: odak seanslarıyla büyüyen bitki koleksiyonu",
           "map": "Pomi fetih haritası ekranı: Türkiye haritasında şehirlerin haftalık odak sıralaması"},
    "en": {"timer": "Pomi's Pomodoro timer screen: a 25:00 countdown ring and a start button",
           "garden": "Pomi's pixel garden screen: a plant collection that grows with focus sessions",
           "map": "Pomi's conquest map screen: weekly focus ranking of cities on a map of Turkey"},
    "pt": {"timer": "Tela do timer Pomodoro do Pomi: anel de contagem regressiva de 25:00 e botão de iniciar",
           "garden": "Tela do jardim de pixels do Pomi: coleção de plantas que cresce com as sessões de foco",
           "map": "Tela do mapa de conquista do Pomi: ranking semanal de foco dos estados no mapa do Brasil"},
}


def with_screens(p):
    """Yazı gövdesine ekran görüntülerini yerleştirir.

    İki kaynak: POST_SCREENS (sabit rehber ekranları) ve yazının kendi `screens` alanı
    (sürüm notları): [dict(h2=<kaçıncı <h2>>, file="<assets/screens/ altındaki ad>", alt="...", w=390, h=844)].
    """
    body = p["body"]
    plan = [(i, f"{scr}-{p['lang']}", SCREEN_ALT[p["lang"]][scr], 390, 844) for i, scr in POST_SCREENS.get(p["slug"], [])]
    plan += [(x["h2"], x["file"], x["alt"], x.get("w", 390), x.get("h", 844)) for x in p.get("screens", [])]
    if not plan:
        return body
    h2s = [m.start() for m in re.finditer(r"<h2[ >]", body)]
    inserts = []
    for idx, file, alt, w, h in plan:
        if idx >= len(h2s):
            continue
        end = body.find("</p>", h2s[idx])
        if end == -1:
            continue
        fig = (f'\n<figure class="post-screen"><img src="/assets/screens/{file}.webp" width="{w}" height="{h}" '
               f'alt="{html.escape(alt)}" loading="lazy" decoding="async" /></figure>')
        inserts.append((end + 4, fig))
    for pos, fig in sorted(inserts, reverse=True):
        body = body[:pos] + fig + body[pos:]
    return body


def og_figure(slug, alt):
    """Yazı içi küçük görsel (WebP, boyutlu, tembel yüklenir); dosya yoksa boş."""
    if not os.path.exists(os.path.join(ROOT, "assets", "og", slug + ".webp")):
        return ""
    return (f'<figure class="post-figure"><img src="/assets/og/{slug}.webp" width="720" height="378" '
            f'alt="{html.escape(alt)}" loading="lazy" decoding="async" /></figure>\n\n')

IOS = "https://apps.apple.com/tr/app/id6784132034"
ANDROID = "https://play.google.com/store/apps/details?id=com.yakupselimucar.pomi"
RELATED_MAX = 3

# Üç dil: tr (birincil), en, pt-BR. Çeviri grubu anahtarı Türkçe yazının slug'ıdır
# (en ve pt yazıların `pair` alanı Türkçe slug'ı gösterir).
LANGS = ["tr", "en", "pt"]
HTML_LANG = {"tr": "tr", "en": "en", "pt": "pt-BR"}    # <html lang>, hreflang, inLanguage
OG_LOCALE = {"tr": "tr_TR", "en": "en_US", "pt": "pt_BR"}
# Brezilya mağazası: index.html'deki STORE.pt ile aynı olmalı.
IOS_PT = "https://apps.apple.com/br/app/id6784132034?l=pt-BR"
ANDROID_PT = "https://play.google.com/store/apps/details?id=com.yakupselimucar.pomi&hl=pt_BR&gl=BR"
STORES = {"tr": (IOS, ANDROID), "en": (IOS, ANDROID), "pt": (IOS_PT, ANDROID_PT)}
HOME_REL = {"tr": "../", "en": "../en/", "pt": "../pt/"}   # blog/ ve açılış sayfalarından bakınca
BLOG_FILE = {"tr": "", "en": "en.html", "pt": "pt.html"}

# Google arama sonucundaki favicon taranabilir bir dosya URL'si ister; data: URI olmaz.
FAVICON_LINKS = ('  <link rel="icon" href="/favicon.ico" sizes="48x48" />\n'
                 '  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml" />\n'
                 '  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />\n'
                 '  <link rel="manifest" href="/site.webmanifest" />')

T = {
  "tr": dict(skip="İçeriğe geç", home="Ana sayfa", blog="Blog", support="Destek", get="İndir",
             nav_how="Nasıl çalışır", nav_features="Özellikler", nav_conquest="Fetih", nav_collection="Koleksiyon",
             nav_aria="Bölümler", by="Yazan", updated="Güncellendi", read="dk okuma",
             tldr="Kısa cevap", faq="Sık sorulan sorular", related="Bunları da oku", sources="Kaynaklar",
             cta_h="Pomi'yi ücretsiz dene", cta_p="Reklamsız, çevrimdışı çalışır. iPhone, iPad ve Android'de.",
             ios="App Store", android="Google Play",
             disclosure="Şeffaflık notu: Bu yazı Pomi'nin geliştiricisi tarafından yazıldı. Diğer uygulamalarla ilgili bilgiler yazının yayımlandığı tarihte herkese açık mağaza sayfalarına dayanır; fiyat ve özellikler değişebilir. Bir hata görürsen <a href=\"mailto:support@pomifocus.com\">yaz</a>, düzeltelim.",
             copyright="© 2026 Pomi — Yakup Selim Uçar tarafından geliştirildi · Konya, Türkiye", privacy="Gizlilik", terms="Şartlar",
             switch_to="Türkçe oku", blog_title="Pomi Blog · Odak, Pomodoro ve birlikte çalışma",
             blog_desc="Pomodoro tekniği, odaklanma araçları ve öğrenciler için verimlilik rehberleri. Pomi ekibinden kısa, kaynaklı yazılar.",
             blog_h1="Odak üzerine <span class=\"accent\">kısa yazılar</span>",
             blog_lead="Pomodoro tekniği, odaklanma uygulamaları ve birlikte ders çalışma üzerine rehberler. Süslü sözler yok; denenmiş yöntemler ve dürüst karşılaştırmalar.",
             count="yazı", rss="RSS", all_posts="Tüm yazılar", maker="Yapımcı",
             nav_timer="Pomodoro sayacı", timer_href="/pomodoro-sayaci/",
             library="Online kütüphane", library_href="/online-kutuphane/"),
  "en": dict(skip="Skip to content", home="Home", blog="Blog", support="Support", get="Get the app",
             nav_how="How it works", nav_features="Features", nav_conquest="Conquest", nav_collection="Collection",
             nav_aria="Sections", by="By", updated="Updated", read="min read",
             tldr="Short answer", faq="Frequently asked questions", related="Keep reading", sources="Sources",
             cta_h="Try Pomi for free", cta_p="No ads, works offline. On iPhone, iPad and Android.",
             ios="App Store", android="Google Play",
             disclosure="Transparency note: This article was written by the developer of Pomi. Information about other apps is based on their public store listings at the time of publishing; prices and features may change. Spotted a mistake? <a href=\"mailto:support@pomifocus.com\">Email us</a> and we will fix it.",
             copyright="© 2026 Pomi — developed by Yakup Selim Uçar · Konya, Türkiye", privacy="Privacy", terms="Terms",
             switch_to="Read in English", blog_title="Pomi Blog · Focus, Pomodoro and studying together",
             blog_desc="Guides on the Pomodoro technique, focus apps and productivity for students. Short, sourced articles from the Pomi team.",
             blog_h1="Short reads on <span class=\"accent\">focus</span>",
             blog_lead="Guides on the Pomodoro technique, focus apps and studying together. No fluff; tested methods and honest comparisons.",
             count="articles", rss="RSS", all_posts="All articles", maker="Maker",
             nav_timer="Pomodoro timer", timer_href="/pomodoro-timer/",
             library="Study together", library_href="/study-together/"),
  "pt": dict(skip="Ir para o conteúdo", home="Início", blog="Blog", support="Suporte", get="Baixar o app",
             nav_how="Como funciona", nav_features="Recursos", nav_conquest="Conquista", nav_collection="Coleção",
             nav_aria="Seções", by="Por", updated="Atualizado em", read="min de leitura",
             tldr="Resposta rápida", faq="Perguntas frequentes", related="Continue lendo", sources="Fontes",
             cta_h="Experimente o Pomi de graça", cta_p="Sem anúncios e funciona offline. No iPhone, iPad e Android.",
             ios="App Store", android="Google Play",
             disclosure="Nota de transparência: este artigo foi escrito pelo desenvolvedor do Pomi. As informações sobre outros apps se baseiam nas páginas públicas das lojas na data de publicação; preços e recursos podem mudar. Encontrou um erro? <a href=\"mailto:support@pomifocus.com\">Escreva para a gente</a> e vamos corrigir.",
             copyright="© 2026 Pomi — desenvolvido por Yakup Selim Uçar · Konya, Turquia", privacy="Privacidade", terms="Termos",
             switch_to="Ler em português", blog_title="Blog do Pomi · Foco, Pomodoro e estudo em grupo",
             blog_desc="Guias sobre a técnica Pomodoro, apps de foco e produtividade para estudantes. Textos curtos e com fontes, feitos pela equipe do Pomi.",
             blog_h1="Leituras rápidas sobre <span class=\"accent\">foco</span>",
             blog_lead="Guias sobre a técnica Pomodoro, apps de foco e estudo em grupo. Sem enrolação: métodos testados e comparações honestas.",
             count="artigos", rss="RSS", all_posts="Todos os artigos", maker="Criador",
             nav_timer="Timer Pomodoro", timer_href="/timer-pomodoro/",
             library="Estudar junto", library_href="/estudar-junto/"),
}

# Dizin sayfasında kategori sırası (burada olmayanlar sona eklenir).
SECTION_ORDER = {
  "tr": ["Temel bilgi", "Rehber", "Karşılaştırma", "Öğrenciler", "Pomi", "Sürüm notları"],
  "en": ["Basics", "Guide", "Comparison", "Students", "Pomi", "Release notes"],
  "pt": ["Básico", "Guia", "Comparação", "Estudantes", "Pomi", "Notas de versão"],
}

def group_key(p):
    """Çeviri grubu: Türkçe yazının slug'ı."""
    return p["slug"] if p["lang"] == "tr" else p.get("pair", p["slug"])

def siblings(p, all_posts):
    """Aynı yazının diğer dillerdeki sürümleri: {lang: post}."""
    k = group_key(p)
    return {q["lang"]: q for q in all_posts if q is not p and group_key(q) == k}

def blog_href(lang, base="./"):
    return base + BLOG_FILE[lang]

def blog_url(lang):
    return BLOG + BLOG_FILE[lang]

def x_default_url(p, sibs):
    """x-default: İngilizce sürüm varsa o, yoksa Türkçe."""
    group = {**sibs, p["lang"]: p}
    q = group.get("en") or group.get("tr") or p
    return BLOG + q["slug"] + ".html"

def switch_link(lang, href):
    """Başka dile geçiş bağlantısı; tercihi de hatırlatır (ana sayfa dili buna bakar)."""
    return (f'<a href="{href}" hreflang="{HTML_LANG[lang]}" lang="{HTML_LANG[lang]}" '
            f'onclick="try{{localStorage.setItem(\'pomi-lang\',\'{lang}\')}}catch(e){{}}">{T[lang]["switch_to"]}</a>')

def nav(lang, current, alts=None, base="./"):
    """Ana sayfayla (index.html) birebir aynı üst bar.

    Neden: blogdan ana sayfaya geçerken bar'ın değişmesi ayrı bir siteye
    gidilmiş hissi veriyordu. Bölüm linkleri ../#… ile ana sayfaya döner.
    alts: {dil: href} — bu sayfanın diğer dillerdeki karşılığı. Karşılığı olmayan
    dil, o dilin blog dizinine gider.
    base: blog dizinine göreli yol (açılış sayfalarında "../blog/").
    """
    t = T[lang]
    home = HOME_REL[lang]   # en/ ve pt/ statik ana sayfalar
    alts = alts or {}
    pill = []
    for l in LANGS:
        if l == lang:
            pill.append(f'<a class="lang-btn active" href="#" aria-current="true">{l.upper()}</a>')
        else:
            pill.append(f'<a class="lang-btn" href="{alts.get(l, blog_href(l, base))}" hreflang="{HTML_LANG[l]}" '
                        f'onclick="try{{localStorage.setItem(\'pomi-lang\',\'{l}\')}}catch(e){{}}">{l.upper()}</a>')
    pill_html = "\n        ".join(pill)
    q = "" if lang != "pt" else "?lang=pt"   # destek/yapımcı sayfaları üç dilli; dili URL'den alır
    return f"""  <a class="skip" href="#main">{t['skip']}</a>
  <header class="nav">
    <div class="wrap">
      <a class="brand" href="{home}" aria-label="Pomi">{BRAND_SVG}<span>Pomi</span></a>
      <nav class="nav-links" aria-label="{t['nav_aria']}">
        <a href="{home}#how">{t['nav_how']}</a>
        <a href="{home}#features">{t['nav_features']}</a>
        <a href="{home}#conquest">{t['nav_conquest']}</a>
        <a href="{t['timer_href']}"{' aria-current="page"' if current=='timer' else ''}>{t['nav_timer']}</a>
        <a href="{blog_href(lang, base)}"{' aria-current="page"' if current=='blog' else ''}>{t['blog']}</a>
        <a href="../about.html{q}">{t['maker']}</a>
        <a href="../support.html{q}">{t['support']}</a>
      </nav>
      <div class="lang" role="group" aria-label="Dil / Language">
        {pill_html}
      </div>
      <a class="btn btn-primary btn-sm" href="{home}#get">{t['get']}</a>
    </div>
  </header>
"""

def footer(lang, base=""):
    t = T[lang]
    q = "" if lang != "pt" else "?lang=pt"
    privacy = "../pt/privacidade.html" if lang == "pt" else "../privacy.html"   # pt'nin statik LGPD sayfası var
    return f"""  <footer class="site">
    <div class="wrap">
      <span>{t['copyright']}</span>
      <span class="fl">
        <a href="{privacy}">{t['privacy']}</a>
        <a href="../terms.html{q}">{t['terms']}</a>
        <a href="../support.html{q}">{t['support']}</a>
        <a href="{t['timer_href']}">{t['nav_timer']}</a>
        <a href="{t['library_href']}">{t['library']}</a>
        <a href="../about.html{q}">{t['maker']}</a>
        <a href="{base}feed.xml">{t['rss']}</a>
        <a href="mailto:support@pomifocus.com">support@pomifocus.com</a>
        <a href="https://www.linkedin.com/company/pomifocus" rel="noopener">LinkedIn</a>
        <a href="{STORES[lang][0]}" rel="noopener">App Store</a>
      </span>
    </div>
    <div class="wrap" style="display:flex;justify-content:flex-end;border-top:1px solid rgba(39,34,61,.08);padding-top:1.1rem;margin-top:.4rem"><a href="https://www.saashub.com/pomi?utm_source=badge&amp;utm_campaign=badge&amp;utm_content=pomi&amp;badge_variant=color&amp;badge_kind=approved" target="_blank" rel="noopener" style="display:inline-block;line-height:0;padding:0;background:none;border:0;box-shadow:none"><img src="/assets/saashub-approved.png" alt="Pomi on SaaSHub" width="120" height="40" loading="lazy" style="display:block"></a></div>
  </footer>
"""

# Kaynak -> DOI (Crossref ile başlıkları tek tek doğrulandı, 30-11-2026). Kaynak metni bu önekle
# başlıyorsa görünür listeye tıklanabilir DOI bağlantısı ve `citation.url` eklenir.
SOURCE_DOI = {
    "Dunlosky, J.": "10.1177/1529100612453266",
    "Roediger, H. L.": "10.1111/j.1467-9280.2006.01693.x",
    "Cepeda, N. J.": "10.1037/0033-2909.132.3.354",
    "Rohrer, D. &amp; Taylor": "10.1007/s11251-007-9015-8",
    "Zajonc, R. B.": "10.1126/science.149.3681.269",
    "Hamari, J.": "10.1109/HICSS.2014.377",
    "Deci, E. L. &amp; Ryan": "10.1207/S15327965PLI1104_01",
    "Deci, E. L., Koestner": "10.1037/0033-2909.125.6.627",
    "Lally, P.": "10.1002/ejsp.674",
    "Ariga, A.": "10.1016/j.cognition.2010.12.007",
    "Ward, A. F.": "10.1086/691462",
    "Steel, P.": "10.1037/0033-2909.133.1.65",
    "Sirois, F.": "10.1111/spc3.12011",
    "Gollwitzer, P. M.": "10.1037/0003-066X.54.7.493",
    "Ericsson, K. A.": "10.1037/0033-295X.100.3.363",
    "Wohl, M. J. A.": "10.1016/j.paid.2010.01.029",
    "Perham, N.": "10.1002/acp.2994",
    "Mehta, R.": "10.1086/665048",
    "Söderlund, G.": "10.1111/j.1469-7610.2007.01749.x",
    "Haapakangas, A.": "10.3813/aaa.918444",
    "Mark, G.": "10.1145/1357054.1357072",
    "Thornton, B.": "10.1027/1864-9335/a000216",
}
# DOI'si olmayan kitaplar için yazarın/yayıncının resmî sayfası (curl ile 200 doğrulandı, 30-11-2026).
SOURCE_URL = {
    "Cirillo, F.": "https://www.francescocirillo.com/",
    "Newport, C.": "https://calnewport.com/deep-work-rules-for-focused-success-in-a-distracted-world/",
    "Allen, D.": "https://gettingthingsdone.com/",
}


def source_doi(src):
    for key, doi in SOURCE_DOI.items():
        if src.startswith(key):
            return doi
    return None


def source_url(src):
    """DOI varsa doi.org, yoksa resmî sayfa; ikisi de yoksa None."""
    doi = source_doi(src)
    if doi:
        return "https://doi.org/" + doi
    for key, url in SOURCE_URL.items():
        if src.startswith(key):
            return url
    return None


def source_li(src):
    doi = source_doi(src)
    if not doi:
        return src
    return f'{src} <a href="https://doi.org/{doi}" rel="noopener">doi:{doi}</a>'


def head_common(title, desc, url, lang, extra="", base="", og=None):
    return f"""<!DOCTYPE html>
<html lang="{HTML_LANG[lang]}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{html.escape(title)}</title>
  <meta name="description" content="{html.escape(desc)}" />
  <meta name="theme-color" content="#FDFAF2" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <link rel="canonical" href="{url}" />
  <link rel="alternate" type="application/rss+xml" title="Pomi Blog" href="{BLOG}feed.xml" />
  <meta property="og:site_name" content="Pomi" />
  <meta property="og:title" content="{html.escape(title)}" />
  <meta property="og:description" content="{html.escape(desc)}" />
  <meta property="og:url" content="{url}" />
  <meta property="og:image" content="{og or OG_IMAGE}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:locale" content="{OG_LOCALE[lang]}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content="{og or OG_IMAGE}" />
{extra}{FAVICON_LINKS}
  <link rel="preload" href="/assets/fonts/pixelify-sans-400-700-latin.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="preload" href="/assets/fonts/dm-sans-latin.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="stylesheet" href="/assets/fonts/fonts.css" />
  <link rel="stylesheet" href="{base}blog.css" />
"""

def ld(obj):
    return '  <script type="application/ld+json">\n' + json.dumps(obj, ensure_ascii=False, indent=2) + '\n  </script>\n'

def person():
    return {"@type": "Person", "@id": SITE + "#founder", "name": "Yakup Selim Uçar",
            "url": SITE + "about.html", "jobTitle": "Pomi geliştiricisi",
            "sameAs": ["https://github.com/yakupselimucar", "https://www.linkedin.com/in/yakup-selim-ucar/", "https://www.threads.com/@yakupselim_ucar", "https://www.instagram.com/yakupselim_ucar/", "https://medium.com/@yakupselimucar", IOS, ANDROID]}

def pick_related(p, all_posts):
    """Aynı dildeki yazılardan en fazla RELATED_MAX tane: önce açıkça belirtilenler,
    sonra aynı kategori, sonra kalanlar. 14 kartlık liste okuru boğuyordu."""
    same_lang = [q for q in all_posts if q["lang"] == p["lang"] and q["slug"] != p["slug"]]
    by_slug = {q["slug"]: q for q in same_lang}
    chosen = [by_slug[s] for s in p.get("related", []) if s in by_slug]
    for q in same_lang:
        if len(chosen) >= RELATED_MAX: break
        if q not in chosen and q["section"] == p["section"]: chosen.append(q)
    for q in same_lang:
        if len(chosen) >= RELATED_MAX: break
        if q not in chosen: chosen.append(q)
    return chosen[:RELATED_MAX]

def card(q, t, with_meta=False, base=""):
    meta = f'<div class="meta"><time datetime="{q["date"]}">{q["date_human"]}</time><span>{q["read"]} {t["read"]}</span></div>' if with_meta else ""
    return f'<li><a class="post-card" href="{base}{q["slug"]}.html"><span class="kicker">{q["section"]}</span><h3>{html.escape(q["title"])}</h3><p>{html.escape(q["desc"])}</p>{meta}</a></li>'

def post_page(p, all_posts):
    lang = p["lang"]; t = T[lang]
    url = BLOG + p["slug"] + ".html"
    sibs = siblings(p, all_posts)
    extra = f'  <meta property="og:type" content="article" />\n  <meta property="article:published_time" content="{p["date"]}" />\n  <meta property="article:modified_time" content="{p.get("modified", p["date"])}" />\n  <meta property="article:author" content="Yakup Selim Uçar" />\n'
    if sibs:
        extra += f'  <link rel="alternate" hreflang="{HTML_LANG[lang]}" href="{url}" />\n'
        for l in LANGS:
            if l in sibs:
                extra += f'  <link rel="alternate" hreflang="{HTML_LANG[l]}" href="{BLOG}{sibs[l]["slug"]}.html" />\n'
        extra += f'  <link rel="alternate" hreflang="x-default" href="{x_default_url(p, sibs)}" />\n'
    article = {"@type": "BlogPosting", "@id": url + "#article", "mainEntityOfPage": url, "url": url,
         "headline": p["title"], "description": p["desc"], "inLanguage": HTML_LANG[lang],
         "datePublished": p["date"], "dateModified": p.get("modified", p["date"]),
         "author": {"@id": SITE + "#founder"},
         "publisher": {"@id": SITE + "#organization"},
         "image": og_png(p["slug"]),
         "isPartOf": {"@id": BLOG + "#blog"},
         "about": {"@id": SITE + "#app"},
         "keywords": p["keywords"],
         "wordCount": p.get("words", 0),
         "articleSection": p["section"]}
    if p.get("sources"):
        article["citation"] = [dict({"@type": "CreativeWork", "name": re.sub(r"<[^>]+>", "", s)}, **({"url": source_url(s)} if source_url(s) else {})) for s in p["sources"]]
    graph = [person(), article,
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Pomi", "item": SITE},
            {"@type": "ListItem", "position": 2, "name": "Blog", "item": blog_url(lang)},
            {"@type": "ListItem", "position": 3, "name": p["title"], "item": url}]},
    ]
    if p.get("faq"):
        graph.append({"@type": "FAQPage", "@id": url + "#faq",
                      "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in p["faq"]]})
    if p.get("itemlist"):
        graph.append({"@type": "ItemList", "@id": url + "#list", "name": p["title"], "numberOfItems": len(p["itemlist"]),
                      "itemListOrder": "https://schema.org/ItemListOrderAscending",
                      "itemListElement": [{"@type": "ListItem", "position": i+1, "name": n, "url": u} for i, (n, u) in enumerate(p["itemlist"])]})
    if p.get("howto"):
        h = p["howto"]
        graph.append({"@type": "HowTo", "@id": url + "#howto", "name": h["name"],
                      "step": [{"@type": "HowToStep", "position": i+1, "name": n, "text": txt} for i, (n, txt) in enumerate(h["steps"])]})
    extra += ld({"@context": "https://schema.org", "@graph": graph})

    faq_html = ""
    if p.get("faq"):
        faq_html = f'<h2 id="faq">{t["faq"]}</h2>\n<div class="faq">\n' + "\n".join(
            f'  <details><summary>{html.escape(q)}</summary><p>{html.escape(a)}</p></details>' for q, a in p["faq"]) + "\n</div>\n"
    src_html = ""
    if p.get("sources"):
        src_html = f'<h2 id="kaynaklar">{t["sources"]}</h2>\n<ol class="sources">\n' + "\n".join(f"  <li>{source_li(s)}</li>" for s in p["sources"]) + "\n</ol>\n"

    rel_html = "".join("    " + card(q, t) + "\n" for q in pick_related(p, all_posts))
    lang_link = " ".join(switch_link(l, f"{sibs[l]['slug']}.html") for l in LANGS if l in sibs)
    st = STORES[lang]
    body = f"""<body>
{nav(lang, 'blog', {l: f"{q['slug']}.html" for l, q in sibs.items()})}
  <main id="main">
    <header class="article-head">
      <div class="wrap">
        <ol class="breadcrumb" aria-label="Breadcrumb">
          <li><a href="../">Pomi</a></li>
          <li><a href="{blog_href(lang)}">{t['blog']}</a></li>
          <li aria-current="page">{html.escape(p['short'])}</li>
        </ol>
        <p class="kicker">{p['section']}</p>
        <h1>{p['h1']}</h1>
        <p class="lead">{p['lead']}</p>
        <div class="meta">
          <span class="author">{BRAND_SVG}{t['by']} Yakup Selim Uçar</span>
          <time datetime="{p['date']}">{p['date_human']}</time>
          <span>{p['read']} {t['read']}</span>
          {lang_link}
        </div>
      </div>
    </header>

    <article class="article-body">
      <div class="tldr">
        <p class="kicker">{t['tldr']}</p>
        {p['tldr']}
      </div>

{og_figure(p['slug'], p['title'])}{with_screens(p)}

{faq_html}{src_html}
      <section class="cta">
        <h2>{t['cta_h']}</h2>
        <p>{t['cta_p']}</p>
        <div class="stores">
          <a class="store" href="{st[0]}" rel="noopener">{t['ios']}</a>
          <a class="store" href="{st[1]}" rel="noopener">{t['android']}</a>
        </div>
      </section>

      <p class="disclosure">{t['disclosure']}</p>

      <section class="related">
        <h2>{t['related']}</h2>
        <ul class="post-list">
{rel_html}        </ul>
        <p class="all-link"><a href="{blog_href(lang)}">{t['all_posts']} →</a></p>
      </section>
    </article>
  </main>
{footer(lang)}<script src="/assets/lang-menu.js" defer></script></body>
</html>
"""
    return head_common(p["title"], p["desc"], url, lang, extra, og=og_png(p["slug"])) + "</head>\n" + body

def section_id(name):
    """Kategori adından sabit bir #id (ç, ã, é… gibi harfleri sadeleştirir)."""
    ascii_ = unicodedata.normalize("NFKD", name.lower().replace("ı", "i")).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", ascii_).strip("-")

def index_page(lang, all_posts):
    t = T[lang]
    url = blog_url(lang)
    posts_l = [q for q in all_posts if q["lang"] == lang]
    extra = '  <meta property="og:type" content="website" />\n'
    extra += "".join(f'  <link rel="alternate" hreflang="{HTML_LANG[l]}" href="{blog_url(l)}" />\n' for l in LANGS)
    extra += f'  <link rel="alternate" hreflang="x-default" href="{blog_url("en")}" />\n'
    graph = [person(), {
        "@type": "Blog", "@id": BLOG + "#blog", "url": url, "name": "Pomi Blog",
        "description": t["blog_desc"], "inLanguage": HTML_LANG[lang],
        "publisher": {"@id": SITE + "#organization"}, "author": {"@id": SITE + "#founder"},
        "isPartOf": {"@id": SITE + "#website"},
        "blogPost": [{"@type": "BlogPosting", "@id": BLOG + q["slug"] + ".html#article", "headline": q["title"], "url": BLOG + q["slug"] + ".html", "datePublished": q["date"], "inLanguage": HTML_LANG[q["lang"]]} for q in posts_l]},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Pomi", "item": SITE},
            {"@type": "ListItem", "position": 2, "name": "Blog", "item": url}]}]
    extra += ld({"@context": "https://schema.org", "@graph": graph})

    order = SECTION_ORDER[lang]
    sections = sorted({q["section"] for q in posts_l}, key=lambda s: (order.index(s) if s in order else 99, s))
    groups = ""
    for s in sections:
        items = [q for q in posts_l if q["section"] == s]
        sid = section_id(s)
        groups += f'    <section class="wrap post-section" id="{sid}" aria-labelledby="{sid}-h">\n      <h2 id="{sid}-h" class="section-h">{html.escape(s)} <span class="n">{len(items)}</span></h2>\n      <ul class="post-grid">\n'
        groups += "".join("        " + card(q, t, True) + "\n" for q in items)
        groups += "      </ul>\n    </section>\n"
    toc = " ".join(f'<a href="#{section_id(s)}">{html.escape(s)}</a>' for s in sections)
    switch = " ".join(switch_link(l, blog_href(l)) for l in LANGS if l != lang)
    body = f"""<body>
{nav(lang, 'blog')}
  <main id="main">
    <section class="blog-hero">
      <div class="wrap">
        <p class="kicker">Pomi Blog <span class="lang-switch">{switch}</span></p>
        <h1>{t['blog_h1']}</h1>
        <p>{t['blog_lead']}</p>
        <nav class="topics" aria-label="{t['nav_aria']}">{toc} <span class="total">{len(posts_l)} {t['count']}</span></nav>
      </div>
    </section>
{groups}  </main>
{footer(lang)}<script src="/assets/lang-menu.js" defer></script></body>
</html>
"""
    return head_common(t["blog_title"], t["blog_desc"], url, lang, extra) + "</head>\n" + body

def feed(all_posts):
    items = "".join(f"""  <item>
    <title>{html.escape(q['title'])}</title>
    <link>{BLOG}{q['slug']}.html</link>
    <guid isPermaLink="true">{BLOG}{q['slug']}.html</guid>
    <pubDate>{q['rfc822']}</pubDate>
    <description>{html.escape(q['desc'])}</description>
    <category>{html.escape(q['section'])}</category>
    <dc:language>{HTML_LANG[q['lang']]}</dc:language>
  </item>
""" for q in sorted(all_posts, key=lambda q: q["date"], reverse=True))
    return f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
<channel>
  <title>Pomi Blog</title>
  <link>{BLOG}</link>
  <atom:link href="{BLOG}feed.xml" rel="self" type="application/rss+xml" />
  <description>Pomodoro tekniği, odaklanma uygulamaları ve birlikte ders çalışma üzerine yazılar. Articles on the Pomodoro technique, focus apps and studying together. Artigos sobre a técnica Pomodoro, apps de foco e estudo em grupo.</description>
  <language>tr</language>
{items}</channel>
</rss>
"""

STATIC_PAGES = [("", "2026-10-23"), ("en/", "2026-10-23"), ("pt/", "2026-10-23"), ("about.html", "2026-12-09"), ("support.html", "2026-10-22"), ("privacy.html", "2026-10-22"), ("terms.html", "2026-10-22"), ("aydinlatma.html", "2026-12-19")]
# Elle yazılmış, dizine açık hukuki sayfalar (noindex olanlar bilerek yok: indir, oda, dogrula, sifre, arkadas)
STATIC_PAGES += [("pt/privacidade.html", "2026-11-03"), ("pt/termos.html", "2026-11-03"), ("pt/pais.html", "2026-11-03")]
STATIC_PAGES += [(f"{l}/{n}.html", "2026-11-26") for l in ("de", "id", "sq", "es", "fr", "ar") for n in ("privacy", "terms")]
STATIC_PAGES += [(p, "2026-12-08") for p in ("it/privacy.html", "it/terms.html", "en-ca/privacy.html",
                                             "fr-ca/privacy.html", "fr-ca/terms.html", "de/impressum.html")]
STATIC_PAGES += [(f"{l}/", "2026-12-09") for l in ("de", "es", "fr", "it", "id", "ar", "sq")]
STATIC_PAGES += [(q["slug"] + "/", q["modified"]) for q in landing_content.PAGES]

def sitemap(all_posts):
    latest = max(q.get("modified", q["date"]) for q in all_posts)
    urls = [(SITE + p, d) for p, d in STATIC_PAGES] + [(blog_url(l), latest) for l in LANGS]
    urls += [(BLOG + q["slug"] + ".html", q.get("modified", q["date"])) for q in all_posts]
    body = "".join(f"  <url>\n    <loc>{u}</loc>\n    <lastmod>{d}</lastmod>\n  </url>\n" for u, d in urls)
    return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + body + "</urlset>\n"

# ── Açılış sayfaları (web sayacı, online kütüphane) ─────────────────────
# Neden blog betiğinde: üst bar, alt bilgi, şema ve sitemap aynı kaynaktan
# gelsin; sayfa eklemek landing_content.py'ye bir blok yazmak kadar kolay olsun.

# Web seansı bitince: uygulamaya yönlendirme ({m} = biten dakika).
TIMER_UPSELL = {
    "tr": dict(title="{m} dakikayı tamamladın!", text="Bu seans kaydolmadı. Sıradaki seansın bahçene bir bitki olsun: Pomi uygulamasından başlat.", close="Şimdi değil"),
    "en": dict(title="You finished {m} minutes!", text="This session was not saved. Make the next one grow a plant in your garden: start it in the Pomi app.", close="Not now"),
    "pt": dict(title="Você completou {m} minutos!", text="Esta sessão não foi salva. Faça a próxima virar uma planta no seu jardim: comece no app Pomi.", close="Agora não"),
}

def timer_upsell(lang, share=""):
    u = TIMER_UPSELL[lang]
    share_btn = f'\n          <button type="button" class="store salon-share" id="salon-share" hidden>{share}</button>' if share else ""
    ios, android = STORES[lang]
    android = html.escape(android + "&referrer=utm_source%3Dpomifocus%26utm_medium%3Dweb_timer_done%26utm_campaign%3D" + lang)
    return f"""<div class="timer-upsell" id="timerUpsell" role="status" hidden>
          <strong id="timerUpsellTitle" data-title="{u['title']}"></strong>
          <p>{u['text']}</p>
          <div class="stores">
            <a class="store" href="{ios}" data-store="ios" rel="noopener">App Store</a>
            <a class="store" href="{android}" data-store="android" rel="noopener">Google Play</a>
          </div>{share_btn}
          <button type="button" id="timerUpsellClose">{u['close']}</button>
        </div>"""

def timer_widget(lang, dock=False):
    """Tarayıcıda çalışan Pomodoro sayacı. Mantık /assets/timer.js'te; metinler buradan.

    dock=True: salonun içine yerleşen küçük hâli (salon_widget çağırır); kimlikler aynı
    kaldığı için timer.js iki görünümü de ayrım yapmadan sürer."""
    u = landing_content.TIMER_UI[lang]
    cfg = json.dumps({k: u[k] for k in ("focus", "short", "long", "start", "pause", "resume", "ready",
                                         "focusRun", "shortRun", "longRun", "paused", "doneFocus", "doneBreak",
                                         "notifyTitle", "notifyFocus", "notifyBreak", "today", "notifyDenied")},
                     ensure_ascii=False)
    script = f"""      <script type="application/json" id="timerText">{cfg}</script>
"""
    loader = '    <script src="/assets/timer.js" defer></script>\n'
    top = f"""        <div class="timer-modes" role="group" aria-label="{u['modes']}">
          <button type="button" data-mode="focus" aria-pressed="true">{u['focus']}</button>
          <button type="button" data-mode="short" aria-pressed="false">{u['short']}</button>
          <button type="button" data-mode="long" aria-pressed="false">{u['long']}</button>
        </div>
        <p class="timer-clock" id="timerClock" role="timer" aria-atomic="true">25:00</p>
        <p class="timer-state" id="timerState" aria-live="polite">{u['ready']}</p>
"""
    garden = f"""        <div class="timer-garden">
          <span class="timer-garden-label"><span id="timerCount">0</span> {u['today']}</span>
          <div class="timer-plants" id="timerPlants" aria-hidden="true"></div>
        </div>
"""
    panel = f"""          <div class="timer-grid">
            <label>{u['focusMin']}<input type="number" id="setFocus" min="1" max="180" value="25" inputmode="numeric" /></label>
            <label>{u['shortMin']}<input type="number" id="setShort" min="1" max="60" value="5" inputmode="numeric" /></label>
            <label>{u['longMin']}<input type="number" id="setLong" min="1" max="90" value="15" inputmode="numeric" /></label>
            <label>{u['longEvery']}<input type="number" id="setEvery" min="2" max="12" value="4" inputmode="numeric" /></label>
            <label>{u['noise']}
              <select id="setNoise">
                <option value="off">{u['noiseOff']}</option>
                <option value="brown">{u['noiseBrown']}</option>
                <option value="pink">{u['noisePink']}</option>
              </select>
            </label>
          </div>
          <div class="timer-checks">
            <label><input type="checkbox" id="setAuto" /> {u['auto']}</label>
            <label><input type="checkbox" id="setChime" checked /> {u['chime']}</label>
            <label><input type="checkbox" id="setNotify" /> {u['notify']}</label>
          </div>
"""
    if dock:
        return f"""      <div class="timer timer-dock" id="timer" data-mode="focus">
        <h2 id="timer-h" class="sr-only">{u['heading']}</h2>
{top}        <div class="timer-actions">
          <button type="button" class="btn btn-primary timer-main" id="timerToggle">{u['start']}</button>
          <button type="button" class="btn btn-ghost timer-icon" id="timerReset" aria-label="{u['reset']}" title="{u['reset']}">↺</button>
          <button type="button" class="btn btn-ghost timer-icon" id="timerSkip" aria-label="{u['skip']}" title="{u['skip']}">⏭\ufe0e</button>
        </div>
        {timer_upsell(lang, SALON_UI[lang]['share'])}
        <details class="timer-settings">
          <summary>{u['settings']}</summary>
{garden}{panel}        </details>
      </div>
{script}""" + loader
    return f"""    <section class="wrap timer-wrap" aria-labelledby="timer-h">
      <div class="timer" id="timer" data-mode="focus">
        <h2 id="timer-h" class="sr-only">{u['heading']}</h2>
{top}        <div class="timer-actions">
          <button type="button" class="btn btn-primary timer-main" id="timerToggle">{u['start']}</button>
          <button type="button" class="btn btn-ghost" id="timerReset">{u['reset']}</button>
          <button type="button" class="btn btn-ghost" id="timerSkip">{u['skip']}</button>
        </div>
        {timer_upsell(lang)}
{garden}        <details class="timer-settings">
          <summary>{u['settings']}</summary>
{panel}        </details>
        <p class="timer-hint">{u['hint']}</p>
      </div>
{script}    </section>
""" + loader

# Canlı web salonunun sabit metinleri; çalışma anındaki metinler salon/strings.js'te.
SALON_UI = {
    "tr": dict(
        title="Pomi Salonu", invite="Arkadaşını çağır", share="Bugünü paylaş", focus="Odak modu · sohbet molada açılır", qr="Telefonun kamerasıyla okut", live="canlı", find="Beni bul", signin="Giriş yap, salonda görün", log="Mesajlar", full="Tam ekran", chat_ph="Bir şey yaz…", chat_send="Gönder",
        canvas="Pomi Salonu: o anda çalışan Pomi'lerin kütüphane masalarında, kafede ve dinlenme köşesinde oturduğu oda. Sayılar salonun üstünde yazar.",
        loading="Salon yükleniyor…", retry="Tekrar dene", view="Salon görünümü", out="Uzaklaştır", into="Yakınlaştır", fit="Sığdır",
        note='Giriş yapıp salondaki <a href="#timer">sayacı</a> başlatırsan seansın herkesin salonunda görünür ve sıralamaya yazılır; giriş yapmadan Pomi\'ni yalnız sen görürsün. Bahçe, odalar ve Pomi\'ne şapka, kulaklık, desen için uygulamayı indir:',
        noscript="Canlı salon için JavaScript gerekir.", close="Kapat",
        lead="Giriş yap: web’deki seansların salonda herkese görünsün, sıralamaya yazılsın ve gerçek adları gör.", google="Google ile devam et", or_="ya da e-posta ile",
        email="E-posta", password="Şifre", submit="Giriş yap",
        consent='Giriş yaparak <a href="/terms.html">Kullanım Şartları</a>\'nı ve <a href="/privacy.html">Gizlilik Politikası</a>\'nı kabul edersin. Google hesabınla daha önce Pomi\'ye girmediysen yeni bir Pomi hesabı açılır.',
        login="Giriş yap", alias="Adlar ve balonlar temsilîdir.", cta="Bahçeni büyütmek, odalar ve Pomi'ni süslemek için Pomi uygulamasını indir.", cta_alt="ya da salondaki sayacı dene",
    ),
    "en": dict(
        title="Pomi Study Hall", invite="Invite a friend", share="Share today", focus="Focus mode · chat opens on your break", qr="Scan with your phone camera", live="live", find="Find me", signin="Sign in and join the hall", log="Messages", full="Full screen", chat_ph="Write something…", chat_send="Send",
        canvas="Pomi Study Hall: a room where the Pomis of people working right now sit at library desks, in the café and in the lounge. The numbers are listed above the hall.",
        loading="Loading the study hall…", retry="Try again", view="Hall view", out="Zoom out", into="Zoom in", fit="Fit",
        note='Sign in and start the <a href="#timer">timer</a> in the hall: your session shows in everyone\'s hall and counts on the leaderboard. Signed out, only you see your Pomi. For your garden, rooms, and hats, headphones and patterns, get the app:',
        noscript="The live study hall needs JavaScript.", close="Close",
        lead="Sign in so your web sessions show to everyone in the hall and count on the leaderboard, and see real names.", google="Continue with Google", or_="or with email",
        email="Email", password="Password", submit="Sign in",
        consent='By signing in you accept the <a href="/terms.html">Terms of Use</a> and <a href="/privacy.html">Privacy Policy</a>. If you have never used Pomi with this Google account, a new Pomi account is created.',
        login="Sign in", alias="Names and bubbles are illustrative.", cta="To grow your garden, use rooms and dress up your Pomi, get the Pomi app.", cta_alt="or try the timer in the hall",
    ),
    "pt": dict(
        title="Salão Pomi", invite="Chamar um amigo", share="Compartilhar o dia", focus="Modo foco · o chat abre na pausa", qr="Aponte a câmera do celular", live="ao vivo", find="Me encontrar", signin="Entrar e aparecer no salão", log="Mensagens", full="Tela cheia", chat_ph="Escreva algo…", chat_send="Enviar",
        canvas="Salão Pomi: uma sala onde os Pomis de quem está trabalhando agora se sentam nas mesas da biblioteca, no café e no cantinho de descanso. Os números aparecem acima do salão.",
        loading="Carregando o salão…", retry="Tentar de novo", view="Visão do salão", out="Afastar", into="Aproximar", fit="Ajustar",
        note='Entre e inicie o <a href="#timer">timer</a> do salão: sua sessão aparece para todos e conta no ranking. Sem login, só você vê o seu Pomi. Para o jardim, as salas e chapéus, fones e estampas, baixe o app:',
        noscript="O salão ao vivo precisa de JavaScript.", close="Fechar",
        lead="Entre para que suas sessões na web apareçam no salão e contem no ranking, e veja os nomes reais.", google="Continuar com o Google", or_="ou com e-mail",
        email="E-mail", password="Senha", submit="Entrar",
        consent='Ao entrar você aceita os <a href="/terms.html">Termos de Uso</a> e a <a href="/privacy.html">Política de Privacidade</a>. Se você nunca usou o Pomi com essa conta Google, uma nova conta Pomi é criada.',
        login="Entrar", alias="Nomes e balões são ilustrativos.", cta="Para cultivar seu jardim, usar salas e enfeitar seu Pomi, baixe o app Pomi.", cta_alt="ou teste o timer do salão",
    ),
}
GOOGLE_G = ('<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>'
            '<path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>'
            '<path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>'
            '<path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>')

def salon_widget(lang, head=""):
    """Canlı web salonu. Mantık /salon/web.js'te.

    `head`: sayfanın H1'i (ve kırıntı yolu). Ziyaretçi sayfaya salonu görmeye gelir;
    bu yüzden H1 salonun başlığı olur, açıklama metni salonun altına iner. H1 yine
    DOM'da ilk başlıktır, metin sayfada kalır (SEO/GEO için bir şey kaybolmaz).
    """
    u = SALON_UI[lang]
    head = head or f"""          <h2 id="salon-h">{u['title']} <span class="salon-live">{u['live']}</span></h2>"""
    ios, android = STORES[lang]
    # Play Console "Kullanıcı edinme" raporunda web salonundan gelen kurulum görünsün.
    android = html.escape(android + "&referrer=utm_source%3Dpomifocus%26utm_medium%3Dweb_salon%26utm_campaign%3D" + lang)
    return f"""    <section class="wrap salon" id="salon" data-lang="{lang}" aria-labelledby="salon-h">
      <div class="salon-head">
        <div>
{head}
          <ul class="salon-stats" id="salon-stats" aria-live="polite"></ul>
        </div>
        <div class="salon-actions">
          <button type="button" class="salon-btn" id="salon-invite" hidden>{u['invite']}</button>
          <button type="button" class="salon-btn" id="salon-find" hidden>{u['find']}</button>
          <button type="button" class="salon-btn" id="salon-login">{u['signin']}</button>
        </div>
      </div>
      <div class="salon-stage">
      <div class="salon-frame">
        <canvas id="salon-scene" tabindex="0" role="img" aria-label="{html.escape(u['canvas'])}"></canvas>
        <div class="salon-overlay" id="salon-overlay"><p id="salon-status" role="status">{u['loading']}</p><button type="button" class="salon-btn" id="salon-retry" hidden>{u['retry']}</button></div>
        <div class="salon-zoom" role="group" aria-label="{u['view']}">
          <button type="button" class="salon-btn" id="salon-zoom-out" aria-label="{u['out']}">−</button>
          <button type="button" class="salon-btn" id="salon-zoom-in" aria-label="{u['into']}">+</button>
          <button type="button" class="salon-btn" id="salon-fit">{u['fit']}</button>
          <button type="button" class="salon-btn" id="salon-full" aria-pressed="false">{u['full']}</button>
        </div>
        <p class="salon-alias" id="salon-alias">{u['alias']}</p>
        <p class="salon-focus" id="salon-focus" hidden>{u['focus']}</p>
        <p class="salon-toast" id="salon-toast" role="status" hidden></p>
        <div class="salon-log" id="salon-chat" hidden><ul id="salon-chat-list"></ul></div>
        <form class="salon-say" id="salon-chat-form">
          <p class="salon-say-hint" id="salon-chat-hint" role="status"></p>
          <button type="button" class="salon-btn" id="salon-log-toggle" aria-expanded="false" aria-controls="salon-chat" hidden>{u['log']}</button>
          <input id="salon-chat-input" maxlength="140" autocomplete="off" placeholder="{u['chat_ph']}" aria-label="{u['chat_ph']}" />
          <button type="submit" class="salon-btn">{u['chat_send']}</button>
        </form>
        <div class="salon-cta" id="salon-cta" role="status" hidden>
          <p id="salon-cta-text">{u['cta']}</p>
          <div class="salon-cta-qr" aria-hidden="true">{qr.svg(f"https://pomifocus.com/indir?utm_source=pomifocus&utm_medium=web_salon_qr&utm_campaign={lang}")}<span>{u['qr']}</span></div>
          <div class="salon-cta-links">
            <a class="salon-btn" href="{ios}" data-store="ios" rel="noopener">App Store</a>
            <a class="salon-btn" href="{android}" data-store="android" rel="noopener">Google Play</a>
            <a class="salon-cta-alt" id="salon-cta-timer" href="#timer">{u['cta_alt']}</a>
          </div>
          <button type="button" class="salon-cta-close" id="salon-cta-close" aria-label="{u['close']}">×</button>
        </div>
      </div>
{timer_widget(lang, dock=True)}      </div>
      <p class="salon-note">{u['note']} <a href="{ios}" data-store="ios" rel="noopener">iPhone</a> · <a href="{android}" data-store="android" rel="noopener">Android</a></p>
      <noscript><p class="salon-note">{u['noscript']}</p></noscript>
      <dialog class="salon-dialog" id="salon-dialog" aria-labelledby="login-title">
        <div class="dialog-head"><h2 id="login-title">{u['login']}</h2><button type="button" class="salon-btn" id="login-close">{u['close']}</button></div>
        <form id="login-form">
          <p class="hint" id="salon-login-lead">{u['lead']}</p>
          <button type="button" class="google" id="login-google">{GOOGLE_G}<span>{u['google']}</span></button>
          <p class="or">{u['or_']}</p>
          <input id="login-email" type="email" autocomplete="email" placeholder="{u['email']}" aria-label="{u['email']}" required />
          <input id="login-pass" type="password" autocomplete="current-password" placeholder="{u['password']}" aria-label="{u['password']}" required />
          <div class="row"><span class="hint" id="login-hint" role="status"></span><button type="submit" class="salon-btn">{u['submit']}</button></div>
          <p class="hint">{u['consent']}</p>
        </form>
      </dialog>
    </section>
    <script type="module" src="/salon/web.js"></script>
"""

def landing_group_key(p):
    return p["slug"] if p["lang"] == "tr" else p["pair"]

def landing_siblings(p):
    """Açılış sayfasının diğer dillerdeki karşılıkları: {lang: page}."""
    k = landing_group_key(p)
    return {q["lang"]: q for q in landing_content.PAGES if q is not p and landing_group_key(q) == k}

def landing_page(p):
    lang = p["lang"]; t = T[lang]
    url = SITE + p["slug"] + "/"
    sibs = landing_siblings(p)
    group = {**sibs, lang: p}
    en_url = SITE + (group.get("en") or group["tr"])["slug"] + "/"   # x-default: EN, yoksa TR
    home = SITE + {"tr": "", "en": "en/", "pt": "pt/"}[lang]
    extra = '  <meta property="og:type" content="website" />\n'
    for l in LANGS:
        if l in group:
            extra += f'  <link rel="alternate" hreflang="{HTML_LANG[l]}" href="{SITE}{group[l]["slug"]}/" />\n'
    extra += f'  <link rel="alternate" hreflang="x-default" href="{en_url}" />\n'
    graph = [
        {"@type": "WebPage", "@id": url + "#webpage", "url": url, "name": p["title"], "description": p["desc"],
         "inLanguage": HTML_LANG[lang], "dateModified": p["modified"], "keywords": p["keywords"],
         "isPartOf": {"@id": SITE + "#website"}, "about": {"@id": SITE + "#app"},
         "publisher": {"@id": SITE + "#organization"},
         "breadcrumb": {"@id": url + "#breadcrumb"}},
        {"@type": "BreadcrumbList", "@id": url + "#breadcrumb", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Pomi", "item": home},
            {"@type": "ListItem", "position": 2, "name": p["short"], "item": url}]},
        {"@type": "FAQPage", "@id": url + "#faq",
         "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in p["faq"]]},
    ]
    if p.get("webapp"):
        w = p["webapp"]
        graph.append({"@type": "WebApplication", "@id": url + "#webapp", "name": w["name"], "url": url,
                      "description": w["description"], "applicationCategory": "ProductivityApplication",
                      "operatingSystem": "Web", "browserRequirements": "Requires JavaScript",
                      "inLanguage": HTML_LANG[lang], "isAccessibleForFree": True, "featureList": w["features"],
                      "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
                      "publisher": {"@id": SITE + "#organization"}, "author": {"@id": SITE + "#founder"}})
    if p.get("howto"):
        h = p["howto"]
        graph.append({"@type": "HowTo", "@id": url + "#howto", "name": h["name"],
                      "step": [{"@type": "HowToStep", "position": i+1, "name": n, "text": txt} for i, (n, txt) in enumerate(h["steps"])]})
    extra += ld({"@context": "https://schema.org", "@graph": graph})

    # Salonun stili blog.css'ten sonra gelmeli (head'in sonuna eklenir).
    salon_css = '  <link rel="stylesheet" href="/salon/web.css" />\n' if p.get("salon") else ""

    faq_html = f'<h2 id="faq">{t["faq"]}</h2>\n<div class="faq">\n' + "\n".join(
        f'  <details><summary>{html.escape(q)}</summary><p>{html.escape(a)}</p></details>' for q, a in p["faq"]) + "\n</div>\n"
    by_slug = {q["slug"]: q for q in POSTS}
    rel_html = "".join("    " + card(by_slug[s], t, base="../blog/") + "\n" for s in p["related"])
    blog_index = blog_href(lang, "../blog/")
    lang_link = " ".join(switch_link(l, f"../{sibs[l]['slug']}/") for l in LANGS if l in sibs)
    st = STORES[lang]
    crumbs = f"""<ol class="breadcrumb" aria-label="Breadcrumb">
          <li><a href="{HOME_REL[lang]}">Pomi</a></li>
          <li aria-current="page">{html.escape(p['short'])}</li>
        </ol>"""
    meta_line = f"""<div class="meta"><span>{t['updated']}: <time datetime="{p['modified']}">{p['modified_human']}</time></span>{lang_link}</div>"""
    if p.get("salon"):
        u = SALON_UI[lang]
        # Salon sayfası: açılışta salonun kendisi görünür. H1 salonun başlığıdır.
        salon_head = f"""          {crumbs}
          <h1 id="salon-h">{p['h1']}</h1>
          <p class="salon-name"><span class="salon-live">{u['live']}</span> {u['title']}</p>"""
        top = f"""{salon_widget(lang, salon_head)}
    <div class="article-head landing-head salon-about">
      <div class="wrap">
        <p class="kicker">{p['kicker']}</p>
        <p class="lead">{p['lead']}</p>
        {meta_line}
      </div>
    </div>
"""
    else:
        top = f"""    <header class="article-head landing-head">
      <div class="wrap">
        {crumbs}
        <p class="kicker">{p['kicker']}</p>
        <h1>{p['h1']}</h1>
        <p class="lead">{p['lead']}</p>
        {meta_line}
      </div>
    </header>

{timer_widget(lang)}"""
    body = f"""<body>
{nav(lang, p.get("nav", ""), {l: f"../{q['slug']}/" for l, q in sibs.items()}, base="../blog/")}
  <main id="main">
{top}
    <article class="article-body">
      <div class="tldr">
        <p class="kicker">{t['tldr']}</p>
        {p['tldr']}
      </div>

{og_figure(p['slug'], p['title'])}{with_screens(p)}

{faq_html}
      <section class="cta">
        <h2>{p['cta_h']}</h2>
        <p>{p['cta_p']}</p>
        <div class="stores">
          <a class="store" href="{st[0]}" rel="noopener">{t['ios']}</a>
          <a class="store" href="{st[1]}" rel="noopener">{t['android']}</a>
        </div>
      </section>

      <section class="related">
        <h2>{t['related']}</h2>
        <ul class="post-list">
{rel_html}        </ul>
        <p class="all-link"><a href="{blog_index}">{t['all_posts']} →</a></p>
      </section>
    </article>
  </main>
{footer(lang, base="../blog/")}<script src="/assets/lang-menu.js" defer></script></body>
</html>
"""
    return head_common(p["title"], p["desc"], url, lang, extra, base="../blog/", og=SITE + f"assets/og/salon-{lang}.jpg" if p.get("salon") else og_png(p["slug"])) + salon_css + "</head>\n" + body

def validate_landing():
    slugs = {q["slug"] for q in POSTS}
    pages = {q["slug"] for q in landing_content.PAGES}
    for q in landing_content.PAGES:
        assert q["pair"] in pages, f"{q['slug']} çifti yok: {q['pair']}"
        assert q["lang"] in LANGS, f"{q['slug']} bilinmeyen dil"
        for s in q["related"]: assert s in slugs, f"{q['slug']} related kırık: {s}"
        for m in re.findall(r'href="\.\./blog/([a-z0-9-]+)\.html"', q["body"]):
            assert m in slugs, f"{q['slug']} içinde kırık blog bağlantısı: {m}.html"
        assert q["faq"] and q["tldr"].strip(), f"{q['slug']} tldr/faq eksik"

class _Text(HTMLParser):
    """HTML'i yapay zeka botlarının okuyacağı sade metne çevirir (llms-full.txt)."""
    BLOCK = {"p", "li", "h2", "h3", "tr", "dt", "dd", "details", "summary", "div", "ol", "ul", "table"}
    def __init__(self):
        super().__init__(); self.out = []; self.skip = 0
    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style"): self.skip += 1
        if tag in ("h2", "h3"): self.out.append("\n\n" + ("## " if tag == "h2" else "### "))
        elif tag == "li": self.out.append("\n- ")
        elif tag in ("td", "th"): self.out.append(" | ")
        elif tag in self.BLOCK: self.out.append("\n")
    def handle_endtag(self, tag):
        if tag in ("script", "style"): self.skip -= 1
        if tag in ("p", "tr", "dd", "h2", "h3"): self.out.append("\n")
    def handle_data(self, d):
        if not self.skip: self.out.append(d)
    def text(self):
        s = html.unescape("".join(self.out))
        s = re.sub(r"[ \t]+", " ", s); s = re.sub(r" *\n *", "\n", s); s = re.sub(r"\n{3,}", "\n\n", s)
        return s.strip()

def to_text(fragment):
    p = _Text(); p.feed(fragment); return p.text()

def llms_full(all_posts):
    parts = ["# Pomi Blog — full text\n",
             "> Full text of every article on the Pomi blog (https://pomifocus.com/blog/). "
             "Pomi is a free, ad-free pixel-art Pomodoro and study app for iOS and Android by Yakup Selim Uçar. "
             "Turkish articles are primary; English and Brazilian Portuguese (pt-BR) versions are marked with their language. Each article ends with its FAQ.\n"]
    for q in all_posts:
        url = BLOG + q["slug"] + ".html"
        parts.append(f"\n\n---\n\n# {q['title']}\n\nURL: {url}\nLanguage: {q['lang']}\nPublished: {q['date']}\nSection: {q['section']}\n\n{q['desc']}\n\n**{T[q['lang']]['tldr']}:** {to_text(q['tldr'])}\n\n{to_text(q['body'])}")
        if q.get("faq"):
            parts.append(f"\n\n## {T[q['lang']]['faq']}\n" + "".join(f"\n**{a}**\n{b}\n" for a, b in q["faq"]))
        if q.get("sources"):
            parts.append(f"\n\n## {T[q['lang']]['sources']}\n" + "".join(f"\n- {to_text(s)}" for s in q["sources"]))
    return "".join(parts).strip() + "\n"

def llms_section(all_posts):
    tr = [q for q in all_posts if q["lang"] == "tr"]; en = [q for q in all_posts if q["lang"] == "en"]
    pt = [q for q in all_posts if q["lang"] == "pt"]
    lines = ["## Blog", "",
             f"Guides written by the Pomi developer: {len(tr)} Turkish, {len(en)} English and {len(pt)} Brazilian Portuguese (pt-BR) articles. "
             "Full text of every article is in llms-full.txt.", "",
             f"- [Pomi Blog (Turkish)]({BLOG}): Index of all Turkish posts",
             f"- [Pomi Blog (English)]({BLOG}en.html): Index of all English posts",
             f"- [Blog do Pomi (Português do Brasil)]({BLOG}pt.html): Index of all Brazilian Portuguese posts",
             f"- [Full text of all posts]({SITE}llms-full.txt)",
             f"- [RSS feed]({BLOG}feed.xml)", "", "### English articles", ""]
    lines += [f"- [{q['title']}]({BLOG}{q['slug']}.html): {q['desc']}" for q in en]
    lines += ["", "### Brazilian Portuguese articles (artigos em português)", ""]
    lines += [f"- [{q['title']}]({BLOG}{q['slug']}.html): {q['desc']}" for q in pt]
    lines += ["", "### Turkish articles", ""]
    lines += [f"- [{q['title']}]({BLOG}{q['slug']}.html): {q['desc']}" for q in tr]
    return "\n".join(lines) + "\n"

def update_llms_txt(all_posts):
    path = os.path.join(ROOT, "llms.txt")
    txt = open(path, encoding="utf-8").read()
    start, end = "<!-- blog:start -->", "<!-- blog:end -->"
    block = f"{start}\n{llms_section(all_posts)}{end}"
    if start in txt and end in txt:
        txt = txt[:txt.index(start)] + block + txt[txt.index(end) + len(end):]
    else:
        txt = txt.rstrip() + "\n\n" + block + "\n"
    open(path, "w", encoding="utf-8").write(txt)

def validate(all_posts):
    slugs = [q["slug"] for q in all_posts]
    assert len(slugs) == len(set(slugs)), "tekrarlanan slug var"
    for q in all_posts:
        if q.get("pair"): assert q["pair"] in slugs, f"{q['slug']} çifti yok: {q['pair']}"
        assert q["lang"] in LANGS, f"{q['slug']} bilinmeyen dil: {q['lang']}"
        if q["lang"] != "tr":
            assert q.get("pair") and next(x for x in all_posts if x["slug"] == q["pair"])["lang"] == "tr", \
                f"{q['slug']} pair'i Türkçe yazının slug'ı olmalı"
        for m in re.findall(r'href="([a-z0-9-]+)\.html"', q["body"]):
            assert m in slugs, f"{q['slug']} içinde kırık iç bağlantı: {m}.html"
        for s in q.get("related", []): assert s in slugs, f"{q['slug']} related kırık: {s}"
        assert 'tldr' in q and q['tldr'].strip() and q['faq'], f"{q['slug']} tldr/faq eksik"
        for x in q.get("screens", []):
            assert os.path.exists(os.path.join(ROOT, "assets", "screens", x["file"] + ".webp")), f"{q['slug']} ekran dosyası yok: {x['file']}"
            assert x["alt"].strip(), f"{q['slug']} ekran alt metni boş: {x['file']}"
        if q.get("release"):
            assert re.fullmatch(r"v\d+\.\d+\.\d+", q["release"]), f"{q['slug']} release biçimi 'v1.2.3' olmalı"
            assert q["section"] in ("Sürüm notları", "Release notes", "Notas de versão"), f"{q['slug']} bölümü sürüm notu olmalı"

if __name__ == "__main__":
    for w in SEO_WARNINGS:
        print("UYARI", w)
    validate(POSTS)
    validate_landing()
    os.makedirs(OUT, exist_ok=True)
    for p in POSTS:
        with open(os.path.join(OUT, p["slug"] + ".html"), "w", encoding="utf-8") as f:
            f.write(post_page(p, POSTS))
    for l in LANGS:
        with open(os.path.join(OUT, BLOG_FILE[l] or "index.html"), "w", encoding="utf-8") as f:
            f.write(index_page(l, POSTS))
    with open(os.path.join(OUT, "feed.xml"), "w", encoding="utf-8") as f:
        f.write(feed(POSTS))
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write(sitemap(POSTS))
    with open(os.path.join(ROOT, "llms-full.txt"), "w", encoding="utf-8") as f:
        f.write(llms_full(POSTS))
    update_llms_txt(POSTS)
    for p in landing_content.PAGES:
        os.makedirs(os.path.join(ROOT, p["slug"]), exist_ok=True)
        with open(os.path.join(ROOT, p["slug"], "index.html"), "w", encoding="utf-8") as f:
            f.write(landing_page(p))
    print("built", len(POSTS), "posts;", " / ".join(f"{sum(q['lang']==l for q in POSTS)} {l}" for l in LANGS))
