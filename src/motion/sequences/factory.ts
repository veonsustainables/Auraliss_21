/** Automation as a Service: sensors on an existing machine, hardware, software, phone and web. Nothing here controls a machine. */
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { bar, needle, plot, type Signal } from '../../lib/live';
import { alive, all, along, atEnd, mix, onPhone, part, scrub, settle, show, soft, steps, trace } from './kit';

/* ---------- living charts ---------- */

/** Keeps every chart inside `root` moving. `rate` is how fast its clock runs. */
function live(root: Element, rate = 1) {
  const charts = all<SVGElement | HTMLElement>(root, '[data-live]').map((el, i) => ({ el, kind: el.dataset.live!, seed: Number(el.dataset.seed ?? 0), fill: el.dataset.fill !== undefined, t: el.dataset.phase ? Number(el.dataset.phase) : i % 3 }));
  let clock = 0, wait = 0;
  return (dt: number) => {
    clock += dt * rate;
    if ((wait += dt) < 0.045) return;
    wait = 0;
    for (const c of charts) {
      // Hidden views rest.
      const pane = c.el.closest('[data-pane]');
      if (pane && !pane.hasAttribute('data-active')) continue;
      if (c.kind === 'arc') c.el.style.strokeDasharray = `${(needle(c.seed, clock) * 100).toFixed(1)} 100`;
      else if (c.kind === 'needle') c.el.style.transform = `rotate(${((needle(c.seed, clock) - 0.5) * 180).toFixed(1)}deg)`;
      else if (c.kind === 'bar') c.el.style.setProperty('--h', bar(c.seed, clock).toFixed(3));
      else c.el.setAttribute('d', plot(c.kind as Signal, clock * 0.55 + c.t, { fill: c.fill, n: 46 }));
    }
  };
}
/** Shows one of the four views on a device. */
function view(device: Element, i: number) {
  all(device, '[data-pane]').forEach((p) => p.toggleAttribute('data-active', Number(p.dataset.pane) === i));
  all(device, '[data-tab]').forEach((p) => p.toggleAttribute('data-active', Number(p.dataset.tab) === i));
}
/** Packets that travel along a line, evenly spaced but not all at one speed. */
function packets(line: SVGPathElement, bits: SVGElement[], t: number, strength: number) {
  bits.forEach((b, i) => {
    const k = (t * 0.34 + i / bits.length + Math.sin(i * 2.4) * 0.03) % 1, p = along(line, k);
    b.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
    b.setAttribute('opacity', (strength * Math.min(1, k * 9, (1 - k) * 9)).toFixed(2));
  });
}

/* ---------- from machine to dashboard ---------- */

export function journey(el: HTMLElement) {
  const shot = el.closest<HTMLElement>('.shot')!, world = el.querySelector<SVGSVGElement>('.world')!, camera = el.querySelector<SVGGElement>('[data-camera]')!, get = <T extends Element>(q: string) => el.querySelector<T>(q)!;
  const rig = get<SVGGElement>('[data-rig]'), unit = get<SVGGElement>('[data-unit]'), software = get<SVGGElement>('[data-software]'), stream = get<SVGPathElement>('[data-stream]'), laptop = get<HTMLElement>('[data-from="laptop"]'), phone = get<HTMLElement>('[data-from="phone"]');
  const pucks = all<SVGGElement>(el, '[data-puck]'), sensors = all<SVGGElement>(el, '[data-sensor]'), wires = all<SVGPathElement>(el, '[data-wire]'), leds = all<SVGCircleElement>(el, '[data-led]'), bits = all<SVGRectElement>(el, '.packet'), raw = all<SVGGElement>(el, '[data-raw]'), notes = all<SVGGElement>(el, '[data-note]'), trends = all<SVGElement>(el, '.software svg'), box = world.getAttribute('viewBox')!;
  let f = 0, W = 1, H = 1;
  const size = () => { W = el.clientWidth; H = el.clientHeight; world.setAttribute('viewBox', `0 0 ${W} ${H}`); };
  size();
  /** Where the camera stands: the middle of what it sees, how many units fit across, and how high the floor is on the screen. */
  const look = (k: number) => {
    const ground = (H - innerHeight * 0.13) / H, wide = 900, mid = 356, a = { x: mid, w: wide, y: 640 - ((ground - 0.5) * H * wide) / W };
    const b = { x: 935, w: 900, y: 235 }, c = { x: b.x + 60, w: b.w * 1.06, y: b.y };
    const p = soft(part(k, 3.35, 3.95)), q = soft(part(k, 4.35, 5)), m = (u: number, v: number, w: number) => mix(mix(u, v, p), w, q);
    return { x: m(a.x, b.x, c.x), y: m(a.y, b.y, c.y), w: m(a.w, b.w, c.w) };
  };
  const draw = () => {
    const c = look(f), s = W / c.w;
    camera.setAttribute('transform', `translate(${(W / 2 - c.x * s).toFixed(2)} ${(H / 2 - c.y * s).toFixed(2)}) scale(${s.toFixed(4)})`);
    rig.style.setProperty('--u', (1 / s).toFixed(3));
    (rig.firstElementChild as SVGElement).style.setProperty('--u', (Math.min(1.9, 1 / s)).toFixed(3));
    rig.style.opacity = mix(1, 0, soft(part(f, 3.35, 3.9))).toFixed(3);
    // Sensors: they come down onto the machine, press, and hold.
    let newest = -1;
    pucks.forEach((g, i) => {
      const k = part(f, 1.4 + i * 0.16, 1.62 + i * 0.16), e = settle(k);
      if (k > 0.2) newest = i;
      g.style.opacity = Math.min(1, k * 4).toFixed(2);
      g.style.transform = k >= 1 ? '' : `translateY(${(-70 * (1 - e)).toFixed(1)}px)`;
      const ring = g.querySelector<SVGElement>('.r-ring')!, wave = part(f, 1.56 + i * 0.16, 1.9 + i * 0.16);
      ring.style.transform = `scale(${(wave > 0 && wave < 1 ? 1 + wave * 1.6 : 1).toFixed(2)})`;
      ring.style.opacity = wave > 0 && wave < 1 ? (0.9 * (1 - wave)).toFixed(2) : wave >= 1 ? '0.45' : '0';
    });
    sensors.forEach((g, i) => g.toggleAttribute('data-new', i === newest && f < 2.65));
    unit.style.opacity = soft(part(f, 2.3, 2.6)).toFixed(3);
    wires.forEach((w, i) => { const k = part(f, 2.5 + i * 0.07, 2.9 + i * 0.07); trace(w, soft(k)); leds[i]!.toggleAttribute('data-on', k > 0.96); });
    unit.toggleAttribute('data-sending', f > 3.3);
    trace(stream, soft(part(f, 3.3, 3.7)));
    software.style.opacity = mix(soft(part(f, 3.4, 3.75)), 0.16, soft(part(f, 4.4, 4.8))).toFixed(3);
    // Raw readings pile up on the left, then trends and alerts come out on the right.
    raw.forEach((r, i) => { const k = settle(part(f, 3.5 + i * 0.03, 3.66 + i * 0.03)); r.style.opacity = k.toFixed(2); });
    trends.forEach((t, i) => { t.style.clipPath = `inset(-5% ${(100 - 100 * soft(part(f, 3.6 + i * 0.1, 3.84 + i * 0.1))).toFixed(1)}% -5% 0)`; });
    notes.forEach((n, i) => { n.style.opacity = soft(part(f, 3.74 + i * 0.12, 3.86 + i * 0.12)).toFixed(2); });
    const a = settle(part(f, 4.35, 5)), b = settle(part(f, 4.5, 5));
    laptop.style.opacity = Math.min(1, a * 2).toFixed(3);
    laptop.style.transform = `translateX(${((1 - a) * W * 0.5).toFixed(1)}px) perspective(90rem) rotateY(${((1 - a) * -38).toFixed(1)}deg)`;
    phone.style.opacity = Math.min(1, b * 2).toFixed(3);
    phone.style.transform = `translateY(${((1 - b) * H * 0.45).toFixed(1)}px)`;
  };
  const breathe = live(el);
  ScrollTrigger.addEventListener('refreshInit', size);
  atEnd(() => {
    ScrollTrigger.removeEventListener('refreshInit', size);
    world.setAttribute('viewBox', box);
    camera.removeAttribute('transform');
    (rig.firstElementChild as SVGElement).style.removeProperty('--u');
    [rig, unit, software, laptop, phone, ...pucks, ...raw, ...notes, ...trends].forEach((e) => { e.style.opacity = ''; e.style.transform = ''; e.style.clipPath = ''; });
    all<SVGElement>(el, '.r-ring').forEach((r) => { r.style.transform = ''; r.style.opacity = ''; });
    wires.forEach((w) => trace(w, 1));
    trace(stream, 1);
    leds.forEach((l) => { l.dataset.on = ''; });
  });
  size();
  steps(el, (v) => { f = v; draw(); });
  // The picture is sticky, so its own place on the page says nothing about when it is seen.
  alive(shot, (t, dt) => { packets(stream, bits, t, part(f, 3.6, 3.8) * (1 - part(f, 4.4, 4.7))); if (f > 3.6) breathe(dt); });
}

/** Phones: one of the five pictures between the words. Sensors snap on one after the other, lines are drawn, panels rise. */
export function chapter(el: HTMLElement) {
  const pucks = all<SVGGElement>(el, '[data-puck]'), names = all(el, '[data-name]'), wires = all<SVGPathElement>(el, '[data-wire]'), leds = all(el, '[data-led]'), panels = all(el, '[data-bit]'), unit = el.querySelector<SVGGElement>('[data-unit]'), rings = all<SVGElement>(el, '.r-ring'), breathe = live(el);
  let p = 0;
  atEnd(() => { [...pucks, ...names, ...panels, ...rings].forEach((n) => { n.style.opacity = n.style.transform = ''; }); wires.forEach((w) => trace(w, 1)); leds.forEach((l) => { l.dataset.on = ''; }); });
  scrub(el, (v) => {
    p = v;
    pucks.forEach((g, i) => { const k = wires.length ? 1 : part(p, i * 0.13, 0.2 + i * 0.13), e = settle(k); g.style.opacity = Math.min(1, k * 4).toFixed(2); g.style.transform = k >= 1 ? '' : `translateY(${(-60 * (1 - e)).toFixed(1)}px)`; });
    names.forEach((n, i) => { n.style.opacity = mix(0.3, 1, part(p, 0.1 + i * 0.13, 0.2 + i * 0.13)).toFixed(2); });
    wires.forEach((w, i) => { const k = part(p, i * 0.1, 0.4 + i * 0.1); trace(w, soft(k)); leds[i]!.toggleAttribute('data-on', k > 0.96); });
    unit?.toggleAttribute('data-sending', p > 0.95);
    panels.forEach((b, i) => { const k = soft(part(p, (i / panels.length) * 0.6, (i / panels.length) * 0.6 + 0.4)); b.style.opacity = k >= 1 ? '' : k.toFixed(3); b.style.transform = k >= 1 ? '' : `translateY(${((1 - k) * 26).toFixed(1)}px)`; });
  });
  alive(el, (t, dt) => {
    if (p > 0.5) breathe(dt);
    rings.forEach((r, i) => { const k = (t * 0.5 + i * 0.37) % 2.2, on = k < 1 && p >= 1; r.style.transform = `scale(${on ? (1 + k * 1.1).toFixed(2) : 1})`; r.style.opacity = on ? (0.9 * (1 - k)).toFixed(2) : '0.35'; });
  });
}
/** Phones: the view somebody has chosen moves, the other three rest. */
export function picked(el: HTMLElement) { const breathe = live(el); alive(el, (_t, dt) => breathe(dt)); }

/* ---------- six handwritings ---------- */

export function signatures(el: HTMLElement) {
  const rows = all(el, 'li').map((li) => { const line = li.querySelector<SVGPathElement>('path')!; return { li, line, kind: line.dataset.signal as Signal, span: Number(line.dataset.span), rest: line.getAttribute('d')!, on: 0, seen: 0 }; }), small = onPhone();
  let p = 0, clock = 0;
  atEnd(() => rows.forEach((r) => { r.li.style.cssText = ''; r.line.setAttribute('d', r.rest); }));
  // On a phone all six are open. Each one writes its line when it comes in, and moves only while it is on the screen.
  if (small) {
    rows.forEach((r) => {
      const n = r.kind === 'vibration' ? 180 : 80, write = () => r.line.setAttribute('d', plot(r.kind, clock * 1.1, { n, span: r.span, upto: Math.max(0.01, r.seen), grow: 1 }));
      let wait = 0;
      scrub(r.li, (v) => { r.seen = v; write(); });
      alive(r.li, (_t, dt) => { clock += dt / 2; if ((wait += dt) > 0.03) { wait = 0; write(); } });
    });
    return;
  }
  const shape = () => rows.forEach((r, i) => {
    const at = p * rows.length - 0.5, far = Math.abs(i - Math.min(rows.length - 1, Math.max(0, at)));
    // Each one stays open for a while, so that a single step of a mouse wheel never skips its words.
    r.on = soft(Math.min(1, Math.max(0, 1.35 - far * 1.5)));
    r.seen = Math.max(0, Math.min(1, (p * rows.length - i) * 1.9 + 0.15));
    r.li.style.setProperty('--on', r.on.toFixed(3));
    r.li.style.flexGrow = (1 + r.on * 6.5).toFixed(3);
  });
  const draw = () => rows.forEach((r) => {
    if (r.on < 0.02 && r.seen > 0 && clock % 0.5 > 0.1) return;
    const n = r.kind === 'vibration' ? 300 : 130;
    r.line.setAttribute('d', plot(r.kind, clock * 1.1, { n, span: r.span, upto: Math.max(0.01, r.seen), grow: 0.25 + 0.75 * r.on }));
  });
  scrub(el, (v) => { p = v; shape(); });
  alive(el, (_t, dt) => { clock += dt; draw(); });
}

/* ---------- four views ---------- */

export function views(el: HTMLElement) {
  const table = el.querySelector<HTMLElement>('.table')!, devices = all(el, '[data-device]'), phone = el.querySelector<HTMLElement>('.app')!, rows = all(el, 'li'), breathe = live(el);
  let now = 0;
  const choose = (i: number) => { now = i; devices.forEach((d) => view(d, i)); rows.forEach((r, k) => r.toggleAttribute('data-active', k === i)); };
  atEnd(() => { table.style.transform = ''; phone.style.transform = ''; choose(0); });
  scrub(el, (p) => {
    const k = p * 2 - 1;
    // Slow and heavy: the two lean the other way as the views go by, and the phone floats in front.
    table.style.transform = `rotateX(${mix(9, 4, p).toFixed(2)}deg) rotateY(${mix(-24, 20, soft(p)).toFixed(2)}deg) rotateZ(${(-k * 1.2).toFixed(2)}deg)`;
    phone.style.transform = `translateZ(6rem) translateY(${(Math.sin(p * Math.PI) * -3).toFixed(2)}%) rotateY(${(k * -7).toFixed(2)}deg)`;
    const i = Math.min(3, Math.floor(p * 4.02));
    if (i !== now) choose(i);
  });
  alive(el, (_t, dt) => breathe(dt));
}

/* ---------- alert and decision ---------- */

/** Phones: every part has its own place, and one thing happens when it is reached. Only transforms and opacity move. */
function alertOnPhone(el: HTMLElement) {
  const plot = el.querySelector<HTMLElement>('[data-plot]')!, veil = el.querySelector<HTMLElement>('[data-veil]')!, line = el.querySelector<SVGElement>('[data-line]')!, hit = el.querySelector<HTMLElement>('.hit')!, news = el.querySelector<HTMLElement>('[data-news]')!, turn = el.querySelector<HTMLElement>('[data-turn]')!, options = all<HTMLButtonElement>(turn, 'button');
  const press = (one: HTMLElement | null) => options.forEach((o) => o.setAttribute('aria-pressed', String(o === one)));
  atEnd(() => { veil.style.transform = line.style.transform = hit.style.opacity = hit.style.transform = ''; delete news.dataset.wait; delete news.dataset.loud; if (!turn.dataset.mine) press(options.find((o) => o.dataset.best !== undefined) ?? null); });
  // The curtain goes to the right and the line stays where it is: it is uncovered, not drawn again.
  scrub(el, (p) => {
    const k = 1 - p;
    veil.style.transform = `translateX(${(-k * 100).toFixed(2)}%)`;
    line.style.transform = `translateX(${(k * 100).toFixed(2)}%)`;
    hit.style.opacity = p > 0.79 ? '1' : '0';
    hit.style.transform = p > 0.79 ? '' : 'scale(2.4)';
  }, { trigger: plot, alone: true });
  // The message is there when the phone can be seen completely. It rings only while somebody can hear it.
  scrub(el, (p) => { news.toggleAttribute('data-wait', p < 0.3); news.toggleAttribute('data-loud', p >= 0.3 && p < 1); }, { trigger: news, alone: true });
  // Her advice lights up while she opens her hand. A finger can choose something else, and then it stays that way.
  let advised = false;
  press(null);
  scrub(turn, (p) => { const now = p > 0.5; if (now === advised) return; advised = now; if (!turn.dataset.mine) press(now ? options.find((o) => o.dataset.best !== undefined)! : null); });
}

export function alert(el: HTMLElement) {
  if (onPhone()) return alertOnPhone(el);
  const line = el.querySelector<SVGPathElement>('[data-reading]')!, over = el.querySelector<SVGPathElement>('[data-over]')!, hit = el.querySelector<HTMLElement>('.hit')!, rings = all(el, '.ping'), toast = el.querySelector<HTMLElement>('.toast')!, marker = el.querySelector<HTMLElement>('.marker')!, options = all(el, '.choice li'), chosen = options.findIndex((o) => o.hasAttribute('data-chosen')), breathe = live(el), phone = el.querySelector('.app')!;
  let p = 0, decided = -2;
  const settleOn = (i: number) => { if (i === decided) return; decided = i; options.forEach((o, k) => o.toggleAttribute('data-chosen', k === i)); };
  let shown = 0;
  view(phone, 0);
  atEnd(() => { marker.style.cssText = ''; options.forEach((o, k) => o.toggleAttribute('data-chosen', k === chosen)); [hit, toast, ...rings].forEach((e) => { e.style.opacity = ''; e.style.transform = ''; }); view(phone, 3); });
  scrub(el, (v) => {
    p = v;
    const k = part(p, 0.04, 0.46), after = part(p, 0.375, 0.46);
    trace(line, k);
    trace(over, k);
    hit.style.opacity = Math.min(1, after * 4).toFixed(2);
    hit.style.transform = `scale(${(after < 1 ? 1 + (1 - after) * 1.4 : 1).toFixed(2)})`;
    const come = settle(part(p, 0.42, 0.56));
    toast.style.opacity = (come * (1 - part(p, 0.6, 0.64))).toFixed(2);
    toast.style.transform = come >= 1 ? '' : `translateY(${((1 - come) * -60).toFixed(1)}%)`;
    // The message first, then the view behind it.
    const behind = p > 0.6 ? 3 : 0;
    if (behind !== shown) view(phone, (shown = behind));
    const choice = p < 0.62 ? -1 : p < 0.72 ? 0 : p < 0.835 ? 2 : chosen;
    settleOn(choice);
    // The marker is heavy: it leaves one option slowly and comes to rest on the next.
    marker.style.transform = `translateX(${(mix(mix(0, 2, soft(part(p, 0.68, 0.76))), chosen, soft(part(p, 0.79, 0.88))) * 100).toFixed(2)}%)`;
    marker.style.opacity = soft(part(p, 0.6, 0.64)).toFixed(2);
  });
  alive(el, (t, dt) => {
    breathe(dt);
    const loud = part(p, 0.4, 0.46) * (1 - part(p, 0.84, 0.95));
    rings.forEach((r, i) => { const k = (t * 0.42 + i / rings.length) % 1; r.style.transform = `scale(${(0.7 + k * 1.9).toFixed(3)})`; r.style.opacity = (loud * (1 - k) ** 1.5 * 0.9).toFixed(3); });
  });
}

/* ---------- small pictures of the same story ---------- */

export function motif(el: HTMLElement) {
  const stream = el.querySelector<SVGPathElement>('[data-stream]')!, wires = all<SVGPathElement>(el, '[data-wire]'), leds = all(el, '[data-led]'), pucks = all<SVGGElement>(el, '[data-puck]'), bits = all<SVGRectElement>(el, '.packet'), hand = el.querySelector<HTMLElement>('.hand')!, state = { k: 0 }, breathe = live(el), home = bits.map((b) => b.getAttribute('transform')!);
  const draw = () => {
    const k = state.k;
    pucks.forEach((p, i) => { const e = settle(part(k, i * 0.06, 0.2 + i * 0.06)); p.style.opacity = e.toFixed(2); p.style.transform = e >= 1 ? '' : `translateY(${((1 - e) * -50).toFixed(1)}px)`; });
    wires.forEach((w, i) => { const e = part(k, 0.36 + i * 0.03, 0.6 + i * 0.03); trace(w, soft(e)); leds[i]!.toggleAttribute('data-on', e > 0.95); });
    trace(stream, soft(part(k, 0.74, 0.92)));
    // The app waits there, half lit, so that there is something to read from the beginning. It lights up when the data arrive.
    const h = settle(part(k, 0.08, 0.3));
    hand.style.opacity = (h * mix(0.5, 1, soft(part(k, 0.78, 1)))).toFixed(2);
    hand.style.transform = h >= 1 ? '' : `translateX(${((1 - h) * 12).toFixed(1)}%)`;
  };
  atEnd(() => { state.k = 1; draw(); bits.forEach((b, i) => { b.setAttribute('transform', home[i]!); b.removeAttribute('opacity'); }); all<SVGElement>(el, '.r-ring').forEach((r) => { r.style.transform = ''; r.style.opacity = ''; }); });
  scrub(el, (p) => { state.k = p; draw(); });
  const rings = all<SVGElement>(el, '.r-ring');
  alive(el, (t, dt) => {
    packets(stream, bits, t, part(state.k, 0.9, 1));
    if (state.k > 0.8) breathe(dt);
    // One sensor after the other takes a reading.
    rings.forEach((r, i) => { const k = ((t * 0.5 + i * 0.37) % 2.2) * 1; const on = k < 1 && state.k >= 1; r.style.transform = `scale(${on ? (1 + k * 1.1).toFixed(2) : 1})`; r.style.opacity = on ? (0.9 * (1 - k)).toFixed(2) : '0.35'; });
  });
}

/** Digital Twin: the readings of the machine run down to its copy. */
export function feed(el: HTMLElement) {
  const lines = all<SVGPathElement>(el, 'path'), bits = all<SVGRectElement>(el, 'rect'), rest = bits.map((b) => b.getAttribute('transform')!), xs = lines.map((l) => l.getPointAtLength(0).x), list = el.closest('.shot')!.querySelector('[data-steps]')!;
  let on = 0;
  atEnd(() => { el.style.opacity = ''; bits.forEach((b, i) => { b.setAttribute('transform', rest[i]!); b.removeAttribute('opacity'); }); });
  alive(el.closest('.shot')!, (t, dt) => {
    const go = list.children[0]!.hasAttribute('data-active') ? 0 : 1;
    on += (go - on) * Math.min(1, dt * 2);
    el.style.opacity = on.toFixed(3);
    bits.forEach((b, i) => { const k = (t * 0.3 + i * 0.37) % 1; b.setAttribute('transform', `translate(${xs[i]} ${(k * 100).toFixed(1)})`); b.setAttribute('opacity', Math.min(1, k * 6, (1 - k) * 6).toFixed(2)); });
  });
}

export function glyph(el: HTMLElement) {
  const bits = all<SVGRectElement>(el, '[data-bit]'), rest = bits.map((b) => b.getAttribute('transform')!), parts = all(el, 'g');
  atEnd(() => bits.forEach((b, i) => { b.setAttribute('transform', rest[i]!); b.removeAttribute('opacity'); }));
  scrub(el, (p) => parts.forEach((g, i) => show(g, soft(part(p, 0.12 + (i / parts.length) * 0.6, 0.4 + (i / parts.length) * 0.6)), 12)));
  alive(el, (t) => bits.forEach((b, i) => { const k = (t * 0.4 + i * 0.5) % 1; b.setAttribute('transform', `translate(${(i ? mix(200, 272, k) : mix(60, 130, k)).toFixed(1)} 45)`); b.setAttribute('opacity', Math.min(1, k * 6, (1 - k) * 6).toFixed(2)); }));
}
