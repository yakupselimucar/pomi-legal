// "Bugün salonda" paylaşım kartı: seans bitince 1080×1920 (hikâye boyu) görsel.
//
// Salonun o anki karesi ziyaretçinin Pomi'sine yakınlaşarak alınır. Başkalarının
// adları ve balonları kareye girmez (paylaşılan görsel başkasının takma adını yaymasın);
// yalnız ziyaretçinin kendi "sen" etiketi kalır. Telefonda paylaşım sayfası açılır,
// masaüstünde PNG iner.

const W = 1080, H = 1920;
const INK = '#27223D', CREAM = '#FDFAF2', CHERRY = '#E8455B';

/** Sahnenin, ziyaretçinin Pomi'sine odaklı kare bir kopyası. */
function snapshot(scene, meId) {
  const cam = { ...scene.cam };
  const names = scene.showNames, quiet = scene.quiet;
  scene.showNames = false;
  scene.quiet = true;
  const arriving = new Map(scene._arrive);
  scene._arrive.clear();   // inmekte olan Pomi karede görünmez kalmasın
  if (!scene.focusOn(meId, 2.4)) { scene.fit(); scene.zoomBy(1.7); }
  let shot = null;
  try {
    scene._draw(performance.now());
    const src = scene.cv;
    const side = Math.min(src.width, src.height);
    shot = document.createElement('canvas');
    shot.width = shot.height = side;
    shot.getContext('2d').drawImage(src, (src.width - side) / 2, (src.height - side) / 2, side, side, 0, 0, side, side);
  } finally {
    Object.assign(scene.cam, cam);
    scene.showNames = names;
    scene.quiet = quiet;
    for (const [k, v] of arriving) scene._arrive.set(k, v);
    scene.dirty = true;
  }
  return shot;
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

/** Kartı çizer, PNG Blob döner. */
export async function makeCard({ scene, meId, T, count, minutes, people, url }) {
  await document.fonts.ready;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');

  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#FFF1E6');
  bg.addColorStop(1, '#F3E8FF');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  // Üst: marka
  g.fillStyle = INK;
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  g.font = '800 64px "DM Sans", system-ui, sans-serif';
  g.fillText('🍅 Pomi', W / 2, 170);

  // Orta: salon karesi
  const shot = snapshot(scene, meId);
  const S = 920, sx = (W - S) / 2, sy = 260;
  g.save();
  g.shadowColor = 'rgba(39,34,61,0.35)'; g.shadowBlur = 50; g.shadowOffsetY = 24;
  roundRect(g, sx, sy, S, S, 48);
  g.fillStyle = '#2B2645'; g.fill();
  g.restore();
  g.save();
  roundRect(g, sx, sy, S, S, 48);
  g.clip();
  if (shot) g.drawImage(shot, sx, sy, S, S);
  g.restore();
  g.lineWidth = 6; g.strokeStyle = INK;
  roundRect(g, sx, sy, S, S, 48); g.stroke();

  // Alt: sayılar
  g.fillStyle = INK;
  g.font = '800 104px "DM Sans", system-ui, sans-serif';
  g.fillText(T.share.title(count), W / 2, 1360);
  g.fillStyle = CHERRY;
  g.font = '700 60px "DM Sans", system-ui, sans-serif';
  g.fillText(T.share.minutes(minutes), W / 2, 1460);
  g.fillStyle = '#5B5670';
  g.font = '600 46px "DM Sans", system-ui, sans-serif';
  g.fillText(T.share.with(people), W / 2, 1545);
  const now = new Date();
  g.font = '500 40px "DM Sans", system-ui, sans-serif';
  g.fillText(now.toLocaleDateString(document.documentElement.lang || undefined, { day: 'numeric', month: 'long', weekday: 'long' }), W / 2, 1610);

  // Adres rozeti
  const label = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  g.font = '700 44px "DM Sans", system-ui, sans-serif';
  const lw = g.measureText(label).width + 80;
  roundRect(g, (W - lw) / 2, 1700, lw, 96, 48);
  g.fillStyle = CREAM; g.fill();
  g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  g.fillStyle = INK;
  g.fillText(label, W / 2, 1764);

  return new Promise((resolve) => cv.toBlob(resolve, 'image/png'));
}

/**
 * Paylaşım sayfasını açar; dosya paylaşımı yoksa PNG'yi indirir.
 * Dönüş: 'shared' | 'saved' | 'cancelled'.
 */
export async function shareCard(blob, T, url) {
  const file = new File([blob], T.share.file, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text: `${T.share.text} ${url}` });
      return 'shared';
    } catch (err) {
      if (err?.name === 'AbortError') return 'cancelled';
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = T.share.file;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  return 'saved';
}
