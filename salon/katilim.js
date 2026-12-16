// Girişli ziyaretçinin web seansı: salonda herkese görünür ve sıralamaya yazılır.
// Uygulamayla aynı kapılardan geçer (focus_claim, focus_sessions guard'ı): çakışma,
// süre ve günlük tavan kuralları web'de de geçerlidir. Coin ve bahçe uygulamada kalır.

const DEVICE_KEY = 'pomi-web-device';
const PENDING_KEY = 'pomi-web-pending';

const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
const write = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* depolama kapalı */ }
};

export function createParticipation({ sb, session, onNotice, onChange }) {
  let claimed = null;   // bu sekmenin sunucudaki canlı seansı
  let blocked = null;   // başka cihazda seans sürerken başlatılan seans
  let joined = false;   // bu sekme hiç katıldı mı (katılmadıysa telefonun durumuna dokunma)
  let done = false;
  let queue = Promise.resolve();
  const run = (job) => (queue = queue.then(job).catch(() => onNotice('offline')));

  let device = read(DEVICE_KEY, null);
  if (!device) { device = `web-${crypto.randomUUID()}`; write(DEVICE_KEY, device); }

  async function rpc(name, args) {
    const { data, error } = await sb().rpc(name, args);
    if (error) throw error;
    return data;
  }
  const claim = async (id, left, elapsed) => (await rpc('focus_claim', {
    p_session_id: id, p_device_id: device, p_remaining_seconds: left, p_elapsed_seconds: elapsed, p_takeover: false,
  }))?.[0]?.status;
  const status = (state, seconds = 0) => rpc('focus_status_set', { p_state: state, p_seconds: seconds, p_ttl_seconds: seconds });

  /** Sayacın son durumunu sunucuya yansıtır. */
  function sync(timer) {
    if (!timer || !session()) return queue;
    return run(async () => {
      const left = Math.max(0, Math.round(timer.remaining / 1000));
      if (timer.state === 'focus' && timer.id) {
        done = false;
        const elapsed = Math.max(0, timer.minutes * 60 - left);
        if (await claim(timer.id, left, elapsed) === 'ok') {
          claimed = timer.id; blocked = null; joined = true;
          await status(null);
          onNotice('live');
        } else {
          blocked = timer.id;
          onNotice('busy');
        }
      } else {
        if (!joined) return;
        if (claimed) { await rpc('focus_release', { p_session_id: claimed }); claimed = null; }
        if (timer.state === 'break' || timer.state === 'paused') await status(timer.state, left);
        else await status(done ? 'done' : null);
      }
      onChange();
    });
  }

  async function save(row) {
    // Başka cihazda devralınan seans sayılmaz; aynı çağrı canlı satırı da bırakır.
    if (await claim(row.id, 0, 0) === 'superseded') return false;
    const { error } = await sb().from('focus_sessions').upsert(row, { onConflict: 'id', ignoreDuplicates: true });
    if (error) throw error;
    // Guard reddettiğinde hata dönmez: satır gerçekten yazıldı mı diye bakılır.
    const { data, error: readError } = await sb().from('focus_sessions').select('id').eq('id', row.id);
    if (readError) throw readError;
    return data.length > 0;
  }

  /** Bağlantı yokken biten seanslar saklanır, sonra yazılır. */
  async function flush() {
    const user = session()?.user.id;
    for (const row of read(PENDING_KEY, [])) {
      if (row.user_id !== user) continue;
      const saved = await save(row);
      write(PENDING_KEY, read(PENDING_KEY, []).filter((r) => r.id !== row.id));
      onNotice(saved ? 'saved' : 'notSaved');
    }
  }

  return {
    sync,
    finish({ id, minutes, endedAt }) {
      const user = session()?.user.id;
      if (!user) return;
      done = true;
      joined = true;
      if (blocked === id) { onNotice('notSaved'); return; }
      claimed = null;
      const row = { id, user_id: user, minutes, completed_at: new Date(endedAt).toISOString() };
      write(PENDING_KEY, [...read(PENDING_KEY, []), row].slice(-20));
      run(async () => { await flush(); onChange(); });
    },
    resume: () => run(flush),
    /** Sekme kapanırken canlı satırı bırak (istek sayfadan sonra da gider). */
    leave(url, key) {
      const token = session()?.access_token;
      if (!claimed || !token) return;
      fetch(`${url}/rest/v1/rpc/focus_release`, {
        method: 'POST', keepalive: true,
        headers: { apikey: key, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_session_id: claimed }),
      }).catch(() => {});
      claimed = null;
    },
    /** Çıkıştan önce salondan ayrıl. */
    stop: () => run(async () => {
      if (claimed) await rpc('focus_release', { p_session_id: claimed });
      if (joined) await status(null);
      claimed = null; joined = false;
    }),
    live: () => !!claimed,
  };
}
