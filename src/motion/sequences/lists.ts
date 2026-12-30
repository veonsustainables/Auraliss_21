/** Lists and headings that used to fade in. Each one has a movement of its own, and the scroll drives it. */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { holdOf } from '../../lib/timing';
import { alive, all, atEnd, mix, onPhone, part, scrub, settle, soft, trace } from './kit';

const rowsOf = (el: Element) => all(el, '.rows > *');
const dim = (r: HTMLElement, k: number, from = 0.28) => { r.style.opacity = k >= 1 ? '' : mix(from, 1, k).toFixed(3); };
/** One row after the other. `k` is how far this row has come. */
function each(el: Element, rows: HTMLElement[], draw: (row: HTMLElement, k: number, i: number) => void) {
  const n = rows.length, old = rows.map(() => -1);
  // A list without a hold is longer than the window. There every row has its own time.
  if (!holdOf(el)) { rows.forEach((r, i) => scrub(r, (k) => draw(r, k, i))); return; }
  scrub(el, (p) => rows.forEach((r, i) => { const k = part(p * (n + 0.6), i, i + 1.6); if (k === old[i]) return; old[i] = k; draw(r, k, i); }));
}
/** Splits the words of an element into letters. Screen readers keep the whole words. */
function letters(el: HTMLElement) {
  const text = el.textContent ?? '', words = document.createElement('span');
  el.setAttribute('data-words', text);
  words.innerHTML = text.split(' ').map((w) => `<span class="letters">${[...w].map((c) => `<i>${c}</i>`).join('')}</span>`).join(' ');
  words.setAttribute('aria-hidden', 'true');
  const whole = Object.assign(document.createElement('span'), { textContent: text });
  whole.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
  el.replaceChildren(whole, words);
  atEnd(() => { el.textContent = text; el.removeAttribute('data-words'); });
  return all(words, 'i');
}

/** Automation, "What we connect": two ends of a cable come together, and the row has power. */
export function plugs(el: HTMLElement) {
  each(el, rowsOf(el), (r, k) => {
    const [a, b] = all(r, '.cord'), far = (1 - soft(part(k, 0, 0.7))) * (onPhone() ? 60 : 40);
    a!.style.transform = `translateX(${-far}%)`;
    b!.style.transform = `translateX(${far}%)`;
    r.toggleAttribute('data-on', k >= 0.7);
    dim(r, part(k, 0.55, 0.85));
  });
}

/** Auraflow, "What you can try on a twin": it goes wrong, and is simply put back. */
export function undo(el: HTMLElement) {
  each(el, rowsOf(el), (r, k) => {
    const sign = r.querySelector<SVGElement>('.sign')!, back = settle(part(k, 0.55, 1)), tip = soft(part(k, 0.14, 0.5)) * (1 - back);
    r.style.transform = tip < 0.001 ? '' : `translateY(${(tip * 22).toFixed(1)}px) rotate(${(tip * (onPhone() ? 7 : 4)).toFixed(2)}deg)`;
    r.style.opacity = k >= 0.14 ? '' : mix(0.28, 1, k / 0.14).toFixed(3);
    sign.style.transform = `rotate(${(-360 * back).toFixed(1)}deg)`;
    sign.style.opacity = back >= 1 ? '' : mix(0.15, 1, part(k, 0.5, 0.6)).toFixed(3);
  });
}

/** Ayam, "What he is good at": a lens passes over the names, and the letters under it grow. */
export function loupe(el: HTMLElement) {
  const rows = rowsOf(el), lens = el.querySelector<HTMLElement>('.lens')!, lines = rows.map((r) => ({ r, dt: r.querySelector('dt')!, list: letters(r.querySelector('dt')!), at: [] as number[], x: 0, y: 0, w: 0 }));
  let size = 30;
  const measure = () => {
    const o = el.getBoundingClientRect();
    size = parseFloat(getComputedStyle(lines[0]!.dt).fontSize);
    for (const l of lines) { l.list.forEach((n) => { n.style.transform = ''; }); const boxes = l.list.map((n) => n.getBoundingClientRect()); l.at = boxes.map((b) => b.left + b.width / 2 - o.left); l.x = boxes[0]!.left - o.left; l.w = boxes.at(-1)!.right - boxes[0]!.left; l.y = boxes[0]!.top - o.top + boxes[0]!.height / 2; }
  };
  measure();
  ScrollTrigger.addEventListener('refresh', measure);
  atEnd(() => { ScrollTrigger.removeEventListener('refresh', measure); lens.style.cssText = ''; rows.forEach((r) => { r.style.opacity = ''; }); });
  scrub(el, (p) => {
    const f = Math.min(p * 1.04, 1) * lines.length, i = Math.min(lines.length - 1, Math.floor(f)), t = f - i, l = lines[i]!, next = lines[i + 1], over = part(t, 0, 0.84), down = soft(part(t, 0.84, 1));
    const from = l.x + l.w * mix(-0.12, 1.06, over), x = next ? mix(from, next.x - next.w * 0.12, down) : from, y = next ? mix(l.y, next.y, down) : l.y, on = part(p, 0, 0.05) * (1 - part(p, 0.94, 1));
    lens.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    lens.style.opacity = on.toFixed(3);
    lines.forEach((q, j) => {
      dim(q.r, p >= 1 ? 1 : part(f, j - 0.12, j + 0.2));
      const near = (j === i || j === i + 1) && on > 0.01 && Math.abs(q.y - y) < size * 2.2;
      q.list.forEach((n, m) => {
        const d = (q.at[m]! - x) / (size * 0.95), h = near ? Math.exp(-(((q.y - y) / size) ** 2)) * on : 0;
        n.style.transform = h < 0.01 || Math.abs(d) > 5 ? '' : `translateX(${(d * Math.exp(-d * d * 0.32) * size * 0.5 * h).toFixed(1)}px) scale(${(1 + 0.62 * h * Math.exp(-d * d)).toFixed(3)})`;
      });
    });
  });
}

/** Eidos, "Three questions": the lens of a camera finds its focus, one row at a time. */
export function rack(el: HTMLElement) {
  const most = onPhone() ? 7 : 13;
  each(el, rowsOf(el), (r, k) => {
    // It goes a little too far, as a lens does, and comes back.
    const off = Math.abs(1 - part(k, 0, 0.7) * 1.16 + part(k, 0.7, 1) * 0.16);
    r.style.filter = off < 0.004 ? '' : `blur(${(off * most).toFixed(2)}px)`;
    r.style.transform = off < 0.004 ? '' : `scale(${(1 + off * 0.035).toFixed(4)})`;
    dim(r, part(k, 0, 0.6), 0.4);
  });
}

/** Guardian, "Made for owners": a card leaves the name, crosses over, and opens as the sentence. */
export function hand(el: HTMLElement) {
  const rows = rowsOf(el).map((r) => ({ r, dt: r.querySelector('dt')!, dd: r.querySelector('dd')!, card: r.querySelector<HTMLElement>('.parcel')!, from: 0, to: 0, y0: 0, y1: 0 }));
  const measure = () => { for (const q of rows) { const range = document.createRange(); range.selectNodeContents(q.dt); const o = q.r.getBoundingClientRect(), a = range.getBoundingClientRect(), b = q.dd.getBoundingClientRect(), line = parseFloat(getComputedStyle(q.dd).lineHeight) || 24; q.from = a.right - o.left + 16; q.y0 = a.top + a.height / 2 - o.top; q.to = b.left - o.left; q.y1 = b.top + parseFloat(getComputedStyle(q.dd).paddingTop) + line / 2 - o.top; } };
  measure();
  ScrollTrigger.addEventListener('refresh', measure);
  atEnd(() => { ScrollTrigger.removeEventListener('refresh', measure); rows.forEach((q) => { q.dd.style.clipPath = ''; q.card.style.cssText = ''; q.r.style.opacity = ''; }); });
  each(el, rows.map((q) => q.r), (r, k, i) => {
    const q = rows[i]!, go = soft(part(k, 0.12, 0.62)), open = soft(part(k, 0.62, 1));
    q.card.style.transform = `translate(${mix(q.from, q.to, go).toFixed(1)}px, ${(mix(q.y0, q.y1, go) - Math.sin(Math.PI * go) * 18).toFixed(1)}px)`;
    q.card.style.opacity = (part(k, 0.04, 0.14) * (1 - part(open, 0, 0.35))).toFixed(3);
    q.dd.style.clipPath = open >= 1 ? '' : `inset(-0.2em ${((1 - open) * 100).toFixed(1)}% -0.2em 0)`;
    dim(r, part(k, 0, 0.12));
  });
}

/** Nimolink, "What it listens to": each name moves the way its signal does. It shakes, it swells, it steps. */
export function tremble(el: HTMLElement) {
  const rows = rowsOf(el), words = rows.map((r) => letters(r.querySelector('dt')!));
  each(el, rows, (r, k, i) => {
    const list = words[i]!, at = mix(-4, list.length + 4, part(k, 0.1, 1));
    list.forEach((n, j) => {
      const h = Math.exp(-(((j - at) / 2.3) ** 2)), y = i === 0 ? Math.sin(j * 2.6 + k * 70) * 0.26 * h : i === 1 ? -0.42 * h : -0.3 * Math.round(h);
      n.style.transform = h < 0.02 || k >= 1 ? '' : `translateY(${y.toFixed(3)}em)`;
    });
    dim(r, part(k, 0, 0.4));
  });
}

/** Nimolink, "Where its readings go": a drop of light falls through the rules, and each one swings behind it. */
export function pluck(el: HTMLElement) {
  const rows = rowsOf(el), drop = el.querySelector<HTMLElement>('.bead')!, strings = rows.map((r) => ({ r, line: r.querySelector('path')!, top: 0 })), x = onPhone() ? 950 : 470, REACH = 30;
  let high = 0;
  const measure = () => { strings.forEach((s) => { s.top = s.r.offsetTop; }); high = el.offsetHeight; };
  measure();
  ScrollTrigger.addEventListener('refresh', measure);
  atEnd(() => { ScrollTrigger.removeEventListener('refresh', measure); strings.forEach((s) => { s.line.setAttribute('d', 'M0 40H1000'); s.r.style.opacity = ''; }); drop.style.cssText = ''; });
  // Under the drop the string is pulled to a point. When it lets go, the whole string swings, less and less the further the drop has fallen.
  const line = (deep: number, p: number) => { if (deep > 0 && deep < REACH && p < 1) return `M0 40L${x} ${(40 + deep).toFixed(1)}L1000 40`; const far = deep - REACH, d = deep <= 0 || p >= 1 ? 0 : REACH * Math.exp(-far / 34) * Math.cos(far / 7); return Math.abs(d) < 0.15 ? 'M0 40H1000' : `M0 40Q500 ${(40 + d * 1.6).toFixed(1)} 1000 40`; };
  scrub(el, (p) => {
    const y = mix(-70, high, p);
    drop.style.transform = `translateY(${y.toFixed(1)}px)`;
    drop.style.opacity = (part(p, 0, 0.06) * (1 - part(p, 0.93, 1))).toFixed(3);
    strings.forEach((s) => {
      const deep = y - s.top;
      s.line.setAttribute('d', line(deep, p));
      dim(s.r, part(deep, -10, REACH));
    });
  });
}

/** Zyren, "What she keeps an eye on": an eye opens in each row, and follows the cursor. */
export function eyes(el: HTMLElement) {
  const rows = rowsOf(el), list = rows.map((r) => ({ lids: all<SVGPathElement>(r, '.lid'), ball: r.querySelector<SVGGElement>('.ball')!, sign: r.querySelector<SVGElement>('.sign')!, open: 1, x: 0, y: 0 })), still = list.map((e) => e.lids[0]!.getAttribute('d')!), mouse = { x: 0, y: 0, on: false };
  const move = (e: PointerEvent) => { if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true; } };
  addEventListener('pointermove', move, { passive: true });
  atEnd(() => { removeEventListener('pointermove', move); list.forEach((e, i) => { e.lids.forEach((l) => l.setAttribute('d', still[i]!)); e.ball.removeAttribute('transform'); }); });
  each(el, rows, (r, k, i) => { list[i]!.open = settle(part(k, 0.45, 1)); dim(r, part(k, 0.35, 0.7)); });
  // All of them are closed before the first one can be seen.
  list.forEach((e) => { if (!e.open) e.lids.forEach((l) => l.setAttribute('d', 'M4 24Q40 24 76 24Q40 24 4 24Z')); });
  alive(el, (t, dt) => list.forEach((e, i) => {
    const b = e.sign.getBoundingClientRect(), dx = mouse.on ? mouse.x - b.left - b.width / 2 : Math.sin(t * 0.7) * 300, dy = mouse.on ? mouse.y - b.top - b.height / 2 : 60, d = Math.hypot(dx, dy) || 1, far = Math.min(1, d / 160), f = 1 - Math.exp(-dt * 9);
    e.x += ((dx / d) * 15 * far - e.x) * f;
    e.y += ((dy / d) * 5 * far - e.y) * f;
    // They blink one after the other, now and then.
    const blink = Math.max(0, 1 - Math.abs(((t + i * 0.12) % 5.2) - 0.1) / 0.1), o = e.open * (1 - blink);
    e.lids.forEach((l) => l.setAttribute('d', `M4 24Q40 ${(24 - 30 * o).toFixed(1)} 76 24Q40 ${(24 + 30 * o).toFixed(1)} 4 24Z`));
    e.ball.setAttribute('transform', `translate(${e.x.toFixed(2)} ${e.y.toFixed(2)})`);
  }));
}

/** Application, "What it can become": the sheet of paper unfolds, row by row. */
export function unfold(el: HTMLElement) {
  // On a phone it only tips a little, so that the words can be read all the way.
  const steep = onPhone() ? 26 : 96;
  each(el, rowsOf(el), (r, k, i) => {
    const open = settle(k * 0.9);
    r.style.transform = k >= 1 ? '' : `rotateX(${((i % 2 ? 1 : -1) * (1 - open) * steep).toFixed(2)}deg)`;
    r.style.opacity = k >= 1 ? '' : Math.min(1, open * 1.5).toFixed(3);
  });
}

/** Electrical, "What we look after": every row is switched on. */
export function switches(el: HTMLElement) {
  each(el, rowsOf(el), (r, k) => { const on = k > 0.5; r.toggleAttribute('data-on', on); r.style.opacity = on ? '' : '0.3'; });
}

/** Services, "Which one first?": the rows stand in the wrong order. One after the other is taken out and put where it belongs. */
export function sorted(el: HTMLElement) {
  const rows = [...el.children] as HTMLElement[], small = onPhone(), orders = [[3, 0, 5, 1, 4, 2]], moves: number[] = [];
  for (let i = 0; i < rows.length; i++) { const now = orders.at(-1)!, at = now.indexOf(i); if (at === i) continue; const next = now.filter((r) => r !== i); next.splice(i, 0, i); orders.push(next); moves.push(i); }
  let places: number[][] = [];
  const measure = () => {
    const high = rows.map((r) => r.offsetHeight), first = rows[0]!.offsetTop;
    places = orders.map((order) => { const top: number[] = []; let y = first; for (const r of order) { top[r] = y; y += high[r]!; } return top; });
  };
  measure();
  ScrollTrigger.addEventListener('refresh', measure);
  atEnd(() => { ScrollTrigger.removeEventListener('refresh', measure); rows.forEach((r) => { r.style.transform = ''; r.style.opacity = ''; }); });
  scrub(el, (p) => {
    const f = p * moves.length, s = Math.min(moves.length - 1, Math.floor(f)), k = f - s, go = soft(part(k, 0.3, 0.7)), out = Math.min(1, part(k, 0.05, 0.32), 1 - part(k, 0.68, 0.95));
    // When the last one has found its place, all of them can be read.
    const done = s === moves.length - 1 ? part(k, 0.6, 0.96) : 0;
    rows.forEach((r, i) => {
      const y = mix(places[s]![i]!, places[s + 1]![i]!, go) - places.at(-1)![i]!, mine = moves[s] === i;
      r.style.transform = p >= 1 ? '' : `translate(${(mine ? out * (small ? 5 : 7) : 0).toFixed(2)}%, ${y.toFixed(1)}px)`;
      // The one that moves is lifted out of the list, so no two lines are ever on top of each other.
      r.style.opacity = p >= 1 ? '' : mine ? (1 - out).toFixed(3) : i < (moves[s] ?? 0) ? '' : mix(0.45, 1, done).toFixed(3);
    });
  });
}

/** Home, "Where does it hurt?": every rule is broken. It heals, and there is the answer. */
export function mend(el: HTMLElement) {
  const rows = [...el.children] as HTMLElement[], steep = onPhone() ? 7 : 2.6;
  each(el, rows, (r, k) => {
    const [a, b] = all(r, '.half'), whole = settle(part(k, 0.1, 0.75)), off = 1 - whole, answer = r.querySelector<HTMLElement>('p')!, spark = r.querySelector<HTMLElement>('.spark')!, flash = part(k, 0.4, 0.55) * (1 - part(k, 0.55, 1));
    a!.style.transform = off < 0.001 ? '' : `translateX(${(-off * 1.5).toFixed(2)}%) rotate(${(off * steep).toFixed(3)}deg)`;
    b!.style.transform = off < 0.001 ? '' : `translateX(${(off * 1.5).toFixed(2)}%) rotate(${(off * steep).toFixed(3)}deg)`;
    spark.style.opacity = flash.toFixed(3);
    spark.style.transform = `scaleX(${mix(0.2, 1.6, part(k, 0.4, 1)).toFixed(3)})`;
    answer.style.opacity = k >= 1 ? '' : soft(part(k, 0.5, 0.9)).toFixed(3);
    dim(r, part(k, 0, 0.35), 0.4);
  });
}

/** Home, notes: the cards open like the cover of a book. */
export function books(el: HTMLElement) {
  const cards = all(el, '.card');
  each(el, cards, (c, k) => {
    const open = settle(k * 0.85);
    c.style.transformOrigin = '0 50%';
    c.style.transform = k >= 1 ? '' : `perspective(75rem) rotateY(${((1 - open) * -88).toFixed(2)}deg)`;
    c.style.opacity = k >= 1 ? '' : Math.min(1, open * 1.6).toFixed(3);
  });
}

/** Research: a pen draws a loop around the question, and does not quite close it. */
export function loop(el: HTMLElement) {
  const line = el.querySelector<SVGPathElement>('path')!;
  atEnd(() => trace(line, 1));
  scrub(el, (p) => trace(line, soft(p)));
}

/** Products, "Same moment, two points of view": two pictures of one sentence become one. */
export function converge(el: HTMLElement) {
  scrub(el, (p) => { const off = 1 - soft(p); el.style.setProperty('--off', off.toFixed(4)); });
  atEnd(() => el.style.removeProperty('--off'));
}

/** Blog, earlier notes: every line comes in on the carriage of a typewriter, click by click. */
export function carriage(el: HTMLElement) {
  const rows = [...el.children].map((li) => li.firstElementChild as HTMLElement), clicks = onPhone() ? 9 : 18;
  each(el, rows, (r, k) => {
    const at = k >= 1 ? 1 : Math.floor(part(k, 0, 0.92) * clicks) / clicks;
    r.style.translate = at >= 1 ? '' : `${((1 - at) * (onPhone() ? 5 : 62)).toFixed(2)}% 0`;
    r.style.opacity = at >= 1 ? '' : mix(0.2, 1, at).toFixed(3);
  });
}

/** Blog, the latest note: it is rolled out like a sheet of paper. */
export function unroll(el: HTMLElement) {
  const sheet = el.querySelector<HTMLElement>('a')!, roll = el.querySelector<HTMLElement>('.roll')!;
  atEnd(() => { sheet.style.clipPath = ''; roll.style.cssText = ''; });
  scrub(el, (p) => {
    const k = soft(p);
    sheet.style.clipPath = k >= 1 ? '' : `inset(-1rem -100vw ${((1 - k) * 100).toFixed(2)}% -1rem)`;
    roll.style.transform = `translateY(${(k * el.clientHeight).toFixed(1)}px) scaleY(${mix(1, 0.25, k).toFixed(3)})`;
    roll.style.opacity = (1 - part(k, 0.9, 1)).toFixed(3);
  });
}

/** Blog post, "Read next": the corner of the page lifts. */
export function peel(el: HTMLElement) {
  scrub(el, (p) => el.style.setProperty('--peel', settle(p * 0.6).toFixed(4)));
  atEnd(() => el.style.removeProperty('--peel'));
}

/** Zyren, "Nothing happens without you": the light starts at "you" and opens over the sentence. */
export function yours(el: HTMLElement) {
  const spot = () => {
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), box = el.getBoundingClientRect();
    for (let n = walk.nextNode() as Text | null; n; n = walk.nextNode() as Text | null) { const i = n.data.lastIndexOf('you'); if (i < 0) continue; const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 3); const b = r.getBoundingClientRect(); return { x: b.left + b.width / 2 - box.left, y: b.top + b.height / 2 - box.top, r: b.width }; }
    return { x: box.width / 2, y: box.height, r: 80 };
  };
  atEnd(() => { el.style.maskImage = ''; });
  scrub(el, (p) => {
    if (p >= 1) { el.style.maskImage = 'none'; return; }
    const s = spot(), r = mix(s.r * 0.62, el.clientWidth * 1.5, soft(part(p, 0.3, 1)));
    el.style.maskImage = `radial-gradient(circle at ${s.x.toFixed(0)}px ${s.y.toFixed(0)}px, #000 ${r.toFixed(0)}px, rgb(0 0 0 / 0.16) ${(r * 1.5).toFixed(0)}px)`;
  });
}

/** Automation, "How a project runs": somebody walks from step to step. */
export function footsteps(el: HTMLElement) {
  const prints = all(el, '.prints i'), steps = all(el, '.steps > *'), n = prints.length;
  atEnd(() => { prints.forEach((f) => { f.style.opacity = ''; }); steps.forEach((s) => { s.style.opacity = ''; }); });
  scrub(el, (p) => {
    const head = p * (n + 5);
    prints.forEach((f, i) => { const on = part(head, i, i + 0.6), old = part(head, i + 2, i + 6); f.style.opacity = (on * mix(1, 0.42, old)).toFixed(3); });
    steps.forEach((s, i) => dim(s, soft(part(p, i / steps.length - 0.02, i / steps.length + 0.14)), 0.2));
  });
}

/** Home, everything on one floor: nine blocks rise, one after the other. Pointing at a name lifts its block. */
export function ground(el: HTMLElement) {
  const blocks = all(el, '.block'), names = all(el, '[data-block]'), n = blocks.length, up = blocks.map(() => 0);
  blocks.forEach((b) => b.style.setProperty('--up', '0'));
  let chosen = -1, lit = 0;
  const choose = (i: number) => () => { chosen = i; el.toggleAttribute('data-chosen', i >= 0); names.forEach((a, k) => a.toggleAttribute('data-here', k === i)); }, off = choose(-1);
  const undo = names.map((a, i) => { const on = choose(i); a.addEventListener('pointerenter', on); a.addEventListener('focus', on); a.addEventListener('pointerleave', off); a.addEventListener('blur', off); return () => { a.removeEventListener('pointerenter', on); a.removeEventListener('focus', on); a.removeEventListener('pointerleave', off); a.removeEventListener('blur', off); }; });
  atEnd(() => { undo.forEach((f) => f()); off(); blocks.forEach((b) => b.style.removeProperty('--up')); names.forEach((a) => { a.dataset.lit = ''; }); });
  scrub(el, (p) => { lit = part(p, 0.04, 0.86) * n; names.forEach((a, i) => a.toggleAttribute('data-lit', lit > i + 0.35)); });
  // On a phone the names themselves are the blocks, and the drawing is not there.
  if (!onPhone()) alive(el, (_, dt) => blocks.forEach((b, i) => {
    const goal = settle(part(lit, i, i + 1)) * (chosen < 0 ? 0.55 : chosen === i ? 1 : 0.22);
    if (Math.abs(goal - up[i]!) < 0.0005) return;
    up[i] = up[i]! + (goal - up[i]!) * (1 - Math.exp(-dt * 8));
    b.style.setProperty('--up', up[i]!.toFixed(4));
  }));
}
