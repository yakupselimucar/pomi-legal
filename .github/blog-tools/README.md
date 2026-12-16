# Blog üretici

`blog/` altındaki tüm HTML sayfalar, `blog/feed.xml`, kökteki `sitemap.xml`, `llms-full.txt` ve `llms.txt`'nin Blog bölümü bu betikle üretilir.

```
python3 .github/blog-tools/build_blog.py
```

## Dosyalar

| Dosya | İçerik |
|---|---|
| `posts.py` | İlk yazılar (karşılaştırma, öğrenci araçları, Pomodoro nedir, study with me) |
| `posts_technique.py` | TR: odak teknikleri, günde kaç pomodoro, mola, erteleme, sesler, evden çalışma |
| `posts_students.py` | TR: sınav planı, telefon, çalışma teknikleri, Forest alternatifleri |
| `posts_product.py` | TR: Pomi rehberi, fetih haritası, oyunlaştırma |
| `posts_en.py` | EN çiftler (hreflang ile TR'ye bağlı) |
| `posts_pt.py` + `posts_pt_*.py` | pt-BR yazılar: İngilizce çiftlerin birebir çevirisi değil, Brezilya'ya yerelleştirilmiş sürümleri (hreflang tr/en/pt-BR) |
| `brand_mark.py` | Ana sayfadaki `pomi(1)` logosunun statik SVG hâli; index.html'deki ızgara değişirse yeniden üret |

## Yeni yazı eklemek

1. Uygun `posts_*.py` dosyasına `POSTS.append(dict(...))` bloğu ekle. Zorunlu alanlar: `slug, lang, section, date, date_human, rfc822, read, words, title, short, h1, lead, desc, keywords, tldr, body, faq`. İsteğe bağlı: `pair` (diğer dildeki slug), `related` (en fazla 3 slug), `sources` (kaynak listesi, `citation` şemasına da girer), `itemlist` (liste yazıları), `howto` (adım adım rehber).
2. Betiği çalıştır. Betik kırık iç bağlantı, eksik çift ve tekrarlanan slug için hata verir.
3. Commit + push; Search Console ve Bing'de sitemap'i yeniden gönder.

Elle düzenlenmiş HTML'ler betik çalışınca ezilir; içerik değişikliği her zaman `posts_*.py` üzerinden yapılmalı.

## Sürüm notları (`posts_changelog.py`)

Uygulama deposunda `git seo` ile üretilir (`scripts/seo.sh`); elle yazmak gerekmez. Her sürüm için tr/en/pt üç yazı, hepsi `release="vX.Y.Z"` taşır; `git seo` bu alandaki en büyük sürümü "son yazılan" sayar, bu yüzden alanı silme. Bölüm adları: "Sürüm notları" / "Release notes" / "Notas de versão". Yazıya özgü ekranlar `screens=[dict(h2, file, alt)]` alanıyla gelir; dosya `assets/screens/<file>.webp` (390x844) olmalıdır, yoksa `build_blog.py` hata verir. `git seo` yalnızca `blog/`, `assets/screens/`, `assets/og/`, `sitemap.xml`, `llms*.txt` ve `posts_changelog.py` değişirse push eder; başka dosya değişirse durur. Kullanıcıya görünen yenilik yoksa yazı üretmez.

## Portekizce (pt-BR) yazılar

`pt` yazıların `pair` alanı **Türkçe** yazının slug'ıdır (hreflang grubu buradan kurulur); `lang="pt"`, `section` Portekizce ("Básico", "Guia", "Comparação", "Estudantes", "Pomi"). Betik `blog/pt.html` dizinini, hreflang üçlüsünü (tr/en/pt-BR, x-default = EN) ve `llms`/sitemap girdilerini üretir.

Yerelleştirme kuralları (çeviri değil uyarlama):
- Sınav/öğrenci bağlamı: Enem, vestibular, concurso, OAB, residência, TCC, simulado, "questões de provas anteriores"; YKS/KPSS gibi Türkiye'ye özgü şeyler yazma.
- Fetih haritası: Brezilya'da **27 estado**, kullanıcı "şehir" değil "estado" seçer, Brezilya'nın Türkiye'den ayrı bir ligi var. "81 şehir" yalnızca TR/EN yazılarda geçer.
- Mağaza bağlantıları BR storefront (`IOS_PT`, `ANDROID_PT`); destek/hakkında bağlantıları `?lang=pt`.
- İç bağlantılar pt slug'larına gider; yazı gövdesinde `@@IOS@@`/`@@ANDROID@@` yer tutucusu kullan (yüzde işareti biçimlendirmesi değil).
- Rakip uygulama verileri "setembro de 2026" tarihli; güncelleme yapılırsa üç dilde birlikte.
- Açılış sayfaları (`landing_content.py`): pt sürümleri `/timer-pomodoro/` ve `/estudar-junto/`; `pair` = TR sayfanın slug'ı, hreflang dörtlüsü (tr/en/pt-BR/x-default) otomatik. Zamanlayıcı metinleri `TIMER_UI["pt"]`.

## Kurallar

- Odalar için her zaman "herkes kendi sayacıyla"; "ortak sayaç" yazma.
- Rakip uygulamalar için fiyat ve puan gibi değişken sayılar verme; "Eylül 2026 mağaza sayfalarına göre" notu yeterli.
- Her yazıda "Kısa cevap" kutusu + SSS zorunlu (yapay zeka özetleri için).
- Araştırma atıfı yapılıyorsa `sources` alanına yazar/yıl/başlık ekle.

## İngilizce ve Portekizce ana sayfa (`build_locales.py`)

`en/index.html` ve `pt/index.html`, `index.html` içindeki `en: { ... }` ve `pt: { ... }` sözlüklerinden üretilen statik kopyalardır (hreflang ile ana sayfaya bağlı; sitemap'te `en/`, `pt/`). Google JS ile değişen dili dizine almadığı için "pomodoro timer" gibi İngilizce aramalar ancak `/en/` ile eşleşir.

```
python3 .github/blog-tools/build_locales.py
```

`index.html`'de metin ya da yapı değişince bu betiği de çalıştır; elle düzenlenen `en/` ve `pt/` sayfaları ezilir. Yeni bir `data-i18n` anahtarı eklersen üç sözlüğe de ekle (eksikse betik hata verir). Dile göre değişen bağlantılar `data-i18n-href` ile işaretlenir.

## Açılış sayfaları (`landing_content.py`)

`/pomodoro-sayaci/`, `/pomodoro-timer/`, `/online-kutuphane/`, `/study-together/` sayfaları `build_blog.py` tarafından `landing_content.py`'deki içerikten üretilir; sayacın mantığı `assets/timer.js`, stili `blog/blog.css` sonundadır. Hedef aramalar: pomodoro sayacı / pomodoro timer, online kütüphane / birlikte ders çalış / study together online. Odalar davet koduyla açılır, yabancılarla eşleştirme yoktur; oda sohbeti vardır. Uygulamadaki Çalışma Salonu (1.6.0) o anda çalışanları gösterir. Canlı web salonu (`salon=True` → `salon_widget(lang)`; TR, EN ve PT sayfalarında) `salon/web.js` + `salon/strings.js` ile çalışır; veri Supabase `salon_web` (girişsiz ziyaretçi için önbellekli `salon-web` Edge Function). Ziyaretçiye takma ad göstermez. Paylaşım görselleri `make_salon_og.py`. Bu gerçeklerin dışına çıkma.
