// Web Pomi Salonu — /online-kutuphane/, /study-together/, /estudar-junto/ canlı bölümü.
//
// Veri: girişsiz ziyaretçi 30 sn önbellekli `salon-web` Edge Function'ından, girişli
// kullanıcı doğrudan `salon_web` RPC'sinden okur. Oturumsuz yanıtta takma ad ve
// kullanıcı kimliği yoktur; gerçek kişiler rastgele adlarla gösterilir. Web sayacını başlatan ziyaretçinin Pomi'si YALNIZ kendi
// ekranında masaya oturur. supabase-js yalnız giriş gerektiğinde indirilir.

import { Oda, loadOda } from './oda.js';
import { loadKatman, ensureImages } from './katman.js';
import { STRINGS } from './strings.js';

// Publishable anahtar uygulamadakiyle aynı; istemcide taşınması güvenlidir
// (tablolar RLS ile kapalı, her şey RPC'den geçer).
const SB = { url: 'https://ndkewpwpojjhqbeqtzth.supabase.co', key: 'sb_publishable_zpkHOczlxtbGDsfnxtlncg_qr7Cic8F' };
const SB_JS = { src: 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.116.0/dist/umd/supabase.js', integrity: 'sha384-iLddHTLokph6Omwoyid4XKxHaWa6w41BnoEj0q5oOrzmYPpHIKt1wyjReA7s//pP' };
const AUTH_KEY = 'pomi-salon-auth';
const REFRESH = 45000;

const $ = (id) => document.getElementById(id);
const root = $('salon');
const canvas = $('salon-scene');
const lang = STRINGS[root?.dataset.lang] ? root.dataset.lang : 'tr';
const T = STRINGS[lang];

let scene = null, chars = null, bodies = null;
let sb = null, sbLoading = null;
let session = null, rows = [], timer = null, loading = false, queued = false, onScreen = true;

// ── sunucu ───────────────────────────────────────────────────────────────
/** supabase-js'i ilk gerektiğinde indirir (girişsiz ziyaretçi hiç indirmez). */
function client() {
  sbLoading ??= new Promise((resolve, reject) => {
    const tag = document.createElement('script');
    tag.src = SB_JS.src; tag.integrity = SB_JS.integrity; tag.crossOrigin = 'anonymous';
    tag.onload = () => {
      sb = window.supabase.createClient(SB.url, SB.key, { auth: { storageKey: AUTH_KEY, flowType: 'pkce', detectSessionInUrl: true } });
      sb.auth.onAuthStateChange((event, next) => {
        const changed = !!next !== !!session;
        session = next;
        if (!changed) return;
        showAuth();
        if (next && dialog.open) dialog.close();
        // Supabase geri çağrısının içinden yeni istek atmak kilitlenir; sıraya al.
        setTimeout(refresh, 0);
      });
      resolve(sb);
    };
    tag.onerror = () => { sbLoading = null; reject(new TypeError('network')); };
    document.head.append(tag);
  });
  return sbLoading;
}

async function rest(name, args, options = {}) {
  const res = await fetch(`${SB.url}/rest/v1/rpc/${name}`, {
    method: 'POST', headers: { apikey: SB.key, 'Content-Type': 'application/json' }, body: JSON.stringify(args), ...options,
  });
  if (!res.ok) throw new Error(`${name} ${res.status}`);
  return res.status === 204 ? null : res.json();
}

/** Girişliyse kişiye özel RPC; değilse önbellek, o düşerse doğrudan RPC. */
async function fetchSalon(since) {
  if (session) {
    const { data, error } = await sb.rpc('salon_web', { p_day_start: since });
    if (error) throw error;
    return data;
  }
  try {
    const res = await fetch(`${SB.url}/functions/v1/salon-web?since=${encodeURIComponent(since)}`);
    if (res.ok) return await res.json();
  } catch { /* aşağıdaki doğrudan çağrıya düş */ }
  return rest('salon_web', { p_day_start: since });
}

/** Kimliksiz günlük sayaç (çerez yok). Yalnız canlı sitede, sayfa açılışı başına bir kez. */
const tracked = new Set();
function track(event) {
  if (location.hostname !== 'pomifocus.com' || tracked.has(event)) return;
  tracked.add(event);
  rest('salon_web_track', { p_event: event, p_lang: lang }, { keepalive: true }).catch(() => {});
}

// ── salon ────────────────────────────────────────────────────────────────
function status(text, retry = false) {
  $('salon-status').textContent = text;
  $('salon-overlay').hidden = !text;
  $('salon-retry').hidden = !retry;
}

/** Sayfadaki sayaç çalışıyorsa ziyaretçinin düz Pomi'si (uygulamadan zaten salonda değilse). */
function localMe() {
  const t = window.pomiTimer;
  if (!t || t.state === 'none' || rows.some((r) => r.me)) return null;
  return { user_id: 'web-me', username: T.you, me: true, pomicon: '', state: t.state, ends_at: t.endsAt ? new Date(t.endsAt).toISOString() : null };
}

/** Girişsiz ziyaretçiye gösterilen rastgele ad: anahtardan türer, yenilemede değişmez. */
function alias(key) {
  const h = parseInt(key.slice(0, 8), 16);
  const name = T.names[h % T.names.length];
  return (h >>> 12) % 3 ? name : `${name}${10 + ((h >>> 16) % 90)}`;
}

function toPerson(r) {
  return {
    user_id: r.key,
    username: r.me ? T.you : (r.username ?? alias(r.key)),
    me: r.me,
    state: r.state,
    ends_at: r.ends_at,
    // Pomicon yoksa uygulamada seçtiği bitki: herkes düz Pomi, türü farklı.
    pomicon: r.pomicon || (r.species ? `sp=${r.species}` : ''),
  };
}

function stats() {
  const total = (state) => rows.find((r) => r.state === state)?.state_total ?? 0;
  const parts = ['focus', 'break', 'paused', 'done', 'idle']
    .map((state) => [Number(total(state)), T.states[state], state])
    .filter(([n, , state]) => n > 0 || state === 'focus');
  $('salon-stats').replaceChildren(...parts.map(([n, label, state]) => {
    const li = document.createElement('li');
    li.dataset.state = state;
    const b = document.createElement('b'); b.textContent = String(n);
    li.append(b, ` ${label}`);
    return li;
  }));
}

/** Eldeki veriyi sahneye basar. Görseller inmeden çizilmez. */
async function paint() {
  const me = localMe();
  const people = rows.map(toPerson);
  if (me) people.unshift(me);
  await ensureImages(chars, people, bodies);
  const first = !scene.room;
  scene.setPeople(people);
  if (first) frame();
  $('salon-find').hidden = !people.some((p) => p.me);
}

/** İlk kadraj: dar ekranda bütün salon okunmayacak kadar küçülür; yakından başla. */
function frame() {
  scene.fit();
  if (scene.cam.z < 0.85) {
    scene.cam.z = 0.85;
    scene._clamp();
    scene.dirty = true;
  }
}

async function refresh() {
  if (loading) { queued = true; return; }
  loading = true;
  try {
    const midnight = new Date();
    midnight.setHours(0, 0, 0, 0);
    rows = await fetchSalon(midnight.toISOString());
    stats();
    await paint();
    status(rows.length ? '' : T.quiet);
    track('view');
  } catch {
    // Veri gelemese de oda ve ziyaretçinin kendi Pomi'si görünsün; sahte kişi konmaz.
    await paint().catch(() => {});
    status(T.unreachable, true);
  } finally {
    loading = false;
    if (queued) { queued = false; refresh(); }
  }
}

function schedule() {
  clearInterval(timer);
  if (document.hidden || !onScreen) return;
  timer = setInterval(refresh, REFRESH);
}

// ── giriş ────────────────────────────────────────────────────────────────
const LOGIN_ERRORS = ['invalid_credentials', 'email_not_confirmed', 'over_request_rate_limit'];
/** Sunucu hata kodunu arayüz diline çevirir; bilinmeyen hata ham metinle gösterilmez. */
function errorText(err) {
  if (err.name === 'TypeError' || /fetch|network/i.test(err.message ?? '')) return T.offline;
  const key = LOGIN_ERRORS.find((k) => err.code === k || err.error_code === k || (err.message ?? '').includes(k));
  return T.loginErrors[key] ?? T.failed;
}

const dialog = $('salon-dialog');
const loginForm = $('login-form');

function openLogin() {
  if (!dialog.open) dialog.showModal();
}

function showAuth() {
  $('salon-login').textContent = session ? T.signOut : T.signIn;
  $('salon-alias').hidden = !!session;
}

// ── indirme çağrısı ──────────────────────────────────────────────────────
/** Ziyaretçi bir Pomi'ye ya da boş masaya dokunduğunda: en istekli olduğu an. */
function showCta(on) {
  $('salon-cta').hidden = !on;
}

function bindUi() {
  $('salon-zoom-in').addEventListener('click', () => scene.zoomBy(1.3));
  $('salon-zoom-out').addEventListener('click', () => scene.zoomBy(1 / 1.3));
  $('salon-fit').addEventListener('click', () => scene.fit());
  $('salon-find').addEventListener('click', () => scene.focusOn((localMe() ?? rows.map(toPerson).find((p) => p.me))?.user_id));
  $('salon-retry').addEventListener('click', () => { status(T.loading); refresh(); });
  $('salon-login').addEventListener('click', () => (session ? sb.auth.signOut() : openLogin()));
  $('login-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });   // arka plana tıklama
  $('salon-cta-close').addEventListener('click', () => showCta(false));
  $('salon-cta-timer').addEventListener('click', () => showCta(false));

  const hint = $('login-hint');
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hint.textContent = T.signingIn;
    try {
      const { error } = await (await client()).auth.signInWithPassword({ email: $('login-email').value.trim(), password: $('login-pass').value });
      hint.textContent = error ? errorText(error) : '';
      if (!error) { $('login-pass').value = ''; track('login_email'); }
    } catch (error) {
      hint.textContent = errorText(error);
    }
  });
  $('login-google').addEventListener('click', async () => {
    hint.textContent = T.signingIn;
    try {
      // Aynı sayfaya döner; dönüşte `?code=` ile oturum açılır (PKCE).
      const { error } = await (await client()).auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } });
      if (error) hint.textContent = errorText(error);
    } catch (error) {
      hint.textContent = errorText(error);
    }
  });
  // Sayaç sonundaki çağrı salonun dışındadır; onun tıklamaları da sayılsın.
  document.addEventListener('click', (e) => {
    const link = e.target.closest('[data-store]');
    if (link) track(link.dataset.store);
  });
}

/** Salonda bir kişiye ya da boş masaya dokunma. Kendi Pomi'ne dokunmak çağrı açmaz. */
function select(target) {
  showCta(!!target && !target.person?.me);
}

async function start() {
  let oda;
  try {
    [bodies, oda, chars] = await Promise.all([
      fetch(new URL('./pomicon-bodies.json', import.meta.url)).then((r) => r.json()),
      loadOda(),
      loadKatman({ preload: false }),
    ]);
    await document.fonts.ready;
  } catch {
    status(T.loadFailed);
    return;
  }
  scene = new Oda(canvas, bodies, oda, chars, { onSelect: select, embedded: true, board: false, text: T.scene });
  scene.showNames = true;
  bindUi();
  showAuth();

  // Kayıtlı oturum ya da Google dönüşü varsa supabase-js hemen gerekir.
  const query = new URLSearchParams(location.search);
  const failed = query.get('error_description');
  let saved = null;
  try { saved = localStorage.getItem(AUTH_KEY); } catch { /* depolama kapalı */ }
  if (saved || query.has('code')) {
    try {
      ({ data: { session } } = await (await client()).auth.getSession());
      if (query.has('code') && session) track('login_google');
    } catch { /* oturumsuz devam */ }
    showAuth();
  }
  if (failed) { openLogin(); $('login-hint').textContent = T.failed; history.replaceState(null, '', location.pathname); }

  document.addEventListener('pomi-timer', () => {
    if (window.pomiTimer?.state === 'focus') track('timer');
    paint();
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); schedule(); });
  new IntersectionObserver(([entry]) => {
    const back = entry.isIntersecting && !onScreen;
    onScreen = entry.isIntersecting;
    if (back) refresh();
    schedule();
  }).observe(root);

  await refresh();
  schedule();
}

if (root) start();
