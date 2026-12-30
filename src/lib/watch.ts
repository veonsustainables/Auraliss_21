/** Everything on the page that the scroll moves, by name. Read by the debug mode (`?debug=scroll`, src/motion/debug.ts) and by qa/timing.mjs. */
export interface Watched {
  name: string;
  /** What moves, or the section it is in. */
  el: Element;
  /** How far it has come, 0 to 1. */
  progress: () => number;
}
export const watched = new Set<Watched>();
export function watch(one: Watched) { watched.add(one); return () => { watched.delete(one); }; }
