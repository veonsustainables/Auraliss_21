/**
 * Zyren, the Super Admin: a small, calm figure in a hood, with a long coat and a cape that always arrive a little later than she does.
 * She plants her feet and walks step by step, lets go of her crossed arms when there is something to show, and takes out her tablet when there is something to look up.
 */
import { Euler, Group, Matrix4, Vector3, type Texture } from 'three';
import type { ZyrenFace } from '../../data/expressions';
import type { Moment } from '../../data/moments';
import type { View } from '../actor';
import { clamp, follow, mix } from '../shared/motion';
import { channels } from './channels';
import { Cloth } from './cloth';
import { INK_KEYS, inkRow, zyrenFaces } from './faces';
import { buildZyren, CHEST, HIP, SHOULDER, type Figure } from './figure';
import { Follow, Living, ramp, type Wish } from './living';
import { makeLook, TURQ, type V3 } from './look';
import { glasses, type Piece } from './wear';

/** Elbow and wrist of each arm, her right one first, and how the hand is turned. */
interface Reach { elbow: V3; wrist: V3; hand: V3 }
const POSES = {
  cross: [{ elbow: [-0.182, 0.722, 0.07], wrist: [0.052, 0.78, 0.17], hand: [0.2, 0.85, 1.5] }, { elbow: [0.198, 0.716, 0.05], wrist: [-0.02, 0.742, 0.13], hand: [0, 0, -1.4] }],
  rest: [{ elbow: [-0.204, 0.705, 0.03], wrist: [-0.226, 0.548, 0.145], hand: [0.1, 0, -0.06] }, { elbow: [0.212, 0.704, -0.02], wrist: [0.262, 0.546, 0.055], hand: [0.1, 0, 0.06] }],
  show: [{ elbow: [-0.226, 0.728, 0.075], wrist: [0.02, 0.75, 0.18], hand: [0.25, 0.2, 1.25] }, { elbow: [0.24, 0.735, 0.05], wrist: [0.372, 0.872, 0.17], hand: [-0.5, 0.3, 2.5] }],
  think: [{ elbow: [-0.165, 0.74, 0.15], wrist: [-0.03, 0.93, 0.2], hand: [-0.3, 0.2, 2.9] }, { elbow: [0.226, 0.705, 0.07], wrist: [-0.055, 0.7, 0.165], hand: [0, 0, -1.45] }],
  point: [{ elbow: [-0.236, 0.77, 0.09], wrist: [-0.4, 0.9, 0.18], hand: [-0.3, 0, -2.1] }, { elbow: [0.226, 0.712, 0.06], wrist: [0.0, 0.725, 0.16], hand: [0, 0, -1.4] }],
  read: [{ elbow: [-0.216, 0.716, 0.09], wrist: [-0.092, 0.79, 0.245], hand: [-0.75, 0, 2.2] }, { elbow: [0.212, 0.694, 0.05], wrist: [0.13, 0.655, 0.225], hand: [-0.9, 0.2, -2.0] }],
  wave: [{ elbow: [-0.286, 0.842, 0.06], wrist: [-0.415, 0.985, 0.135], hand: [-0.2, 0, -2.86] }, { elbow: [0.212, 0.704, -0.015], wrist: [0.258, 0.555, 0.075], hand: [0.1, 0, 0.06] }],
  open: [{ elbow: [-0.258, 0.752, 0.045], wrist: [-0.392, 0.7, 0.165], hand: [-0.7, -0.4, -1.5] }, { elbow: [0.258, 0.752, 0.045], wrist: [0.392, 0.7, 0.165], hand: [-0.7, 0.4, 1.5] }],
} as const satisfies Record<string, readonly [Reach, Reach]>;
/** How far her pupils go: to the side, up and down. In shares of half her face. */
const PUPIL = { x: 0.118, up: 0.036, down: 0.05 };

/** Everything she shows. `arm` and `foot` begin a row for each side, and `face` a row for the face. */
const C = channels('x', 'z', 'yaw', 'lean', 'tall', 'bow', 'twist', 'roll', 'nod', 'turn', 'tilt', 'stood', 'pad', 'flare', 'wind', 'gazeX', 'gazeY', 'sun', 'glint');
const ARM = Object.keys(C).length, FOOT = ARM + 18, FACE = FOOT + 8, WIDE = FACE + inkRow(zyrenFaces.smirk).length;

/** The arms of a pose in a row: elbow, wrist and hand, her right side first. */
const ARMS = Object.fromEntries(Object.entries(POSES).map(([name, both]) => [name, both.flatMap((r) => [...r.elbow, ...r.wrist, ...r.hand])])) as Record<keyof typeof POSES, number[]>;
const FACES = Object.fromEntries(Object.entries(zyrenFaces).map(([name, f]) => [name, inkRow(f)])) as Record<ZyrenFace, number[]>;
/** What is wanted of her: these go to their goal together, her eyes first, then her head, then her body. */
const W = channels('yaw', 'gazeX', 'gazeY', 'head', 'twist', 'nod', 'tilt', 'lean', 'tall', 'bow', 'pad', 'flare'), QUICK = new Float32Array([17, 19, 19, 18, 18, 18, 18, 18, 18, 18, 18, 17]);

/** Length of thigh and shin, height of the ankle, where the feet stand, and the height of the hips. */
const THIGH = 0.263, SHIN = 0.272, ANKLE = 0.055, STANCE = 0.14, PELVIS = 0.6;
const moved = new Matrix4(), chest = new Matrix4(), yawed = new Euler();
const v1 = new Vector3(), v2 = new Vector3(), v3 = new Vector3(), v4 = new Vector3(), v5 = new Vector3();

export class ZyrenActor extends Living {
  protected readonly now = new Float32Array(WIDE);
  private figure: Figure;
  private pieces: { clear: Piece; dark: Piece };
  private cloth: Cloth;
  private wants = { body: new Follow(new Float32Array(QUICK.length), QUICK), arms: new Follow(new Float32Array(18), 18), face: new Follow(new Float32Array(WIDE - FACE), 19) };
  private goal = { body: new Float32Array(QUICK.length), arms: new Float32Array(18), face: new Float32Array(WIDE - FACE) };
  /** Her steps. A foot stands where it was put down until it is its turn again. */
  private legs = [-1, 1].map((side) => ({ side, planted: { x: 0, z: 0 }, from: { x: 0, z: 0 }, to: { x: 0, z: 0 }, step: -1, time: 0.4 }));
  /** How much she walks, 0 to 1, how much she stands, and which leg swings. */
  private gait = { on: 0, stood: 1, stride: 0 };
  /** How much is going on, 0 to 1. A coat that was thrown open falls back when the scroll stops. */
  private stir = 0;

  constructor(env: Texture, small: boolean) {
    const look = makeLook();
    super('zyren', look, 1.58, 0.96, `${TURQ} * exp(-d * d * 3.2)`);
    this.figure = buildZyren(look, env, small);
    this.cloth = new Cloth(this.figure.chains);
    this.figure.own.uBone.value = this.cloth.bones;
    const round = { x: 0.097, y: 1.172, z: 0.158, wrap: 0.3, arm: [0.216, 1.17, -0.03] as const };
    this.pieces = {
      clear: glasses(look, env, { ...round, rx: 0.067, ry: 0.063, square: 2.2, thick: [0.0036, 0.005] }, small),
      dark: glasses(look, env, { ...round, rx: 0.08, ry: 0.052, square: 2.9, lift: 0.02, narrow: 0.2, thick: [0.0068, 0.01], dark: true }, small),
    };
    for (const p of Object.values(this.pieces)) this.figure.head.add(p.group);
    this.body3.add(this.figure.all);
  }

  /** Where a foot would like to stand: her right one a little out and forward, as in the pictures. */
  private home(side: number, x: number, z: number, yaw: number, stood = this.gait.stood) {
    const c = Math.cos(yaw), s = Math.sin(yaw), fx = side * mix(0.085, STANCE, stood) + (side < 0 ? -0.09 * stood : 0), fz = (side < 0 ? 0.045 : -0.005) * stood;
    return { x: x + fx * c + fz * s, z: z - fx * s + fz * c };
  }

  protected act(wish: Wish, p: number, dt: number, there: boolean) {
    const n = this.now, { at, wants, goal, legs, gait } = this, { vx, vz } = at, x = at.x / this.scale, z = at.z, g = goal.body, reading = (wish.a.pose === 'read' ? 1 - wish.k : 0) + (wish.b.pose === 'read' ? wish.k : 0), waving = (wish.a.pose === 'wave' ? 1 - wish.k : 0) + (wish.b.pose === 'wave' ? wish.k : 0), thinking = (wish.a.pose === 'think' ? 1 - wish.k : 0) + (wish.b.pose === 'think' ? wish.k : 0);
    /* She turns the way she walks. Going back she keeps facing you. */
    const speed = there ? 0 : Math.hypot(vx, vz), moving = ramp(0.08, 0.55, speed), back = ramp(0.02, 0.2, -vz) * (1 - ramp(0.1, 0.4, Math.abs(vx)));
    // On the last steps she already turns to you again. In the walk through the decision the scroll says where it ends.
    const under = moving * (at.walks ? 1 : ramp(0.08, 0.65, Math.hypot(at.edge / this.scale, at.deep)));
    gait.on = there ? 0 : gait.on + (under - gait.on) * follow(under > gait.on ? 10 : 14, dt);
    gait.stood = there ? 1 : gait.stood + (1 - moving - gait.stood) * follow(10, dt);
    const { on } = gait, facing = clamp(wish.yaw * 0.85, -75, 75) * (Math.PI / 180), body = wants.body.at, yaw0 = body[W.yaw]!;
    g[W.yaw] = mix(facing, Math.atan2(vx, Math.abs(vz) + 0.2), under * (1 - back));

    /* Eyes, then head, then shoulders. */
    const gx = clamp(wish.look[0] - clamp(yaw0, -1, 1) * 0.7, -1, 1), gy = clamp(wish.look[1] * 0.85, -1, 1), turning = wants.body.speed[W.yaw]!;
    g[W.gazeX] = mix(gx, 0, on * 0.6); g[W.gazeY] = gy;
    g[W.head] = clamp(body[W.gazeX]! * 0.55 + (g[W.yaw]! - yaw0) * 0.35, -0.7, 0.7);
    g[W.twist] = body[W.head]! * 0.25 * (1 - on);
    g[W.nod] = clamp(-gy * 0.22, -0.2, 0.09) + wish.nod * 0.16;
    g[W.tilt] = (wish.tilt * Math.PI) / 180 + thinking * 0.07;

    /* One step after the other. The foot that is further behind goes next, and only when the other one stands. */
    if (there) for (const leg of legs) { Object.assign(leg.planted, this.home(leg.side, x, z, facing)); leg.step = -1; }
    for (const leg of legs) if (leg.step >= 0) { leg.step += dt / leg.time; if (leg.step >= 1) { Object.assign(leg.planted, leg.to); leg.step = -1; } }
    const [a, b] = legs as [(typeof legs)[number], (typeof legs)[number]], far = Math.abs(at.edge) / this.scale;
    // Coming to a stand, the last foot already follows while the other one comes down.
    const ready = moving < 0.5 ? 0.55 : 2, swinging = a.step >= 0 ? a : b.step >= 0 ? b : null;
    if (dt > 0 && (!swinging || (swinging.step > ready && !(a.step >= 0 && b.step >= 0)))) {
      // Standing, her feet go straight to where she will have turned to, together with the rest of her.
      const way = mix(facing, yaw0, on), wide = 1 - moving, behind = (leg: typeof a) => { const h = this.home(leg.side, x, z, way, wide); return Math.hypot(h.x - leg.planted.x, h.z - leg.planted.z); }, sa = a.step >= 0 ? -1 : behind(a), sb = b.step >= 0 ? -1 : behind(b), leg = sa > sb ? a : b;
      if (Math.max(sa, sb) > (speed > 0.08 ? 0.085 : 0.03)) {
        leg.step = 0;
        leg.time = clamp(0.165 + Math.min(speed, 0.8) * 0.19 - speed * 0.07, 0.15, 0.32);
        Object.assign(leg.from, leg.planted);
        const h = this.home(leg.side, x, z, way, wide), ahead = Math.min(leg.time * 1.35, speed > 0.01 ? Math.max(far, Math.abs(vz) * 0.2) / speed : 0);
        Object.assign(leg.to, { x: h.x + vx * ahead, z: h.z + vz * ahead });
      }
    }
    let swing = 0, rise = 0;
    for (const leg of legs) if (leg.step >= 0) { const k = Math.sin(Math.PI * leg.step); swing += k * -leg.side; rise += k; }
    gait.stride = there ? 0 : gait.stride + (swing - gait.stride) * follow(11, dt);
    const { stride } = gait;
    g[W.lean] = 0.24 * (1 - on) + stride * on * 0.7; g[W.tall] = PELVIS + rise * on * 0.014; g[W.bow] = on * 0.05;
    g[W.pad] = ramp(0.35, 0.85, reading) * (1 - ramp(0.2, 0.7, on));
    // What throws the coat open. How it swings is worked out while it is shown (cloth.ts).
    g[W.flare] = clamp(Math.abs(turning) * 0.1 + speed * 0.16, 0, 0.8);
    wants.body.to(g, dt, there);

    /* Arms: from pose to pose, and they swing against the legs while she walks. Her hand waves, and taps on the tablet. */
    const from = ARMS[wish.a.pose], to = ARMS[wish.b.pose], low = ARMS.rest;
    for (let i = 0; i < 18; i++) goal.arms[i] = mix(mix(from[i]!, to[i]!, wish.k), low[i]!, on);
    for (let i = 0; i < 2; i++) { const march = stride * (i ? 1 : -1) * on, k = i * 9; goal.arms[k + 2]! += march * 0.05; goal.arms[k + 3]! += Math.min(0, march) * (i ? -0.03 : 0.07); goal.arms[k + 5]! += march * (march < 0 ? 0.1 : 0.17); }
    const wave = Math.sin(p * 38) * ramp(0.7, 1, waving) * (1 - on), tap = Math.max(0, Math.sin(p * 32)) * ramp(0.8, 1, reading) * (1 - on);
    goal.arms[3]! += wave * 0.05 + Math.sin(p * 11) * 0.024 * ramp(0.8, 1, reading) * (1 - on); goal.arms[4]! -= Math.abs(wave) * 0.012 + tap * 0.022; goal.arms[8]! -= wave * 0.42;
    wants.arms.to(goal.arms, dt, there);

    const fa = FACES[wish.a.face as ZyrenFace], fb = FACES[wish.b.face as ZyrenFace];
    fa.forEach((v, i) => { goal.face[i] = mix(v, fb[i]!, wish.k); });
    wants.face.to(goal.face, dt, there);

    /* Everything into its place. */
    const lean = body[W.lean]!, head = body[W.head]!, twist = body[W.twist]!, bent = body[W.bow]!;
    n[C.x] = x; n[C.z] = z; n[C.yaw] = body[W.yaw]!; n[C.lean] = lean; n[C.tall] = body[W.tall]!; n[C.bow] = bent;
    n[C.twist] = twist + stride * on * 0.1; n[C.roll] = lean * -0.03; n[C.nod] = body[W.nod]! - bent * 0.8; n[C.turn] = head - twist; n[C.tilt] = body[W.tilt]! + lean * 0.015; n[C.stood] = gait.stood;
    n.set(wants.arms.at, ARM);
    legs.forEach((leg, i) => {
      const k = leg.step, e = ramp(0, 1, k), up = k >= 0 ? Math.sin(Math.PI * k) : 0;
      n[FOOT + i * 4] = k >= 0 ? mix(leg.from.x, leg.to.x, e) : leg.planted.x;
      n[FOOT + i * 4 + 1] = k >= 0 ? mix(leg.from.z, leg.to.z, e) : leg.planted.z;
      n[FOOT + i * 4 + 2] = up * (0.03 + Math.min(1, speed) * 0.05);
      n[FOOT + i * 4 + 3] = up * 0.3;
    });
    n[C.flare] = body[W.flare]!; n[C.wind] = 0.2 + on * 0.4; n[C.pad] = body[W.pad]!;
    n[C.gazeX] = clamp(body[W.gazeX]! - head * 0.6, -1, 1); n[C.gazeY] = body[W.gazeY]!; n[C.sun] = 1; n[C.glint] = -9;
    n.set(wants.face.at, FACE);
  }

  protected show(moment: Moment, view: View) {
    const n = this.now, f = this.figure, u = f.own, k = this.scale, body = this.body3, scientist = moment.outfit === 'scientist', eyes = INK_KEYS.length, live = this.live, t = live.time, on = live.still ? 0 : 1;
    this.watch(view, 0, 1.17, n[C.yaw]! + n[C.twist]! + n[C.turn]!);
    // She breathes, and shifts her weight a little.
    const breath = on * Math.sin(t * 1.55), rock = on * Math.sin(t * 0.63), pelvis = v5.set((n[C.lean]! + rock * 0.12) * 0.02, n[C.tall]!, 0);
    f.upper.position.set(pelvis.x, CHEST + n[C.tall]! - PELVIS, 0);
    f.upper.rotation.set(n[C.bow]! - breath * 0.006, n[C.twist]! + rock * 0.008, n[C.roll]! - rock * 0.005);
    f.upper.scale.set(1 + breath * 0.004, 1 + breath * 0.006, 1 + breath * 0.012);
    f.skull.rotation.set(n[C.nod]! - on * live.headY + breath * 0.007, n[C.turn]! + on * live.headX, n[C.tilt]! + on * Math.sin(t * 0.83 + 1) * 0.009, 'YXZ');

    for (let i = 0; i < 2; i++) {
      const at = ARM + i * 9, a = f.arms[i]!, hand = f.hands[i]!;
      a.uA.value.set((i ? 1 : -1) * SHOULDER[0], SHOULDER[1], SHOULDER[2]);
      a.uB.value.set(n[at]!, n[at + 1]!, n[at + 2]!);
      a.uC.value.set(n[at + 3]!, n[at + 4]!, n[at + 5]!);
      // The plane of the arm. A straight arm needs a fixed one.
      v1.subVectors(a.uB.value, a.uA.value).cross(v2.subVectors(a.uC.value, a.uB.value));
      a.uN.value.copy(v1.lengthSq() > 2e-5 ? v1.normalize() : v1.set(1, 0, 0));
      a.uR.value.set(0.053, 0.073, i ? 0.05 : 0.062, 0.1);
      a.uF.value.set(1, 1);
      v3.subVectors(a.uC.value, a.uB.value).normalize();
      hand.position.copy(a.uC.value).addScaledVector(v3, 0.004);
      u.uArm.value[i * 2]!.copy(a.uB.value);
      u.uArm.value[i * 2 + 1]!.copy(a.uC.value).addScaledVector(v3, 0.07);
      hand.rotation.set(n[at + 6]!, n[at + 7]!, n[at + 8]!, 'YXZ');
    }

    /* Where she stands on the page. */
    body.scale.setScalar(k);
    body.position.set(this.spot.x, this.floor, n[C.z]! * k);
    body.rotation.set(this.lean(view), n[C.yaw]!, 0);
    for (let i = 0; i < 2; i++) this.stand(i, pelvis);

    /* Her tablet comes out of her left hand, and goes back into it. */
    const pad = n[C.pad]!, open = clamp(pad);
    f.tablet.visible = pad > 0.02;
    f.tablet.scale.setScalar(Math.max(0.01, pad));
    f.tablet.position.set(mix(n[ARM + 12]!, 0.02, open), mix(n[ARM + 13]!, 0.725, open), mix(n[ARM + 14]!, 0.268, open));
    f.tablet.rotation.set(0.62, 0.1, -0.05 + (1 - open) * -0.8, 'YXZ');
    u.uScreen.value = open;

    /* Coat, overcoat and cape hang on their joints, and swing after her. */
    const pull = { flare: n[C.flare]!, wind: n[C.wind]!, time: t, elbows: [f.arms[0]!.uB.value, f.arms[1]!.uB.value] as const };
    if (live.still) this.cloth.hang({ ...pull, time: 0 });
    else {
      this.stir += (clamp(live.gust * 7) - this.stir) * follow(clamp(live.gust * 7) > this.stir ? 14 : 1.5, live.dt);
      pull.flare = pull.flare * (0.35 + 0.65 * this.stir) + live.gust * 0.42;
      pull.wind = 0.22 + pull.wind * 0.3 + live.gust * 0.5;
      f.upper.updateMatrix();
      chest.makeRotationFromEuler(yawed.set(0, n[C.yaw]!, 0)).setPosition(n[C.x]!, 0, n[C.z]!).multiply(f.upper.matrix).multiply(moved.makeTranslation(0, -CHEST, 0));
      this.cloth.swing(live.dt, chest, pull, live.jump);
    }
    u.uWave.value = live.still ? 0 : t;
    u.uWind.value = live.still ? 0.2 : pull.wind;
    for (let i = 0; i < 2; i++) { const at = FACE + i * eyes; u.uInkA.value[i]!.set(n[at]!, n[at + 1]!, n[at + 2]!, n[at + 3]!); u.uInkB.value[i]!.set(n[at + 4]!, n[at + 5]!, on * live.shut, 0); }
    const lips = FACE + eyes * 2;
    u.uMouth.value.set(n[lips]!, n[lips + 1]!, n[lips + 2]!, n[lips + 3]!);
    u.uMouthOpen.value = n[lips + 4]!;
    // Her pupils go where the action or the mouse has them.
    const watch = on * live.on, ex = mix(n[C.gazeX]!, live.eyeX, watch), ey = mix(n[C.gazeY]!, live.eyeY, watch);
    u.uGaze.value.set(ex * PUPIL.x, ey * (ey > 0 ? PUPIL.up : PUPIL.down));

    /* What she wears. */
    const { clear, dark } = this.pieces, sun = moment.outfit === 'sunglasses' ? n[C.sun]! : 0;
    u.uLab.value = scientist ? 1 : 0;
    clear.group.visible = scientist;
    dark.group.visible = sun > 0.02;
    if (dark.group.visible) {
      dark.group.position.set(0, 0, 0);
      dark.glint.value = n[C.glint]!;
    }
    body.updateMatrixWorld(true);

    /* Round shapes that shade their neighbours. */
    const near = this.look.uNear.value, put = (i: number, x: number, y: number, z: number, r: number, from: Group = f.chest) => { v1.set(x, y, z).applyMatrix4(from.matrixWorld); near[i]!.set(v1.x, v1.y, v1.z, r * k); };
    f.arms.forEach((a, i) => { v2.addVectors(a.uB.value, a.uC.value).multiplyScalar(0.5); put(i, v2.x, v2.y, v2.z, 0.075); });
    put(2, 0, 0.93, -0.01, 0.11); put(3, 0, 1.13, -0.08, 0.27, f.head); put(4, 0, 1.432, -0.262, 0.15, f.head); put(5, 0, 1.2, -0.075, 0.25, f.head); put(6, 0, 0.72, 0, 0.12);

    const ground = this.grounding(view);
    this.shadow.position.set(body.position.x, this.floor, body.position.z);
    this.shadow.rotation.set(-Math.PI / 2, 0, 0);
    // In daylight the shadow is what keeps her on the floor, so it is wider there.
    this.shadow.scale.set(k * mix(0.5, 0.62, view.day), k * mix(0.36, 0.42, view.day), 1);
    this.shadow.material.uniforms.uPower!.value = 0.9 * ground;
    this.pool.position.set(body.position.x, this.floor - 0.5, body.position.z);
    this.pool.scale.set(k * 0.78, 1, k * 0.85);
    this.pool.material.uniforms.uPower!.value = 0.26 * ground * ground * (1 - view.day * 0.7);
  }

  /** A leg from the hip to a foot, with the knee in front. */
  private stand(i: number, pelvis: Vector3) {
    const n = this.now, side = i ? 1 : -1, at = FOOT + i * 4, yaw = n[C.yaw]!, c = Math.cos(yaw), s = Math.sin(yaw), lift = n[at + 2]!, stood = n[C.stood]!, toe = (side < 0 ? -0.26 : 0.08) * stood, a = this.figure.legs[i]!, shoe = this.figure.shoes[i]!;
    const x = n[at]! - n[C.x]!, z = n[at + 1]! - n[C.z]!, hip = a.uA.value.set(pelvis.x + side * HIP[0], pelvis.y - 0.02, HIP[2]), ankle = v2.set(x * c - z * s, ANKLE + lift, x * s + z * c);
    const way = v3.subVectors(ankle, hip), long = clamp(way.length(), 0.05, THIGH + SHIN - 0.004);
    way.normalize();
    const bend = (THIGH * THIGH + long * long - SHIN * SHIN) / (2 * THIGH * long), out = Math.sqrt(Math.max(0, 1 - bend * bend)) * THIGH;
    v4.set(side * 0.25, 0, 1).addScaledVector(way, -v4.dot(way)).normalize();
    a.uB.value.copy(hip).addScaledVector(way, bend * THIGH).addScaledVector(v4, out);
    // Wide trousers end just above the floor and stand on the shoe.
    a.uC.value.copy(ankle).setY(ankle.y - 0.045);
    a.uHem.value.set(ankle.x, lift + 0.012, ankle.z, 1 + toe);
    a.uN.value.set(1, 0, 0);
    a.uR.value.set(0.086, 0.096, 0.138, 0.01);
    a.uF.value.set(mix(1, side < 0 ? 1.07 : 0.94, stood), 0.96);
    shoe.position.set(ankle.x, lift, ankle.z);
    shoe.rotation.set(n[at + 3]!, toe, 0);
    const push = clamp((a.uB.value.z - 0.03) * 0.9, -0.05, 0.12);
    if (i) this.figure.own.uLegs.value.y = push; else this.figure.own.uLegs.value.x = push;
  }
}
