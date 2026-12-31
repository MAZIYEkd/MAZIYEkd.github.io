import { UI, type Lang } from './content';

/** The text version uses the same key, so a choice made on one page holds on the other. */
const KEY = 'maziye_locale';
export const LANGS: { id: Lang; name: string; html: string; offer: string }[] = [
  { id: 'zh', name: '中文', html: 'zh-CN', offer: '用中文看' },
  { id: 'ja', name: '日本語', html: 'ja', offer: '日本語で見る' },
  { id: 'en', name: 'English', html: 'en', offer: 'View in English' },
];
const known = (x: string | null | undefined) => LANGS.find((l) => l.id === x?.toLowerCase().slice(0, 2))?.id;

function read(): Lang | undefined {
  try {
    return known(localStorage.getItem(KEY));
  } catch {
    return undefined;
  }
}
function save(l: Lang) {
  try {
    localStorage.setItem(KEY, l);
  } catch {
    /* storage can be blocked */
  }
}

/** Where the visitor probably is, read from the clock alone. */
function region(): Lang | undefined {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '';
  if (zone === 'Asia/Tokyo' || zone === 'Japan') return 'ja';
  if (/^(Asia\/(Shanghai|Chongqing|Urumqi|Harbin|Hong_Kong|Macau|Taipei)|PRC|Hongkong|ROC)$/.test(zone)) return 'zh';
  return undefined;
}

export interface Guess {
  lang: Lang;
  /** True when nothing explicit was chosen, so the page may explain itself once. */
  guessed: boolean;
  /** The language to offer first if the guess was wrong. */
  next: Lang;
}

/** A link (?lang=ja) wins, then an earlier choice, then the browser's own list of languages. */
export function guess(): Guess {
  const linked = known(new URLSearchParams(location.search).get('lang'));
  const chosen = linked ?? read();
  const wants = (navigator.languages ?? [navigator.language]).map(known).filter((x): x is Lang => !!x);
  const place = region();
  const lang = chosen ?? wants[0] ?? place ?? 'en';
  const next = [place, ...wants, 'en' as Lang, 'ja' as Lang].find((x) => x && x !== lang) as Lang;
  return { lang, guessed: !chosen, next };
}

const TICK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8.5 3.2 3.2L13 4.8"/></svg>';

export function languageMenu(root: HTMLElement, first: Guess, change: (l: Lang) => void) {
  let lang = first.lang;
  root.innerHTML = `<button type="button" id="lang-open" aria-haspopup="menu" aria-expanded="false" aria-controls="lang-list">
    <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.6"/><path d="M2.4 10h15.2M10 2.4c2.4 2.2 3.4 4.8 3.4 7.6s-1 5.4-3.4 7.6c-2.4-2.2-3.4-4.8-3.4-7.6s1-5.4 3.4-7.6Z"/></svg>
    <span id="lang-now"></span></button>
    <div id="lang-list" role="menu" hidden></div>`;
  const open = root.querySelector<HTMLButtonElement>('#lang-open')!;
  const list = root.querySelector<HTMLElement>('#lang-list')!;
  const items = LANGS.map((l) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'menuitemradio');
    b.lang = l.html;
    b.tabIndex = -1;
    b.innerHTML = `<span>${l.name}</span>${TICK}`;
    b.addEventListener('click', () => pick(l.id));
    list.append(b);
    return b;
  });
  const show = (on: boolean, focus = false) => {
    list.hidden = !on;
    open.setAttribute('aria-expanded', String(on));
    if (on) {
      hint?.remove();
      items[LANGS.findIndex((l) => l.id === lang)].focus({ preventScroll: true });
    } else if (focus) open.focus({ preventScroll: true });
  };
  open.addEventListener('click', () => show(list.hidden));
  open.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      show(true);
    }
  });
  list.addEventListener('keydown', (e) => {
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: items.length - 1 }[e.key];
    if (e.key === 'Escape') show(false, true);
    else if (e.key === 'Tab') return show(false);
    else if (to !== undefined) items[(to + items.length) % items.length].focus();
    else return;
    e.preventDefault();
    e.stopPropagation();
  });
  addEventListener('pointerdown', (e) => {
    if (!list.hidden && !root.contains(e.target as Node)) show(false);
  });

  function paint() {
    const now = LANGS.find((l) => l.id === lang)!;
    root.querySelector('#lang-now')!.textContent = now.name;
    open.setAttribute('aria-label', `${UI.language[lang]}: ${now.name}`);
    list.setAttribute('aria-label', UI.language[lang]);
    items.forEach((b, i) => b.setAttribute('aria-checked', String(LANGS[i].id === lang)));
  }
  function pick(l: Lang) {
    hint?.remove();
    save(l);
    show(false, true);
    if (l === lang) return;
    lang = l;
    paint();
    change(l);
  }

  // First visit: say which language was picked and offer the likeliest alternative
  let hint: HTMLElement | undefined;
  if (first.guessed) {
    const other = LANGS.find((l) => l.id === first.next)!;
    hint = document.createElement('div');
    hint.id = 'lang-hint';
    hint.setAttribute('role', 'status');
    const p = document.createElement('p');
    p.textContent = UI.guessed[lang];
    const b = document.createElement('button');
    b.type = 'button';
    b.lang = other.html;
    b.textContent = other.offer;
    b.addEventListener('click', () => pick(other.id));
    hint.append(p, b);
    root.append(hint);
    const box = hint;
    let left = 9;
    const timer = setInterval(() => {
      if (!box.isConnected) return clearInterval(timer);
      if (box.matches(':hover, :focus-within') || !document.documentElement.classList.contains('ready')) return;
      if (--left === 0) box.classList.add('bye');
      if (left < 0) box.remove();
    }, 1000);
  }
  paint();
}
