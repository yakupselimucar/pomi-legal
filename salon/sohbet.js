// Salon sohbeti: mesajlar Pomi'lerin üstünde balon olarak çıkar; yazı kutusu salonun
// içindedir. Girişli ziyaretçi gerçek mesajları okur ve yazar (salon_chat_*); "Mesajlar"
// listesinden şikâyet eder, engeller ya da kendi mesajını siler. Girişsiz ziyaretçi
// temsilî balonlar görür (köşedeki not bunu söyler); göndermek isteyince giriş açılır.

const DRAFT_KEY = 'pomi-salon-draft';
const POLL = 6000;
const FRESH = 30000;           // bu kadar yeni mesaj uyuyan Pomi'yi doğrultur
const RECENT = 10 * 60000;   // bu süreden yeni mesajın yazarı salonda değilse kafeye oturtulur

export function createChat({ sb, session, lang, T, scene, people, onLogin, onVisitors }) {
  const $ = (id) => document.getElementById(id);
  const log = $('salon-chat'), list = $('salon-chat-list'), form = $('salon-chat-form');
  const input = $('salon-chat-input'), hint = $('salon-chat-hint'), toggle = $('salon-log-toggle');
  let timer = 0, sampleTimer = 0, visible = false, open = null, shown = '', rows = [], line = 0, hintTimer = 0;
  const bubbled = new Set();

  const draft = {
    get: () => { try { return sessionStorage.getItem(DRAFT_KEY) ?? ''; } catch { return ''; } },
    set: (v) => { try { v ? sessionStorage.setItem(DRAFT_KEY, v) : sessionStorage.removeItem(DRAFT_KEY); } catch { /* kapalı */ } },
  };
  input.value = draft.get();
  input.addEventListener('input', () => draft.set(input.value));

  function say(text) {
    clearTimeout(hintTimer);
    hint.textContent = text;
    if (text) hintTimer = setTimeout(() => { hint.textContent = ''; }, 6000);
  }

  function action(label, run, confirmLabel) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = label;
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      // Geri alınamayan işlerde ikinci tık onaydır.
      if (confirmLabel && btn.textContent !== confirmLabel) { btn.textContent = confirmLabel; return; }
      const { error } = await run();
      say(error ? T.failed : T.chat.done);
      open = null; shown = '';
      load();
    });
    return btn;
  }

  function item(r) {
    const li = document.createElement('li');
    const b = document.createElement('b'); b.textContent = r.mine ? T.you : r.username;
    const span = document.createElement('span'); span.textContent = r.body;
    li.append(b, span);
    if (r.mine) li.className = 'mine';
    li.tabIndex = 0;
    const flip = () => { open = open === r.id ? null : r.id; shown = ''; renderLog(); };
    li.addEventListener('click', flip);
    li.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target === li) flip(); });
    if (open === r.id) {
      const menu = document.createElement('div');
      menu.append(...(r.mine
        ? [action(T.chat.remove, () => sb().rpc('salon_note_delete', { p_id: r.id }))]
        : [action(T.chat.report, () => sb().rpc('salon_note_report', { p_id: r.id, p_reason: '' })),
           action(T.chat.block, () => sb().rpc('salon_chat_block', { p_id: r.id }), T.chat.blockSure)]));
      li.append(menu);
    }
    return li;
  }

  function renderLog() {
    const key = `${open}|${rows.map((r) => r.id).join()}`;
    if (key === shown) return;
    shown = key;
    const atEnd = list.scrollHeight - list.scrollTop - list.clientHeight < 40;
    const items = rows.slice().reverse().map(item);
    if (!items.length) {
      const li = document.createElement('li'); li.className = 'empty'; li.textContent = T.chat.empty; items.push(li);
    }
    list.replaceChildren(...items);
    if (atEnd) list.scrollTop = list.scrollHeight;
  }

  /** Yeni mesajları yazarın Pomi'sinin üstünde balon yapar (her mesaj bir kez). */
  function bubbles() {
    for (const r of rows.slice().reverse()) {
      if (bubbled.has(r.id) || Date.now() - Date.parse(r.created_at) > RECENT) continue;
      const who = r.mine ? people().find((p) => p.me) : people().find((p) => p.user_id === r.key);
      // Eski mesaj, uyuyanı kaldırmasın (ilk açılışta herkes bir anda doğrulmasın).
      if (who && who.state === 'idle' && Date.now() - Date.parse(r.created_at) > FRESH) continue;
      if (who && scene().say(who.user_id, r.body)) bubbled.add(r.id);
    }
  }

  async function load() {
    if (!session()) return;
    const { data, error } = await sb().rpc('salon_chat_list', { p_lang: lang });
    if (error) {
      if (error.message?.includes('yas_siniri')) { say(T.chat.errors.yas_siniri); form.hidden = true; log.hidden = true; clearInterval(timer); }
      return;
    }
    rows = data;
    renderLog();
    await onVisitors();
    bubbles();
  }

  /* Girişsiz akış: molada olanlardan başlayarak ara ara birinin üstünde balon açılır. */
  function sample() {
    clearTimeout(sampleTimer);
    const next = () => {
      // Uyuyanlar temsilî balon açmaz: açsalar doğrulup kahve alır, sonra yeniden yatarlar.
      const others = people().filter((p) => !p.me && p.state !== 'idle');
      const resting = others.filter((p) => p.state !== 'focus');
      const pool = resting.length >= 4 ? resting : others;
      if (!pool.length) return;
      for (let tries = 0; tries < 6; tries++) {
        const who = pool[Math.floor(Math.random() * pool.length)];
        if (scene().say(who.user_id, T.chat.sample[line % T.chat.sample.length])) { line += 1; return; }
      }
    };
    const tick = () => {
      if (visible && !document.hidden) next();
      // Dar ekranda balonlar salonu örtmesin diye daha seyrek.
      sampleTimer = setTimeout(tick, !people().length ? 600 : window.innerWidth < 700 ? 6000 : 2600);
    };
    tick();
  }

  function schedule() {
    clearInterval(timer);
    if (visible && !document.hidden && session()) timer = setInterval(load, POLL);
  }

  toggle.addEventListener('click', () => {
    log.hidden = !log.hidden;
    toggle.setAttribute('aria-expanded', String(!log.hidden));
    if (!log.hidden) list.scrollTop = list.scrollHeight;
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = input.value.trim();
    if (!body) return;
    if (!session()) { draft.set(body); onLogin(); return; }
    const send = form.querySelector('[type="submit"]');
    send.disabled = true;
    const { error } = await sb().rpc('salon_chat_post', { p_body: body, p_lang: lang });
    send.disabled = false;
    if (error) {
      say(T.chat.errors[Object.keys(T.chat.errors).find((k) => error.message?.includes(k))] ?? T.failed);
      return;
    }
    input.value = ''; draft.set(''); say('');
    await load();
  });

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) load();
    schedule();
  }).observe(form.parentElement);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && visible) load(); schedule(); });

  return {
    /** Yakında yazmış ama salonda görünmeyenler (ziyaretçinin kendisi dahil). */
    visitors(present) {
      if (!session()) return [];
      const out = new Map();
      for (const r of rows) {
        if (Date.now() - Date.parse(r.created_at) > RECENT) continue;
        const here = r.mine ? present.some((p) => p.me) : present.some((p) => p.user_id === r.key);
        if (!here && !out.has(r.key)) {
          out.set(r.key, { user_id: r.key, username: r.mine ? T.you : r.username, me: r.mine, state: 'break', ends_at: null, pomicon: r.species ? `sp=${r.species}` : '' });
        }
      }
      return [...out.values()];
    },
    /** Oturum değiştiğinde: gerçek sohbet ↔ temsilî balonlar. */
    auth() {
      const signed = !!session();
      clearTimeout(sampleTimer);
      scene().chat.clear();
      scene().dirty = true;
      bubbled.clear(); rows = []; shown = ''; open = null;
      form.hidden = false;
      toggle.hidden = !signed;
      log.hidden = true;
      list.replaceChildren();
      say('');
      if (signed) load(); else sample();
      schedule();
    },
  };
}
