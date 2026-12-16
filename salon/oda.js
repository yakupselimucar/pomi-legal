// A konsepti salonu, kişi sayısına göre büyüyen hali.
//
// Eşyalar Flow'da o görselden üretildi (salon/esya), karakterler katman.js ile
// kullanıcının Pomicon kodundan birleşiyor. Salon "mahalle"lerle büyür: her
// mahalle iki uzun masa ve 8 koltuktur; aralarındaki koridor, öndeki grubun
// arkadakini kapatmayacağı kadar geniştir. Kafe ve dinlenme köşesi sağda
// kalır, mola ve uyuyan sayısına göre aşağı doğru uzar. Kafe, A'daki gibi
// arka duvardan geriye çekilen bir nişin içindedir (zemin L biçiminde).

import { Salon } from './salon.js';
import { composePomi, composeSleep, load } from './katman.js';
import { ambientAt, createWindows, rgb } from './ortam.js';

const TW = 32, TH = 16;
const P = (gx, gy, z = 0) => [(gx - gy) * (TW / 2), (gx + gy) * (TH / 2) - z];

const WH = 96;                 // duvar yüksekliği
const CHAR_H = 37;             // karakterin dünya pikseli boyu
const TABLE = { w: 1.8, len: 4.1, z: 20 };
const SEAT_Z = 11;
/** Tabure oturağının üst yüzü: (ay 154,3 − yüz merkezi ~17) / 9. 17 iken kafedekiler havada oturuyordu. */
const STOOL_Z = 15.3;
/**
 * Sırtı dönük oturuş (görsel 2, 3): gövde çekirdeğinin alt kenarı oturma
 * noktasının bu kadar altına (karakter pikseli, dünyada ×0,123) iner: kıç
 * oturağın üstünde, sırt arkalığın arkasında kalır. Eskiden boyun oranıyla
 * hizalanıyordu; bacağı uzun ya da gövdesi alçak türler (çilek, nilüfer, ağaç)
 * 2-3 piksel aşağıda, sandalyenin arkasında yerde oturuyor gibi duruyordu.
 */
const BACK_SINK = 46;
const BACK_CUT = 75;
/**
 * Arkalığın görünen ortası, oturma noktasının (sandalye_yakin ax=65,2) dünya pikseli cinsinden sağında.
 * Görselden (125 − 65,2) / 9 ≈ 4 çıkıyor; 28 türle gözle bakınca gövde 1,5 px solda kalıyordu.
 */
const BACK_X = 5.5;
/**
 * Tezgâh görselinin ölçüleri (esya/tezgah.webp'den çıkarıldı): sol ön köşesi
 * (gx0, gy1) çapadır, üst yüzey `len` × `wid` karo ve `z` yüksekliktedir.
 * Üstündeki eşyalar bu yüzeyin içinde kalsın diye hepsi buradan hesaplanır.
 */
const CAFE_SHIFT = 2.6;              // tezgâh, yan duvardaki kapıyı ve sebili örtmesin
const COUNTER_ONE = 5.07;        // tek tezgâh görselinin üst yüzey uzunluğu (karo)
const COUNTER_EXTRA = 4.6;       // adayı uzatmak için ikinci görselin kayma miktarı
// dx: bx'e göre başlangıç; -CAFE_SHIFT + 0.1 ile ada yan duvara (x = cx) yaslanır.
const COUNTER = { dx: -CAFE_SHIFT + 0.1, dy: 4.7, len: COUNTER_ONE + COUNTER_EXTRA, wid: 1.14, z: 28 };
const SEC = 12.4;                    // bölüm (iki mahalle) + koridor, kare: yönü dönebilir
const SEC_IN = 10;                   // bölümün koridor dışındaki kenarı
const HALF = 5.8;                    // bölümdeki iki mahalle arası
const DESK_X = 2.7, DESK_Y = 2.2;    // ilk bölümün köşesi
const CAFE_W = 11.4;
const NICHE = 5;                     // kafe nişinin derinliği (karo)
/**
 * Kafe masası: çalışma masasının (TABLE) `k` oranında küçültülmüşü, ama uzun;
 * eskiden 0,6 ile kısa ve ortada kalıyordu. İki yanda ikişer sandalye.
 */
const CAFE_TABLE = { k: 0.85, w: 1.8 * 0.85, len: 4.1 * 0.85, side: 1.3, seat: 1.1 };
const CAFE_Y = 3.8;                  // ilk kafe masası
const MAX_SLEEPERS = 16;
// Sohbet yalnız kafede ve dinlenme köşesinde; masalar sessiz çalışma alanı.
const CHAT = { chars: 140, gap: 1500, width: 160, lines: 5, shown: 12, awake: 30000 };

/** Tohumlu rastgele — salon her açılışta aynı dolar. */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export async function loadOda() {
  const dir = new URL('./esya/', import.meta.url).href;
  const meta = await fetch(`${dir}esya.json`, { cache: 'no-cache' }).then((r) => r.json());
  const images = {};
  await Promise.all(Object.keys(meta).map(async (n) => { images[n] = await load(`${dir}${n}.webp`); }));
  return { meta, images };
}

// ── yerleşim ─────────────────────────────────────────────────────────────
/**
 * Kaç mahalle, kaç kafe masası, kaç koltuk takımı gerektiğine göre salonu
 * kurar. İki mahalle bir bölümdür; sütun sayısı salonu kareye en yakın yapacak
 * şekilde seçilir.
 */
export function planRoom(clusters, breakers, sleepers) {
  const cafeTables = Math.max(0, Math.ceil((breakers - 4) / 4));
  const lounges = Math.max(1, Math.ceil(Math.min(sleepers, MAX_SLEEPERS) / 4));
  const loungeY = CAFE_Y + 0.6 + Math.ceil(cafeTables / 2) * 4.2;
  const loungeEnd = loungeY + lounges * 5.6;
  const sections = Math.ceil(clusters / 2);
  let best = null;
  for (let cols = 1; cols <= Math.min(8, sections); cols++) {
    const rows = Math.ceil(sections / cols);
    const cafeX = DESK_X + cols * SEC;
    const X = cafeX + CAFE_W;
    const Y = Math.max(DESK_Y + rows * SEC - 1.4, loungeEnd + 0.4, 14);
    // Küçük alan (boş zemin az) + kareye yakınlık. Koltuk sütunu masalardan
    // uzun kalırsa alan büyür, bu yüzden o seçenek kendiliğinden elenir.
    const score = X * Y + (X - Y) ** 2 * 0.6;
    if (!best || score < best.score) best = { score, cols, rows, cafeX, X, Y };
  }
  return { ...best, clusters, sections, cafeTables, lounges, loungeY, loungeEnd };
}

/** Arka duvar boyunca tekrar eden düzen: [genişlik, parçalar(x)]. */
const BACK_WALL = [
  [3.75, (x) => [['kose_arka', x, 0.55, 0]]],
  [2.4, (x) => [['merdiven_arka', x, 0.55, 0]]],
  [3.9, (x) => [['pano', x + 0.25, 0, 36], ['duvar_saati', x + 2.5, 0, 66], ['asili', x + 3.4, 0.2, 90]]],
  [1.6, (x) => [['raf_arka', x, 0.48, 0]]],
];
/** Sol duvar boyunca tekrar eden düzen: [uzunluk, parçalar(y)]. */
const LEFT_WALL = [
  [3.8, (y) => [['kose_sol', 0.55, y, 0]]],
  [6.1, (y) => [['pencere', 0, y + 3.2, 30], ['pencere', 0, y + 6.1, 30], ['alt_raf', 0.6, y, 0]]],
  [3.6, (y) => [['merdiven_sol', 0.55, y, 0]]],
  [1.7, (y) => [['raf_sol', 0.48, y, 0]]],
];

/**
 * İzometride gx ile gy'yi değiştirmek sprite'ı yatay aynalamaktır; bu yüzden
 * yatay bölümler için ayrı görsel gerekmez. `at` yerel köşeyi dünyaya çevirir.
 */
const frame = (ox, oy, rot) => ({
  rot,
  at: (lx, ly) => (rot ? [ox + ly, oy + lx] : [ox + lx, oy + ly]),
  box: (x0, y0, x1, y1) => (rot ? [ox + y0, oy + x0, ox + y1, oy + x1] : [ox + x0, oy + y0, ox + x1, oy + y1]),
});

/** Süs grubu: parçalar [ad, lx, ly, z]; `fp` sıralama için taban alanı. */
const decor = (f, fp, parts) => ({
  kind: 'decor', fp: f.box(...fp),
  items: parts.map(([name, lx, ly, z = 0]) => [name, ...f.at(lx, ly), z, f.rot]),
});
const rug = (f, name, lx, ly, scale = 1) => [name, ...f.at(lx, ly), f.rot, scale];

/** Okuma köşesi: bölümün boş kalan yarısı (yaklaşık 4,2 × 9,4 karo). */
function nook(f, groups, rugs) {
  rugs.push(rug(f, 'hali', 2.1, 4.7));
  groups.push(
    decor(f, [0.4, 0.6, 3.8, 2.6], [['koltuk', 2.1, 1.8]]),
    decor(f, [0.9, 3.5, 3.3, 5.3], [['sehpa', 2.1, 4.4]]),
    decor(f, [0.4, 6.1, 1.9, 7.5], [['puf_sari', 1.2, 6.8]]),
    decor(f, [2.3, 6.9, 3.8, 8.3], [['puf_kahve', 3.0, 7.6]]),
    decor(f, [0.6, 8.6, 1.6, 9.4], [['monstera', 1.1, 9.1]]),
  );
}

/** Kitaplık yarısı: alçak raf, puflar; `plant` kapalıysa bitkisiz. */
function shelves(f, groups, rugs, plant = true) {
  rugs.push(rug(f, 'kilim', 2.6, 6.8, 1.3));
  groups.push(
    decor(f, [0.3, 1.0, 1.0, 6.6], [['alt_raf', 0.9, 1.0]]),
    decor(f, [2.0, 3.4, 3.4, 4.8], [['puf_kahve', 2.7, 4.1]]),
    decor(f, [2.4, 6.2, 3.8, 7.6], [['puf_sari', 3.1, 6.9]]),
    ...(plant ? [decor(f, [0.7, 8.0, 1.7, 9.0], [['monstera', 1.2, 8.6]])] : []),
  );
}

/**
 * Koridor süsü. Koridor yerel ly boyunca uzanır, `line` ortasıdır. İki çeşit
 * (alçak raf, puf) sırayla gelir; alçak tutulur ki arkadaki Pomi'ler görünsün.
 */
function aisle(f, line, kind, groups) {
  const near = (ly, half = 0.45) => [line - half, ly - half, line + half, ly + half];
  if (kind < 2) {
    groups.push(decor(f, [line - 0.35, 2.2, line + 0.35, 7.8], [['alt_raf', line + 0.3, 2.2]]));
  } else {
    // Masa aralarında tek başına duran saksı yok: karakterlerle karışıyordu.
    groups.push(
      decor(f, near(3.2, 0.7), [['puf_sari', line, 3.4]]),
      decor(f, near(7, 0.7), [['puf_kahve', line, 7.2]]),
    );
  }
}

/** Önde olan sonra çizilsin: taban alanlarına göre topolojik sıralama. */
function depthSort(groups) {
  const e = 0.02;
  const depth = ({ fp }) => (fp[0] + fp[2] + fp[1] + fp[3]) / 2;
  const behind = (a, b) => a.fp[2] <= b.fp[0] + e || a.fp[3] <= b.fp[1] + e;
  const next = groups.map(() => []), wait = groups.map(() => 0);
  for (let i = 0; i < groups.length; i++) {
    for (let j = i + 1; j < groups.length; j++) {
      const a = groups[i].fp, b = groups[j].fp;
      // ekranda yatayda hiç kesişmiyorlarsa sıra önemsiz
      if (a[2] - a[1] < b[0] - b[3] - 1.5 || b[2] - b[1] < a[0] - a[3] - 1.5) continue;
      const ab = behind(groups[i], groups[j]), ba = behind(groups[j], groups[i]);
      const first = ab !== ba ? ab : depth(groups[i]) <= depth(groups[j]);
      const [from, to] = first ? [i, j] : [j, i];
      next[from].push(to);
      wait[to]++;
    }
  }
  const left = new Set(groups.keys());
  const out = [];
  while (left.size) {
    let pick = -1;
    for (const i of left) {
      if (pick < 0 || wait[i] < wait[pick] || (wait[i] === wait[pick] && depth(groups[i]) < depth(groups[pick]))) pick = i;
    }
    left.delete(pick);
    out.push(groups[pick]);
    for (const j of next[pick]) wait[j]--;
  }
  return out;
}

function buildRoom(plan) {
  const { cols, rows, clusters, sections, cafeX: cx, X, Y } = plan;
  const wall = [], lights = [], rugs = [], groups = [], desks = [], breaks = [], sleeps = [];

  for (let i = 0, y = 0.6; ; i++) {
    const [len, parts] = LEFT_WALL[i % LEFT_WALL.length];
    if (y + len > Y - 0.4) {
      if (Y - y > 2) wall.push(['sansevieria', 0.6, y + 0.8, 0]);
      break;
    }
    for (const p of parts(y)) {
      wall.push(p);
      if (p[0] === 'pencere') lights.push(p[2] - 2.3);
    }
    y += len;
  }
  for (let i = 0, x = 0.75; ; i++) {
    const [len, parts] = BACK_WALL[i % BACK_WALL.length];
    if (x + len > cx - 0.3) {
      if (cx - x > 1.6) wall.push(['sansevieria', x + 0.8, 0.6, 0]);
      break;
    }
    wall.push(...parts(x));
    x += len;
  }
  wall.push(['kavanoz', cx + 2.2 + CAFE_SHIFT, -NICHE, 52], ['menu', cx + 4.5 + CAFE_SHIFT, -NICHE, 40]);
  // Not panosu: ana duvardaki en sağdaki (kafeye en yakın) pano etkileşimli olur; öbürleri süstür.
  const boardItem = [...wall].reverse().find((w) => w[0] === 'pano');
  const board = boardItem ? { gx: boardItem[1], gy: boardItem[2], z: boardItem[3] } : null;

  // ── bölümler: ikişer mahalle, dama tahtası gibi dikey / yatay ──
  const cluster = (f, ox) => {
    const seats = [];
    for (const far of [true, false]) {
      for (const t of [0, 1]) {
        for (const o of [1.15, 3.05]) {
          const [gx, gy] = f.at(ox + (far ? -0.42 : TABLE.w + 0.42), 0.5 + t * 4.5 + o);
          const seat = { far, table: t, gx, gy, z: SEAT_Z, local: seats.length };
          seats.push(seat);
          desks.push(seat);
        }
      }
    }
    rugs.push(rug(f, 'hali', ox + TABLE.w / 2, 4.9));
    groups.push({ kind: 'desk', f, ox, seats, fp: f.box(ox - 0.9, 0.5, ox + TABLE.w + 0.9, 9.1) });
  };

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const ox = DESK_X + c * SEC, oy = DESK_Y + r * SEC;
      const rot = (c + r) % 2 === 1;
      const f = frame(ox, oy, rot);
      if (i < sections) {
        cluster(f, 1.2);
        if (i * 2 + 1 < clusters) cluster(f, 1.2 + HALF);
        else nook(frame(...f.at(HALF, 0), rot), groups, rugs);
      } else {
        nook(f, groups, rugs);
        shelves(frame(...f.at(HALF, 0), rot), groups, rugs);
      }
      // koridorlar: sağdaki (son sütunda kafeyle ara) ve alttaki
      const line = SEC_IN + 1.2;
      if (c < cols - 1 || r % 2 === 0) aisle(frame(ox, oy, false), line, (c * 2 + r) % 3, groups);
      if (r < rows - 1) aisle(frame(ox, oy, true), line, (c * 2 + r + 1) % 3, groups);
    }
  }

  // ── masaların altında kalan boşluk: kitaplık ve oturma adaları ──
  const gridEnd = DESK_Y + rows * SEC - 1.4;
  const spare = Y - gridEnd;
  if (spare >= 2.6) {
    for (let c = 0; c < cols; c++) {
      const f = frame(DESK_X + c * SEC, gridEnd, true);   // yatay şerit
      aisle(f, Math.min(1.4, spare / 2), c % 2 ? 1 : 0, groups);
      if (spare >= 8) nook(frame(DESK_X + c * SEC, gridEnd + 3, true), groups, rugs);
    }
  }
  const under = Y - plan.loungeEnd;
  if (under >= 4) {
    const f = frame(cx + 1.4, plan.loungeEnd + 0.2, true);
    if (under >= 9) { nook(f, groups, rugs); shelves(frame(cx + 1.4, plan.loungeEnd + 5, true), groups, rugs); }
    else shelves(f, groups, rugs, false);
  }

  // ── kafe tezgâhı (nişin içinde) ──
  const back = -NICHE;
  const bx = cx + CAFE_SHIFT;
  const barista = { gx: bx + 3.4, gy: back + 3.2, z: 28 };
  const stools = [2.1, 4.0, 5.9, 7.2].map((dx) => ({ gx: bx + dx, gy: back + 6, z: STOOL_Z }));
  breaks.push(barista, ...stools);
  rugs.push(['yolluk', bx + 4.1, back + 6.1, false, 1]);
  groups.push({ kind: 'counter', cx, bx, barista, stools, fp: [cx + 0.05, back, cx + CAFE_W, back + 6.4] });

  // ── küçük kafe masaları (mola kalabalığı) ──
  for (let i = 0; i < plan.cafeTables; i++) {
    const gx = cx + 2.9 + (i % 2) * 5, gy = CAFE_Y + Math.floor(i / 2) * 4.2;
    const seats = [];
    for (const far of [true, false]) {
      for (const o of [-CAFE_TABLE.seat, CAFE_TABLE.seat]) {
        const seat = { gx: far ? gx - CAFE_TABLE.side : gx + CAFE_TABLE.side, gy: gy + o, z: SEAT_Z, far };
        seats.push(seat);
        breaks.push(seat);
      }
    }
    rugs.push(['kilim', gx, gy, false, 1.25]);
    groups.push({ kind: 'cafe', gx, gy, seats, fp: [gx - CAFE_TABLE.side - 0.45, gy - CAFE_TABLE.len / 2 - 0.1, gx + CAFE_TABLE.side + 0.45, gy + CAFE_TABLE.len / 2 + 0.1] });
  }

  // ── koltuk takımları (bugün çalışıp ayrılanlar) ──
  for (let i = 0; i < plan.lounges; i++) {
    const ux = cx + 6.4, uy = plan.loungeY + i * 5.6;
    const seats = [
      { gx: ux - 0.7, gy: uy + 0.55, z: 9 }, { gx: ux + 0.7, gy: uy + 0.55, z: 9 },
      { gx: ux - 2.9, gy: uy + 0.6, z: 5, puf: 'puf_sari' }, { gx: ux - 3.1, gy: uy + 3.4, z: 5, puf: 'puf_kahve' },
    ];
    sleeps.push(...seats);
    rugs.push(['hali', ux - 1.3, uy + 2, true, 0.82]);
    groups.push({ kind: 'lounge', ux, uy, seats, fp: [ux - 4.4, uy - 0.6, ux + 1.8, uy + 4.1] });
  }

  // Köşe bitkileri: kimsenin önünü kapatmayacak yerlerde.
  for (const [name, gx, gy] of [['monstera', 1.3, Y - 0.6], ['monstera', X - 0.7, Y - 0.9], ['sansevieria', X - 0.6, 0.8 - NICHE]]) {
    groups.push({ kind: 'decor', fp: [gx - 0.4, gy - 0.4, gx + 0.4, gy + 0.4], items: [[name, gx, gy, 0, false]] });
  }
  for (const seat of breaks) seat.zone = 'cafe';
  for (const seat of sleeps) seat.zone = 'lounge';
  for (const g of groups) g.box = [g.fp[0] - 1.5, g.fp[1] - 1.5, g.fp[2] + 1.5, g.fp[3] + 1.5];
  return { X, Y, cx, wall, board, lights, rugs, groups: depthSort(groups), desks, breaks, sleeps };
}

/**
 * Sırtı dönük oturuşta hizanın ölçüsü: gövdenin "çekirdeği". Kollar, bacaklar,
 * yaprak ve sap ince sütunlardır; gövde ise boydan boya dolu. Bu yüzden sütun
 * başına dolu piksel sayılır, en dolu sütunun %60'ını geçenler gövde sayılır.
 * `cx` çekirdeğin yatay ortası, `bottom` çekirdek sütunlarının alt kenarının
 * ortancası (görsel pikseli). Ham görselden ölçülür: şapka ve boya etkilemez.
 * 28 türün her biri kendi ölçüsüyle oturur; elle tür başına ayar gerekmez.
 */
const cores = new WeakMap();
function bodyCore(img) {
  let c = cores.get(img);
  if (c) return c;
  const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const { data } = g.getImageData(0, 0, w, h);
  const count = new Uint16Array(w), low = new Int16Array(w).fill(-1);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 40) { count[x]++; low[x] = y; }
    }
  }
  const max = Math.max(...count);
  const core = [];
  for (let x = 0; x < w; x++) if (count[x] >= max * 0.6) core.push(x);
  const bottoms = core.map((x) => low[x]).sort((a, b) => a - b);
  c = core.length
    ? { cx: (core[0] + core.at(-1)) / 2, bottom: bottoms[bottoms.length >> 1] }
    : { cx: w / 2, bottom: h };
  cores.set(img, c);
  return c;
}

// ── sahne ────────────────────────────────────────────────────────────────
export class Oda extends Salon {
  constructor(canvas, bodies, oda, chars, hooks) {
    super(canvas, bodies, hooks);
    this.oda = oda;
    this.chars = chars;
    chars.onchange = () => { this.dirty = true; };   // şapka atlası gelince yeniden çiz
    this.hasBoard = hooks?.board !== false;   // canlı sitede not panosu yalnız süs
    this.text = hooks?.text ?? { min: 'dk', empty: 'İlk notu sen bırak', poster: ['ODAK', 'ZAMANI'] };
    this.clusters = 0;
    this.seatOf = new Map();     // user_id → koltuk (yer sabitliği)
    this.room = null;
    this.at = new Map();         // koltuk → kişi
    this._paused = new WeakMap();
    this._floor = null;
    this.chat = new Map();       // user_id → son mesaj
    this.awake = new Map();      // user_id → ne zamana kadar uyanık
    this.notes = [];             // pano notları: { id, user, text, color, at }
    // Gece/gündüz ve mevsim (ortam.js).
    this.params = new URLSearchParams(location.search);
    this.amb = ambientAt(new Date(), this.params);
    this.windows = createWindows(oda.images.pencere);
    this._lights = [];
    this._lightMap = document.createElement('canvas');
    this._onScreen = true;
    this._arrive = new Map();    // user_id → gelip oturma animasyonunun başlangıcı
    this._seatNow = new Map();   // user_id → 'bölge:koltuk' (yer değişince yeniden gelir)
    new IntersectionObserver(([entry]) => { this._onScreen = entry.isIntersecting; this.dirty = true; }).observe(canvas);
    setInterval(() => { this.dirty = true; }, 60000);   // saat ilerledikçe ışık da değişir
  }

  /**
   * Salon ekrandayken hep oynar: nefes, yazarken baş sallama, buhar, toz zerresi.
   * Eskiden uzak bakışta yalnız bir şey değişince çiziliyordu; salon donuk duruyordu.
   * Hareketi azalt tercihinde ve ekran dışındayken durur.
   */
  get _animating() {
    return !this.reduced && this._onScreen;
  }

  /** Kişinin bulunduğu yer: 'desk', 'cafe', 'lounge' ya da salonda değilse null. */
  zoneOf(userId) {
    for (const [seat, p] of this.at) if (p.user_id === userId) return seat.zone ?? 'desk';
    return null;
  }

  /**
   * Pomi'nin üstünde konuşma balonu açar. Salonda olmayanlar, boş ve sık mesajlar
   * reddedilir. Gerçek sohbetin kuralları sunucudadır.
   */
  say(userId, raw) {
    const text = String(raw).replace(/\s+/g, ' ').trim().slice(0, CHAT.chars);
    const zone = this.zoneOf(userId);
    const now = performance.now();
    const last = this.chat.get(userId);
    if (!text || !zone || (last && now - last.at < CHAT.gap)) return false;
    const ttl = 7000 + text.length * 70;
    this.chat.set(userId, { text, at: now, until: now + ttl });
    this.awake.set(userId, now + CHAT.awake);
    this.dirty = true;
    // Uzaktan bakışta kare yalnız istenince çizilir: balon kapanınca tazele.
    setTimeout(() => { this.dirty = true; }, ttl + 20);
    setTimeout(() => { this.dirty = true; }, CHAT.awake + 20);
    return true;
  }

  /** Kamerayı bir kişiye götürür. */
  focusOn(userId, zoom = 2.6) {
    for (const [seat, p] of this.at) {
      if (p.user_id !== userId) continue;
      const [x, y] = P(seat.gx, seat.gy, seat.z);
      this.cam.z = Math.max(this.cam.z, zoom);
      this.cam.x = x;
      this.cam.y = y - 20;
      this._clamp();
      this.dirty = true;
      return true;
    }
    return false;
  }

  /** Kalabalık testinde salonu baştan kurdurur. */
  reset() {
    this.clusters = 0;
    this.room = null;
    this._planKey = '';
    this.seatOf.clear();
    this.chat.clear();
    this.awake.clear();
  }

  /**
   * Kişileri durumlarına göre yerleştirir: odak/duraklatan/bitiren masada,
   * moladaki kafede, bugün çalışıp ayrılan koltukta. Aynı kişi aynı koltukta
   * kalır; salon yalnız gerektiğinde büyür ya da küçülür.
   */
  setPeople(rows) {
    const desk = rows.filter((p) => p.state === 'focus' || p.state === 'paused' || p.state === 'done');
    const resting = rows.filter((p) => p.state === 'break');
    const idle = rows.filter((p) => p.state === 'idle');

    const need = Math.max(1, Math.ceil((desk.length + 2) / 8));
    let clusters = this.clusters;
    if (!clusters || desk.length > clusters * 8 || desk.length < clusters * 8 * 0.55) clusters = need;
    const plan = planRoom(clusters, resting.length, idle.length);
    const key = [clusters, plan.cafeTables, plan.lounges].join('|');
    const first = !this.room;
    if (key !== this._planKey) {
      if (clusters !== this.clusters) this.seatOf.clear();
      this._planKey = key;
      this.clusters = clusters;
      this.room = buildRoom(plan);
      this.layout = { X: this.room.X, Y: this.room.Y };
      // Masalar karışık dolsun: koltuk sırası tohumlu karıştırılır.
      const R = rng(99);
      this.deskOrder = this.room.desks.map((s) => [R(), s]).sort((a, b) => a[0] - b[0]).map(([, s]) => s);
    }

    const at = new Map();
    const assign = (list, seats, zone) => {
      const taken = new Set();
      const rest = [];
      for (const p of list) {
        const prev = this.seatOf.get(p.user_id);
        if (prev?.zone === zone && seats[prev.i] && !taken.has(prev.i)) {
          taken.add(prev.i);
          at.set(seats[prev.i], p);
        } else rest.push(p);
      }
      let i = 0;
      for (const p of rest) {
        while (i < seats.length && taken.has(i)) i++;
        if (i >= seats.length) break;
        taken.add(i);
        at.set(seats[i], p);
        this.seatOf.set(p.user_id, { zone, i });
      }
    };
    // "Yanıma otur" daveti: davet edilen, davet edenin masasındaki en yakın boş koltuğa.
    const near = desk.filter((p) => p.near);
    assign(desk.filter((p) => !p.near), this.deskOrder, 'desk');
    for (const p of near) {
      const host = [...at].find(([, q]) => q.user_id === p.near)?.[0];
      const free = this.deskOrder.map((seat, i) => [seat, i]).filter(([seat]) => !at.has(seat));
      if (!free.length) break;
      const d = ([seat]) => (host ? Math.hypot(seat.gx - host.gx, seat.gy - host.gy) : 0);
      const [seat, i] = host ? free.reduce((a, b) => (d(b) < d(a) ? b : a)) : free[0];
      at.set(seat, p);
      this.seatOf.set(p.user_id, { zone: 'desk', i });
    }
    assign(resting, this.room.breaks, 'break');
    assign(idle, this.room.sleeps, 'idle');
    this.at = at;
    this._arrivals();

    if (first) this.fit();
    else this._clamp();
    this.dirty = true;
    return {
      focus: rows.filter((p) => p.state === 'focus').length,
      break: resting.length,
      idle: idle.length,
      empty: this.room.desks.length - desk.length,
    };
  }

  /**
   * Salona yeni gelen ya da yer değiştiren (masadan kafeye) kişi yukarıdan
   * hoplayıp oturur. İlk açılışta herkes kısa aralıklarla iner: salon "dolar".
   */
  _arrivals() {
    const now = performance.now();
    const first = !this._seatNow.size;
    const next = new Map();
    for (const p of this.at.values()) {
      const s = this.seatOf.get(p.user_id);
      const key = s ? `${s.zone}:${s.i}` : '';
      next.set(p.user_id, key);
      if (this._seatNow.get(p.user_id) !== key) this._arrive.set(p.user_id, now + (first ? 120 + Math.random() * 1300 : 0));
    }
    this._seatNow = next;
  }

  /**
   * Kişinin o anki küçük hareketi: { dy (dünya px, + aşağı), sx, sy (alttan ölçek), alpha, hide, land }.
   * Hepsi kişiye özgü tohumla kayar; aynı anda baş sallayan iki kişi olmaz.
   */
  _motion(person) {
    if (this.reduced) return null;
    const now = this._t;
    const id = person.user_id;
    let dy = 0, sx = 1, sy = 1, alpha = 1, land = 0;
    const t0 = this._arrive.get(id);
    if (t0 !== undefined) {
      const u = (now - t0) / 700;
      if (u < 0) return { hide: true };
      if (u >= 1) this._arrive.delete(id);
      else if (u < 0.5) {
        const f = u / 0.5;
        dy = -16 * (1 - f * f); alpha = Math.min(1, f * 2.5); sy = 1.06; sx = 0.95;
      } else {
        const f = (u - 0.5) / 0.5;
        const sq = Math.sin(f * Math.PI) * (1 - f * 0.6);
        sy = 1 - 0.15 * sq; sx = 1 + 0.12 * sq; land = f;
      }
    }
    let h = 0;
    for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
    h = (h % 1000) / 1000;
    const t = now / 1000 + h * 60;
    const breath = Math.sin(t * 1.7);
    sy *= 1 + 0.02 * breath; sx *= 1 - 0.01 * breath;
    if (person.state === 'focus') {
      // Yazarken iki kısa baş sallama; ara sıra gerinme.
      const c = t % (5 + h * 6);
      if (c < 0.8) dy += Math.abs(Math.sin((c / 0.8) * Math.PI * 2)) * 1.2;
      const d = t % (29 + h * 19);
      if (d < 1.2) { const f = Math.sin((d / 1.2) * Math.PI); sy *= 1 + 0.08 * f; sx *= 1 - 0.035 * f; dy -= 1.5 * f; }
    } else if (person.state === 'break') {
      const c = t % (6 + h * 5);   // kahvesinden bir yudum
      if (c < 1.3) dy -= Math.sin((c / 1.3) * Math.PI) * 1.8;
    } else if (person.state === 'done') {
      const c = t % (3.5 + h * 2);   // bitirdi: sevinçle zıplar
      if (c < 0.45) { const f = Math.sin((c / 0.45) * Math.PI); dy -= 3.2 * f; sy *= 1 + 0.05 * f; }
    }
    return { dy, sx, sy, alpha, land };
  }

  /** İnişte ayakların çevresinde kısa bir toz bulutu. */
  _puff(x, y, f) {
    const { ctx } = this;
    ctx.save();
    ctx.fillStyle = `rgba(255,250,235,${0.75 * (1 - f)})`;
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * (0.05 + i * 0.225);
      const r = 3 + f * 7;
      ctx.beginPath(); ctx.arc(x - Math.cos(a) * r, y - Math.sin(a) * r * 0.35, 1.3 + f * 1.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  /** Sıcak içeceğin buharı: yükselip kıvrılan, sönen iki ince iz. */
  _steam(gx, gy, z, seed = 0) {
    if (this.reduced) return;
    const { ctx } = this;
    const [x, y] = P(gx, gy, z);
    const t = this._t / 1000 + seed * 3.7;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineWidth = 0.8;
    for (let i = 0; i < 2; i++) {
      const u = (t * 0.4 + i * 0.5) % 1;
      ctx.strokeStyle = `rgba(255,255,255,${Math.sin(u * Math.PI) * 0.8})`;
      ctx.beginPath();
      for (let k = 0; k <= 6; k++) {
        const q = k / 6;
        const py = y - 1 - u * 7 - q * 4.5;
        const px = x + (i ? 0.7 : -0.6) + Math.sin(q * 5 + t * 2.2 + i * 2) * (0.4 + q) * 0.9;
        if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Gündüz pencereden giren ışıkta süzülen toz zerreleri. */
  _motes(room) {
    if (this.reduced || this.amb.lamp > 0.55) return;
    const { ctx } = this;
    const t = this._t / 1000;
    const day = 1 - this.amb.lamp / 0.55;
    ctx.save();
    let n = 0;
    for (const [name, , gy] of room.wall) {
      if (name !== 'pencere') continue;
      for (let i = 0; i < 9; i++, n++) {
        const r = (k) => { const v = Math.sin(n * 91.7 + k * 13.3) * 43758.5; return v - Math.floor(v); };
        const gx = 0.5 + r(1) * 2.6 + Math.sin(t * 0.21 + n) * 0.25;
        const yy = gy + r(2) * 2.6 - 1.3;
        const z = 8 + ((r(3) * 60 + t * (1.4 + r(4) * 1.4)) % 62);
        const [x, y] = P(gx, yy, z);
        const a = (0.35 + 0.45 * Math.sin(t * 1.3 + n * 2.1) ** 2) * day;
        ctx.fillStyle = `rgba(255,244,210,${a})`;
        ctx.beginPath(); ctx.arc(x, y, 0.55 + r(5) * 0.4, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  worldBounds() {
    const { X, Y } = this.layout;
    return { x0: -Y * TW / 2 - 12, x1: (X + NICHE) * TW / 2 + 12, y0: -WH - 16, y1: (X + Y) * TH / 2 + 14 };
  }

  /** `cut`: yalnız görselin bu sütundan (görsel pikseli) sağını çizer; koltuk arkalığını kişinin üstüne bindirmek için. */
  _thing(name, gx, gy, z = 0, scale = 1, flip = false, cut = 0) {
    const m = this.oda.meta[name];
    const [x, y] = P(gx, gy, z);
    const s = m.s / scale;
    const { ctx } = this;
    const img = this.oda.images[name];
    const sw = m.w - cut;
    if (!flip) {
      ctx.drawImage(img, cut, 0, sw, m.h, x + (cut - m.ax) / s, y - m.ay / s, sw / s, m.h / s);
      return;
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(-1, 1);
    ctx.drawImage(img, cut, 0, sw, m.h, (cut - m.ax) / s, -m.ay / s, sw / s, m.h / s);
    ctx.restore();
  }

  /**
   * Sırtı dönük oturan kişi: koltuk (oturak) önce, kişi oturağın ÜSTÜNE, sonra arkalık ve
   * ön bacak kişinin üstüne. Eskiden koltuğun tamamı kişinin üstüne çizildiği için oturak
   * kişiyi örtüyor, kişi koltuğun arkasında kalıyordu. `BACK_CUT`: arkalığın sol direğinin
   * başladığı sütun (sandalye_yakin.webp pikseli).
   */
  _backSeat(s, p, view, lift, flip, pose = '') {
    this._thing('sandalye_yakin', s.gx, s.gy, SEAT_Z, 1, flip);
    if (p) this._sit(s, p, view, lift, pose, flip ? -BACK_X : BACK_X);
    if (p) this._thing('sandalye_yakin', s.gx, s.gy, SEAT_Z, 1, flip, BACK_CUT);
  }

  /** Duraklatan: saydam değil soluk. Süzgeç her karede değil bir kez uygulanır. */
  _faded(canvas) {
    let out = this._paused.get(canvas);
    if (!out) {
      out = document.createElement('canvas');
      out.width = canvas.width; out.height = canvas.height;
      const g = out.getContext('2d');
      g.filter = 'saturate(0.4) brightness(1.06)';
      g.drawImage(canvas, 0, 0);
      this._paused.set(canvas, out);
    }
    return out;
  }

  /** `view` görsel açısı; `lift` oturma noktasının görseldeki yeri (boy oranı). */
  _sit(seat, person, view, lift, pose = '', backX = null) {
    const r = composePomi(this.chars, person.pomicon, view, this.bodies, pose);
    const k = CHAR_H / 300;
    const [px, py] = P(seat.gx, seat.gy, seat.z);
    const mo = person.state === 'paused' ? null : this._motion(person);
    if (mo?.hide) return;
    const w = r.canvas.width * k, h = r.canvas.height * k;
    let x, y;
    if (backX === null) {
      x = px - r.cx * k;
      y = py - (r.pad + r.h * lift) * k;
    } else {
      // Sırtı dönük: her türün kendi gövde çekirdeği arkalığın ortasına ve oturağa oturur.
      const core = bodyCore(r.body);
      x = px + backX - (r.ox + core.cx) * k;
      y = py + (BACK_SINK - r.oy - core.bottom) * k;
    }
    const img = person.state === 'paused' ? this._faded(r.canvas) : r.canvas;
    if (!mo) this.ctx.drawImage(img, x, y, w, h);
    else {
      // Ölçek gövdenin altından: nefes alırken oturduğu yerden kalkmaz.
      const { ctx } = this;
      const bx = x + w / 2, by = y + h;
      if (mo.land) this._puff(px, py + 1, mo.land);
      ctx.save();
      ctx.globalAlpha = mo.alpha;
      ctx.translate(bx, by + mo.dy);
      ctx.scale(mo.sx, mo.sy);
      ctx.drawImage(img, x - bx, y - by, w, h);
      ctx.restore();
    }
    this._target(person, seat, x + w * 0.15, y + (h * r.pad) / r.canvas.height, x + w * 0.85, y + h);
  }

  _sleep(seat) {
    const person = this.at.get(seat);
    if (!person) return;
    // Yazan biri uyuyor görünmesin: bir süre doğrulup kahvesini alır.
    if ((this.awake.get(person.user_id) ?? 0) > performance.now()) {
      this._sit(seat, person, 0, 0.82, 'mola');
      return;
    }
    const img = composeSleep(this.chars, person.pomicon, this.bodies);
    if (!img) {
      // Yatma görseli olmayan tür: oturarak uyuklar.
      this._sit(seat, person, 0, 0.82, 'doze');
      const [zx, zy] = P(seat.gx, seat.gy, seat.z);
      this._zzz.push([zx + 7, zy - 26, seat.gx]);
      return;
    }
    const w = 33, h = (img.height / img.width) * w;
    const [px, py] = P(seat.gx, seat.gy, seat.z);
    const breathe = this.reduced ? 0 : Math.sin(this._t / 1100 + seat.gx) * 0.6;
    const x = px - w / 2, y = py - h * 0.78;
    const mo = this._motion(person);
    if (mo?.hide) return;
    this.ctx.save();
    this.ctx.globalAlpha = mo?.alpha ?? 1;
    this.ctx.drawImage(img, x, y - breathe + Math.min(0, mo?.dy ?? 0) * 0.5, w, h + breathe);
    this.ctx.restore();
    this._target(person, seat, x, y, x + w, y + h);
    this._zzz.push([x + w * 0.62, y + 4, seat.gx]);
  }

  _target(person, seat, x0, y0, x1, y1) {
    const [s0x, s0y] = this.toScreen(x0, y0);
    const [s1x, s1y] = this.toScreen(x1, y1);
    this._hits.push({ x0: s0x, y0: s0y, x1: s1x, y1: s1y, target: { person, seat } });
    this._labels.push({ person, seat, sx: (s0x + s1x) / 2, sy: s0y });
  }

  /** Boş masa koltuğu: üzerine gelince parlayan davet. */
  _empty(seat) {
    const [bx, by] = P(seat.gx, seat.gy, seat.z);
    const [s0x, s0y] = this.toScreen(bx - 9, by - 18);
    const [s1x, s1y] = this.toScreen(bx + 9, by + 4);
    this._hits.unshift({ x0: s0x, y0: s0y, x1: s1x, y1: s1y, target: { seat, empty: true } });
    if (this.hover?.seat !== seat && this.selected?.seat !== seat) return;
    const { ctx } = this;
    ctx.save();
    ctx.translate(bx, by - 2); ctx.scale(1, 0.5);
    ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(47,185,155,0.45)'; ctx.fill();
    ctx.strokeStyle = '#2FB99B'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }

  _draw(t) {
    const { ctx, dpr, cam } = this;
    if (!this.room) return;
    // Uzaktan bakarken nefes hareketi görünmez: yalnız bir şey değişince çiz.
    if (!this.dirty && !this._animating) return;
    this._t = this.reduced ? 0 : t;
    this.amb = ambientAt(new Date(), this.params);
    // Uzakta küçük hareketler için ~7 fps yeter; yakında ~10 fps.
    this.frameGap = cam.z < 1.6 ? 140 : 100;
    // Odanın dışı da günün rengine hafifçe döner.
    const backdrop = rgb(this.amb.top.map((v, i) => [43, 38, 69][i] * 0.78 + v * 0.22));
    if (backdrop !== this._backdrop) this.cv.style.background = this._backdrop = backdrop;
    this._lights = [];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.cv.width, this.cv.height);
    const z = cam.z * dpr;
    ctx.setTransform(z, 0, 0, z, (this.w / 2 - cam.x * cam.z) * dpr, (this.h / 2 - cam.y * cam.z) * dpr);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = cam.z < 1.6 ? 'medium' : 'high';
    ctx.lineJoin = 'round';

    const room = this.room;
    this._hits = []; this._labels = []; this._zzz = [];
    this._shell(room);
    let pane = 0;
    for (const [name, gx, gy, zz] of room.wall) {
      if (name === 'pencere') this._window(gx, gy, zz, pane++ % 2);
      else if (this.hasBoard && name === 'pano' && room.board?.gx === gx) this._board(room.board);
      else this._thing(name, gx, gy, zz);
      if (name === 'duvar_saati') this._clock(gx, gy, zz);
    }
    this._garland(room);
    // Halılar zemindir: bütün eşyalardan önce serilir.
    for (const [name, gx, gy, flip, scale] of room.rugs) this._thing(name, gx, gy, 0, scale, flip);

    // Görünmeyen grupları atla (büyük salonda yakınlaşınca çoğu ekran dışı).
    const [vx0, vy0] = this.toWorld(-20, -20);
    const [vx1, vy1] = this.toWorld(this.w + 20, this.h + 20);
    const visible = ([x0, y0, x1, y1]) => (x1 - y0) * TW / 2 >= vx0 && (x0 - y1) * TW / 2 <= vx1
      && (x1 + y1) * TH / 2 >= vy0 && (x0 + y0) * TH / 2 - 60 <= vy1;

    for (const g of room.groups) {
      if (!visible(g.box)) continue;
      if (g.kind === 'desk') this._deskGroup(g);
      else if (g.kind === 'counter') this._counter(g);
      else if (g.kind === 'cafe') this._cafeTable(g);
      else if (g.kind === 'lounge') this._lounge(g);
      else for (const [name, gx, gy, z2, flip] of g.items) this._thing(name, gx, gy, z2, 1, flip);
    }
    this.hits = this._hits;
    this._motes(room);
    this._relight();

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (cam.z >= 1.2) {
      for (const [zx, zy, seed] of this._zzz) {
        const [sx, sy] = this.toScreen(zx, zy);
        this._drawZzz(ctx, sx, sy, this._t, seed);
      }
    }
    const far = [];
    for (const l of this._labels) {
      const strong = l.person.me || this.hover?.person === l.person || this.selected?.person === l.person;
      if (l.person.state === 'done' && cam.z >= 1.6) this._drawSparkle(ctx, l.sx, l.sy, this._t);
      l.tag = strong || (this.showNames && cam.z >= 2.1);
      if (!l.tag) { if (this.showNames) far.push(l); continue; }
      const left = l.person.state === 'focus' && l.person.ends_at
        ? `${Math.max(0, Math.ceil((Date.parse(l.person.ends_at) - Date.now()) / 60000))} ${this.text.min}` : null;
      this._drawTag(ctx, l.sx, l.sy - 2, l.person, strong || cam.z >= 3 ? left : null, strong);
    }
    this._farNames(far);
    this._bubbles();
  }

  /** Uzak bakışta adlar: küçük etiket; çakışırsa bir iki basamak yukarı kayar, yer yoksa atlanır. */
  _farNames(labels) {
    if (!labels.length) return;
    const { ctx } = this;
    ctx.save();
    ctx.font = '600 9.5px "DM Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const placed = this._labels.filter((l) => l.tag).map((l) => ({ x0: l.sx - 34, x1: l.sx + 34, y0: l.sy - 22, y1: l.sy }));
    for (const l of [...labels].sort((a, b) => b.sy - a.sy)) {
      if (l.sx < 0 || l.sx > this.w || l.sy < 0 || l.sy > this.h + 20) continue;
      const w = ctx.measureText(l.person.username).width + 7;
      for (const dy of [0, -12.5, -25]) {
        const box = { x0: l.sx - w / 2, x1: l.sx + w / 2, y0: l.sy - 11 + dy, y1: l.sy + 1 + dy };
        if (placed.some((r) => box.x0 < r.x1 && box.x1 > r.x0 && box.y0 < r.y1 && box.y1 > r.y0)) continue;
        placed.push(box);
        ctx.fillStyle = 'rgba(39,34,61,0.82)';
        ctx.beginPath(); ctx.roundRect(box.x0, box.y0, w, 12, 4); ctx.fill();
        ctx.fillStyle = '#FFFDF6';
        ctx.fillText(l.person.username, l.sx, box.y0 + 6.5);
        break;
      }
    }
    ctx.restore();
  }

  /** Konuşma balonları, ekran uzayında; en yeni mesaj en üstte çizilir. */
  _bubbles() {
    // Odak modu: ziyaretçinin kendi seansı sürerken sohbet balonu çizilmez.
    if (this.quiet) return;
    const { ctx } = this;
    const now = performance.now();
    const open = [];
    for (const l of this._labels) {
      const msg = this.chat.get(l.person.user_id);
      if (!msg || msg.until <= now) continue;
      if (l.sx < 0 || l.sx > this.w || l.sy < 0 || l.sy > this.h + 40) continue;
      open.push({ l, msg });
    }
    open.sort((a, b) => b.msg.at - a.msg.at);
    ctx.save();
    ctx.font = '600 12px "DM Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 1.5;

    // En yeni balon Pomi'sinin hemen üstünde durur; eskiler çakışırsa yukarı
    // kayar. "sen" etiketi de engel sayılır, üstü kapanmasın.
    const taken = this._labels.filter((l) => l.person.me).map((l) => ({ x0: l.sx - 34, x1: l.sx + 34, top: l.sy - 22, bottom: l.sy }));
    const placed = [];
    for (const { l, msg } of open.slice(0, CHAT.shown)) {
      msg.lines ??= this._wrap(msg.text);
      const w = Math.ceil(Math.max(...msg.lines.map((t) => ctx.measureText(t).width))) + 18;
      const h = msg.lines.length * 15 + 9;
      const x = Math.min(this.w - w / 2 - 4, Math.max(w / 2 + 4, l.sx));
      // Üst kenara yakınsa balon kesilmesin diye Pomi'nin üstüne biner.
      let bottom = Math.max(h + 4, l.sy - (l.tag ? 24 : 4) - 6);
      for (let tries = 0; tries < 8; tries++) {
        const hit = taken.find((r) => x - w / 2 < r.x1 && x + w / 2 > r.x0 && bottom - h < r.bottom && bottom > r.top);
        if (!hit) break;
        bottom = hit.top - 8;
      }
      taken.push({ x0: x - w / 2, x1: x + w / 2, top: bottom - h, bottom });
      placed.push({ x, w, h, bottom, tip: Math.min(x + w / 2 - 12, Math.max(x - w / 2 + 12, l.sx)), lines: msg.lines });
    }
    for (const { x, w, h, bottom, tip, lines } of placed.reverse()) {
      const top = bottom - h;
      ctx.beginPath();
      ctx.roundRect(x - w / 2, top, w, h, 9);
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#27223D';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(tip - 5, bottom - 0.5);
      ctx.lineTo(tip, bottom + 6);
      ctx.lineTo(tip + 5, bottom - 0.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(tip - 4.2, bottom - 1.8, 8.4, 2);
      ctx.fillStyle = '#27223D';
      lines.forEach((t, i) => ctx.fillText(t, x, top + 12.5 + i * 15));
    }
    ctx.restore();
  }

  /** Metni balon genişliğine böler; sığmayanı üç noktayla keser. */
  _wrap(text) {
    const fits = (t) => this.ctx.measureText(t).width <= CHAT.width;
    const lines = [''];
    for (let word of text.split(' ')) {
      const joined = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;
      if (fits(joined)) { lines[lines.length - 1] = joined; continue; }
      if (lines.at(-1)) lines.push('');
      // tek başına sığmayan uzun kelime harf harf bölünür
      for (const ch of word) {
        if (!fits(lines.at(-1) + ch)) lines.push('');
        lines[lines.length - 1] += ch;
      }
    }
    if (lines.length <= CHAT.lines) return lines;
    const cut = lines.slice(0, CHAT.lines);
    cut[CHAT.lines - 1] = `${cut[CHAT.lines - 1].slice(0, -1)}…`;
    return cut;
  }

  _deskGroup({ f, ox, seats }) {
    // Yatay bölümde eşyalar aynalanır, Pomi'ler öbür açılarından çizilir.
    const [farView, nearView] = f.rot ? [1, 2] : [0, 3];
    for (const t of [0, 1]) {
      const mine = seats.filter((s) => s.table === t);
      const far = mine.filter((s) => s.far), near = mine.filter((s) => !s.far);
      for (const s of far) {
        this._thing('sandalye_uzak', s.gx, s.gy, SEAT_Z, 1, f.rot);
        const p = this.at.get(s);
        if (p) this._sit(s, p, farView, 0.82); else this._empty(s);
      }
      this._thing('masa', ...f.at(ox, 0.5 + t * 4.5), TABLE.z, 1, f.rot);
      this._tableTop(f, ox, 0.5 + t * 4.5, t, mine);
      for (const s of near) {
        const p = this.at.get(s);
        if (p) this._backSeat(s, p, nearView, 0.86, f.rot);
        else { this._empty(s); this._thing('sandalye_yakin', s.gx, s.gy, SEAT_Z, 1, f.rot); }
      }
    }
  }

  /** Masa üstü: her dolu koltuğun önüne eşyası, ortaya lamba. Konumlar yerel. */
  _tableTop(f, ox, oy, table, mine) {
    const items = [];
    const put = (name, x, y, glow = false) => items.push({ name, x, y, glow });
    const kit = ['kitap_acik', 'laptop', 'kitap_acik', 'kitaplar', 'laptop', 'kitap_acik', 'laptop', 'kitap_acik'];
    for (const s of mine) {
      if (!this.at.has(s)) continue;
      const i = s.local;
      const x = s.far ? ox + 0.48 : ox + TABLE.w - 0.48;
      const y = oy + (i % 2 ? 3.05 : 1.15);
      put(kit[i] === 'laptop' ? (s.far ? 'laptop_uzak' : 'laptop_yakin') : kit[i], x, y);
      if (i % 3 === 0) put('kupa', x + (s.far ? 0.15 : -0.15), y + 0.75);
      if (i % 4 === 1) put('kalemlik', x, y - 0.75);
      if (i === 6) put('kalem_kutusu', x + 0.1, y + 0.8);
    }
    put('lamba', ox + TABLE.w / 2, oy + 2.1, true);
    if (table === 0) put('calar_saat', ox + 1.1, oy + 0.35);
    else put('kitaplar', ox + 0.75, oy + 3.75);
    items.sort((a, b) => (a.x + a.y) - (b.x + b.y));
    for (const it of items) {
      const [gx, gy] = f.at(it.x, it.y);
      if (it.glow) {
        const at = f.at(it.x + 0.35, it.y + 0.1);
        this._glow(...at, TABLE.z);
        this._light(...at, TABLE.z, 62, '255,192,112', 1, 0.62);
        this._light(...f.at(it.x, it.y), TABLE.z + 16, 15, '255,222,150', 1, 1, 0.55);
      }
      if (it.name.startsWith('laptop')) this._light(gx, gy, TABLE.z + 6, 13, '150,205,255', 0.8, 1, 0.14);
      this._thing(it.name, gx, gy, TABLE.z, 1, f.rot);
      if (it.name === 'kupa') this._steam(gx, gy, TABLE.z + 5, gx + gy);
    }
  }

  /** Pano notlarını verir (en yeni sonda) ve sahneyi yeniler. */
  setNotes(list) {
    this.notes = list;
    this.dirty = true;
  }

  /** Kamerayı panoya götürür; notlar yakından okunur. */
  focusBoard() {
    const b = this.room?.board;
    if (!b) return;
    const [x, y] = P(b.gx + 0.7, b.gy, b.z + 16);
    this.cam.x = x; this.cam.y = y; this.cam.z = 3.2;
    this._clamp();
    this.dirty = true;
  }

  /**
   * Not panosu: görseldeki hazır notlar mantarla örtülür, yerine gerçek notlar
   * çizilir. Pano düzlemi izometrik eğik olduğundan notlar 40×30'luk yerel bir
   * koordinatta çizilip afin dönüşümle panoya yatırılır. Yakınlaşınca yazı okunur.
   */
  _board(b) {
    const { ctx } = this;
    this._thing('pano', b.gx, b.gy, b.z);
    const m = this.oda.meta.pano;
    const [ox, oy] = P(b.gx, b.gy, b.z);
    const at = (px, py) => [ox + (px - m.ax) / m.s, oy + (py - m.ay) / m.s];
    // Mantar yüzeyin köşeleri (esya/pano.webp pikseli).
    const TL = at(18, 28), TR = at(193, 112), BR = at(190, 258), BL = at(16, 178);
    const W = 40, H = 30;
    ctx.save();
    ctx.beginPath(); ctx.moveTo(...TL); ctx.lineTo(...TR); ctx.lineTo(...BR); ctx.lineTo(...BL); ctx.closePath();
    ctx.fillStyle = '#C8935C'; ctx.fill();
    ctx.clip();
    ctx.transform((TR[0] - TL[0]) / W, (TR[1] - TL[1]) / W, (BL[0] - TL[0]) / H, (BL[1] - TL[1]) / H, TL[0], TL[1]);
    const hash = (a, c) => { const v = Math.sin(a * 127.1 + c * 311.7) * 43758.5453; return v - Math.floor(v); };
    ctx.fillStyle = 'rgba(120,76,40,0.35)';
    for (let i = 0; i < 46; i++) ctx.fillRect(hash(i, 1) * W, hash(i, 2) * H, 0.5, 0.5);
    ctx.fillStyle = 'rgba(255,225,170,0.4)';
    for (let i = 0; i < 30; i++) ctx.fillRect(hash(i, 3) * W, hash(i, 4) * H, 0.4, 0.4);

    const COLORS = ['#FFE27A', '#8FD3F4', '#FF9EBB', '#A8E6A1', '#FFFFFF', '#FFC27A'];
    const shown = this.notes.slice(-12);
    const readable = this.cam.z >= 2.6;
    shown.forEach((n, i) => {
      const col = i % 4, row = Math.floor(i / 4);
      const j = hash(n.id, 5), k = hash(n.id, 6);
      const x = 1.6 + col * 9.7 + (j - 0.5) * 1.2, y = 1.4 + row * 9.4 + (k - 0.5) * 1.2;
      ctx.save();
      ctx.translate(x + 4.3, y + 4.3);
      ctx.rotate((hash(n.id, 7) - 0.5) * 0.18);
      ctx.fillStyle = 'rgba(70,40,20,0.28)'; ctx.fillRect(-4.3 + 0.5, -4.3 + 0.7, 8.6, 8.6);
      ctx.fillStyle = n.color ?? COLORS[Math.floor(hash(n.id, 8) * COLORS.length)];
      ctx.fillRect(-4.3, -4.3, 8.6, 8.6);
      ctx.fillStyle = '#E8455B'; ctx.beginPath(); ctx.arc(0, -3.5, 0.75, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3A2F45';
      if (readable) {
        ctx.font = '600 1.55px "DM Sans", system-ui, sans-serif';
        ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        const words = String(n.text).split(/\s+/); let line = '', ly = -2.4, shownLines = 0;
        for (const w of words) {
          const t = line ? `${line} ${w}` : w;
          if (ctx.measureText(t).width > 7.4 && line) {
            ctx.fillText(line, -3.7, ly); ly += 1.9; line = w; shownLines++;
            if (shownLines >= 3) { line = ''; break; }
          } else line = t;
        }
        if (line && shownLines < 4) ctx.fillText(line, -3.7, ly);
      } else {
        for (let l = 0; l < 3; l++) ctx.fillRect(-3.4, -2 + l * 2, 5.4 + hash(n.id, 9 + l) * 1.6, 0.5);
      }
      ctx.restore();
    });
    if (!shown.length) {
      ctx.fillStyle = 'rgba(70,40,20,0.55)'; ctx.font = '600 2.4px "DM Sans", system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.fillText(this.text.empty ?? '', W / 2, H / 2);
    }
    ctx.restore();

    // Tıklanabilir alan + üstüne gelince vurgu.
    const xs = [TL, TR, BR, BL].map((p) => p[0]), ys = [TL, TR, BR, BL].map((p) => p[1]);
    const [s0x, s0y] = this.toScreen(Math.min(...xs), Math.min(...ys));
    const [s1x, s1y] = this.toScreen(Math.max(...xs), Math.max(...ys));
    this._hits.push({ x0: s0x, y0: s0y, x1: s1x, y1: s1y, target: { board: true } });
    if (this.hover?.board) {
      ctx.save();
      ctx.strokeStyle = '#2FB99B'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(...TL); ctx.lineTo(...TR); ctx.lineTo(...BR); ctx.lineTo(...BL); ctx.closePath(); ctx.stroke();
      ctx.restore();
    }
  }

  /** Sol duvardaki pencere: cam, saate ve mevsime göre canlı manzara (ortam.js). */
  _window(gx, gy, z, index) {
    const m = this.oda.meta.pencere;
    const [x, y] = P(gx, gy, z);
    const art = this.windows.render(this.amb, index, this._t / 1000);
    this.ctx.drawImage(art, x - m.ax / m.s, y - m.ay / m.s, m.w / m.s, m.h / m.s);
  }

  /**
   * Işık kaynağı: karanlıkta çevresini aydınlatır (`_relight`). `halo` > 0 ise
   * ayrıca parıltı yayar (ampul, mum, ekran).
   */
  _light(gx, gy, z, r, color, power = 1, squash = 0.6, halo = 0) {
    const [x, y] = P(gx, gy, z);
    this._lights.push({ x, y, r, color, power, squash, halo });
  }

  /**
   * Gece: odayı ortam rengiyle çarpar, lambaların çevresini açık bırakır. Işık
   * haritası yarı çözünürlükte hazırlanır ve sahnenin saydamlığıyla kırpılır,
   * yoksa odanın dışındaki zemin de boyanır.
   */
  _relight() {
    const { ctx, cam, dpr, amb } = this;
    if (amb.room.every((v) => v > 251) || !this.cv.width || !this.cv.height) return;
    const map = this._lightMap;
    const w = Math.ceil(this.cv.width / 2), h = Math.ceil(this.cv.height / 2);
    if (map.width !== w || map.height !== h) { map.width = w; map.height = h; }
    const g = map.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = rgb(amb.room);
    g.fillRect(0, 0, w, h);

    const z = (cam.z * dpr) / 2;
    const ox = ((this.w / 2 - cam.x * cam.z) * dpr) / 2, oy = ((this.h / 2 - cam.y * cam.z) * dpr) / 2;
    g.setTransform(z, 0, 0, z, ox, oy);
    // Pencereler kendi gökyüzünü gösterir; karartılmaz.
    g.fillStyle = 'rgba(255,255,255,0.9)';
    const m = this.oda.meta.pencere;
    for (const [name, gx, gy, zz] of this.room.wall) {
      if (name !== 'pencere') continue;
      const [x, y] = P(gx, gy, zz);
      const pw = m.w / m.s, ph = 409 / m.s;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + pw, y - pw / 2); g.lineTo(x + pw, y - pw / 2 - ph); g.lineTo(x, y - ph); g.fill();
    }

    const pool = (target, l, radius, alpha) => {
      target.save();
      target.translate(l.x, l.y);
      target.scale(1, l.squash);
      const grad = target.createRadialGradient(0, 0, 0, 0, 0, radius);
      grad.addColorStop(0, `rgba(${l.color},${alpha})`);
      grad.addColorStop(0.45, `rgba(${l.color},${alpha * 0.55})`);
      grad.addColorStop(1, `rgba(${l.color},0)`);
      target.fillStyle = grad;
      target.fillRect(-radius, -radius, radius * 2, radius * 2);
      target.restore();
    };
    g.globalCompositeOperation = 'lighter';
    for (const l of this._lights) pool(g, l, l.r, l.power * amb.lamp * 0.62);
    g.globalCompositeOperation = 'destination-in';
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(this.cv, 0, 0, w, h);

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(map, 0, 0, this.cv.width, this.cv.height);
    ctx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const l of this._lights) if (l.halo) pool(ctx, l, l.r * 0.85, l.halo * amb.lamp * 0.55);
    ctx.restore();
  }

  /** Masa mumu: gündüz sönük, akşam titreyerek yanar. */
  _candle(gx, gy, z) {
    const { ctx } = this;
    const [x, y] = P(gx, gy, z);
    ctx.fillStyle = '#FFF4DE'; ctx.strokeStyle = '#6B4333'; ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.roundRect(x - 1.8, y - 5, 3.6, 5, 0.8); ctx.fill(); ctx.stroke();
    if (this.amb.lamp < 0.4) return;
    const flicker = this.reduced ? 1 : 1 + Math.sin(this._t / 130 + gx * 7) * 0.12;
    ctx.fillStyle = '#FFB43D';
    ctx.beginPath(); ctx.ellipse(x, y - 7.2, 1.2, 2.2 * flicker, 0, 0, Math.PI * 2); ctx.fill();
    this._light(gx, gy, z + 7, 26 * flicker, '255,180,90', 0.9, 0.7, 0.55);
  }

  /** Duvar saati ziyaretçinin saatini gösterir: görseldeki hazır kollar örtülür. */
  _clock(gx, gy, z) {
    const { ctx } = this;
    const [x, y] = P(gx, gy, z);
    const { hour } = this.amb;
    ctx.save();
    ctx.translate(x, y);
    ctx.transform(1, 0.5, 0, 1, 0, 0);
    ctx.fillStyle = '#FBF3DC';
    ctx.beginPath(); ctx.arc(0, 0, 4.7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#27223D'; ctx.lineCap = 'round';
    for (const [turn, len, width] of [[(hour % 12) / 12, 2.7, 1], [hour % 1, 4, 0.7]]) {
      const a = turn * Math.PI * 2;
      ctx.lineWidth = width;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a) * len, -Math.cos(a) * len); ctx.stroke();
    }
    // Saniye kolu: salonun "şu an" olduğunu en sessiz anlatan şey.
    const sec = (Date.now() / 1000) % 60;
    const sa = (this.reduced ? Math.floor(sec) : sec) / 60 * Math.PI * 2;
    ctx.strokeStyle = '#E8455B'; ctx.lineWidth = 0.35;
    ctx.beginPath(); ctx.moveTo(-Math.sin(sa) * 0.9, Math.cos(sa) * 0.9); ctx.lineTo(Math.sin(sa) * 4.2, -Math.cos(sa) * 4.2); ctx.stroke();
    ctx.fillStyle = '#E8455B';
    ctx.beginPath(); ctx.arc(0, 0, 0.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  /**
   * Duvar üstünde mevsim süsü: kışın ampullü çam girlandı, ilkbaharda çiçek,
   * yazın bayrak, sonbaharda kuru yaprak.
   */
  _garland({ Y, cx }) {
    const { ctx } = this;
    const { season } = this.amb;
    const Z = WH - 4, SPAN = 2.6;
    const runs = [
      { len: Y - 0.2, at: (d) => [0, d] },
      { len: cx - 0.2, at: (d) => [d, 0] },
      { len: CAFE_W - 0.2, at: (d) => [cx + d, -NICHE] },
    ];
    const bulbs = ['#FF5B6E', '#FFC23D', '#2FB99B', '#4FA3E3'];
    let n = 0;
    ctx.save();
    for (const { len, at } of runs) {
      const count = Math.max(1, Math.round(len / SPAN)), span = len / count;
      for (let i = 0; i < count; i++) {
        const point = (k) => P(...at((i + k) * span), Z - Math.sin(Math.PI * k) * 8);
        ctx.strokeStyle = season === 'winter' ? '#3E6B4C' : season === 'summer' ? '#8A5A34' : '#7A8A4A';
        ctx.lineWidth = season === 'winter' ? 2.6 : 0.9;
        ctx.beginPath(); ctx.moveTo(...point(0));
        for (let k = 1; k <= 8; k++) ctx.lineTo(...point(k / 8));
        ctx.stroke();
        for (let k = 1; k <= 5; k++, n++) {
          const [x, y] = point(k / 6);
          if (season === 'summer') {
            ctx.fillStyle = bulbs[n % bulbs.length];
            ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x + 3, y); ctx.lineTo(x, y + 7); ctx.fill();
          } else if (season === 'spring') {
            ctx.fillStyle = n % 3 ? '#FFB3C9' : '#FFF3F7';
            for (let p = 0; p < 5; p++) {
              ctx.beginPath(); ctx.arc(x + Math.cos(p * 1.257) * 2, y + 1 + Math.sin(p * 1.257) * 2, 1.6, 0, Math.PI * 2); ctx.fill();
            }
            ctx.fillStyle = '#FFC23D';
            ctx.beginPath(); ctx.arc(x, y + 1, 1.2, 0, Math.PI * 2); ctx.fill();
          } else if (season === 'autumn') {
            ctx.fillStyle = ['#D9682E', '#E8A72E', '#B4462C'][n % 3];
            ctx.beginPath(); ctx.ellipse(x, y + 2.5, 2.2, 3.8, (n % 2 ? 0.6 : -0.6), 0, Math.PI * 2); ctx.fill();
          } else {
            const color = bulbs[n % bulbs.length];
            const twinkle = this.reduced ? 1 : 0.75 + Math.sin(this._t / 420 + n * 1.9) * 0.25;
            ctx.fillStyle = color;
            ctx.beginPath(); ctx.arc(x, y + 3, 1.9, 0, Math.PI * 2); ctx.fill();
            if (this.amb.lamp > 0.3) {
              const [r, g, b] = [1, 3, 5].map((s) => parseInt(color.slice(s, s + 2), 16));
              this._lights.push({ x, y: y + 3, r: 8, color: `${r},${g},${b}`, power: twinkle * 0.8, squash: 1, halo: 0.32 * twinkle });
            }
          }
        }
      }
    }
    ctx.restore();
  }

  _glow(gx, gy, z) {
    const { ctx } = this;
    const [x, y] = P(gx, gy, z);
    ctx.save();
    ctx.translate(x, y); ctx.scale(1, 0.5);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 22);
    g.addColorStop(0, `rgba(255,226,140,${0.25 + this.amb.lamp * 0.55})`);
    g.addColorStop(1, 'rgba(255,226,140,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  _counter({ cx, bx, barista, stools }) {
    const back = -NICHE;       // nişin arka duvarı
    this._sideWall(cx);
    this._thing('sebil', cx + 0.65, -2.1);   // ada duvara yaslandığı için tezgâhın arkasında
    this._thing('kutu', cx + 0.75, 0.3);
    this._thing('mutfak', bx + 0.45, back + 0.95);
    // Nişin sağ köşesi: kavanoz rafı, çekirdek keseleri, kahve ağacı.
    this._thing('kavanoz_rafi', cx + CAFE_W - 0.9, back + 0.8);
    this._thing('kese', cx + CAFE_W - 0.8, back + 2.3);
    this._thing('kahve_agaci', cx + CAFE_W - 0.8, back + 3.7);
    const b = this.at.get(barista);
    if (b) this._sit(barista, b, 1, 0.82, 'mola');
    // Ada iki parça: ikinci görsel sağa kayar, ilkinin sağ ucunu örter; ucun yüzü yeni uçta kalır.
    this._thing('tezgah', bx + COUNTER.dx, back + COUNTER.dy);
    this._thing('tezgah', bx + COUNTER.dx + COUNTER_EXTRA, back + COUNTER.dy);
    // Üst yüzeyin orta çizgisi: eşyalar a (uzunluk) boyunca dizilir.
    const top = (a, name) => this._thing(name, bx + COUNTER.dx + a, back + COUNTER.dy - COUNTER.wid / 2, COUNTER.z);
    top(0.45, 'saksi_kucuk');
    top(1.2, 'kese');
    top(1.9, 'kupa');
    top(3.7, 'espresso');
    top(4.4, 'ogutucu');
    top(5.1, 'fincanlar');
    top(5.95, 'firin_tepsisi');
    top(6.65, 'donut');
    top(7.3, 'demlik');
    top(8.15, 'kese');
    top(8.75, 'kupa');
    const steam = (a, h) => this._steam(bx + COUNTER.dx + a, back + COUNTER.dy - COUNTER.wid / 2, COUNTER.z + h, a);
    steam(1.9, 5); steam(7.3, 15); steam(8.75, 5);
    top(9.3, 'saksi_kucuk');
    for (const s of stools) {
      this._thing('tabure', s.gx, s.gy);
      const p = this.at.get(s);
      if (p) this._sit(s, p, 1, 0.84, 'mola');
    }
    // Sarkıt lambalar tavandan iple iner; tavan görünmediği için ip yukarı doğru silinerek uzar.
    for (const dx of [2.1, 5.0]) {
      this._cord(bx + dx, back + 4.2, 98, 150, { dx: 0.8, rgb: '62,62,62', w: 1 });
      this._thing('sarkit', bx + dx, back + 4.2, 98);
      this._light(bx + dx, back + 4.2, 72, 24, '255,214,130', 1, 1, 0.6);
      this._light(bx + dx, back + 4.6, COUNTER.z, 76, '255,190,110', 1, 0.62);
    }
    this._light(cx + CAFE_W / 2, back + 1.2, 44, 90, '255,200,130', 0.7, 0.6);
    // Asılı bitki: yan duvara yakın, tezgâhın üstünde.
    this._cord(cx + 2.4, back + 3.6, 76, 130, { dx: 0, rgb: '168,138,112', w: 0.6 });
    this._thing('asili', cx + 2.4, back + 3.6, 76);
    this._thing('kara_tahta', cx + 1.3, back + 6.6);
  }

  /**
   * Tavandan inen ip: sprite'ın kendi ipinin devamıdır, bu yüzden aynı yerde (dx), aynı renk
   * ve kalınlıkta çizilir; yukarı doğru yavaşça silinir (tavan kesitte görünmez).
   * İkisi arasında kayma olursa ip çift görünür.
   */
  _cord(gx, gy, z, len, { dx = 0, rgb = '62,62,62', w = 1 } = {}) {
    const { ctx } = this;
    const [x0, y0] = P(gx, gy, z);
    const x = x0 + dx, y1 = y0 - len;
    const g = ctx.createLinearGradient(0, y1, 0, y0);
    g.addColorStop(0, `rgba(${rgb},0)`);
    g.addColorStop(0.6, `rgba(${rgb},0.6)`);
    g.addColorStop(1, `rgba(${rgb},1)`);
    ctx.save();
    ctx.strokeStyle = g; ctx.lineWidth = w; ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.moveTo(x, y0 + 0.5); ctx.lineTo(x, y1); ctx.stroke();
    ctx.restore();
  }

  /** Nişin yan duvarındaki kapı ve afiş: duvar düzlemine yatırılarak çizilir. */
  _sideWall(cx) {
    const { ctx } = this;
    const LINE = '#6B4333';
    // (gy, z) noktasında duvar düzlemi: u ekranda sağ üste, w aşağı doğru.
    const onWall = (gy, z, draw) => {
      const [x, y] = P(cx, gy, z);
      ctx.save();
      ctx.transform(1, -0.5, 0, 1, x, y);
      draw();
      ctx.restore();
    };
    const box = (x, y, w, h, fill, r = 1) => {
      ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
      ctx.fillStyle = fill; ctx.fill();
      ctx.strokeStyle = LINE; ctx.lineWidth = 0.8; ctx.stroke();
    };
    const dot = (x, y, r, fill) => {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = fill; ctx.fill();
    };

    onWall(-2.5, 66, () => {                    // kapı
      box(0, 0, 24, 66, '#C8864F', 1.5);
      box(2.5, 2.5, 19, 63.5, '#E7BF8A');
      box(5.5, 7, 13, 24, '#D9A86C', 1.5);
      box(5.5, 37, 13, 22, '#D9A86C', 1.5);
      dot(18, 35, 1.6, '#FFC23D');
    });
    onWall(-0.6, 72, () => {                     // afiş
      box(0, 0, 18, 27, '#FFF8E6', 1);
      box(6, -2, 6, 4, '#E9D7AE', 0.5);
      ctx.fillStyle = '#4A2C22';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 4.6px "Pixelify Sans", monospace';
      ctx.fillText(this.text.poster[0], 9, 6);
      ctx.fillText(this.text.poster[1], 9, 11);
      dot(9, 19, 4.2, '#E8455B');
      box(7.6, 13.6, 2.8, 2, '#2FB99B', 0.8);
    });
  }

  _cafeTable({ gx, gy, seats }) {
    for (const s of seats.filter((q) => q.far)) {
      this._thing('sandalye_uzak', s.gx, s.gy, SEAT_Z);
      const p = this.at.get(s);
      if (p) this._sit(s, p, 0, 0.82, 'mola');
    }
    this._thing('masa', gx - CAFE_TABLE.w / 2, gy - CAFE_TABLE.len / 2, TABLE.z * CAFE_TABLE.k, CAFE_TABLE.k);
    this._candle(gx, gy, TABLE.z * CAFE_TABLE.k);
    for (const s of seats.filter((q) => !q.far)) {
      this._backSeat(s, this.at.get(s), 3, 0.86, false, 'mola');
    }
  }

  _lounge({ ux, uy, seats }) {
    const [left, right, back, front] = seats;
    const pouf = (s) => { this._thing(s.puf, s.gx, s.gy - 0.05); this._sleep(s); };
    // Arkadan öne: arka puf, koltuk, ön puf, sehpa.
    pouf(back);
    this._thing('koltuk', ux, uy);
    this._sleep(left); this._sleep(right);
    pouf(front);
    this._thing('sehpa', ux, uy + 2.5);
    this._candle(ux, uy + 2.5, 15);
    this._light(ux - 0.8, uy + 1.8, 8, 74, '255,178,120', 0.6, 0.55);
  }

  /** Zemin + duvarlar (A'nın paleti: krem duvar, beyaz üst kenar, sıcak parke). */
  _shell({ X, Y, cx, lights }) {
    const { ctx } = this;
    const LINE = '#6B4333';
    const poly = (pts, fill, stroke = null, width = 0.7) => {
      ctx.beginPath();
      ctx.moveTo(...pts[0]);
      for (const p of pts.slice(1)) ctx.lineTo(...p);
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
    };
    const N = NICHE, T = 0.45;
    poly([P(0, Y), P(X, Y), P(X, Y, -10), P(0, Y, -10)], '#B5794A', LINE);
    poly([P(X, -N), P(X, Y), P(X, Y, -10), P(X, -N, -10)], '#9C643C', LINE);
    poly([P(0, 0), P(cx, 0), P(cx, -N), P(X, -N), P(X, Y), P(0, Y)], this._floorPattern());
    // duvarlar: sol, ana arka, nişin yanı, nişin arkası
    poly([P(0, 0, WH), P(0, Y, WH), P(0, Y), P(0, 0)], '#F2E2C0', LINE);
    poly([P(0, 0, WH), P(cx, 0, WH), P(cx, 0), P(0, 0)], '#FBF0D7', LINE);
    poly([P(cx, -N, WH), P(cx, 0, WH), P(cx, 0), P(cx, -N)], '#F0DEBA', LINE);
    poly([P(cx, -N, WH), P(X, -N, WH), P(X, -N), P(cx, -N)], '#FBF0D7', LINE);
    poly([
      P(-T, -T, WH), P(cx - T, -T, WH), P(cx - T, -N - T, WH), P(X, -N - T, WH),
      P(X, -N, WH), P(cx, -N, WH), P(cx, 0, WH), P(0, 0, WH), P(0, Y, WH), P(-T, Y, WH),
    ], '#FFFBEF', LINE, 0.9);
    // Nişin arka duvarı: tezgâh arkasında beyaz fayans ve ikinci bir raf (kavanoz ve bitki).
    const tx0 = cx + CAFE_SHIFT + 0.3, tx1 = X - 0.15;
    poly([P(tx0, -N, 33), P(tx1, -N, 33), P(tx1, -N, 66), P(tx0, -N, 66)], '#F8F5EC');
    ctx.save();
    ctx.strokeStyle = 'rgba(190,180,160,0.55)'; ctx.lineWidth = 0.6;
    ctx.beginPath();
    for (let gx = tx0; gx <= tx1 + 0.01; gx += 0.9) { ctx.moveTo(...P(gx, -N, 33)); ctx.lineTo(...P(gx, -N, 66)); }
    for (let z = 33; z <= 66.5; z += 8.25) { ctx.moveTo(...P(tx0, -N, z)); ctx.lineTo(...P(tx1, -N, z)); }
    ctx.stroke();
    ctx.restore();
    {
      const sx0 = cx + 9.5, sx1 = cx + 11.1, sz = 70, d = 0.45;
      poly([P(sx0, -N, sz), P(sx1, -N, sz), P(sx1, -N + d, sz), P(sx0, -N + d, sz)], '#D9A86C', LINE);
      poly([P(sx0, -N + d, sz), P(sx1, -N + d, sz), P(sx1, -N + d, sz - 3), P(sx0, -N + d, sz - 3)], '#B07040', LINE);
      const jar = (gx, h, fill) => {
        const [x, y] = P(gx, -N + d / 2, sz);
        ctx.beginPath(); ctx.roundRect(x - 3.2, y - h, 6.4, h, 1.4);
        ctx.fillStyle = 'rgba(232,241,242,0.9)'; ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = 0.7; ctx.stroke();
        ctx.fillStyle = fill; ctx.fillRect(x - 2.4, y - h * 0.66, 4.8, h * 0.58);
        ctx.fillStyle = '#C8864F'; ctx.fillRect(x - 3.4, y - h - 1.6, 6.8, 2);
      };
      jar(cx + 9.85, 8, '#6B3F22'); jar(cx + 10.3, 10, '#8B5A33'); jar(cx + 10.75, 7, '#C9A06A');
    }
    // süpürgelikler
    poly([P(0, 0, 6), P(0, Y, 6), P(0, Y), P(0, 0)], '#B07040', LINE);
    poly([P(0, 0, 6), P(cx, 0, 6), P(cx, 0), P(0, 0)], '#C8864F', LINE);
    poly([P(cx, -N, 6), P(cx, 0, 6), P(cx, 0), P(cx, -N)], '#B07040', LINE);
    poly([P(cx, -N, 6), P(X, -N, 6), P(X, -N), P(cx, -N)], '#C8864F', LINE);
    // Güneş alçaldıkça leke uzar, gün boyunca yana kayar; gece soluk ay ışığı.
    const { sun, patch, orbit, daytime } = this.amb;
    const low = daytime ? 1 - Math.sin(Math.PI * orbit) : 0.5;
    const reach = 3.2 + low * 2.8, slide = (orbit - 0.5) * -3.2;
    for (const y of lights) poly([P(0, y), P(0, y + 2.3), P(reach, y + 2.3 + slide), P(reach, y + slide)], rgb(sun, patch));
  }

  /**
   * Sepet örgü parke tek bir desen karosu olarak hazırlanır ve izometrik
   * düzleme yatırılır: büyük salonda binlerce tahta çizmek gerekmez.
   */
  _floorPattern() {
    if (this._floor) return this._floor;
    const U = 48, S = 1.2 * U;            // bir kare = 1,2 karo
    const tile = document.createElement('canvas');
    tile.width = tile.height = Math.round(S * 2);
    const g = tile.getContext('2d');
    const tones = ['#F3D9A6', '#EFD29C', '#F6DFAF', '#EBCB93'];
    let n = 0;
    for (let cy = 0; cy < 2; cy++) {
      for (let cx = 0; cx < 2; cx++) {
        const across = (cx + cy) % 2 === 0;
        for (let i = 0; i < 3; i++) {
          const x = cx * S + (across ? 0 : (i * S) / 3), y = cy * S + (across ? (i * S) / 3 : 0);
          const w = across ? S : S / 3, h = across ? S / 3 : S;
          g.fillStyle = tones[(n++ * 7) % 4];
          g.fillRect(x, y, w, h);
          g.strokeStyle = 'rgba(176,120,66,0.45)';
          g.lineWidth = 1.2;
          g.strokeRect(x, y, w, h);
        }
      }
    }
    const pattern = this.ctx.createPattern(tile, 'repeat');
    pattern.setTransform(new DOMMatrix([(TW / 2) / U, (TH / 2) / U, -(TW / 2) / U, (TH / 2) / U, 0, 0]));
    this._floor = pattern;
    return pattern;
  }
}
