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
  slug="pomi-X-Y-Z-yenilikler", lang="tr", release="vX.Y.Z",
  section="Sürüm notları", date="2026-12-01", date_human="1 Aralık 2026",
  rfc822="Tue, 01 Dec 2026 10:00:00 +0300", read=3, words=500,
  related=["pomi-nasil-kullanilir"],
  title="...", short="...", h1="...", lead="...", desc="...", keywords="...",
  tldr=\"\"\"<p><strong>Kısa cevap:</strong> ...</p>\"\"\",
  screens=[dict(h2=0, file="pomi-X-Y-Z-konu-tr", alt="...")],
  body=\"\"\"<h2 id="...">...</h2><p>...</p>\"\"\",
  faq=[("Soru?", "Cevap.")],
))
"""

IOS = "https://apps.apple.com/tr/app/id6784132034"
ANDROID = "https://play.google.com/store/apps/details?id=com.yakupselimucar.pomi"

POSTS = []

# --- Yeni sürüm yazıları bu çizginin altına eklenir (en yenisi en altta) ---

POSTS.append(dict(
  slug="pomi-1-6-0-yenilikler", lang="tr", release="v1.6.0",
  section="Sürüm notları", date="2026-12-08", date_human="8 Aralık 2026",
  rfc822="Tue, 08 Dec 2026 17:45:07 +0300", read=2, words=380,
  related=["pomi-nasil-kullanilir", "pomi-fetih-haritasi-nasil-calisir"],
  title="Pomi 1.6.0: Çalışma Salonu ve oda öne çıkarma",
  short="Pomi 1.6.0 yenilikleri",
  h1="Pomi 1.6.0: Çalışma Salonu, oda öne çıkarma ve etiket düzenleme",
  lead="Şu an kimlerin çalıştığını görebileceğin yeni bir sahne, odanı büyütmen için iki araç ve düzenlenebilen etiketler.",
  desc="Pomi 1.6.0 ile Çalışma Salonu sahnesi, odayı Keşfet'te öne çıkarma, oda yardımcısı ve etiket düzenleme geldi.",
  keywords="Pomi 1.6.0, Pomi güncelleme, çalışma salonu, online ders çalışma odası, oda öne çıkarma, pomodoro etiket düzenleme",
  tldr="""<p><strong>Kısa cevap:</strong> Pomi 1.6.0 ile yeni Çalışma Salonu sahnesi geldi: şu an uygulamada çalışanların Pomi'lerini masalarında görüyorsun. Ayrıca herkese açık odanı Keşfet'te öne çıkarabiliyor, odana yardımcı atayabiliyor ve etiketlerini düzenleyip silebiliyorsun.</p>""",
  body="""<h2 id="calisma-salonu">Çalışma Salonu nedir?</h2>
<p>Tam ekran sayacın yeni varsayılan sahnesi. Uygulamada şu an çalışan herkesin Pomi'si kendi masasında oturuyor (en fazla 100 kişi), odalarındaki kişiler en üstte. Kimin odakta, kimin molada olduğunu görüyorsun; herkes kendi sayacıyla çalışıyor. Akşam deneme çözmek için masaya oturduğunda yalnız olmadığını bilmek işe yarıyor.</p>
<p>Salon ücretsiz. Telefonda hem yatay hem dikey kullanabilirsin. Başka bir sahne açılıyorsa Ayarlar'daki “Odak sahnesi” bölümünden Çalışma Salonu'nu seç.</p>
<h2 id="oda-one-cikarma">Odanı Keşfet'te nasıl öne çıkarırsın?</h2>
<p>Herkese açık odanın içindeki “Öne çıkar” düğmesine dokun; oda 1 saat boyunca Keşfet'te öne çıkar. Her odanın günde 3 hakkı var. Yeni açılan odalara verilen hediye öne çıkarma bu haktan düşmüyor. Dolu ve özel odalar öne çıkarılamıyor.</p>
<h2 id="yardimci-baskan">Odaya yardımcı nasıl atanır?</h2>
<p>Oda kurucusuysan bir üyeyi “Yardımcı yap” seçeneğiyle yetkilendirebilirsin. Yardımcılar sohbette mesaj kaldırıp sabitleyebiliyor ve odayı öne çıkarabiliyor. Üye çıkaramıyor, odayı silemiyor. Bir odada en fazla 3 yardımcı olabilir.</p>
<h2 id="etiket-duzenleme">Etiket nasıl düzenlenir ya da silinir?</h2>
<p>Etiket listesindeki düzenleme düğmesine dokun. Bir etiketin adını değiştirirsen (örneğin “Mat” yerine “AYT Matematik”) geçmiş seanslar da yeni adı alır. Sildiğinde seansların ve sürelerin kalır, yalnızca etiketsiz olurlar. Yanlışlıkla sildiysen “Geri al” ile geri getirebilirsin.</p>
<h2 id="diger">Diğer iyileştirmeler</h2>
<ul>
<li>Uzun etiket listesinde artık kaydırma çubuğu var ve altta daha fazla etiket olduğu belli oluyor.</li>
<li>Dar ekranlarda Arkadaşlar başlığı düzeltildi.</li>
<li>Fetih haritasına yeni ülke ligleri ve uygulamaya yeni diller eklendi. Türkiye ligi 81 ille devam ediyor.</li>
</ul>
<h2 id="guncelleme">Nasıl güncellenir?</h2>
<p><a href="%s">App Store</a> veya <a href="%s">Google Play</a> sayfasından Pomi'yi güncellemen yeterli.</p>""" % (IOS, ANDROID),
  faq=[
    ("Çalışma Salonu ücretli mi?", "Hayır. Pomi 1.6.0'daki Çalışma Salonu sahnesi ücretsiz ve varsayılan odak sahnesidir."),
    ("Salonda herkesle aynı sayacı mı kullanıyorum?", "Hayır. Herkes kendi sayacıyla çalışır; salon yalnızca kimlerin odakta ya da molada olduğunu gösterir."),
    ("Etiketi silersem çalışma sürem silinir mi?", "Hayır. Pomi'de etiket silindiğinde seanslar ve odak süreleri korunur, yalnızca etiketsiz görünür."),
  ],
))

POSTS.append(dict(
  slug="pomi-1-6-0-whats-new", lang="en", release="v1.6.0", pair="pomi-1-6-0-yenilikler",
  section="Release notes", date="2026-12-08", date_human="December 8, 2026",
  rfc822="Tue, 08 Dec 2026 17:45:07 +0300", read=2, words=380,
  related=["how-to-use-pomi", "study-with-me-how-to-study-together"],
  title="Pomi 1.6.0: Study Hall, room boosts and new leagues",
  short="What's new in Pomi 1.6.0",
  h1="Pomi 1.6.0: Study Hall, room boosts and new country leagues",
  lead="A new scene full of people studying right now, leagues in more countries, better tools for room owners and tags you can fix.",
  desc="Pomi 1.6.0 adds the Study Hall scene, new country leagues, room boosts, room deputies and tag editing.",
  keywords="Pomi 1.6.0, Pomi update, virtual study hall, study with others online, focus timer app, study room app, pomodoro tags",
  tldr="""<p><strong>Short answer:</strong> Pomi 1.6.0 adds Study Hall, a focus scene where you can see people working in the app right now, and new country leagues including the US, Canada, the UK and Italy. Room owners can also boost public rooms and appoint deputies, and you can now rename or delete tags.</p>""",
  body="""<h2 id="study-hall">What is Study Hall?</h2>
<p>It's the new default scene for the full-screen timer. Everyone working in Pomi right now has their own desk, up to 100 people, with members of your rooms at the top. You can tell who is focusing and who is on a break, while each person runs their own timer. It's good company for a late night before finals.</p>
<p>Study Hall is free and works in portrait or landscape on phones. If you see a different scene, pick Study Hall under “Focus scene” in Settings.</p>
<h2 id="new-leagues">Which countries have new leagues?</h2>
<p>You can now compete for your region in the United States, Canada, the United Kingdom, Italy, Germany, Indonesia, Albania, Ecuador, Morocco and Guatemala. Pick your region and your focus minutes count toward its weekly average. The app also speaks German, Spanish, French, Italian, Indonesian, Albanian and Arabic.</p>
<p>Already on another map? You can move from “My region” in Settings. Moving to another country changes your map, ranking and season, and you can't switch again until the season ends.</p>
<h2 id="boost-room">How do you boost a study room?</h2>
<p>Open your public room and tap “Boost”. It gets featured in Discover for one hour. Each room has three boosts a day, and the gift boost for a new room doesn't use one of them. Full and private rooms can't be boosted.</p>
<h2 id="room-deputies">How do room deputies work?</h2>
<p>As the owner, you can make up to three members deputies with “Make deputy”. They can remove and pin chat messages and boost the room. They can't remove members or delete the room.</p>
<h2 id="edit-tags">How do you rename or delete a tag?</h2>
<p>Tap the edit button in the tag list. Renaming a tag updates your past sessions too. Deleting one keeps the sessions and their time, just without a tag, and “Undo” brings it back if you tapped by mistake.</p>
<h2 id="update">How to update</h2>
<p>Update Pomi from the <a href="%s">App Store</a> or <a href="%s">Google Play</a>.</p>""" % (IOS, ANDROID),
  faq=[
    ("Is Study Hall free?", "Yes. Study Hall is a free scene and the default full-screen focus scene in Pomi 1.6.0."),
    ("Do I share a timer with the people in Study Hall?", "No. Everyone runs their own timer. Study Hall shows who is focusing or taking a break."),
    ("Will deleting a tag delete my study time?", "No. Your sessions and focus time stay; they are simply left untagged."),
  ],
))

POSTS.append(dict(
  slug="pomi-1-6-0-novidades", lang="pt", release="v1.6.0", pair="pomi-1-6-0-yenilikler",
  section="Notas de versão", date="2026-12-08", date_human="8 de dezembro de 2026",
  rfc822="Tue, 08 Dec 2026 17:45:07 +0300", read=2, words=370,
  related=["como-usar-o-pomi", "estudar-junto-online-study-with-me"],
  title="Pomi 1.6.0: Salão de Estudos e destaque de salas",
  short="Novidades do Pomi 1.6.0",
  h1="Pomi 1.6.0: Salão de Estudos, destaque de salas e etiquetas editáveis",
  lead="Agora dá para ver quem está estudando junto com você, chamar mais gente para a sua sala e arrumar suas etiquetas.",
  desc="Pomi 1.6.0 traz o Salão de Estudos, destaque de salas no Descobrir, ajudantes de sala e edição de etiquetas.",
  keywords="Pomi 1.6.0, atualização do Pomi, estudar junto online, salão de estudos virtual, sala de estudos, timer pomodoro, estudar para o Enem",
  tldr="""<p><strong>Resposta curta:</strong> o Pomi 1.6.0 traz o Salão de Estudos, um cenário em que você vê quem está estudando no app agora. Também dá para destacar sua sala pública no Descobrir, escolher ajudantes e renomear ou excluir etiquetas.</p>""",
  body="""<h2 id="salao-de-estudos">O que é o Salão de Estudos?</h2>
<p>É o novo cenário padrão do timer em tela cheia. Quem está usando o Pomi naquele momento aparece na própria mesa (até 100 pessoas), e o pessoal das suas salas fica no topo. Você vê quem está focando e quem fez uma pausa, e cada um segue o seu próprio timer. Ajuda bastante naquela noite de simulado em que bate a vontade de largar tudo.</p>
<p>O salão é gratuito e funciona no celular em pé ou deitado. Se aparecer outro cenário, escolha o Salão de Estudos em “Cenário de foco”, nos Ajustes.</p>
<h2 id="destacar-sala">Como destacar uma sala de estudos?</h2>
<p>Entre na sua sala pública e toque em “Destacar”. Ela fica em destaque no Descobrir por 1 hora. Cada sala pode fazer isso 3 vezes por dia, e o destaque de presente das salas novas não entra nessa conta. Salas cheias ou privadas não podem ser destacadas.</p>
<h2 id="ajudantes">Como funcionam os ajudantes da sala?</h2>
<p>Quem criou a sala pode tornar até 3 membros ajudantes. Eles removem e fixam mensagens no chat e também destacam a sala. Não podem tirar membros nem apagar a sala. É uma mão e tanto em grupo grande de cursinho ou concurso.</p>
<h2 id="editar-etiquetas">Como renomear ou excluir uma etiqueta?</h2>
<p>Toque no botão de edição na lista de etiquetas. Ao renomear (de “Mat” para “Matemática Enem”, por exemplo), as sessões antigas ganham o nome novo. Ao excluir, as sessões e o tempo continuam salvos, só ficam sem etiqueta. Apagou sem querer? Toque em “Desfazer”.</p>
<h2 id="outras-melhorias">Outras melhorias</h2>
<ul>
<li>A lista de etiquetas ganhou barra de rolagem e mostra quando há mais opções abaixo.</li>
<li>O mapa ganhou ligas de outros países. A liga do Brasil continua com os 27 estados.</li>
</ul>
<h2 id="atualizar">Como atualizar</h2>
<p>É só atualizar o Pomi na <a href="@@IOS@@">App Store</a> ou no <a href="@@ANDROID@@">Google Play</a>.</p>""".replace("@@IOS@@", "https://apps.apple.com/br/app/id6784132034?l=pt-BR").replace("@@ANDROID@@", "https://play.google.com/store/apps/details?id=com.yakupselimucar.pomi&hl=pt_BR&gl=BR"),
  faq=[
    ("O Salão de Estudos é pago?", "Não. Ele é gratuito e é o cenário de foco padrão no Pomi 1.6.0."),
    ("No salão, todo mundo usa o mesmo timer?", "Não. Cada pessoa usa o próprio timer; o salão só mostra quem está focando ou em pausa."),
    ("Excluir uma etiqueta apaga meu tempo de estudo?", "Não. As sessões e o tempo de foco continuam salvos, apenas sem etiqueta."),
  ],
))
