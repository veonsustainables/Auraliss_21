/**
 * Scenes with steps: the picture stays in view while the text scrolls past at its normal speed. The step whose turn it is lights up, in both directions.
 * Whose turn it is follows from how far the scene has come (src/lib/timing.ts), so the words and what happens beside them always belong together.
 */
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { holdOf, shareOf, spotOf } from '../lib/timing';

export function scenes() {
  document.querySelectorAll<HTMLElement>('.shot [data-steps]').forEach((list) => {
    const steps = [...list.children] as HTMLElement[], shot = list.closest<HTMLElement>('.shot')!;
    // At the top of a page the first words are there from the beginning and the last ones when it is over. Further down every text has the same share, and words before the steps count as one more.
    const opening = shot.matches('.opening'), before = shot.querySelector('.shot__intro') ? 1 : 0;
    let active = -2;
    const find = () => {
      const unit = holdOf(list);
      if (!unit) return;
      const p = shareOf(unit), i = opening ? Math.round(p * (steps.length - 1)) : Math.min(steps.length - 1, Math.floor(p * (steps.length + before)) - before);
      if (i !== active) { active = i; steps.forEach((step, k) => step.toggleAttribute('data-active', k === i)); }
    };
    const spot = (when: 'from' | 'to') => () => { const unit = holdOf(list); return unit ? spotOf(unit, when) : 0; };
    ScrollTrigger.create({ trigger: shot, start: spot('from'), end: spot('to'), onUpdate: find, onRefresh: find, onToggle: find });
    find();
  });
}
