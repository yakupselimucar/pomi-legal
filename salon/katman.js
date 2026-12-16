// Flow'da üretilen karakter görsellerini kullanıcının Pomicon koduna göre
// birleştirir: taban karakter (tür) + gövde rengi (tarayıcıda boyama) +
// ayrı şapka katmanı. Şapkalar Blender'da her türün kafa şekline göre render
// edilir (build_hats.py); çapa noktası kafanın tepesidir. Görseller dört
// açılıdır (0-1 önden, 2-3 sırttan).

import { decodePomicon, OPTIONS } from './pomicon.js';
import { drawFace } from './yuz.js';

// Modüle göre çözülür: salon hangi sayfaya gömülürse gömülsün yollar tutar.
const DIR = new URL('./karakter-sprites/', import.meta.url).href;
const PAD = 60;   // şapka tabanın üstüne taşabilsin (en uzun: silindir, ~54 px)
// Yatarak uyuma görseli olan türler. Ötekiler oturarak uyuklar ('doze' pozu).
const SLEEP_ART = [
  'tomato', 'strawberry', 'cactus', 'sunflower', 'sprout', 'flower', 'corn', 'carrot',
  'pepper', 'pumpkin', 'pine', 'blueberry', 'lavender', 'tree', 'tulip', 'bonsai',
  'sakura', 'lotus', 'snowdrop', 'moonshroom', 'goldtomato', 'crystalcactus',
  'rainbowcorn', 'dragonfruit', 'ghostchili', 'frostpine', 'gradsprout', 'earthsapling',
];

/** Tek seferlik ağ hatası sahneyi boş bırakmasın: birkaç kez yeniden dener. */
export const load = (src, tries = 4) => new Promise((resolve, reject) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = () => {
    if (tries <= 1) { reject(new Error(`Görsel yüklenemedi: ${src}`)); return; }
    setTimeout(() => load(src, tries - 1).then(resolve, reject), 250);
  };
  img.src = src;
});
const json = (name) => fetch(DIR + name, { cache: 'no-cache' }).then((r) => r.json());

/** `preload` kapalıysa yalnız ölçüler gelir; görselleri `ensureImages` ister (canlı site). */
export async function loadKatman({ preload = true } = {}) {
  const [chars, hatMeta, mola] = await Promise.all([json('karakterler.json'), json('sapkalar.json'), json('mola.json')]);
  const images = {};
  if (preload) {
    await Promise.all([
      ...Object.keys(chars).flatMap((n) => [0, 1, 2, 3].map((i) => `${n}_${i}`)),
      // Uyuyan pozlar (koltuk ve puflar için).
      ...SLEEP_ART.map((n) => `${n}_uyku`),
      // Mola pozları: aynı duruş, kalem yerine elde kupa.
      ...Object.keys(mola).flatMap((n) => [0, 1, 2, 3].map((i) => `${n}_mola_${i}`)),
    ].map(async (key) => { images[key] = await load(`${DIR}${key}.webp`); }));
  }
  // Şapkalar: şapka başına tek atlas (`sapka_<ad>.webp`), ilk kullanıldığında yüklenir.
  // `onchange` sahneyi yenilemek için dışarıdan atanır.
  return { chars, hats: hatMeta.hats, mola, images, cache: new Map(), hatImg: new Map(), onchange: null };
}

/** Bir durumdaki Pomi'yi çizmek için gereken görsel adları. */
function imageKeys(lib, species, state) {
  // Uyuyan yazınca doğrulup kahvesini alır: o görsel de hazır olmalı, yoksa çizim yarıda kalır.
  if (state === 'idle' && SLEEP_ART.includes(species)) return [`${species}_uyku`, ...(lib.mola[species] ? [`${species}_mola_0`] : [])];
  const resting = (state === 'break' || state === 'idle') && lib.mola[species];
  return [0, 1, 2, 3].map((i) => (resting ? `${species}_mola_${i}` : `${species}_${i}`));
}

/**
 * Yalnız salonda o an gereken görselleri indirir (hepsi ~7 MB; çoğu tür o anda
 * salonda yoktur). İnemeyen görseli olan kişiler düz domatesle çizilsin diye
 * `people` içindeki kodları boşaltır.
 */
export async function ensureImages(lib, people, bodies) {
  const jobs = new Map();
  const get = (key) => {
    if (lib.images[key]) return Promise.resolve();
    if (!jobs.has(key)) jobs.set(key, load(`${DIR}${key}.webp`).then((img) => { lib.images[key] = img; }));
    return jobs.get(key);
  };
  // Domates her durumda hazır: varsayılan Pomi ve yedek odur.
  await Promise.all(['focus', 'break', 'idle'].flatMap((s) => imageKeys(lib, 'tomato', s)).map(get));
  await Promise.all(people.map(async (p) => {
    const wanted = decodePomicon(p.pomicon, bodies).species;
    const species = lib.chars[wanted] ? wanted : 'tomato';
    try {
      await Promise.all(imageKeys(lib, species, p.state).map(get));
    } catch {
      p.pomicon = '';
    }
  }));
}

/**
 * Şapka atlasını döndürür; henüz yüklenmediyse yüklemeyi başlatır ve null verir.
 * Neden tembel: 8 şapka × 28 tür × 4 açı yüzlerce dosya eder, çoğu hiç görünmez.
 * Yükleme bitince birleşik görsel önbelleği boşalır ve sahne yeniden çizilir.
 */
function hatAtlas(lib, hat) {
  let entry = lib.hatImg.get(hat);
  if (!entry) {
    entry = { img: null };
    lib.hatImg.set(hat, entry);
    load(`${DIR}${lib.hats[hat].file}`)
      .then((img) => { entry.img = img; lib.cache.clear(); lib.onchange?.(); })
      .catch(() => lib.hatImg.delete(hat));
  }
  return entry.img;
}

// ── boyama ───────────────────────────────────────────────────────────────
function toHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  const l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l];
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}

function fromHsl(h, s, l) {
  h = ((h % 360) + 360) % 360;
  s = Math.min(1, Math.max(0, s));
  l = Math.min(1, Math.max(0, l));
  const a = s * Math.min(l, 1 - l);
  const f = (n) => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return [f(0), f(8), f(4)];
}

/**
 * Uygulamada rengi değişen parçanın (h, s, l) aralığı: yalnız bu pikseller
 * boyanır. Açıklık sınırı, krem kupayı ve beyaz taç yapraklarını dışarıda tutar.
 */
const FAMILY = {
  tomato: (h) => h < 22 || h > 325,
  strawberry: (h) => h < 22 || h > 320,
  cactus: (h) => h > 105 && h < 185,
  sunflower: (h, s, l) => h > 30 && h < 58 && l < 0.8,          // taç yaprakları
  sprout: (h) => h > 65 && h < 170,
  flower: (h, s, l) => h > 25 && h < 56 && s > 0.55 && l < 0.8,  // yalnız göbek
  corn: (h, s, l) => h > 28 && h < 58 && l < 0.8,
  carrot: (h, s, l) => h > 6 && h < 37 && l < 0.8,
  pepper: (h) => h < 14 || h > 340,
  pumpkin: (h, s, l) => h > 14 && h < 42 && l < 0.82,
  pine: (h) => h > 75 && h < 170,
  blueberry: (h) => h > 200 && h < 255,
  lavender: (h) => h > 245 && h < 310,
  tree: (h) => h < 14 || h > 340,
  tulip: (h) => h < 12 || h > 325,
  bonsai: (h) => h > 75 && h < 170,
  sakura: (h) => h < 8 || h > 320,
  lotus: (h) => h < 10 || h > 320,
  // Beyaz gövdeler: yalnız çok açık krem tonlar.
  snowdrop: (h, s, l) => h > 20 && h < 65 && l > 0.84,
  ghostchili: (h, s, l) => h > 20 && h < 60 && l > 0.72,
  moonshroom: (h) => h > 205 && h < 260,
  goldtomato: (h) => h > 26 && h < 56,
  crystalcactus: (h) => h > 160 && h < 210,
  rainbowcorn: (h, s, l) => (h < 32 || h > 320) && l > 0.72,
  dragonfruit: (h) => h < 15 || h > 310,
  frostpine: (h) => h > 170 && h < 220,
  gradsprout: (h) => h > 55 && h < 96,
  earthsapling: (h) => h > 180 && h < 225,
  // Şapkalar: "cap" ailesi (sarı tonlar) şapkanın kendi rengine, "mark" ailesi
  // (mor-pembe işaret tonu) süs rengine boyanır. Krem/beyaz ve sabit renkler kalır.
  cap: (h, s, l) => h > 25 && h < 58 && l < 0.8,
  mark: (h) => h > 280 && h < 335,
};

/**
 * Uygulamadaki şapka paletleri: kasket, bere ve kaskın gövdesi seçilen renktir;
 * hasırın bandı, kepin püskülü, silindirin bandı ve tacın taşları seçilen renktir,
 * geri kalanı sabittir.
 */
const HAT_TINT = {
  cap: 'cap', beanie: 'cap', helmet: 'cap', straw: 'mark', grad: 'mark', topHat: 'mark', crown: 'mark',
  phones: 'mark', earbuds: 'mark',   // kulaklıklar: kapsül rengi `ec`
};

/** Uyku görselindeki bej battaniye sarı ve turuncu gövdelerle aynı tonda. */
const BLANKET = (h, s, l) => h > 18 && h < 52 && (s < 0.68 || l > 0.74);

/**
 * Beyaz gövdelerde krem kupa gövdeyle aynı tonda olduğundan boyanırdı. Kupa,
 * çizgisiyle gövdeden ayrı bir bölge: `mola.json`daki tohum pikselinden
 * bağlı kalan piksellere dokunulmaz.
 */
function withoutCup(body, eligible, w, h, [sx, sy]) {
  const start = sy * w + sx;
  if (!eligible[start]) return body;
  const cupPx = new Set([start]);
  const stack = [start];
  while (stack.length) {
    const n = stack.pop();
    const x = n % w, y = (n - x) / w;
    for (const m of [x > 0 ? n - 1 : -1, x < w - 1 ? n + 1 : -1, y > 0 ? n - w : -1, y < h - 1 ? n + w : -1]) {
      if (m >= 0 && eligible[m] && !cupPx.has(m)) { cupPx.add(m); stack.push(m); }
    }
  }
  return body.filter(([i]) => !cupPx.has(i >> 2));
}

/**
 * Uygulamadaki `recolor` ile aynı mantık: gövdenin ana tonu hedef renge gider,
 * açık/koyu tonlar aradaki farkı korur — gölgeler ve parlamalar kaybolmaz.
 */
function paint(img, family, hex, skip, cup) {
  const cv = document.createElement('canvas');
  cv.width = img.width; cv.height = img.height;
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const data = g.getImageData(0, 0, cv.width, cv.height);
  const px = data.data;
  const inFamily = FAMILY[family];
  let body = [];
  const eligible = new Uint8Array(cv.width * cv.height);
  for (let i = 0; i < px.length; i += 4) {
    if (px[i + 3] < 8) continue;
    const c = toHsl(px[i], px[i + 1], px[i + 2]);
    if (c[1] > 0.22 && inFamily(...c) && !skip?.(...c)) { body.push([i, c]); eligible[i >> 2] = 1; }
  }
  if (cup) body = withoutCup(body, eligible, cv.width, cv.height, cup);
  if (!body.length) return cv;
  // Ana ton: orta parlaklıktaki piksel.
  const sorted = body.map(([, c]) => c).sort((a, b) => a[2] - b[2]);
  const anchor = sorted[sorted.length >> 1];
  const t = toHsl((hex >> 16) & 255, (hex >> 8) & 255, hex & 255);
  for (const [i, [h, s, l]] of body) {
    const dl = l - anchor[2];
    let nl = t[2] + dl * (t[2] > 0.8 ? 0.6 : 1);
    if (t[2] > 0.8 && dl < 0) nl = t[2] + dl * 0.9;
    const ns = t[1] * (anchor[1] < 0.2 ? 1 : Math.min(1.2, s / Math.max(0.05, anchor[1])));
    let dh = h - anchor[0];
    if (dh > 180) dh -= 360;
    if (dh < -180) dh += 360;
    const [r, gg, b] = fromHsl(t[0] + dh * 0.3, ns, nl);
    px[i] = r; px[i + 1] = gg; px[i + 2] = b;
  }
  g.putImageData(data, 0, 0);
  return cv;
}

/**
 * Gövde desenleri (uygulamadaki `pat`): zebra koyu şeritler, benek açık lekeler.
 * Yalnız gövde renginin ailesine girenlere uygulanır; çizgiler, yüz ve eller
 * bozulmaz. Parıltı ayrı çizilir (`sparkle`).
 */
function pattern(img, species, kind) {
  const cv = document.createElement('canvas');
  cv.width = img.width; cv.height = img.height;
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const data = g.getImageData(0, 0, cv.width, cv.height);
  const px = data.data, w = cv.width;
  const inFamily = FAMILY[species];
  // Sahte rastgele ama kararlı: aynı tür her seferinde aynı benekleri alır.
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  const dotAt = (x, y) => {
    const gx = Math.floor(x / 30), gy = Math.floor(y / 30);
    for (let j = gy - 1; j <= gy + 1; j++) for (let i = gx - 1; i <= gx + 1; i++) {
      const cx = i * 30 + 6 + hash(i, j) * 18, cy = j * 30 + 6 + hash(j, i + 7) * 18;
      const r = 3.5 + hash(i + 3, j + 5) * 3;
      if ((x - cx) ** 2 + (y - cy) ** 2 < r * r) return true;
    }
    return false;
  };
  for (let i = 0; i < px.length; i += 4) {
    if (px[i + 3] < 8) continue;
    const c = toHsl(px[i], px[i + 1], px[i + 2]);
    if (c[1] <= 0.22 || !inFamily(...c)) continue;
    const n = i >> 2, x = n % w, y = (n - x) / w;
    let l = c[2];
    if (kind === 'zebra') {
      const t = (x + y * 0.18 + 9 * Math.sin(y / 30)) % 30;
      if (t < 9) l *= 0.8;
    } else if (kind === 'dots' && dotAt(x, y)) {
      l = Math.min(0.94, l + 0.17);
    } else continue;
    const [r, gg, b] = fromHsl(c[0], c[1], l);
    px[i] = r; px[i + 1] = gg; px[i + 2] = b;
  }
  g.putImageData(data, 0, 0);
  return cv;
}

/** Parıltı: gövdenin iki yanında iki küçük yıldız (uygulamadaki gibi). */
function sparkle(g, w, h, pad) {
  const star = (x, y, s) => {
    g.fillStyle = '#FFE9A8'; g.strokeStyle = '#27223D'; g.lineWidth = 1.2;
    g.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4 - Math.PI / 2, rr = k % 2 ? s * 0.32 : s;
      g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, s * 0.18, 0, Math.PI * 2); g.fill();
  };
  star(pad + w * 0.06, pad + h * 0.3, 15);
  star(pad + w * 0.95, pad + h * 0.64, 12);
}

/**
 * Yatan Pomi: gözler görselde kapalı; yalnız gövde rengi boyanır. Türün yatma
 * görseli yoksa null döner, çağıran `composePomi(..., 'doze')` kullanır.
 */
export function composeSleep(lib, code, bodies) {
  const p = decodePomicon(code, bodies);
  const species = lib.chars[p.species] ? p.species : 'tomato';
  if (!SLEEP_ART.includes(species)) return null;
  const tint = hexOf('c', p.c);
  const key = `uyku|${species}|${tint}`;
  let hit = lib.cache.get(key);
  if (!hit) {
    const img = lib.images[`${species}_uyku`];
    hit = tint != null ? paint(img, species, tint, BLANKET) : img;
    lib.cache.set(key, hit);
  }
  return hit;
}

const hexOf = (list, key) => OPTIONS[list].find((o) => o.key === key)?.hex ?? null;

/**
 * Koddan birleşik görsel: `{canvas, cx, h, pad}`. `h` tabanın boyu, `pad`
 * tuvalin üstündeki şapka payı, `cx` oturma noktasının yatay yeri.
 * Görseli olmayan tür domatese düşer.
 */
export function composePomi(lib, code, view, bodies, pose = '') {
  const own = decodePomicon(code, bodies);
  // Uyuklarken gözler kapalı; gözlük ve şapka kalır ki kim olduğu belli olsun.
  const p = pose === 'doze' ? { ...own, eye: 'calm', mouth: 'smile' } : own;
  const species = lib.chars[p.species] ? p.species : 'tomato';
  const tint = hexOf('c', p.c);
  const hat = HAT_TINT[p.hat] && lib.hats[p.hat]?.cells[species] ? p.hat : null;
  const hatHex = hat ? hexOf('accent', p.hc) : null;
  const ear = (p.ear === 'phones' || p.ear === 'earbuds') && lib.hats[p.ear]?.cells[species] ? p.ear : null;
  const earHex = ear ? hexOf('accent', p.ec) : null;
  const glassTint = hexOf('accent', p.gc);
  const key = [species, tint, p.pat, hat, hatHex, ear, earHex, view, pose, p.eye, p.mouth, p.cheek, p.gl, glassTint].join('|');
  let hit = lib.cache.get(key);
  if (hit) return hit;

  const meta = lib.chars[species][view];
  // Mola görselinde kupa gövdeden taşabilir; yüz ve şapka (dx, dy) kadar kayar.
  // Uyuklayan da kupalı görseli kullanır: koltukta kalemle oturulmaz.
  const alt = pose === 'mola' || pose === 'doze' ? lib.mola[species]?.[view] : null;
  const dx = alt?.dx ?? 0, dy = alt?.dy ?? 0;
  let base = lib.images[alt ? `${species}_mola_${view}` : `${species}_${view}`];
  if (tint != null) base = paint(base, species, tint, undefined, alt?.cup);
  if (p.pat === 'zebra' || p.pat === 'dots') base = pattern(base, species, p.pat);
  const cv = document.createElement('canvas');
  cv.width = (alt?.w ?? meta.w) + PAD * 2; cv.height = (alt?.h ?? meta.h) + PAD;
  const g = cv.getContext('2d');
  g.drawImage(base, PAD, PAD);
  // Koyu gövdede yüz çizgisi açık renge döner (uygulamadaki kural).
  // Yüzü boyanmayan türlerde (ortası altın sarısı) çizgi koyu kalır.
  const lightInk = tint != null && species !== 'sunflower' && species !== 'lotus'
    && 0.21 * ((tint >> 16) & 255) + 0.72 * ((tint >> 8) & 255) + 0.07 * (tint & 255) < 90;
  // Şapka ve kulaklık atlas hücresidir: boyanıp karakterdeki (cx, top) çapasına oturur.
  const layer = (kind, hex) => {
    const atlas = hatAtlas(lib, kind);
    if (!atlas) return;
    const m = lib.hats[kind].cells[species][view];
    const cell = document.createElement('canvas');
    cell.width = m.w; cell.height = m.h;
    cell.getContext('2d').drawImage(atlas, m.x, m.y, m.w, m.h, 0, 0, m.w, m.h);
    g.drawImage(paint(cell, HAT_TINT[kind], hex), PAD + dx + m.cx - m.ax, PAD + dy + m.top - m.ay);
  };
  if (ear) layer(ear, earHex);   // uygulamadaki katman sırası: kulaklık → gözlük → şapka
  drawFace(g, species, view, PAD + dx, PAD + dy, p, { lightInk, glassTint });
  if (p.pat === 'sparkle') sparkle(g, meta.w, meta.h, PAD);
  if (hat) layer(hat, hatHex);
  // `body`: şapkasız, boyasız ham görsel; oturma hizası onun gövdesinden ölçülür (oda.js bodyCore).
  hit = { canvas: cv, cx: meta.cx + PAD + dx, h: meta.h, pad: PAD + dy, body: lib.images[alt ? `${species}_mola_${view}` : `${species}_${view}`], ox: PAD + dx, oy: PAD + dy };
  if (lib.cache.size > 600) lib.cache.clear();
  lib.cache.set(key, hit);
  return hit;
}
