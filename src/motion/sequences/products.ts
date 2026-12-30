/** Nimolink, Eidos, Guardian and Auraflow. The things themselves are on the stage. What the scroll asks of them is here. */
import gsap from 'gsap';
import { walkWay } from '../../data/moments';
import { joined, strand } from '../../lib/fan';
import { plot, type Signal } from '../../lib/live';
import { wayAt } from '../../lib/moment';
import { direct, seen } from '../../stage/score';
import { alive, all, along, atEnd, captions, mix, onPhone, part, scrub, settle, show, soft, steps, trace, walked } from './kit';

/** A sheet of light passes over a thing once, when the page opens on it. Whoever scrolls on or comes back further down does not wait for it. */
function sweep(who: 'motor' | 'goods', seconds = 2.2, delay = 0) {
  if (scrollY > innerHeight * 0.3) return;
  const s = { v: 0 }, over = () => direct(who, { scan: undefined }), light = gsap.to(s, { v: 1, duration: seconds, delay, ease: 'power1.inOut', onUpdate: () => { if (scrollY > innerHeight * 0.3) { light.kill(); over(); } else direct(who, { scan: s.v }); }, onComplete: over });
}
/** The same sheet, moved by the scroll: `k` from 0 to 1. Before and after it there is none. */
const sheet = (who: 'motor', k: number) => direct(who, { scan: k > 0 && k < 1 ? k : undefined });

/* ---------- Nimolink ---------- */

export function clamp(el: HTMLElement) {
  const machine = el.querySelector<HTMLElement>('.machine')!, rows = all(el, '.waves li').map((li) => { const line = li.querySelector<SVGPathElement>('path')!; return { li, line, kind: line.dataset.signal as Signal, span: Number(line.dataset.span), rest: line.getAttribute('d')!, k: 0 }; }), small = onPhone();
  let clock = 0;
  if (small) {
    // The arms close while the page holds. Each signal rises when its row can be seen.
    rows.forEach((r) => scrub(r.li, (p) => { r.k = soft(p); }, { trigger: r.li, alone: true }));
    scrub(machine, (p) => { direct('motor', { yaw: mix(-62, -26, soft(p)), clamp: part(p, 0.2, 0.74), tilt: 1 }); sheet('motor', part(p, 0.76, 1)); });
    atEnd(() => rows.forEach((r) => r.line.setAttribute('d', r.rest)));
  } else {
  atEnd(() => { machine.style.transform = ''; rows.forEach((r) => { r.li.style.cssText = ''; r.line.setAttribute('d', r.rest); }); });
  sweep('motor', 2.4, 0.6);
  steps(el, (f) => {
    // The camera goes slowly around the motor while the sensor comes down.
    const up = soft(part(f, 1.12, 1.5));
    direct('motor', { yaw: mix(mix(-66, -26, soft(part(f, 0, 0.95))), -34, up), clamp: part(f, 0.3, 0.92), tilt: 1 });
    machine.style.transform = `translateY(${(-up * (small ? 15 : 30)).toFixed(2)}svh) scale(${mix(1, small ? 0.62 : 0.68, up).toFixed(3)})`;
    if (f > 0.9) sheet('motor', part(f, 0.94, 1.3));
    rows.forEach((r, i) => { r.k = soft(part(f, 1.3 + i * 0.16, 1.66 + i * 0.16)); r.li.style.opacity = r.k.toFixed(3); r.li.style.transform = `translateY(${((1 - r.k) * 5).toFixed(2)}svh)`; });
  });
  }
  alive(el.closest('.shot')!, (_t, dt) => { clock += dt; for (const r of rows) if (r.k > 0.01) r.line.setAttribute('d', plot(r.kind, clock * 1.1, { n: (r.kind === 'vibration' ? 260 : 110) * (small ? 0.6 : 1), span: r.span, grow: 0.9 * r.k })); });
}

export function spectrum(el: HTMLElement) {
  const sum = el.querySelector<SVGPathElement>('[data-sum]')!, strands = all<SVGPathElement>(el, '[data-strand]'), pane = el.querySelector<HTMLElement>('.pane')!, odd = el.querySelector<HTMLElement>('.odd-name')!, rest = [sum, ...strands].map((l) => l.getAttribute('d')!), small = onPhone();
  let p = 0, t = 0;
  atEnd(() => { [sum, ...strands].forEach((l, i) => { l.setAttribute('d', rest[i]!); l.style.cssText = ''; }); pane.style.cssText = ''; odd.style.cssText = ''; });
  const draw = () => {
    const come = soft(part(p, 0.02, 0.24)), open = soft(part(p, 0.32, 0.72)), n = small ? 130 : 260;
    sum.setAttribute('d', joined(t, 1, n));
    sum.style.clipPath = `inset(-20% ${(100 - come * 100).toFixed(1)}% -20% 0)`;
    // They leave the pane as one line and part while they run to the right.
    strands.forEach((s, i) => { s.setAttribute('d', strand(i, t, open, small ? 110 : 200)); s.style.clipPath = `inset(-30% ${(100 - 100 * soft(part(p, 0.24, 0.5))).toFixed(1)}% -30% 0)`; s.style.opacity = i === 4 ? '1' : mix(1, 0.5, soft(part(p, 0.74, 0.9))).toFixed(2); });
  };
  scrub(el, (v) => {
    p = v;
    const k = settle(part(p, 0.12, 0.3)), found = soft(part(p, 0.76, 0.88));
    pane.style.opacity = k.toFixed(3);
    pane.style.transform = `skewY(-6deg) scaleY(${mix(0.2, 1, k).toFixed(3)})`;
    show(odd, found, 10);
    draw();
  });
  alive(el, (_t, dt) => { t += dt; draw(); });
}

/* ---------- Eidos ---------- */

export function detect(el: HTMLElement) {
  const scene = el.querySelector<HTMLElement>('.scene')!, goods = el.querySelector<HTMLElement>('.goods')!, boxes = all(el, '.boxes li'), finder = el.querySelector<HTMLElement>('.finder')!, count = el.querySelector<HTMLElement>('[data-count]')!, counter = count.parentElement!, words = captions(el), rest = boxes.map((b) => b.style.cssText), n = boxes.length, small = onPhone(), pad = small ? 4 : 10;
  let p = 0, found = -1, by = '';
  /** On a device without 3D graphics a still picture stands there. The page has the places in it, in hundredths of the picture. */
  const spots = boxes.map((b) => [b.style.left, b.style.top, b.style.width, b.style.height].map((v) => parseFloat(v) / 100) as [number, number, number, number]), picture = goods.querySelector('img');
  /** Who says where the things are: the stage or the picture. */
  const follow = (who: 'stage' | 'picture') => {
    if (by === who) return;
    by = who; found = -1;
    boxes.forEach((b) => { b.style.cssText = 'left: 0; top: 0'; b.toggleAttribute('data-on', false); });
    finder.style.opacity = '0';
  };
  const tell = (now: number) => { if (now === found) return; found = now; count.textContent = String(now); direct('goods', { step: now }); };
  // On a phone they stand on three shelves, each thing as large as the screen allows.
  if (small) direct('goods', { upright: 1 });
  atEnd(() => { if (small) direct('goods', { upright: undefined }); boxes.forEach((b, i) => { b.style.cssText = rest[i]!; b.dataset.on = ''; }); finder.style.cssText = ''; counter.style.opacity = ''; count.textContent = String(n); });
  sweep('goods', 2.8, 0.5);
  /** From the first thing to the last, with a stop at each. The first and the last part belong to the words. */
  const place = () => {
    const page = document.documentElement.classList;
    if (!page.contains('stage-on')) {
      if (page.contains('stage-wait')) return;
      follow('picture');
      if (!picture?.naturalWidth) return;
      // The picture keeps its shape and stands on the floor in the middle of its place.
      const now = p > 0.19 ? Math.floor(part(p, 0.2, 0.84) * n + 0.4) : 0, box = goods.getBoundingClientRect(), base = scene.getBoundingClientRect(), k = Math.min(box.width / picture.naturalWidth, box.height / picture.naturalHeight), w = picture.naturalWidth * k, h = picture.naturalHeight * k;
      boxes.forEach((b, j) => {
        const [x, y, wide, high] = spots[j]!;
        b.toggleAttribute('data-on', j < now);
        b.style.transform = `translate(${(box.left - base.left + (box.width - w) / 2 + x * w).toFixed(1)}px, ${(box.bottom - base.top - h + y * h).toFixed(1)}px)`;
        b.style.width = `${(wide * w).toFixed(1)}px`;
        b.style.height = `${(high * h).toFixed(1)}px`;
      });
      return tell(Math.min(n, now));
    }
    follow('stage');
    const home = scene.getBoundingClientRect(), room = goods.getBoundingClientRect(), k = part(p, 0.2, 0.84) * n, i = Math.min(n - 1, Math.floor(k)), f = k >= n ? 1 : k - i;
    // The stage says where the things are on the screen. That is only true while they are on it. Afterwards the boxes stay where they were and leave with the scene.
    if (!seen[i] || room.bottom <= 0 || room.top >= innerHeight) return;
    const wide = small ? { x: home.left + home.width * 0.12, y: home.top + home.height * 0.06, w: home.width * 0.76, h: home.height * 0.88 } : { x: home.left + home.width * 0.05, y: home.top + home.height * 0.42, w: home.width * 0.72, h: home.height * 0.5 }, roomy = (b: typeof wide) => ({ x: b.x - b.w * 0.22 - pad * 2, y: b.y - b.h * 0.2 - pad * 2, w: b.w * 1.44 + pad * 4, h: b.h * 1.4 + pad * 4 });
    const from = i ? roomy(seen[i - 1]!) : wide, to = roomy(seen[i]!), go = soft(part(f, 0, 0.6)), m = (a: number, b: number) => mix(a, b, go);
    // At the end the frame opens to the whole scene and lets go.
    const out = soft(part(p, 0.84, 0.92)), set = (s: HTMLElement, x: number, y: number, w: number, h: number) => { s.style.transform = `translate(${(x - home.left).toFixed(1)}px, ${(y - home.top).toFixed(1)}px)`; s.style.width = `${w.toFixed(1)}px`; s.style.height = `${h.toFixed(1)}px`; };
    const x = m(from.x, to.x), y = m(from.y, to.y), w = m(from.w, to.w), h = m(from.h, to.h);
    set(finder, mix(x, wide.x, out), mix(y, wide.y, out), mix(w, wide.w, out), mix(h, wide.h, out));
    finder.style.opacity = (soft(part(p, 0.16, 0.22)) * (1 - out)).toFixed(3);
    boxes.forEach((b, j) => {
      const on = j < i || (j === i && f > 0.6) || k >= n, s = seen[j]!;
      b.toggleAttribute('data-on', on);
      if (!on) return;
      // It closes from the frame down to the thing, a little too far, and rests.
      const c = j < i ? 1 : settle(part(f, 0.6, 1)), g = (1 - c) * 0.24 * s.w + pad, q = (1 - c) * 0.24 * s.h + pad;
      set(b, s.x - g, s.y - q, s.w + g * 2, s.h + q * 2);
      b.style.opacity = Math.min(1, c * 1.6).toFixed(2);
    });
    const now = Math.min(n, i + (f > 0.6 ? 1 : 0)) * (p > 0.19 ? 1 : 0);
    tell(now);
  };
  // Until somebody says where the things are, there is nothing to put a box around.
  follow('stage');
  counter.style.opacity = '0';
  scrub(el, (v) => {
    p = v;
    words(p < 0.17 ? 0 : p < 0.84 ? 1 : 2);
    counter.style.opacity = soft(part(p, 0.17, 0.22)).toFixed(3);
    direct('goods', { yaw: mix(-13, 11, soft(p)) });
    place();
  });
  // The camera around them never stands quite still, so the boxes follow each frame.
  alive(el, place);
}

export function edges(el: HTMLElement) {
  const strokes = all<SVGGElement>(el, '[data-stroke]').map((g) => ({ g, d: Object.fromEntries(Object.entries(g.dataset).map(([k, v]) => [k, Number(v)])) as Record<'x' | 'y' | 'a' | 'dx' | 'dy' | 'da' | 'wait', number>, rest: g.getAttribute('transform')! })), lock = el.querySelector<SVGRectElement>('.lock')!, name = el.querySelector<HTMLElement>('.name')!;
  let p = 0, t = 0;
  atEnd(() => { strokes.forEach((s) => { s.g.setAttribute('transform', s.rest); s.g.style.opacity = ''; }); lock.style.cssText = ''; name.style.cssText = ''; });
  const draw = () => {
    for (const { g, d } of strokes) {
      const k = soft(part(p, 0.08 + d.wait * 0.3, 0.42 + d.wait * 0.3)), loose = 1 - k, x = mix(d.dx + Math.sin(t * 0.5 + d.da) * 12, d.x, k), y = mix(d.dy + Math.cos(t * 0.4 + d.da) * 12, d.y, k);
      g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(d.a + loose * (d.da + Math.sin(t * 0.3 + d.x) * 20)).toFixed(1)})`);
      g.style.opacity = (mix(0.3, 1, k) * Math.min(1, 0.25 + p * 8)).toFixed(2);
    }
  };
  scrub(el, (v) => {
    p = v;
    draw();
    const k = settle(part(p, 0.76, 0.92));
    lock.style.opacity = Math.min(1, k * 1.5).toFixed(2);
    lock.style.transformOrigin = '300px 273px';
    lock.style.transform = k >= 1 ? '' : `scale(${mix(1.3, 1, k).toFixed(3)})`;
    show(name, soft(part(p, 0.86, 0.95)), 8);
  });
  alive(el, (_t, dt) => { t += dt; if (p < 0.75) draw(); });
}

/* ---------- Guardian ---------- */

/** Companies rise, the owner tries to visit them all, bridges take over, work goes out, agents light up, and the status comes home. Each step is finished when its words stand in the middle. */
export function bridge(el: HTMLElement) {
  const stage = el.querySelector<HTMLElement>('.stage')!, arcs = all<SVGPathElement>(el, '[data-arc]'), companies = all<SVGGElement>(el, '[data-company]'), marks = all<SVGCircleElement>(el, '[data-mark]'), cards = all(el, '[data-card]'), agents = companies.map((c) => all<SVGGElement>(c, '[data-agent]')), backs = all<SVGCircleElement>(el, '[data-back]'), rows = all(el, '[data-row]');
  const you = el.querySelector<SVGGElement>('[data-you]')!, mine = el.querySelector<SVGGElement>('[data-mine]')!, name = el.querySelector<SVGGElement>('[data-name]')!, sheet = el.querySelector<HTMLElement>('.sheet')!, home = { x: 450, y: 112 };
  const ends = arcs.map((a) => { const p = a.getPointAtLength(a.getTotalLength()); return { x: p.x, y: p.y }; }), stops = marks.map((m) => ({ x: Number(m.getAttribute('cx')), y: Number(m.getAttribute('cy')) }));
  const fade = (n: SVGElement | HTMLElement, k: number) => { n.style.opacity = k >= 1 ? '' : k.toFixed(3); };
  /** The order in which the companies are visited, from left to right and back up. */
  const turn = [0, 2, 4, 1, 3];
  atEnd(() => { [...companies, ...marks, ...cards, ...agents.flat(), ...backs, ...rows, mine, name, sheet].forEach((n) => { n.style.opacity = ''; n.style.transform = ''; }); arcs.forEach((a) => trace(a, 1)); you.setAttribute('transform', `translate(${home.x} ${home.y})`); });
  steps(el, (f) => {
    const unit = stage.clientWidth / 900, gone = part(f, 0.5, 0.97), back = soft(part(f, 1.04, 1.3)), far = gone * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(far)), a = stops[i]!, b = stops[i + 1]!, x = mix(mix(a.x, b.x, far - i), home.x, back), y = mix(mix(a.y, b.y, far - i), home.y, back);
    companies.forEach((c, n) => { const k = soft(part(f, 0.08 + turn[n]! * 0.07, 0.28 + turn[n]! * 0.07)); fade(c, k); c.style.transform = k >= 1 ? '' : `translateY(${((1 - k) * 46).toFixed(1)}px)`; });
    you.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    fade(name, gone <= 0 ? 1 : soft(part(f, 1.24, 1.34)));
    marks.forEach((m, n) => { m.style.opacity = gone > 0 && far >= n ? (0.75 * (1 - back)).toFixed(2) : '0'; });
    arcs.forEach((l, n) => trace(l, soft(part(f, 1.32 + turn[n]! * 0.06, 1.68 + turn[n]! * 0.06))));
    cards.forEach((c, n) => {
      const k = soft(part(f, 2.08 + turn[n]! * 0.1, 2.52 + turn[n]! * 0.1)), p = k >= 1 ? ends[n]! : along(arcs[n]!, k), e = ends[n]!;
      fade(c, part(k, 0, 0.12));
      c.style.transform = k >= 1 ? '' : `translate(${((p.x - e.x) * unit).toFixed(1)}px, ${((p.y - e.y) * unit).toFixed(1)}px) scale(${mix(0.55, 1, k).toFixed(3)})`;
    });
    fade(mine, soft(part(f, 3.06, 3.2)));
    agents.forEach((list, n) => list.forEach((g, m) => { const k = settle(part(f, 3.2 + turn[n]! * 0.12 + m * 0.03, 3.34 + turn[n]! * 0.12 + m * 0.03)); fade(g, k); g.style.transform = k >= 1 ? '' : `translateY(${((1 - k) * 14).toFixed(1)}px)`; }));
    backs.forEach((c, n) => { const k = part(f, 4.08 + n * 0.09, 4.42 + n * 0.09), p = along(arcs[n]!, 1 - soft(k)); c.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`); c.style.opacity = k > 0 && k < 1 ? Math.min(1, k * 8, (1 - k) * 8).toFixed(2) : '0'; });
    const open = settle(part(f, 4.26, 4.5));
    fade(sheet, part(open, 0, 0.4));
    sheet.style.transform = open >= 1 ? '' : `scale(${mix(0.3, 1, open).toFixed(3)})`;
    rows.forEach((r, n) => show(r, soft(part(f, 4.42 + n * 0.09, 4.52 + n * 0.09)), 8));
  });
}

/** Phones: the way runs down from you, the companies rise on it one after the other, work goes out to each, and its status comes back. */
export function ways(el: HTMLElement) {
  const ways = el.querySelector<HTMLElement>('.ways')!, trunk = ways.querySelector<HTMLElement>('.trunk')!, pulse = ways.querySelector<HTMLElement>('.pulse')!, firms = all(ways, '[data-firm]').map((li) => ({ li, house: li.querySelector<SVGElement>('.house')!, name: li.querySelector<HTMLElement>('b')!, sent: li.querySelector<HTMLElement>('[data-sent]')!, back: li.querySelector<HTMLElement>('[data-back]')! })), n = firms.length;
  let p = 0, high = trunk.offsetHeight, clock = 0;
  atEnd(() => { [trunk, pulse, ...firms.flatMap((f) => [f.house, f.name, f.sent, f.back])].forEach((q) => { q.style.cssText = ''; }); firms.forEach((f) => f.li.style.removeProperty('--way')); });
  scrub(el, (v) => {
    p = v; high = trunk.offsetHeight;
    trunk.style.transform = `scaleY(${soft(part(p, 0, 0.8)).toFixed(3)})`;
    firms.forEach((f, i) => {
      const at = (i / n) * 0.72, slide = (q: HTMLElement, k: number) => { q.style.opacity = k >= 1 ? '' : k.toFixed(3); q.style.transform = k >= 1 ? '' : `translateX(${((1 - k) * -14).toFixed(1)}px)`; };
      f.li.style.setProperty('--way', soft(part(p, at + 0.04, at + 0.12)).toFixed(3));
      show(f.house, soft(part(p, at + 0.04, at + 0.16)), 18);
      show(f.name, soft(part(p, at + 0.06, at + 0.16)), 10);
      slide(f.sent, soft(part(p, at + 0.12, at + 0.22)));
      slide(f.back, soft(part(p, at + 0.2, at + 0.28)));
    });
  });
  // Work goes down the way, and what has become of it comes back up.
  alive(el, (_t, dt) => { clock += dt; const k = (clock * 0.22) % 1, at = k < 0.5 ? k * 2 : 2 - k * 2; pulse.style.transform = `translateY(${(soft(at) * high - 5).toFixed(1)}px)`; pulse.style.opacity = p > 0.85 ? Math.min(1, at * 6).toFixed(2) : '0'; });
}

/* ---------- Auraflow ---------- */

export function flow(el: HTMLElement) {
  const stream = all<SVGSVGElement>(el, '.stream').find((s) => s.getClientRects().length)!, lines = all<SVGPathElement>(stream, 'path'), bits = all<SVGRectElement>(stream, '.bit'), twinTag = el.querySelector<HTMLElement>('.tag--twin')!, words = captions(el);
  let p = 0;
  atEnd(() => { lines.forEach((l) => { trace(l, 1); l.style.opacity = ''; }); bits.forEach((b) => b.setAttribute('opacity', '0')); twinTag.style.cssText = ''; });
  sweep('motor', 2.4, 0.6);
  scrub(el, (v) => {
    p = v;
    const built = soft(part(p, 0.2, 0.6));
    words(p < 0.2 ? 0 : p < 0.7 ? 1 : 2);
    lines.forEach((l, i) => { trace(l, soft(part(p, 0.12 + i * 0.025, 0.24 + i * 0.025))); l.style.opacity = p < 0.12 ? '0' : mix(0.85, 0.35, soft(part(p, 0.62, 0.72))).toFixed(2); });
    direct('twin', { scan: built, yaw: mix(-44, -24, soft(p)) });
    direct('motor', { yaw: mix(-44, -24, soft(p)) });
    twinTag.style.opacity = soft(part(p, 0.24, 0.36)).toFixed(2);
  });
  // Readings never travel in step.
  alive(el, (t) => {
    const strong = part(p, 0.18, 0.24) * (1 - 0.55 * part(p, 0.62, 0.72));
    bits.forEach((b, i) => { const line = lines[i % 3]!, k = (t * (0.3 + (i % 3) * 0.05) + i / bits.length + Math.sin(i * 2.4) * 0.05) % 1; if (strong < 0.01) { b.setAttribute('opacity', '0'); return; } const at = along(line, k); b.setAttribute('transform', `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})`); b.setAttribute('opacity', (strong * Math.min(1, k * 8, (1 - k) * 8)).toFixed(2)); });
  });
}

/* ---------- Ayam ---------- */

/** The table turns under him: a quarter for each of the four lines. */
export function turntable(el: HTMLElement) {
  const wheel = el.querySelector<SVGGElement>('[data-wheel]')!;
  atEnd(() => { wheel.style.transform = ''; });
  const far = onPhone() ? 180 : 360;
  scrub(el, (p) => { wheel.style.transform = `rotate(${(p * far).toFixed(2)}deg)`; });
}

/* ---------- Zyren ---------- */

/** The page and the clip read the same numbers (walkWay in src/data/moments.ts), so the light is always where she is. */
export function walk(el: HTMLElement) {
  const world = el.querySelector<HTMLElement>('[data-world]')!, points = all(el, '.points li'), way = el.querySelector<SVGPathElement>('[data-way]')!, branches = all<SVGPathElement>(el, '[data-branch]'), options = all(el, '.options li'), lines = all(el, '.now li'), dots = all(el, '[data-dot]'), at = walkWay.points.map((x) => x / 100), small = onPhone(), [, two] = walkWay.legs, { open, choose, gone } = walkWay.options;
  atEnd(() => { world.style.transform = ''; points.forEach((li) => { li.dataset.lit = ''; }); [way, ...branches].forEach((l) => { trace(l, 1); l.style.opacity = ''; }); options.forEach((o) => { ['opacity', 'transform', 'background', 'color', 'boxShadow'].forEach((k) => { o.style[k as 'opacity'] = ''; }); }); });
  walked(el.querySelector<HTMLElement>('.room')!, (p) => {
    const t = p * walkWay.ends, x = wayAt(p), arrived = soft(part(t, ...walkWay.yours));
    // The light runs a little ahead of her, and at the end on to the point that is yours.
    trace(way, mix(Math.max(0, (Math.min(at[4]!, x + 0.02) - at[0]!) / (at[5]! - at[0]!)), 1, arrived));
    // On a phone she moves over to the left before the options open, so that they have their place beside her.
    if (small) world.style.transform = `translateX(${(-Math.min(world.offsetWidth - innerWidth + 24, Math.max(0, x * world.offsetWidth - innerWidth * (t < gone ? mix(0.55, 0.23, soft(part(t, open - 1.2, open))) : mix(0.23, 0.5, soft(part(t, two.at, two.at + 1.4))))))).toFixed(1)}px)`;
    points.forEach((li, n) => li.toggleAttribute('data-lit', n === 5 ? arrived > 0.6 : x > at[n]! - 0.02));
    if (small) { const now = arrived > 0.6 ? 5 : Math.max(0, at.slice(0, 5).filter((a) => x > a - 0.02).length - 1); lines.forEach((l, n) => l.toggleAttribute('data-on', n === now)); dots.forEach((d, n) => d.toggleAttribute('data-on', n <= now)); }
    // Three options open beside her. Two of them fade, the chosen one goes up and stays there, and the way is free again.
    const leave = soft(part(t, choose + 0.35, gone));
    options.forEach((o, n) => {
      const mine = o.hasAttribute('data-chosen'), there = soft(part(t, open + 0.25 + n * 0.14, open + 0.7 + n * 0.14)), picked = soft(part(t, choose - 0.15, choose + 0.2));
      trace(branches[n]!, soft(part(t, open + n * 0.1, open + 0.5 + n * 0.1)));
      branches[n]!.style.opacity = (1 - leave).toFixed(3);
      o.style.opacity = (there * (mine ? 1 : 1 - Math.max(picked * 0.45, leave))).toFixed(3);
      o.style.transform = mine ? `translateY(${(-leave * innerHeight * (small ? 0 : 0.34)).toFixed(1)}px)` : '';
      if (mine && small) o.style.opacity = (there * (1 - leave)).toFixed(3);
      o.style.background = mine && picked < 0.5 ? 'rgb(0 0 0 / 0.75)' : '';
      o.style.color = mine && picked < 0.5 ? 'var(--white)' : '';
    });
  });
}

/* ---------- all six ---------- */

/** A light passes along the row. Each panel comes forward as the light reaches it and steps back into its place. None of them is ever hidden. */
export function arrivals(el: HTMLElement) {
  const box = el.querySelector<HTMLElement>('.plates')!, cone = el.querySelector<HTMLElement>('.cone')!, words = captions(el), small = onPhone();
  const plates = all(box, 'li').map((li) => ({ li, beam: li.querySelector<HTMLElement>('.sweep')! })), n = plates.length;
  atEnd(() => { plates.forEach((q) => { q.li.style.cssText = ''; q.li.dataset.lit = ''; delete q.li.dataset.front; q.beam.style.removeProperty('--sweep'); }); cone.style.cssText = ''; });
  scrub(el, (p) => {
    const k = part(p, 0.04, 0.94) * (n + 0.4);
    plates.forEach(({ li, beam }, i) => {
      const t = k - i, near = soft(part(t, -0.35, 0.4)) * (1 - soft(part(t, 0.65, 1.35))), side = small ? 0 : (i - (n - 1) / 2) / ((n - 1) / 2);
      li.style.transform = `translateY(${(-near * innerHeight * (small ? 0.012 : 0.05)).toFixed(1)}px) rotateY(${(side * -9 * (1 - near)).toFixed(2)}deg) scale(${mix(1, small ? 1.02 : 1.12, near).toFixed(3)})`;
      li.style.zIndex = near > 0.5 ? '2' : '1';
      li.toggleAttribute('data-lit', t > 0.12);
      li.toggleAttribute('data-front', near > 0.6);
      beam.style.setProperty('--sweep', part(t, 0.05, 0.75).toFixed(3));
    });
    // The light stands over the panel that is in front.
    const at = Math.min(n - 1, Math.max(0, k - 0.5)), a = plates[Math.floor(at)]!.li, b = plates[Math.ceil(at)]!.li, middle = (li: HTMLElement) => li.offsetLeft + li.offsetWidth / 2;
    cone.style.transform = `translateX(${(mix(middle(a), middle(b), at % 1) - box.clientWidth / 2).toFixed(1)}px)`;
    cone.style.opacity = (soft(part(k, 0, 0.5)) * (1 - soft(part(k, n - 0.5, n)))).toFixed(3);
    words(k >= n - 0.1 ? 1 : 0);
  });
}
