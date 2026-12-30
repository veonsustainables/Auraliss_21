/** Zyren's walk through a decision, and the soft way every value goes to its goal. How far the scroll has brought something is in timing.ts. */
import gsap from 'gsap';
import { walkWay } from '../data/moments';
import { shareOf, unitOf } from './timing';

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** A walk with a soft start and a soft end, and an even pace between them. 0 to 1. */
const glide = (v: number, e = 0.22) => { const t = clamp(v); return (t < e ? (t * t) / (2 * e) : t > 1 - e ? 1 - e - (1 - t) ** 2 / (2 * e) : t - e / 2) / (1 - e); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Where Zyren is on her way through the decision, as a share of the picture. */
export function wayAt(p: number) {
  const t = p * walkWay.ends, [one, two] = walkWay.legs;
  return t < two.at ? mix(walkWay.from, one.to, glide((t - one.at) / one.over)) : mix(one.to, two.to, glide((t - two.at) / two.over));
}

/** Where the eye rests, as a share of the window height. */
export const LINE = 0.5;


interface Pace { value: number; speed: number; frame: number }
const paces = new WeakMap<Element, Pace>();
/**
 * How far Zyren's walk has come. It follows the scroll softly, a sixth of a second behind it, however fast the page goes.
 * The points on the floor and Zyren both read this number, so the light is always where she is. It moves on once a frame, whoever asks first.
 */
export function paced(track: Element) {
  const goal = shareOf(unitOf(track)), frame = gsap.ticker.frame, box = track.getBoundingClientRect();
  let q = paces.get(track);
  if (!q) paces.set(track, (q = { value: goal, speed: 0, frame }));
  // Out of sight she is simply where the scroll says.
  if (box.top > innerHeight * 0.98 || box.bottom < 0) { q.value = goal; q.speed = 0; q.frame = frame; return goal; }
  if (q.frame === frame) return q.value;
  q.frame = frame;
  [q.value, q.speed] = ease(q.value, q.speed, goal, 16, clamp(gsap.ticker.deltaRatio(60) / 60, 0.001, 0.05));
  return q.value;
}

/** One step of a movement that starts and ends softly, never goes past its goal and never faster than `most`. Gives the new value and the new speed. */
export function ease(value: number, speed: number, goal: number, quick: number, dt: number, most = Infinity): [number, number] {
  const off = value - goal, push = (speed + quick * off) * dt, fade = Math.exp(-quick * dt), v = clamp((speed - quick * push) * fade, -most, most), at = goal + (off + push) * fade;
  // Slower than it would like to go: then only as far as the pace allows.
  return Math.abs(at - value) > most * dt ? [value + Math.sign(at - value) * most * dt, Math.sign(at - value) * most] : [at, v];
}
