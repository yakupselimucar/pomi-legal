// Karakter görsellerinin yüzü: göz, ağız, yanak ve gözlük uygulamadaki
// seçeneklere göre tuvale çizilir (A konseptinin dili: koyu kahve iri göz,
// beyaz parlama, pembe yanak). Yalnız önden görünen iki açıda (0, 1) yüz var.

/** Her tür ve ön açı için göz merkezleri (+yarıçaplar) ve ağız; yüzsüz tabanla
 *  eski yüzlü görselin farkından ölçüldü. Birim: karakter görseli pikseli. */
const FACE = {
  tomato:     [{ l: [108.8, 150.7, 11.5, 13], r: [176.8, 134.3, 9.5, 12.5], m: [149, 164] },
               { l: [65.3, 134.8, 9.5, 12.5], r: [133.6, 150.7, 11.5, 13], m: [94, 165] }],
  strawberry: [{ l: [106.7, 168.1, 9.5, 12], r: [173.7, 156.8, 8, 11], m: [142.6, 188] },
               { l: [57.4, 157, 8, 11], r: [124.5, 168.4, 9.5, 12], m: [88.5, 188] }],
  cactus:     [{ l: [91.2, 122.1, 9, 12], r: [151.7, 111.7, 8, 12], m: [124, 136] },
               { l: [83.2, 111.9, 8, 12], r: [143.6, 121.8, 9, 12], m: [110.2, 136] }],
  sunflower:  [{ l: [88.4, 112.8, 7.5, 11], r: [134.1, 106.6, 7, 10.5], m: [113.4, 128.5] },
               { l: [62.1, 106.6, 7, 10.5], r: [107.6, 113, 7.5, 11], m: [82.6, 128.5] }],
  sprout:     [{ l: [105.1, 141.6, 9.5, 12.5], r: [166.1, 135.1, 8, 12], m: [139.3, 156.7] },
               { l: [55.9, 135.1, 8, 12], r: [116.9, 141.6, 9.5, 12.5], m: [82.6, 156.7] }],
  flower:     [{ l: [88.9, 114.2, 7.5, 10], r: [133.5, 107.8, 6.5, 9.5], m: [113.7, 129.1] },
               { l: [56.6, 107.6, 6.5, 9.5], r: [101.2, 114.1, 7.5, 10], m: [76.5, 129] }],
  corn:       [{ l: [96.5, 147.7, 8, 10.5], r: [144.4, 137.8, 7, 10], m: [124.5, 158.7] },
               { l: [60.6, 137.8, 7, 10], r: [108.5, 147.7, 8, 10.5], m: [80.6, 158.7] }],
  carrot:     [{ l: [92.3, 149.2, 9, 11], r: [150.3, 137.5, 8, 10.5], m: [126, 156.9] },
               { l: [55.3, 137.7, 8, 10.5], r: [113.7, 149.1, 9, 11], m: [79.8, 156.9] }],
  pepper: [{ l: [92.8, 148.2, 9.5, 11.5], r: [146.7, 137.3, 7.5, 10.5], m: [123.6, 156.9] },
           { l: [46.3, 137.4, 7.5, 10.5], r: [100.2, 148.2, 9.5, 11.5], m: [69.3, 156.8] }],
  pumpkin: [{ l: [162.9, 175.0, 13, 13.5], r: [228.5, 153.7, 11.5, 13.5], m: [202.5, 179.7] },
            { l: [63.7, 154.1, 12, 13], r: [129.3, 174.5, 13, 13.5], m: [89.7, 179.9] }],
  pine: [{ l: [124.3, 167.7, 10.5, 10.5], r: [173.8, 153.3, 9, 10.5], m: [154.2, 171.7] },
         { l: [58.3, 153.3, 9, 10.5], r: [107.9, 167.7, 10, 10.5], m: [78.0, 171.7] }],
  blueberry: [{ l: [168.5, 158.8, 11, 11], r: [232.7, 135.1, 9.5, 11], m: [208.5, 165.4] },
              { l: [55.3, 135.2, 9.5, 11], r: [119.5, 158.9, 10.5, 11], m: [80.2, 165.7] }],
  lavender: [{ l: [112.3, 179.1, 9.5, 9.5], r: [158.1, 162.8, 8, 9], m: [139.4, 182.7] },
             { l: [32.1, 162.8, 7.5, 9], r: [77.8, 179.2, 9.5, 9.5], m: [50.7, 182.9] }],
  tree: [{ l: [153.0, 161.3, 13, 13.5], r: [215.0, 138.1, 11, 13.5], m: [191.3, 165.1] },
         { l: [44.7, 125.9, 11, 13.5], r: [106.9, 149.1, 13, 13.5], m: [68.5, 152.9] }],
  tulip: [{ l: [106.2, 149.3, 9, 9], r: [157.4, 136.8, 7.5, 9], m: [136.4, 154.8] },
          { l: [25.7, 138.8, 7, 9], r: [77.0, 152.0, 9, 9.5], m: [46.8, 157.0] }],
  bonsai: [{ l: [115.1, 102.3, 10.5, 10.5], r: [162.3, 86.3, 9.5, 10.5], m: [143.0, 105.2] },
           { l: [51.9, 86.2, 9.5, 10], r: [99.4, 102.5, 10.5, 10.5], m: [71.5, 105.5] }],
  sakura: [{ l: [141.3, 149.2, 8.5, 9.5], r: [191.9, 130.6, 8, 9.5], m: [170.9, 151.1] },
           { l: [60.5, 130.6, 7.5, 9.5], r: [111.2, 149.3, 8, 9], m: [81.3, 151.1] }],
  lotus: [{ l: [110.8, 141.5, 7.5, 9], r: [154.1, 125.2, 6.5, 8.5], m: [136.2, 146.4] },
          { l: [47.6, 125.2, 6, 8.5], r: [90.4, 141.6, 7.5, 9], m: [65.2, 146.4] }],
  snowdrop: [{ l: [126.5, 162.9, 7, 7.5], r: [168.2, 148.0, 6, 8], m: [151.5, 167.6] },
             { l: [58.9, 148.0, 6, 8], r: [100.7, 162.8, 7, 7.5], m: [75.5, 167.6] }],
  moonshroom: [{ l: [134.4, 172.9, 8, 8], r: [178.1, 158.5, 7, 8.5], m: [161.0, 174.9] },
               { l: [61.3, 159.2, 6.5, 8.5], r: [104.8, 173.4, 8, 8.5], m: [78.2, 175.7] }],
  goldtomato: [{ l: [158.1, 175.4, 14, 14], r: [228.5, 152.0, 11.5, 14], m: [201.1, 178.1] },
               { l: [47.8, 152.0, 12, 14], r: [118.0, 175.2, 14, 14], m: [74.9, 177.9] }],
  crystalcactus: [{ l: [128.2, 147.6, 7, 7.5], r: [170.1, 134.3, 6, 7.5], m: [154.5, 151.7] },
                  { l: [55.0, 134.3, 6, 7.5], r: [97.1, 147.6, 7, 7.5], m: [71.0, 151.7] }],
  rainbowcorn: [{ l: [118.6, 164.6, 7.5, 8.5], r: [163.5, 147.3, 7, 9], m: [145.1, 164.7] },
                { l: [46.7, 147.5, 7, 8.5], r: [91.5, 164.5, 8, 8.5], m: [64.9, 164.7] }],
  dragonfruit: [{ l: [129.3, 175.7, 9, 8], r: [180.7, 159.5, 7.5, 8.5], m: [159.6, 180.4] },
                { l: [44.4, 159.6, 7.5, 8.5], r: [96.1, 175.7, 8.5, 8], m: [65.9, 180.5] }],
  ghostchili: [{ l: [100.9, 144.4, 9, 9], r: [149.2, 129.3, 7, 9], m: [130.5, 150.4] },
               { l: [35.8, 128.8, 6.5, 8.5], r: [84.2, 144.3, 9, 9], m: [54.4, 150.3] }],
  frostpine: [{ l: [132.4, 146.6, 8.5, 8.5], r: [176.8, 133.2, 7.5, 8], m: [158.7, 148.7] },
              { l: [60.0, 132.4, 7, 8], r: [104.0, 146.0, 8, 8], m: [78.4, 148.0] }],
  gradsprout: [{ l: [96.0, 143.3, 9, 8.5], r: [142.5, 129.4, 7.5, 8.5], m: [123.1, 147.4] },
               { l: [35.9, 129.5, 7, 8.5], r: [82.3, 143.2, 8.5, 8.5], m: [55.1, 147.5] }],
  earthsapling: [{ l: [83.9, 143.7, 9.5, 9.5], r: [123.6, 133.6, 7.5, 9.5], m: [107.1, 151.7] },
                 { l: [41.6, 133.7, 7.5, 10], r: [81.3, 143.8, 9.5, 10], m: [58.0, 151.9] }],
};

const INK = '#3A1A1C';
const INK_LIGHT = '#FFF4E4';
const CHEEK = { pink: 'rgba(255,128,140,0.72)', peach: 'rgba(255,170,110,0.8)' };

function ellipse(g, x, y, rx, ry, fill) {
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fillStyle = fill; g.fill();
}
function stroke(g, color, width, path) {
  g.beginPath(); path();
  g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round'; g.lineJoin = 'round';
  g.stroke();
}

function eye(g, kind, x, rx, ry, side, ink) {
  const glint = (gx, gy, r) => ellipse(g, x + gx, gy, r, r, ink === INK ? '#fff' : INK);
  const happy = () => stroke(g, ink, rx * 0.55, () => { g.moveTo(x - rx, ry * 0.25); g.quadraticCurveTo(x, -ry * 1.05, x + rx, ry * 0.25); });
  switch (kind) {
    case 'happy': happy(); break;
    case 'calm':
      stroke(g, ink, rx * 0.5, () => { g.moveTo(x - rx, -ry * 0.1); g.quadraticCurveTo(x, ry * 0.85, x + rx, -ry * 0.1); });
      break;
    case 'dot': ellipse(g, x, 0, rx * 0.72, ry * 0.68, ink); break;
    case 'determined':
      // üstü eğik göz kapağıyla kesilmiş göz + kaş (ortaya doğru iner)
      g.save();
      g.beginPath();
      g.moveTo(x - rx * 1.6, -ry * (side < 0 ? 0.75 : 0.15));
      g.lineTo(x + rx * 1.6, -ry * (side < 0 ? 0.15 : 0.75));
      g.lineTo(x + rx * 1.6, ry * 1.6); g.lineTo(x - rx * 1.6, ry * 1.6);
      g.clip();
      ellipse(g, x, 0, rx, ry, ink); glint(-rx * 0.25, ry * 0.05, rx * 0.26);
      g.restore();
      stroke(g, ink, rx * 0.48, () => { g.moveTo(x - rx * 1.25, -ry * (side < 0 ? 1.15 : 0.55)); g.lineTo(x + rx * 1.25, -ry * (side < 0 ? 0.55 : 1.15)); });
      break;
    case 'big':
      ellipse(g, x, -ry * 0.05, rx * 1.32, ry * 1.26, ink);
      glint(-rx * 0.4, -ry * 0.48, rx * 0.56); glint(rx * 0.48, ry * 0.45, rx * 0.26);
      break;
    case 'star': {
      ellipse(g, x, 0, rx * 1.2, ry * 1.12, ink);
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 - Math.PI / 2, k = i % 2 ? 0.28 : 0.9;
        g.lineTo(x + Math.cos(a) * rx * k, Math.sin(a) * ry * k);
      }
      g.closePath(); g.fillStyle = '#FFE38A'; g.fill();
      break;
    }
    default: // bright
      ellipse(g, x, 0, rx, ry, ink);
      glint(-rx * 0.3, -ry * 0.36, rx * 0.4); glint(rx * 0.34, ry * 0.36, rx * 0.18);
  }
}

function mouth(g, kind, w, ink) {
  const line = w * 0.2;
  const tongue = '#FF7D92';
  const bowl = (depth) => { g.beginPath(); g.moveTo(-w * 0.62, -w * 0.12); g.quadraticCurveTo(0, -w * 0.02, w * 0.62, -w * 0.12); g.quadraticCurveTo(w * 0.42, depth, 0, depth); g.quadraticCurveTo(-w * 0.42, depth, -w * 0.62, -w * 0.12); g.closePath(); };
  const filled = (depth, teeth) => {
    bowl(depth); g.fillStyle = INK; g.fill();
    g.save(); g.clip();
    if (teeth) { g.fillStyle = '#FFFDF6'; g.fillRect(-w, -w * 0.3, w * 2, w * 0.46); g.fillRect(-w, depth - w * 0.18, w * 2, w * 0.3); }
    else ellipse(g, 0, depth, w * 0.4, w * 0.3, tongue);
    g.restore();
    bowl(depth); g.strokeStyle = ink; g.lineWidth = line * 0.7; g.stroke();
  };
  switch (kind) {
    case 'grin': filled(w * 0.66, false); break;
    case 'teeth': filled(w * 0.62, true); break;
    case 'wow': ellipse(g, 0, w * 0.18, w * 0.28, w * 0.36, ink); ellipse(g, 0, w * 0.36, w * 0.16, w * 0.14, tongue); break;
    case 'flat': stroke(g, ink, line, () => { g.moveTo(-w * 0.45, w * 0.1); g.lineTo(w * 0.45, w * 0.1); }); break;
    case 'cat':
      stroke(g, ink, line, () => { g.moveTo(-w * 0.62, -w * 0.05); g.quadraticCurveTo(-w * 0.36, w * 0.48, 0, w * 0.02); g.quadraticCurveTo(w * 0.36, w * 0.48, w * 0.62, -w * 0.05); });
      break;
    case 'tongue':
      g.beginPath(); g.moveTo(-w * 0.04, w * 0.16); g.quadraticCurveTo(0, w * 0.72, w * 0.26, w * 0.62); g.quadraticCurveTo(w * 0.46, w * 0.46, w * 0.4, w * 0.1); g.closePath();
      g.fillStyle = tongue; g.fill(); g.strokeStyle = ink; g.lineWidth = line * 0.7; g.stroke();
      stroke(g, ink, line, () => { g.moveTo(-w * 0.55, 0); g.quadraticCurveTo(0, w * 0.34, w * 0.55, 0); });
      break;
    case 'smirk': stroke(g, ink, line, () => { g.moveTo(-w * 0.5, w * 0.24); g.quadraticCurveTo(w * 0.15, w * 0.34, w * 0.55, -w * 0.12); }); break;
    default: // smile
      stroke(g, ink, line, () => { g.moveTo(-w * 0.48, 0); g.quadraticCurveTo(0, w * 0.56, w * 0.48, 0); });
  }
}

function glasses(g, kind, d, l, r, tint) {
  const hex = `#${tint.toString(16).padStart(6, '0')}`;
  // Güneş gözlüğü dolu olduğu için daha küçük: yüzü yutmasın.
  const R = Math.max(l[2], r[2]) * (kind === 'sun' ? 1.75 : 2.3);
  const frame = kind === 'thick' ? hex : INK;
  const width = kind === 'thick' ? R * 0.26 : R * 0.16;
  const lens = (x, rad) => {
    g.beginPath();
    if (kind === 'round') g.ellipse(x, 0, rad, rad * 1.02, 0, 0, Math.PI * 2);
    else if (kind === 'sun') g.roundRect(x - rad * 1.05, -rad * 0.72, rad * 2.1, rad * 1.44, rad * 0.6);
    else g.roundRect(x - rad * 1.08, -rad * 0.86, rad * 2.16, rad * 1.72, rad * 0.4);
  };
  const radL = Math.min(R * (l[2] >= r[2] ? 1 : 0.92), d * 0.9), radR = Math.min(R * (r[2] >= l[2] ? 1 : 0.92), d * 0.9);
  for (const [x, rad] of [[-d, radL], [d, radR]]) {
    lens(x, rad);
    if (kind === 'sun') {
      g.fillStyle = '#2A1F33'; g.fill();
      g.save(); g.clip();
      g.globalAlpha = 0.42; g.fillStyle = hex; g.fillRect(x - rad * 2, -rad * 2, rad * 4, rad * 4); g.globalAlpha = 1;
      stroke(g, 'rgba(255,255,255,0.75)', rad * 0.2, () => { g.moveTo(x - rad * 0.6, -rad * 0.1); g.lineTo(x - rad * 0.15, -rad * 0.55); });
      g.restore();
    } else {
      g.fillStyle = 'rgba(214,240,255,0.16)'; g.fill();
    }
    lens(x, rad);
    g.strokeStyle = frame; g.lineWidth = width; g.stroke();
  }
  stroke(g, frame, width, () => { g.moveTo(-d + radL, -R * 0.12); g.quadraticCurveTo(0, -R * 0.42, d - radR, -R * 0.12); });
  stroke(g, frame, width, () => { g.moveTo(-d - radL, -R * 0.1); g.lineTo(-d - radL - R * 0.45, -R * 0.24); });
  stroke(g, frame, width, () => { g.moveTo(d + radR, -R * 0.1); g.lineTo(d + radR + R * 0.45, -R * 0.24); });
}

/**
 * `(ox, oy)` karakter görselinin tuvaldeki sol üstü. `p` çözülmüş Pomicon,
 * `lightInk` koyu gövdede açık renk çizgi, `glassTint` gözlük aksan rengi.
 */
export function drawFace(g, species, view, ox, oy, p, { lightInk = false, glassTint = 0x3d3558 } = {}) {
  const f = FACE[species]?.[view];
  if (!f) return;   // sırt açıları
  const ink = lightInk ? INK_LIGHT : INK;
  const cx = (f.l[0] + f.r[0]) / 2, cy = (f.l[1] + f.r[1]) / 2;
  const dx = f.r[0] - f.l[0], dy = f.r[1] - f.l[1];
  const d = Math.hypot(dx, dy) / 2, a = Math.atan2(dy, dx);
  const mx = (f.m[0] - cx) * Math.cos(-a) - (f.m[1] - cy) * Math.sin(-a);
  const my = (f.m[0] - cx) * Math.sin(-a) + (f.m[1] - cy) * Math.cos(-a);

  g.save();
  g.translate(ox + cx, oy + cy);
  g.rotate(a);
  if (CHEEK[p.cheek]) {
    ellipse(g, -d - f.l[2] * 0.95, f.l[3] * 1.55, f.l[2] * 1.05, f.l[3] * 0.5, CHEEK[p.cheek]);
    ellipse(g, d + f.r[2] * 0.95, f.r[3] * 1.55, f.r[2] * 1.05, f.r[3] * 0.5, CHEEK[p.cheek]);
  }
  const sun = p.gl === 'sun';
  if (!sun) {
    // Gözlük varken iri/yıldız göz çerçeveden taşar (uygulama da sadeleştirir).
    const eyes = p.gl !== 'none' && (p.eye === 'big' || p.eye === 'star') ? 'bright' : p.eye;
    eye(g, eyes === 'wink' ? 'bright' : eyes, -d, f.l[2], f.l[3], -1, ink);
    eye(g, eyes === 'wink' ? 'happy' : eyes, d, f.r[2], f.r[3], 1, ink);
  }
  g.translate(mx, my);
  mouth(g, p.mouth, d * 0.68, ink);
  g.translate(-mx, -my);
  if (p.gl !== 'none') glasses(g, p.gl, d, f.l, f.r, glassTint);
  g.restore();
}
