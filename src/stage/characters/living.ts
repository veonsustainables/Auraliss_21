/**
 * What Ayam and Zyren have in common: where they stand, how they get there, and how one action turns into the next.
 *
 * Where: beside the block of text that is being read, in the place the layout keeps for them (src/components/Figure.astro). They scroll with it.
 * What: one action for each block (src/data/moments.ts), spread over the time the block is on the screen.
 * How: the scroll never sets a pose or a position. It only says which one is wanted. Every value then goes there by itself, softly and at a natural pace,
 * and there is only one thing that moves it. So a fast scroll cannot tear a movement, and after a long jump only the action of the block that is on the screen is seen.
 *
 * On top of that lies a small layer that never touches the rest: breathing, blinking, eyes that follow the mouse or a finger,
 * and clothes and jelly that swing after what has moved. When the scroll stops, only this layer goes on.
 */
import { Group, Mesh, PlaneGeometry, ShaderMaterial, AdditiveBlending } from 'three';
import type { Key, Moment } from '../../data/moments';
import { ease, LINE, paced, trackOf, wayAt } from '../../lib/moment';
import { watch } from '../../lib/watch';
import { Actor, type Block, type MarkData, type View } from '../actor';
import type { ActorName } from '../score';
import { clamp, follow, mix } from '../shared/motion';
import type { BodyLook } from './look';

/** 0 at a, 1 at b, soft at both ends. Also works when a is larger than b. */
export const ramp = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/** How far the lids are down, `t` seconds after a blink began: quick to close, slower to open. */
export const lids = (t: number) => (t < 0 ? 0 : t < 0.075 ? ramp(0, 0.075, t) : t < 0.11 ? 1 : 1 - ramp(0.11, 0.29, t));

/** A pose on its way to another one: the two keys, and how far it is from the first to the second. */
export interface Wish { yaw: number; look: [number, number]; tilt: number; nod: number; up: number; x: number; z: number; a: Full; b: Full; k: number }
type Full = Required<Omit<Key, 'at'>> & { at: number };
const plays = new WeakMap<Moment, Full[]>();
/** Every key with everything in it, so that nothing has to be looked up in the ones before. */
function keysOf(moment: Moment) {
  let all = plays.get(moment);
  if (!all) {
    let last: Full = { at: 0, yaw: 0, look: [0, 0], pose: 'rest', face: 'smirk', tilt: 0, nod: 0, up: 0, x: 0, z: 0 };
    all = moment.keys.map((k) => (last = { ...last, ...k }));
    plays.set(moment, all);
  }
  return all;
}
function wishOf(moment: Moment, p: number): Wish {
  const all = keysOf(moment), i = Math.max(0, all.findLastIndex((k) => k.at <= p)), a = all[i]!, b = all[Math.min(i + 1, all.length - 1)]!, k = b.at > a.at ? ramp(a.at, b.at, p) : 0, m = (n: 'yaw' | 'tilt' | 'nod' | 'up' | 'x' | 'z') => mix(a[n], b[n], k);
  return { yaw: m('yaw'), look: [mix(a.look[0], b.look[0], k), mix(a.look[1], b.look[1], k)], tilt: m('tilt'), nod: m('nod'), up: m('up'), x: m('x'), z: m('z'), a, b, k };
}
/** A row of values that go to their goals together, softly, and never past them. Half a second after a goal has changed they are there. */
export class Follow {
  readonly speed: Float32Array;
  constructor(readonly at: Float32Array, private quick: Float32Array | number) { this.speed = new Float32Array(at.length); }
  to(goal: Float32Array, dt: number, there: boolean) {
    const { at, speed, quick } = this;
    if (there) { at.set(goal); speed.fill(0); return; }
    if (dt <= 0) return;
    for (let i = 0; i < at.length; i++) { const [v, s] = ease(at[i]!, speed[i]!, goal[i]!, typeof quick === 'number' ? quick : quick[i]!, dt); at[i] = v; speed[i] = s; }
  }
}

/** Blinks now and then, never twice in the same rhythm, and when the face changes. A blink always ends by itself, so the eyes are open again whenever the scroll stops. */
class Blink {
  private left = 1.6; private since = 9; private seed: number;
  constructor(seed: number) { this.seed = seed; }
  now() { if (this.since > 0.3) this.since = 0; }
  step(dt: number) {
    this.since += dt; this.left -= dt;
    if (this.left < 0) { this.seed = (this.seed * 16807) % 2147483647; this.left = 2.2 + (this.seed / 2147483647) * 3.6; this.since = 0; }
    return lids(this.since);
  }
}

/** At most this much is added to the head for the mouse: together less than 10 degrees. */
const HEAD_X = (8.2 * Math.PI) / 180, HEAD_Y = (5 * Math.PI) / 180;

/** Their pace in metres a second: across the page, and toward you. A brisk walk. */
const PACE = { x: 2.7, z: 2.2 };
/** Another block takes over only when it is nearer by this much of the window, so that nothing flips back and forth between two. */
const MARGIN = 0.06;
/** While the page rushes past faster than this, in windows a second, they stay with what they are doing. The next action is the one of the block where the page comes to rest. */
const RUSH = 1.5;
/** Whoever stands higher than this is behind the header, and free to stand beside the next words. In pixels, see `--header-h`. */
const HEADER = 78, HEADER_SMALL = 58;
/** They step in when their feet are between these two heights of the window, seen from the top. */
const STEP_IN = [0.42, 1.6] as const;

interface Spot { x: number; y: number; scale: number }

export abstract class Living extends Actor {
  /** Everything that turns and walks, in metres. */
  readonly body3 = new Group();
  protected readonly pool;
  /** Every value of the picture shown now. */
  protected abstract readonly now: Float32Array;
  /** For tests: what is shown, and how far its block has passed (0 to 1). */
  readonly shown = { moment: null as Moment | null, block: null as Block | null, far: 0 };
  /** Where they are across the page, in pixels from the left edge of the window or of the picture they walk through, how far toward you in metres, and how fast that changes, in metres a second. */
  protected readonly at = { x: 0, z: 0, vx: 0, vz: 0, edge: 0, deep: 0, left: 0, walks: false };
  /** They have stepped up to their place. */
  private came = false;
  private size = { W: 0, H: 0 };
  /** The page has just changed. */
  private first = true;
  /**
   * The small layer on top. `still`: it is switched off, for pictures and comparisons. `jump`: they have just appeared, so nothing swings after them.
   * `gust`: how fast the page is scrolled, 0 to 1. `on`: how much the mouse counts. `eyeX` and `eyeY` go from -1 to 1, `headX` and `headY` are angles, `shut` closes the lids.
   */
  readonly live = { still: true, dt: 0, time: 0, jump: true, gust: 0, on: 0, eyeX: 0, eyeY: 0, headX: 0, headY: 0, shut: 0 };
  private blink: Blink;

  constructor(name: ActorName, readonly look: BodyLook, height: number, width: number, pool: string) {
    super(name, [look], height, width);
    this.pool = lightPool(pool);
    this.root.add(this.body3, this.pool);
    this.blink = new Blink(name.length * 7919);
  }
  /** Moves every value a little further toward what is wanted. `there`: at once. */
  protected abstract act(wish: Wish, p: number, dt: number, there: boolean): void;
  /** Shows the values in `now`, and the small layer on top of them. */
  protected abstract show(moment: Moment, view: View): void;

  override setMarks(marks: MarkData[]) {
    super.setMarks(marks); this.first = true; this.shown.block = null;
    this.unwatch.forEach((f) => f());
    this.unwatch = this.blocks.map((b) => watch({ name: `${this.name} ${b.el.dataset.act ?? b.el.closest<HTMLElement>('section')?.dataset.act ?? ''}`, el: b.el, progress: () => this.passed(b, innerHeight) }));
  }
  private unwatch: (() => void)[] = [];

  /* ---------- which block ---------- */

  /** How far a block is from being read, in pixels: 0 while the reading line is in it. */
  private away(block: Block, H: number) {
    const r = block.el.getBoundingClientRect(), line = H * LINE;
    if (block.span) {
      // Texts that take turns in a section that holds still. The scroll says whose turn it is.
      const t = block.track!.getBoundingClientRect(), far = Math.max(0, t.top - line, line - t.bottom), p = trackOf(block.track!), [a, b] = block.span;
      return far + Math.max(0, a - p, p - b) * H * 2 + (p >= a && p <= b ? 0 : 1);
    }
    return Math.max(0, r.top - line, line - r.bottom);
  }
  /** How far the block has passed: 0 when it begins to count, 1 when the next one does. At the top and at the end of the page the way is shorter. */
  private passed(block: Block, H: number) {
    if (block.track && !block.span) return paced(block.track);
    if (block.span) { const [a, b] = block.span; return clamp((trackOf(block.track!) - a) / (b - a)); }
    const line = H * LINE, r = block.el.getBoundingClientRect(), all = this.blocks, i = all.indexOf(block), box = (b: Block | undefined) => b && (b.track ?? b.el).getBoundingClientRect(), before = box(all[i - 1]), after = box(all[i + 1]);
    const from = Math.min(H * 0.92, before ? line + Math.max(0, r.top - before.bottom) / 2 : H, r.top + scrollY), to = Math.max(H * 0.08, after ? line - Math.max(0, after.top - r.bottom) / 2 : 0, r.bottom - Math.max(0, document.documentElement.scrollHeight - innerHeight - scrollY));
    return clamp((from - r.top) / Math.max(1, from - to + r.height));
  }
  private get blocks() { return this.marks.flatMap((m) => m.blocks); }

  /* ---------- where ---------- */

  private spotOf(mark: MarkData): Spot { const r = mark.el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.bottom, scale: r.height / this.height }; }
  /** The next place goes on where this one ends (`data-after`). On phones the words are between the two, so they would have to walk through them. */
  private next(mark: MarkData, small: boolean, step: 1 | -1) { const other = this.marks[this.marks.indexOf(mark) + step]; return !small && other && (step > 0 ? other : mark).after ? other : undefined; }
  /** Between two such places they stay on the floor in front of you, and cross over while the words go on. */
  private standing(mark: MarkData, small: boolean): Spot {
    const here = this.spotOf(mark), rest = (m: MarkData, s: Spot) => s.y - m.hold.getBoundingClientRect().top, between = (a: MarkData, sa: Spot, b: MarkData, sb: Spot): Spot => {
      const from = rest(a, sa), to = b.holds ? rest(b, sb) : from, t = clamp((from - sa.y) / Math.max(1, sb.y - sa.y + from - to)), k = ramp(0.06, 0.94, t);
      return { x: mix(sa.x, sb.x, k), y: t >= 1 ? sb.y : t <= 0 ? sa.y : mix(from, to, t), scale: mix(sa.scale, sb.scale, k) };
    };
    const after = this.next(mark, small, 1), before = this.next(mark, small, -1);
    if (after && here.y < rest(mark, here) - 0.5) return between(mark, here, after, this.spotOf(after));
    if (before) { const s = this.spotOf(before); if (!mark.holds || here.y > rest(mark, here) + 0.5) return between(before, s, mark, here); }
    return here;
  }

  update(view: View) {
    const { W, H, narrow: small } = view, live = this.live, shown = this.shown, dt = view.dt, still = view.still || this.marks.some((m) => m.at !== undefined), fast = Math.abs(view.flow) > H * 3 * Math.max(dt, 0.004) || Math.abs(view.flow) > H * 0.5;
    /* They are never in two places. Who is still in the window stays with the text there, and the next place waits until then. */
    const seen = (m: MarkData) => { const r = m.el.getBoundingClientRect(); return r.height > 0 && r.bottom > (small ? HEADER_SMALL : HEADER) && r.top < H * 0.99; }, near = (m: MarkData): MarkData[] => [this.next(m, small, -1), m, this.next(m, small, 1)].filter((n) => !!n);
    const mine = this.mark && near(this.mark).some(seen) ? near(this.mark) : null, places = mine ?? this.marks.filter(seen);
    let block: Block | null = null, best = Infinity;
    for (const m of places) for (const b of m.blocks) { const d = this.away(b, H) + (b === shown.block ? -MARGIN * H : 0); if (d < best) { best = d; block = b; } }
    const rush = !still && !!mine && !!shown.block && Math.abs(view.flow) > H * RUSH * Math.max(dt, 0.004) && mine.some((m) => m.blocks.includes(shown.block!));
    if (rush) block = shown.block;
    const mark = block && places.find((m) => m.blocks.includes(block!))!;
    if (!mark || !block) { this.mark = null; shown.block = null; this.came = false; this.first = false; this.present(false); return; }

    /* Where they should stand now, and whether they have just come. */
    const spot = this.standing(mark, small), arrives = !mine, ready = still || this.first || fast, inside = spot.y > H * STEP_IN[0] && spot.y < H * STEP_IN[1], edge = mark.from !== 'back' && !small;
    if (arrives) { this.came = ready; if (edge && !this.came && !inside) { this.mark = null; shown.block = null; this.present(false); return; } }
    if (ready || inside) this.came = true;
    this.mark = mark;
    this.present(true);

    const moment = block.moment, p = mark.at ?? (rush && !(block.track && !block.span) ? shown.far : this.passed(block, H)), wish = wishOf(moment, p), at = this.at, box = moment.walks ? mark.el.getBoundingClientRect() : null, left = box?.left ?? 0;
    live.still = still;
    if (block !== shown.block && !arrives && !still) this.blink.now();
    Object.assign(shown, { moment, block, far: p });
    if (!still) {
      live.jump = arrives; live.dt = dt; live.time = view.time;
      live.gust += (clamp(Math.abs(view.flow) / Math.max(dt, 0.004) / (H * 3.2)) - live.gust) * follow(live.gust > 0.02 ? 5 : 9, dt);
      live.shut = this.blink.step(dt);
    }

    /* The way there. */
    this.scale = spot.scale;
    // On a phone a block passes in less than half the scroll, so they go less than half as far in it and are there just as soon.
    const k = spot.scale, far = small ? 0.4 : 1, goalX = (box ? wayAt(p) * box.width : spot.x) + wish.x * far * k, goalZ = wish.z * far - (this.came ? 0 : 0.6), resized = this.size.W !== W || this.size.H !== H;
    this.size = { W, H };
    if (still || arrives) {
      const outside = (this.width * k) / 2 + 30;
      at.x = still || ready || !edge ? goalX : mark.from === 'left' ? -outside : W + outside;
      at.z = goalZ; at.vx = at.vz = 0;
    } else if (resized) { at.x = goalX; at.vx = 0; }
    else if (dt > 0) {
      // The walk already has its own pace. Here only the rest is taken out of it.
      const [x, vx] = ease(at.x, at.vx * k, goalX, box ? 30 : 11.5, dt, PACE.x * k * (box ? 2 : 1)), [z, vz] = ease(at.z, at.vz, goalZ, 11.5, dt, PACE.z);
      at.x = x; at.vx = vx / k; at.z = z; at.vz = vz;
    }
    at.edge = goalX - at.x; at.deep = goalZ - at.z; at.left = left; at.walks = !!box;
    this.floor = H / 2 - spot.y;
    this.spot.set(left + at.x - W / 2, this.floor, 0);
    this.act(wish, p, dt, still || arrives);
    this.light(view, view.time);
    this.show(moment, view);
    this.first = false;
    this.ground(H, (mark.section as HTMLElement).dataset.ground === 'light');
  }

  /**
   * Eyes and head on the mouse or the finger. `x`, `high`: the middle of the face, in metres from the place he or she stands on. `yaw`: which way it is turned.
   * What comes out is how far the eyes and the head go, seen from that face: whoever has turned to the left has to look to the right to meet a mouse in the middle.
   */
  protected watch(view: View, x: number, high: number, yaw: number) {
    const live = this.live, { aim, dt } = view;
    if (live.still) return;
    const far = view.H * 0.6, side = Math.atan2(aim.x - view.W / 2 - (this.spot.x + x * this.scale), far), up = Math.atan2(view.H / 2 - aim.y - (this.floor + high * this.scale), far), off = Math.atan2(Math.sin(side - yaw), Math.cos(side - yaw));
    // Someone who has turned far to one side still needs room to look both ways, so the turn counts only in part.
    const turned = Math.atan2(Math.sin(yaw), Math.cos(yaw)), way = Math.abs(off) > 1.7 ? off : side - turned * 0.5;
    // With the back to the mouse there is nothing to see.
    const seen = 1 - ramp(1.7, 2.3, Math.abs(off)), eyes = live.jump && live.on < 0.02 ? 1 : follow(11, dt), head = live.jump && live.on < 0.02 ? 1 : follow(5, dt), soft = (v: number, w: number) => v / Math.sqrt(v * v + w * w);
    live.on += (aim.on * seen - live.on) * follow(aim.on ? 7 : 3.4, dt);
    live.eyeX += (soft(way, 0.42) - live.eyeX) * eyes;
    live.eyeY += (soft(up, 0.26) - live.eyeY) * eyes;
    live.headX += (HEAD_X * soft(off, 0.6) * aim.on * seen - live.headX) * head;
    live.headY += (HEAD_Y * soft(up, 0.4) * aim.on * seen - live.headY) * head;
  }

  /** The light of this place on the page. */
  private light({ air, day, W, H, ratio }: View, second: number) {
    const u = this.look;
    u.uTime.value = second;
    u.uPixels.value = ratio;
    u.uDay.value = day;
    u.uKey.value = clamp(0.5 + air.key * 0.5, 0.7, 1.15);
    u.uRim.value = clamp(air.rim, 0.75, 1.15);
    // The edge light comes from one side, the same for both of them, and leans a little toward the aura of the section.
    const dy = air.auraY * H - (this.floor + this.height * this.scale * 0.6), lean = clamp((air.auraX * W * 0.5 - this.spot.x) / (W * 0.5), -1, 1);
    u.uFrom.value.set(0.86 + lean * 0.12, 0.26 + clamp(dy / H) * 0.2, -0.42).normalize();
  }
  /** High on the page the camera sees them from below. They lean toward it by the same angle, so their faces always meet you. */
  protected lean(view: View) { return Math.atan2(this.floor + this.height * this.scale * 0.6, view.H * 2.083) * 0.85; }
  /** Near the height of the eye the floor is seen from its edge, and a shadow on it would be a line. */
  protected grounding(view: View) { return ramp(0.02, 0.2, -this.floor / view.H); }

  protected override get turned() { return this.body3; }
  override reflect(on: boolean) { super.reflect(on); this.pool.visible = !on; }
}

/** Light on the floor around the feet. `glow` is GLSL: the colour and strength at a distance `d` from the middle. */
function lightPool(glow: string) {
  const mesh = new Mesh(new PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new ShaderMaterial({
    transparent: true, depthWrite: false, premultipliedAlpha: true, blending: AdditiveBlending, uniforms: { uPower: { value: 0 } },
    vertexShader: 'varying vec2 vP; void main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vP; uniform float uPower; void main() { float d = length(vP); gl_FragColor = vec4(${glow} * uPower * smoothstep(1.0, 0.5, d), 0.0); }`,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
  return mesh;
}
