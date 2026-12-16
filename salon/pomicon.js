// Pomicon çizici — uygulamadaki `pomicon_sprite.dart` + `pomicon.dart`'ın
// web karşılığı. Kod (`sp=cactus;hat=kasket;hc=gunes`) → piksel listesi.
//
// Neden ayrı bir port: avatarın tek gerçeği veritabanındaki kısa koddur;
// uygulama onu kendi içinde piksele çevirir. Web'in aynı avatarı göstermesi
// için aynı çeviriyi yapması gerekir. Türlerin gövde pikselleri uygulamanın
// kendi koduyla dışa aktarıldı (`bodies.json`), burada yalnız katmanlar
// (renk, desen, yüz, aksesuar) taşındı. Uygulamayla piksel piksel aynı
// olduğu test vektörleriyle doğrulanır — uygulamada bir şey değişmez.
//
// Dart ↔ JS farkları özellikle korunur: `round()` sıfırdan uzağa yuvarlar,
// `%` her zaman pozitif sonuç verir.

const INK = 0x27223d;
const INK_LIGHT = 0xf7f1e4;
const WHITE = 0xffffff;
const PINK = 0xff8fa6;

const dRound = (v) => Math.sign(v) * Math.round(Math.abs(v));
const mod = (a, n) => ((a % n) + n) % n;
const ch = (c, s) => ((c >> s) & 255) / 255;
const R = (c) => ch(c, 16);
const G = (c) => ch(c, 8);
const B = (c) => ch(c, 0);
const rgb = (r, g, b) => (r << 16) | (g << 8) | b;

export function mixColor(a, b, t) {
  const m = (x, y) => dRound(x * 255 + (y - x) * 255 * t);
  return rgb(m(R(a), R(b)), m(G(a), G(b)), m(B(a), B(b)));
}

// ── seçenekler (id'ler kalıcı; pomicon.dart ile aynı) ─────────────────────
const opt = (pairs) => pairs.map(([key, id, hex]) => ({ key, id, hex }));
export const OPTIONS = {
  c: opt([
    ['natural', 'dogal', null], ['red', 'kirmizi', 0xe8455b],
    ['orange', 'turuncu', 0xf08434], ['yellow', 'sari', 0xf5c33d],
    ['lime', 'limon', 0xa8cf45], ['green', 'yesil', 0x3fae6a],
    ['teal', 'turkuaz', 0x2fb9ae], ['blue', 'mavi', 0x4f8fe3],
    ['indigo', 'lacivert', 0x5b5fd0], ['purple', 'mor', 0x8e62d6],
    ['pink', 'pembe', 0xee6e9c], ['cream', 'krem', 0xefe6d2],
    ['night', 'gece', 0x4a4068],
  ]),
  pat: opt([['none', 'yok'], ['zebra', 'zebra'], ['dots', 'benek'], ['sparkle', 'parilti']]),
  eye: opt([
    ['bright', 'parlak'], ['dot', 'nokta'], ['happy', 'mutlu'],
    ['determined', 'kararli'], ['big', 'iri'], ['star', 'yildiz'],
    ['calm', 'kapali'], ['wink', 'kirp'],
  ]),
  mouth: opt([
    ['grin', 'zafer'], ['smile', 'gulumse'], ['wow', 'acik'], ['flat', 'duz'],
    ['cat', 'kedi'], ['tongue', 'dil'], ['smirk', 'yamuk'], ['teeth', 'dis'],
  ]),
  cheek: opt([['pink', 'pembe', 0xffb3c1], ['peach', 'seftali', 0xffc79a], ['none', 'yok', null]]),
  hat: opt([
    ['none', 'yok'], ['cap', 'kasket'], ['beanie', 'bere'], ['straw', 'hasir'],
    ['grad', 'kep'], ['topHat', 'silindir'], ['crown', 'tac'], ['helmet', 'kask'],
  ]),
  gl: opt([['none', 'yok'], ['sun', 'gunes'], ['round', 'yuvarlak'], ['thick', 'kalin']]),
  ear: opt([['none', 'yok'], ['phones', 'kulaklik'], ['earbuds', 'kulakici']]),
  accent: opt([
    ['sky', 'gok', 0x4fa3e3], ['mint', 'nane', 0x2fb99b], ['sun', 'gunes', 0xffc23d],
    ['cherry', 'kiraz', 0xe8455b], ['grape', 'mor', 0x9b6dd6],
    ['night', 'gece', 0x3d3558], ['cream', 'krem', 0xefe6d2],
  ]),
  bg: opt([
    ['cream', 'krem', 0xfbf4e4], ['sun', 'gunes', 0xffe08a], ['mint', 'nane', 0x97d8bb],
    ['sky', 'gok', 0xa4dfea], ['lavender', 'lavanta', 0xad9ee5],
    ['peach', 'seftali', 0xf7b59a], ['lime', 'limon', 0xe2edb6],
    ['sand', 'kum', 0xdcbda8], ['indigo', 'lacivert', 0x8f95ec],
  ]),
};

const DEFAULTS = {
  species: 'tomato', c: 'natural', pat: 'none', eye: 'bright', mouth: 'smile',
  cheek: 'pink', hat: 'none', hc: 'sky', gl: 'none', gc: 'night', ear: 'none',
  ec: 'mint', bg: 'cream',
};

/** Kısa kodu çözer; bilinmeyen anahtar/değer varsayılana düşer. */
export function decodePomicon(code, bodies) {
  const map = {};
  for (const part of String(code ?? '').split(';')) {
    const i = part.indexOf('=');
    if (i <= 0) continue;
    map[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  const pick = (key, list, def) => {
    const id = map[key];
    const hit = id == null ? null : OPTIONS[list].find((o) => o.id === id);
    return hit ? hit.key : def;
  };
  const sp = map.sp;
  return {
    species: sp && bodies[sp] ? sp : DEFAULTS.species,
    c: pick('c', 'c', DEFAULTS.c),
    pat: pick('pat', 'pat', DEFAULTS.pat),
    eye: pick('eye', 'eye', DEFAULTS.eye),
    mouth: pick('mouth', 'mouth', DEFAULTS.mouth),
    cheek: pick('cheek', 'cheek', DEFAULTS.cheek),
    hat: pick('hat', 'hat', DEFAULTS.hat),
    hc: pick('hc', 'accent', DEFAULTS.hc),
    gl: pick('gl', 'gl', DEFAULTS.gl),
    gc: pick('gc', 'accent', DEFAULTS.gc),
    ear: pick('ear', 'ear', DEFAULTS.ear),
    ec: pick('ec', 'accent', DEFAULTS.ec),
    bg: pick('bg', 'bg', DEFAULTS.bg),
  };
}

const hexOf = (list, key) => OPTIONS[list].find((o) => o.key === key).hex;

/** Kısa kod üretir (yalnız varsayılandan farklı alanlar). */
export function encodePomicon(p) {
  const idOf = (list, key) => OPTIONS[list].find((o) => o.key === key).id;
  const d = DEFAULTS;
  const parts = [];
  if (p.species !== d.species) parts.push(`sp=${p.species}`);
  if (p.c !== d.c) parts.push(`c=${idOf('c', p.c)}`);
  if (p.pat !== d.pat) parts.push(`pat=${idOf('pat', p.pat)}`);
  if (p.eye !== d.eye) parts.push(`eye=${idOf('eye', p.eye)}`);
  if (p.mouth !== d.mouth) parts.push(`mouth=${idOf('mouth', p.mouth)}`);
  if (p.cheek !== d.cheek) parts.push(`cheek=${idOf('cheek', p.cheek)}`);
  if (p.hat !== d.hat) parts.push(`hat=${idOf('hat', p.hat)}`);
  if (p.hat !== 'none' && p.hc !== d.hc) parts.push(`hc=${idOf('accent', p.hc)}`);
  if (p.gl !== d.gl) parts.push(`gl=${idOf('gl', p.gl)}`);
  if (p.gl !== 'none' && p.gc !== d.gc) parts.push(`gc=${idOf('accent', p.gc)}`);
  if (p.ear !== d.ear) parts.push(`ear=${idOf('ear', p.ear)}`);
  if (p.ear !== 'none' && p.ec !== d.ec) parts.push(`ec=${idOf('accent', p.ec)}`);
  if (p.bg !== d.bg) parts.push(`bg=${idOf('bg', p.bg)}`);
  return parts.join(';');
}

export const backgroundOf = (p) => hexOf('bg', p.bg);

// ── şapkalar (k mürekkep · a ana · b koyu · c açık · d süs · w beyaz) ─────
const HATS = {
  cap: [-7, 4, ['....kkkkkkk.......', '...kaaacaaak......', '..kaaaaaaaaak.....', '.kaaaaaaaaaaak....', '.kbbbbbbbbbbbkkkkk', '..kkkkkkkkkkbbbbbk', '............kkkkk.']],
  beanie: [-7, 8, ['......kk......', '.....kddk.....', '....kkddkk....', '...kaaaaaak...', '..kaacaaaaak..', '.kaaaaaaaaaak.', 'kbbbbbbbbbbbbk', 'kbdbdbdbdbdbdk', 'kkkkkkkkkkkkkk']],
  straw: [-10, 6, ['......kkkkkkkk......', '.....kaaacaaaak.....', '.....kaaaaaaaak.....', '.....kddddddddk.....', '.kkkkkaaaaaaaakkkkk.', 'kaaaaaaaaaaaaaaaaaak', 'kbbbbbbbbbbbbbbbbbbk', '.kkkkkkkkkkkkkkkkkk.']],
  grad: [-9, 7, ['........kk........', '......kkaakk......', '....kkaaaaaakk....', '..kkaaaaaaaaaakk..', 'kkaaaaaaacaaaaaakk', '..kkaaaaaaaaaakkd.', '....kkbbbbbbkk.d..', '....kbbbbbbbbk.d..', '....kkkkkkkkkk.k..']],
  topHat: [-6, 7, ['..kkkkkkkk..', '..kaacaaak..', '..kaaaaaak..', '..kaaaaaak..', '..kaaaaaak..', '..kddddddk..', 'kkkaaaaaakkk', 'kaaaaaaaaaak', 'kkkkkkkkkkkk']],
  crown: [-6, 5, ['k....kk....k', 'kk..kaak..kk', 'kakkkaakkkak', 'kaaaaaaaaaak', 'kaadaawaadak', 'kbbbbbbbbbbk', 'kkkkkkkkkkkk']],
  helmet: [-8, 4, ['....kkkkkkkk....', '..kkaacaaaaakk..', '.kaawaawaawaaak.', 'kaaaaaaaaaaaaaak', 'kbbbbbbbbbbbbbbk', 'kkkkkkkkkkkkkkkk']],
};

export function hatPalette(hat, hc) {
  switch (hat) {
    case 'straw': return { a: 0xe9c46a, b: 0xc9a048, c: 0xf6de9c, d: hc };
    case 'grad': return { a: 0x2b2440, b: 0x1a1528, c: 0x463d66, d: hc };
    case 'topHat': return { a: 0x3d3558, b: 0x2b2440, c: 0x5a5180, d: hc };
    case 'crown': return { a: 0xffc23d, b: 0xe09312, c: 0xffe08a, d: hc };
    case 'beanie': return { a: hc, b: mixColor(hc, INK, 0.22), c: mixColor(hc, WHITE, 0.35), d: 0xfbf4e4 };
    default: return { a: hc, b: mixColor(hc, INK, 0.25), c: mixColor(hc, WHITE, 0.35), d: WHITE };
  }
}

// ── renk yardımcıları (pomicon_sprite.dart ile aynı) ──────────────────────
function hsl(c) {
  const r = R(c), g = G(c), b = B(c);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  const l = (mx + mn) / 2;
  let h = 0, s = 0;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return { h, s, l };
}

const clamp01 = (v) => Math.min(1, Math.max(0, v));

function fromHsl(h, s, l) {
  h = mod(mod(h, 360) + 360, 360);
  s = clamp01(s);
  l = clamp01(l);
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const f = (t) => {
    t = mod(t + 1, 1);
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  const v = (x) => Math.min(255, Math.max(0, dRound(x * 255)));
  return rgb(v(f(h / 360 + 1 / 3)), v(f(h / 360)), v(f(h / 360 - 1 / 3)));
}

export function recolor(family, anchor, target) {
  const a = hsl(anchor), t = hsl(target);
  const out = new Map();
  for (const c of family) {
    const h = hsl(c);
    const dl = h.l - a.l;
    let l = t.l + dl * (t.l > 0.8 ? 0.6 : 1);
    if (t.l > 0.8 && dl < 0) l = t.l + dl * 0.9;
    const s = t.s * (a.s < 0.2 ? 1 : Math.min(1.2, h.s / Math.max(0.05, a.s)));
    out.set(c, fromHsl(t.h + (h.h - a.h) * 0.3, s, l));
  }
  return out;
}

function luminance(c) {
  const f = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(R(c)) + 0.7152 * f(G(c)) + 0.0722 * f(B(c));
}
const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

// ── gövdeler (bodies.json → hazır yapılar) ─────────────────────────────────
const bodyCache = new Map();
function bodyOf(bodies, species) {
  let b = bodyCache.get(species);
  if (b) return b;
  const raw = bodies[species];
  const cells = new Map();
  for (const [x, y, hex] of raw.cells) cells.set(`${x},${y}`, parseInt(hex, 16));
  b = {
    cells,
    faceTop: raw.faceTop,
    narrow: raw.narrow,
    anchor: parseInt(raw.anchor, 16),
    family: new Set(raw.family.map((h) => parseInt(h, 16))),
  };
  bodyCache.set(species, b);
  return b;
}

// ── çizim ──────────────────────────────────────────────────────────────────
const spriteCache = new Map();

/**
 * Kodu piksellere çevirir: `{pixels: [[x, y, 0xRRGGBB], ...], left, top,
 * right, bottom, background}`. Saf ve deterministik; kodla önbelleklenir.
 */
export function pomiconSprite(code, bodies) {
  const p = decodePomicon(code, bodies);
  const key = encodePomicon(p);
  const hit = spriteCache.get(key);
  if (hit) return hit;
  if (spriteCache.size > 512) spriteCache.clear();
  const sprite = build(p, bodies);
  spriteCache.set(key, sprite);
  return sprite;
}

function build(p, bodies) {
  const cx = 12;
  const body = bodyOf(bodies, p.species);
  const cells = new Map(body.cells);
  const K = (x, y) => `${x},${y}`;
  // Katman takibi (Dart'taki PomiconLayer): arkadan görünüş yüzü atar.
  const layers = new Map();
  let layer = 'body';
  const put = (x, y, c) => { cells.set(K(x, y), c); layers.set(K(x, y), layer); };

  const famCells = [];
  for (const [k, c] of body.cells) if (body.family.has(c)) famCells.push(k);

  // 1) renk çeşidi
  const target = hexOf('c', p.c);
  if (target != null) {
    const map = recolor(body.family, body.anchor, target);
    for (const k of famCells) cells.set(k, map.get(cells.get(k)) ?? cells.get(k));
  }
  const baseTone = target ?? body.anchor;

  // 2) desen — yüz bölgesi hep temiz kalır
  const ft = body.faceTop;
  const y = ft;
  if (p.pat === 'zebra' || p.pat === 'dots') {
    const dk = mixColor(baseTone, INK, 0.34);
    const lt = mixColor(baseTone, WHITE, 0.6);
    for (const k of famCells) {
      const [x, yy] = k.split(',').map(Number);
      if (yy >= ft - 1 && yy <= ft + 4 && x >= 6 && x <= 17) continue;
      if (p.pat === 'zebra' && mod(x, 3) === 0) put(x, yy, dk);
      if (p.pat === 'dots' && mod(x * 3 + yy * 5, 5) === 0) put(x, yy, lt);
    }
  }

  const under = new Map(cells); // yüzün altındaki gövde rengi

  // 3) gövde geometrisi
  let solidTop = 99, rowMin = 99, rowMax = -1;
  for (const [k, c] of cells) {
    if (c === INK) continue;
    const [x, yy] = k.split(',').map(Number);
    if (x >= cx - 3 && x <= cx + 2 && yy < solidTop) solidTop = yy;
    if (yy === ft) {
      rowMin = Math.min(rowMin, x);
      rowMax = Math.max(rowMax, x);
    }
  }

  // 4) yüz
  const probes = [cells.get(K(cx - 3, ft + 1)), cells.get(K(cx + 2, ft + 1)), cells.get(K(cx, ft + 3))]
    .filter((c) => c != null);
  let ink = INK;
  if (probes.length) {
    const lum = probes.map(luminance).reduce((a, b) => a + b) / probes.length;
    if (contrast(lum, luminance(INK)) < 3) ink = INK_LIGHT;
  }
  const sun = p.gl === 'sun';
  let eyes = p.eye;
  if (p.gl !== 'none' && (eyes === 'big' || eyes === 'star')) eyes = 'bright';
  const narrow = body.narrow;
  const l = narrow ? cx - 3 : cx - 4;
  const r = narrow ? cx + 1 : cx + 2;
  const f = (x, yy, c) => put(x, yy, c ?? ink);
  const block = (x) => { f(x, y); f(x + 1, y); f(x, y + 1); f(x + 1, y + 1); };

  const eye = (kind, x, right) => {
    switch (kind) {
      case 'bright': block(x); f(x, y, WHITE); break;
      case 'dot': block(x); break;
      case 'happy':
        if (narrow) { f(x, y + 1); f(x + 1, y); f(right ? x + 2 : x - 1, y + 1); }
        else { const s = right ? x - 1 : x; f(s, y + 1); f(s + 1, y); f(s + 2, y); f(s + 3, y + 1); }
        break;
      case 'determined':
        f(x - (right ? 0 : 1), y); f(x, y); f(x + 1, y); f(x + (right ? 2 : 1), y);
        f(x, y + 1); f(x + 1, y + 1);
        break;
      case 'big':
        f(x, y - 1); f(x + 1, y - 1); block(x); f(x, y - 1, WHITE); f(x, y, WHITE);
        break;
      case 'star':
        f(x, y - 1); f(x - 1, y); f(x, y, WHITE); f(x + 1, y); f(x, y + 1);
        break;
      case 'calm':
        f(x, y + 1); f(x + 1, y + 1); f(right ? x + 2 : x - 1, y);
        break;
      default: break;
    }
  };

  layer = 'eyes';
  if (!sun) {
    if (eyes === 'wink') { eye('bright', l, false); eye('happy', r, true); }
    else if (eyes === 'star') { eye(eyes, l + 1, false); eye(eyes, r, true); }
    else { eye(eyes, l, false); eye(eyes, r, true); }
  }
  layer = 'mouth';
  const m = y + 3;
  switch (p.mouth) {
    case 'grin':
      for (let a = -2; a <= 2; a++) f(cx + a, m);
      f(cx - 1, m + 1, PINK); f(cx, m + 1, PINK); f(cx + 1, m + 1);
      break;
    case 'smile': f(cx - 2, m); f(cx + 1, m); f(cx - 1, m + 1); f(cx, m + 1); break;
    case 'wow': f(cx - 1, m); f(cx, m); f(cx - 1, m + 1); f(cx, m + 1); break;
    case 'flat': for (let a = -2; a <= 1; a++) f(cx + a, m); break;
    case 'cat':
      f(cx - 3, m); f(cx - 2, m + 1); f(cx - 1, m); f(cx, m); f(cx + 1, m + 1); f(cx + 2, m);
      break;
    case 'tongue':
      for (let a = -2; a <= 1; a++) f(cx + a, m);
      f(cx, m + 1, PINK); f(cx + 1, m + 1, PINK); f(cx, m + 2, PINK);
      break;
    case 'smirk': f(cx - 2, m + 1); f(cx - 1, m + 1); f(cx, m + 1); f(cx + 1, m); break;
    case 'teeth':
      for (let a = -2; a <= 1; a++) f(cx + a, m);
      f(cx - 1, m + 1, WHITE); f(cx, m + 1, WHITE); f(cx - 2, m + 1); f(cx + 1, m + 1);
      f(cx - 1, m + 2); f(cx, m + 2);
      break;
    default: break;
  }
  layer = 'cheeks';
  const cheek = hexOf('cheek', p.cheek);
  if (cheek != null) {
    if (narrow) { f(cx - 3, y + 2, cheek); f(cx + 2, y + 2, cheek); }
    else { f(cx - 6, y + 2, cheek); f(cx + 5, y + 2, cheek); }
  }

  const hw = Math.max(narrow ? 4 : 5, Math.min(8, Math.max(cx - rowMin, rowMax - cx + 1)));

  // 5) kulaklık
  layer = 'ears';
  if (p.ear === 'phones') {
    const cup = hexOf('accent', p.ec);
    const cupHi = mixColor(cup, WHITE, 0.45);
    const xl = cx - hw - 2;
    const xr = cx + hw;
    const bandTop = Math.max(solidTop - 1, ft - 6);
    const ax0 = xl + 0.5, ax1 = xr + 1.5;
    const axc = (ax0 + ax1) / 2;
    const ra = (ax1 - ax0) / 2;
    const base = y - 2;
    const rb = Math.max(2, base - bandTop);
    for (let t = 0; t <= 180; t++) {
      const ang = (t * Math.PI) / 180;
      put(dRound(axc - 0.5 + ra * Math.cos(ang)), dRound(base - rb * Math.sin(ang)), INK);
    }
    for (const x0 of [xl, xr]) {
      for (let x1 = x0; x1 < x0 + 2; x1++) for (let y1 = y - 1; y1 < y + 3; y1++) put(x1, y1, cup);
      put(x0 + (x0 < cx ? 0 : 1), y - 1, cupHi);
      for (let y2 = y - 2; y2 < y + 4; y2++) { put(x0 - 1, y2, INK); put(x0 + 2, y2, INK); }
      for (let x2 = x0 - 1; x2 < x0 + 3; x2++) { put(x2, y - 2, INK); put(x2, y + 3, INK); }
    }
  }
  if (p.ear === 'earbuds') {
    const bud = hexOf('accent', p.ec);
    const hi = mixColor(bud, WHITE, 0.5);
    const stem = mixColor(bud, WHITE, 0.3);
    for (const side of [-1, 1]) {
      const outer = side < 0 ? cx - hw - 2 : cx + hw + 1;
      const inner = outer - side;
      const edge = outer + side;
      for (const x of [inner, outer]) { put(x, y, INK); put(x, y + 1, bud); put(x, y + 2, bud); }
      put(outer, y + 1, hi);
      put(edge, y + 1, INK); put(edge, y + 2, INK);
      put(inner, y + 3, INK); put(outer, y + 3, stem); put(outer, y + 4, stem);
      put(edge, y + 3, INK); put(edge, y + 4, INK); put(inner, y + 4, INK); put(outer, y + 5, INK);
    }
  }

  // 6) gözlük
  layer = 'glasses';
  if (p.gl !== 'none') {
    const gc = hexOf('accent', p.gc);
    const lx = narrow ? [cx - 4, cx] : [cx - 5, cx + 1];
    if (sun) {
      const dark = p.gc === 'night' || p.gc === 'cream';
      const lens = dark ? 0x2a2540 : mixColor(gc, INK, 0.38);
      const glint = dark ? 0xdff2ff : mixColor(gc, WHITE, 0.55);
      for (const x0 of lx) {
        for (let x = x0; x < x0 + 4; x++) put(x, y - 1, INK);
        put(x0, y, INK); put(x0 + 1, y, glint); put(x0 + 2, y, lens); put(x0 + 3, y, INK);
        put(x0 + 1, y + 1, lens); put(x0 + 2, y + 1, lens);
      }
      if (!narrow) { put(cx - 1, y - 1, INK); put(cx, y - 1, INK); }
    } else {
      const thick = p.gl === 'thick';
      const fr = thick ? gc : INK;
      for (const x0 of lx) {
        put(x0 + 1, y - 1, fr); put(x0 + 2, y - 1, fr);
        if (thick) { put(x0, y - 1, fr); put(x0 + 3, y - 1, fr); }
        put(x0, y, fr); put(x0, y + 1, fr); put(x0 + 3, y, fr); put(x0 + 3, y + 1, fr);
        put(x0 + 1, y + 2, fr); put(x0 + 2, y + 2, fr);
      }
      if (!narrow) { put(cx - 1, y, fr); put(cx, y, fr); }
      if (thick) for (let x = lx[0]; x < lx[1] + 4; x++) put(x, y - 2, INK);
    }
  }

  // 7) şapka
  layer = 'hat';
  const hat = HATS[p.hat];
  if (hat) {
    const [hx, hbase, rows] = hat;
    const pal = { ...hatPalette(p.hat, hexOf('accent', p.hc)), k: INK };
    pal.w ??= WHITE;
    let below = 0;
    for (let dy = hbase + 1; dy < rows.length; dy++) {
      const row = rows[dy];
      for (let dx = 0; dx < row.length; dx++) {
        const ax = hx + dx;
        if (row[dx] !== '.' && ax >= -6 && ax <= 5) below = Math.max(below, dy - hbase);
      }
    }
    const baseY = Math.min(solidTop + 3, ft - 2 - below);
    const top = baseY - hbase;
    for (let dy = 0; dy < rows.length; dy++) {
      const row = rows[dy];
      for (let dx = 0; dx < row.length; dx++) {
        const c = pal[row[dx]];
        if (c != null) put(cx + hx + dx, top + dy, c);
      }
    }
  }

  // 8) parıltı
  layer = 'body';
  if (p.pat === 'sparkle') {
    for (const [sx, sy] of [[cx - 10, ft - 2], [cx + 9, ft + 5]]) {
      put(sx, sy, 0xffe9a8); put(sx - 1, sy + 1, 0xffe9a8); put(sx + 1, sy + 1, 0xffe9a8);
      put(sx, sy + 2, 0xffe9a8); put(sx, sy + 1, WHITE);
    }
  }

  const pixels = [];
  let left = 99, top = 99, right = -99, bottom = -99;
  for (const [k, c] of cells) {
    const [x, yy] = k.split(',').map(Number);
    pixels.push([x, yy, c, layers.get(k) ?? 'body', under.get(k)]);
    left = Math.min(left, x); right = Math.max(right, x);
    top = Math.min(top, yy); bottom = Math.max(bottom, yy);
  }
  return { pixels, left, top, right, bottom, background: backgroundOf(p) };
}
