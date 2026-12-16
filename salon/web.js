// Web Pomi Salonu — /online-kutuphane/, /study-together/, /estudar-junto/ canlı bölümü.
//
// Girişli ziyaretçinin web seansı salonda herkese görünür ve sıralamaya yazılır
// (katilim.js); kafe sohbeti sohbet.js'tedir.
//
// Veri: girişsiz ziyaretçi 30 sn önbellekli `salon-web` Edge Function'ından, girişli
// kullanıcı doğrudan `salon_web` RPC'sinden okur. Oturumsuz yanıtta takma ad ve
// kullanıcı kimliği yoktur; gerçek kişiler rastgele adlarla gösterilir. Girişsiz ziyaretçinin Pomi'si YALNIZ kendi
// ekranında masaya oturur. supabase-js yalnız giriş gerektiğinde indirilir.

import { Oda, loadOda } from './oda.js';
import { loadKatman, ensureImages } from './katman.js';
import { STRINGS } from './strings.js';
import { createParticipation } from './katilim.js';
import { createChat } from './sohbet.js';
import { decodePomicon } from './pomicon.js';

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
let part = null, chat = null, shownPeople = [];
let ready = false;   // salon verisi bir kez geldi mi (ya da geleneyeceği anlaşıldı mı)
// "Yanıma otur" bağlantısıyla gelen ziyaretçi: davet edenin salon anahtarı.
const nearKey = new URLSearchParams(location.search).get('yanina')?.slice(0, 64) || null;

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
        setTimeout(() => { joinWeb(); refresh(); }, 0);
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
let doneAt = 0;   // ziyaretçinin son bitirdiği odak seansı (salonda "az önce bitirdi" olarak kalır)
const DONE_FOR = 10 * 60000;
function localMe() {
  const t = window.pomiTimer;
  if (!t || rows.some((r) => r.me)) return null;
  // Seans bitince Pomi masadan kalkmaz: 10 dakika "az önce bitirdi" olarak oturur (uygulamadaki gibi).
  const state = t.state === 'none' && Date.now() - doneAt < DONE_FOR ? 'done' : t.state;
  if (state === 'none') return null;
  return { user_id: 'web-me', username: T.you, me: true, pomicon: '', state, ends_at: t.endsAt ? new Date(t.endsAt).toISOString() : null, near: nearKey };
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
  // Veri gelmeden çizilirse sohbet yazarlarının hepsi "salonda değil" sayılıp bir an
  // kafede molada görünür, sonra kaybolur. İlk çizim veriyi bekler.
  if (!ready) return;
  const me = localMe();
  const people = rows.map(toPerson);
  if (me) people.unshift(me);
  people.push(...(chat?.visitors(people) ?? []));
  shownPeople = people;
  await ensureImages(chars, people, bodies);
  const first = !scene.room;
  scene.setPeople(people);
  if (first) frame();
  const here = people.some((p) => p.me);
  $('salon-find').hidden = !here;
  $('salon-invite').hidden = !here;
}

// ── odak modu ────────────────────────────────────────────────────────────
/** Ziyaretçinin seansı sürerken sohbet susar: balon çizilmez, yazı kutusu gizlenir. */
function focusMode() {
  const on = window.pomiTimer?.state === 'focus';
  if (on && nearKey) toast('');   // davet notu işini yaptı
  root.classList.toggle('is-focus', on);
  $('salon-focus').hidden = !on;
  if (scene) { scene.quiet = on; scene.dirty = true; }
}

// ── kısa bildirim ────────────────────────────────────────────────────────
let toastTimer = 0;
function toast(text, ms = 6000) {
  const el = $('salon-toast');
  clearTimeout(toastTimer);
  el.textContent = text;
  el.hidden = !text;
  if (text) toastTimer = setTimeout(() => { el.hidden = true; }, ms);
}

// ── davet ve paylaşım ────────────────────────────────────────────────────
/** Davet bağlantısı: girişli ve salonda görünen ziyaretçinin anahtarı, arkadaşı yanına oturtur. */
function inviteUrl() {
  const url = new URL(location.origin + location.pathname);
  const mine = rows.find((r) => r.me);
  if (mine?.key) url.searchParams.set('yanina', mine.key);
  url.hash = 'salon';
  return url.href;
}

async function invite() {
  const url = inviteUrl();
  track('invite');
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ text: T.invite.text, url }); return; } catch (err) { if (err?.name === 'AbortError') return; }
  }
  try {
    await navigator.clipboard.writeText(`${T.invite.text} ${url}`);
    toast(T.invite.copied);
  } catch {
    toast(T.invite.failed);
  }
}

let lastSession = { minutes: 25 };
async function shareDay() {
  const btn = $('salon-share');
  btn.disabled = true;
  try {
    const { makeCard, shareCard } = await import('./paylas.js');
    const count = Number($('timerCount')?.textContent) || 1;
    const me = shownPeople.find((p) => p.me);
    const url = location.origin + location.pathname;
    const blob = await makeCard({ scene, meId: me?.user_id, T, count, minutes: lastSession.minutes, people: shownPeople.length, url });
    const result = await shareCard(blob, T, url);
    if (result !== 'cancelled') track('share');
    if (result === 'saved') toast(T.share.saved);
  } catch {
    toast(T.failed);
  } finally {
    btn.disabled = false;
  }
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
    ready = true;
    stats();
    await paint();
    status(rows.length ? '' : T.quiet);
    track('view');
  } catch {
    // Veri gelemese de oda ve ziyaretçinin kendi Pomi'si görünsün; sahte kişi konmaz.
    ready = true;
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

function openLogin(lead) {
  $('salon-login-lead').textContent = lead || T.loginLead;
  if (!dialog.open) dialog.showModal();
}

function showAuth() {
  $('salon-login').textContent = session ? T.signOut : T.signIn;
  $('salon-alias').hidden = !!session;
  // Seans sonu kartı çıkışta girişsiz metnine döner.
  const upsell = $('timerUpsell')?.querySelector('p');
  if (upsell) { upsell.dataset.anon ??= upsell.textContent; if (!session) upsell.textContent = upsell.dataset.anon; }
  chat?.auth();
}

/** Girişte süren sayacı salona taşır ve bekleyen seansları yazar. */
function joinWeb() {
  if (!session) return;
  part.resume();
  if (window.pomiTimer?.state === 'focus') part.sync(window.pomiTimer);
}

// ── web seansı ───────────────────────────────────────────────────────────
/** Sayacın altındaki durum satırı ve seans sonu kartı. */
function notice(kind) {
  const state = $('timerState'), text = $('timerUpsell')?.querySelector('p');
  if ((kind === 'saved' || kind === 'notSaved') && text) text.textContent = T.web[kind];
  if (state && kind !== 'saved') state.textContent = T.web[kind];
}

/** Seans sonu: uygulamada olsaydı bahçede kaç bitki olacaktı. */
function garden() {
  return T.gardenLost(Number($('timerCount')?.textContent) || 1);
}

// ── indirme çağrısı ──────────────────────────────────────────────────────
/** Ziyaretçi bir Pomi'ye ya da boş masaya dokunduğunda: en istekli olduğu an. */
function showCta(on, person = null) {
  const text = $('salon-cta-text');
  text.dataset.base ??= text.textContent;
  text.textContent = (person && extrasOf(person)) || text.dataset.base;
  $('salon-cta').hidden = !on;
}

/** Kişinin uygulamada taktığı süsler ("şapka, kulaklık"); yoksa null. Web'de herkes düz Pomi'dir. */
function extrasOf(person) {
  if (!person.pomicon || person.me) return null;
  const p = decodePomicon(person.pomicon, bodies);
  const items = [p.hat !== 'none' && 'hat', p.ear !== 'none' && 'ear', p.pat !== 'none' && 'pat', p.gl !== 'none' && 'gl']
    .filter(Boolean).map((k) => T.items[k]);
  return items.length ? T.cta(person.username, items.join(', ')) : null;
}

/** Tam ekran: tarayıcı desteklemiyorsa (iPhone) sahne pencereyi kaplar. */
function bindFullscreen() {
  const stage = document.querySelector('.salon-stage'), btn = $('salon-full');
  const isFull = () => document.fullscreenElement === stage || stage.classList.contains('is-full');
  const sync = () => {
    btn.textContent = isFull() ? T.exitFull : T.full;
    btn.setAttribute('aria-pressed', String(isFull()));
    document.body.classList.toggle('salon-locked', stage.classList.contains('is-full'));
    // macOS tam ekran geçişi yarım saniyeyi bulur; boyut oturana dek her değişimde kadrajla.
    refitUntil = performance.now() + 1500;
    setTimeout(frame, 150);
  };
  let refitUntil = 0;
  new ResizeObserver(() => { if (performance.now() < refitUntil && scene?.room) frame(); }).observe(canvas);
  btn.addEventListener('click', async () => {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (stage.classList.contains('is-full')) stage.classList.remove('is-full');
    else if (stage.requestFullscreen) await stage.requestFullscreen().catch(() => stage.classList.add('is-full'));
    else stage.classList.add('is-full');
    sync();
  });
  document.addEventListener('fullscreenchange', sync);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !dialog.open && stage.classList.contains('is-full')) { stage.classList.remove('is-full'); sync(); }
  });
}

function bindUi() {
  bindFullscreen();
  $('salon-zoom-in').addEventListener('click', () => scene.zoomBy(1.3));
  $('salon-zoom-out').addEventListener('click', () => scene.zoomBy(1 / 1.3));
  $('salon-fit').addEventListener('click', () => scene.fit());
  $('salon-find').addEventListener('click', () => scene.focusOn((localMe() ?? rows.map(toPerson).find((p) => p.me))?.user_id));
  $('salon-retry').addEventListener('click', () => { status(T.loading); refresh(); });
  $('salon-login').addEventListener('click', async () => {
    if (!session) { openLogin(); return; }
    await part.stop();
    await sb.auth.signOut();
  });
  $('login-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });   // arka plana tıklama
  $('salon-cta-close').addEventListener('click', () => showCta(false));
  $('salon-cta-timer').addEventListener('click', () => showCta(false));
  $('salon-invite').addEventListener('click', invite);
  $('salon-share').addEventListener('click', shareDay);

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
  showCta(!!target && !target.person?.me, target?.person);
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
  part = createParticipation({ sb: () => sb, session: () => session, onNotice: notice, onChange: refresh });
  chat = createChat({ sb: () => sb, session: () => session, lang, T, scene: () => scene, people: () => shownPeople, onLogin: () => openLogin(T.chat.loginLead), onVisitors: paint });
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
    focusMode();
    part.sync(window.pomiTimer);
    paint();
  });
  document.addEventListener('pomi-done', (e) => {
    part.finish(e.detail);
    const d = e.detail ?? {};
    lastSession = { minutes: Number(d.minutes) || 25 };
    doneAt = Date.now();
    setTimeout(paint, DONE_FOR + 1000);
    paint();
    // Girişsiz: seans kaydolmadı; uygulamada olsaydı bahçede kaç bitki olacaktı.
    const text = $('timerUpsell')?.querySelector('p');
    if (text && !session) text.textContent = garden();
    $('salon-share').hidden = false;
  });
  if (nearKey) { toast(T.invite.arrived, 12000); track('invite_open'); }
  focusMode();
  window.addEventListener('pagehide', () => part.leave(SB.url, SB.key));
  // Sayfa kapanırsa süren seans kaybolur; kaydı olan ziyaretçi uyarılır.
  window.addEventListener('beforeunload', (e) => { if (part.live() && window.pomiTimer?.state === 'focus') e.preventDefault(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); schedule(); });
  new IntersectionObserver(([entry]) => {
    const back = entry.isIntersecting && !onScreen;
    onScreen = entry.isIntersecting;
    if (back) refresh();
    schedule();
  }).observe(root);

  joinWeb();
  await refresh();
  schedule();
}

if (root) start();
