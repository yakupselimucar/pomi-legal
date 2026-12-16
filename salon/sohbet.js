// Kafe sohbeti. Girişli ziyaretçi gerçek mesajları okur ve yazar (salon_chat_*).
// Girişsiz ziyaretçi "Örnek sohbet" etiketli uydurma bir akış görür; yazdığını
// göndermek isteyince giriş penceresi açılır, taslağı korunur.

const DRAFT_KEY = 'pomi-salon-draft';
const POLL = 8000;

export function createChat({ sb, session, lang, T, onLogin }) {
  const $ = (id) => document.getElementById(id);
  const box = $('salon-chat'), list = $('salon-chat-list'), form = $('salon-chat-form');
  const input = $('salon-chat-input'), hint = $('salon-chat-hint'), tag = $('salon-chat-tag');
  let timer = 0, sampleTimer = 0, visible = false, open = null, shown = '';

  const draft = {
    get: () => { try { return sessionStorage.getItem(DRAFT_KEY) ?? ''; } catch { return ''; } },
    set: (v) => { try { v ? sessionStorage.setItem(DRAFT_KEY, v) : sessionStorage.removeItem(DRAFT_KEY); } catch { /* kapalı */ } },
  };
  input.value = draft.get();
  input.addEventListener('input', () => draft.set(input.value));

  function item(name, body, extra = '') {
    const li = document.createElement('li');
    if (extra) li.className = extra;
    const b = document.createElement('b'); b.textContent = name;
    const span = document.createElement('span'); span.textContent = body;
    li.append(b, span);
    return li;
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
      hint.textContent = error ? T.failed : T.chat.done;
      open = null; shown = '';
      load();
    });
    return btn;
  }

  function toBottom() { list.scrollTop = list.scrollHeight; }

  function render(rows) {
    const key = `${open}|${rows.map((r) => r.id).join()}`;
    if (key === shown) return;
    shown = key;
    const atEnd = list.scrollHeight - list.scrollTop - list.clientHeight < 40;
    list.replaceChildren(...(rows.length ? rows.slice().reverse().map((r) => {
      const li = item(r.mine ? T.you : r.username, r.body, r.mine ? 'mine' : '');
      li.tabIndex = 0;
      const toggle = () => { open = open === r.id ? null : r.id; shown = ''; render(rows); };
      li.addEventListener('click', toggle);
      li.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target === li) toggle(); });
      if (open === r.id) {
        const menu = document.createElement('div');
        menu.append(...(r.mine
          ? [action(T.chat.remove, () => sb().rpc('salon_note_delete', { p_id: r.id }))]
          : [action(T.chat.report, () => sb().rpc('salon_note_report', { p_id: r.id, p_reason: '' })),
             action(T.chat.block, () => sb().rpc('salon_chat_block', { p_id: r.id }), T.chat.blockSure)]));
        li.append(menu);
      }
      return li;
    }) : [item('', T.chat.empty, 'empty')]));
    if (atEnd) toBottom();
  }

  async function load() {
    if (!session()) return;
    const { data, error } = await sb().rpc('salon_chat_list', { p_lang: lang });
    if (error) {
      if (error.message?.includes('yas_siniri')) { hint.textContent = T.chat.errors.yas_siniri; form.hidden = true; clearInterval(timer); }
      return;
    }
    render(data);
  }

  /* Örnek akış: birkaç mesaj hazır gelir, gerisi ara ara düşer. */
  function sample() {
    clearTimeout(sampleTimer);
    list.replaceChildren();
    const lines = T.chat.sample;
    let i = 0;
    const next = () => {
      const [name, body] = lines[i % lines.length];
      list.append(item(name, body));
      while (list.children.length > 12) list.firstChild.remove();
      toBottom();
      i += 1;
    };
    while (i < 4) next();
    const tick = () => {
      if (visible && !document.hidden) next();
      sampleTimer = setTimeout(tick, 4500);
    };
    sampleTimer = setTimeout(tick, 3000);
  }

  function schedule() {
    clearInterval(timer);
    if (visible && !document.hidden && session()) timer = setInterval(load, POLL);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = input.value.trim();
    if (!body) return;
    if (!session()) { draft.set(body); onLogin(); return; }
    const send = form.querySelector('button');
    send.disabled = true;
    const { error } = await sb().rpc('salon_chat_post', { p_body: body, p_lang: lang });
    send.disabled = false;
    if (error) {
      hint.textContent = T.chat.errors[Object.keys(T.chat.errors).find((k) => error.message?.includes(k))] ?? T.failed;
      return;
    }
    input.value = ''; draft.set(''); hint.textContent = '';
    await load();
    toBottom();
  });

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) load();
    schedule();
  }).observe(box);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && visible) load(); schedule(); });

  return {
    /** Oturum değiştiğinde: gerçek sohbet ↔ örnek akış. */
    auth() {
      const signed = !!session();
      tag.hidden = signed;
      form.hidden = false;
      hint.textContent = signed ? T.chat.rules : T.chat.sampleHint;
      clearTimeout(sampleTimer);
      list.replaceChildren();
      shown = ''; open = null;
      if (signed) load(); else sample();
      schedule();
    },
  };
}
