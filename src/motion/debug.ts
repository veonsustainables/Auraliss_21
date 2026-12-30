/**
 * Shows how far the scroll has moved every section: `?debug=scroll` at the end of an address. Off by default, and nobody else ever loads this file.
 * A list at the edge of the window has the name of each animated section and its progress. The one that is on the screen is bright. ScrollTrigger draws its own marks
 * where everything begins and ends. The mode stays on while you go from page to page.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { everyUnit, shareOf, spotOf } from '../lib/timing';
import { watched } from '../lib/watch';

let box: HTMLElement | null = null;

/** Called before a page builds its triggers, so that all of them are drawn. */
export function debug() {
  ScrollTrigger.defaults({ markers: { startColor: '#2cddcb', endColor: '#ffffff', fontSize: '12px', indent: 120 } });
  if (box) return;
  box = Object.assign(document.createElement('div'), { className: 'scroll-debug' });
  box.setAttribute('aria-hidden', 'true');
  box.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:60;padding:8px 10px;max-height:70vh;overflow:hidden;font:12px/1.45 ui-monospace,monospace;color:#fff;background:rgb(0 0 0/.86);box-shadow:inset 0 0 0 1px #2cddcb;pointer-events:none;white-space:pre';
  document.documentElement.append(box);
  let old = '';
  gsap.ticker.add(() => {
    const on = (el: Element) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.height > 0; };
    const units = everyUnit().map((u) => ({ name: u.name + (u.pin ? '' : '  (no hold)'), p: shareOf(u), top: spotOf(u, 'enter'), on: on(u.pin ?? u.part ?? u.el) })), acts = [...watched].map((w) => ({ name: `   ${w.name}`, p: w.progress(), top: w.top?.() ?? 0, on: on(w.el) }));
    const rows = [...units, ...acts].sort((a, b) => a.top - b.top);
    const text = rows.map((r) => `${r.on ? '<b style="color:#2cddcb">' : '<b style="font-weight:400;opacity:.55">'}${`${Math.round(r.p * 100)}%`.padStart(4)}  ${r.name}</b>`).join('\n');
    if (box && text !== old) box.innerHTML = old = text;
  });
}
