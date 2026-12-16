// Salonun ortamı: ziyaretçinin saatine ve takvimine göre gece/gündüz, mevsim, hava.
//
// Sunucu ya da konum izni istenmez: saat cihazdan, yarımküre saat diliminden
// okunur. Güneş saatleri yaklaşıktır (orta enlem); amaç gerçekçi his, almanak
// değil. Aynı günde herkes aynı havayı görsün diye hava tarihten türetilir.
//
// Önizleme: `?saat=22:30&mevsim=kis&hava=kar`
//   mevsim: kis | ilkbahar | yaz | sonbahar
//   hava:   acik | yagmur | kar | yaprak | cicek

const SEASONS = { kis: 'winter', ilkbahar: 'spring', yaz: 'summer', sonbahar: 'autumn' };
const WEATHER = { acik: 'clear', yagmur: 'rain', kar: 'snow', yaprak: 'leaves', cicek: 'petals' };

const SOUTH = /^(America\/(Sao_Paulo|Bahia|Fortaleza|Recife|Maceio|Belem|Manaus|Cuiaba|Campo_Grande|Araguaina|Santarem|Porto_Velho|Rio_Branco|Noronha|Argentina|Buenos_Aires|Montevideo|Santiago|Asuncion|La_Paz|Lima)|Australia\/|Pacific\/Auckland|Africa\/(Johannesburg|Maputo|Windhoek|Luanda))/;
const TROPIC = /^(Asia\/(Jakarta|Pontianak|Makassar|Jayapura|Manila|Kuala_Lumpur|Singapore|Bangkok|Ho_Chi_Minh|Colombo)|America\/(Fortaleza|Recife|Belem|Manaus|Bogota|Caracas|Panama|Guayaquil)|Africa\/(Lagos|Accra|Nairobi|Abidjan|Kinshasa|Dar_es_Salaam))/;
const NO_SNOW = /^(Asia\/(Riyadh|Dubai|Qatar|Kuwait|Muscat|Karachi|Kolkata|Dhaka|Gaza|Jerusalem)|Africa\/)/;

const DECEMBER_FIRST = { north: ['winter', 'spring', 'summer', 'autumn'], south: ['summer', 'autumn', 'winter', 'spring'] };

const hash = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

// ── günün saatine göre ışık ─────────────────────────────────────────────
// top/low: gökyüzü · room: odaya çarpılan renk (beyaz = dokunma) · lamp: lambaların
// gücü · sun: yere düşen ışık lekesinin rengi ve saydamlığı · stars: yıldızlar.
const NIGHT = { top: [16, 20, 52], low: [52, 52, 104], room: [128, 126, 182], lamp: 1, sun: [150, 180, 255], patch: 0.12, stars: 1 };
const DAWN = { top: [84, 92, 162], low: [240, 164, 160], room: [198, 176, 208], lamp: 0.65, sun: [255, 190, 170], patch: 0.14, stars: 0.25 };
const SUNRISE = { top: [140, 190, 232], low: [255, 212, 160], room: [255, 232, 212], lamp: 0.3, sun: [255, 214, 140], patch: 0.36, stars: 0 };
const DAY = { top: [128, 194, 240], low: [218, 242, 252], room: [255, 255, 255], lamp: 0.12, sun: [255, 240, 180], patch: 0.34, stars: 0 };
const GOLDEN = { top: [120, 164, 220], low: [255, 204, 122], room: [255, 228, 194], lamp: 0.35, sun: [255, 178, 80], patch: 0.42, stars: 0 };
const SUNSET = { top: [96, 90, 164], low: [255, 138, 100], room: [240, 188, 182], lamp: 0.7, sun: [255, 140, 90], patch: 0.3, stars: 0.1 };
const DUSK = { top: [44, 46, 106], low: [150, 100, 150], room: [170, 154, 200], lamp: 0.92, sun: [180, 160, 255], patch: 0.1, stars: 0.6 };

function lightAt(hour, rise, set) {
  const keys = [
    [0, NIGHT], [rise - 1.2, NIGHT], [rise - 0.4, DAWN], [rise + 0.3, SUNRISE], [rise + 2, DAY],
    [set - 2, DAY], [set - 0.8, GOLDEN], [set, SUNSET], [set + 0.6, DUSK], [set + 1.6, NIGHT], [24, NIGHT],
  ];
  let i = 0;
  while (i < keys.length - 2 && hour >= keys[i + 1][0]) i++;
  const [h0, a] = keys[i], [h1, b] = keys[i + 1];
  const t = Math.min(1, Math.max(0, (hour - h0) / (h1 - h0 || 1)));
  const out = {};
  for (const k of Object.keys(a)) out[k] = Array.isArray(a[k]) ? mix(a[k], b[k], t) : lerp(a[k], b[k], t);
  return out;
}

function weatherFor(season, date, zone, south) {
  const day = date.getFullYear() * 1000 + Math.floor((date - new Date(date.getFullYear(), 0, 0)) / 86400000);
  const r = hash(day, 17);
  const tropical = TROPIC.test(zone);
  if (tropical) return r < 0.35 ? 'rain' : 'clear';
  if (season === 'winter') {
    if (south || NO_SNOW.test(zone)) return r < 0.4 ? 'rain' : 'clear';
    return r < 0.6 ? 'snow' : 'clear';
  }
  if (season === 'autumn') return r < 0.3 ? 'rain' : 'leaves';
  if (season === 'spring') return r < 0.25 ? 'rain' : 'petals';
  return 'clear';
}

/** O anın ortamı. `params`: önizleme için adres çubuğu parametreleri. */
export function ambientAt(now = new Date(), params = new URLSearchParams(), zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '') {
  const south = SOUTH.test(zone), tropical = TROPIC.test(zone);
  const season = SEASONS[params.get('mevsim')] ?? DECEMBER_FIRST[south ? 'south' : 'north'][Math.floor(((now.getMonth() + 1) % 12) / 3)];
  const preview = /^(\d{1,2})(?::(\d{2}))?$/.exec(params.get('saat') ?? '');
  const hour = preview ? (Number(preview[1]) % 24) + Number(preview[2] ?? 0) / 60 : now.getHours() + now.getMinutes() / 60;
  // Gün uzunluğu mevsimle salınır; en uzun gün kuzeyde 21 Haziran.
  const doy = (now - new Date(now.getFullYear(), 0, 0)) / 86400000;
  const swing = (tropical ? 0.4 : 2.8) * (south ? -1 : 1);
  const length = 12 + swing * Math.cos((2 * Math.PI * (doy - 172)) / 365);
  const rise = 12.75 - length / 2, set = 12.75 + length / 2;
  const light = lightAt(hour, rise, set);
  const weather = WEATHER[params.get('hava')] ?? weatherFor(season, now, zone, south);

  const overcast = weather === 'rain' ? 0.6 : weather === 'snow' ? 0.45 : 0;
  if (overcast) {
    const day = 1 - light.stars;
    light.top = mix(light.top, mix([40, 44, 70], [150, 160, 180], day), overcast);
    light.low = mix(light.low, mix([66, 68, 96], [206, 212, 224], day), overcast);
    light.room = mix(light.room, [184, 190, 214], overcast * 0.5 * day);
    light.lamp = Math.max(light.lamp, overcast * 0.75);
    light.patch *= 1 - overcast;
    light.stars *= 1 - overcast;
  }

  // Güneş (gündüz) ya da ay (gece) gökyüzünde soldan sağa yürür.
  const daytime = hour >= rise && hour <= set;
  const orbit = daytime ? (hour - rise) / length : ((hour - set + 24) % 24) / (24 - length);
  return { ...light, season, weather, hour, daytime, orbit, south };
}

// ── pencere manzarası ───────────────────────────────────────────────────
// Pencere görseli sol duvar düzlemindedir: sağ kenara doğru her 2 pikselde 1
// yükselir. Manzara düz bir (u, h) düzleminde çizilip bu eğime yatırılır.
const SPRITE = { w: 376, h: 597, base: 594, height: 409 };

const FOLIAGE = {
  spring: { far: [168, 204, 148], leaf: [[124, 184, 92], [152, 204, 108]], dot: [[255, 176, 200], [255, 214, 228]] },
  summer: { far: [128, 176, 122], leaf: [[78, 148, 72], [112, 176, 82]], dot: [] },
  autumn: { far: [190, 150, 100], leaf: [[216, 118, 52], [232, 168, 60]], dot: [[180, 72, 48]] },
  winter: { far: [186, 198, 214], leaf: [[92, 124, 118], [112, 140, 132]], dot: [] },
};

function ellipse(g, x, y, rx, ry, fill) {
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fillStyle = fill; g.fill();
}

/** Hareketsiz manzara: gök, güneş/ay, tepeler, ağaçlar. `bias` iki pencereyi ayırır. */
function scenery(g, a, bias) {
  const { w, height: H } = SPRITE;
  const night = a.stars;
  // Uzaktakiler ve ağaçlar gecenin rengine boyanır.
  const shade = (c, k = 0.72) => rgb(mix(c, [26, 30, 66], night * k));

  const sky = g.createLinearGradient(0, -H, 0, -60);
  sky.addColorStop(0, rgb(a.top));
  sky.addColorStop(1, rgb(a.low));
  g.fillStyle = sky;
  g.fillRect(0, -H, w, H);

  for (let i = 0; i < 26 && night > 0.02; i++) {
    ellipse(g, hash(i, bias) * w, -150 - hash(i, bias + 9) * (H - 160), 3.5, 3.5, rgb([255, 250, 224], night * (0.5 + hash(i, 4) * 0.5)));
  }

  // Güneş ve ay yalnız ilk pencereden görünür: iki tane güneş olmasın.
  if (bias === 0 && a.weather !== 'rain' && a.weather !== 'snow') {
    const x = 50 + a.orbit * (w - 100), y = -(150 + Math.sin(Math.PI * a.orbit) * 200);
    const halo = g.createRadialGradient(x, y, 8, x, y, 78);
    halo.addColorStop(0, rgb(a.daytime ? [255, 238, 170] : [220, 228, 255], a.daytime ? 0.9 : 0.45));
    halo.addColorStop(1, rgb([255, 238, 170], 0));
    ellipse(g, x, y, 78, 78, halo);
    ellipse(g, x, y, 34, 34, a.daytime ? rgb(mix([255, 232, 130], [255, 160, 90], Math.abs(a.orbit - 0.5) ** 3 * 8)) : '#F4F1DC');
    if (!a.daytime) {
      ellipse(g, x - 10, y - 6, 8, 8, 'rgba(178,180,196,0.55)');
      ellipse(g, x + 11, y + 9, 6, 6, 'rgba(178,180,196,0.55)');
    }
  }

  const tone = FOLIAGE[a.season];
  const snowy = a.season === 'winter' && a.weather === 'snow';

  // uzak tepe ve evler
  g.fillStyle = shade(snowy ? [226, 232, 244] : tone.far);
  g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -118);
  g.bezierCurveTo(90, -186 + bias * 14, 170, -96, 248, -142);
  g.bezierCurveTo(300, -170, 340, -130, w, -150);
  g.lineTo(w, 0); g.fill();
  for (let i = 0; i < 3; i++) {
    const x = 40 + i * 118 + bias * 30, hy = 104 + hash(i, bias + 2) * 36, bw = 46;
    g.fillStyle = shade([236, 206, 176], 0.66);
    g.fillRect(x, -hy, bw, hy);
    g.fillStyle = shade(snowy ? [244, 247, 252] : [196, 104, 88], 0.5);
    g.beginPath(); g.moveTo(x - 8, -hy); g.lineTo(x + bw / 2, -hy - 34); g.lineTo(x + bw + 8, -hy); g.fill();
    // akşam evlerin ışıkları yanar
    g.fillStyle = a.lamp > 0.55 && hash(i, bias + 5) > 0.2 ? '#FFD36E' : shade([120, 130, 160]);
    g.fillRect(x + 8, -hy + 16, 12, 15); g.fillRect(x + 27, -hy + 16, 12, 15);
  }

  // ağaçlar
  for (let i = 0; i < 5; i++) {
    const x = 16 + i * 88 + hash(i, bias + 1) * 40 - 20, size = 36 + hash(i, bias + 3) * 24;
    if (a.season === 'winter' && i % 2 === 0) {
      // çam
      for (let k = 0; k < 3; k++) {
        const top = -size * 2.6 + k * size * 0.55, half = size * (0.5 + k * 0.2);
        g.fillStyle = shade(tone.leaf[k % 2]);
        g.beginPath(); g.moveTo(x, top); g.lineTo(x + half, top + size * 0.95); g.lineTo(x - half, top + size * 0.95); g.fill();
        g.fillStyle = shade([248, 250, 255], 0.45);
        g.beginPath(); g.moveTo(x, top); g.lineTo(x + half * 0.42, top + size * 0.4); g.lineTo(x - half * 0.42, top + size * 0.4); g.fill();
      }
      continue;
    }
    g.strokeStyle = shade([120, 86, 64]); g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, -size * 1.5);
    if (a.season === 'winter') {
      // çıplak dallar
      g.moveTo(x, -size * 0.9); g.lineTo(x - size * 0.7, -size * 1.7);
      g.moveTo(x, -size * 1.2); g.lineTo(x + size * 0.65, -size * 2);
      g.moveTo(x, -size * 1.5); g.lineTo(x - size * 0.25, -size * 2.2);
      g.stroke();
      continue;
    }
    g.stroke();
    const crown = [[-0.55, -1.15, 0.7], [0.55, -1.2, 0.65], [0, -1.65, 0.85], [-0.15, -0.95, 0.75]];
    crown.forEach(([dx, dy, r], k) => ellipse(g, x + dx * size, dy * size, r * size, r * size * 0.9, shade(tone.leaf[(k + i) % 2])));
    for (let k = 0; k < 9 && tone.dot.length; k++) {
      ellipse(g, x + (hash(i * 9 + k, 6) - 0.5) * size * 2, -size * (0.9 + hash(i * 9 + k, 7) * 1.4), 6, 6, shade(tone.dot[k % tone.dot.length], 0.6));
    }
  }

  // zemin
  g.fillStyle = shade(snowy ? [246, 249, 255] : a.season === 'winter' ? [164, 172, 160] : a.season === 'autumn' ? [178, 138, 78] : [128, 172, 92]);
  g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -46);
  for (let x = 0; x < w; x += 94) g.quadraticCurveTo(x + 47, -66 - hash(x, bias) * 18, x + 94, -46);
  g.lineTo(w, 0); g.fill();
}

/** Hareketli katman: bulut, yağış, yaprak, ateş böceği. `t` saniye. */
function moving(g, a, bias, t) {
  const { w, height: H } = SPRITE;
  const wrap = (v, m) => ((v % m) + m) % m;
  const cloud = mix(mix([255, 255, 255], a.low, 0.25), [70, 76, 120], a.stars * 0.8);
  const clouds = a.weather === 'rain' || a.weather === 'snow' ? 5 : 2;
  for (let i = 0; i < clouds; i++) {
    const x = wrap(hash(i, bias + 11) * (w + 200) + t * (3 + i), w + 200) - 100;
    const y = -(H - 50 - hash(i, bias + 12) * 130), s = 0.8 + hash(i, bias + 13) * 0.6;
    const fill = rgb(cloud, clouds > 2 ? 0.8 : 0.9);
    ellipse(g, x, y, 46 * s, 22 * s, fill);
    ellipse(g, x - 34 * s, y + 8 * s, 30 * s, 16 * s, fill);
    ellipse(g, x + 36 * s, y + 7 * s, 34 * s, 17 * s, fill);
  }

  const fall = (n, speed, sway, draw) => {
    for (let i = 0; i < n; i++) {
      const v = speed * (0.75 + hash(i, bias + 21) * 0.5);
      const down = wrap(hash(i, bias + 22) * H + t * v, H);
      draw(wrap(hash(i, bias + 23) * w + Math.sin(t * 1.3 + i) * sway, w), -H + down, i);
    }
  };
  if (a.weather === 'rain') {
    g.strokeStyle = rgb(mix([214, 232, 255], [150, 170, 220], a.stars), 0.85);
    g.lineWidth = 3.5; g.lineCap = 'round';
    fall(38, 420, 0, (x, y) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x - 7, y + 26); g.stroke(); });
  } else if (a.weather === 'snow') {
    fall(46, 46, 14, (x, y, i) => ellipse(g, x, y, 4 + (i % 3) * 2, 4 + (i % 3) * 2, 'rgba(255,255,255,0.95)'));
    // pervazda biriken kar
    g.fillStyle = rgb(mix([255, 255, 255], [150, 160, 210], a.stars));
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -34);
    for (let x = 0; x < w; x += 47) g.quadraticCurveTo(x + 23, -52, x + 47, -34);
    g.lineTo(w, 0); g.fill();
  } else if (a.weather === 'leaves' || a.weather === 'petals') {
    const petals = a.weather === 'petals';
    const colors = petals ? ['#FFC2D6', '#FFE3EC'] : ['#E8782E', '#F2B134', '#C24A2C'];
    fall(petals ? 16 : 12, petals ? 34 : 52, 30, (x, y, i) => {
      g.save(); g.translate(x, y); g.rotate(t * 1.4 + i);
      ellipse(g, 0, 0, petals ? 7 : 11, petals ? 4.5 : 6, colors[i % colors.length]);
      g.restore();
    });
  } else if (a.season === 'summer' && a.stars > 0.4) {
    for (let i = 0; i < 9; i++) {
      const x = hash(i, bias + 31) * w + Math.sin(t * 0.5 + i) * 18;
      const y = -(50 + hash(i, bias + 32) * 130) + Math.cos(t * 0.7 + i * 2) * 14;
      const on = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.9 + i * 1.7));
      ellipse(g, x, y, 11, 11, `rgba(220,255,120,${on * 0.28})`);
      ellipse(g, x, y, 4, 4, `rgba(244,255,170,${on})`);
    }
  }

  // camın yansıması
  g.fillStyle = `rgba(255,255,255,${0.16 - a.stars * 0.1})`;
  g.beginPath(); g.moveTo(40, -H); g.lineTo(110, -H); g.lineTo(20, 0); g.lineTo(-50, 0); g.fill();
}

const canvasOf = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

/**
 * Pencere görselinin camını canlı manzarayla değiştirir. Cam, renginden ayrılır
 * (ahşap kızıldır, gök ve çalılar değil); böylece ayrı bir maske dosyası gerekmez.
 */
export function createWindows(sprite) {
  const { w, h, base } = SPRITE;
  const frame = canvasOf(w, h), mask = canvasOf(w, h);
  const fg = frame.getContext('2d', { willReadFrequently: true });
  fg.drawImage(sprite, 0, 0, w, h);
  const src = fg.getImageData(0, 0, w, h);
  const glass = new ImageData(w, h);
  for (let i = 0; i < src.data.length; i += 4) {
    const [r, g, , alpha] = src.data.subarray(i, i + 4);
    if (alpha > 200 && g - r > -14 && g > 90) {
      glass.data[i + 3] = 255;
      src.data[i + 3] = 0;
    }
  }
  fg.putImageData(src, 0, 0);
  mask.getContext('2d').putImageData(glass, 0, 0);

  const views = [0, 1].map(() => ({ back: canvasOf(w, h), out: canvasOf(w, h), key: '' }));
  const plane = (g) => g.setTransform(1, -0.5, 0, 1, 0, base);

  return {
    /** `index` kaçıncı pencere; `t` saniye. Dönen tuval pencere görselinin yerine çizilir. */
    render(a, index, t) {
      const view = views[index];
      const key = [a.season, a.weather, Math.round(a.hour * 30)].join('|');
      if (view.key !== key) {
        view.key = key;
        const bg = view.back.getContext('2d');
        bg.setTransform(1, 0, 0, 1, 0, 0);
        bg.clearRect(0, 0, w, h);
        plane(bg);
        scenery(bg, a, index);
      }
      const g = view.out.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'source-over';
      g.clearRect(0, 0, w, h);
      g.drawImage(view.back, 0, 0);
      plane(g);
      moving(g, a, index, t);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'destination-in';
      g.drawImage(mask, 0, 0);
      g.globalCompositeOperation = 'source-over';
      g.drawImage(frame, 0, 0);
      return view.out;
    },
  };
}
