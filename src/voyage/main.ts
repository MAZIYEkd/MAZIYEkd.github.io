import '@fontsource-variable/anybody/standard.css';
import '@fontsource-variable/instrument-sans';
import './voyage.css';
import { LOG, STATIONS, UI, type Lang, type Station, type T } from './content';
import { Sound } from './audio';
import { LANGS, guess, languageMenu } from './language';
import type { Stage } from './stage';

const $ = <E extends HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<E>(s)!;
const first = guess();
let lang: Lang = first.lang;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sound = new Sound();
let stage: Stage | undefined;
let here = 0;
let line: keyof typeof LOG | null = null;

/** Text that follows the language switch. */
const bound: [HTMLElement, T][] = [];
function el(tag: string, cls: string, text?: T, parent?: HTMLElement): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) bound.push([e, text]);
  parent?.append(e);
  return e;
}
function link(l: { label: T; url: string }, parent: HTMLElement, cls = 'btn quiet') {
  const a = el('a', cls, l.label, parent) as HTMLAnchorElement;
  a.href = l.url;
  if (l.url.startsWith('http')) {
    a.target = '_blank';
    a.rel = 'noopener';
  }
}

const SHOTS: Record<string, string> = {
  'kumamoto-bus-ontime': new URL('./shots/kumamoto-bus-ontime.jpg', import.meta.url).href,
  'fukuoka-warning-guide': new URL('./shots/fukuoka-warning-guide.jpg', import.meta.url).href,
  'kv-lab': new URL('./shots/kv-lab.jpg', import.meta.url).href,
  'trace-diff': new URL('./shots/trace-diff.jpg', import.meta.url).href,
  'aegis-flow': new URL('./shots/aegis-flow.jpg', import.meta.url).href,
  'prism-rag': new URL('./shots/prism-rag.jpg', import.meta.url).href,
  'sentinel-eval': new URL('./shots/sentinel-eval.jpg', import.meta.url).href,
};
const main = $('main');
const route = $('#route');
route.style.setProperty('--n', String(STATIONS.length));
const logs: HTMLElement[] = [];

STATIONS.forEach((s, i) => {
  const sec = el('section', `stop stop-${s.id}`, undefined, main);
  sec.id = s.id;
  const pin = el('div', 'pin', undefined, sec);
  const copy = el('div', 'copy', undefined, pin);
  const first = i === 0;
  if (first) {
    const h = el('h1', 'sr', undefined, copy);
    h.textContent = s.name;
    el('p', 'lead', s.head, copy);
  } else {
    if (s.sign) el('p', 'name', undefined, copy).textContent = s.name;
    el('h2', '', s.head, copy);
  }
  el('p', 'body', s.body, copy);
  if (s.recap) {
    const list = el('ul', 'recap', undefined, copy);
    s.recap.forEach((r, lamp) => {
      const at = STATIONS.findIndex((x) => x.id === r.to);
      const a = el('a', '', undefined, el('li', '', undefined, list)) as HTMLAnchorElement;
      a.href = `#${r.to}`;
      el('b', '', STATIONS[at].nav, a);
      el('span', '', r.line, a);
      a.addEventListener('click', (e) => {
        e.preventDefault();
        go(at);
      });
      for (const on of ['pointerenter', 'focus']) a.addEventListener(on, () => stage?.light(lamp));
      for (const off of ['pointerleave', 'blur']) a.addEventListener(off, () => stage?.light(-1));
    });
  }
  const row = el('div', 'row', undefined, copy);
  if (s.act) {
    const b = el('button', 'btn', s.act, row) as HTMLButtonElement;
    b.type = 'button';
    b.addEventListener('click', () => {
      stage?.run(i);
      sound.bell(330 + i * 45);
    });
  }
  if (s.how) {
    const b = el('button', 'btn quiet', UI.details, row) as HTMLButtonElement;
    b.type = 'button';
    b.addEventListener('click', () => open(s));
  }
  // At the end the first link is the one that matters most
  if (!s.how) s.links?.forEach((l, k) => link(l, row, s.recap && k === 0 ? 'btn' : undefined));
  const log = el('p', 'log', undefined, copy);
  logs.push(log);
  if (s.hint) log.dataset.hint = '1';
  if (first) el('p', 'start', UI.start, pin);

  const a = el('a', '', s.nav, el('li', '', undefined, route)) as HTMLAnchorElement;
  a.href = `#${s.id}`;
  a.addEventListener('click', (e) => {
    e.preventDefault();
    go(i);
  });
});

const sections = [...document.querySelectorAll<HTMLElement>('.stop')];
const tops = () => sections.map((s) => s.offsetTop);
function go(i: number) {
  scrollTo({ top: sections[i].offsetTop + 2, behavior: calm ? 'auto' : 'smooth' });
}

const panel = $<HTMLDialogElement>('#panel');
let opened: Station | null = null;
function fill(s: Station) {
  const box = $('#panel-body');
  box.replaceChildren();
  const add = (tag: string, text: string, cls = '', to: HTMLElement = box) => {
    const e = document.createElement(tag);
    e.textContent = text;
    if (cls) e.className = cls;
    to.append(e);
    return e;
  };
  add('h2', s.name).id = 'panel-title';
  const img = add('img', '') as HTMLImageElement;
  img.src = SHOTS[s.id];
  img.width = 1280;
  img.height = 800;
  img.alt = UI.shot[lang].replace('%', s.name);
  add('p', s.body[lang]);
  add('h3', UI.numbers[lang]);
  const dl = add('dl', '');
  s.facts?.forEach((f) => {
    const d = add('div', '', '', dl);
    add('dt', f.value, '', d);
    add('dd', f.label[lang], '', d);
  });
  add('h3', UI.limits[lang]);
  add('p', s.limits![lang]);
  add('h3', UI.method[lang]);
  const ul = add('ul', '');
  s.how![lang].forEach((h) => add('li', h, '', ul));
  const row = add('div', '', 'row');
  s.links?.forEach((l) => {
    const a = add('a', l.label[lang], 'btn', row) as HTMLAnchorElement;
    a.href = l.url;
    a.target = '_blank';
    a.rel = 'noopener';
  });
}
function open(s: Station) {
  opened = s;
  fill(s);
  panel.showModal();
  panel.scrollTop = 0;
  document.documentElement.classList.add('reading');
  if (stage) stage.depth = 1;
}
panel.addEventListener('close', () => {
  opened = null;
  document.documentElement.classList.remove('reading');
  if (stage) stage.depth = 0;
});
panel.addEventListener('click', (e) => {
  if (e.target === panel) panel.close();
});
$('#panel-close').addEventListener('click', () => panel.close());

const soundBtn = $('#sound');
const paintLog = () =>
  logs.forEach((l, i) => {
    const hint = STATIONS[i].hint;
    l.textContent = i === here && line ? LOG[line][lang] : hint ? hint[lang] : '';
    l.classList.toggle('live', i === here && !!line);
  });
function paint() {
  document.documentElement.lang = LANGS.find((l) => l.id === lang)!.html;
  document.title = UI.title[lang];
  bound.forEach(([e, t]) => (e.textContent = t[lang]));
  soundBtn.textContent = UI[sound.on ? 'soundOff' : 'soundOn'][lang];
  $('#classic').textContent = UI.classic[lang];
  $('#panel-close').textContent = UI.close[lang];
  $('#nogl').textContent = UI.nogl[lang];
  $('nav.route').setAttribute('aria-label', UI.route[lang]);
  paintLog();
  if (opened) fill(opened);
}
languageMenu($('#langs'), first, (l) => {
  const root = document.documentElement;
  const swap = () => {
    lang = l;
    paint();
    onScroll();
    root.classList.remove('swap');
  };
  // Dip the text out and in, so the page does not jump from one script to another
  root.classList.add('swap');
  setTimeout(swap, calm ? 0 : 160);
});
soundBtn.addEventListener('click', async () => {
  await sound.toggle();
  sound.station(here);
  soundBtn.setAttribute('aria-pressed', String(sound.on));
  paint();
});

/** Each stop is pinned for a while; the rest of its height is the crossing to the next one. */
function onScroll() {
  const y = scrollY;
  const t = tops();
  let i = 0;
  while (i < t.length - 1 && y >= t[i + 1]) i++;
  let p = i;
  if (i < t.length - 1) {
    const len = t[i + 1] - t[i];
    const hold = Math.max(0, len - innerHeight);
    p = i + Math.min(1, Math.max(0, (y - t[i] - hold * 0.8) / (len - hold * 0.8)));
  }
  if (stage) stage.target = p;
  sections.forEach((s, k) => {
    const o = Math.max(0, 1 - Math.abs(p - k) * 4.2);
    const pin = s.firstElementChild as HTMLElement;
    pin.style.opacity = String(o);
    pin.style.visibility = o < 0.02 ? 'hidden' : '';
  });
  const now = Math.round(p);
  document.documentElement.classList.toggle('dawn', p > t.length - 1.45);
  route.style.setProperty('--p', String(p / (t.length - 1)));
  if (now !== here || !route.querySelector('[aria-current]')) {
    here = now;
    line = null;
    paintLog();
    sound.station(here);
    route.querySelectorAll('a').forEach((a, k) => (k === here ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')));
  }
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', () => {
  stage?.resize();
  onScroll();
});
addEventListener('keydown', (e) => {
  if (panel.open || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'ArrowRight' || e.key === 'PageDown') go(Math.min(STATIONS.length - 1, here + 1));
  else if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(Math.max(0, here - 1));
  else return;
  e.preventDefault();
});

paint();
onScroll();

async function boot() {
  const root = document.documentElement;
  try {
    const probe = document.createElement('canvas').getContext('webgl2');
    if (!probe) throw new Error('no webgl2');
    probe.getExtension('WEBGL_lose_context')?.loseContext();
    await Promise.race([
      Promise.all([document.fonts.load('800 100px "Anybody Variable"', 'MA ZIYE'), document.fonts.load('600 50px "Instrument Sans Variable"', 'BM25')]),
      new Promise((r) => setTimeout(r, 4000)),
    ]);
    const { createStage } = await import('./stage');
    stage = await createStage(
      $<HTMLCanvasElement>('#sea'),
      (k) => {
        line = k;
        paintLog();
        if (k === 'breakerOpen' || k === 'inject' || k === 'ssrf') sound.bell(196);
        else sound.bell(523);
      },
      go,
      calm,
    );
    stage.onTravel = (v) => sound.travel(v);
    onScroll();
  } catch (err) {
    console.warn('3D scene unavailable:', err);
    root.classList.add('flat');
    $('#nogl').hidden = false;
  }
  root.classList.add('ready');
  const at = STATIONS.findIndex((s) => `#${s.id}` === location.hash);
  if (at > 0) scrollTo({ top: sections[at].offsetTop + 2 });
}
void boot();
