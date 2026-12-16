// Pomi Salonu — izometrik, büyüyen çalışma salonu.
//
// Neden tek bir hazır görsel değil de kodla çizilen oda: aynı anda çalışan
// kişi sayısı 20 de olabilir 150 de. Sabit bir resimde koltuk sayısı sabittir;
// burada masa sıraları kişi sayısına göre eklenir, kafe ve dinlenme köşesi
// salonun yanına taşınır. Kamera açısı hiç değişmez; yalnız kaydırma ve
// yakınlaştırma vardır (izometrik çizim tek açıdan doğru görünür).
//
// Çizim düzeni: zemin + duvarlar → derinliğe göre sıralı nesneler (masa,
// sandalye, karakter…) → ekran uzayında yazılar (ad etiketi, sayaç). Kare
// yalnız bir şey değiştiğinde çizilir (kamera, veri, saniyelik sayaç).

import { pomiconSprite } from './pomicon.js';

// ── izometrik izdüşüm ──────────────────────────────────────────────────────
// 1 karo = 32×16 dünya pikseli. z yükseklik (dünya pikseli).
const TW = 32, TH = 16;
const P = (gx, gy, z = 0) => [(gx - gy) * (TW / 2), (gx + gy) * (TH / 2) - z];

const INK = '#27223D';
const LINE = 'rgba(39,34,61,0.55)';

// Mobilya paleti — uygulamanın kütüphane sahnesi ve konsept A'dan.
const C = {
  floorA: '#EBD5B3', floorB: '#E4CCA6', floorLine: 'rgba(160,118,70,0.18)',
  slabTop: '#D9BE95', slabL: '#C7A57A', slabR: '#B48F64',
  wallL: '#F8EEDB', wallR: '#F1E2C8', trim: '#C99A63', trimD: '#A87A48',
  wood: { top: '#E6B97E', l: '#C78F55', r: '#AD7743' },
  woodDark: { top: '#A97449', l: '#8A5A34', r: '#744A2A' },
  cream: { top: '#FFF8EA', l: '#EFE3C9', r: '#E0D0B0' },
  mint: { top: '#6ED3BA', l: '#2FB99B', r: '#23977E' },
  cherry: { top: '#FF8A98', l: '#FF5B6E', r: '#E8455B' },
  sun: { top: '#FFD877', l: '#FFC23D', r: '#E8A825' },
  sky: { top: '#9CCBF2', l: '#4FA3E3', r: '#3A86C4' },
  grape: { top: '#C2A4EC', l: '#9B6DD6', r: '#7F55B8' },
  steel: { top: '#C9C6D6', l: '#A19DB4', r: '#857F9C' },
  terracotta: { top: '#E99B76', l: '#D9774E', r: '#BF5F3A' },
};
const CUSHIONS = [C.mint, C.cherry, C.sun, C.sky, C.grape];
const BOOKS = ['#FF5B6E', '#2FB99B', '#FFC23D', '#4FA3E3', '#9B6DD6', '#F08434', '#EFE6D2', '#3D3558', '#97D8BB', '#F7B59A'];

// Tohumlu rastgele — salon her açılışta aynı görünür.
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

// ── çizim yardımcıları (dünya uzayında) ────────────────────────────────────
function poly(ctx, pts, fill, stroke = LINE) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
}

/** Kutu: (x,y) köşe, w×d karo taban, z taban yüksekliği, h boy. */
function box(ctx, x, y, z, w, d, h, col, stroke = LINE) {
  poly(ctx, [P(x, y + d, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x, y + d, z)], col.l, stroke);
  poly(ctx, [P(x + w, y, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x + w, y, z)], col.r, stroke);
  poly(ctx, [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], col.top, stroke);
}

/** y = sabit düzlemde (arka duvar / rafın ön yüzü) dörtgen. */
function quadY(ctx, y, x0, x1, z0, z1, fill, stroke = null) {
  poly(ctx, [P(x0, y, z0), P(x1, y, z0), P(x1, y, z1), P(x0, y, z1)], fill, stroke);
}
/** x = sabit düzlemde (sol duvar) dörtgen. */
function quadX(ctx, x, y0, y1, z0, z1, fill, stroke = null) {
  poly(ctx, [P(x, y0, z0), P(x, y1, z0), P(x, y1, z1), P(x, y0, z1)], fill, stroke);
}
/** Zemin üstünde (z sabit) dörtgen. */
function quadZ(ctx, z, x0, y0, x1, y1, fill, stroke = null) {
  poly(ctx, [P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)], fill, stroke);
}
/** Zeminde elips (halı, gölge). */
function floorEllipse(ctx, gx, gy, rx, ry, z, fill, stroke = null) {
  const [cx, cy] = P(gx, gy, z);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.transform(1, 0.5, -1, 0.5, 0, 0); // karo düzlemine eğ
  ctx.beginPath();
  ctx.ellipse(0, 0, rx * TW / 2 / 1, ry * TW / 2 / 1, 0, 0, Math.PI * 2);
  ctx.restore();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
}

// ── pomicon bitmap önbelleği ───────────────────────────────────────────────
// Her (kod, ton) için bir kez küçük bir tuvale çizilir; sonra her karede tek
// drawImage. Ton: soluk (duraklatmış) ve uyuyan (gözleri kapalı) görünümler.
const bitmapCache = new Map();
function pomiconBitmap(code, tone, bodies) {
  const key = `${code}|${tone}`;
  let hit = bitmapCache.get(key);
  if (hit) return hit;
  // Uyuyan: aynı avatar, gözler kapalı ("kapali") — uygulamadaki seçenek.
  const effective = tone === 'sleep'
    ? `${code.split(';').filter((p) => p && !p.startsWith('eye=')).join(';')};eye=kapali`
    : code;
  const s = pomiconSprite(effective, bodies);
  const w = s.right - s.left + 1, h = s.bottom - s.top + 1;
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const g = cv.getContext('2d');
  const img = g.createImageData(w, h);
  for (const [x, y, c] of s.pixels) {
    let r = (c >> 16) & 255, gg = (c >> 8) & 255, b = c & 255;
    if (tone === 'paused') {
      // CSS saturate(0.35) + hafif aydınlatma — uygulamadaki soluk ton gibi.
      const l = 0.2126 * r + 0.7152 * gg + 0.0722 * b;
      const s2 = 0.35;
      r = Math.min(255, (l + (r - l) * s2) * 1.08 + 10);
      gg = Math.min(255, (l + (gg - l) * s2) * 1.08 + 10);
      b = Math.min(255, (l + (b - l) * s2) * 1.08 + 10);
    }
    const i = ((y - s.top) * w + (x - s.left)) * 4;
    img.data[i] = r; img.data[i + 1] = gg; img.data[i + 2] = b; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  // Çapa: ızgaranın (12, 21) noktası koltuğa oturur (gövdenin alt çizgisi).
  hit = { canvas: cv, ox: s.left - 12, oy: s.top - 21, w, h, alpha: tone === 'paused' ? 0.78 : 1 };
  if (bitmapCache.size > 600) bitmapCache.clear();
  bitmapCache.set(key, hit);
  return hit;
}

// ── yerleşim ───────────────────────────────────────────────────────────────
// Masa blokları 4 koltukluk; sıralar arkadan öne dizilir. Sütun sayısı alanı
// kareye yakın tutacak şekilde seçilir. Kapasite yalnız gerektiğinde büyür,
// %55'in altına düşünce küçülür (veri her yenilendiğinde salon zıplamasın).
const SEAT_W = 1.5;          // koltuklar arası (karo) — sprite'lar çakışmasın
const SEATS_PER_BLOCK = 4;
const LAMP_W = 0.8;           // bloğun sol ucu: lamba burada, yüzlerin önünde değil
const BLOCK_W = LAMP_W + SEAT_W * SEATS_PER_BLOCK;
const AISLE = 1.5;
const ROW_D = 3.3;
const DESK_X0 = 2.2, DESK_Y0 = 3.2;

function planCapacity(needed, current) {
  const want = Math.max(16, Math.ceil(needed * 1.12) + 2); // hep birkaç boş koltuk
  if (current && needed <= current && needed >= current * 0.55) return current;
  const blocks = Math.ceil(want / SEATS_PER_BLOCK);
  const cols = Math.max(2, Math.min(6, Math.round(Math.sqrt(blocks * 0.62))));
  const rows = Math.ceil(blocks / cols);
  return cols * rows * SEATS_PER_BLOCK;
}

function buildLayout(capacity, breakCount, idleCount) {
  const blocks = capacity / SEATS_PER_BLOCK;
  const cols = Math.max(2, Math.min(6, Math.round(Math.sqrt(blocks * 0.62))));
  const rows = Math.ceil(blocks / cols);
  const deskEndX = DESK_X0 + cols * (BLOCK_W + AISLE) - AISLE;
  const deskEndY = DESK_Y0 + rows * ROW_D;

  const objects = [];
  const deskSeats = [];
  const R = rng(42);
  const add = (key, draw, bbox) => objects.push({ key, draw, bbox });

  // Masalar + sandalyeler + masa üstü
  let blockIndex = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (blockIndex++ >= blocks) break;
      const bx = DESK_X0 + c * (BLOCK_W + AISLE);
      const dy = DESK_Y0 + r * ROW_D;
      const block = { lit: false };
      add(bx + dy + 0.55, (ctx) => {
        box(ctx, bx, dy, 0, LAMP_W + 0.02, 0.95, 16, C.wood, null);
        ctx.strokeStyle = LINE;
        const seg = (a, b) => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); };
        seg(P(bx, dy, 16), P(bx + LAMP_W, dy, 16));
        seg(P(bx, dy + 0.95, 16), P(bx + LAMP_W, dy + 0.95, 16));
        seg(P(bx, dy + 0.95, 0), P(bx + LAMP_W, dy + 0.95, 0));
        seg(P(bx, dy, 16), P(bx, dy + 0.95, 16));
        seg(P(bx, dy + 0.95, 16), P(bx, dy + 0.95, 0));
        drawLamp(ctx, bx + 0.32, dy + 0.4, block.lit);
      });
      for (let s = 0; s < SEATS_PER_BLOCK; s++) {
        const gx = bx + LAMP_W + s * SEAT_W;
        const cushion = CUSHIONS[Math.floor(R() * CUSHIONS.length)];
        const bookCol = BOOKS[Math.floor(R() * BOOKS.length)];
        const variant = Math.floor(R() * 4);
        const last = s === SEATS_PER_BLOCK - 1;
        const seat = { gx: gx + SEAT_W / 2, gy: dy - 0.3, z: 11, kind: 'desk', key: gx + dy - 0.2, block };
        deskSeats.push(seat);
        // sandalye (karakterin arkasında)
        add(gx + dy - 1.2, (ctx) => {
          box(ctx, gx + 0.45, dy - 0.95, 0, 0.6, 0.12, 22, C.woodDark);
          box(ctx, gx + 0.4, dy - 0.85, 6, 0.7, 0.55, 3, cushion);
        });
        // masa parçası (karakterin önünde)
        add(gx + dy + 0.6, (ctx, t) => {
          const w = last ? SEAT_W : SEAT_W + 0.02;
          box(ctx, gx, dy, 0, w, 0.95, 16, C.wood, last ? LINE : null);
          if (!last) {
            // iç dikiş çizgisiz — uzun tek masa gibi görünsün
            ctx.strokeStyle = LINE;
            const a = P(gx, dy + 0.95, 16), b = P(gx + SEAT_W, dy + 0.95, 16);
            ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
            const c0 = P(gx, dy + 0.95, 0), c1 = P(gx + SEAT_W, dy + 0.95, 0);
            ctx.beginPath(); ctx.moveTo(c0[0], c0[1]); ctx.lineTo(c1[0], c1[1]); ctx.stroke();
            const d0 = P(gx, dy, 16), d1 = P(gx + SEAT_W, dy, 16);
            ctx.beginPath(); ctx.moveTo(d0[0], d0[1]); ctx.lineTo(d1[0], d1[1]); ctx.stroke();
          }
          // masa üstü: açık kitap / defter / kupa
          const mx = gx + 0.35, my = dy + 0.2;
          if (variant !== 3) {
            quadZ(ctx, 16.5, mx, my, mx + 0.75, my + 0.5, '#FFFDF6', LINE);
            ctx.strokeStyle = 'rgba(39,34,61,0.35)';
            const m0 = P(mx + 0.375, my, 16.5), m1 = P(mx + 0.375, my + 0.5, 16.5);
            ctx.beginPath(); ctx.moveTo(m0[0], m0[1]); ctx.lineTo(m1[0], m1[1]); ctx.stroke();
          } else {
            box(ctx, mx, my, 16, 0.7, 0.45, 2, { top: bookCol, l: bookCol, r: bookCol });
          }
          if (variant === 1) box(ctx, gx + 1.18, dy + 0.55, 16, 0.18, 0.18, 5, C.cream);
        });
      }
    }
  }

  // ── arka duvar rafları (y = 0 duvarı boyunca) ──
  const wallX1 = deskEndX + 10.5;
  for (let x = 0.4; x + 2 <= wallX1 - 9.5; x += 2.3) {
    const seed = Math.floor(x * 100);
    add(x + 0.2, (ctx) => drawShelf(ctx, x, 0, seed));
  }
  // sol duvar pencereleri kendi çiziminde (duvarla birlikte)

  // ── bitkiler ──
  const plants = [
    [0.7, DESK_Y0 - 1.6], [deskEndX + 0.6, DESK_Y0 - 1.6], [0.7, deskEndY - 0.5],
  ];
  for (const [px, py] of plants) add(px + py + 0.5, (ctx) => drawPlant(ctx, px, py, 1));

  // ── kafe (masaların sağında, arka duvara yaslı) ──
  const cx0 = deskEndX + 1.8;
  const cafeSeats = [];
  add(cx0 + 0.6, (ctx) => drawCafeBack(ctx, cx0));
  add(cx0 + 2.2, (ctx) => drawCounter(ctx, cx0));
  for (let i = 0; i < 5; i++) {
    const sx = cx0 + 0.6 + i * 1.5;
    const sy = 3.0;
    cafeSeats.push({ gx: sx + 0.3, gy: sy + 0.1, z: 16, kind: 'stool', key: sx + sy + 0.4 });
    add(sx + sy, (ctx) => drawStool(ctx, sx, sy));
  }
  // kafe masaları (2 kişilik)
  const tables = Math.max(2, Math.min(6, Math.ceil(Math.max(0, breakCount - 5) / 2) + 1));
  for (let i = 0; i < tables; i++) {
    const tx = cx0 + 1.2 + (i % 2) * 3.8;
    const ty = 5.6 + Math.floor(i / 2) * 2.6;
    add(tx + ty + 0.2, (ctx) => drawCafeTable(ctx, tx, ty));
    cafeSeats.push({ gx: tx - 0.55, gy: ty - 0.15, z: 8, kind: 'cafe', key: tx + ty - 0.6 });
    cafeSeats.push({ gx: tx + 1.05, gy: ty - 0.15, z: 8, kind: 'cafe', key: tx + ty + 0.35 });
    add(tx + ty - 0.9, (ctx) => drawCafeChair(ctx, tx - 0.85, ty - 0.55));
    add(tx + ty + 0.05, (ctx) => drawCafeChair(ctx, tx + 0.75, ty - 0.55));
  }
  const cafeEndY = 5.6 + Math.ceil(tables / 2) * 2.6;

  // ── dinlenme köşesi (kafenin önü) ──
  const ly0 = Math.max(cafeEndY + 0.8, 10);
  const lounge = [];
  const sofas = Math.max(1, Math.min(4, Math.ceil(idleCount / 3)));
  add(cx0 + ly0 - 1, (ctx) => floorEllipse(ctx, cx0 + 4, ly0 + 1.4 + (sofas > 2 ? 1.3 : 0), 3.6, 2.2 + (sofas > 2 ? 1 : 0), 0.5, 'rgba(151,216,187,0.55)', 'rgba(47,185,155,0.35)'));
  for (let i = 0; i < sofas; i++) {
    const sx = cx0 + 0.8 + (i % 2) * 4.1;
    const sy = ly0 + Math.floor(i / 2) * 2.9;
    add(sx + sy, (ctx) => drawSofaBack(ctx, sx, sy));
    for (let k = 0; k < 3; k++) {
      lounge.push({ gx: sx + 0.55 + k * 1.05, gy: sy + 0.55, z: 9, kind: 'sofa', key: sx + sy + 0.5 + k * 0.01 });
    }
    add(sx + sy + 0.9, (ctx) => drawSofaFront(ctx, sx, sy));
  }
  const loungeEndY = ly0 + Math.ceil(sofas / 2) * 2.9;
  add(cx0 + 3.6 + loungeEndY - 0.4, (ctx) => drawPlant(ctx, cx0 + 3.6, loungeEndY - 0.4, 1.2));

  // Ayakta mola verenler (kafe koltukları dolarsa)
  const standing = [];
  for (let i = 0; i < 40; i++) {
    const sx = cx0 + 0.6 + (i % 6) * 1.25;
    const sy = loungeEndY + 0.8 + Math.floor(i / 6) * 1.1;
    standing.push({ gx: sx, gy: sy, z: 0, kind: 'stand', key: sx + sy });
  }

  const X = Math.max(deskEndX + 10.5, cx0 + 9);
  const Y = Math.max(deskEndY + 1.2, loungeEndY + 1.2 + Math.ceil(Math.max(0, breakCount - cafeSeats.length) / 6) * 1.1);
  return { capacity, cols, rows, X, Y, objects, deskSeats, cafeSeats, lounge, standing, deskEndX, deskEndY };
}

// ── mobilya çizimleri ──────────────────────────────────────────────────────
function drawLamp(ctx, x, y, lit) {
  box(ctx, x - 0.12, y - 0.12, 16, 0.24, 0.24, 2, C.steel);
  const a = P(x, y, 18), b = P(x, y, 34);
  ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  ctx.lineWidth = 1;
  if (lit) {
    const [gx, gy] = P(x, y + 0.2, 16);
    const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, 26);
    g.addColorStop(0, 'rgba(255,214,120,0.55)');
    g.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(gx, gy, 26, 13, 0, 0, Math.PI * 2); ctx.fill();
  }
  const [hx, hy] = P(x, y, 34);
  ctx.fillStyle = lit ? '#FFC23D' : '#E9DCC3';
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.moveTo(hx - 6, hy + 4); ctx.lineTo(hx - 3, hy - 3); ctx.lineTo(hx + 3, hy - 3); ctx.lineTo(hx + 6, hy + 4);
  ctx.closePath(); ctx.fill(); ctx.stroke();
}

function drawShelf(ctx, x, y, seed) {
  const R = rng(seed);
  const w = 2, d = 0.55, h = 74;
  box(ctx, x, y, 0, w, d, h, C.woodDark, LINE);
  const fy = y + d;
  for (const z0 of [6, 28, 50]) {
    quadY(ctx, fy, x + 0.08, x + w - 0.08, z0, z0 + 18, '#5E3D24');
    let bx = x + 0.12;
    while (bx < x + w - 0.2) {
      const bw = 0.07 + R() * 0.07;
      const bh = 10 + R() * 7;
      const col = BOOKS[Math.floor(R() * BOOKS.length)];
      if (R() < 0.12) { bx += bw; continue; }
      quadY(ctx, fy, bx, Math.min(bx + bw, x + w - 0.1), z0, z0 + bh, col, 'rgba(39,34,61,0.35)');
      bx += bw + 0.008;
    }
    quadY(ctx, fy, x + 0.05, x + w - 0.05, z0 - 2, z0, '#A97449');
  }
}

function drawPlant(ctx, x, y, s) {
  box(ctx, x - 0.3 * s, y - 0.3 * s, 0, 0.6 * s, 0.6 * s, 12 * s, C.terracotta);
  const [cx, cy] = P(x, y, 12 * s);
  const blobs = [[0, -14, 11], [-9, -8, 9], [9, -9, 9], [-4, -22, 8], [6, -20, 8]];
  for (const [dx, dy, r] of blobs) {
    ctx.beginPath(); ctx.arc(cx + dx * s, cy + dy * s, r * s, 0, Math.PI * 2);
    ctx.fillStyle = '#3FAE6A'; ctx.fill(); ctx.strokeStyle = LINE; ctx.stroke();
  }
  for (const [dx, dy, r] of blobs) {
    ctx.beginPath(); ctx.arc(cx + dx * s - 2, cy + dy * s - 2, r * s * 0.45, 0, Math.PI * 2);
    ctx.fillStyle = '#6CCB8E'; ctx.fill();
  }
}

function drawCafeBack(ctx, x0) {
  // duvar rafı + kupalar + tabela
  box(ctx, x0 + 0.4, 0, 40, 6.6, 0.4, 3, C.wood);
  for (let i = 0; i < 9; i++) {
    const mx = x0 + 0.8 + i * 0.68;
    box(ctx, mx, 0.1, 43, 0.22, 0.22, 6, [C.cream, C.mint, C.cherry][i % 3]);
  }
  quadY(ctx, 0.02, x0 + 2.2, x0 + 5.0, 54, 72, '#3D3558', INK);
  ctx.save();
  const [tx, ty] = P(x0 + 3.6, 0.02, 63);
  ctx.translate(tx, ty); ctx.transform(1, 0.5, 0, 1, 0, 0);
  ctx.fillStyle = '#FFF8EA';
  ctx.font = '700 9px "Pixelify Sans", monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('POMI CAFE', 0, 0);
  ctx.restore();
}

function drawCounter(ctx, x0) {
  box(ctx, x0 + 0.2, 0.9, 0, 7.4, 1.1, 24, C.mint);
  box(ctx, x0 + 0.1, 0.85, 24, 7.6, 1.2, 3, C.cream);
  // espresso makinesi + pasta camekânı
  box(ctx, x0 + 1.0, 1.0, 27, 1.0, 0.7, 14, C.steel);
  box(ctx, x0 + 1.2, 1.55, 30, 0.25, 0.2, 4, { top: '#3D3558', l: '#3D3558', r: '#2B2440' });
  box(ctx, x0 + 4.6, 1.0, 27, 1.6, 0.8, 9, { top: 'rgba(220,240,245,0.75)', l: 'rgba(200,232,240,0.7)', r: 'rgba(180,220,232,0.7)' });
  box(ctx, x0 + 4.8, 1.2, 28, 0.35, 0.35, 3, C.cherry);
  box(ctx, x0 + 5.6, 1.2, 28, 0.35, 0.35, 3, C.sun);
  box(ctx, x0 + 2.6, 1.1, 27, 0.3, 0.3, 7, C.cream);
  box(ctx, x0 + 3.1, 1.1, 27, 0.3, 0.3, 7, C.cream);
}

function drawStool(ctx, x, y) {
  box(ctx, x + 0.22, y - 0.02, 0, 0.16, 0.16, 14, C.steel);
  box(ctx, x, y - 0.25, 14, 0.6, 0.6, 3, C.cherry);
}

function drawCafeTable(ctx, x, y) {
  box(ctx, x + 0.2, y + 0.05, 0, 0.14, 0.14, 15, C.steel);
  floorEllipse(ctx, x + 0.27, y + 0.12, 0.55, 0.55, 15, '#FFF8EA', LINE);
  box(ctx, x + 0.05, y - 0.05, 15, 0.18, 0.18, 4, C.cherry);
  box(ctx, x + 0.4, y + 0.2, 15, 0.18, 0.18, 4, C.mint);
}

function drawCafeChair(ctx, x, y) {
  box(ctx, x + 0.1, y, 0, 0.5, 0.1, 20, C.wood);
  box(ctx, x, y + 0.05, 6, 0.7, 0.6, 3, C.sun);
}

function drawSofaBack(ctx, x, y) {
  box(ctx, x, y, 0, 3.4, 0.45, 24, C.mint);
}
function drawSofaFront(ctx, x, y) {
  box(ctx, x, y + 0.45, 0, 3.4, 0.75, 9, { top: '#5CCBB0', l: '#2FB99B', r: '#23977E' });
  box(ctx, x - 0.3, y, 0, 0.32, 1.2, 15, C.mint);
  box(ctx, x + 3.4, y, 0, 0.32, 1.2, 15, C.mint);
}

// ── zemin + duvarlar ───────────────────────────────────────────────────────
function drawRoom(ctx, L) {
  const { X, Y } = L;
  // döşeme kalınlığı (bebek evi kesiti)
  poly(ctx, [P(0, Y, 0), P(X, Y, 0), P(X, Y, -10), P(0, Y, -10)], C.slabL);
  poly(ctx, [P(X, 0, 0), P(X, Y, 0), P(X, Y, -10), P(X, 0, -10)], C.slabR);
  poly(ctx, [P(0, 0), P(X, 0), P(X, Y), P(0, Y)], C.floorA, null);
  // parke şeritleri
  ctx.strokeStyle = C.floorLine;
  for (let y = 0.5; y < Y; y += 0.5) {
    const a = P(0, y), b = P(X, y);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  }
  const R = rng(7);
  for (let y = 0; y < Y; y += 0.5) {
    for (let x = R() * 2; x < X; x += 1.6 + R() * 1.4) {
      const a = P(x, y), b = P(x, y + 0.5);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    }
  }
  // pencerelerden düşen ışık
  for (let y = 2; y < Y - 2; y += 6) {
    quadZ(ctx, 0.2, 0, y, 3.4, y + 2.2, 'rgba(255,246,214,0.45)');
  }
  // duvarlar
  const WH = 96;
  poly(ctx, [P(0, 0, WH), P(X, 0, WH), P(X, 0, 0), P(0, 0, 0)], C.wallL, LINE);
  poly(ctx, [P(0, 0, WH), P(0, Y, WH), P(0, Y, 0), P(0, 0, 0)], C.wallR, LINE);
  // duvar kalınlığı (üst kenar)
  poly(ctx, [P(-0.35, -0.35, WH), P(X, -0.35, WH), P(X, 0, WH), P(0, 0, WH), P(0, Y, WH), P(-0.35, Y, WH)], '#E3CFAE', LINE);
  // süpürgelik
  quadY(ctx, 0.001, 0, X, 0, 6, C.trim);
  quadX(ctx, 0.001, 0, Y, 0, 6, C.trimD);
  // sol duvar pencereleri
  for (let y = 1.6; y < Y - 2; y += 6) {
    quadX(ctx, 0.01, y, y + 3.2, 30, 82, '#B8E2F0', INK);
    quadX(ctx, 0.02, y + 0.15, y + 3.05, 33, 79, '#D6F0F7');
    quadX(ctx, 0.03, y + 0.2, y + 1.2, 60, 76, 'rgba(255,255,255,0.55)');
    ctx.strokeStyle = C.trimD; ctx.lineWidth = 2;
    const m0 = P(0.03, y + 1.6, 30), m1 = P(0.03, y + 1.6, 82);
    ctx.beginPath(); ctx.moveTo(m0[0], m0[1]); ctx.lineTo(m1[0], m1[1]); ctx.stroke();
    const h0 = P(0.03, y, 56), h1 = P(0.03, y + 3.2, 56);
    ctx.beginPath(); ctx.moveTo(h0[0], h0[1]); ctx.lineTo(h1[0], h1[1]); ctx.stroke();
    ctx.lineWidth = 1;
    quadX(ctx, 0.05, y - 0.1, y + 3.3, 27, 30, C.trim, LINE);
  }
  // duvar saati
  const [kx, ky] = P(L.deskEndX - 1, 0.01, 78);
  ctx.save();
  ctx.translate(kx, ky); ctx.transform(1, 0.5, 0, 1, 0, 0);
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFDF6'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  const now = new Date();
  const hA = ((now.getHours() % 12) + now.getMinutes() / 60) / 12 * Math.PI * 2;
  const mA = now.getMinutes() / 60 * Math.PI * 2;
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(hA) * 4.5, -Math.cos(hA) * 4.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(mA) * 7, -Math.cos(mA) * 7); ctx.stroke();
  ctx.restore();
  ctx.lineWidth = 1;
}

// ── sahne ──────────────────────────────────────────────────────────────────
const STATE_LABEL = {
  focus: 'Odakta', break: 'Molada', paused: 'Duraklattı', done: 'Seansı bitirdi', idle: 'Bugün çalıştı',
};

export class Salon {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {object} bodies  pomicon gövde verisi
   * @param {object} hooks   { onSelect(person|seat|null), onHover(person|null) }
   */
  constructor(canvas, bodies, hooks = {}) {
    this.cv = canvas;
    this.ctx = canvas.getContext('2d');
    this.bodies = bodies;
    this.hooks = hooks;
    this.people = [];
    this.seatOf = new Map();      // user_id → koltuk (yer sabitliği)
    this.capacity = 0;
    this.layout = null;
    this.cam = { x: 0, y: 0, z: 1 };
    this.hover = null;
    this.selected = null;
    this.dirty = true;
    this.hits = [];
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this._bindInput();
    this._resize();
    new ResizeObserver(() => { this._resize(); }).observe(canvas);
    const loop = (t) => {
      // Sonraki kare önce istenir: çizimdeki bir hata döngüyü öldürmesin. Eskiden tam
      // ekrana geçişte kanvas bir an 0 boyuta inince çizim hata veriyor, döngü
      // duruyordu; sahne boş kalıyor, yakınlaştırma düğmeleri de "çalışmıyordu".
      this._raf = requestAnimationFrame(loop);
      if (!this.w || !this.h) return;
      // saniyelik sayaç + hafif animasyon: en fazla ~8 fps; kamera anında
      if (this.dirty || (!this.reduced && t - (this._lastAnim || 0) > (this.frameGap ?? 125))) {
        this._lastAnim = t;
        try {
          this._draw(t);
          this.dirty = false;
        } catch (err) {
          if (!this._drawFailed) console.warn('salon çizimi', err);
          this._drawFailed = true;
        }
      }
    };
    this._raf = requestAnimationFrame(loop);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(this._raf);
      else { this.dirty = true; this._raf = requestAnimationFrame(loop); }
    });
  }

  /** `focus_salon` satırları (+ pomicon kodu) ile salonu günceller. */
  setPeople(rows) {
    const seated = rows.filter((p) => p.state === 'focus' || p.state === 'paused' || p.state === 'done');
    const breakers = rows.filter((p) => p.state === 'break');
    const idle = rows.filter((p) => p.state === 'idle');
    const cap = planCapacity(seated.length, this.capacity);
    if (cap !== this.capacity || !this.layout ||
        this._breakCount !== Math.min(breakers.length, 17) || this._idleCount !== Math.min(idle.length, 12)) {
      const first = !this.layout;
      // Kapasite değişince masa sırası yeniden kurulur; eski koltuk eşleşmeleri geçersiz.
      if (cap !== this.capacity) this.seatOf.clear();
      this.capacity = cap;
      this._breakCount = Math.min(breakers.length, 17);
      this._idleCount = Math.min(idle.length, 12);
      this.layout = buildLayout(cap, this._breakCount, this._idleCount);
      if (first) this.fit(true);
    }
    const L = this.layout;
    // Yer sabitliği: kişi aynı bölgede kaldıkça aynı koltukta oturur.
    const assign = (list, seats, zone) => {
      const taken = new Set();
      const out = [];
      for (const p of list) {
        const prev = this.seatOf.get(p.user_id);
        if (prev && prev.zone === zone && seats[prev.i] && !taken.has(prev.i)) {
          taken.add(prev.i);
          out.push([p, prev.i]);
        }
      }
      let cursor = 0;
      for (const p of list) {
        if (out.some(([q]) => q === p)) continue;
        while (cursor < seats.length && taken.has(cursor)) cursor++;
        if (cursor >= seats.length) break;
        taken.add(cursor);
        out.push([p, cursor]);
      }
      for (const [p, i] of out) this.seatOf.set(p.user_id, { zone, i });
      return out.map(([p, i]) => ({ person: p, seat: seats[i] }));
    };
    // Masalar karışık dolsun (hep soldan sağa değil): koltuk sırası karıştırılır.
    if (!L.deskOrder) {
      const R = rng(99);
      L.deskOrder = L.deskSeats.map((s, i) => [R(), s]).sort((a, b) => a[0] - b[0]).map(([, s]) => s);
    }
    const breakSeats = [...L.cafeSeats, ...L.standing];
    this.placed = [
      ...assign(seated, L.deskOrder, 'desk'),
      ...assign(breakers, breakSeats, 'break'),
      ...assign(idle.slice(0, L.lounge.length), L.lounge, 'idle'),
    ];
    for (const s of L.deskSeats) s.block.lit = false;
    for (const { person, seat } of this.placed) if (seat.kind === 'desk' && person.state === 'focus') seat.block.lit = true;
    this.people = rows;
    this.counts = {
      focus: rows.filter((p) => p.state === 'focus').length,
      break: breakers.length,
      paused: rows.filter((p) => p.state === 'paused').length,
      done: rows.filter((p) => p.state === 'done').length,
      idle: idle.length,
      emptySeats: L.deskSeats.length - seated.length,
    };
    this._sortDrawables();
    this.dirty = true;
    return this.counts;
  }

  _sortDrawables() {
    const items = this.layout.objects.map((o) => ({ key: o.key, draw: o.draw }));
    for (const pl of this.placed) items.push({ key: pl.seat.key, person: pl.person, seat: pl.seat });
    // boş masa koltukları tıklanabilir (davet)
    const used = new Set(this.placed.map((p) => p.seat));
    this.emptySeats = this.layout.deskSeats.filter((s) => !used.has(s));
    items.sort((a, b) => a.key - b.key);
    this.drawables = items;
  }

  // ── kamera ──
  _resize() {
    const r = this.cv.getBoundingClientRect();
    // Tam ekran geçişinde kanvas bir an 0 boyutta görünür: eski ölçüyle kal.
    if (r.width < 2 || r.height < 2) return;
    const first = !this.w;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.w = r.width; this.h = r.height;
    this.cv.width = Math.round(r.width * this.dpr);
    this.cv.height = Math.round(r.height * this.dpr);
    if (this.layout) {
      if (first) this.fit();
      else this._clamp();
    }
    this.dirty = true;
  }

  worldBounds() {
    const { X, Y } = this.layout;
    const pts = [P(0, 0, 100), P(X, 0, 100), P(0, Y, 0), P(X, Y, -10)];
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    return { x0: Math.min(...xs) - 20, x1: Math.max(...xs) + 20, y0: Math.min(...ys) - 30, y1: Math.max(...ys) + 20 };
  }

  fitZoom() {
    const b = this.worldBounds();
    return Math.min(this.w / (b.x1 - b.x0), this.h / (b.y1 - b.y0));
  }

  fit(initial = false) {
    const b = this.worldBounds();
    const z = this.fitZoom();
    // İlk açılışta salonun kalabalık ortasına biraz yaklaş — sahne canlı görünsün.
    this.cam.z = initial ? Math.min(z * 1.35, 2.2) : z;
    this.cam.x = (b.x0 + b.x1) / 2;
    this.cam.y = (b.y0 + b.y1) / 2 + (initial ? -10 : 0);
    this._clamp();
    this.dirty = true;
  }

  zoomBy(f, sx = this.w / 2, sy = this.h / 2) {
    const [wx, wy] = this.toWorld(sx, sy);
    const z = Math.max(this.fitZoom() * 0.9, Math.min(5, this.cam.z * f));
    this.cam.z = z;
    // imlecin altındaki nokta yerinde kalsın
    this.cam.x = wx - (sx - this.w / 2) / z;
    this.cam.y = wy - (sy - this.h / 2) / z;
    this._clamp();
    this.dirty = true;
  }

  _clamp() {
    // Bozuk kamera (NaN, 0) bir daha düzelmez: sığdırmaya dön.
    if (!(this.cam.z > 0) || !Number.isFinite(this.cam.x) || !Number.isFinite(this.cam.y)) {
      const fz = this.w && this.h ? this.fitZoom() : 1;
      this.cam.z = fz > 0 ? fz : 1;
      this.cam.x = 0; this.cam.y = 0;
    }
    const b = this.worldBounds();
    const hw = this.w / 2 / this.cam.z, hh = this.h / 2 / this.cam.z;
    const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
    this.cam.x = (b.x1 - b.x0) < hw * 2 ? cx : Math.min(b.x1 - hw, Math.max(b.x0 + hw, this.cam.x));
    this.cam.y = (b.y1 - b.y0) < hh * 2 ? cy : Math.min(b.y1 - hh, Math.max(b.y0 + hh, this.cam.y));
  }

  toWorld(sx, sy) {
    return [(sx - this.w / 2) / this.cam.z + this.cam.x, (sy - this.h / 2) / this.cam.z + this.cam.y];
  }
  toScreen(wx, wy) {
    return [(wx - this.cam.x) * this.cam.z + this.w / 2, (wy - this.cam.y) * this.cam.z + this.h / 2];
  }

  _bindInput() {
    const cv = this.cv;
    const pointers = new Map();
    let drag = null, pinch = null, moved = false;
    cv.addEventListener('pointerdown', (e) => {
      cv.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, [e.offsetX, e.offsetY]);
      moved = false;
      if (pointers.size === 1) drag = { x: e.offsetX, y: e.offsetY, cx: this.cam.x, cy: this.cam.y };
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: this.cam.z };
        drag = null;
      }
    });
    cv.addEventListener('pointermove', (e) => {
      if (pointers.has(e.pointerId)) pointers.set(e.pointerId, [e.offsetX, e.offsetY]);
      if (pinch && pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        this.zoomBy((pinch.z * d / pinch.d) / this.cam.z, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        moved = true;
        return;
      }
      if (drag) {
        const dx = e.offsetX - drag.x, dy = e.offsetY - drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
        this.cam.x = drag.cx - dx / this.cam.z;
        this.cam.y = drag.cy - dy / this.cam.z;
        this._clamp();
        this.dirty = true;
        cv.style.cursor = 'grabbing';
        return;
      }
      const hit = this._hitTest(e.offsetX, e.offsetY);
      if (hit?.person !== this.hover?.person || hit?.seat !== this.hover?.seat || hit?.board !== this.hover?.board) {
        this.hover = hit;
        cv.style.cursor = hit ? 'pointer' : 'grab';
        this.hooks.onHover?.(hit, e.offsetX, e.offsetY);
        this.dirty = true;
      } else if (hit) this.hooks.onHover?.(hit, e.offsetX, e.offsetY);
    });
    const up = (e) => {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinch = null;
      if (pointers.size === 0) {
        // Tarayıcı kaydırmayı devralınca `pointercancel` gelir; bu bir tıklama değil.
        if (!moved && e.type === 'pointerup') {
          const hit = this._hitTest(e.offsetX, e.offsetY);
          this.selected = hit;
          this.hooks.onSelect?.(hit);
          this.dirty = true;
        }
        drag = null;
        cv.style.cursor = this.hover ? 'pointer' : 'grab';
      }
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', () => {
      if (this.hover) { this.hover = null; this.hooks.onHover?.(null); this.dirty = true; }
    });
    cv.addEventListener('wheel', (e) => {
      // Sayfaya gömülüyken düz tekerlek sayfayı kaydırır; yalnız ctrl/⌘ (ve dokunmatik
      // yüzeyde kıstırma, tarayıcı onu ctrl olarak bildirir) salonu yakınlaştırır.
      if (this.hooks.embedded && !e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      // dokunmatik yüzeyde iki parmak kaydırma = gezinme, ctrl/pinch = yakınlaştırma
      if (e.ctrlKey || e.metaKey || Math.abs(e.deltaY) > 40 && e.deltaMode === 0 && !e.deltaX) {
        this.zoomBy(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0022)), e.offsetX, e.offsetY);
      } else {
        this.cam.x += e.deltaX / this.cam.z;
        this.cam.y += e.deltaY / this.cam.z;
        this._clamp();
        this.dirty = true;
      }
    }, { passive: false });
    cv.addEventListener('keydown', (e) => {
      const step = 60 / this.cam.z;
      const k = e.key;
      if (k === '+' || k === '=') this.zoomBy(1.25);
      else if (k === '-') this.zoomBy(0.8);
      else if (k === 'ArrowLeft') this.cam.x -= step;
      else if (k === 'ArrowRight') this.cam.x += step;
      else if (k === 'ArrowUp') this.cam.y -= step;
      else if (k === 'ArrowDown') this.cam.y += step;
      else if (k === '0') this.fit();
      else return;
      e.preventDefault();
      this._clamp();
      this.dirty = true;
    });
  }

  _hitTest(sx, sy) {
    for (let i = this.hits.length - 1; i >= 0; i--) {
      const h = this.hits[i];
      if (sx >= h.x0 && sx <= h.x1 && sy >= h.y0 && sy <= h.y1) return h.target;
    }
    return null;
  }

  // ── kare ──
  _draw(t) {
    const { ctx, dpr, cam } = this;
    if (!this.layout) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.cv.width, this.cv.height);
    const z = cam.z * dpr;
    ctx.setTransform(z, 0, 0, z, (this.w / 2 - cam.x * cam.z) * dpr, (this.h / 2 - cam.y * cam.z) * dpr);
    ctx.lineWidth = 1;
    ctx.lineJoin = 'round';
    drawRoom(ctx, this.layout);

    // görünür alan (ayıklama için)
    const [vx0, vy0] = this.toWorld(-60, -80);
    const [vx1, vy1] = this.toWorld(this.w + 60, this.h + 60);
    const hits = [];
    const labels = [];
    const now = Date.now();
    for (const d of this.drawables) {
      if (d.draw) { d.draw(ctx, t); continue; }
      const { person, seat } = d;
      const [bx, by] = P(seat.gx, seat.gy, seat.z);
      if (bx < vx0 || bx > vx1 || by < vy0 || by > vy1) continue;
      const tone = person.state === 'paused' ? 'paused' : person.state === 'idle' ? 'sleep' : 'normal';
      const bmp = pomiconBitmap(person.pomicon || '', tone, this.bodies);
      // nefes: odaktakiler çok hafif iner kalkar (azaltılmış harekette yok)
      const bob = !this.reduced && person.state !== 'idle'
        ? Math.round(Math.sin(t / 900 + seat.gx * 1.7) * 0.6) : 0;
      const x = Math.round(bx + bmp.ox), y = Math.round(by + bmp.oy + bob);
      // gölge
      if (seat.kind === 'stand') floorEllipse(ctx, seat.gx, seat.gy, 0.42, 0.42, 0, 'rgba(39,34,61,0.16)');
      ctx.imageSmoothingEnabled = false;
      ctx.globalAlpha = bmp.alpha;
      ctx.drawImage(bmp.canvas, x, y);
      ctx.globalAlpha = 1;
      if (person.state === 'break') this._drawMug(ctx, bx + 9, by - 6, t);
      const [s0x, s0y] = this.toScreen(x, y);
      const [s1x, s1y] = this.toScreen(x + bmp.w, y + bmp.h);
      const target = { person, seat };
      hits.push({ x0: s0x, y0: s0y, x1: s1x, y1: s1y, target });
      labels.push({ person, seat, sx: (s0x + s1x) / 2, sy: s0y, target });
    }
    // boş koltuklar (davet): yalnız yakından tıklanabilir
    for (const seat of this.emptySeats) {
      const [bx, by] = P(seat.gx, seat.gy, seat.z);
      const [s0x, s0y] = this.toScreen(bx - 9, by - 18);
      const [s1x, s1y] = this.toScreen(bx + 9, by + 2);
      hits.unshift({ x0: s0x, y0: s0y, x1: s1x, y1: s1y, target: { seat, empty: true } });
      const isHover = this.hover?.seat === seat || this.selected?.seat === seat;
      if (isHover) {
        ctx.save();
        ctx.globalAlpha = 0.9;
        floorEllipse(ctx, seat.gx, seat.gy + 0.1, 0.5, 0.35, 9, 'rgba(47,185,155,0.35)', '#2FB99B');
        ctx.restore();
      }
    }
    this.hits = hits;

    // ── ekran uzayı: etiketler ──
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const showNames = cam.z >= 2.1;
    const showTimers = cam.z >= 2.6;
    for (const l of labels) {
      const isHover = this.hover?.person === l.person || this.selected?.person === l.person;
      if (l.person.state === 'idle' && !this.reduced) this._drawZzz(ctx, l.sx + 10 * cam.z / 2, l.sy, t, l.seat.gx);
      if (l.person.state === 'done') this._drawSparkle(ctx, l.sx, l.sy, t);
      if (!(showNames || isHover)) continue;
      const remain = l.person.state === 'focus' && l.person.ends_at ? Math.max(0, Date.parse(l.person.ends_at) - now) : null;
      const sub = (showTimers || isHover) && remain != null
        ? `${String(Math.floor(remain / 60000)).padStart(2, '0')}:${String(Math.floor(remain / 1000) % 60).padStart(2, '0')}`
        : null;
      this._drawTag(ctx, l.sx, l.sy - 4, l.person, sub, isHover);
    }
  }

  _drawTag(ctx, x, y, person, sub, strong) {
    const dot = { focus: '#2FB99B', break: '#FFC23D', paused: '#A19DB4', done: '#FF5B6E', idle: '#AD9EE5' }[person.state];
    ctx.font = '600 11px "Pixelify Sans", monospace';
    const name = person.username;
    const w1 = ctx.measureText(name).width;
    let w2 = 0;
    if (sub) { ctx.font = '500 10px "Pixelify Sans", monospace'; w2 = ctx.measureText(sub).width + 8; }
    const w = 16 + w1 + w2 + 8, h = 18;
    const bx = Math.round(x - w / 2), by = Math.round(y - h);
    ctx.fillStyle = strong ? '#27223D' : 'rgba(255,253,246,0.96)';
    ctx.strokeStyle = '#27223D';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(bx, by, w, h, 6); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(bx + 9, by + h / 2, 3, 0, Math.PI * 2); ctx.fillStyle = dot; ctx.fill();
    ctx.font = '600 11px "Pixelify Sans", monospace';
    ctx.fillStyle = strong ? '#FFFDF6' : '#27223D';
    ctx.textBaseline = 'middle';
    ctx.fillText(name, bx + 16, by + h / 2 + 0.5);
    if (sub) {
      ctx.font = '500 10px "Pixelify Sans", monospace';
      ctx.fillStyle = strong ? '#FFB3C1' : '#E8455B';
      ctx.fillText(sub, bx + 16 + w1 + 6, by + h / 2 + 0.5);
    }
    ctx.lineWidth = 1;
  }

  _drawZzz(ctx, x, y, t, seed) {
    const p = ((t / 2400) + seed * 0.37) % 1;
    ctx.font = '700 11px "Pixelify Sans", monospace';
    ctx.fillStyle = `rgba(99,92,125,${0.9 - p * 0.8})`;
    ctx.fillText('z', x + p * 8, y - p * 14);
    ctx.font = '700 8px "Pixelify Sans", monospace';
    ctx.fillText('z', x + 7 + p * 6, y - 8 - p * 10);
  }

  _drawSparkle(ctx, x, y, t) {
    const a = (t / 300) % (Math.PI * 2);
    ctx.fillStyle = '#FFC23D';
    for (let i = 0; i < 4; i++) {
      const ang = a + i * Math.PI / 2;
      const r = 14 + Math.sin(t / 200 + i) * 3;
      ctx.fillRect(Math.round(x + Math.cos(ang) * r) - 1, Math.round(y + 10 + Math.sin(ang) * r * 0.6) - 1, 3, 3);
    }
  }

  _drawMug(ctx, x, y, t) {
    ctx.fillStyle = '#FFFDF6'; ctx.strokeStyle = INK;
    ctx.fillRect(Math.round(x), Math.round(y), 5, 5);
    ctx.strokeRect(Math.round(x) + 0.5, Math.round(y) + 0.5, 4, 4);
    if (!this.reduced) {
      const p = (t / 1500) % 1;
      ctx.fillStyle = `rgba(255,255,255,${0.8 - p * 0.8})`;
      ctx.fillRect(Math.round(x + 1 + Math.sin(t / 300) * 1), Math.round(y - 3 - p * 6), 2, 2);
    }
  }
}

export { STATE_LABEL };
