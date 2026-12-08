"""SEO başlık/açıklama düzeltmeleri (slug -> (title, desc)).

Neden ayrı dosya: yazı gövdeleri posts_*.py'de kalır; arama sonucunda görünen
<title> (hedef <= 60 karakter) ve meta description (hedef <= 155 karakter)
tek yerden denetlenir. build_blog.py bunları yazıların `title`/`desc` alanının
üstüne yazar ve limit aşımında uyarı verir. H1 (`h1` alanı) değişmez.
"""

TITLE_MAX = 60
DESC_MAX = 160

META = {
    # ── Türkçe ──────────────────────────────────────────────────────────
    "en-iyi-pomodoro-uygulamalari-2026": (None,
        "2026'da iPhone ve Android için en iyi Pomodoro uygulamaları: Pomi, Forest, Focus To-Do, Flora ve diğerleri; ücret, reklam ve çevrimdışı karşılaştırması."),
    "ogrenciler-icin-en-iyi-odaklanma-araclari": (None,
        "2026'da öğrenciler için en iyi odaklanma araçları: Pomodoro sayacı, site engelleyici, aralıklı tekrar (Anki), planlayıcı ve odak sesleri."),
    "study-with-me-birlikte-ders-calisma": (
        "Study With Me: Birlikte Ders Çalışmak Neden İşe Yarar?",
        "Study with me nedir? Sosyal kolaylaştırma ve body doubling etkisi, YouTube ve Discord ile uygulama karşılaştırması, Pomi odalarıyla uzaktan birlikte çalışma."),
    "pomodoro-mu-flowtime-mi-52-17-odak-teknikleri": (
        "Pomodoro mu, 52/17 mi, Flowtime mı? Dürüst Karşılaştırma",
        "Pomodoro, 52/17, Flowtime, 90 dakikalık ultradiyen blok ve zaman bloklama: her tekniğin kökeni, artıları, eksileri ve hangi iş türüne uyduğu."),
    "gunde-kac-pomodoro-yapmali": (
        "Günde Kaç Pomodoro Yapılmalı? Gerçekçi Hedefler",
        "Günde kaç pomodoro yapılmalı? Öğrenci, çalışan ve uzaktan çalışanlar için gerçekçi hedefler, kademeli artırma planı ve tükenmişlik işaretleri."),
    "pomodoro-molasinda-ne-yapmali": (
        "Pomodoro Molasında Ne Yapmalı? 12 Mola Önerisi",
        "Pomodoro molasında ne yapılır? Kısa ve uzun mola için 12 öneri, molada yapılmaması gerekenler ve telefonun neden kötü bir mola olduğu."),
    "erteleme-aliskanligini-yenmek": (
        "Erteleme Alışkanlığını Yenmek: 7 Yöntem",
        "Erteleme neden olur, nasıl yenilir? Ertelemenin duygusal kökeni, 2 dakika kuralı, uygulama niyetleri, Pomodoro ve birlikte çalışma ile 7 yöntem."),
    "odaklanmak-icin-en-iyi-sesler": (
        "Odaklanmak İçin En İyi Sesler: Karşılaştırma",
        "Odaklanmak için en iyi sesler: yağmur, kafe ambiyansı, beyaz/pembe/kahverengi gürültü, sözsüz müzik ve lo-fi. Hangi ses hangi işe uygun?"),
    "evden-calisirken-odaklanma": (
        "Evden Çalışırken Odaklanmak: Pomodoro Düzeni",
        "Evden çalışırken nasıl odaklanılır? Pomodoro tabanlı gün planı, kesinti yönetimi, bildirim ayarları, iş-ev sınırı ve yalnızlıkla başa çıkma."),
    "sinava-hazirlanirken-pomodoro": (
        "Sınava Hazırlanırken Pomodoro: YKS, LGS, KPSS Planı",
        "YKS, LGS, KPSS, ALES ve finaller için Pomodoro tabanlı çalışma planı: konu, soru, tekrar ve deneme döngüleri, haftalık program, son hafta stratejisi."),
    "ders-calisirken-telefonu-birakmak": (
        "Ders Çalışırken Telefonu Bırakmanın 9 Yolu",
        "Ders çalışırken telefona bakmayı nasıl bırakırım? Telefonu başka odaya koyma, gri ton, odak modu, bildirim ayarları, mola kuralı ve Pomodoro ile 9 yöntem."),
    "verimli-ders-calisma-teknikleri": (
        "Verimli Ders Çalışma Teknikleri: Araştırmalı 7 Yöntem",
        "Araştırmaların desteklediği ders çalışma teknikleri: aktif hatırlama, aralıklı tekrar, serpiştirme, kendini test etme, Feynman, Pomodoro ve uyku."),
    "forest-alternatifi-ucretsiz-uygulamalar": (
        "Forest Alternatifi: Ücretsiz 6 Odak Uygulaması (2026)",
        "Forest'a ücretsiz alternatifler: Pomi, Flora, Focus To-Do, Study Bunny, Focus Plant ve Pomofocus; ağaç dikme, telefon kilitleme, birlikte çalışma, reklam."),
    "pomi-nasil-kullanilir": (
        "Pomi Nasıl Kullanılır? Başlangıç Rehberi",
        "Pomi kullanım rehberi: ilk seansı başlatma, görev ekleme, piksel bahçe, davet koduyla oda kurma, fetih haritası, haftalık lig, odak sesleri ve Pomi Pro."),
    "pomi-fetih-haritasi-nasil-calisir": (
        "Pomi Fetih Haritası Nasıl Çalışır? 81 Şehir ve Sezonlar",
        "Pomi fetih haritası: odak dakikalarının şehir puanına dönüşmesi, bölgelerin el değiştirmesi, 7 günlük sezonlar, şehir seçimi ve arkadaşlarla bölge kazanma."),
    "odak-uygulamalarinda-oyunlastirma-ise-yarar-mi": (
        "Odak Uygulamalarında Oyunlaştırma İşe Yarıyor mu?",
        "Odak uygulamalarında oyunlaştırma işe yarar mı? Araştırma bulguları, ceza ve ödül mekanikleri, seri tuzağı, öz belirleme kuramı ve Pomi'nin tasarım kararları."),
    # ── English ─────────────────────────────────────────────────────────
    "best-pomodoro-apps-2026": (None,
        "The best Pomodoro apps for iPhone and Android in 2026: Pomi, Forest, Focus To-Do, Flora, Pomofocus and more, compared on price, ads and offline use."),
    "best-focus-apps-for-students": (None,
        "The best focus apps for students in 2026: a Pomodoro timer, a distraction blocker, spaced repetition (Anki), a planner and focus sounds. Few apps, clear use."),
    "study-with-me-how-to-study-together": (
        "Study With Me: Why Studying Together Works",
        "What is study with me and why does it work? Body doubling and social facilitation, YouTube vs Discord vs apps, and studying together in Pomi rooms."),
    "what-is-the-pomodoro-technique": (
        "What Is the Pomodoro Technique? A Step-by-Step Guide",
        "What is the Pomodoro Technique? The 25/5 cycle, the long-break rule, Francesco Cirillo's original method, common mistakes and how to adapt the timings."),
    "pomodoro-vs-flowtime-vs-52-17": (
        "Pomodoro vs 52/17 vs Flowtime: An Honest Comparison",
        "Pomodoro vs 52/17 vs Flowtime vs 90-minute ultradian blocks vs time blocking: origin, strengths, weaknesses, the ideal work for each and how to combine them."),
    "how-many-pomodoros-a-day": (
        "How Many Pomodoros a Day? Realistic Targets",
        "How many pomodoros should you do per day? Realistic targets for students and remote workers, the 4-hour deep-work ceiling and burnout warning signs."),
    "how-to-stop-procrastinating": (
        "How to Stop Procrastinating: 7 Methods That Work",
        "Why do we procrastinate and how do we stop? The emotional root, the 2-minute rule, implementation intentions and Pomodoro: 7 methods for today."),
    "best-background-sounds-for-studying": (
        "The Best Background Sounds for Studying, Compared",
        "The best background sounds for studying: rain, café ambience, white, pink and brown noise, instrumental music and lo-fi compared, and which suits which task."),
    "how-to-stop-checking-your-phone-while-studying": (
        "How to Stop Checking Your Phone While Studying: 9 Ways",
        "How to stop checking your phone while studying: the mere-presence research, another room, greyscale, focus mode, notifications, the break rule and Pomodoro."),
    "evidence-based-study-techniques": (
        "Evidence-Based Study Techniques: 7 Methods That Work",
        "Research-backed study techniques: active recall, spaced repetition, interleaving, self-testing, the Feynman technique, Pomodoro and sleep."),
    "forest-app-alternatives": (None,
        "Free alternatives to the Forest app: Pomi, Flora, Focus To-Do, Study Bunny, Focus Plant and Pomofocus compared on tree-planting, phone locking and ads."),
    "how-to-use-pomi": (
        "How to Use Pomi: A Beginner's Guide",
        "Pomi user guide: your first Pomodoro session, tasks, the pixel garden, rooms with an invite code, the conquest map, weekly league, focus sounds and Pomi Pro."),
    "does-gamification-help-you-focus": (
        "Does Gamification Help You Focus? An Honest Look",
        "Does gamification work in focus apps? Research findings, punishment vs reward, the streak trap, self-determination theory and Pomi's design choices."),
    # ── Português (pt-BR) ───────────────────────────────────────────────
    "o-que-e-a-tecnica-pomodoro": (None,
        "O que é a Técnica Pomodoro? O ciclo 25/5, a pausa longa, o método original de Francesco Cirillo, os erros comuns e como adaptar os tempos ao seu estudo."),
    "estudar-junto-online-study-with-me": (
        "Estudar junto online (study with me): por que funciona",
        "O que é study with me? Body doubling e facilitação social, YouTube x Discord x apps e como estudar junto à distância com as salas do Pomi, cada um no seu timer."),
    "pomodoro-flowtime-ou-52-17-qual-tecnica-escolher": (
        "Pomodoro, 52/17 ou Flowtime? Comparação honesta",
        "Pomodoro x 52/17 x Flowtime x blocos ultradianos de 90 minutos x time blocking: origem, pontos fortes, fraquezas, trabalho ideal de cada um e como combinar."),
    "quantos-pomodoros-por-dia": (
        "Quantos pomodoros por dia? Metas realistas",
        "Quantos pomodoros fazer por dia? Metas realistas para estudantes, vestibulandos e concurseiros, o teto de 4 horas de foco profundo e sinais de esgotamento."),
    "como-parar-de-procrastinar": (
        "Como parar de procrastinar: 7 métodos que funcionam",
        "Por que procrastinamos e como parar? A raiz emocional, a regra dos 2 minutos, intenções de implementação, Pomodoro e estudar junto, para Enem e concursos."),
    "melhores-sons-para-estudar-e-focar": (
        "Qual o melhor ruído para estudar? Sons comparados",
        "Os melhores sons para estudar: chuva, cafeteria, ruído branco, rosa e marrom, música instrumental e lo-fi comparados. Qual som combina com qual tarefa."),
    "como-parar-de-olhar-o-celular-enquanto-estuda": (
        "Como parar de olhar o celular enquanto estuda: 9 jeitos",
        "Como parar de olhar o celular enquanto estuda: pesquisa sobre a simples presença do aparelho, outro cômodo, tons de cinza, modo Foco, notificações e Pomodoro."),
    "tecnicas-de-estudo-comprovadas-pela-ciencia": (
        "Técnicas de estudo comprovadas pela ciência: 7 métodos",
        "Técnicas de estudo comprovadas pela ciência: recuperação ativa, repetição espaçada, intercalação, autoteste, Feynman, Pomodoro e sono, para Enem e concursos."),
    "alternativas-gratuitas-ao-forest": (None,
        "Alternativas gratuitas ao app Forest: Pomi, Flora, Focus To-Do, Study Bunny, Focus Plant e Pomofocus comparados em árvores, bloqueio do celular e anúncios."),
    "como-usar-o-pomi": (
        "Como usar o Pomi: guia para iniciantes",
        "Guia do Pomi: primeira sessão Pomodoro, tarefas, jardim de pixels, salas com código de convite, mapa de conquista dos 27 estados, liga semanal e Pomi Pro."),
    "gamificacao-ajuda-a-focar": (
        "Gamificação ajuda mesmo a focar? Um olhar honesto",
        "A gamificação funciona em apps de foco? Resultados de pesquisa, punição x recompensa, a armadilha da sequência (streak), autodeterminação e o design do Pomi."),
    "melhores-aplicativos-pomodoro-2026": (None,
        "Os melhores aplicativos Pomodoro para iPhone e Android em 2026: Pomi, Forest, Focus To-Do, Flora, Pomofocus e mais, comparados em preço, anúncios e uso offline."),
    "melhores-apps-de-foco-para-estudantes": (None,
        "Os melhores apps de foco para estudantes em 2026: timer Pomodoro, bloqueador de distrações, repetição espaçada (Anki), planejador e sons de foco."),
    # ── Açılış sayfaları (landing_content.PAGES) ────────────────────────
    "pomodoro-sayaci": (None,
        "Ücretsiz online Pomodoro sayacı: 25 dakika odak, 5 dakika mola, 4 seansta bir uzun mola. Kayıt ve reklam yok; sesli uyarı ve kahverengi gürültü dahil."),
    "pomodoro-timer": (None,
        "Free online Pomodoro timer: 25 minutes of focus, 5-minute breaks, a long break every 4 sessions. No sign-up or ads; chime and brown noise built in."),
    "online-kutuphane": (None,
        "Online (sanal) kütüphane: Pomi'de arkadaşlarınla aynı odada, herkes kendi Pomodoro sayacıyla birlikte çalışır. Kamera ve mikrofon gerekmez. Ücretsiz."),
    "timer-pomodoro": (
        "Timer Pomodoro Online Grátis: Sem Anúncios | Pomi",
        "Timer Pomodoro online e gratuito: 25 minutos de foco, 5 de pausa e pausa longa a cada 4 sessões. Sem cadastro e sem anúncios; com aviso sonoro e ruído marrom."),
    "estudar-junto": (
        "Estudar Junto Online: Biblioteca Virtual | Pomi",
        "Estudar junto online em uma biblioteca virtual: nas salas do Pomi, você e amigos trabalham juntos, cada um no seu timer. Sem câmera nem microfone. Grátis."),
}


def apply(items):
    """`items` (POSTS + landing PAGES) üzerine META'yı uygular; uyarı listesi döndürür."""
    known = {q["slug"] for q in items}
    warnings = [f"seo_meta: bilinmeyen slug {s}" for s in META if s not in known]
    for q in items:
        t, d = META.get(q["slug"], (None, None))
        if t:
            q["title"] = t
        if d:
            q["desc"] = d
        if len(q["title"]) > TITLE_MAX:
            warnings.append(f"title {len(q['title'])}>{TITLE_MAX}: {q['slug']}")
        if len(q["desc"]) > DESC_MAX:
            warnings.append(f"desc {len(q['desc'])}>{DESC_MAX}: {q['slug']}")
    return warnings
