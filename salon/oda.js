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

const TW = 32, TH = 16;
const P = (gx, gy, z = 0) => [(gx - gy) * (TW / 2), (gx + gy) * (TH / 2) - z];

const WH = 96;                 // duvar yüksekliği
const CHAR_H = 37;             // karakterin dünya pikseli boyu
const TABLE = { w: 1.8, len: 4.1, z: 20 };
const SEAT_Z = 11;
/** Tabure oturağının üst yüzü: (ay 154,3 − yüz merkezi ~17) / 9. 17 iken kafedekiler havada oturuyordu. */
const STOOL_Z = 15.3;
/**
 * Sırtı dönük görsellerde (2, 3) gövde merkezi oturma noktasının solunda ve üstünde
 * kalıyor; karakter sandalyenin arkasında yerde oturuyor gibi duruyordu. Değerler
 * KARAKTER pikseli cinsinden [sağa, aşağı] (dünyada ×0,123): kıç oturağın üstüne,
 * sırt arkalığın arkasına gelir. Canlı sahnede gözle ayarlandı.
 */
const BACK_SHIFT = { 2: [20, 34], 3: [30, 34] };
const BACK_CUT = 75;
/** Arkalığın yatay ortası, oturma noktasının (sandalye_yakin ax=65,2) dünya pikseli cinsinden sağında: (125 − 65,2) / 9. */
const BACK_X = 4;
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
const CHAT = { chars: 80, gap: 1500, width: 150, lines: 3, shown: 12, awake: 30000 };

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

/** Görselin yatay ağırlık merkezi (kanvas pikseli). Önbellekli: `composePomi` aynı kanvası yeniden verir. */
const centers = new WeakMap();
function bodyCenter(cv) {
  let c = centers.get(cv);
  if (c === undefined) {
    const { data } = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height);
    let sum = 0, mass = 0;
    for (let y = 0; y < cv.height; y++) {
      for (let x = 0; x < cv.width; x++) { const a = data[(y * cv.width + x) * 4 + 3]; sum += a * x; mass += a; }
    }
    c = mass ? sum / mass : cv.width / 2;
    centers.set(cv, c);
  }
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
  }

  /** Kişinin bulunduğu yer: 'desk', 'cafe', 'lounge' ya da salonda değilse null. */
  zoneOf(userId) {
    for (const [seat, p] of this.at) if (p.user_id === userId) return seat.zone ?? 'desk';
    return null;
  }

  /**
   * Pomi'nin üstünde konuşma balonu açar. Masadakiler, boş ve sık mesajlar
   * reddedilir. Gerçek sohbette bu kurallar sunucuda da uygulanmalı.
   */
  say(userId, raw) {
    const text = String(raw).replace(/\s+/g, ' ').trim().slice(0, CHAT.chars);
    const zone = this.zoneOf(userId);
    const now = performance.now();
    const last = this.chat.get(userId);
    if (!text || (zone !== 'cafe' && zone !== 'lounge') || (last && now - last.at < CHAT.gap)) return false;
    const ttl = 5000 + text.length * 60;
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
    assign(desk, this.deskOrder, 'desk');
    assign(resting, this.room.breaks, 'break');
    assign(idle, this.room.sleeps, 'idle');
    this.at = at;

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
    const bob = !this.reduced && person.state !== 'paused' ? Math.sin(this._t / 900 + seat.gy * 1.7) * 0.4 : 0;
    const w = r.canvas.width * k, h = r.canvas.height * k;
    const [sx, sy] = BACK_SHIFT[view] ?? [0, 0];
    // Sırtı dönükte gövde, türün ölçüsünden bağımsız, arkalığın tam ortasına hizalanır.
    const x = backX === null ? px - r.cx * k + sx * k : px + backX - bodyCenter(r.canvas) * k;
    const y = py - (r.pad + r.h * lift) * k + bob + sy * k;
    this.ctx.drawImage(person.state === 'paused' ? this._faded(r.canvas) : r.canvas, x, y, w, h);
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
    const breathe = this.reduced ? 0 : Math.sin(this._t / 1100 + seat.gx) * 0.35;
    const x = px - w / 2, y = py - h * 0.78;
    this.ctx.drawImage(img, x, y - breathe, w, h + breathe);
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
    if (!this.dirty && cam.z < 1.6) return;
    this._t = this.reduced ? 0 : t;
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
    for (const [name, gx, gy, zz] of room.wall) {
      if (this.hasBoard && name === 'pano' && room.board?.gx === gx) this._board(room.board); else this._thing(name, gx, gy, zz);
    }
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
    const { ctx } = this;
    const now = performance.now();
    const open = [];
    for (const l of this._labels) {
      const msg = l.seat.zone && this.chat.get(l.person.user_id);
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
      if (it.glow) this._glow(...f.at(it.x + 0.35, it.y + 0.1), TABLE.z);
      this._thing(it.name, gx, gy, TABLE.z, 1, f.rot);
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

  _glow(gx, gy, z) {
    const { ctx } = this;
    const [x, y] = P(gx, gy, z);
    ctx.save();
    ctx.translate(x, y); ctx.scale(1, 0.5);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 22);
    g.addColorStop(0, 'rgba(255,226,140,0.8)');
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
    }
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
    for (const y of lights) poly([P(0, y), P(0, y + 2.3), P(4.6, y + 3.6), P(4.6, y + 1.3)], 'rgba(255,240,180,0.34)');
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
