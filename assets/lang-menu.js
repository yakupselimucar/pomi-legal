/* Üst bardaki TR/EN/PT hapını açılır menüye çevirir ve diğer dilleri ekler.
 * Neden betik: dil sayısı arttıkça hap sonsuza kadar uzuyordu. Mevcut düğmeler
 * (ve olay dinleyicileri) olduğu gibi menüye taşınır; JS kapalıysa hap kalır.
 * Yeni dil = MORE nesnesine bir giriş. */
(() => {
  const box = document.querySelector('.lang[role="group"]');
  if (!box) return;

  const BASE = { tr: 'Türkçe', en: 'English', pt: 'Português' };
  const MORE = { de: 'Deutsch', es: 'Español', fr: 'Français', it: 'Italiano',
    id: 'Indonesia', sq: 'Shqip', ar: 'العربية' };
  const NAMES = { ...BASE, ...MORE };

  const style = document.createElement('style');
  style.textContent = `
    .lang.lang--menu { position: relative; }
    .lang--menu .lang-toggle { display: inline-flex; align-items: center; gap: 0.35rem; min-height: 32px; }
    .lang--menu .lang-toggle::after { content: ""; width: 6px; height: 6px; margin-top: -3px;
      border: solid currentColor; border-width: 0 2px 2px 0; transform: rotate(45deg); }
    .lang--menu .lang-toggle[aria-expanded="true"]::after { margin-top: 3px; transform: rotate(225deg); }
    .lang--menu .lang-panel { position: absolute; top: calc(100% + 8px); right: 0; z-index: 100;
      display: flex; flex-direction: column; min-width: 168px; max-height: calc(100vh - 110px); overflow-y: auto;
      padding: 6px; background: #FFFFFF; border: 1px solid rgba(39,34,61,0.1); border-radius: 16px;
      box-shadow: 0 18px 40px -12px rgba(39,34,61,0.28); }
    .lang--menu .lang-panel[hidden] { display: none; }
    .lang--menu .lang-panel .lang-btn { display: block; width: 100%; text-align: left; text-decoration: none;
      font-size: 0.9rem; font-weight: 600; letter-spacing: 0; padding: 0.55rem 0.8rem; border-radius: 10px;
      color: #27223D; box-shadow: none; }
    .lang--menu .lang-panel .lang-btn:hover { background: rgba(39,34,61,0.06); }
    .lang--menu .lang-panel .lang-btn.active { background: rgba(39,34,61,0.1); box-shadow: none; }
  `;
  document.head.append(style);

  const items = [...box.querySelectorAll('.lang-btn')];
  const panel = document.createElement('div');
  panel.className = 'lang-panel';
  panel.id = 'langPanel';
  panel.hidden = true;

  items.forEach(el => {
    const code = el.textContent.trim().toLowerCase();
    el.dataset.code = code.toUpperCase();
    el.textContent = NAMES[code] || el.textContent;
    panel.append(el);
  });

  // Hukuki sayfalardaysak diğer dilde de aynı belgeye, değilse o dilin ana sayfasına git.
  const doc = /\/(privacy|terms)\.html$/.exec(location.pathname);
  const present = new Set(items.map(el => el.dataset.code.toLowerCase()));
  Object.entries(MORE).filter(([code]) => !present.has(code)).forEach(([code, name]) => {
    const a = document.createElement('a');
    a.className = 'lang-btn';
    a.href = `/${code}/${doc ? `${doc[1]}.html` : ''}`;
    a.hreflang = code;
    a.lang = code;
    a.textContent = name;
    panel.append(a);
  });

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'lang-btn lang-toggle';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', panel.id);

  const label = () => {
    const current = items.find(el => el.classList.contains('active')) || items[0];
    toggle.textContent = current.dataset.code;
    toggle.setAttribute('aria-label', `Dil / Language: ${current.textContent}`);
  };
  const open = state => {
    panel.hidden = !state;
    toggle.setAttribute('aria-expanded', String(state));
  };

  box.classList.add('lang--menu');
  box.append(toggle, panel);
  label();

  // Ana sayfa dili yerinde değiştirir; düğme etiketi seçimi izlemeli.
  new MutationObserver(label).observe(panel, { subtree: true, attributes: true, attributeFilter: ['class'] });

  toggle.addEventListener('click', () => open(panel.hidden));
  panel.addEventListener('click', () => open(false));
  document.addEventListener('click', e => { if (!box.contains(e.target)) open(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !panel.hidden) { open(false); toggle.focus(); }
  });
})();
