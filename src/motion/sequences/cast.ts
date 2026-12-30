/** Products, Ayam, Zyren and Agents. */
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { direct } from '../../stage/score';
import { alive, all, atEnd, mix, onPhone, part, scrub, settle, show, soft, trace } from './kit';

/** One line is said after the other, and each runs across to the other one. */
export function talk(el: HTMLElement) {
  const lines = all(el, 'li').map((li) => ({ li, right: li.dataset.who === 'zyren', words: li.querySelector('p')!, line: li.querySelector<SVGPathElement>('path')!, spark: li.querySelector<HTMLElement>('i')!, svg: li.querySelector('svg')! }));
  atEnd(() => lines.forEach((q) => { q.words.style.cssText = q.spark.style.cssText = ''; trace(q.line, 1); }));
  const say = (q: (typeof lines)[number], p: number) => {
    const come = settle(part(p, 0, 0.6)), run = soft(part(p, 0.35, 1));
    q.words.style.opacity = come.toFixed(3);
    q.words.style.transform = come >= 1 ? '' : `translateX(${((1 - come) * (q.right ? 26 : -26)).toFixed(1)}px)`;
    trace(q.line, run);
    q.spark.style.transform = `translateX(${((q.right ? 1 - run : run) * q.svg.clientWidth - 5).toFixed(1)}px)`;
    q.spark.style.opacity = run > 0.01 && run < 0.99 ? '1' : '0';
  };
  lines.forEach((q, i) => scrub(q.li, (p) => say(q, p), { span: [0.04 + (i / lines.length) * 0.92, 0.08 + ((i + 1) / lines.length) * 0.92] }));
}

export function orbits(el: HTMLElement) {
  const systems = all(el, '.system').map((s, n) => ({ s, way: n ? 1 : -1, words: all(s, 'li').map((w) => ({ w, x: 0, y: 0, a: 0, half: 0, high: 0 })), rings: all(s, '.ring'), core: s.querySelector<HTMLElement>('.core')!, name: [0, 0] })), sky = el.querySelector<HTMLElement>('.sky')!;
  atEnd(() => systems.forEach((q) => { q.s.style.transform = ''; [...q.words.map((o) => o.w), ...q.rings, q.core].forEach((e) => { e.style.transform = ''; e.style.opacity = ''; }); }));
  if (onPhone()) {
    // The two circles stand one below the other. The lower one rises until they share what is in the middle.
    scrub(el, (v) => systems.forEach((q) => { const near = soft(part(v, 0, 0.9)); q.s.style.transform = near >= 1 || q.way < 0 ? '' : `translateY(${((1 - near) * 5).toFixed(2)}rem)`; q.words.forEach((o, i) => { o.w.style.opacity = soft(part(v, 0.35 + i * 0.12, 0.65 + i * 0.12)).toFixed(3); }); }));
    return;
  }
  let p = 0, unit = 80, turn = 0;
  const flat = 0.55, measure = () => { unit = Math.min(innerWidth * 0.084, innerHeight * 0.105); systems.forEach((q) => { q.name = [q.core.offsetWidth / 2, q.core.offsetHeight / 2]; q.words.forEach((o) => { o.half = o.w.offsetWidth / 2; o.high = o.w.offsetHeight / 2; }); }); };
  const draw = () => {
    const near = soft(part(p, 0.18, 0.82)), away = mix(sky.clientWidth / unit / 3.4, 1.15, near) * unit;
    for (const q of systems) {
      q.s.style.transform = `translateX(${(q.way * away).toFixed(1)}px)`;
      q.core.style.opacity = String(soft(part(p, 0, 0.12)));
      q.rings.forEach((r, i) => { const k = settle(part(p, 0.02 + i * 0.05, 0.3 + i * 0.05)); r.style.opacity = String(k); r.style.transform = `scale(${mix(0.4, 1, k).toFixed(3)})`; });
      q.words.forEach((o, i) => {
        const r = unit * (1.45 + i * 0.88), a = turn * q.way * (1.15 - i * 0.26) + i * 2.3 + (q.way > 0 ? 0.6 : 3.4) + p * 3.2 * q.way, x = Math.cos(a) * r, y = Math.sin(a) * r * flat, t = q.way * 0.279;
        o.a = a; o.x = x * Math.cos(t) - y * Math.sin(t); o.y = x * Math.sin(t) + y * Math.cos(t);
      });
    }
    // A word goes behind a name or behind another word: it is gone while it passes, so that nothing lies on anything.
    const before: { x: number; y: number; half: number; high: number }[] = systems.map((q) => ({ x: q.way * away, y: 0, half: q.name[0]!, high: q.name[1]! }));
    for (let i = 0; i < 3; i++) for (const q of systems) {
      const o = q.words[i];
      if (!o) continue;
      const x = o.x + q.way * away, free = Math.min(...before.map((b) => Math.max((Math.abs(b.x - x) - b.half - o.half) / 16, (Math.abs(b.y - o.y) - b.high - o.high) / 8)));
      before.push({ x, y: o.y, half: o.half, high: o.high });
      o.w.style.transform = `translate(${o.x.toFixed(1)}px, ${o.y.toFixed(1)}px) scale(${(0.94 + 0.1 * Math.sin(o.a)).toFixed(3)})`;
      o.w.style.opacity = String(settle(part(p, 0.1 + i * 0.05, 0.36 + i * 0.05)) * (0.72 + 0.28 * Math.sin(o.a)) * soft(part(free, 0.1, 1.1)));
    }
  };
  measure();
  ScrollTrigger.addEventListener('refreshInit', measure);
  atEnd(() => ScrollTrigger.removeEventListener('refreshInit', measure));
  scrub(el, (v) => { p = v; draw(); });
  alive(el, (_t, dt) => { turn += dt * 0.22; draw(); });
}

/** The machine opens while its section holds, and its parts stand free. */
export function open(el: HTMLElement) {
  const mark = all(el, '.mark').find((m) => m.getClientRects().length)!, from = (JSON.parse(mark.dataset.ask!) as { yaw: number }).yaw;
  scrub(el, (p) => direct('motor', { apart: soft(part(p, 0.1, 0.84)), yaw: mix(from, -20, soft(p)) }, el));
}

export function measure(el: HTMLElement) {
  const groups = all<SVGGElement>(el, '[data-dimension]'), labels = all(el, '.label'), svg = el.querySelector('svg')!;
  // The same machine stands open in the section above. Here it is closed and seen from the side, and no part of it is picked out.
  // On a phone it is a second one, because both can be on the screen together.
  direct('motor', { focus: 0 }, el);
  atEnd(() => groups.forEach((g) => all<SVGElement>(g, '.tip').forEach((t) => { t.style.opacity = ''; })));
  scrub(svg, (p) => groups.forEach((g, i) => {
    const a = 0.08 + i * 0.26, lead = settle(part(p, a, a + 0.2)), line = settle(part(p, a + 0.1, a + 0.36)), end = part(p, a + 0.2, a + 0.28);
    all<SVGPathElement>(g, '.lead-line').forEach((l) => trace(l, lead));
    all<SVGPathElement>(g, '.half').forEach((l) => trace(l, line));
    all<SVGElement>(g, '.tip').forEach((t) => { t.style.opacity = String(end); });
    show(labels[i]!, soft(part(p, a + 0.16, a + 0.3)), 0);
  }));
}

export function tree(el: HTMLElement) {
  const nodes = all(el, '[data-node]'), lines = all(el, '[data-line]'), box = el.querySelector<HTMLElement>('.tree')!, second = el.querySelectorAll<HTMLElement>('.tree > ul > li');
  // The second branch reaches back to the first one, however tall the list between them is.
  const reach = () => { if (second[0] && second[1]) box.style.setProperty('--up', `${second[1].offsetTop - second[0].offsetTop - 28}px`); };
  reach();
  ScrollTrigger.addEventListener('refresh', reach);
  atEnd(() => { ScrollTrigger.removeEventListener('refresh', reach); [...nodes, ...lines].forEach((n) => { n.style.clipPath = ''; n.style.opacity = ''; n.style.transform = ''; }); });
  const grow = (p: number) => {
    nodes.forEach((n, i) => { const k = settle(part(p, 0.04 + i * 0.08, 0.2 + i * 0.08)); n.style.opacity = String(Math.min(1, k * 1.4)); n.style.transform = k >= 1 ? '' : `translateX(${((1 - k) * -16).toFixed(1)}px)`; });
    // First down, then across.
    lines.forEach((l, i) => { const k = soft(part(p, 0.07 + i * 0.085, 0.17 + i * 0.085)), down = Math.min(1, k * 2), across = Math.max(0, k * 2 - 1); l.style.clipPath = k >= 1 ? '' : `inset(-2px ${(100 - Math.max(8, across * 100)).toFixed(0)}% ${(100 - down * 100).toFixed(0)}% -2px)`; });
  };
  scrub(box, grow);
}

/** The wheel follows the scroll only a little. At each third it jumps to the next role and springs into place. */
export function dial(el: HTMLElement) {
  const wheel = el.querySelector<SVGGElement>('.wheel')!, bolt = el.querySelector<SVGPathElement>('.bolt')!, rows = all(el, 'li'), names = all(el, '.centre span'), parts = all<SVGElement>(el, '.segment');
  const mark = (list: Element[], name: string, i: number) => list.forEach((n, k) => n.toggleAttribute(name, k === i));
  atEnd(() => { wheel.style.transform = 'rotate(-240deg)'; bolt.style.transform = ''; mark(rows, 'data-active', 2); mark(names, 'data-active', 2); mark(parts, 'data-on', 2); });
  scrub(el, (p) => {
    // Three turns, each a little too far before it rests. The bolt is up while the wheel turns, and falls in when it stands.
    const turns = [0.1, 0.42, 0.7].map((a) => part(p, a, a + 0.17)), swing = (k: number) => soft(k) + Math.sin(Math.PI * k) * 0.09 * k, i = turns.filter((k) => k >= 0.5).length - 1, moving = turns.find((k) => k > 0 && k < 1);
    wheel.style.transform = `rotate(${(60 - 60 * swing(turns[0]!) - 120 * (swing(turns[1]!) + swing(turns[2]!))).toFixed(2)}deg)`;
    bolt.style.transform = moving === undefined ? '' : `translateY(${(-16 * Math.min(1, moving * 6, (1 - moving) * 6)).toFixed(1)}px)`;
    mark(rows, 'data-active', i); mark(names, 'data-active', i); mark(parts, 'data-on', moving === undefined ? i : -1);
  });
}

export function gates(el: HTMLElement) {
  const way = el.querySelector<HTMLElement>('.way')!, items = all(el, 'li'), parcel = el.querySelector<HTMLElement>('.parcel')!, small = onPhone(), axis = small ? 'scaleX' : 'scaleY';
  atEnd(() => { way.style.removeProperty('--run'); parcel.style.opacity = ''; items.forEach((g) => { g.dataset.open = ''; all(g, 'b').forEach((b) => { b.style.transform = ''; }); }); });
  scrub(el, (p) => {
    // It stops before each gate, waits until it opens, and goes on. Your gate takes longest.
    const k = part(p, 0.06, 0.94) * 4, i = Math.min(3, Math.floor(k)), f = k >= 4 ? 1 : k - i, hold = i === 3 ? 0.72 : 0.45, at = [0.125, 0.375, 0.625, 0.875][i]!, before = i ? at - 0.25 + 0.06 : 0, run = f < 0.3 ? mix(before, at - 0.06, soft(f / 0.3)) : f < hold + 0.12 ? at - 0.06 : mix(at - 0.06, i === 3 ? 1 : at + 0.06, soft(part(f, hold + 0.12, 1)));
    way.style.setProperty('--run', run.toFixed(4));
    parcel.style.opacity = String(Math.min(1, p * 25));
    parcel.style.transform = small ? `translateY(${run * way.clientHeight}px)` : `translateX(${run * way.clientWidth}px)`;
    items.forEach((g, n) => {
      const open = n < i ? 1 : n > i ? 0 : settle(part(f, hold - 0.1, hold + 0.22));
      g.toggleAttribute('data-open', open > 0.5);
      all(g, 'b').forEach((b) => { b.style.transform = `${axis}(${mix(1, 0.12, open).toFixed(3)})`; });
    });
  });
}
