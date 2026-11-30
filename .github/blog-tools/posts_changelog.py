# -*- coding: utf-8 -*-
"""Sürüm notu yazıları (TR + EN + pt-BR). `git seo` (pomi deposu, scripts/seo.sh) ekler.

Her sürüm için ÜÇ yazı vardır; üçü de `release="vX.Y.Z"` alanını taşır. `git seo` bu alandaki
en büyük sürümü "son yazılan sürüm" sayar ve bir sonrakinde yalnızca ondan sonrasını anlatır.
Bu yüzden `release` alanını silme/elle değiştirme.

Dil kuralları (README.md ile aynı):
- tr: birincil; slug `pomi-<x-y-z>-yenilikler`, section "Sürüm notları".
- en: `pair` = TR slug; slug `pomi-<x-y-z>-whats-new`, section "Release notes".
- pt: `pair` = TR slug (EN'in değil); slug `pomi-<x-y-z>-novidades`, section "Notas de versão".
  pt çeviri değil Brezilya'ya uyarlamadır (27 estado, BR mağaza bağlantıları, @@IOS@@/@@ANDROID@@).

Ekran görüntüleri: `screens=[dict(h2=<kaçıncı <h2>>, file="<ad>", alt="...")]`. Dosya
`assets/screens/<ad>.webp` olmalı (390x844); ad `pomi-<x-y-z>-<konu>-<dil>` biçimindedir.
Alt metin ekranda GÖRÜNEN şeyi anlatır, iddia kurmaz.

Şablon (kopyala, doldur; `body` içindeki bağlantılar yalnızca var olan slug'lara gidebilir):

POSTS.append(dict(
  slug="pomi-1-5-2-yenilikler", lang="tr", pair=None, release="v1.5.2",
  section="Sürüm notları", date="2026-12-01", date_human="1 Aralık 2026",
  rfc822="Tue, 01 Dec 2026 10:00:00 +0300", read=3, words=500,
  related=["pomi-nasil-kullanilir"],
  title="...", short="...", h1="...", lead="...", desc="...", keywords="...",
  tldr=\"\"\"<p><strong>Kısa cevap:</strong> ...</p>\"\"\",
  screens=[dict(h2=0, file="pomi-1-5-2-konu-tr", alt="...")],
  body=\"\"\"<h2 id="...">...</h2><p>...</p>\"\"\",
  faq=[("Soru?", "Cevap.")],
))
"""

IOS = "https://apps.apple.com/tr/app/id6784132034"
ANDROID = "https://play.google.com/store/apps/details?id=com.yakupselimucar.pomi"

POSTS = []

# --- Yeni sürüm yazıları bu çizginin altına eklenir (en yenisi en altta) ---
