# -*- coding: utf-8 -*-
"""Anahtar kelime açılış sayfaları: web Pomodoro sayacı ve online kütüphane (TR + EN + pt-BR).

Neden ayrı sayfalar: "pomodoro sayacı", "pomodoro timer", "online kütüphane",
"birlikte ders çalış", "study together online" gibi aramalarda Google bir araç ya
da o konuya ayrılmış bir sayfa gösteriyor; ana sayfa ve blog yazıları bu niyeti
karşılamıyordu. Her sayfada tarayıcıda çalışan sayaç (/assets/timer.js) var.

Kural: odalarda herkes kendi sayacıyla çalışır, ortak sayaç yoktur; odalar davet
koduyla açılır, yabancılarla eşleştirme yoktur. Metinlerde bunun dışına çıkma.

Üretim: python3 .github/blog-tools/build_blog.py (sayfalar <slug>/index.html'e yazılır).
Blog bağlantıları "../blog/<slug>.html", diğer açılış sayfaları "../<slug>/" biçiminde.
"""

TIMER_UI = {
    "tr": dict(
        heading="Pomodoro sayacı", modes="Sayaç modu",
        focus="Pomodoro", short="Kısa mola", long="Uzun mola",
        start="Başlat", pause="Duraklat", resume="Devam et", reset="Sıfırla", skip="Atla",
        ready="Hazır olduğunda başlat.", focusRun="Odak sürüyor", shortRun="Kısa mola", longRun="Uzun mola",
        paused="Duraklatıldı", doneFocus="Seans tamamlandı. Mola zamanı.", doneBreak="Mola bitti. Yeni seansa hazır mısın?",
        notifyTitle="Pomi", notifyFocus="25 dakika tamam. Biraz mola ver.", notifyBreak="Mola bitti, odak zamanı.",
        notifyDenied="Tarayıcı bildirimlere izin vermedi.",
        today="seans bugün", settings="Ayarlar",
        focusMin="Odak (dk)", shortMin="Kısa mola (dk)", longMin="Uzun mola (dk)", longEvery="Uzun mola her",
        noise="Arka plan sesi", noiseOff="Kapalı", noiseBrown="Kahverengi gürültü", noisePink="Pembe gürültü",
        auto="Sonraki aşamayı otomatik başlat", chime="Bitince sesli uyarı", notify="Bitince bildirim göster",
        hint="Kısayollar: <kbd>Boşluk</kbd> başlat/duraklat · <kbd>R</kbd> sıfırla. Ayarların yalnızca bu tarayıcıda saklanır.",
    ),
    "en": dict(
        heading="Pomodoro timer", modes="Timer mode",
        focus="Pomodoro", short="Short break", long="Long break",
        start="Start", pause="Pause", resume="Resume", reset="Reset", skip="Skip",
        ready="Start when you are ready.", focusRun="Focusing", shortRun="Short break", longRun="Long break",
        paused="Paused", doneFocus="Session complete. Time for a break.", doneBreak="Break is over. Ready for the next session?",
        notifyTitle="Pomi", notifyFocus="25 minutes done. Take a short break.", notifyBreak="Break is over, time to focus.",
        notifyDenied="Your browser blocked notifications.",
        today="sessions today", settings="Settings",
        focusMin="Focus (min)", shortMin="Short break (min)", longMin="Long break (min)", longEvery="Long break every",
        noise="Background sound", noiseOff="Off", noiseBrown="Brown noise", noisePink="Pink noise",
        auto="Auto-start the next phase", chime="Play a chime at the end", notify="Show a notification at the end",
        hint="Shortcuts: <kbd>Space</kbd> start/pause · <kbd>R</kbd> reset. Your settings stay in this browser only.",
    ),
    "pt": dict(
        heading="Timer Pomodoro", modes="Modo do timer",
        focus="Pomodoro", short="Pausa curta", long="Pausa longa",
        start="Iniciar", pause="Pausar", resume="Continuar", reset="Zerar", skip="Pular",
        ready="Comece quando estiver pronto.", focusRun="Em foco", shortRun="Pausa curta", longRun="Pausa longa",
        paused="Pausado", doneFocus="Sessão concluída. Hora da pausa.", doneBreak="A pausa acabou. Pronto para a próxima sessão?",
        notifyTitle="Pomi", notifyFocus="25 minutos concluídos. Faça uma pausa curta.", notifyBreak="A pausa acabou, hora de focar.",
        notifyDenied="O navegador bloqueou as notificações.",
        today="sessões hoje", settings="Configurações",
        focusMin="Foco (min)", shortMin="Pausa curta (min)", longMin="Pausa longa (min)", longEvery="Pausa longa a cada",
        noise="Som de fundo", noiseOff="Desligado", noiseBrown="Ruído marrom", noisePink="Ruído rosa",
        auto="Iniciar a próxima fase automaticamente", chime="Tocar um aviso sonoro ao terminar", notify="Mostrar uma notificação ao terminar",
        hint="Atalhos: <kbd>Espaço</kbd> iniciar/pausar · <kbd>R</kbd> zerar. Suas configurações ficam salvas apenas neste navegador.",
    ),
}

PAGES = []

# ═══════════════════════════════════════════════════════════════════════
# 1) Online Pomodoro sayacı (TR)
# ═══════════════════════════════════════════════════════════════════════
PAGES.append(dict(
  slug="pomodoro-sayaci", lang="tr", pair="pomodoro-timer", nav="timer",
  modified="2026-10-23", modified_human="23 Ekim 2026",
  title="Online Pomodoro Sayacı: Ücretsiz, Reklamsız, Kayıtsız | Pomi",
  desc="Ücretsiz online Pomodoro sayacı: 25 dakika odak, 5 dakika mola, 4 seansta bir uzun mola. Kayıt ve reklam yok; sesli uyarı, bildirim ve kahverengi gürültüyle hemen başlat.",
  short="Pomodoro sayacı",
  kicker="Ücretsiz · Kayıt yok · Reklam yok",
  h1="Online <span class=\"accent\">Pomodoro</span> sayacı",
  lead="25 dakika odaklan, 5 dakika mola ver. Hesap açmadan, reklam görmeden tarayıcıda başlat. Telefonda devam etmek istersen her seans Pomi uygulamasında bahçene bir bitki olarak eklenir.",
  keywords="pomodoro sayacı, online pomodoro, pomodoro timer, pomodoro zamanlayıcı, ders çalışma sayacı, 25 dakika sayaç, odak sayacı, pomi, pomifocus",
  webapp=dict(
    name="Pomi Online Pomodoro Sayacı",
    description="Tarayıcıda çalışan ücretsiz Pomodoro sayacı: 25/5 odak-mola döngüsü, uzun mola, ayarlanabilir süreler, sesli uyarı, bildirim ve arka plan gürültüsü.",
    features=["25/5/15 dakikalık klasik Pomodoro döngüsü", "Ayarlanabilir odak ve mola süreleri", "Her 4 seansta bir otomatik uzun mola",
              "Sekme başlığında kalan süre", "Sesli uyarı ve masaüstü bildirimi", "Kahverengi ve pembe gürültü",
              "Klavye kısayolları", "Hesap ve reklam yok"],
  ),
  howto=dict(name="Pomodoro sayacı nasıl kullanılır?", steps=[
    ("Tek bir görev seç", "Bu seansta yapacağın tek işi yaz: 'biyoloji 3. ünite özeti' gibi somut olsun."),
    ("25 dakikalık sayacı başlat", "Başlat'a bas ve sayaç bitene kadar yalnızca o işle uğraş. Aklına gelen başka işleri bir kenara not et."),
    ("5 dakika mola ver", "Sayaç bitince kalk, su iç, gözlerini dinlendir. Telefona dalmamaya çalış."),
    ("Dört seansta bir uzun mola", "Dördüncü Pomodoro'dan sonra 15-30 dakikalık uzun mola ver, sonra döngüyü yeniden başlat."),
  ]),
  tldr="""<p>Bu sayfadaki <strong>online Pomodoro sayacı</strong> ücretsizdir; kayıt, reklam ya da indirme gerektirmez. Varsayılan döngü <strong>25 dakika odak, 5 dakika kısa mola ve her 4 seansta bir 15 dakika uzun mola</strong>dır; süreleri Ayarlar'dan değiştirebilirsin. Kalan süre sekme başlığında görünür, süre dolunca sesli uyarı ve istersen bildirim gelir. Telefonda kullanmak, seanslarını kaydetmek ve arkadaşlarınla birlikte çalışmak için <a href="../">Pomi uygulaması</a> var.</p>""",
  body="""<h2 id="nasil">Pomodoro sayacı nasıl kullanılır?</h2>
<p>Pomodoro tekniği, 1980'lerin sonunda Francesco Cirillo'nun domates biçimli bir mutfak sayacıyla geliştirdiği bir zaman yönetimi yöntemidir. Fikir basit: işi kısa ve sabit aralıklara bölersin, her aralığın sonunda mola verirsin. Sayacı şöyle kullan:</p>
<ol>
  <li><strong>Tek bir görev seç.</strong> "Ders çalışmak" değil, "fizik 4. bölümden 20 soru" gibi somut bir iş.</li>
  <li><strong>25 dakikalık sayacı başlat.</strong> Sayaç bitene kadar yalnızca o işle uğraş; aklına gelen başka işleri bir kâğıda not et.</li>
  <li><strong>5 dakika mola ver.</strong> Kalk, su iç, pencereden bak. Mola sayacı otomatik başlayabilir (Ayarlar → otomatik başlat).</li>
  <li><strong>Dört Pomodoro'da bir uzun mola.</strong> Dördüncü seanstan sonra 15-30 dakika ara ver; sayaç bunu kendisi önerir.</li>
</ol>
<p>Tekniğin ayrıntılarını, sık yapılan hataları ve öğrenciler için uyarlamaları <a href="../blog/pomodoro-teknigi-nedir.html">Pomodoro tekniği nedir</a> rehberinde anlattık.</p>

<h2 id="ozellikler">Bu sayaçta neler var?</h2>
<ul>
  <li><strong>Klasik ve özel süreler:</strong> 25/5/15 varsayılan; odak 1-180, mola 1-90 dakika arasında ayarlanır.</li>
  <li><strong>Sekmede kalan süre:</strong> Başka sekmede çalışırken başlıkta "18:42 · Odak" gibi kalan süreyi görürsün.</li>
  <li><strong>Sesli uyarı ve bildirim:</strong> Süre dolunca kısa bir zil çalar; izin verirsen masaüstü bildirimi de gelir.</li>
  <li><strong>Arka plan sesi:</strong> Kahverengi ya da pembe gürültüyü tarayıcı kendisi üretir; ayrı bir video ya da uygulama açmana gerek kalmaz. Hangi sesin hangi işe uyduğunu <a href="../blog/odaklanmak-icin-en-iyi-sesler.html">odak sesleri karşılaştırmasında</a> yazdık.</li>
  <li><strong>Gizlilik:</strong> Hesap yok, çerez yok. Ayarların ve bugünkü seans sayın yalnızca senin tarayıcında saklanır.</li>
  <li><strong>Doğru zaman:</strong> Sayaç saniye saymak yerine bitiş saatini hesaplar; sekme arka planda kalsa da süre kaymaz.</li>
</ul>

<h2 id="sureler">Hangi süreleri seçmeliyim?</h2>
<p>25/5 bir başlangıç noktası, kural değil. İşin türüne göre şu düzenler sık kullanılır:</p>
<div class="table-wrap"><table>
  <thead><tr><th>Düzen</th><th>Odak / mola</th><th>Kimin için</th></tr></thead>
  <tbody>
    <tr><td>Klasik Pomodoro</td><td>25 dk / 5 dk, 4 seansta bir 15-30 dk</td><td>Başlarken, soru çözerken, tekrar yaparken</td></tr>
    <tr><td>Kısa döngü</td><td>15 dk / 3 dk</td><td>Başlamakta zorlananlar, dikkati çabuk dağılanlar</td></tr>
    <tr><td>Uzun blok</td><td>50 dk / 10 dk</td><td>Kod, yazı, konu anlatımı gibi derin işler</td></tr>
    <tr><td>52/17</td><td>52 dk / 17 dk</td><td>Uzun mola isteyen, gün boyu çalışanlar</td></tr>
  </tbody>
</table></div>
<p>Farkları ve hangisinin hangi işe uyduğunu <a href="../blog/pomodoro-mu-flowtime-mi-52-17-odak-teknikleri.html">Pomodoro, 52/17 ve Flowtime karşılaştırmasında</a>, günlük hedefi ise <a href="../blog/gunde-kac-pomodoro-yapmali.html">günde kaç Pomodoro yapmalı</a> yazısında bulabilirsin.</p>

<h2 id="uygulama">Web sayacı mı, Pomodoro uygulaması mı?</h2>
<p>Bilgisayar başındaysan bu sayfa yeter. Telefonla çalışıyorsan ya da düzenli bir alışkanlık kurmak istiyorsan bir uygulama daha çok işe yarar:</p>
<div class="table-wrap"><table>
  <thead><tr><th></th><th>Bu web sayacı</th><th>Pomi uygulaması</th></tr></thead>
  <tbody>
    <tr><td>Fiyat</td><td>Ücretsiz</td><td>Ücretsiz (isteğe bağlı Pomi Pro)</td></tr>
    <tr><td>Reklam</td><td>Yok</td><td>Yok</td></tr>
    <tr><td>Sekme/uygulama kapanınca</td><td>Sayaç durur</td><td>Sayaç devam eder</td></tr>
    <tr><td>Seans kaydı</td><td>Yalnızca bugünkü sayı</td><td>Haftalık istatistik, görevler</td></tr>
    <tr><td>Ödül</td><td>—</td><td>Her seans piksel bahçende bir bitki</td></tr>
    <tr><td>Birlikte çalışma</td><td>—</td><td>Arkadaşlarla canlı odalar, herkes kendi sayacıyla</td></tr>
    <tr><td>Rekabet</td><td>—</td><td>Şehirlerin yarıştığı fetih haritası, haftalık lig</td></tr>
  </tbody>
</table></div>
<p class="note mint">Arkadaşlarınla aynı anda ders çalışmak istiyorsan <a href="../online-kutuphane/">online kütüphane</a> sayfasına bak: Pomi odalarında herkes kendi sayacıyla, aynı odada çalışır.</p>""",
  faq=[
    ("Online Pomodoro sayacı ücretsiz mi?", "Evet. Sayaç tamamen ücretsizdir; kayıt, reklam ya da indirme gerektirmez. Ayarların yalnızca kendi tarayıcında saklanır."),
    ("Sekmeyi kapatırsam sayaç durur mu?", "Evet, sekme kapanınca sayaç durur. Sekme açık kaldığı sürece başka sekmede çalışsan da süre doğru ilerler. Uygulama kapalıyken de çalışan bir sayaç istersen Pomi'yi telefona indirebilirsin."),
    ("Pomodoro neden 25 dakika?", "Francesco Cirillo, 25 dakikayı yorulmadan tam dikkat verilebilecek ve molayı hak ettirecek kadar uzun bir aralık olarak seçti. Kesin bir bilimsel sınır değildir; 15 ya da 50 dakika sana daha uygunsa Ayarlar'dan değiştir."),
    ("Kaç Pomodoro'dan sonra uzun mola verilir?", "Klasik yöntemde dört Pomodoro'dan sonra 15-30 dakikalık uzun mola verilir. Bu sayaçta bu sayı varsayılan olarak 4'tür ve Ayarlar'dan değiştirilebilir."),
    ("Telefonda kullanabileceğim bir Pomodoro uygulaması var mı?", "Pomi, iPhone ve Android için ücretsiz bir Pomodoro uygulamasıdır. Her tamamlanan seans piksel bahçene bir bitki ekler; arkadaşlarınla canlı odalarda birlikte çalışabilir, şehrin için fetih haritasında yarışabilirsin. Reklam yoktur."),
  ],
  cta_h="Seanslarını telefonda biriktir",
  cta_p="Pomi'de her 25 dakika bahçene bir bitki ekler, sayaç uygulama kapalıyken de çalışır. Ücretsiz, reklamsız; iPhone, iPad ve Android'de.",
  related=["pomodoro-teknigi-nedir", "gunde-kac-pomodoro-yapmali", "en-iyi-pomodoro-uygulamalari-2026"],
))

# ═══════════════════════════════════════════════════════════════════════
# 2) Online Pomodoro timer (EN)
# ═══════════════════════════════════════════════════════════════════════
PAGES.append(dict(
  slug="pomodoro-timer", lang="en", pair="pomodoro-sayaci", nav="timer",
  modified="2026-12-09", modified_human="December 9, 2026",
  title="Free Online Pomodoro Timer: No Ads, No Sign-up | Pomi",
  desc="A free online Pomodoro timer: 25 minutes of focus, 5-minute breaks and a long break every 4 sessions. No sign-up, no ads; chime, notifications and brown noise built in.",
  short="Pomodoro timer",
  kicker="Free · No sign-up · No ads",
  h1="Online <span class=\"accent\">Pomodoro</span> timer",
  lead="Focus for 25 minutes, rest for 5. Start right in your browser with no account and no ads. If you want to keep going on your phone, every session in the Pomi app grows a plant in your garden.",
  keywords="pomodoro timer, online pomodoro timer, pomodoro app, focus timer, study timer, 25 minute timer, tomato timer, pomi, pomifocus",
  webapp=dict(
    name="Pomi Online Pomodoro Timer",
    description="A free browser-based Pomodoro timer: 25/5 focus and break cycle, long breaks, custom lengths, chime, desktop notifications and background noise.",
    features=["Classic 25/5/15 minute Pomodoro cycle", "Custom focus and break lengths", "Automatic long break every 4 sessions",
              "Time left shown in the tab title", "Chime and desktop notifications", "Brown and pink noise",
              "Keyboard shortcuts", "No account and no ads"],
  ),
  howto=dict(name="How to use a Pomodoro timer", steps=[
    ("Pick one task", "Write down the single thing you will do in this session, and make it concrete, such as 'summarise chapter 3'."),
    ("Start the 25-minute timer", "Press Start and work only on that task until the timer ends. Jot down anything else that pops into your head."),
    ("Take a 5-minute break", "When the timer ends, stand up, drink water and rest your eyes. Try to stay off your phone."),
    ("Take a long break every four sessions", "After the fourth Pomodoro, take a 15 to 30-minute break, then start the cycle again."),
  ]),
  tldr="""<p>This <strong>online Pomodoro timer</strong> is free and needs no sign-up, ads or download. The default cycle is <strong>25 minutes of focus, a 5-minute short break and a 15-minute long break every 4 sessions</strong>; you can change every length in Settings. The time left shows in the tab title, and a chime (and, if you allow it, a notification) tells you when time is up. To use it on your phone, keep a record of your sessions and study together with friends, there is the <a href="../en/">Pomi app</a>.</p>""",
  body="""<h2 id="how">How to use the Pomodoro timer</h2>
<p>The Pomodoro Technique is a time-management method Francesco Cirillo developed in the late 1980s with a tomato-shaped kitchen timer. The idea is simple: you split work into short, fixed intervals and take a break after each one. Use the timer like this:</p>
<ol>
  <li><strong>Pick one task.</strong> Not "study", but something concrete such as "20 physics problems from chapter 4".</li>
  <li><strong>Start the 25-minute timer.</strong> Work only on that task until it ends; write any other thoughts on a piece of paper.</li>
  <li><strong>Take a 5-minute break.</strong> Stand up, drink water, look out of the window. The break can start automatically (Settings → auto-start).</li>
  <li><strong>Take a long break every four Pomodoros.</strong> After the fourth session, rest for 15 to 30 minutes; the timer suggests it for you.</li>
</ol>
<p>Common mistakes and ways to adapt the method are in our guide <a href="../blog/what-is-the-pomodoro-technique.html">What is the Pomodoro Technique?</a></p>

<h2 id="features">What this timer does</h2>
<ul>
  <li><strong>Classic and custom lengths:</strong> 25/5/15 by default; focus from 1 to 180 minutes, breaks from 1 to 90.</li>
  <li><strong>Time left in the tab:</strong> While you work in another tab, the title shows something like "18:42 · Focus".</li>
  <li><strong>Chime and notifications:</strong> A short chime plays when time is up; allow notifications to get a desktop alert as well.</li>
  <li><strong>Background sound:</strong> Brown or pink noise generated by the browser itself, so you do not need a separate video or app. Our <a href="../blog/best-background-sounds-for-studying.html">background sounds comparison</a> explains which sound suits which task.</li>
  <li><strong>Privacy:</strong> No account and no cookies. Your settings and today's session count stay in your browser.</li>
  <li><strong>Accurate time:</strong> The timer tracks the end time instead of counting seconds, so it does not drift when the tab is in the background.</li>
</ul>

<h2 id="lengths">Which lengths should I use?</h2>
<p>25/5 is a starting point, not a rule. These patterns are common depending on the kind of work:</p>
<div class="table-wrap"><table>
  <thead><tr><th>Pattern</th><th>Focus / break</th><th>Good for</th></tr></thead>
  <tbody>
    <tr><td>Classic Pomodoro</td><td>25 min / 5 min, 15-30 min every 4 sessions</td><td>Getting started, practice questions, revision</td></tr>
    <tr><td>Short cycle</td><td>15 min / 3 min</td><td>People who struggle to start or get distracted quickly</td></tr>
    <tr><td>Long block</td><td>50 min / 10 min</td><td>Deep work such as coding, writing or learning new material</td></tr>
    <tr><td>52/17</td><td>52 min / 17 min</td><td>Long days where you want longer breaks</td></tr>
  </tbody>
</table></div>
<p>The trade-offs are covered in <a href="../blog/pomodoro-vs-flowtime-vs-52-17.html">Pomodoro vs 52/17 vs Flowtime</a>, and daily targets in <a href="../blog/how-many-pomodoros-a-day.html">How many Pomodoros a day?</a></p>

<h2 id="app">Web timer or Pomodoro app?</h2>
<p>If you are at your computer, this page is enough. If you study on your phone or want to build a habit, an app does more:</p>
<div class="table-wrap"><table>
  <thead><tr><th></th><th>This web timer</th><th>Pomi app</th></tr></thead>
  <tbody>
    <tr><td>Price</td><td>Free</td><td>Free (optional Pomi Pro)</td></tr>
    <tr><td>Ads</td><td>None</td><td>None</td></tr>
    <tr><td>When the tab/app closes</td><td>Timer stops</td><td>Timer keeps running</td></tr>
    <tr><td>Session history</td><td>Today's count only</td><td>Weekly stats, tasks</td></tr>
    <tr><td>Reward</td><td>—</td><td>Every session grows a plant in your pixel garden</td></tr>
    <tr><td>Studying together</td><td>—</td><td>Live rooms with friends, each on their own timer</td></tr>
    <tr><td>Competition</td><td>—</td><td>Conquest map where cities compete, weekly league</td></tr>
  </tbody>
</table></div>
<p class="note mint">Want to study at the same time as your friends? See <a href="../study-together/">Study together online</a>: in Pomi rooms everyone works in the same room, each on their own timer.</p>""",
  faq=[
    ("Is this online Pomodoro timer free?", "Yes. The timer is completely free and needs no sign-up, ads or download. Your settings are stored only in your own browser."),
    ("Does the timer stop if I close the tab?", "Yes, closing the tab stops the timer. As long as the tab stays open, time stays accurate even while you work in another tab. If you want a timer that keeps running when the app is closed, you can install Pomi on your phone."),
    ("Why is a Pomodoro 25 minutes?", "Francesco Cirillo chose 25 minutes as long enough to make real progress and earn a break, yet short enough to keep full attention. It is not a scientific limit; if 15 or 50 minutes suits you better, change it in Settings."),
    ("After how many Pomodoros do you take a long break?", "In the classic method you take a 15 to 30-minute long break after four Pomodoros. This timer uses 4 by default, and you can change it in Settings."),
    ("Is there a Pomodoro app without ads for iPhone and Android?", "Yes. Pomi is a free Pomodoro app for iPhone and Android. Every completed session grows a plant in your pixel garden, you can study with friends in live rooms and compete for your city on a conquest map. It has no ads."),
  ],
  cta_h="Keep your sessions on your phone",
  cta_p="In Pomi every 25 minutes grows a plant in your garden, and the timer keeps running when the app is closed. Free and ad-free on iPhone, iPad and Android.",
  related=["what-is-the-pomodoro-technique", "how-many-pomodoros-a-day", "best-pomodoro-apps-2026"],
))

# ═══════════════════════════════════════════════════════════════════════
# 3) Online kütüphane: birlikte ders çalış (TR)
# ═══════════════════════════════════════════════════════════════════════
PAGES.append(dict(
  slug="online-kutuphane", lang="tr", pair="study-together", nav="", salon=True,
  modified="2026-12-16", modified_human="16 Aralık 2026",
  title="Online Kütüphane ve Sanal Kütüphanede Ders Çalışma | Pomi",
  desc="Online kütüphane ve online ders çalışma: Pomi'de arkadaşlarınla aynı odada, herkes kendi Pomodoro sayacıyla birlikte çalışır. Kamera ve mikrofon gerekmez. Ücretsiz.",
  short="Online kütüphane",
  kicker="Birlikte çalış · Online ders çalışma",
  h1="Online kütüphane: <span class=\"accent\">birlikte</span> ders çalış",
  lead="Kütüphanede seni masada tutan şey sessizlik değil, etrafında çalışan insanlardır. Pomi bu hissi telefona taşır: arkadaşlarınla aynı odaya gir, herkes kendi sayacıyla çalışsın.",
  keywords="online kütüphane, sanal kütüphane, birlikte ders çalış, birlikte çalış, online ders çalış, online ders çalışma, arkadaşlarla ders çalışma uygulaması, study with me, pomi, pomifocus",
  howto=dict(name="Pomi'de arkadaşlarınla online kütüphane nasıl kurulur?", steps=[
    ("Oda oluştur", "Pomi'de odalar bölümünden yeni bir oda oluştur; uygulama 6 haneli bir davet kodu verir."),
    ("Kodu paylaş", "Davet kodunu arkadaşlarına, sınıf ya da çalışma grubuna gönder; kodu giren aynı odaya katılır."),
    ("Herkes kendi seansını başlatsın", "Ortak sayaç yoktur: herkes kendi Pomodoro sayacını başlatır, molasını kendi verir."),
    ("Birbirini gör, sessizce çalış", "Odada kimin çalıştığını görürsün; kamera ve mikrofon gerekmez, molada oda sohbetinden yazışılabilir. Tamamlanan seanslar herkesin kendi bahçesine eklenir."),
  ]),
  tldr="""<p><strong>Online kütüphane</strong>, insanların aynı anda, birbirinin çalıştığını bilerek ama konuşmadan ders çalıştığı sanal ortamdır. <a href="../">Pomi</a>'de 6 haneli davet koduyla bir oda açıp arkadaşlarınla <strong>birlikte ders çalışabilirsin</strong>: herkes aynı odada ama <strong>kendi Pomodoro sayacıyla</strong> çalışır, kamera ve mikrofon gerekmez, uygulama ücretsizdir. Hemen başlamak istersen yukarıdaki online sayaç tarayıcında çalışır.</p>""",
  body="""<h2 id="nedir">Online kütüphane nedir, neden işe yarar?</h2>
<p>Online kütüphane (sanal kütüphane), evde tek başına ders çalışırken kütüphane ortamını yeniden kurma çabasıdır: aynı saatte çalışan başka insanlar, sessizlik ve belirli çalışma blokları. YouTube'daki "study with me" yayınları, Discord çalışma sunucuları ve kameralı Zoom odaları bu fikrin farklı biçimleri.</p>
<p>İşe yaramasının iki bilinen nedeni var. Birincisi <strong>sosyal kolaylaştırma</strong>: psikolojide, başkalarının yanında basit ve alışılmış işlerde daha istekli çalıştığımız uzun süredir gözlemleniyor. İkincisi <strong>body doubling</strong>: yanında sessizce çalışan birinin varlığı işe başlama eşiğini düşürür; özellikle erteleme ve dikkat sorunu yaşayanlar bunu sık anlatır. Ayrıntıları ve araştırmaları <a href="../blog/study-with-me-birlikte-ders-calisma.html">study with me rehberinde</a> topladık.</p>

<h2 id="pomi">Pomi'de online kütüphanede ders çalışma nasıl olur?</h2>
<ol>
  <li><strong>Oda oluştur.</strong> Pomi'de yeni bir oda aç; uygulama 6 haneli bir davet kodu verir.</li>
  <li><strong>Kodu paylaş.</strong> Kodu arkadaşlarına, sınıf grubuna ya da çalışma ekibine gönder; kodu giren odaya katılır.</li>
  <li><strong>Herkes kendi seansını başlatsın.</strong> Odada ortak sayaç yoktur. Biri mola verince diğerlerinin seansı bozulmaz; herkes kendi temposunda çalışır.</li>
  <li><strong>Birbirini gör, sessizce çalış.</strong> Odada kimlerin çalıştığını görürsün; kamera ya da mikrofon açmana gerek yok. Molada oda sohbetinden yazışabilirsin.</li>
  <li><strong>Emeğin görünür olsun.</strong> Tamamlanan her seans kendi piksel bahçene bir bitki ekler ve şehrinin <a href="../blog/pomi-fetih-haritasi-nasil-calisir.html">fetih haritasındaki puanına</a> yazılır.</li>
</ol>
<p class="note">Pomi'deki odalar davet koduyla açılır; tanımadığın kişilerle otomatik eşleştirme yoktur. Çalışma grubun yoksa sınıf ya da kurs arkadaşlarına kodu göndererek başlayabilirsin. Tek başına çalışırken de şehrin için fetih haritasında puan toplarsın; yalnız ama bir takımın parçası olarak.</p>

<h2 id="calisma-salonu">Yalnız mı çalışıyorsun? Pomi Salonu</h2>
<p>Davet edecek kimsen yoksa <strong>salona</strong> gir. Uygulamadaki Çalışma Salonu o anda Pomi'de çalışanların Pomi'lerini masalarda gösterir (en fazla 100 kişi); kimin odakta, kimin molada olduğunu görürsün, herkes yine kendi sayacıyla çalışır. Ücretsizdir.</p>
<p>Aynı salonu <a href="#salon">bu sayfanın başında</a> canlı izleyebilirsin: kişiler gerçektir; giriş yapmadan gerçek takma adlar yerine rastgele adlar görünür. Giriş yapıp salondaki sayacı başlattığında seansın herkesin salonunda görünür, bitince sıralamaya yazılır ve kafe sohbetine katılabilirsin; giriş yapmadan Pomi'ni yalnız sen görürsün. Coin ve bahçe uygulamada başlatılan seanslarla büyür. Sayaç, bahçe ve harita dahil uygulamanın tamamını <a href="../blog/pomi-nasil-kullanilir.html">Pomi nasıl kullanılır</a> rehberinde anlattık.</p>

<h2 id="karsilastirma">Online ders çalışma yöntemleri karşılaştırması</h2>
<div class="table-wrap"><table>
  <thead><tr><th>Yöntem</th><th>Kiminle</th><th>Kamera</th><th>Sayaç</th><th>Dikkat riski</th></tr></thead>
  <tbody>
    <tr><td>YouTube "study with me"</td><td>Yayıncıyla tek yönlü</td><td>Gerekmez</td><td>Yayının sayacı</td><td>Öneriler ve yorumlar dikkat dağıtabilir</td></tr>
    <tr><td>Discord çalışma sunucusu</td><td>Büyük topluluk, çoğu yabancı</td><td>İsteğe bağlı</td><td>Bot ya da ayrı uygulama</td><td>Sohbet kanalları açık</td></tr>
    <tr><td>Zoom / Meet kütüphanesi</td><td>Davet edilen grup</td><td>Genelde açık</td><td>Ayrı uygulama</td><td>Kamera yorgunluğu</td></tr>
    <tr><td>Pomi odaları</td><td>Davet kodu verdiğin arkadaşlar</td><td>Gerekmez</td><td>Herkes kendi sayacıyla, uygulamada</td><td>Düşük: yalnızca davet ettiğin kişiler, oda sohbeti yalnızca üyelere açık</td></tr>
  </tbody>
</table></div>
<p>Hiçbiri tek doğru değil: büyük bir toplulukta yabancılarla çalışmak istiyorsan Discord, arka planda birinin varlığı yetiyorsa YouTube, tanıdığın insanlarla düzenli ve sessiz bir çalışma saati istiyorsan Pomi odaları uygun.</p>

<h2 id="kurallar">Online ders çalışırken verimli olmak için 6 kural</h2>
<ul>
  <li><strong>Saati önceden belirle.</strong> "Akşam bakarız" yerine "20:00'de odadayız" de. Sabit saat, kütüphaneye gitmek kadar bağlayıcı olur.</li>
  <li><strong>Her seansa tek görev.</strong> Seansa başlamadan ne yapacağını yaz; odadakiler değil, görevin seni yönetsin.</li>
  <li><strong>Telefonu sadece sayaç için kullan.</strong> Bildirimleri kapat; telefonu bırakmanın yollarını <a href="../blog/ders-calisirken-telefonu-birakmak.html">bu yazıda</a> anlattık.</li>
  <li><strong>Molaları ayrı ver.</strong> Ortak sayaç olmadığı için kimseyi beklemeden molanı ver, döndüğünde odadakiler hâlâ orada.</li>
  <li><strong>Sohbeti molaya sakla.</strong> Online kütüphanenin değeri sessizliğinde; oda sohbetini molada kullan, seans sırasında bildirimleri sustur.</li>
  <li><strong>Sınav dönemlerinde düzenli kal.</strong> Uzun hazırlık dönemleri için <a href="../blog/sinava-hazirlanirken-pomodoro.html">sınava hazırlanırken Pomodoro</a> planına bak.</li>
</ul>

<h2 id="bilgisayar">Bilgisayardan da birlikte çalışabilir miyim?</h2>
<p>Pomi odaları iPhone ve Android uygulamasında çalışır. Bilgisayar başındaysan bu sayfadaki <a href="../pomodoro-sayaci/">online Pomodoro sayacını</a> kullanabilirsin; ancak web sayacı odaya bağlanmaz. Giriş yaparsan seansın salonda görünür ve sıralamaya yazılır; bahçe ve coin uygulamadadır. Arkadaşlarınla aynı odada görünmek için telefonda Pomi'yi aç, çalışmayı bilgisayarda sürdür.</p>""",
  faq=[
    ("Sayfadaki Pomi Salonu'nda görünenler gerçek mi?", "Evet. Salon, o anda Pomi uygulamasında odakta ya da molada olanları ve bugün çalışmış olanları gösterir, en fazla 100 kişi. Giriş yapmamış ziyaretçiye gerçek takma adlar yerine rastgele adlar gösterilir."),
    ("Online kütüphane nedir?", "Online kütüphane, insanların aynı saatte, birbirinin çalıştığını bilerek ama konuşmadan ders çalıştığı sanal ortamdır. YouTube study with me yayınları, Discord sunucuları, kameralı görüntülü görüşmeler ve Pomi gibi uygulamalardaki odalar bu amaçla kullanılır."),
    ("Sanal kütüphanede ders çalışma nasıl yapılır?", "Bir çalışma süresi belirle, arkadaşlarınla aynı sanal odaya gir ve herkes kendi Pomodoro sayacını başlatsın. Pomi'de bunun için oda açıp 6 haneli davet kodunu paylaşman yeterli; kamera ve mikrofon gerekmez."),
    ("Pomi'de online kütüphane ücretsiz mi?", "Evet. Pomi ücretsiz indirilir ve oda kurup arkadaşlarınla birlikte çalışmak için ödeme gerekmez. Reklam yoktur; isteğe bağlı bir Pomi Pro aboneliği vardır."),
    ("Birlikte ders çalışırken kamera ya da mikrofon açmam gerekiyor mu?", "Hayır. Pomi odalarında kamera ya da mikrofon gerekmez; odada kimlerin çalıştığını görürsün, herkes kendi sayacıyla sessizce çalışır. İstersen molada oda sohbetinden yazışabilirsin."),
    ("Pomi odalarında ortak bir sayaç var mı?", "Hayır. Herkes aynı odada ama kendi Pomodoro sayacıyla çalışır. Biri mola verdiğinde ya da seansı bitirdiğinde diğerlerinin seansı devam eder."),
    ("Tanımadığım kişilerle birlikte çalışabilir miyim?", "Pomi'deki odalar 6 haneli davet koduyla açılır; tanımadığın kişilerle otomatik eşleştirme yoktur. Kodu paylaştığın herkes odaya katılabilir."),
    ("Bilgisayardan Pomi odasına katılabilir miyim?", "Pomi odaları iPhone ve Android uygulamasında çalışır. Bilgisayarda pomifocus.com'daki online Pomodoro sayacını kullanabilirsin, ancak bu sayaç odaya bağlanmaz."),
  ],
  cta_h="Arkadaşlarınla ilk odanı aç",
  cta_p="Pomi'yi indir, bir oda oluştur ve 6 haneli kodu arkadaşlarına gönder. Ücretsiz, reklamsız; iPhone, iPad ve Android'de.",
  related=["study-with-me-birlikte-ders-calisma", "sinava-hazirlanirken-pomodoro", "verimli-ders-calisma-teknikleri"],
))

# ═══════════════════════════════════════════════════════════════════════
# 4) Study together online (EN)
# ═══════════════════════════════════════════════════════════════════════
PAGES.append(dict(
  slug="study-together", lang="en", pair="online-kutuphane", nav="", salon=True,
  modified="2026-12-16", modified_human="December 16, 2026",
  title="Study Together Online: A Virtual Library With Friends | Pomi",
  desc="Study together online in a virtual library: in Pomi rooms you and your friends work in the same room, each on their own Pomodoro timer. No camera or mic. Free.",
  short="Study together",
  kicker="Virtual library · Study with friends",
  h1="Study <span class=\"accent\">together</span> online",
  lead="What keeps you at your desk in a library is not the silence, it is the people working around you. Pomi brings that feeling to your phone: join the same room as your friends, and everyone works on their own timer.",
  keywords="study together online, virtual library, online study room, study with friends app, study with me app, body doubling app, co-working, pomi, pomifocus",
  howto=dict(name="How to set up a virtual library with friends in Pomi", steps=[
    ("Create a room", "In Pomi, create a new room; the app gives you a 6-character invite code."),
    ("Share the code", "Send the invite code to your friends, class or study group; anyone who enters it joins the same room."),
    ("Everyone starts their own session", "There is no shared timer: each person starts their own Pomodoro and takes breaks on their own schedule."),
    ("See each other, work in silence", "You can see who is in the room; no camera or microphone needed, and the room chat is there for breaks. Finished sessions grow plants in each person's own garden."),
  ]),
  tldr="""<p>A <strong>virtual library</strong> is an online space where people study at the same time, aware of each other but without talking. In <a href="../en/">Pomi</a> you can open a room with a 6-character invite code and <strong>study together with friends</strong>: everyone is in the same room but on <strong>their own Pomodoro timer</strong>, no camera or microphone is needed, and the app is free. To start right now, the online timer above runs in your browser.</p>""",
  body="""<h2 id="what">What is a virtual library, and why does it work?</h2>
<p>A virtual library (or online study room) recreates the library feeling when you study alone at home: other people working at the same time, silence and fixed work blocks. YouTube "study with me" streams, Discord study servers and camera-on Zoom rooms are all versions of the same idea.</p>
<p>Two well-known effects explain why it works. The first is <strong>social facilitation</strong>: psychologists have long observed that we work more readily on simple, familiar tasks when others are around. The second is <strong>body doubling</strong>: someone quietly working next to you lowers the barrier to getting started, which people who struggle with procrastination and attention often describe. We gathered the details and research in our guide <a href="../blog/study-with-me-how-to-study-together.html">Study with me: why studying together works</a>.</p>

<h2 id="pomi">How studying together works in Pomi</h2>
<ol>
  <li><strong>Create a room.</strong> Open a new room in Pomi; the app gives you a 6-character invite code.</li>
  <li><strong>Share the code.</strong> Send it to friends, your class group or your team; anyone who enters it joins the room.</li>
  <li><strong>Everyone starts their own session.</strong> There is no shared timer. When one person takes a break, nobody else's session is interrupted.</li>
  <li><strong>See each other, work in silence.</strong> You can see who is working in the room; no camera or microphone needed. On breaks, you can message each other in the room chat.</li>
  <li><strong>Make your effort visible.</strong> Every finished session grows a plant in your own pixel garden and scores points for your city on the conquest map.</li>
</ol>
<p class="note">Pomi rooms are opened with an invite code; there is no automatic matching with strangers. If you do not have a study group yet, start by sending the code to classmates. Even when you study alone, your sessions score points for your city on the conquest map, so you are still part of a team.</p>

<h2 id="study-hall">Studying on your own? The Pomi Study Hall</h2>
<p>If you have nobody to invite, walk into the <strong>study hall</strong>. The Study Hall in the app shows the Pomis of people working right now at shared desks (up to 100 of them); you can see who is focusing and who is on a break, and everyone still runs their own timer. It is free.</p>
<p>You can watch the same hall live <a href="#salon">at the top of this page</a>: the people are real; unless you sign in you see random names instead of their nicknames. Sign in and start the timer in the hall and your session shows in everyone's hall, counts on the leaderboard when it ends, and you can join the café chat; signed out, only you see your Pomi. Coins and the garden grow with sessions started in the app.</p>

<h2 id="compare">Ways to study together online, compared</h2>
<div class="table-wrap"><table>
  <thead><tr><th>Option</th><th>Who with</th><th>Camera</th><th>Timer</th><th>Distraction risk</th></tr></thead>
  <tbody>
    <tr><td>YouTube "study with me"</td><td>One-way, with the streamer</td><td>Not needed</td><td>The stream's timer</td><td>Recommendations and comments</td></tr>
    <tr><td>Discord study server</td><td>Large community, mostly strangers</td><td>Optional</td><td>Bot or separate app</td><td>Chat channels are always open</td></tr>
    <tr><td>Zoom / Meet library</td><td>Invited group</td><td>Usually on</td><td>Separate app</td><td>Camera fatigue</td></tr>
    <tr><td>Pomi rooms</td><td>Friends you give the invite code to</td><td>Not needed</td><td>Everyone on their own timer, in the app</td><td>Low: only people you invite, room chat visible to members only</td></tr>
  </tbody>
</table></div>
<p>None of them is the single right answer: Discord suits you if you want to study with strangers in a big community, YouTube if a background presence is enough, and Pomi rooms if you want a regular, quiet study hour with people you know.</p>

<h2 id="rules">6 rules for productive online study sessions</h2>
<ul>
  <li><strong>Set the time in advance.</strong> Say "we are in the room at 8 pm" instead of "let's see tonight". A fixed time is as binding as walking to the library.</li>
  <li><strong>One task per session.</strong> Write down what you will do before you start; let your task, not the room, run the session.</li>
  <li><strong>Use your phone only for the timer.</strong> Turn off notifications; we listed ways to do that in <a href="../blog/how-to-stop-checking-your-phone-while-studying.html">How to stop checking your phone while studying</a>.</li>
  <li><strong>Take breaks independently.</strong> With no shared timer, you rest when you need to and the others are still there when you return.</li>
  <li><strong>Save chat for breaks.</strong> A virtual library is valuable because it is quiet; use the room chat on breaks and mute it during a session.</li>
  <li><strong>Pair it with good study methods.</strong> A timer decides when you work; <a href="../blog/evidence-based-study-techniques.html">evidence-based study techniques</a> decide how.</li>
</ul>

<h2 id="desktop">Can I study together from my computer?</h2>
<p>Pomi rooms run in the iPhone and Android app. At your computer you can use the <a href="../pomodoro-timer/">online Pomodoro timer</a> on this site, but the web timer does not join a room. If you sign in, your session shows in the study hall and counts on the leaderboard; the garden and coins stay in the app. To appear in the room with your friends, open Pomi on your phone and keep working on your computer.</p>""",
  faq=[
    ("Are the people in the Pomi Study Hall on this page real?", "Yes. The hall shows people who are focusing or on a break in the Pomi app right now, plus people who studied today, up to 100. Visitors who are not signed in see random names instead of real nicknames."),
    ("What is a virtual library?", "A virtual library is an online space where people study at the same time, aware of each other but without talking. YouTube study with me streams, Discord servers, video calls and rooms in apps like Pomi are used for this."),
    ("Is studying together in Pomi free?", "Yes. Pomi is free to download, and creating a room to study with friends does not require payment. There are no ads; an optional Pomi Pro subscription is available."),
    ("Do I need to turn on my camera or microphone?", "No. Pomi rooms do not need a camera or microphone; you see who is working in the room and everyone works quietly on their own timer. You can message each other in the room chat on breaks."),
    ("Is there a shared timer in Pomi rooms?", "No. Everyone is in the same room but on their own Pomodoro timer. When someone takes a break or finishes a session, everyone else keeps going."),
    ("Can I study with strangers?", "Pomi rooms are opened with a 6-character invite code; there is no automatic matching with strangers. Anyone you share the code with can join the room."),
    ("Can I join a Pomi room from my computer?", "Pomi rooms run in the iPhone and Android app. On a computer you can use the online Pomodoro timer at pomifocus.com, but that timer does not connect to a room."),
  ],
  cta_h="Open your first room with friends",
  cta_p="Download Pomi, create a room and send the 6-character code to your friends. Free and ad-free on iPhone, iPad and Android.",
  related=["study-with-me-how-to-study-together", "evidence-based-study-techniques", "how-to-stop-checking-your-phone-while-studying"],
))

# ═══════════════════════════════════════════════════════════════════════
# 5) Timer Pomodoro online (pt-BR)
# Brezilya'ya uyarlama: Enem/vestibular örnekleri, "estado" ile fetih haritası, LGPD'ye uygun "sem cookies".
# pair = Türkçe sayfanın slug'ı (hreflang grubu).
# ═══════════════════════════════════════════════════════════════════════
PAGES.append(dict(
  slug="timer-pomodoro", lang="pt", pair="pomodoro-sayaci", nav="timer",
  modified="2026-11-03", modified_human="3 de novembro de 2026",
  title="Timer Pomodoro Online Grátis: Sem Anúncios e Sem Cadastro | Pomi",
  desc="Timer Pomodoro online e gratuito: 25 minutos de foco, 5 de pausa e uma pausa longa a cada 4 sessões. Sem cadastro e sem anúncios; com aviso sonoro, notificação e ruído marrom, para estudar e trabalhar.",
  short="Timer Pomodoro",
  kicker="Grátis · Sem cadastro · Sem anúncios",
  h1="Timer <span class=\"accent\">Pomodoro</span> online",
  lead="Foque por 25 minutos e descanse 5. Comece direto no navegador, sem criar conta e sem ver anúncios. Se quiser continuar no celular, cada sessão no app Pomi planta uma planta no seu jardim.",
  keywords="timer pomodoro online, pomodoro online, cronômetro pomodoro, temporizador pomodoro, contador pomodoro, timer para estudar, timer 25 minutos, cronômetro para estudar, técnica pomodoro online, pomi, pomifocus",
  webapp=dict(
    name="Timer Pomodoro Online do Pomi",
    description="Timer Pomodoro gratuito que roda no navegador: ciclo de foco e pausa 25/5, pausa longa, durações ajustáveis, aviso sonoro, notificações e ruído de fundo.",
    features=["Ciclo Pomodoro clássico de 25/5/15 minutos", "Durações de foco e pausa ajustáveis", "Pausa longa automática a cada 4 sessões",
              "Tempo restante no título da aba", "Aviso sonoro e notificação no computador", "Ruído marrom e rosa",
              "Atalhos de teclado", "Sem conta e sem anúncios"],
  ),
  howto=dict(name="Como usar um timer Pomodoro", steps=[
    ("Escolha uma única tarefa", "Escreva a única coisa que você vai fazer nesta sessão e deixe-a concreta, como 'resumo do capítulo 3 de Biologia'."),
    ("Inicie o timer de 25 minutos", "Clique em Iniciar e trabalhe só nessa tarefa até o timer acabar. Anote qualquer outra ideia que aparecer."),
    ("Faça uma pausa de 5 minutos", "Quando o timer acabar, levante, beba água e descanse os olhos. Tente ficar longe do celular."),
    ("Pausa longa a cada quatro sessões", "Depois do quarto Pomodoro, faça uma pausa de 15 a 30 minutos e recomece o ciclo."),
  ]),
  tldr="""<p>Este <strong>timer Pomodoro online</strong> é gratuito e não exige cadastro, anúncios nem download. O ciclo padrão é de <strong>25 minutos de foco, 5 minutos de pausa curta e 15 minutos de pausa longa a cada 4 sessões</strong>; você pode mudar todos os tempos em Configurações. O tempo restante aparece no título da aba, e um aviso sonoro (e, se você permitir, uma notificação) avisa quando o tempo acaba. Para usar no celular, guardar o histórico das sessões e estudar junto com amigos, existe o <a href="../pt/">app Pomi</a>.</p>""",
  body="""<h2 id="como">Como usar o timer Pomodoro</h2>
<p>A Técnica Pomodoro é um método de gestão de tempo que Francesco Cirillo desenvolveu no fim dos anos 1980 com um cronômetro de cozinha em forma de tomate. A ideia é simples: você divide o trabalho em intervalos curtos e fixos e faz uma pausa ao fim de cada um. Use o timer assim:</p>
<ol>
  <li><strong>Escolha uma única tarefa.</strong> Não "estudar", mas algo concreto, como "20 questões de física do capítulo 4" ou "uma redação no formato do Enem".</li>
  <li><strong>Inicie o timer de 25 minutos.</strong> Trabalhe só nessa tarefa até o fim; anote em um papel qualquer outra ideia que aparecer.</li>
  <li><strong>Faça uma pausa de 5 minutos.</strong> Levante, beba água, olhe pela janela. A pausa pode começar sozinha (Configurações → iniciar automaticamente).</li>
  <li><strong>Pausa longa a cada quatro Pomodoros.</strong> Depois da quarta sessão, descanse de 15 a 30 minutos; o timer sugere isso por você.</li>
</ol>
<p>Os detalhes da técnica, os erros mais comuns e as adaptações para estudantes estão no guia <a href="../blog/o-que-e-a-tecnica-pomodoro.html">O que é a Técnica Pomodoro?</a></p>

<h2 id="recursos">O que este timer tem</h2>
<ul>
  <li><strong>Tempos clássicos e personalizados:</strong> 25/5/15 por padrão; foco de 1 a 180 minutos e pausas de 1 a 90.</li>
  <li><strong>Tempo restante na aba:</strong> enquanto você trabalha em outra aba, o título mostra algo como "18:42 · Foco".</li>
  <li><strong>Aviso sonoro e notificações:</strong> um toque curto avisa quando o tempo acaba; permita as notificações para receber também um alerta no computador.</li>
  <li><strong>Som de fundo:</strong> ruído marrom ou rosa gerado pelo próprio navegador, então você não precisa abrir outro vídeo ou app. A nossa <a href="../blog/melhores-sons-para-estudar-e-focar.html">comparação de sons para estudar</a> explica qual som combina com qual tarefa.</li>
  <li><strong>Privacidade:</strong> sem conta e sem cookies. Suas configurações e a contagem de sessões de hoje ficam só no seu navegador.</li>
  <li><strong>Tempo correto:</strong> o timer calcula o horário de término em vez de contar segundos, então o tempo não se desvia quando a aba fica em segundo plano.</li>
</ul>

<h2 id="tempos">Quais tempos devo usar?</h2>
<p>25/5 é um ponto de partida, não uma regra. Conforme o tipo de trabalho, estes arranjos são comuns:</p>
<div class="table-wrap"><table>
  <thead><tr><th>Arranjo</th><th>Foco / pausa</th><th>Bom para</th></tr></thead>
  <tbody>
    <tr><td>Pomodoro clássico</td><td>25 min / 5 min, 15-30 min a cada 4 sessões</td><td>Começar, resolver questões, revisar</td></tr>
    <tr><td>Ciclo curto</td><td>15 min / 3 min</td><td>Quem tem dificuldade para começar ou se distrai rápido</td></tr>
    <tr><td>Bloco longo</td><td>50 min / 10 min</td><td>Trabalho profundo, como programar, escrever ou aprender conteúdo novo</td></tr>
    <tr><td>52/17</td><td>52 min / 17 min</td><td>Dias longos em que você quer pausas maiores</td></tr>
  </tbody>
</table></div>
<p>As vantagens e desvantagens de cada um estão em <a href="../blog/pomodoro-flowtime-ou-52-17-qual-tecnica-escolher.html">Pomodoro, 52/17 ou Flowtime?</a>, e as metas diárias em <a href="../blog/quantos-pomodoros-por-dia.html">Quantos pomodoros por dia?</a></p>

<h2 id="app">Timer na web ou app Pomodoro?</h2>
<p>Se você está no computador, esta página basta. Se estuda pelo celular ou quer criar o hábito, um app faz mais:</p>
<div class="table-wrap"><table>
  <thead><tr><th></th><th>Este timer web</th><th>App Pomi</th></tr></thead>
  <tbody>
    <tr><td>Preço</td><td>Grátis</td><td>Grátis (Pomi Pro opcional)</td></tr>
    <tr><td>Anúncios</td><td>Nenhum</td><td>Nenhum</td></tr>
    <tr><td>Quando a aba/app fecha</td><td>O timer para</td><td>O timer continua</td></tr>
    <tr><td>Histórico de sessões</td><td>Só a contagem de hoje</td><td>Estatísticas semanais, tarefas</td></tr>
    <tr><td>Recompensa</td><td>—</td><td>Cada sessão planta uma planta no seu jardim de pixels</td></tr>
    <tr><td>Estudar junto</td><td>—</td><td>Salas ao vivo com amigos, cada um no seu timer</td></tr>
    <tr><td>Competição</td><td>—</td><td>Mapa de conquista em que os estados disputam regiões, liga semanal</td></tr>
  </tbody>
</table></div>
<p class="note mint">Quer estudar ao mesmo tempo que os seus amigos? Veja <a href="../estudar-junto/">Estudar junto online</a>: nas salas do Pomi, todo mundo trabalha na mesma sala, cada um no seu timer.</p>""",
  faq=[
    ("Este timer Pomodoro online é gratuito?", "É. O timer é totalmente gratuito e não exige cadastro, anúncios nem download. Suas configurações ficam guardadas só no seu navegador."),
    ("O timer para se eu fechar a aba?", "Para, sim. Enquanto a aba continuar aberta, o tempo segue correto mesmo que você trabalhe em outra aba. Se quiser um timer que continue rodando com o app fechado, instale o Pomi no celular."),
    ("Por que o Pomodoro tem 25 minutos?", "Francesco Cirillo escolheu 25 minutos como um intervalo longo o bastante para render e merecer uma pausa, mas curto o bastante para manter a atenção total. Não é um limite científico; se 15 ou 50 minutos funcionam melhor para você, mude em Configurações."),
    ("Depois de quantos Pomodoros se faz a pausa longa?", "No método clássico, faz-se uma pausa longa de 15 a 30 minutos depois de quatro Pomodoros. Este timer usa 4 por padrão, e você pode mudar em Configurações."),
    ("Existe um app Pomodoro para o meu celular?", "O Pomi é um app Pomodoro gratuito para iPhone e Android. Cada sessão concluída planta uma planta no seu jardim de pixels, você pode estudar com amigos em salas ao vivo e disputar pelo seu estado no mapa de conquista. Não tem anúncios."),
  ],
  cta_h="Guarde as suas sessões no celular",
  cta_p="No Pomi, cada 25 minutos planta uma planta no seu jardim, e o timer continua rodando com o app fechado. Grátis e sem anúncios, no iPhone, iPad e Android.",
  related=["o-que-e-a-tecnica-pomodoro", "quantos-pomodoros-por-dia", "melhores-aplicativos-pomodoro-2026"],
))

# ═══════════════════════════════════════════════════════════════════════
# 6) Estudar junto online (pt-BR)
# ═══════════════════════════════════════════════════════════════════════
PAGES.append(dict(
  slug="estudar-junto", lang="pt", pair="online-kutuphane", nav="", salon=True,
  modified="2026-12-16", modified_human="16 de dezembro de 2026",
  title="Estudar Junto Online: Biblioteca Virtual com Amigos | Pomi",
  desc="Estudar junto online em uma biblioteca virtual: nas salas do Pomi, você e os seus amigos trabalham na mesma sala, cada um no seu timer Pomodoro. Sem câmera e sem microfone. Grátis.",
  short="Estudar junto",
  kicker="Biblioteca virtual · Estudar com amigos",
  h1="Estudar <span class=\"accent\">junto</span> online",
  lead="Na biblioteca, o que prende você à mesa não é o silêncio, são as pessoas trabalhando ao redor. O Pomi leva essa sensação para o seu celular: entre na mesma sala que os seus amigos e deixe cada um trabalhar no seu timer.",
  keywords="estudar junto online, sala de estudo online, biblioteca virtual, estudar com amigos online, estudar em grupo online, study with me, estude comigo, body doubling, app para estudar com amigos, pomi, pomifocus",
  howto=dict(name="Como montar uma biblioteca virtual com amigos no Pomi", steps=[
    ("Crie uma sala", "No Pomi, crie uma nova sala; o app gera um código de convite de 6 caracteres."),
    ("Compartilhe o código", "Envie o código para os seus amigos, a sua turma ou o grupo de estudos; quem digitar o código entra na mesma sala."),
    ("Cada um inicia a sua própria sessão", "Não existe timer compartilhado: cada pessoa inicia o seu Pomodoro e faz as pausas no seu ritmo."),
    ("Veja os outros, trabalhe em silêncio", "Você vê quem está na sala; não precisa de câmera nem de microfone, e o chat da sala fica para as pausas. As sessões concluídas plantam plantas no jardim de cada um."),
  ]),
  tldr="""<p>Uma <strong>biblioteca virtual</strong> é um espaço online em que as pessoas estudam ao mesmo tempo, cientes umas das outras, mas sem conversar. No <a href="../pt/">Pomi</a>, você abre uma sala com um código de convite de 6 caracteres e <strong>estuda junto com os amigos</strong>: todo mundo está na mesma sala, mas cada um no <strong>seu próprio timer Pomodoro</strong>, sem câmera nem microfone, e o app é gratuito. Para começar agora, o timer online acima roda no seu navegador.</p>""",
  body="""<h2 id="what">O que é uma biblioteca virtual e por que funciona?</h2>
<p>Uma biblioteca virtual (ou sala de estudo online) recria a sensação de biblioteca quando você estuda sozinho em casa: outras pessoas trabalhando ao mesmo tempo, silêncio e blocos de estudo fixos. As transmissões "study with me" ("estude comigo") do YouTube, os servidores de estudo no Discord e as salas de Zoom com câmera ligada são versões da mesma ideia. Quem se prepara para o Enem, para vestibulares ou para concursos costuma conhecer bem esse clima.</p>
<p>Dois efeitos conhecidos explicam por que funciona. O primeiro é a <strong>facilitação social</strong>: os psicólogos observam há muito tempo que trabalhamos com mais disposição em tarefas simples e familiares quando há outras pessoas por perto. O segundo é o <strong>body doubling</strong>: alguém trabalhando em silêncio ao seu lado baixa a barreira para começar, algo que quem tem dificuldade com procrastinação e atenção costuma relatar. Reunimos os detalhes e as pesquisas no guia <a href="../blog/estudar-junto-online-study-with-me.html">Estudar junto (study with me): por que funciona</a>.</p>

<h2 id="pomi">Como estudar junto no Pomi</h2>
<ol>
  <li><strong>Crie uma sala.</strong> Abra uma nova sala no Pomi; o app gera um código de convite de 6 caracteres.</li>
  <li><strong>Compartilhe o código.</strong> Envie para os amigos, o grupo da turma ou a sua equipe; quem digitar o código entra na sala.</li>
  <li><strong>Cada um inicia a sua sessão.</strong> Não existe timer compartilhado. Quando uma pessoa faz uma pausa, a sessão de ninguém mais é interrompida.</li>
  <li><strong>Veja os outros, trabalhe em silêncio.</strong> Você vê quem está trabalhando na sala; não precisa de câmera nem de microfone. Nas pausas, dá para trocar mensagens no chat da sala.</li>
  <li><strong>Deixe o seu esforço visível.</strong> Cada sessão concluída planta uma planta no seu jardim de pixels e soma pontos para o seu estado no mapa de conquista.</li>
</ol>
<p class="note">As salas do Pomi são abertas com um código de convite; não há pareamento automático com desconhecidos. Se você ainda não tem um grupo de estudos, comece mandando o código para colegas de turma ou de cursinho. Mesmo estudando sozinho, as suas sessões somam pontos para o seu estado no mapa de conquista, então você continua fazendo parte de um time.</p>

<h2 id="salao">Estudando sem companhia? O Salão Pomi</h2>
<p>Se você não tem quem convidar, entre no <strong>salão de estudos</strong>. O Salão de Estudos do app mostra nas mesas os Pomis de quem está trabalhando agora (até 100); você vê quem está em foco e quem está em pausa, e cada um continua no próprio timer. É gratuito.</p>
<p>Você pode ver o mesmo salão ao vivo <a href="#salon">no topo desta página</a>: as pessoas são reais; sem login, aparecem nomes aleatórios no lugar dos apelidos. Entre e inicie o timer do salão: sua sessão aparece para todos, conta no ranking quando termina e você pode participar do chat do café; sem login, só você vê o seu Pomi. Moedas e jardim crescem com as sessões iniciadas no app.</p>

<h2 id="compare">Formas de estudar junto online, comparadas</h2>
<div class="table-wrap"><table>
  <thead><tr><th>Opção</th><th>Com quem</th><th>Câmera</th><th>Timer</th><th>Risco de distração</th></tr></thead>
  <tbody>
    <tr><td>"Study with me" no YouTube</td><td>Mão única, com o streamer</td><td>Não precisa</td><td>O timer da transmissão</td><td>Recomendações e comentários</td></tr>
    <tr><td>Servidor de estudo no Discord</td><td>Comunidade grande, em geral desconhecidos</td><td>Opcional</td><td>Bot ou app separado</td><td>Canais de chat sempre abertos</td></tr>
    <tr><td>Biblioteca no Zoom / Meet</td><td>Grupo convidado</td><td>Em geral ligada</td><td>App separado</td><td>Cansaço da câmera</td></tr>
    <tr><td>Salas do Pomi</td><td>Amigos para quem você passa o código</td><td>Não precisa</td><td>Cada um no seu timer, dentro do app</td><td>Baixo: só quem você convida, chat da sala visível só para os membros</td></tr>
  </tbody>
</table></div>
<p>Nenhuma é a única resposta certa: o Discord serve se você quer estudar com desconhecidos em uma comunidade grande, o YouTube se basta ter alguém ao fundo e as salas do Pomi se você quer uma hora de estudo regular e silenciosa com gente que você conhece.</p>

<h2 id="rules">6 regras para sessões de estudo online produtivas</h2>
<ul>
  <li><strong>Combine o horário com antecedência.</strong> Diga "estamos na sala às 20h" em vez de "a gente vê hoje à noite". Um horário fixo prende tanto quanto ir até a biblioteca.</li>
  <li><strong>Uma tarefa por sessão.</strong> Escreva o que vai fazer antes de começar; que a sua tarefa, e não a sala, conduza a sessão.</li>
  <li><strong>Use o celular só para o timer.</strong> Desligue as notificações; listamos jeitos de fazer isso em <a href="../blog/como-parar-de-olhar-o-celular-enquanto-estuda.html">Como parar de olhar o celular enquanto estuda</a>.</li>
  <li><strong>Faça as pausas de forma independente.</strong> Sem timer compartilhado, você descansa quando precisa e os outros continuam lá quando você volta.</li>
  <li><strong>Deixe a conversa para as pausas.</strong> O valor de uma biblioteca virtual está em ela ser silenciosa; use o chat da sala nas pausas e silencie durante a sessão.</li>
  <li><strong>Combine com bons métodos de estudo.</strong> O timer decide quando você trabalha; as <a href="../blog/tecnicas-de-estudo-comprovadas-pela-ciencia.html">técnicas de estudo comprovadas pela ciência</a> decidem como.</li>
</ul>

<h2 id="desktop">Dá para estudar junto pelo computador?</h2>
<p>As salas do Pomi funcionam no app para iPhone e Android. No computador, você pode usar o <a href="../timer-pomodoro/">timer Pomodoro online</a> deste site, mas o timer web não entra em uma sala. Se você entrar na sua conta, a sessão aparece no salão e conta no ranking; o jardim e as moedas ficam no app. Para aparecer na sala com os seus amigos, abra o Pomi no celular e continue trabalhando no computador.</p>""",
  faq=[
    ("As pessoas no Salão Pomi desta página são reais?", "Sim. O salão mostra quem está em foco ou em pausa no app Pomi agora, além de quem estudou hoje, até 100 pessoas. Visitantes sem login veem nomes aleatórios no lugar dos apelidos reais."),
    ("O que é uma biblioteca virtual?", "Uma biblioteca virtual é um espaço online em que as pessoas estudam ao mesmo tempo, cientes umas das outras, mas sem conversar. Transmissões study with me no YouTube, servidores do Discord, chamadas de vídeo e salas em apps como o Pomi são usados para isso."),
    ("Como estudar junto com um amigo à distância sem chamada de vídeo?", "Crie uma sala no Pomi e envie o código de 6 caracteres para o seu amigo. Vocês aparecem na mesma sala e cada um usa o seu próprio timer Pomodoro, sem câmera nem microfone; nas pausas, dá para conversar pelo chat."),
    ("Estudar junto no Pomi é gratuito?", "É. O Pomi é gratuito para baixar, e criar uma sala para estudar com amigos não exige pagamento. Não há anúncios; existe uma assinatura opcional do Pomi Pro."),
    ("Preciso ligar a câmera ou o microfone?", "Não. As salas do Pomi não precisam de câmera nem de microfone; você vê quem está trabalhando na sala e cada um trabalha em silêncio no seu timer. Nas pausas, dá para trocar mensagens no chat da sala."),
    ("Existe timer compartilhado nas salas do Pomi?", "Não. Todo mundo está na mesma sala, mas cada um no seu próprio timer Pomodoro. Quando alguém faz uma pausa ou termina uma sessão, os outros continuam."),
    ("Dá para estudar com desconhecidos?", "As salas do Pomi são abertas com um código de convite de 6 caracteres; não há pareamento automático com desconhecidos. Quem receber o código que você compartilhar pode entrar na sala."),
    ("Posso entrar em uma sala do Pomi pelo computador?", "As salas do Pomi funcionam no app para iPhone e Android. No computador, você pode usar o timer Pomodoro online em pomifocus.com, mas ele não se conecta a uma sala."),
  ],
  cta_h="Abra a sua primeira sala com amigos",
  cta_p="Baixe o Pomi, crie uma sala e mande o código de 6 caracteres para os seus amigos. Grátis e sem anúncios, no iPhone, iPad e Android.",
  related=["estudar-junto-online-study-with-me", "tecnicas-de-estudo-comprovadas-pela-ciencia", "como-parar-de-olhar-o-celular-enquanto-estuda"],
))
