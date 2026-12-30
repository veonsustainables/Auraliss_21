/**
 * Ayam, the Super Engineer: a drop of golden gel with two large dark eyes. No body, no mouth. Everything he feels is in his eyes and in how he moves.
 * He hovers a little above the floor, bounces from place to place, and every push runs through him as jelly.
 */
import { Euler, Group, Vector3, type Texture } from 'three';
import type { AyamFace } from '../../data/expressions';
import type { Moment } from '../../data/moments';
import type { View } from '../actor';
import { clamp, follow, mix, Spring, wander } from '../shared/motion';
import { rests } from '../shared/rest';
import { channels } from './channels';
import { ayamFaces, EYE_KEYS, gelRow } from './faces';
import { BASE, Gel, reach, TOP } from './gel';
import { hardHat } from './hat';
import { Follow, Living, ramp, type Wish } from './living';
import { makeLook } from './look';
import { glasses, labCoat, type Piece } from './wear';

/** Half his width in metres, how high he hovers, how far one bounce takes him, and how high. */
const U = 0.5, HOVER = 0.1, BOUND = 0.62, LEAP = 0.15;
/** Everything he shows. After these come the numbers of his face. */
const C = channels('z', 'high', 'yaw', 'nod', 'tilt', 'long', 'swayX', 'swayZ', 'ripple', 'phase', 'press', 'gazeX', 'gazeY', 'hatX', 'hatZ', 'sun', 'glint');
/** What is wanted of him, in the order of `wants`: these go to their goal together, his eyes first and his body after them. */
const W = channels('yaw', 'tilt', 'up', 'gazeX', 'gazeY');
/** How far his eyes slide over the skin: to the side, up and down. Under the hat there is less room above, and in his glasses all around. */
const ROAM = { x: 0.27, up: 0.17, down: 0.24, hat: 0.075, glass: 0.1 }, ARC = EYE_KEYS.indexOf('arc');
const FACE = Object.keys(C).length, WIDE = FACE + gelRow(ayamFaces.calm).length;
const FACES = Object.fromEntries(Object.entries(ayamFaces).map(([name, f]) => [name, gelRow(f)])) as Record<AyamFace, number[]>;
const RAD = Math.PI / 180, v1 = new Vector3(), v2 = new Vector3(), turned = new Euler();

export class AyamActor extends Living {
  protected readonly now = new Float32Array(WIDE);
  private gel: Gel;
  private hat: Group;
  private pieces: { clear: Piece; dark: Piece; coat: Piece };
  /** Moves up and down, stretches and rolls. Its middle is the middle of the drop. */
  private drop = new Group();
  private wants = { body: new Follow(new Float32Array(Object.keys(W).length), new Float32Array([18, 18, 18, 19, 19])), face: new Follow(new Float32Array(WIDE - FACE), 19) };
  private goal = { body: new Float32Array(Object.keys(W).length), face: new Float32Array(WIDE - FACE) };
  /** Jelly: how long he is, and how far his top and his hat are behind. */
  private jelly = { long: new Spring(1, 17, 0.42), x: new Spring(0, 13, 0.3), z: new Spring(0, 13, 0.3), hatX: new Spring(0, 16, 0.62), hatZ: new Spring(0, 16, 0.62) };
  /** His bounces on the way: how many so far, how much he is on the way (0 to 1), and how much still runs through him. */
  private trip = { far: 0, on: 0, ripple: 0, time: 0, vx: 0, vz: 0 };
  /** Jelly that answers to the scroll and settles by itself. */
  private wobble = { long: new Spring(0, 12, 0.16), side: new Spring(0, 10, 0.16) };

  constructor(env: Texture, small: boolean) {
    const look = makeLook();
    // Light that has come through him falls on the floor in his own colour.
    super('ayam', look, 1.36, 1.16, 'vec3(0.95, 0.5, 0.06) * (exp(-d * d * 3.6) * 0.55 + 0.5 * exp(-pow((d - 0.42) / 0.16, 2.0)))');
    this.gel = new Gel(look, small);
    this.hat = rests(hardHat(look, env, small));
    const round = { x: 0.425, y: -0.035, z: 0.99, rx: 0.32, ry: 0.32, arm: [0.93, 0.04, 0.12] as const };
    this.pieces = {
      clear: glasses(look, env, { ...round, square: 2.15, wrap: 0.36, thick: [0.02, 0.026] }, small),
      dark: glasses(look, env, { ...round, rx: 0.36, ry: 0.27, y: -0.01, square: 2.9, lift: 0.075, narrow: 0.2, wrap: 0.36, thick: [0.034, 0.05], dark: true }, small),
      coat: labCoat(look, env, small),
    };
    this.drop.add(this.gel.group, this.hat);
    for (const p of Object.values(this.pieces)) { p.group.scale.setScalar(U); this.drop.add(p.group); }
    this.gel.group.scale.setScalar(U);
    this.body3.add(this.drop);
  }

  protected act(wish: Wish, _p: number, dt: number, there: boolean) {
    const n = this.now, { at, wants, goal, jelly, trip } = this, { vx, vz } = at, look = [clamp(wish.look[0], -1, 1), clamp(wish.look[1], -1, 1)] as const;
    /* On his way he bounces, one leap after the other. How high says how fast he is, so he always comes down softly. */
    const speed = Math.hypot(vx, vz), going = there ? 0 : ramp(0.12, 1, speed), before = trip.far;
    trip.on += (going - trip.on) * follow(going > trip.on ? 16 : 13, dt);
    trip.far += (speed * dt) / BOUND;
    if (trip.on < 0.02 && speed < 0.05) trip.far = 0;
    const leap = Math.abs(Math.sin(Math.PI * trip.far)) * trip.on, rise = Math.cos(Math.PI * (trip.far % 1)) * trip.on * Math.min(1, speed);
    if (Math.floor(trip.far) > Math.floor(before)) { trip.ripple = Math.min(1, trip.ripple + 0.4 * trip.on); jelly.long.speed -= 2.2 * trip.on; }
    if (there) Object.assign(trip, { far: 0, on: 0, ripple: 0, vx: 0, vz: 0 });
    trip.ripple *= Math.exp(-dt * 6);
    trip.time += dt;

    /* Eyes first, then the whole of him turns after them. */
    const base = clamp(wish.yaw * 0.8, -70, 70) * RAD, gx = clamp(look[0] - base * 0.4, -1, 1), g = goal.body;
    g[W.yaw] = mix(base + gx * 0.36, Math.atan2(vx, 0.9 + Math.max(0, vz)), trip.on * 0.7);
    g[W.tilt] = wish.tilt * RAD; g[W.up] = wish.up; g[W.gazeX] = gx; g[W.gazeY] = look[1];
    wants.body.to(g, dt, there);
    const a = FACES[wish.a.face as AyamFace], b = FACES[wish.b.face as AyamFace];
    a.forEach((v, i) => { goal.face[i] = mix(v, b[i]!, wish.k); });
    wants.face.to(goal.face, dt, there);
    const v = wants.body.at, yaw = v[W.yaw]!, up = v[W.up]!, c = Math.cos(yaw), s = Math.sin(yaw);

    /* Stretched or pressed down, always the same volume. The top is a little late, whichever way he goes. */
    const wanted = 1 + (up > 0 ? up * 0.13 : up * 0.24) + Math.max(-0.05, rise * 0.09);
    if (there) { jelly.long.set(wanted); for (const q of [jelly.x, jelly.z, jelly.hatX, jelly.hatZ]) q.set(0); }
    const step = Math.max(dt, 0.004), long = clamp(jelly.long.to(wanted, dt), 0.6, 1.4), sx = jelly.x.to(clamp(-(vx - trip.vx) / step * 0.012 - vx * 0.05, -0.2, 0.2) - wants.body.speed[W.tilt]! * 0.03, dt), sz = jelly.z.to(clamp(-(vz - trip.vz) / step * 0.012, -0.12, 0.12), dt), swayX = sx * c - sz * s, swayZ = sx * s + sz * c;
    trip.vx = vx; trip.vz = vz;
    const high = Math.max(0.004, HOVER * (1 - ramp(0, 0.8, -up) * 0.96) + up * (up > 0 ? 0.06 : 0) + leap * LEAP);

    n[C.z] = at.z; n[C.high] = high; n[C.yaw] = yaw; n[C.nod] = clamp(-v[W.gazeY]! * 0.26, -0.24, 0.24) + wish.nod * 0.1; n[C.tilt] = v[W.tilt]! - clamp(vx * 0.07, -0.16, 0.16) * trip.on;
    n[C.long] = long; n[C.swayX] = swayX; n[C.swayZ] = swayZ; n[C.ripple] = trip.ripple; n[C.phase] = trip.time * 15; n[C.press] = clamp(1 - high / 0.05) * 0.8;
    n[C.gazeX] = clamp(v[W.gazeX]! * 0.8 - wants.body.speed[W.yaw]! * 0.05, -1, 1); n[C.gazeY] = v[W.gazeY]!;
    n[C.hatX] = jelly.hatX.to(swayX, dt); n[C.hatZ] = jelly.hatZ.to(swayZ, dt); n[C.sun] = 1; n[C.glint] = -9;
    n.set(wants.face.at, FACE);
  }

  protected show(moment: Moment, view: View) {
    const n = this.now, u = this.gel.own, k = this.scale, body = this.body3, scientist = moment.outfit === 'scientist', hat = moment.outfit === 'hat', live = this.live, t = live.time;
    /* He breathes and floats, and the scroll makes him jiggle a little. */
    let long = n[C.long]!, high = n[C.high]!, swayX = n[C.swayX]!, ripple = n[C.ripple]!;
    if (!live.still) {
      const { wobble } = this, free = clamp(high / HOVER), pull = clamp(view.flow / Math.max(live.dt, 0.004) / view.H, -3, 3) * 0.03;
      if (live.jump) { wobble.long.set(0); wobble.side.set(0); }
      long *= 1 + Math.sin(t * 1.9) * 0.011 + clamp(wobble.long.to(pull, live.dt), -0.07, 0.07);
      swayX += Math.sin(t * 2.3) * 0.01 + clamp(wobble.side.to(pull * 0.8 * Math.sin(t * 5), live.dt), -0.05, 0.05);
      ripple += 0.05 + live.gust * 0.12;
      high += (0.012 + Math.sin(t * 1.5) * 0.016 + wander(t * 0.6, 2) * 0.008) * free;
    }
    const wide = 1 / Math.sqrt(long);
    this.watch(view, 0, high + BASE * U * long, n[C.yaw]!);
    u.uRipple.value = ripple; u.uRipplePhase.value = n[C.phase]! + (live.still ? 0 : t * 3); u.uPress.value = n[C.press]!;
    /* The eyes slide over the skin, to where the action or the mouse has them. A closed eye stays where it is. */
    const on = live.still ? 0 : live.on, ex = mix(n[C.gazeX]!, live.eyeX, on) * (scientist ? ROAM.glass : ROAM.x), ey = mix(n[C.gazeY]!, live.eyeY, on), up = scientist ? ROAM.glass * 0.6 : hat ? ROAM.hat : ROAM.up, down = scientist ? ROAM.glass * 0.6 : ROAM.down;
    u.uRoam.value.forEach((v, i) => { const open = 1 - n[FACE + i * EYE_KEYS.length + ARC]!; v.set(ex * open, (ey > 0 ? ey * up : ey * down) * open); });
    u.uSway.value.set(swayX, n[C.swayZ]!);
    const shut = live.still ? 0 : Math.min(0.88, live.shut);
    u.uShut.value.set(shut, shut);
    u.uHeld.value = hat ? 1 : 0;
    this.gel.face(n, FACE);

    /* Where he is on the page. */
    body.scale.setScalar(k);
    body.position.set(this.spot.x, this.floor, n[C.z]! * k);
    body.rotation.set(this.lean(view), 0, 0);
    this.drop.position.set(0, high + BASE * U * long, 0);
    this.drop.quaternion.setFromEuler(turned.set(n[C.nod]! - (live.still ? 0 : live.headY), n[C.yaw]! + (live.still ? 0 : live.headX), n[C.tilt]!, 'YXZ'));
    this.drop.scale.set(wide, long, wide);

    /* The hat sits on the skin and follows it a moment later. */
    this.hat.visible = hat;
    if (hat) {
      const top = this.gel.point(v1.set(0, 1, 0), v2), lx = n[C.hatX]!, lz = n[C.hatZ]!;
      this.hat.position.set(lx * 0.7 * U, (0.37 + (top.y - TOP) + Math.max(0, long - 1) * 0.08) * U, lz * 0.7 * U + 0.012 * U);
      this.hat.rotation.set(-0.17 + lz * 0.5, 0, -lx * 0.5);
      this.hat.scale.setScalar((1.035 * U) / Math.sqrt(long) ** 0.5);
    }

    /* Glasses rest on the skin in front of the eyes, the coat hugs the lower half. Both follow the jelly. */
    const { clear, dark, coat } = this.pieces, front = this.gel.point(v1.set(0, 0.02, 1).normalize(), v2), fx = front.x, fz = front.z - 0.991, sun = moment.outfit === 'sunglasses' ? n[C.sun]! : 0;
    clear.group.visible = coat.group.visible = scientist;
    dark.group.visible = sun > 0.02;
    if (scientist) {
      clear.group.position.set(fx * U, 0, fz * U);
      const side = this.gel.point(v1.set(1, -0.55, 0).normalize(), v2), swell = Math.hypot(side.x - swayX * 0.05, 0) / this.rest;
      coat.group.scale.set(U * swell, U, U * swell);
    }
    if (dark.group.visible) {
      dark.group.position.set(fx * U, 0, fz * U);
      dark.glint.value = n[C.glint]!;
    }
    clear.group.scale.y = U / Math.sqrt(long);
    body.updateMatrixWorld(true);

    const ground = this.grounding(view), air = clamp(high / 0.35), spread = U * wide * (1.05 + air * 0.15);
    this.shadow.position.set(body.position.x, this.floor, body.position.z);
    this.shadow.rotation.set(-Math.PI / 2, 0, 0);
    this.shadow.scale.set(k * spread, k * spread * 0.72, 1);
    this.shadow.material.uniforms.uPower!.value = 0.85 * ground * (1 - air * 0.5);
    this.pool.position.set(body.position.x + 0.05 * k, this.floor - 0.5, body.position.z);
    this.pool.scale.set(k * spread * 1.35, 1, k * spread * 1.1);
    this.pool.material.uniforms.uPower!.value = mix(0.42, 0.2, view.day) * ground * (1 - air * 0.35);
  }
  /** How wide the drop is at the coat when nothing moves. */
  private rest = reach(-0.482) * 0.876;
}
