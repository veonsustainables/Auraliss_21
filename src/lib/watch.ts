/** What Ayam and Zyren do on the page, by name, beside the sections in timing.ts. Read by the debug mode (`?debug=scroll`, src/motion/debug.ts) and by qa/timing.mjs. */
export interface Watched {
  name: string;
  /** The text it belongs to, or their place. */
  el: Element;
  /** Where on the page it begins, for the order of the list. */
  top?: () => number;
  /** How far it has come, 0 to 1. */
  progress: () => number;
}
export const watched = new Set<Watched>();
export function watch(one: Watched) { watched.add(one); return () => { watched.delete(one); }; }
