# -*- coding: utf-8 -*-
"""Türkçe yazılar: öğrenciler, sınav, telefon, çalışma teknikleri, Forest alternatifleri."""

IOS = "https://apps.apple.com/tr/app/id6784132034"
ANDROID = "https://play.google.com/store/apps/details?id=com.yakupselimucar.pomi"
SITE = "https://pomifocus.com/"
D = "2026-09-13"
DH = "13 Eylül 2026"
RFC = "Sun, 13 Sep 2026 10:30:00 +0300"

POSTS = []

# ─────────────────────────────────────────────────────────────────
# Sınava hazırlanırken Pomodoro
# ─────────────────────────────────────────────────────────────────
POSTS.append(dict(
  slug="sinava-hazirlanirken-pomodoro", lang="tr",
  section="Öğrenciler", date=D, date_human=DH, rfc822=RFC, read=8, words=1450,
  related=["verimli-ders-calisma-teknikleri", "gunde-kac-pomodoro-yapmali", "study-with-me-birlikte-ders-calisma"],
  title="Sınava Hazırlanırken Pomodoro: YKS, LGS, KPSS ve Finaller İçin Çalışma Planı",
  short="Sınava hazırlanırken Pomodoro",
  h1="Sınava hazırlanırken <span class=\"accent\">Pomodoro</span>",
  lead="Uzun bir sınav maratonunda 25/5 döngüsünü nasıl kullanmalı, ne zaman kullanmamalı? Konu çalışma, soru çözme, tekrar ve deneme için ayrı düzenler; haftalık örnek plan.",
  desc="YKS, LGS, KPSS, ALES ve üniversite finalleri için Pomodoro tabanlı çalışma planı. Konu, soru, tekrar ve deneme için farklı döngüler, haftalık örnek program, son hafta stratejisi ve sık hatalar.",
  keywords="sınava hazırlanırken pomodoro, yks çalışma programı, kpss pomodoro, lgs çalışma planı, final haftası çalışma, sınav çalışma tekniği, günlük ders programı",
  tldr="""<p><strong>Kısa cevap:</strong> Pomodoro'yu <strong>konu çalışma ve tekrar</strong>da 25/5, <strong>soru çözme</strong>de 40/8 gibi biraz uzun bloklarla kullan; <strong>deneme sınavında kullanma</strong>, gerçek süreyle çöz. Günde 8-12 pomodoroyu üç bloğa dağıt, her bloğun sonuna 10 dakikalık tekrar koy ve haftada bir günü tamamen boş bırak. Sınav yaklaştıkça yeni konu azalır, tekrar ve soru artar.</p>""",
  body="""
<h2 id="neden">Sınav hazırlığında Pomodoro neden işe yarıyor?</h2>
<p>Sınav hazırlığı, günlük değil aylık bir iş. Aylık işlerde en büyük düşman yorgunluk değil, <strong>tükenmişlik ve sürdürememe</strong>. Pomodoro'nun burada iki katkısı var: mola zorunluluğu tükenmeyi geciktirir; sayılabilir seanslar, "bugün yeterince çalıştım mı?" sorusuna somut cevap verir ve o cevap kaygıyı düşürür.</p>
<p>Ama sınav hazırlığı tek tip iş değil. Konu öğrenmek, soru çözmek, tekrar etmek ve deneme çözmek farklı zihinsel işler ve aynı döngüye sığmazlar.</p>

<h2 id="turler">İş türüne göre döngü</h2>
<div class="table-wrap">
<table>
  <thead><tr><th>İş</th><th>Döngü</th><th>Neden</th></tr></thead>
  <tbody>
    <tr><td>Yeni konu öğrenme</td><td>25 / 5</td><td>Yeni bilgi yorucudur; kısa bloklar dikkati taze tutar</td></tr>
    <tr><td>Soru çözme</td><td>40 / 8 veya 50 / 10</td><td>Ritme girmek 10 dakika alır; 25 dakikada ritim bölünür</td></tr>
    <tr><td>Tekrar (aktif hatırlama)</td><td>25 / 5</td><td>Yoğun ve kısa; tek konuya bir seans yeter</td></tr>
    <tr><td>Deneme sınavı</td><td>Pomodoro yok</td><td>Gerçek sınav süresi ve koşulları esas; mola olmadan dayanmayı da çalışmalısın</td></tr>
    <tr><td>Deneme analizi</td><td>25 / 5</td><td>Yanlışları konu konu işlemek dikkat ister; parçalara böl</td></tr>
  </tbody>
</table>
</div>
<p class="note sky">Bir kural: <strong>her pomodoronun sonunda 2 dakika, her bloğun sonunda 10 dakika</strong> kitabı kapatıp az önce çalıştığını hatırlamaya çalış. Bu küçük tekrar, aynı süreyi okumaya harcamaktan çok daha fazla kalıcılık sağlar; nedenini <a href="verimli-ders-calisma-teknikleri.html">çalışma teknikleri yazısında</a> anlattık.</p>

<h2 id="gun">Günlük iskelet: üç blok</h2>
<p>Tam gün çalışan bir aday için gün üç bloktan oluşur. Okula ya da işe gidiyorsan bir ya da iki bloğu al, kalanı hafta sonuna taşı.</p>
<ol>
  <li><strong>Sabah bloğu (4 pomodoro):</strong> En zor ders, en yeni konu. Zihin en tazeyken en pahalı işi yap.</li>
  <li><strong>Öğleden sonra bloğu (3-4 pomodoro, uzun döngü):</strong> Soru çözme. Öğle sonrası düşüşünde yeni konu öğrenmeye çalışmak verimsiz, soru çözmek ritim tutturur.</li>
  <li><strong>Akşam bloğu (2-3 pomodoro):</strong> Günün tekrarı ve zayıf dersin küçük bir dilimi. Uyumadan önceki tekrar, ertesi güne en çok taşınan bilgidir.</li>
</ol>
<p>Toplam 9-11 pomodoro. Bunun üstü ilk haftalarda heyecanla mümkün görünür ama altıncı haftada bedelini ödersin. Sayının nereden geldiğini <a href="gunde-kac-pomodoro-yapmali.html">günde kaç pomodoro yazısında</a> açıkladık.</p>

<h2 id="hafta">Haftalık örnek plan</h2>
<div class="table-wrap">
<table>
  <thead><tr><th>Gün</th><th>Sabah</th><th>Öğleden sonra</th><th>Akşam</th></tr></thead>
  <tbody>
    <tr><td>Pazartesi</td><td>Konu A (4)</td><td>Soru A (3 uzun)</td><td>Tekrar (2)</td></tr>
    <tr><td>Salı</td><td>Konu B (4)</td><td>Soru B (3 uzun)</td><td>Tekrar + zayıf ders (3)</td></tr>
    <tr><td>Çarşamba</td><td>Konu A devam (4)</td><td>Karışık soru (3 uzun)</td><td>Tekrar (2)</td></tr>
    <tr><td>Perşembe</td><td>Konu C (4)</td><td>Soru C (3 uzun)</td><td>Tekrar + zayıf ders (3)</td></tr>
    <tr><td>Cuma</td><td>Haftanın tekrarı (4)</td><td>Karışık soru (3 uzun)</td><td>Boş</td></tr>
    <tr><td>Cumartesi</td><td>Deneme (gerçek süre)</td><td>Deneme analizi (3)</td><td>Boş</td></tr>
    <tr><td>Pazar</td><td colspan="3">Tamamen boş. Bu bir lüks değil, planın parçası.</td></tr>
  </tbody>
</table>
</div>
<p>Cuma sabahki tekrar bloğu haftanın en değerli 100 dakikası: Pazartesi öğrendiğini Cuma hatırlamaya çalışmak, aralıklı tekrarın en ucuz hâli. Pazar boşluğu ise sürdürülebilirliğin sigortası; boş gün olmayan programlar üçüncü haftada çöker.</p>

<h2 id="denemeler">Deneme sınavı ve Pomodoro</h2>
<p>Deneme, öğrenme aracı değil ölçüm aracıdır ve ölçüm, gerçek koşullarda yapılır: aynı süre, aynı saat, mola yok, telefon yok. 135 dakikalık bir oturumda dikkati sürdürmek de bir beceri ve Pomodoro ile çalışan bir adayın bunu ayrıca çalışması gerekir. Sınavdan önceki son ayda haftada iki deneme gerçek süreyle çözülmeli; denemenin analizi ise ertesi gün, Pomodoro ile ve konu konu yapılmalı.</p>

<h2 id="son-hafta">Son hafta ne değişir?</h2>
<ul>
  <li><strong>Yeni konu yok.</strong> Son hafta öğrenilen bilgi sınavda en kırılgan bilgidir. Zamanı tekrara ver.</li>
  <li><strong>Seans sayısını düşür, uykuyu artır.</strong> 10 pomodoro yerine 6-7; gecede 8 saat. Uykusuz geçen son gece, bir haftalık çalışmayı götürür.</li>
  <li><strong>Sınav saatine göre çalış.</strong> Sınav sabah 10'daysa bir hafta boyunca sabah 10'da zor iş yap; beden saatini sınava ayarla.</li>
  <li><strong>Son gün: 2-3 hafif pomodoro.</strong> Formül kartları, özet notlar. Öğleden sonra kapat.</li>
</ul>

<h2 id="hatalar">Sınav adaylarının 5 Pomodoro hatası</h2>
<ol>
  <li><strong>Sayacı hedef sanmak.</strong> 12 pomodoro oturmak, 12 pomodoro öğrenmek değildir. Her seansın başında "bu seans bitince neyi bileceğim?" sorusunu yaz.</li>
  <li><strong>Molada soru çözümü videosu izlemek.</strong> Bu mola değil, seanstır. Mola ekransız.</li>
  <li><strong>Zayıf dersi akşama atmak ve sürekli ertelemek.</strong> Zayıf dersi haftada iki sabah bloğuna yerleştir; akşam yalnızca küçük dilim.</li>
  <li><strong>Tek başına çalışmak.</strong> Aynı sınava hazırlanan iki-üç arkadaşla sabit saatte bir odada buluşmak, randevu etkisi yaratır ve kaçırılan sabahları azaltır. Pomi'de odada herkes kendi sayacıyla çalışır; konu farklı olsa da sorun olmaz.</li>
  <li><strong>Boş günü feda etmek.</strong> "Bu hafta çok geride kaldım" diyerek Pazar çalışmak, ertesi haftanın Salı gününü götürür.</li>
</ol>

<h2 id="pomi">Pomi'yi sınav hazırlığında kullanmak</h2>
<p>Her seansı bir göreve bağlayabildiğin için hafta sonunda hangi derse kaç seans gittiğini görürsün; zayıf dersin gerçekten ihmal edilip edilmediği tahmin değil, sayı olur. Bahçe, aylık maratonun görünür kaydına dönüşür ve haftalık lig, aynı sınava hazırlanan arkadaşlarla tatlı bir rekabet katmanı ekler. Sayaç uygulama kapalıyken ve internet olmadan da çalışır; ders çalışırken telefonu başka odaya bırakmak en iyisi, nasıl yapacağını <a href="ders-calisirken-telefonu-birakmak.html">ayrıca yazdık</a>.</p>
""",
  faq=[
    ("YKS'ye hazırlanırken Pomodoro kullanılır mı?", "Evet, konu çalışma ve tekrar için 25/5, soru çözme için 40/8 veya 50/10 uygundur. Deneme sınavlarında ise kullanılmamalı; deneme gerçek sınav süresiyle ve molasız çözülmelidir."),
    ("Sınava hazırlanırken günde kaç pomodoro yapmalıyım?", "Tam gün çalışan bir aday için 9-12 pomodoro, üç bloğa dağıtılmış hâlde gerçekçi bir hedeftir. Okula veya işe giden biri için 4-6 pomodoro, hafta sonu 8-10 uygundur."),
    ("Soru çözerken 25 dakika kısa geliyor, ne yapmalıyım?", "Soru çözme için 40/8 veya 50/10 döngüsü kullan. Ritme girmek yaklaşık 10 dakika aldığından 25 dakikalık bloklar soru çözümünde verimi düşürür. Pomi'de süreleri ayarlardan değiştirebilirsin."),
    ("Deneme sınavını Pomodoro ile çözebilir miyim?", "Hayır. Deneme, gerçek sınav koşullarını ölçmek içindir: aynı süre, mola yok, telefon yok. Uzun süre dikkat sürdürmeyi de çalışman gerekir. Denemenin analizini ertesi gün Pomodoro ile yapabilirsin."),
    ("Sınavdan önceki son hafta nasıl çalışmalıyım?", "Yeni konu öğrenme, tekrar ve özet kartlarına odaklan. Seans sayısını 6-7'ye düşür, uykuyu 8 saate çıkar ve zor işi sınav saatinde yaparak beden saatini sınava ayarla. Son gün öğleden sonra çalışmayı bırak."),
  ],
  sources=[
    "Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J. &amp; Willingham, D. T. (2013). Improving students' learning with effective learning techniques. <em>Psychological Science in the Public Interest</em>, 14(1).",
    "Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T. &amp; Rohrer, D. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. <em>Psychological Bulletin</em>, 132(3).",
    "Cirillo, F. (2018). <em>The Pomodoro Technique</em>. Currency.",
  ],
))

# ─────────────────────────────────────────────────────────────────
# Ders çalışırken telefonu bırakmak
# ─────────────────────────────────────────────────────────────────
POSTS.append(dict(
  slug="ders-calisirken-telefonu-birakmak", lang="tr", pair="how-to-stop-checking-your-phone-while-studying",
  section="Öğrenciler", date=D, date_human=DH, rfc822=RFC, read=6, words=1150,
  related=["erteleme-aliskanligini-yenmek", "pomodoro-molasinda-ne-yapmali", "forest-alternatifi-ucretsiz-uygulamalar"],
  title="Ders Çalışırken Telefonu Bırakmanın 9 Yolu (Uygulama Silmeden)",
  short="Ders çalışırken telefonu bırakmak",
  h1="Ders çalışırken <span class=\"accent\">telefonu bırakmanın</span> 9 yolu",
  lead="Telefon masada duruyorsa, kapalı bile olsa dikkatinin bir kısmı onda. Araştırmanın söylediği bu. İrade gerektirmeyen, ortamı değiştiren dokuz yöntem.",
  desc="Ders çalışırken telefona bakmayı nasıl bırakırım? Telefonun mevcudiyet etkisi araştırması, başka odaya koyma, gri ton, odak modu, bildirim ayarları, mola kuralı ve Pomodoro ile 9 pratik yöntem.",
  keywords="ders çalışırken telefon, telefon bağımlılığı ders, telefona bakmadan ders çalışma, dikkat dağınıklığı telefon, odak modu, telefonu bırakmak, sosyal medya ders çalışma",
  tldr="""<p><strong>Kısa cevap:</strong> İradeye güvenme, mesafeye güven. Telefonu <strong>başka odaya</strong> koy; olmuyorsa çantaya, ters çevirip. <strong>Bildirimleri seans boyunca kapat</strong>, ekranı gri tona al, sosyal medyayı ana ekrandan kaldır. Telefona bakmayı yasaklamak yerine <strong>molaya taşı</strong> ve süresini sayaçla sınırla. Bunları bir kez ayarlarsan her gün karar vermek zorunda kalmazsın.</p>""",
  body="""
<h2 id="sorun">Sorun bakmak değil, orada olması</h2>
<p>Texas Üniversitesi'nden Adrian Ward ve ekibinin 2017'de yaklaşık 800 kişiyle yaptığı deneyde katılımcılar telefonlarını üç yerden birine koydu: masaya, cebe ya da başka odaya. Telefonlar sessizdi, kimse bakmadı. Yine de telefonu <strong>masada olanların çalışma belleği ve akıcı zekâ testlerindeki puanı</strong> başka odada olanlardan belirgin biçimde düşüktü. Araştırmacılar buna "beyin göçü" adını verdi: telefonu görmezden gelmek, dikkatin bir kısmını sürekli harcar.</p>
<p>Bu yüzden "bakmayacağım" kararı yetmez. Telefon görüş alanındaysa maliyet zaten ödeniyor. Çözüm, iradeyi değil <strong>mesafeyi</strong> kullanmak.</p>

<h2 id="yontemler">9 yöntem, kolaydan zora</h2>

<h3>1. Başka odaya koy</h3>
<p>Tek başına en etkili yöntem. Kalkıp gitmek zorunda olmak, bakma dürtüsünün çoğunu öldürür. Odada başka biri varsa ona ver; teslim etmek, kilitlemekten daha bağlayıcı.</p>

<h3>2. Görüş alanından çıkar</h3>
<p>Başka oda mümkün değilse: çantaya, çekmeceye, en azından ters çevirip arkana. Ward'ın deneyinde cepteki telefon bile masadakinden iyiydi.</p>

<h3>3. Seans boyunca bildirim yok</h3>
<p>iPhone'da Odaklanma modu, Android'de Rahatsız Etmeyin. Bir kez kur, 25 dakikalık seansta otomatik açılsın. Acil arama için bir-iki kişiyi istisna yapabilirsin; mesajlaşma uygulamalarını yapma.</p>

<h3>4. Ekranı gri tona al</h3>
<p>Renk, uygulamaların en güçlü çekim aracı. Erişilebilirlik ayarlarından gri tonu açmak telefonu sıkıcı bir cihaza çevirir. Ders saatlerinde otomatik açılacak şekilde ayarla.</p>

<h3>5. Sosyal medyayı ana ekrandan kaldır</h3>
<p>Silmene gerek yok. İkinci-üçüncü sayfaya, bir klasörün içine taşı. Aramak zorunda kalmak, "bir bakayım" refleksini kırar; çoğu açılış refleks, karar değil.</p>

<h3>6. Bakmayı yasaklama, molaya taşı</h3>
<p>Yasak, isteği büyütür. Kural şu olsun: <strong>seansta yok, molada var, sayaçla.</strong> 5 dakikalık molanın 3 dakikası telefona gidebilir; sayaç çalınca bırakılır. Bu, 25 dakikayı daha katlanılır kılar. Molada ne yapılacağını <a href="pomodoro-molasinda-ne-yapmali.html">ayrıca yazdık</a>.</p>

<h3>7. Sayacı telefonda değil, görünür yerde tut</h3>
<p>Sayaç telefondaysa telefonu masaya koymak için mükemmel bahanen olur. Ya mutfak zamanlayıcısı kullan, ya sayaç uygulaması çalışırken telefonu ters çevirip uzağa koy. Pomi'nin sayacı ekran kapalıyken ve uygulama arka plandayken saymaya devam eder; başlat, ters çevir, uzaklaştır.</p>

<h3>8. Kesinti defteri</h3>
<p>Seansta "şunu aratayım", "ona yazayım" dürtüsü geldiğinde kâğıda yaz. Yazınca dürtü çoğu zaman söner; sönmezse molada yaparsın. Cirillo'nun orijinal yöntemindeki en az bilinen, en işe yarayan kural.</p>

<h3>9. Nedenini yaz, telefonun arkasına yapıştır</h3>
<p>Basit görünür ama işe yarıyor: "Haziran'da tıp." Telefonu elime alınca gördüğüm tek cümle. Ara sıra yeterli.</p>

<h2 id="uygulama">Engelleyici uygulamalar ne kadar işe yarar?</h2>
<p>Forest, Flora, Opal ve benzeri uygulamalar telefonu bırakmayı oyuna çevirir: uygulamadan çıkarsan ağaç kurur ya da uygulamalar kilitlenir. İki durumda iyi çalışır: telefon başka odaya <strong>konulamıyorsa</strong> (yurt, otobüs, tek oda) ve <strong>oyunlaştırma seni motive ediyorsa</strong>. Çoğu kullanıcı için başka odaya koymak hem ücretsiz hem daha etkili. Seçenekleri <a href="forest-alternatifi-ucretsiz-uygulamalar.html">Forest alternatifleri yazısında</a> karşılaştırdık.</p>

<h2 id="pomi">Pomi'nin yaklaşımı</h2>
<p>Pomi telefonu kilitlemez; sayacı başlatıp telefonu uzaklaştırman için tasarlandı. Seans bitince bahçene eklenen bitki ve şehrine yazılan puan, "telefona bakmadan 25 dakika" işinin görünür karşılığı. Arkadaşlarınla aynı odadaysan, herkesin kendi sayacı çalışırken telefona uzanmak biraz daha zor; sosyal baskı burada senin lehine.</p>

<h2 id="ozet">İki dakikada kurulum</h2>
<ol>
  <li>Odak modu oluştur, ders saatlerinde otomatik açılsın.</li>
  <li>Gri ton kısayolunu ayarla.</li>
  <li>Sosyal medyayı bir klasöre taşı.</li>
  <li>Kâğıt ve kalemi masaya koy (kesinti defteri).</li>
  <li>Bir sonraki seansta telefonu başka odaya bırak. İlk gün tuhaf, üçüncü gün normal.</li>
</ol>
""",
  faq=[
    ("Telefon masada dururken ders çalışmak neden zor?", "Araştırmalar telefonun sessiz ve kapalı bile olsa görüş alanında durmasının çalışma belleği performansını düşürdüğünü gösteriyor. Görmezden gelmek dikkatin bir kısmını sürekli harcar. Bu yüzden en etkili çözüm telefonu başka odaya koymaktır."),
    ("Ders çalışırken telefonu tamamen kapatmalı mıyım?", "Kapatmak yerine başka odaya koymak genellikle yeterli ve daha sürdürülebilir. Acil aramalar için odak modunda bir-iki kişiyi istisna yapabilirsin; mesajlaşma uygulamaları istisna olmamalı."),
    ("Telefon engelleyici uygulamalar işe yarıyor mu?", "Telefonu başka odaya koyamadığın durumlarda ve oyunlaştırma seni motive ediyorsa evet. Çoğu kişi için fiziksel mesafe hem ücretsiz hem daha etkilidir. Forest, Flora ve Opal bu kategorinin bilinen örnekleridir."),
    ("Pomodoro sayacı telefondaysa ne yapmalıyım?", "Sayacı başlatıp telefonu ters çevirerek uzağa koy. Pomi gibi uygulamalar ekran kapalıyken ve arka planda saymaya devam eder. Alternatif olarak mutfak zamanlayıcısı ya da saat kullanabilirsin."),
    ("Molada telefona bakabilir miyim?", "Evet, ama sayaçla. 5 dakikalık molanın en fazla 3 dakikası telefona gidebilir; sayaç çalınca bırakılmalı. Seansta yasak, molada sınırlı izin kuralı yasağı sürdürülebilir kılar."),
  ],
  sources=[
    "Ward, A. F., Duke, K., Gneezy, A. &amp; Bos, M. W. (2017). Brain Drain: The mere presence of one's own smartphone reduces available cognitive capacity. <em>Journal of the Association for Consumer Research</em>, 2(2).",
    "Thornton, B., Faires, A., Robbins, M. &amp; Rollins, E. (2014). The mere presence of a cell phone may be distracting. <em>Social Psychology</em>, 45(6).",
    "Cirillo, F. (2018). <em>The Pomodoro Technique</em>. Currency.",
  ],
))

# ─────────────────────────────────────────────────────────────────
# Verimli ders çalışma teknikleri
# ─────────────────────────────────────────────────────────────────
POSTS.append(dict(
  slug="verimli-ders-calisma-teknikleri", lang="tr", pair="evidence-based-study-techniques",
  section="Öğrenciler", date=D, date_human=DH, rfc822=RFC, read=8, words=1500,
  related=["sinava-hazirlanirken-pomodoro", "pomodoro-teknigi-nedir", "ogrenciler-icin-en-iyi-odaklanma-araclari"],
  title="Verimli Ders Çalışma Teknikleri: Araştırmaların İşe Yaradığını Gösterdiği 7 Yöntem",
  short="Verimli ders çalışma teknikleri",
  h1="Verimli ders çalışma teknikleri: <span class=\"accent\">işe yarayan</span> 7 yöntem",
  lead="Altını çizmek ve tekrar okumak en yaygın iki yöntem ve ikisi de en az işe yarayanlar arasında. Öğrenme bilimi 40 yıldır ne öneriyor, her birini Pomodoro seansına nasıl sığdırırsın.",
  desc="Bilimsel olarak kanıtlanmış ders çalışma teknikleri: aktif hatırlama, aralıklı tekrar, serpiştirme, kendini test etme, Feynman tekniği, Pomodoro ve uyku. Her teknik için araştırma dayanağı ve 25 dakikalık uygulama.",
  keywords="verimli ders çalışma teknikleri, etkili ders çalışma yöntemleri, aktif hatırlama, aralıklı tekrar, feynman tekniği, nasıl ders çalışılır, kalıcı öğrenme, ders çalışma yöntemleri",
  tldr="""<p><strong>Kısa cevap:</strong> Araştırmaların en güçlü desteklediği iki teknik <strong>kendini test etme (aktif hatırlama)</strong> ve <strong>aralıklı tekrar</strong>. Bunlara <strong>serpiştirme</strong> (konuları karıştırarak çalışma) ve <strong>kendi kelimelerinle anlatma</strong> eklenince kalıcılık belirgin artar. Tekrar okuma, altını çizme ve özet çıkarma tek başına zayıf. Pomodoro bu tekniklerin kabı: her 25 dakikanın son 3 dakikasını kitap kapalı hatırlamaya ayır.</p>""",
  body="""
<h2 id="kaynak">Bu listenin dayanağı</h2>
<p>2013'te John Dunlosky ve ekibi, öğrencilerin kullandığı en yaygın on çalışma tekniğini yüzlerce araştırma üzerinden değerlendirdi ve her birine "yüksek, orta, düşük fayda" notu verdi. Sonuç rahatsız edici: en çok kullanılan yöntemler (tekrar okuma, altını çizme) <strong>düşük</strong> aldı; en az kullanılanlar (kendini test etme, aralıklı çalışma) <strong>yüksek</strong>. Aşağıdaki liste o çalışmayı ve sonrasındaki araştırmaları temel alıyor.</p>

<div class="table-wrap">
<table>
  <thead><tr><th>Teknik</th><th>Kanıt gücü</th><th>Ne kadar kullanılıyor</th></tr></thead>
  <tbody>
    <tr><td>Kendini test etme (aktif hatırlama)</td><td>Yüksek</td><td>Az</td></tr>
    <tr><td>Aralıklı tekrar</td><td>Yüksek</td><td>Az</td></tr>
    <tr><td>Serpiştirme</td><td>Orta</td><td>Çok az</td></tr>
    <tr><td>Kendine açıklama / Feynman</td><td>Orta</td><td>Az</td></tr>
    <tr><td>Özet çıkarma</td><td>Düşük-orta</td><td>Yaygın</td></tr>
    <tr><td>Altını çizme</td><td>Düşük</td><td>Çok yaygın</td></tr>
    <tr><td>Tekrar okuma</td><td>Düşük</td><td>En yaygın</td></tr>
  </tbody>
</table>
</div>

<h2 id="1">1. Aktif hatırlama: kitabı kapat, hatırla</h2>
<p><strong>Ne:</strong> Bilgiyi tekrar okumak yerine hafızadan çağırmak. Soru çözmek, kapalı kitapla anlatmak, boş kâğıda yazmak, kendine soru hazırlamak.</p>
<p><strong>Kanıt:</strong> Roediger ve Karpicke'nin 2006 deneyinde bir metni dört kez okuyan öğrenciler, bir kez okuyup üç kez hatırlamaya çalışanlara göre bir hafta sonra belirgin biçimde az hatırladı; üstelik okuyanlar daha iyi öğrendiklerini <em>sanıyordu</em>. Tekrar okumanın yarattığı tanıdıklık hissi, bilme hissiyle karıştırılıyor.</p>
<p><strong>25 dakikada:</strong> 20 dakika çalış, 3 dakika kitabı kapatıp hatırladıklarını yaz, 2 dakika eksikleri kontrol et. Bu tek değişiklik, çalışma verimini en çok artıran şey.</p>

<h2 id="2">2. Aralıklı tekrar: bir kerede değil, aralıklarla</h2>
<p><strong>Ne:</strong> Aynı konuyu tek oturumda 3 saat çalışmak yerine 1'er saat üç ayrı güne yaymak. Sonra 3 gün, 1 hafta, 3 hafta sonra kısa tekrarlar.</p>
<p><strong>Kanıt:</strong> Cepeda ve arkadaşlarının 2006'da 254 çalışmayı tarayan meta-analizi, aralıklı çalışmanın toplu çalışmaya karşı tutarlı üstünlüğünü gösterdi. Optimum aralık sınava kalan süreye bağlı: sınav bir ay sonraysa tekrarlar arasında yaklaşık bir hafta iyi çalışıyor.</p>
<p><strong>Uygulama:</strong> Haftalık plana "Cuma: haftanın tekrarı" bloğu koy. Kartlarla çalışıyorsan Anki gibi aralığı otomatik ayarlayan bir araç kullan.</p>

<h2 id="3">3. Serpiştirme: konuları karıştır</h2>
<p><strong>Ne:</strong> Aynı türden 30 soru üst üste çözmek yerine (blok çalışma) farklı konulardan soruları karıştırmak.</p>
<p><strong>Kanıt:</strong> Rohrer ve Taylor'ın 2007 çalışmasında matematik problemlerini karışık çözen öğrenciler çalışma sırasında daha çok hata yaptı ama bir hafta sonraki testte blok çalışanların yaklaşık iki katı başarı gösterdi. Karıştırmak, "hangi yöntemi kullanacağım?" sorusunu da çalıştırır; sınavda sorulan tam olarak budur.</p>
<p><strong>Uygulama:</strong> Soru çözme bloğunda konu başına 10 soru yerine üç konudan karışık 30 soru. Rahatsız edici hissettirmesi normal; zorluk burada işe yarıyor.</p>

<h2 id="4">4. Feynman tekniği: 12 yaşındakine anlat</h2>
<p><strong>Ne:</strong> Konuyu, hiç bilmeyen birine anlatır gibi kendi kelimelerinle, sade biçimde yaz ya da sesli anlat. Takıldığın yer, bilmediğin yer.</p>
<p><strong>Kanıt:</strong> Dunlosky'nin listesinde "kendine açıklama" orta fayda alıyor; asıl gücü, aktif hatırlama ile boşluk tespitini birleştirmesinde. Anlatamadığın şeyi öğrenmemişsindir.</p>
<p><strong>25 dakikada:</strong> Bir konuyu 15 dakika çalış, 10 dakika boş kâğıda "arkadaşıma anlatıyorum" diye yaz. Takıldığın cümleleri işaretle; sonraki seansın konusu onlar.</p>

<h2 id="5">5. Pomodoro: tekniklerin kabı</h2>
<p><strong>Ne:</strong> 25 dakika tek iş, 5 dakika mola. Ayrıntılı rehber <a href="pomodoro-teknigi-nedir.html">burada</a>.</p>
<p><strong>Neden listede:</strong> Pomodoro'nun kendisi öğrenme tekniği değil, dikkat tekniği. Ama yukarıdaki dört yöntem dikkat ister ve Pomodoro dikkati parçalara böler. Her seansın son 3 dakikasına aktif hatırlama koyduğunda, seansın kendisi bir öğrenme aracına dönüşür. Pomi'de her seansı bir göreve bağlamak, hangi konuya kaç seans gittiğini görmeni ve aralıklı tekrarı planlamanı kolaylaştırır.</p>

<h2 id="6">6. Uyku: ücretsiz konsolidasyon</h2>
<p><strong>Ne:</strong> Gecede 7-9 saat. Sınav gecesi dâhil.</p>
<p><strong>Kanıt:</strong> Gün içinde öğrenilen bilginin uzun süreli belleğe taşınmasının büyük kısmı uykuda, özellikle derin uyku ve REM evrelerinde gerçekleşir. Walker'ın derlediği çalışmalarda uykusuz geçen gecenin ertesi günkü yeni öğrenme kapasitesini de belirgin düşürdüğü görülüyor. Gece 3'e kadar çalışmak iki kez kaybettirir: öğrendiğin pekişmez, ertesi gün öğrenemezsin.</p>
<p><strong>Uygulama:</strong> Günün son seansını uyumadan bir saat önce bitir ve o seansı tekrara ayır; uykudan önceki bilgi en iyi pekişen bilgidir.</p>

<h2 id="7">7. Birlikte çalışma: doğru kullanırsan</h2>
<p><strong>Ne:</strong> Aynı saatte, aynı odada, herkes kendi işinde. Konuşarak değil.</p>
<p><strong>Kanıt:</strong> Sosyal kolaylaştırma, iyi bilinen görevlerde başkalarının varlığının performansı artırdığını 1960'lardan beri gösteriyor. Tekrar ve soru çözme tam bu kategoride. Ayrıntısı <a href="study-with-me-birlikte-ders-calisma.html">study with me yazısında</a>.</p>
<p><strong>Uygulama:</strong> Haftada 3 akşam, sabit saat, 4 pomodoro. Fiziksel olarak bir araya gelemiyorsanız Pomi'de bir oda; herkes kendi sayacıyla girer, konuşma molaya kalır.</p>

<h2 id="birlestir">Hepsini tek haftaya sığdırmak</h2>
<ul>
  <li><strong>Her seans:</strong> son 3 dakika kitap kapalı hatırlama (aktif hatırlama).</li>
  <li><strong>Her soru bloğu:</strong> konular karışık (serpiştirme).</li>
  <li><strong>Her gün:</strong> uyumadan önce 1 tekrar seansı (aralıklı tekrar + uyku).</li>
  <li><strong>Her hafta:</strong> Cuma sabahı haftanın tekrarı, bir konuyu boş kâğıda anlatma (Feynman).</li>
  <li><strong>Haftada 3 akşam:</strong> arkadaşlarla oda (birlikte çalışma).</li>
</ul>
<p>Sınav hazırlığında bunların gün ve haftaya nasıl dağıldığını <a href="sinava-hazirlanirken-pomodoro.html">sınav planı yazısında</a> tablo hâlinde verdik.</p>
""",
  faq=[
    ("En etkili ders çalışma tekniği hangisi?", "Araştırmaların en güçlü desteklediği teknik kendini test etme, yani aktif hatırlamadır: bilgiyi tekrar okumak yerine kapalı kitapla hafızadan çağırmak. İkinci sırada aralıklı tekrar gelir. Bu ikisi birlikte kullanıldığında kalıcılık en yüksek olur."),
    ("Tekrar okumak ve altını çizmek neden işe yaramıyor?", "İkisi de pasif ve tanıdıklık hissi yaratır; metin tanıdık geldikçe öğrendiğini sanırsın ama sınavda çağıramazsın. Deneylerde dört kez okuyanlar, bir kez okuyup üç kez hatırlamaya çalışanlardan daha az hatırladı."),
    ("Aralıklı tekrar nasıl yapılır?", "Aynı konuyu tek oturumda saatlerce çalışmak yerine birkaç güne yay, sonra 3 gün, 1 hafta ve 3 hafta sonra kısa tekrarlar yap. Sınav bir ay sonraysa tekrarlar arasında yaklaşık bir hafta iyi çalışır. Kart uygulamaları aralığı otomatik ayarlar."),
    ("Feynman tekniği nedir?", "Bir konuyu hiç bilmeyen birine anlatır gibi sade kelimelerle yazmak ya da sesli anlatmaktır. Takıldığın yer öğrenmediğin yerdir; sonraki çalışma oraya odaklanır. Aktif hatırlama ile eksik tespitini birleştirir."),
    ("Pomodoro öğrenmeyi artırır mı?", "Tek başına bir öğrenme tekniği değil, dikkat tekniğidir. Ancak her 25 dakikalık seansın son 3 dakikasını kapalı kitapla hatırlamaya ayırırsan seans aktif hatırlama aracına dönüşür. Pomi'de seansları göreve bağlamak, hangi konuya ne kadar zaman gittiğini görmeni sağlar."),
  ],
  sources=[
    "Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J. &amp; Willingham, D. T. (2013). Improving students' learning with effective learning techniques: Promising directions from cognitive and educational psychology. <em>Psychological Science in the Public Interest</em>, 14(1).",
    "Roediger, H. L. &amp; Karpicke, J. D. (2006). Test-enhanced learning: Taking memory tests improves long-term retention. <em>Psychological Science</em>, 17(3).",
    "Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T. &amp; Rohrer, D. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. <em>Psychological Bulletin</em>, 132(3).",
    "Rohrer, D. &amp; Taylor, K. (2007). The shuffling of mathematics problems improves learning. <em>Instructional Science</em>, 35(6).",
    "Walker, M. (2017). <em>Why We Sleep</em>. Scribner.",
    "Zajonc, R. B. (1965). Social facilitation. <em>Science</em>, 149(3681).",
  ],
))

# ─────────────────────────────────────────────────────────────────
# Forest alternatifi ücretsiz uygulamalar
# ─────────────────────────────────────────────────────────────────
POSTS.append(dict(
  slug="forest-alternatifi-ucretsiz-uygulamalar", lang="tr", pair="forest-app-alternatives", modified="2026-11-03",
  section="Karşılaştırma", date=D, date_human=DH, rfc822=RFC, read=6, words=1150,
  related=["en-iyi-pomodoro-uygulamalari-2026", "ders-calisirken-telefonu-birakmak", "odak-uygulamalarinda-oyunlastirma-ise-yarar-mi"],
  title="Forest Alternatifi Arayanlara: Ücretsiz 6 Odak Uygulaması (2026)",
  short="Forest alternatifleri",
  h1="<span class=\"accent\">Forest</span> alternatifi arayanlara: ücretsiz 6 uygulama",
  lead="Forest'ın Android sürümü reklamlı, ekstra özellikleri ise Forest Plus aboneliğinde. Aynı işi ücretsiz yapan, çoğu reklamsız, bazıları daha fazlasını ekleyen altı uygulama. Hangisi hangi ihtiyaca.",
  desc="Forest uygulamasına ücretsiz alternatifler: Pomi, Flora, Focus To-Do, Study Bunny, Focus Plant ve Pomofocus. Ağaç dikme mekaniği, telefon kilitleme, birlikte çalışma ve reklam karşılaştırması.",
  keywords="forest alternatifi, forest uygulaması ücretsiz, forest benzeri uygulamalar, ağaç dikme odak uygulaması, flora vs forest, telefon kilitleme uygulaması, odak uygulaması ücretsiz",
  itemlist=[("Pomi", SITE), ("Flora", "https://flora.appfinca.com/"), ("Focus To-Do", "https://www.focustodo.cn/"), ("Study Bunny", "https://apps.apple.com/app/id1478345385"), ("Focus Plant", "https://apps.apple.com/app/id1459096306"), ("Pomofocus", "https://pomofocus.io/")],
  tldr="""<p><strong>Kısa cevap:</strong> Forest'ın <strong>reklamsız birebir karşılığı Flora</strong>: aynı ağaç mekaniği, arkadaşla ortak seans. Ağaç yerine biriken bir bahçe, arkadaşlarla oda ve şehir yarışı istiyorsan <strong>Pomi</strong>. Görev listesi öncelikse <strong>Focus To-Do</strong>. Bilgisayardaysan <strong>Pomofocus</strong>. Hiçbirinde iOS için ön ödeme yok.</p>""",
  body="""
<h2 id="forest">Forest'ı önce hakkıyla anlatalım</h2>
<p>Forest, odak uygulamaları kategorisini büyüten uygulama. Mekaniği zekice: seansı başlatınca bir fidan dikersin, süre boyunca uygulamadan çıkarsan fidan kurur. Ağaçlar birikir, orman olur; ayrıca toplanan sanal paralarla gerçek ağaç diktiren bir program var. Tarayıcı eklentisiyle bilgisayarda da çalışır.</p>
<p>İnsanların alternatif aramasının üç nedeni var: <strong>ek özelliklerin Forest Plus aboneliğinde</strong> olması, <strong>Android sürümündeki reklamlar</strong> ve mekaniğin <strong>tek boyutlu</strong>; ağaç kurma korkusu ilk aylarda çalışıyor, sonra alışılıyor. Bir de "biri çıkınca herkesin ağacı kurusun" tarzı grup seansı, bazı arkadaş gruplarında gerginlik yaratıyor.</p>

<h2 id="tablo">Karşılaştırma</h2>
<div class="table-wrap">
<table>
  <thead><tr><th>Uygulama</th><th>Mekanik</th><th>Ücretsiz sürüm</th><th>Reklam</th><th>Telefon kilidi</th><th>Birlikte çalışma</th><th>Platform</th></tr></thead>
  <tbody>
    <tr><td>Forest (referans)</td><td>Ağaç dik, çıkarsan kurur</td><td>Evet; isteğe bağlı Forest Plus aboneliği</td><td>Android'de var</td><td>Var (uygulama izni)</td><td>Ortak ağaç, biri bozarsa herkes kaybeder</td><td>iOS, Android, tarayıcı</td></tr>
    <tr><td>Pomi</td><td>Seans başına bahçeye bitki; fetih haritası ve lig</td><td>Evet, tam sayaç</td><td>Yok</td><td>Yok (mesafe önerir)</td><td>Odalar, herkes kendi sayacıyla</td><td>iOS, Android</td></tr>
    <tr><td>Flora</td><td>Ağaç dik, çıkarsan kurur</td><td>Evet</td><td>Yok</td><td>Var</td><td>Ortak ağaç, biri bozarsa herkes kaybeder</td><td>iOS, Android</td></tr>
    <tr><td>Focus To-Do</td><td>Sayaç + görev yöneticisi</td><td>Evet</td><td>Yok</td><td>Listede yok</td><td>Yok</td><td>iOS, Android, masaüstü, Chrome eklentisi</td></tr>
    <tr><td>Study Bunny</td><td>Çalışarak para kazan, dükkânda harca</td><td>Evet</td><td>Var</td><td>Listede yok</td><td>Listede yok</td><td>iOS, Android</td></tr>
    <tr><td>Focus Plant</td><td>Yağmur damlası biriktir, bitki yetiştir</td><td>Evet</td><td>Var</td><td>Var</td><td>Sınırlı</td><td>iOS, Android</td></tr>
    <tr><td>Pomofocus</td><td>Sade web sayacı</td><td>Evet</td><td>Var</td><td>Yok</td><td>Yok</td><td>Web</td></tr>
  </tbody>
</table>
</div>
<p class="note">Kasım 2026 mağaza sayfalarına göre. Ücret ve özellikler değişebilir; indirmeden önce mağazayı kontrol et.</p>

<h2 id="liste">Uygulamalar tek tek</h2>

<div class="app-card">
  <h3>1. Flora <span class="tag">En yakın ikame</span></h3>
  <p>Forest'ın mekaniğini ücretsiz ve reklamsız sunar. Fidan dikersin, çıkarsan kurur; arkadaşınla ortak seans başlatabilirsin. Yapılacaklar listesi ve alışkanlık takibi de var; isteğe bağlı hizmetlerle uygulamadaki ağaçların karşılığında gerçek ağaç da diktirebilirsin. Forest'tan tek istediğin şey ağaç ve kilitse, arama burada biter.</p>
  <dl><dt>Eksik</dt><dd>Grup seansında biri bozarsa herkes kaybeder.</dd></dl>
</div>

<div class="app-card ours">
  <h3>2. Pomi <span class="tag rose">Birlikte çalışma</span> <span class="tag">Reklamsız</span></h3>
  <p>Ağaç yerine bahçe: tamamlanan her seans piksel bahçene yeni bir bitki ekler ve koleksiyon zamanla büyür. Forest'tan iki temel farkı var. Birincisi, <strong>odalar</strong>da herkes kendi sayacını çalıştırır; arkadaşın mola verince senin seansın bozulmaz, gerginlik yok. İkincisi, <strong>fetih haritası</strong>: odak dakikaların şehrine puan yazar, 81 şehir 7 günlük sezonlarda bölge kazanmak için yarışır. Görevler, karıştırılabilir odak sesleri ve haftalık lig de var.</p>
  <dl>
    <dt>Kime uygun</dt><dd>Arkadaşlarıyla çalışan öğrenciler; "ağacım kurumasın" baskısından çok "bahçem büyüsün" motivasyonuyla çalışanlar</dd>
    <dt>Eksik</dt><dd>Telefonu kilitlemez (bilinçli tercih); web ve masaüstü sürümü yok.</dd>
    <dt>İndir</dt><dd><a href="%s" rel="noopener">App Store</a> · <a href="%s" rel="noopener">Google Play</a></dd>
  </dl>
</div>

<div class="app-card">
  <h3>3. Focus To-Do <span class="tag sky">Görev odaklı</span></h3>
  <p>Oyunlaştırma yok; onun yerine tam bir görev yöneticisi ve tüm cihazlarda senkron. Forest'ı "beni takip etmek için" kullanıyorsan ve ağaçlar umurunda değilse daha iyi bir araç. Ücretsiz sürüm reklamsız ve geniş.</p>
  <dl><dt>Eksik</dt><dd>Arayüz kalabalık; motivasyon katmanı yok.</dd></dl>
</div>

<div class="app-card">
  <h3>4. Study Bunny <span class="tag sun">Karakter</span></h3>
  <p>Tavşan temalı bir çalışma sayacı: çalıştıkça para kazanır, dükkânda harcarsın; yapılacaklar listesi, flashcard ve çalışma takibi de var. Sevimli ve ücretsiz ama reklamlı.</p>
  <dl><dt>Eksik</dt><dd>Reklamlar; son App Store güncellemesi Aralık 2024.</dd></dl>
</div>

<div class="app-card">
  <h3>5. Focus Plant <span class="tag">Ağaç mekaniği</span></h3>
  <p>Forest'a görsel olarak en çok benzeyen alternatif: odaklandıkça yağmur damlası biriktirir, damlalarla bitki yetiştirirsin. Telefon kilidi var. Ücretsiz sürüm reklamlı.</p>
  <dl><dt>Eksik</dt><dd>Reklam; birlikte çalışma sınırlı.</dd></dl>
</div>

<div class="app-card">
  <h3>6. Pomofocus <span class="tag sky">Web</span></h3>
  <p>Kurulum yok, tarayıcıda açılan sade sayaç. Bilgisayar başında çalışıyorsan ve Forest'ın tarayıcı eklentisi yerine bir şey arıyorsan yeterli.</p>
  <dl><dt>Eksik</dt><dd>Yerel mobil uygulama yok (mobil tarayıcıda çalışır); ücretsiz sürümde reklam var.</dd></dl>
</div>

<h2 id="kilit">Telefon kilidi gerçekten gerekli mi?</h2>
<p>Forest'ın çekiciliği, uygulamadan çıkınca cezalandırması. Bu, telefonu başka odaya koyamadığın yerlerde (yurt, otobüs, tek odalı ev) işe yarıyor. Ama araştırmalar telefonun kilitli hâlde bile masada durmasının dikkati düşürdüğünü gösteriyor; kilit, mesafenin yerini tutmuyor. Pomi bu yüzden kilitlemek yerine "sayacı başlat, telefonu uzaklaştır" yaklaşımını seçti. Ayrıntılar <a href="ders-calisirken-telefonu-birakmak.html">telefonu bırakma yazısında</a>.</p>

<h2 id="secim">Hangisini seçmeli?</h2>
<ul>
  <li><strong>Forest'ı ücretsiz istiyorum:</strong> Flora.</li>
  <li><strong>Arkadaşlarımla çalışıyorum, gerginlik istemiyorum:</strong> Pomi.</li>
  <li><strong>Görev listem önemli:</strong> Focus To-Do.</li>
  <li><strong>Bilgisayardayım:</strong> Pomofocus.</li>
  <li><strong>Sevimli karakter istiyorum:</strong> Study Bunny veya Pomi'nin bitki koleksiyonu.</li>
</ul>
<p>Daha geniş bir karşılaştırma için <a href="en-iyi-pomodoro-uygulamalari-2026.html">2026'nın en iyi Pomodoro uygulamaları</a> yazısına bak. Oyunlaştırmanın gerçekten işe yarayıp yaramadığını da <a href="odak-uygulamalarinda-oyunlastirma-ise-yarar-mi.html">ayrıca tartıştık</a>.</p>
""" % (IOS, ANDROID),
  faq=[
    ("Forest'ın ücretsiz alternatifi var mı?", "Forest da ücretsiz indirilir (Android'de reklamlı, isteğe bağlı Forest Plus aboneliği). Aynı mekaniği reklamsız istiyorsan Flora ağaç dikme ve telefon kilitlemeyi ücretsiz sunar. Pomi de ücretsiz ve reklamsızdır; ağaç yerine seans başına bahçeye bitki ekler ve arkadaşlarla oda ile şehir yarışı özellikleri vardır."),
    ("Forest ücretsiz mi?", "Forest iOS ve Android'de ücretsiz indirilir. Android sürümü reklam içerir; Forest Plus ise ek ağaç türleri ve daha fazla ödül sunan isteğe bağlı bir aboneliktir. Reklamsız bir başlangıç istiyorsan Flora veya Pomi ücretsizdir."),
    ("Flora ile Forest arasındaki fark nedir?", "Mekanik neredeyse aynı: fidan dik, çıkarsan kurur, arkadaşla ortak seans. Flora ücretsizdir ve Android'de reklam içermez. İkisi de isteğe bağlı gerçek ağaç dikme sunar; Forest'ın ayrıca tarayıcı eklentisi vardır, Flora ise yapılacaklar listesi ve alışkanlık takibi içerir."),
    ("Telefonu kilitlemeyen bir odak uygulaması işe yarar mı?", "Evet, çünkü araştırmalar telefonun kilitli bile olsa görüş alanında durmasının dikkati düşürdüğünü gösteriyor. Sayacı başlatıp telefonu başka odaya koymak, kilitten daha etkilidir. Pomi bu yaklaşımla tasarlandı."),
    ("Forest'ta olup Pomi'de olmayan ne var?", "Telefon kilidi, tarayıcı eklentisi ve gerçek ağaç dikme programı. Pomi'de olup Forest'ta olmayanlar: herkesin kendi sayacıyla çalıştığı odalar, 81 şehrin yarıştığı fetih haritası, haftalık lig ve karıştırılabilir odak sesleri."),
  ],
))
