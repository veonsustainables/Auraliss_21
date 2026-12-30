/** Services and Auraflow. Automation as a Service has its own file. */
import { all, atEnd, mix, onPhone, part, scrub, settle, show, soft, trace } from './kit';

/** Three layers lift off each other. Then a signal passes down through them, and each one lights up. */
export function layers(el: HTMLElement) {
  const plates = all(el, '.plate'), rows = all(el, 'li'), signal = el.querySelector<HTMLElement>('.signal')!, stack = el.querySelector<HTMLElement>('.stack')!, gap = onPhone() ? 0.5 : 0.62;
  atEnd(() => { plates.forEach((p) => { p.style.transform = ''; delete p.dataset.lit; }); rows.forEach((r) => { delete r.dataset.lit; r.style.opacity = ''; }); signal.style.opacity = ''; stack.style.transform = ''; });
  scrub(el, (p) => {
    const open = settle(part(p, 0.06, 0.62)), size = stack.offsetWidth, run = part(p, 0.5, 0.95);
    stack.style.transform = `rotateX(${mix(48, 57, open)}deg) rotateZ(${mix(-30, -42, soft(p))}deg)`;
    plates.forEach((plate, i) => {
      // The first layer is the lowest one: the machine is felt from below.
      const level = 1 - i;
      plate.style.transform = `translateZ(${(-level * size * mix(0.035, gap, open)).toFixed(1)}px)`;
      const lit = run > i / 3 + 0.04;
      plate.toggleAttribute('data-lit', lit);
      rows[i]!.toggleAttribute('data-lit', lit);
      rows[i]!.style.opacity = String(mix(0.35, 1, Math.max(soft(part(p, 0.1 + i * 0.12, 0.3 + i * 0.12)) * 0.6, lit ? 1 : 0)));
    });
    signal.style.opacity = String(run > 0.01 && run < 0.99 ? 1 : 0);
    signal.style.transform = `translateZ(${(mix(-1.25, 1.25, run) * size * gap).toFixed(1)}px) rotateZ(42deg) rotateX(-57deg)`;
  });
}

export function throughput(el: HTMLElement) {
  const bars = all<SVGRectElement>(el, '[data-bar]'), base = el.querySelector<SVGPathElement>('[data-base]')!, mark = el.querySelector<SVGPathElement>('[data-mark]')!, svg = el.querySelector('svg')!, tags = all(el, '.tag');
  atEnd(() => bars.forEach((b) => { b.style.transform = ''; }));
  scrub(svg, (p) => {
    trace(base, settle(part(p, 0, 0.35)));
    bars.forEach((b, i) => { const k = settle(part(p, 0.1 + (i / bars.length) * 0.72, 0.28 + (i / bars.length) * 0.72)); b.style.transform = k >= 1 ? '' : `scaleY(${k.toFixed(3)})`; });
    trace(mark, settle(part(p, 0.46, 0.6)));
    show(tags[0]!, part(p, 0.1, 0.2));
    show(tags[1]!, part(p, 0.48, 0.58));
  });
}

/** Two drawings of one machine. The wheels of the twin run behind and overshoot a little less each time, until every tooth lies on its tooth. */
export function inStep(el: HTMLElement) {
  const bodies = (['real', 'twin'] as const).map((id) => { const g = el.querySelector<SVGGElement>(`[data-body="${id}"]`)!; return { id, g, wheels: all<SVGGElement>(g, '[data-wheel]').map((wheel) => ({ wheel, ratio: Number(wheel.dataset.wheel) })) }; }), glow = el.querySelector<HTMLElement>('.lock')!, small = onPhone();
  atEnd(() => { bodies.forEach((b) => { b.g.style.transform = ''; b.wheels.forEach((q) => { q.wheel.style.transform = ''; }); }); glow.style.opacity = ''; el.style.removeProperty('--met'); });
  scrub(el, (p) => {
    const run = p * 300, near = soft(part(p, 0.18, 0.76)), k = part(p, 0.14, 0.82), late = 74 * (1 - soft(k)) * Math.cos(k * 8.5), met = soft(part(p, 0.8, 0.9));
    for (const { id, g, wheels } of bodies) {
      const side = id === 'real' ? -1 : 1, turn = id === 'real' ? run : run - late;
      g.style.transform = `translate(${(side * (1 - near) * (small ? 26 : 300)).toFixed(2)}px, ${(side * (1 - near) * (small ? 96 : -26)).toFixed(2)}px)`;
      for (const { wheel, ratio } of wheels) wheel.style.transform = `rotate(${(turn * ratio).toFixed(2)}deg)`;
    }
    el.style.setProperty('--met', met.toFixed(3));
    glow.style.opacity = met.toFixed(3);
  });
}

export function futures(el: HTMLElement) {
  const ways = all<SVGPathElement>(el, '.way'), names = all(el, 'li'), now = el.querySelector<HTMLElement>('.now')!;
  atEnd(() => { ways.forEach((w) => { w.style.opacity = ''; }); names.forEach((n) => { n.style.opacity = ''; n.style.transform = ''; n.style.color = ''; }); });
  scrub(el, (p) => {
    show(now, soft(part(p, 0, 0.12)));
    const choose = soft(part(p, 0.66, 0.86));
    ways.forEach((w, i) => {
      const mine = names[i]!.hasAttribute('data-chosen'), k = soft(part(p, 0.08 + i * 0.05, 0.42 + i * 0.05)), there = settle(part(p, 0.36 + i * 0.05, 0.5 + i * 0.05));
      trace(w, k);
      if (k > 0.001) w.style.opacity = String(mine ? mix(0.7, 1, choose) : mix(0.9, 0.22, choose));
      names[i]!.style.opacity = String(there * (mine ? 1 : mix(1, 0.3, choose)));
      names[i]!.style.transform = `translateX(${((1 - there) * -18 + (mine ? choose * 10 : 0)).toFixed(1)}px)`;
      names[i]!.style.color = mine && choose < 0.5 ? 'var(--text-soft)' : '';
    });
  });
}
