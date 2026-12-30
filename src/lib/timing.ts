/**
 * The one timing rule of the site. Every movement that the scroll drives asks here how far it has come, and so do Ayam and Zyren, so all of them always agree.
 *
 *   0 %          until the section and who acts in it can be seen, and until the section before has let go
 *   up to 12 %   while the section scrolls in
 *   12 to 100 %  while it holds: `position: sticky`, for about 70 % of the window, 50 % on phones (src/styles/timing.css)
 *   100 %        it lets go, and the next section begins at 0
 *
 * A section that holds is written <Hold name="…"> (src/components/Hold.astro), or has `data-time` itself when the words scroll past a picture that stays. What moves in a section
 * without a hold (a long section on a phone) begins when it can be seen completely and is over before it leaves. Everything follows from the scroll position alone, forwards and backwards.
 * `?debug=scroll` shows the names and numbers. docs/timing.md has the whole list.
 */

/** How much is played while a section comes in. */
export const ENTER = 0.12;
/** The least room between what has to be seen and the edge of the window, in pixels. */
const AIR = 10;

export interface Unit {
  /** Its place on the page never changes while it is scrolled through: the room around what holds, or the section. */
  el: HTMLElement;
  /** What holds still in it. Without one nothing does. */
  pin: HTMLElement | null;
  /** Without a hold: what has to be seen. */
  part: Element | null;
  name: string;
  /** How far, in pixels, the top of `el` is above the window when it begins, when it has come in, and when it is over. */
  from: number; enter: number; to: number;
  /** What has been played when it has come in. */
  share: number;
  /** How far below the top of the window it holds. */
  stick: number;
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Every unit found so far on this page, by the room or by the part. */
const units = new Map<Element, Unit>();
let probe: HTMLElement | null = null;
/** The window as it is while the bars of a phone are open. */
function windowHeight() {
  if (!probe?.isConnected) { probe = document.createElement('div'); probe.style.cssText = 'position:fixed;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none'; document.documentElement.append(probe); }
  return Math.min(innerHeight, probe.offsetHeight || innerHeight);
}
const headerHeight = () => document.querySelector<HTMLElement>('[data-header]')?.offsetHeight || 80;
/** How far something is below the top of `root`, wherever a movement has taken it for now. A drawing never moves as a whole, so there its place on the screen is enough. */
export function inside(node: Element, root: HTMLElement) {
  let el: HTMLElement | null = node instanceof HTMLElement ? node : null;
  let y = 0;
  for (let n = el; n && n !== root; n = n.offsetParent as HTMLElement | null) { y += n.offsetTop; if (!n.offsetParent || !root.contains(n.offsetParent)) { el = null; break; } }
  return el ? y : node.getBoundingClientRect().top - root.getBoundingClientRect().top;
}
const heightOf = (el: Element) => (el instanceof HTMLElement ? el.offsetHeight : el.getBoundingClientRect().height);
const shown = (el: Element) => el.getClientRects().length > 0;
const list = (root: Element, selector: string) => [...root.querySelectorAll<HTMLElement>(selector)].filter(shown);
/** From the first to the last of them, below the top of `root`. */
function reach(root: HTMLElement, all: HTMLElement[]) {
  let top = Infinity, bottom = -Infinity;
  for (const el of all) { const y = inside(el, root); top = Math.min(top, y); bottom = Math.max(bottom, y + heightOf(el)); }
  return all.length ? { top, bottom } : null;
}

/** The element around `el` that holds still in this layout, if there is one. */
function holdAround(el: Element): Unit | null {
  for (let room = el.closest<HTMLElement>('[data-time]'); room; room = room.parentElement?.closest<HTMLElement>('[data-time]') ?? null) {
    const pin = room.matches('.hold') ? (room.firstElementChild as HTMLElement) : room.querySelector<HTMLElement>('[data-hold]');
    if (!pin || getComputedStyle(pin).position !== 'sticky' || room.offsetHeight - pin.offsetHeight < 8) continue;
    let unit = units.get(room);
    if (!unit) { units.set(room, (unit = { el: room, pin, part: null, name: room.dataset.time!, from: 0, enter: 0, to: 1, share: 0, stick: 0 })); place(unit); }
    return unit;
  }
  return null;
}
/** The unit that says how far `el` has come. `alone`: it does not wait for the hold around it, because on a phone it passes long before. */
export function unitOf(node: Element, name = '', alone = false): Unit {
  const hold = alone ? null : holdAround(node);
  if (hold) return hold;
  let unit = units.get(node);
  if (!unit) { units.set(node, (unit = { el: holdAround(node)?.el ?? node.closest<HTMLElement>('section') ?? (node as HTMLElement), pin: null, part: node, name, from: 0, enter: 0, to: 1, share: 0, stick: 0 })); place(unit); }
  return unit;
}

/** Works out when a unit begins, has come in, and is over. */
function place(unit: Unit) {
  const H = windowHeight(), head = headerHeight(), { el, pin, part } = unit, home = el.getBoundingClientRect().top + scrollY;
  if (pin) {
    const high = pin.offsetHeight, room = el.offsetHeight - high, wrapped = el.matches('.hold');
    const words = reach(pin, list(pin, 'h1, h2, h3, p, a, button, .mark, [data-picture], [data-seq]').filter((e) => e !== pin && (e.matches('.mark, [data-words]') || !e.closest('[aria-hidden="true"]')))) ?? { top: 0, bottom: high };
    const named = list(pin, '[data-focus]'), people = list(pin, '.mark.figure'), pictures = list(pin, '[data-picture], [data-seq], .mark').filter((e) => e !== pin && !(e.closest('[aria-hidden="true"]') && !e.matches('.mark'))), focus = reach(pin, named.length ? named : people.length ? [...people, ...pictures.filter((e) => e.matches('[data-seq], [data-picture]'))] : pictures) ?? words, act = reach(pin, people), free = H - head - 2 * AIR;
    const keep = act && act.bottom - act.top <= free && focus.bottom - focus.top > free ? head + AIR - act.top : -Infinity;
    if (wrapped) {
      // Its top reaches the header. If it is higher than the window, it holds where its words and its picture fit, or as soon as the picture can be seen completely.
      // On a phone held sideways not even that fits. Then whoever acts stays in view, and the rest of the picture follows below.
      const least = head + AIR - words.top, most = H - AIR - words.bottom, wish = high <= H - head ? head : high <= H + 1 ? H - high : (least + most) / 2;
      unit.stick = Math.round(Math.min(home, least <= most ? clamp(wish, least, most) : Math.min(least, Math.max(H - AIR - focus.bottom, keep))));
      el.style.setProperty('--stick', `${unit.stick}px`);
    } else unit.stick = parseFloat(getComputedStyle(pin).top) || 0;
    const { stick } = unit, who = act ?? focus, tall = keep > H - AIR - focus.bottom ? 0 : Math.max(0, focus.bottom - focus.top - free);
    // What is higher than the window begins while it still scrolls, as soon as its top is under the header.
    unit.enter = -stick - (wrapped ? tall : 0);
    unit.to = -stick + room;
    unit.share = Number(el.dataset.enter ?? ENTER);
    // It begins when more than half of who acts can be seen.
    unit.from = unit.enter - clamp(H - stick - who.top - 0.6 * (who.bottom - who.top), 0.06 * H, 0.5 * H);
  } else {
    // In a section that holds it has its time before the hold, or after it when it cannot be seen earlier.
    const hold = units.get(el), held = hold?.pin && hold.pin !== part && hold.pin.contains(part) ? hold : null, below = held ? inside(part!, held.pin!) : 0, late = held && below + heightOf(part!) + AIR - H > -held.stick - 0.15 * H;
    const top = held ? below + (late ? el.offsetHeight - held.pin!.offsetHeight : 0) : part === el ? 0 : inside(part!, el), high = heightOf(part!), long = clamp(H - head - high - 2 * AIR, 0.3 * H, 0.45 * H), last = Math.max(top - head - AIR, top + high + AIR - H);
    unit.enter = Math.min(top + high + AIR - H, last - long);
    unit.to = Math.min(unit.enter + long, last, held && !late ? -held.stick : Infinity);
    unit.share = ENTER;
    unit.from = Math.min(unit.enter - 0.05 * H, top + 0.6 * high - H);
  }
  // Nothing begins before the page can be scrolled, and nothing ends after its end.
  const most = document.documentElement.scrollHeight - innerHeight - home;
  unit.to = Math.min(unit.to, Math.max(most, unit.enter + 1));
  if (unit.enter <= 1 - home) { unit.from = unit.enter = -home; unit.share = 0; }
  else unit.from = Math.max(unit.from, -home);
}
/** Works out every unit again, in the order of the page: a section never begins before the one above has let go, or while somebody who acts in it can still be seen up there. */
export function measure() {
  document.querySelectorAll('[data-time]').forEach(holdAround);
  const all = [...units.values()].filter((u) => u.el.isConnected && shown(u.part ?? u.el)), head = headerHeight();
  // The holds first: what has its own time in one of them asks where it stands.
  all.filter((u) => u.pin).forEach(place);
  all.filter((u) => !u.pin).forEach(place);
  const at = new Map(all.map((u) => [u, u.el.getBoundingClientRect().top + scrollY]));
  const holds = all.filter((u) => u.pin).sort((a, b) => at.get(a)! + a.enter - at.get(b)! - b.enter);
  let free = 0;
  const gone = new Map<string, number>();
  for (const u of holds) {
    const home = at.get(u)!, people = list(u.pin!, '.mark.figure');
    let from = free;
    for (const m of people) if (m.dataset.after === undefined) from = Math.max(from, gone.get(m.dataset.actor!) ?? 0);
    later(u, from - home);
    free = home + u.to;
    for (const m of people) gone.set(m.dataset.actor!, home + u.to + u.stick + inside(m, u.pin!) + m.offsetHeight - head);
  }
}
/** Begins later, but never so late that nothing is left of the way in. */
function later(unit: Unit, from: number) {
  unit.from = Math.min(Math.max(unit.from, from), unit.enter);
  if (unit.enter - unit.from < 8) { unit.from = unit.enter; unit.share = 0; }
}
/** How far it has come, 0 to 1. */
export function shareOf(unit: Unit) {
  const y = -unit.el.getBoundingClientRect().top, { from, enter, to, share } = unit;
  return y <= from ? 0 : y < enter ? (share * (y - from)) / (enter - from) : y < to ? share + ((1 - share) * (y - enter)) / (to - enter) : 1;
}
/** Where on the page it begins (`from`), has come in (`enter`) and is over (`to`), as a scroll position. */
export const spotOf = (unit: Unit, when: 'from' | 'enter' | 'to') => unit.el.getBoundingClientRect().top + scrollY + unit[when];
/** Where something stands on the page while nothing holds: its height below the top of the page. */
export function topOf(el: Element) {
  const hold = holdAround(el);
  if (hold?.pin?.contains(el)) return hold.el.getBoundingClientRect().top + scrollY + inside(el, hold.pin);
  const section = el.closest<HTMLElement>('section') ?? document.body;
  return section.getBoundingClientRect().top + scrollY + (section === el ? 0 : inside(el, section));
}
/** The section that holds around something, if there is one, and the one that has to let go before it. */
export const holdOf = holdAround;
export const everyUnit = () => [...units.values()];
/** Another page, or another layout. */
export function forget() { units.forEach((u) => u.el.style.removeProperty('--stick')); units.clear(); }
