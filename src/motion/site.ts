/** Runs once for the whole visit. Page animation is built on each page load and removed before the next page. */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { hasChosen, setSound } from '../audio/sound';
import { mood, resetScore } from '../stage/score';
import type { Stage } from '../stage';
import { everyUnit, forget, measure, shareOf, type Unit } from '../lib/timing';
import { watched } from '../lib/watch';
import { startCursor } from './cursor';
import { startForm } from './form';
import { isReduced } from './preference';
import { reveal } from './reveal';
import { scenes } from './scenes';
import { ease, phone, time } from './tokens';

gsap.registerPlugin(ScrollTrigger);
gsap.ticker.lagSmoothing(0);
ScrollTrigger.config({ ignoreMobileResize: true });
// First where every section begins, holds and lets go (src/lib/timing.ts), then all the triggers that ask for it.
ScrollTrigger.addEventListener('refreshInit', measure);

/** Pages with something of their own to run. Loaded only when the page is opened. May return a clean-up function. */
const extras: Record<string, () => Promise<{ default: () => void | (() => void) }>> = {
  auraflow: () => import('./pages/twin'),
  automation: () => import('./pages/automation'),
  ayam: () => import('./pages/ayam'),
};

/** `?debug=scroll`: names and percentages of everything the scroll moves (src/motion/debug.ts). It stays on until the page is loaded again without it. */
const debugging = new URLSearchParams(location.search).get('debug') === 'scroll';

const root = document.documentElement;
let lenis: Lenis | null = null;
let page: gsap.Context | null = null;
const phones = matchMedia(phone);
let stage: Stage | null = null;
let visit = 0;

/* ---------- smooth scroll: the wheel is softened a little, nothing is ever forced. Phones and tablets scroll by themselves. ---------- */

const tick = (seconds: number) => lenis?.raf(seconds * 1000);

function startSmoothScroll() {
  if (lenis || isReduced() || phones.matches || matchMedia('(pointer: coarse)').matches) return;
  lenis = new Lenis({ autoRaf: false, lerp: 0.14, anchors: { offset: -80 } });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(tick);
}
function stopSmoothScroll() {
  gsap.ticker.remove(tick);
  lenis?.destroy();
  lenis = null;
}
/** Used by the phone menu and the loader. */
export function lockScroll(lock: boolean) {
  if (lock) lenis?.stop();
  else lenis?.start();
  root.style.overflow = lock ? 'clip' : '';
}
/** The menu of a phone covers the whole screen, so nothing is drawn behind it. */
export function coverStage(covered: boolean) {
  if (!stage || isReduced()) return;
  if (covered && phones.matches) stage.stop();
  else stage.start();
}

/* ---------- stage ---------- */

/** Browsers prepare some effects the first time they appear. A tiny, almost invisible panel gets that over with early. */
function warmUp() {
  const el = Object.assign(document.createElement('div'), { className: 'card warm' });
  el.setAttribute('aria-hidden', 'true');
  el.dataset.live = '';
  document.body.append(el);
  setTimeout(() => el.remove(), 1500);
}

let starting: Promise<void> | null = null;
function startStage() {
  starting ??= (async () => {
    const host = document.querySelector<HTMLElement>('[data-stage]'), canvas = host?.querySelector('canvas');
    if (!host || !canvas || !document.createElement('canvas').getContext('webgl2')) return;
    try {
      warmUp();
      const { createStage } = await import('../stage');
      stage = await createStage(canvas, JSON.parse(host.dataset.videos ?? '[]'));
    } catch (error) {
      // The still background and pictures stay in place.
      console.warn('The animated background could not start.', error);
    }
  })();
  return starting;
}
/** Shows the stage for the current page. `ready`: what the first screen shows is there. `all`: so is everybody the page needs further down. */
function showStage() {
  root.classList.remove('stage-wait');
  if (!stage) return { ready: Promise.resolve(), all: Promise.resolve() };
  root.classList.add('stage-on');
  const { ready, all } = stage.setPage(), warn = (error: unknown) => console.warn('A model could not be loaded.', error);
  stage.start();
  return { ready: ready.catch(warn), all: all.catch(warn) };
}

/* ---------- loader ---------- */

function runLoader() {
  const el = document.querySelector<HTMLElement>('[data-loader]'), count = el?.querySelector('[data-loader-count]'), bar = el?.querySelector('[data-loader-bar]');
  const shown = { value: 0 }, draw = () => { if (count) count.textContent = String(Math.round(shown.value)); gsap.set(bar ?? [], { scaleX: shown.value / 100 }); };
  if (el) gsap.to(shown, { value: 90, duration: 3.2, ease: 'power2.out', onUpdate: draw });
  return async () => {
    if (!el || !root.classList.contains('loading')) return;
    await gsap.to(shown, { value: 100, duration: 0.35, ease: 'power2.out', overwrite: true, onUpdate: draw });
    if (!hasChosen()) await choose(el);
    root.classList.remove('loading');
    el.remove();
  };
}
/** "Enter with sound" or "Enter muted". The click is what allows the sound to start. */
function choose(el: HTMLElement) {
  const box = el.querySelector<HTMLElement>('[data-enter]')!, rest = document.querySelectorAll('.skip, [data-header], main, footer');
  box.hidden = false;
  // Nothing behind the loader can be reached with the keyboard until it is gone.
  rest.forEach((e) => e.toggleAttribute('inert', true));
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'Choose how to enter');
  el.tabIndex = -1;
  el.focus({ preventScroll: true });
  gsap.from(box.children, { opacity: 0, y: 14, duration: time.ui, ease: ease.settle, stagger: 0.08, clearProps: 'all' });
  return new Promise<void>((done) => {
    const enter = (sound: boolean) => {
      document.removeEventListener('keydown', key);
      setSound(sound);
      rest.forEach((e) => e.toggleAttribute('inert', false));
      done();
    };
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') enter(false); };
    document.addEventListener('keydown', key);
    box.addEventListener('click', (event) => { const b = (event.target as Element).closest<HTMLElement>('[data-enter-with]'); if (b) enter(b.dataset.enterWith === 'sound'); });
  });
}

/* ---------- pages ---------- */

/** Whatever makes a page longer or shorter after it was measured (a picture, a font, a message under a field), it is measured again. */
let high = 0, again = 0;
const grows = new ResizeObserver(([entry]) => {
  const now = Math.round(entry!.contentRect.height);
  if (Math.abs(now - high) < 2) return;
  high = now;
  clearTimeout(again);
  again = window.setTimeout(() => { if (page && !isReduced()) ScrollTrigger.refresh(); }, 160);
});

/** Idle motion on panels runs only while they are on screen. */
const onScreen = new IntersectionObserver((entries) => entries.forEach((e) => e.target.toggleAttribute('data-live', e.isIntersecting)), { rootMargin: '80px' });

async function build() {
  const mine = ++visit, first = mine === 1;
  page?.revert();
  page = null;
  mood.leaving = false;
  const name = document.querySelector<HTMLElement>('main')?.dataset.page ?? '';
  if (isReduced()) {
    stopSmoothScroll();
    stage?.stop();
    root.classList.remove('stage-on', 'stage-wait', 'loading');
    // Tools and sliders still work. Only the movement is left out.
    const extra = await extras[name]?.();
    if (mine === visit) page = gsap.context(() => extra?.default());
    return;
  }
  startSmoothScroll();
  lenis?.resize();
  lenis?.scrollTo(window.scrollY, { immediate: true, force: true });
  resetScore();

  const loading = root.classList.contains('loading');
  // Also when motion is switched on later in the visit.
  if (!stage) mood.dark = 1;
  const finish = loading ? runLoader() : null;
  if (loading) lockScroll(true);
  const [extra, sequences] = await Promise.all([extras[name]?.(), document.querySelector('[data-seq]') ? import('./sequences') : null, document.fonts.ready, debugging ? import('./debug').then((d) => d.debug()) : null]);
  if (mine !== visit) return;

  const shown = stage ? Promise.resolve(showStage()) : startStage().then(showStage), ready = shown.then((s) => s.ready), all = shown.then((s) => s.all);
  if (finish) {
    // The loader waits for everybody the page needs, so that nobody is late further down. It never holds a visitor for long.
    await Promise.race([all, new Promise((r) => setTimeout(r, 4500))]);
    if (mine !== visit) return;
    await finish();
    if (mine !== visit) return;
    lockScroll(false);
  }
  let measured = false;
  page = gsap.context(() => {
    const leave = extra?.default();
    scenes();
    reveal();
    // On a phone the pictures are laid out differently, so they are set up again when a tablet is turned or a window crosses that line.
    const layouts = gsap.matchMedia();
    layouts.add({ small: phone, wide: `not all and ${phone}` }, () => {
      if (measured) forget();
      if (measured) { if (phones.matches) stopSmoothScroll(); else startSmoothScroll(); void stage?.setPage(); requestAnimationFrame(() => { ScrollTrigger.sort(); ScrollTrigger.refresh(); }); }
      return sequences?.default();
    });
    return () => { layouts.revert(); leave?.(); };
  });
  measured = true;
  onScreen.disconnect();
  document.querySelectorAll('.card, .frame').forEach((el) => onScreen.observe(el));
  if (first) gsap.from('[data-header] .brand, [data-sound-slot], [data-header] .item, [data-header] [data-menu-button]', { y: -14, duration: time.reveal, ease: ease.settle, stagger: 0.04, clearProps: 'all' });
  // In the order of the page, and measured again once everything has arrived.
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
  const main = document.querySelector<HTMLElement>('main')!;
  high = Math.round(main.getBoundingClientRect().height);
  grows.disconnect();
  grows.observe(main);
  void all.then(() => { if (mine === visit) ScrollTrigger.refresh(); });
  // The light comes up once everything is in place.
  void ready.then(() => { if (mine === visit) gsap.to(mood, { dark: 0, duration: first ? 2.6 : 1.5, ease: 'power2.out', overwrite: true }); });
}

/* Leaving a page: the words lift away and the light sinks. The next page rises out of the same dark. */
document.addEventListener('astro:before-preparation', (event) => {
  if (isReduced()) return;
  const load = event.loader;
  event.loader = async () => {
    mood.leaving = true;
    gsap.to(mood, { dark: 1, duration: 0.55, ease: 'power2.inOut', overwrite: true });
    await Promise.all([load(), gsap.to('main, footer', { opacity: 0, y: -24, duration: 0.5, ease: 'power2.in' })]);
  };
});
document.addEventListener('astro:before-swap', () => {
  lockScroll(false);
  page?.revert();
  page = null;
  grows.disconnect();
  ScrollTrigger.getAll().forEach((t) => t.kill());
  forget();
});
document.addEventListener('astro:page-load', startForm);
document.addEventListener('astro:page-load', build);
document.addEventListener('motion:change', build);
startCursor();

declare global { interface Window { __stage?: () => Stage | null; __scroll?: () => { name: string; el: Element; progress: number; unit?: Unit }[] } }
if (import.meta.env.DEV || debugging || new URLSearchParams(location.search).has('stage')) {
  window.__stage = () => stage;
  window.__scroll = () => [...everyUnit().map((u) => ({ name: u.name, el: u.pin ?? u.part ?? u.el, progress: shareOf(u), unit: u })), ...[...watched].map((w) => ({ name: w.name, el: w.el, progress: w.progress() }))];
}
