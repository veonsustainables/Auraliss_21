/**
 * Tools for the scroll sequences. Each sequence is one element with data-seq. The page shows the finished picture by itself;
 * the script takes it back to its beginning and lets the scroll bring it to its end. Without motion it is simply finished.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { paced } from '../../lib/moment';
import { holdOf, shareOf, spotOf, unitOf, type Unit } from '../../lib/timing';
import { phone } from '../tokens';

export const part = (p: number, a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)));
/** Soft at both ends. */
export const soft = (v: number) => v * v * (3 - 2 * v);
/** Quick, then settling, like expo.out. */
export const settle = (v: number) => (v >= 1 ? 1 : 1 - 2 ** (-9 * v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const onPhone = () => matchMedia(phone).matches;
export const all = <T extends Element = HTMLElement>(el: ParentNode, selector: string) => [...el.querySelectorAll<T>(selector)];

const finals = new Set<() => void>(), undo = new Set<() => void>(), again = new Set<() => void>();
/** Leaves every picture finished. Runs when the page goes away or motion is switched off. */
export function finish() { again.clear(); for (const list of [finals, undo]) { list.forEach((f) => f()); list.clear(); } }
// Whenever the page has been measured, every picture is drawn for the place the page is at. After a reload further down there is no scroll that would do it.
// It comes after everything else that listens, because some pictures measure themselves first.
ScrollTrigger.addEventListener('refresh', () => queueMicrotask(() => again.forEach((f) => f())));
/** Something to undo when the page goes away. It comes after the last drawing, so that nothing of it stays behind. */
export const atEnd = (f: () => void) => { undo.add(f); };

/** One mark of ScrollTrigger for each unit, however many things move in it. */
const tied = new Map<Unit, Set<() => void>>();
/** Calls `run` whenever the unit has come further, or back. */
function tie(unit: Unit, run: () => void) {
  const mine = tied.get(unit);
  if (mine) { mine.add(run); return; }
  const all = new Set([run]), go = () => all.forEach((f) => f());
  tied.set(unit, all);
  ScrollTrigger.create({ id: unit.name, trigger: unit.el, start: () => spotOf(unit, 'from'), end: () => spotOf(unit, 'to'), onUpdate: go, onToggle: go });
  undo.add(() => tied.delete(unit));
}

interface Way {
  /** Its turn within the section, as shares of the whole: the lights first, then the cards. */
  span?: readonly [number, number];
  /** What has to be seen, when it is not the element itself. */
  trigger?: Element;
  /** Phones: it has its own time and does not wait for the hold of its section. */
  alone?: boolean;
}
/**
 * Calls `draw` with 0 to 1 while the section holds. When that is, says src/lib/timing.ts, the same for everything on the site. It is tied to the scroll: when the page stops, it stops.
 * On a phone, in a long section without a hold, the picture in it has its own time: from the moment it can be seen completely until shortly before it leaves.
 */
export function scrub(el: Element, draw: (p: number) => void, { span = [0, 1], trigger, alone }: Way = {}) {
  const unit = unitOf(trigger ?? (onPhone() && !holdOf(el) ? el.querySelector('[data-picture]') : null) ?? el, nameOf(el), alone);
  let last = 0;
  draw(0);
  const at = () => { const p = part(shareOf(unit), span[0], span[1]); if (p !== last) draw((last = p)); };
  tie(unit, at);
  again.add(() => draw((last = part(shareOf(unit), span[0], span[1]))));
  finals.add(() => draw(1));
}
/** What it is called in the debug mode, when no hold around it has a name. */
const nameOf = (el: Element) => `${document.querySelector<HTMLElement>('main')?.dataset.page ?? ''}: ${el.closest<HTMLElement>('[data-seq]')?.dataset.seq ?? 'picture'}`;
/** Runs each frame while the element is on screen. Meanwhile it carries data-alive, so that animations in CSS rest with it. */
export function alive(el: Element, frame: (seconds: number, dt: number) => void) {
  let on = false;
  const tick = (t: number, ms: number) => frame(t, Math.min(0.05, ms / 1000)), set = (go: boolean) => { if (go === on) return; on = go; el.toggleAttribute('data-alive', go); if (go) gsap.ticker.add(tick); else gsap.ticker.remove(tick); };
  const watch = new IntersectionObserver((seen) => set(seen.at(-1)!.isIntersecting));
  watch.observe(el);
  finals.add(() => { watch.disconnect(); set(false); });
}
/** Zyren's walk: calls `draw` with the same number she walks by (src/lib/moment.ts), each frame while it can be seen. */
export function walked(track: HTMLElement, draw: (p: number) => void) {
  let last = -1;
  const go = () => { const p = paced(track); if (p !== last) draw((last = p)); };
  tie(unitOf(track), go);
  alive(track, go);
  again.add(go);
  go();
  finals.add(() => draw(1));
}
/** Words that take turns: `.captions` holds them, and the one with data-active is seen. */
export function captions(el: ParentNode) {
  const list = all(el, '.captions > *');
  let now = -1;
  const set = (i: number) => { if (i === now) return; now = i; list.forEach((c, k) => c.toggleAttribute('data-active', k === i)); };
  finals.add(() => set(0));
  return set;
}
/** For a picture beside scrolling words (`.shot`): calls `draw` with the number of the step, and what lies between two of them. */
export function steps(el: Element, draw: (f: number) => void) {
  const last = el.closest('.shot')!.querySelectorAll('[data-steps] > *').length - 1;
  scrub(el, (p) => draw(p * last));
}
interface Course { w: number; h: number; long: number; at: { x: number; y: number; far: number }[] }
const courses = new WeakMap<SVGPathElement, Course>(), sizes = new WeakMap<SVGSVGElement, { frame: number; w: number; h: number }>();
/** Measuring makes the browser lay the page out, so each drawing is measured once a frame at most. */
function sizeOf(svg: SVGSVGElement) {
  const old = sizes.get(svg), frame = gsap.ticker.frame;
  if (old?.frame === frame) return old;
  const now = { frame, w: svg.clientWidth, h: svg.clientHeight };
  sizes.set(svg, now);
  return now;
}
type Point = { x: number; y: number };
/**
 * `n + 1` points along a line, evenly spaced, worked out from its own description. The browser can be asked for each of them (getPointAtLength), but nine hundred such questions
 * stop the page for a third of a second on a slow computer, and that was at the first step of the scroll. Arcs and lines in several pieces are still measured by the browser.
 */
function spread(d: string): { long: number; at: (n: number) => Point[] } | null {
  if (/[^MLHVCSQZ\s\d.,+-]/.test(d) || d.indexOf('M', 1) > 0 || !d.startsWith('M')) return null;
  const line: Point[] = [], far: number[] = [];
  let x = 0, y = 0, cx = 0, cy = 0, long = 0;
  const to = (px: number, py: number) => { if (line.length) long += Math.hypot(px - x, py - y); x = px; y = py; line.push({ x, y }); far.push(long); };
  const curve = (x1: number, y1: number, x2: number, y2: number, x3: number, y3: number) => { const x0 = x, y0 = y; for (let i = 1; i <= 48; i++) { const t = i / 48, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, e = t * t * t; to(a * x0 + b * x1 + c * x2 + e * x3, a * y0 + b * y1 + c * y2 + e * y3); } cx = x2; cy = y2; };
  for (const [, name, rest] of d.matchAll(/([A-Z])([^A-Z]*)/g)) {
    const v = (rest!.match(/[+-]?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number), size = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, Z: 0 }[name!]!;
    if (name === 'Z') to(line[0]!.x, line[0]!.y);
    for (let i = 0; size && i + size <= v.length; i += size) {
      const q = v.slice(i, i + size) as [number, number, number, number, number, number];
      if (name === 'C') curve(...q);
      else if (name === 'S') curve(2 * x - cx, 2 * y - cy, q[0], q[1], q[2], q[3]);
      else if (name === 'Q') curve(x + (2 / 3) * (q[0] - x), y + (2 / 3) * (q[1] - y), q[2] + (2 / 3) * (q[0] - q[2]), q[3] + (2 / 3) * (q[1] - q[3]), q[2], q[3]);
      else to(name === 'V' ? x : q[0], name === 'H' ? y : name === 'V' ? q[0] : q[1]);
      if (name !== 'C' && name !== 'S') { cx = x; cy = y; }
    }
  }
  if (line.length < 2 || !long) return null;
  return { long, at: (n) => { let k = 1; return Array.from({ length: n + 1 }, (_, i) => { const goal = (long * i) / n; while (k < line.length - 1 && far[k]! < goal) k++; const a = line[k - 1]!, b = line[k]!, t = far[k]! > far[k - 1]! ? Math.min(1, (goal - far[k - 1]!) / (far[k]! - far[k - 1]!)) : 0; return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }; }); } };
}
/** The line as it is on the screen. A drawing can be stretched, so lengths are measured there and not in the file. */
function course(line: SVGPathElement): Course {
  const { w, h } = sizeOf(line.ownerSVGElement!), old = courses.get(line);
  if (old && old.w === w && old.h === h) return old;
  const m = line.getScreenCTM(), sx = m ? Math.hypot(m.a, m.b) : 1, sy = m ? Math.hypot(m.c, m.d) : 1, own = spread(line.getAttribute('d') ?? ''), total = own?.long ?? line.getTotalLength(), n = Math.min(900, Math.max(2, Math.ceil(total / 3))), at: Course['at'] = [], points = own?.at(n);
  let far = 0;
  for (let i = 0; i <= n; i++) { const p = points?.[i] ?? line.getPointAtLength((total * i) / n), q = at[i - 1]; if (q) far += Math.hypot((p.x - q.x) * sx, (p.y - q.y) * sy); at.push({ x: p.x, y: p.y, far }); }
  const now = { w, h, long: far, at };
  courses.set(line, now);
  return now;
}
/** The point a share of the way along the line, in the units of the drawing. */
export function along(line: SVGPathElement, k: number) {
  const c = course(line), far = k * c.long, i = Math.max(1, c.at.findIndex((q) => q.far >= far)), a = c.at[i - 1]!, b = c.at[i]!, t = b.far > a.far ? (far - a.far) / (b.far - a.far) : 0;
  return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) };
}
/** Draws a line to a share of its length. `long` is its length on the screen, for lines that keep changing. */
export function trace(line: SVGPathElement, k: number, long?: number) {
  const done = k >= 1, size = done || k <= 0.001 ? 1 : (long ?? course(line).long);
  line.style.strokeDasharray = done ? '' : `${(k * size).toFixed(1)} ${(size * 1.2 + 20).toFixed(1)}`;
  line.style.opacity = k <= 0.001 ? '0' : '';
}
export const show = (el: HTMLElement | SVGElement, k: number, rise = 14) => { el.style.opacity = k >= 1 ? '' : k.toFixed(3); el.style.transform = k >= 1 ? '' : `translateY(${((1 - k) * rise).toFixed(1)}px)`; };
