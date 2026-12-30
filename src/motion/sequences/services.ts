/** The three services: a cabinet, a tangle, an app that is built, and a tap that arrives somewhere else. */
import gsap from 'gsap';
import { WIRES, wire } from '../../lib/wires';
import { alive, all, atEnd, mix, onPhone, part, scrub, settle, show, soft, steps } from './kit';

/** A small sign that is drawn, line by line. */
export function emblem(el: HTMLElement) {
  const lines = all<SVGPathElement>(el, '.trace'), n = lines.length;
  atEnd(() => lines.forEach((l) => { l.style.cssText = ''; }));
  scrub(el, (p) => { const pen = part(p, 0.04, 0.96) * (n + 1.5); lines.forEach((l, i) => { const k = soft(part(pen, i, i + 2.5)); l.style.strokeDasharray = '1 1.1'; l.style.strokeDashoffset = (1.02 * (1 - k)).toFixed(3); }); });
}

/* ---------- Electrical and Instrumentation ---------- */

export function cabinet(el: HTMLElement) {
  const owner = el.closest('.shot')!, box = el.querySelector<HTMLElement>('.box')!, door = el.querySelector<HTMLElement>('.door')!, drawing = el.querySelector<SVGElement>('.drawing')!, gauges = el.querySelector<SVGElement>('.gauges')!;
  const lines = all<SVGPathElement>(drawing, 'path'), numbers = all<SVGTextElement>(drawing, 'text'), rows = all<SVGGElement>(el, '[data-row]');
  const dials = all<SVGGElement>(gauges, '.dial').map((g, i) => ({ needle: g.querySelector<SVGPathElement>('.needle')!, ring: g.querySelector<SVGPathElement>('.ring')!, at: Number(g.dataset.at), off: [-64, 88, -96][i]! }));
  let at = 0;
  if (onPhone()) {
    // Three pictures, and each one moves while it comes in: the drawing is drawn, the panel comes to life, the needles agree.
    atEnd(() => { [...lines, ...numbers, ...rows].forEach((n) => { n.style.cssText = ''; }); dials.forEach((d) => { d.needle.setAttribute('transform', `rotate(${d.at})`); d.ring.style.cssText = ''; }); });
    const way = (trigger: Element) => ({ trigger });
    scrub(el, (p) => { const pen = mix(0.1, 1, p) * (lines.length + 3); lines.forEach((l, i) => { l.style.strokeDashoffset = (1.001 - soft(part(pen, i, i + 3))).toFixed(3); }); numbers.forEach((n, i) => { n.style.opacity = part(p, 0.4 + i * 0.05, 0.5 + i * 0.05).toFixed(2); }); }, way(drawing));
    scrub(el, (p) => rows.forEach((r, i) => r.style.setProperty('--on', soft(part(p, 0.3 + i * 0.17, 0.46 + i * 0.17)).toFixed(3))), way(el.querySelector('.inside')!));
    scrub(el, (p) => { at = 2.2 + p * 0.85; }, way(gauges));
  } else {
  atEnd(() => { [box, door, drawing, gauges, ...lines, ...numbers, ...rows].forEach((n) => { n.style.cssText = ''; }); dials.forEach((d) => { d.needle.setAttribute('transform', `rotate(${d.at})`); d.ring.style.cssText = ''; }); });
  steps(el, (f) => {
    at = f;
    const pen = mix(0.16, 1, part(f, 0.12, 0.94)) * (lines.length + 3), open = soft(part(f, 1.06, 1.48)) * (1 - soft(part(f, 2.06, 2.46)));
    lines.forEach((l, i) => { l.style.strokeDashoffset = (1.001 - soft(part(pen, i, i + 3))).toFixed(3); });
    numbers.forEach((n, i) => { n.style.opacity = (0.85 * part(f, 0.5 + i * 0.045, 0.58 + i * 0.045)).toFixed(2); });
    box.style.transform = `rotateY(${(mix(mix(26, 12, soft(part(f, 0, 1))), 20, open) - 16 * soft(part(f, 2.3, 3))).toFixed(2)}deg)`;
    door.style.transform = `rotateY(${(-110 * open).toFixed(2)}deg)`;
    // The door shows something else once it has been open.
    drawing.style.visibility = f > 1.7 ? 'hidden' : '';
    gauges.style.visibility = f > 1.7 ? '' : 'hidden';
    rows.forEach((r, i) => r.style.setProperty('--on', soft(part(f, 1.5 + i * 0.11, 1.62 + i * 0.11)).toFixed(3)));
  });
  }
  // The needles tremble until each one agrees with the known value.
  alive(onPhone() ? gauges : owner, (t) => {
    if (at < 1.6) return;
    dials.forEach((d, i) => {
      const k = part(at, 2.4 + i * 0.16, 2.66 + i * 0.16), left = (1 - settle(k)) * Math.cos(k * 9.4), shake = (1 - k) * (Math.sin(t * 9 + i * 2) + Math.sin(t * 23 + i)) * 2.2;
      d.needle.setAttribute('transform', `rotate(${(d.at + d.off * left + shake).toFixed(2)})`);
      d.ring.style.strokeDashoffset = (1.001 - soft(part(at, 2.56 + i * 0.16, 2.7 + i * 0.16))).toFixed(3);
    });
  });
}

export function tangle(el: HTMLElement) {
  const wires = all<SVGPathElement>(el, '[data-wire]'), sparks = all<SVGPathElement>(el, '[data-spark]'), tags = all(el, '[data-tag]'), before = el.querySelector<HTMLElement>('[data-before]')!, after = el.querySelector<HTMLElement>('[data-after]')!, n = onPhone() ? 40 : 56, last = new Array<number>(WIRES).fill(-1);
  atEnd(() => { wires.forEach((w, i) => { w.setAttribute('d', wire(i, 1)); w.style.cssText = ''; }); sparks.forEach((s) => { s.style.cssText = ''; }); tags.forEach((t) => delete t.dataset.loose); before.style.cssText = after.style.cssText = ''; });
  scrub(el, (p) => {
    wires.forEach((w, i) => {
      const k = soft(part(p, 0.12 + i * 0.07, 0.34 + i * 0.07)), run = part(p, 0.32 + i * 0.07, 0.42 + i * 0.07);
      if (k !== last[i]) { last[i] = k; w.setAttribute('d', wire(i, k, n)); if (k >= 1) sparks[i]!.setAttribute('d', wire(i, 1, 1)); }
      // A spark runs through each wire that has found its place.
      sparks[i]!.style.opacity = run > 0 && run < 1 ? '1' : '0';
      sparks[i]!.style.clipPath = `inset(-2% ${(100 - run * 110).toFixed(1)}% -2% ${(run * 110 - 12).toFixed(1)}%)`;
      tags.forEach((t) => { if (Number(t.dataset.tag) === i) t.toggleAttribute('data-loose', k < 0.98); });
    });
    const turn = soft(part(p, 0.46, 0.6));
    before.style.opacity = (1 - Math.min(1, turn * 2)).toFixed(2);
    after.style.opacity = Math.max(0, turn * 2 - 1).toFixed(2);
  });
}

/* ---------- Application as a Service ---------- */

/** Phones: the parts of one picture arrive one after the other while it comes in. */
export function pieces(el: HTMLElement) {
  const bits = all(el, '[data-bit]'), n = bits.length;
  atEnd(() => bits.forEach((b) => { b.style.opacity = b.style.transform = ''; }));
  scrub(el, (p) => bits.forEach((b, i) => show(b, soft(part(p, (i / n) * 0.7, (i / n) * 0.7 + 0.3)), 22)));
}

export function builder(el: HTMLElement) {
  const owner = el.closest('.shot')!, screen = el.querySelector<HTMLElement>('.screen')!, svg = el.querySelector<SVGElement>('.lines')!, lines = all<SVGPathElement>(svg, 'path'), blocks = all(screen, '.block'), base = el.querySelector<HTMLElement>('.base')!, phone = el.querySelector<HTMLElement>('.phone')!, small = onPhone();
  let at = 0;
  atEnd(() => { [screen, svg, base, phone, ...lines, ...blocks].forEach((n) => { n.style.cssText = n === screen || n === svg || n === base || n === phone ? '' : n.style.cssText.replace(/(transform|opacity|stroke-dashoffset|--d)[^;]*;?/g, ''); }); });
  const lie = (t: number) => {
    const up = soft(part(at, 3.02, 3.5));
    screen.style.transform = `translateY(${mix(small ? 4 : 2, 0, up).toFixed(2)}%) rotateX(${mix(mix(58, 50, soft(part(at, 0, 2.6))), 0, up).toFixed(2)}deg) rotateZ(${mix(-34 + at * 7 + Math.sin(t * 0.5) * 0.8, 0, up).toFixed(2)}deg) scale(${mix(0.88, 0.94, up).toFixed(3)})`;
  };
  steps(el, (f) => {
    at = f;
    const pen = mix(0.14, 1, part(f, 0.12, 0.92)) * (lines.length + 2);
    lines.forEach((l, i) => { l.style.strokeDashoffset = (1.001 - soft(part(pen, i, i + 2))).toFixed(3); });
    svg.style.opacity = (1 - 0.92 * soft(part(f, 1.5, 1.9))).toFixed(3);
    blocks.forEach((b, i) => {
      // Each part floats in from above and settles on its own outline.
      const k = settle(part(f, 1.08 + i * 0.085, 1.44 + i * 0.085));
      b.style.opacity = Math.min(1, k * 1.6).toFixed(3);
      b.style.transform = k >= 1 ? 'translateZ(1px)' : `translateZ(${((1 - k) * (small ? 160 : 330) + 1).toFixed(1)}px)`;
      b.style.setProperty('--d', soft(part(f, 2.06 + i * 0.08, 2.34 + i * 0.08)).toFixed(3));
    });
    const stand = soft(part(f, 3.3, 3.58)), out = settle(part(f, 3.42, 3.84));
    base.style.opacity = stand.toFixed(3);
    base.style.transform = `scaleX(${mix(0.4, 1, stand).toFixed(3)})`;
    phone.style.opacity = Math.min(1, out * 1.5).toFixed(3);
    phone.style.transform = `translate(${((1 - out) * -90).toFixed(1)}%, ${((1 - out) * 14).toFixed(1)}%) rotateY(${((1 - out) * 80).toFixed(1)}deg) scale(${mix(0.7, 1, out).toFixed(3)})`;
  });
  alive(owner, lie);
}

export function sync(el: HTMLElement) {
  const table = el.querySelector<HTMLElement>('.table')!, taps = all(el, '.handy li'), rows = all(el, '.desk li'), bar = el.querySelector<HTMLElement>('.bar b')!, spark = el.querySelector<HTMLElement>('.spark')!, when = [0.12, 0.32, 0.5, 0.66], long = 0.11, small = onPhone();
  let done = -1, sent = -1;
  atEnd(() => { [...taps, ...rows].forEach((n) => { n.dataset.done = ''; delete n.dataset.tap; delete n.dataset.new; }); bar.style.transform = ''; spark.style.cssText = ''; });
  const place = (n: HTMLElement, x: number) => { const a = n.getBoundingClientRect(), o = table.getBoundingClientRect(); return { x: a.left - o.left + a.width * x, y: a.top - o.top + a.height / 2 }; };
  scrub(el, (p) => {
    const tapped = when.filter((w) => p >= w).length, arrived = when.filter((w) => p >= w + long).length;
    if (tapped !== sent) { const forward = tapped > sent && sent >= 0; sent = tapped; taps.forEach((t, i) => { t.toggleAttribute('data-done', i < tapped); t.toggleAttribute('data-tap', forward && i === tapped - 1); }); }
    if (arrived !== done) {
      const forward = arrived > done && done >= 0;
      done = arrived;
      rows.forEach((r, i) => { r.toggleAttribute('data-done', i < arrived); r.toggleAttribute('data-new', forward && i === arrived - 1); });
      bar.style.transform = `scaleX(${arrived / rows.length})`;
      if (forward) { gsap.delayedCall(0.12, () => rows.forEach((r) => delete r.dataset.new)); }
    }
    const i = tapped - 1, k = i >= 0 ? part(p, when[i]!, when[i]! + long) : 1;
    if (k > 0 && k < 1) {
      const a = place(taps[i]!, 1), b = place(rows[i]!, small ? 0.86 : 0.93), e = soft(k), lift = small ? 0 : Math.min(150, Math.abs(b.x - a.x) * 0.25);
      spark.style.opacity = Math.min(1, k * 8, (1 - k) * 8).toFixed(2);
      spark.style.transform = `translate(${mix(a.x, b.x, e).toFixed(1)}px, ${(mix(a.y, b.y, e) - Math.sin(Math.PI * e) * lift).toFixed(1)}px) rotate(${(e * 180).toFixed(0)}deg)`;
    } else spark.style.opacity = '0';
  });
}
