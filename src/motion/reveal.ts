/**
 * One way of appearing for the whole site.
 *   data-reveal   headings: each line rises out of a soft mask
 *   data-rise     everything else: a short lift and fade. data-rise="children" staggers the children
 *   data-depth    comes to its place from a little further down than its neighbours. The number is a share of the screen height
 *
 * What the first screen shows appears when the page opens. Everything further down comes in with the scroll and is there before its section holds,
 * so the words can be read while something happens beside them. Nothing runs by itself, and nothing begins before the section above has let go (src/lib/timing.ts).
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { everyUnit, holdOf, spotOf, topOf } from '../lib/timing';
import { ease, phone, time } from './tokens';

gsap.registerPlugin(ScrollTrigger, SplitText);

/** From where to where something comes in, as scroll positions: from the lower edge of the window up to a quarter of its height, or until its section holds. */
function way(el: Element): [number, number] {
  const H = innerHeight, top = topOf(el), hold = holdOf(el), before = Math.max(0, ...everyUnit().filter((u) => u.pin && u !== hold && !u.el.contains(el)).map((u) => spotOf(u, 'to')).filter((y) => y < top));
  const to = Math.min(top - H * 0.74, hold ? spotOf(hold, 'enter') - 2 : Infinity, document.documentElement.scrollHeight - H - 2), from = Math.min(top - H * 0.97, to - H * 0.12);
  return [Math.min(Math.max(from, before), to - 24), to];
}
const scroll = (el: Element) => ({ trigger: el, start: () => way(el)[0], end: () => way(el)[1], scrub: true });

export function reveal() {
  const opening = (el: Element) => el.getBoundingClientRect().top + scrollY < innerHeight;
  gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
    const first = opening(el);
    SplitText.create(el, {
      type: 'lines', mask: 'lines', autoSplit: true,
      onSplit: (split) => {
        gsap.set(el, { opacity: 1, animation: 'none' });
        // Room inside each mask for the tails of letters such as y and g.
        gsap.set(split.masks, { paddingBottom: '0.24em', marginBottom: '-0.24em' });
        return first
          ? gsap.from(split.lines, { yPercent: 118, duration: time.reveal, ease: ease.settle, stagger: 0.1, delay: Number(el.dataset.reveal || 0) })
          : gsap.from(split.lines, { yPercent: 118, duration: 1, ease: 'power2.out', stagger: 0.18, scrollTrigger: scroll(el) });
      },
    });
  });
  gsap.utils.toArray<HTMLElement>('[data-rise]').forEach((el) => {
    const group = el.dataset.rise === 'children', targets = group ? [...el.children] : el;
    gsap.set(el, { animation: 'none' });
    if (group) gsap.set(el, { opacity: 1 });
    // The waits belong to the opening of a page.
    if (opening(el)) gsap.fromTo(targets, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: time.reveal, ease: ease.settle, stagger: 0.1, delay: group ? 0 : Number(el.dataset.rise || 0.12), clearProps: 'transform' });
    else gsap.fromTo(targets, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, ease: 'power2.out', stagger: 0.25, scrollTrigger: scroll(el) });
  });
  gsap.matchMedia().add(`not all and ${phone}`, () => {
    gsap.utils.toArray<HTMLElement>('[data-depth]').forEach((el) => {
      const far = () => Number(el.dataset.depth) * innerHeight;
      if (Number(el.dataset.depth)) gsap.fromTo(el, { y: far }, { y: 0, ease: 'none', scrollTrigger: { ...scroll(el.parentElement!), invalidateOnRefresh: true } });
    });
  });
}
