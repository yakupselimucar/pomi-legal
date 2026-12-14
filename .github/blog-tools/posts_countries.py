# -*- coding: utf-8 -*-
"""Ülke ligleri yazısı (TR + EN + pt-BR). Yeni lig açılınca üç tabloyu da güncelle."""

# (bölge sayısı, TR ad, TR bölge, EN ad, EN bölge, PT ad, PT bölge)
LEAGUES = [
    (81, "Türkiye", "il", "Turkey", "provinces", "Turquia", "províncias"),
    (27, "Brezilya", "eyalet (DF dahil)", "Brazil", "states (incl. DF)", "Brasil", "estados (com o DF)"),
    (51, "ABD", "bölge (50 eyalet + DC)", "United States", "regions (50 states + DC)", "Estados Unidos", "regiões (50 estados + DC)"),
    (13, "Kanada", "eyalet ve bölge", "Canada", "provinces and territories", "Canadá", "províncias e territórios"),
    (12, "Birleşik Krallık", "bölge", "United Kingdom", "regions", "Reino Unido", "regiões"),
    (16, "Almanya", "eyalet", "Germany", "states", "Alemanha", "estados"),
    (20, "İtalya", "bölge", "Italy", "regions", "Itália", "regiões"),
    (38, "Endonezya", "il", "Indonesia", "provinces", "Indonésia", "províncias"),
    (12, "Arnavutluk", "il", "Albania", "counties", "Albânia", "condados"),
    (12, "Fas", "bölge", "Morocco", "regions", "Marrocos", "regiões"),
    (24, "Ekvador", "il", "Ecuador", "provinces", "Equador", "províncias"),
    (22, "Guatemala", "departman", "Guatemala", "departments", "Guatemala", "departamentos"),
]


def table(head, name, unit):
    rows = "".join(f"<tr><td>{r[name]}</td><td>{r[0]} {r[unit]}</td></tr>" for r in LEAGUES)
    return (f'<div class="table-wrap"><table style="min-width:0">'
            f"<thead><tr><th>{head[0]}</th><th>{head[1]}</th></tr></thead><tbody>{rows}</tbody></table></div>")


COMMON = dict(date="2026-12-09", rfc822="Wed, 09 Dec 2026 10:00:00 +0300", read=2, words=300)

POSTS = [
dict(COMMON, slug="pomi-hangi-ulkelerde-lig-var", lang="tr", section="Pomi", date_human="9 Aralık 2026",
  related=["pomi-fetih-haritasi-nasil-calisir", "pomi-nasil-kullanilir"],
  title="Pomi Ülke Ligleri: Hangi Ülkelerde Fetih Haritası Var?", short="Pomi ülke ligleri",
  h1="Pomi'de hangi ülkelerin <span class=\"accent\">ligi var</span>?",
  lead="Fetih haritası artık yalnız Türkiye'de değil. Ülkeler, bölge sayıları ve lig değiştirme kuralı tek sayfada.",
  desc="Pomi'de 12 ülkenin fetih haritası ligi var: Türkiye, Brezilya, ABD, Almanya ve diğerleri. Bölge sayıları ve kurallar.",
  keywords="pomi ülke ligleri, fetih haritası ülkeler, yurtdışında pomodoro uygulaması, birlikte ders çalışma yarışı",
  tldr="<p><strong>Kısa cevap:</strong> Pomi 1.6.0 ile 12 ülkenin ayrı ligi var. Her ülkenin kendi haritası ve sıralaması bulunur; Türkiye ligi 81 ille devam eder.</p>",
  body="<h2 id=\"ulkeler\">Hangi ülkeler var?</h2>\n" + table(("Ülke", "Yarışan bölgeler"), 1, 2) +
    "\n<h2 id=\"kurallar\">Lig nasıl işler?</h2>\n<p>Bölgeni kendin seçersin; Pomi konumunu takip etmez. Odak dakikaların bölgenin kişi başı ortalamasına katkı verir ve her pazartesi yeni sezon başlar. Ayrıntılar <a href=\"pomi-fetih-haritasi-nasil-calisir.html\">fetih haritası yazısında</a>.</p>"
    "\n<h2 id=\"degistirme\">Ülke ligi nasıl değiştirilir?</h2>\n<p>Ayarlar'daki “Bölgem” bölümünden taşınabilirsin. Başka ülkeye geçmek harita, sıralama ve sezonu değiştirir; sezon bitene kadar tekrar değiştiremezsin.</p>",
  faq=[("Pomi'de kaç ülkenin ligi var?", "Pomi 1.6.0 ile 12 ülkenin kendi fetih haritası ligi var."),
       ("Yurtdışında yaşıyorsam Türkiye liginde kalabilir miyim?", "Evet. Ligi bölge seçimin belirler; Pomi konumunu takip etmez.")]),

dict(COMMON, slug="pomi-country-leagues", lang="en", pair="pomi-hangi-ulkelerde-lig-var", section="Pomi", date_human="December 9, 2026",
  related=["how-to-use-pomi", "study-with-me-how-to-study-together"],
  title="Pomi Country Leagues: Which Countries Have a Study Map?", short="Pomi country leagues",
  h1="Which countries have a <span class=\"accent\">Pomi league</span>?",
  lead="Your study minutes can count for your region. Here are the countries, the number of regions and how switching works.",
  desc="Pomi has study map leagues in 12 countries, including the US, UK, Canada, Germany and Italy. Regions and rules.",
  keywords="study competition app, pomodoro leaderboard by state, study map app, focus app leagues, Pomi countries",
  tldr="<p><strong>Short answer:</strong> as of Pomi 1.6.0, 12 countries have their own league. In each one, regions compete on a pixel map using the time people spend focusing.</p>",
  body="<h2 id=\"countries\">Which countries are included?</h2>\n" + table(("Country", "Competing regions"), 3, 4) +
    "\n<h2 id=\"rules\">How does a league work?</h2>\n<p>You pick your region yourself; Pomi doesn't track your location. Your focus minutes count toward your region's average per person, so smaller regions can win. A new season starts every Monday.</p>"
    "\n<h2 id=\"switch\">Can you switch countries?</h2>\n<p>Yes, from “My region” in Settings. Moving to another country changes your map, ranking and season, and you can't switch again until the season ends.</p>",
  faq=[("How many countries have a Pomi league?", "Twelve countries have their own league as of Pomi 1.6.0."),
       ("Does Pomi use my location?", "No. You choose your region yourself and Pomi does not track your location.")]),

dict(COMMON, slug="ligas-do-pomi-por-pais", lang="pt", pair="pomi-hangi-ulkelerde-lig-var", section="Pomi", date_human="9 de dezembro de 2026",
  related=["como-usar-o-pomi", "estudar-junto-online-study-with-me"],
  title="Ligas do Pomi: quais países têm mapa de conquista?", short="Ligas do Pomi por país",
  h1="Quais países têm <span class=\"accent\">liga no Pomi</span>?",
  lead="O Brasil tem a própria liga, com os 27 estados. Veja os outros países e como funciona a troca.",
  desc="O Pomi tem ligas em 12 países. O Brasil disputa com 27 estados. Veja a lista de países, regiões e regras.",
  keywords="app de estudo com ranking, mapa de conquista Pomi, disputa entre estados estudo, timer pomodoro Enem",
  tldr="<p><strong>Resposta curta:</strong> a partir do Pomi 1.6.0, 12 países têm liga própria. No Brasil, os 27 estados disputam o mapa com o tempo de foco de cada um.</p>",
  body="<h2 id=\"paises\">Quais países participam?</h2>\n" + table(("País", "Regiões na disputa"), 5, 6) +
    "\n<h2 id=\"regras\">Como funciona a liga?</h2>\n<p>Você escolhe o seu estado; o Pomi não rastreia a sua localização. Seus minutos de foco contam para a média por pessoa, então estados pequenos também podem vencer. Toda segunda-feira começa uma temporada.</p>"
    "\n<h2 id=\"trocar\">Dá para trocar de país?</h2>\n<p>Sim, em “Minha região”, nos Ajustes. Mudar de país troca o mapa, o ranking e a temporada, e só dá para mudar de novo quando a temporada acabar.</p>",
  faq=[("Quantos países têm liga no Pomi?", "Doze países têm liga própria a partir do Pomi 1.6.0."),
       ("O Pomi usa a minha localização?", "Não. Você escolhe a sua região e o Pomi não rastreia a localização.")]),
]
