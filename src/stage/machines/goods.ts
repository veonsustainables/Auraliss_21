/** Eidos: a few things on a floor, for the camera to find. Where each one is on the screen goes to `seen`, and the page draws the boxes. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Group, LatheGeometry, Mesh, Path, Shape, SphereGeometry, TorusGeometry, Vector2, Vector3, type BufferGeometry, type Texture } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Machine, type View } from '../actor';
import { seen, type Direction } from '../score';
import { glowColor, makeSurroundings, surface } from '../shared/materials';
import { follow, mix, Spring } from '../shared/motion';
import { finish, openTo, partLight, type Finish, type PartLight } from './parts';

interface Thing { group: Group; light: PartLight; /** The points that can be furthest out, in metres of the thing. */ hull: Vector3[] }
const TAU = Math.PI * 2, at = new Vector3();
/** Phones: three shelves. The places are in the order of the things below: gear, crate, hard hat, bolt, valve, gauge, bearing. */
const SHELF = {
  wide: 1.62, high: 3.02, boards: [0.03, 0.86, 1.78],
  places: [[-0.42, 0.86, 0.02], [0.4, 0.86, 0], [0.4, 0.86, 0], [-0.42, 0.03, 0.05], [-0.4, 1.78, 0], [0.42, 1.78, 0], [0.4, 0.03, 0]] as [number, number, number][],
};

function gear(teeth: number, r: number, tooth: number, hole: number, depth: number) {
  const s = new Shape();
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * TAU, w = TAU / teeth, p = (k: number, q: number): [number, number] => [Math.cos(a + w * k) * q, Math.sin(a + w * k) * q];
    const [x0, y0] = p(0, r);
    if (i) s.lineTo(x0, y0); else s.moveTo(x0, y0);
    for (const [x, y] of [p(0.14, r + tooth), p(0.42, r + tooth), p(0.56, r)]) s.lineTo(x, y);
  }
  s.closePath();
  s.holes.push(new Path().absarc(0, 0, hole, 0, TAU, true) as Path);
  for (let i = 0; i < 5; i++) s.holes.push(new Path().absarc(Math.cos((i / 5) * TAU) * r * 0.62, Math.sin((i / 5) * TAU) * r * 0.62, r * 0.17, 0, TAU, true) as Path);
  const g = new ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.01, bevelSegments: 2, curveSegments: 20 });
  g.translate(0, 0, -depth / 2);
  return g;
}

export class GoodsActor extends Machine {
  private bench = new Group();
  private things: Thing[] = [];
  private yaw = new Spring(0, 9, 1);
  private lens = { x: 0, y: 0 };
  /** The three boards of the phone version, and where everything stands without them. */
  private shelf = new Group();
  private home: Vector3[] = [];
  private stacked = false;

  constructor(env: Texture) {
    const around = makeSurroundings();
    super('goods', [around], 1.22, 3.72);
    const lamp = surface(around, env, { color: 0x000000, roughness: 1 }, { glow: `glow = ${glowColor(4)};` });
    const thing = (x: number, z: number, turn: number, parts: [BufferGeometry, Finish | 'lamp', [number, number, number]?, [number, number, number]?][]) => {
      const group = new Group(), light = partLight(), points: Vector3[] = [], made = new Map<string, ReturnType<typeof finish>>();
      for (const [geometry, kind, place = [0, 0, 0], spin = [0, 0, 0]] of parts) {
        if (kind !== 'lamp' && !made.has(kind)) made.set(kind, finish(kind, around, env, light));
        const mesh = new Mesh(openTo(geometry), kind === 'lamp' ? lamp : made.get(kind)!);
        mesh.position.set(place[0]!, place[1]!, place[2]!); mesh.rotation.set(spin[0]!, spin[1]!, spin[2]!); mesh.frustumCulled = false; mesh.updateMatrix();
        const a = geometry.attributes.position!;
        for (let i = 0; i < a.count; i++) points.push(new Vector3().fromBufferAttribute(a, i).applyMatrix4(mesh.matrix));
        group.add(mesh);
      }
      group.position.set(x, 0, z);
      group.rotation.y = turn;
      this.bench.add(group);
      // Of all points only the ones that lead in some direction can touch the edge of the box.
      const hull = new Set<Vector3>();
      for (let i = 0; i < 90; i++) { const y = 1 - (2 * (i + 0.5)) / 90, r = Math.sqrt(1 - y * y), f = i * 2.39996, d = at.set(Math.cos(f) * r, y, Math.sin(f) * r); let best = points[0]!, far = -Infinity; for (const p of points) { const v = p.dot(d); if (v > far) { far = v; best = p; } } hull.add(best); }
      this.things.push({ group, light, hull: [...hull] });
    };

    thing(-1.42, 0.02, 0.2, [[gear(22, 0.3, 0.052, 0.075, 0.1), 'steel', [0, 0.355, 0], [-0.1, 0, 0.07]], [new CylinderGeometry(0.095, 0.095, 0.16, 40), 'black', [0, 0.355, 0], [Math.PI / 2 - 0.1, 0, 0]]]);
    const crate: [BufferGeometry, Finish, [number, number, number]][] = [[new RoundedBoxGeometry(0.62, 0.36, 0.46, 3, 0.02), 'black', [0, 0.18, 0]], [new BoxGeometry(0.632, 0.035, 0.472), 'white', [0, 0.275, 0]], [new RoundedBoxGeometry(0.2, 0.09, 0.02, 2, 0.008), 'white', [0.14, 0.13, 0.226]]];
    thing(-0.6, -0.12, -0.32, crate);
    const shell = Array.from({ length: 22 }, (_, i) => { const k = (i / 21) * (Math.PI / 2); return new Vector2(Math.sin(k) * 0.2 + 1e-4, Math.cos(k) * 0.185); });
    const hat: [BufferGeometry, Finish, [number, number, number]?, [number, number, number]?][] = [
      [new LatheGeometry([new Vector2(0.2, -0.018), new Vector2(0.258, -0.026), new Vector2(0.255, -0.016), ...shell.reverse()], 56), 'white'],
      ...[-0.055, 0, 0.055].map((x): [BufferGeometry, Finish, [number, number, number], [number, number, number]] => [new TorusGeometry(0.193, 0.014, 10, 40, Math.PI * 0.86).rotateZ(Math.PI * 0.07), 'white', [x, -0.004, 0], [0, Math.PI / 2, 0]]),
    ];
    thing(-0.62, -0.12, -0.7, hat.map(([g, f, p = [0, 0, 0], r]) => [g, f, [p[0], p[1] + 0.392, p[2]], r]));
    const hex = new Shape(); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; if (i) hex.lineTo(Math.cos(a) * 0.1, Math.sin(a) * 0.1); else hex.moveTo(0.1, 0); } hex.closePath();
    const head = new ExtrudeGeometry(hex, { depth: 0.07, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 });
    const threads = Array.from({ length: 9 }, (_, i): [BufferGeometry, Finish, [number, number, number]] => [new TorusGeometry(0.05, 0.0075, 8, 30), 'steel', [0, 0.095, 0.2 + i * 0.022]]);
    thing(-0.2, 0.36, 1.05, [[head, 'steel', [0, 0.095, 0]], [new CylinderGeometry(0.05, 0.05, 0.32, 30), 'steel', [0, 0.095, 0.22], [Math.PI / 2, 0, 0]], ...threads]);
    const spokes = [0, 1, 2, 3].map((i): [BufferGeometry, Finish, [number, number, number], [number, number, number]] => [new CylinderGeometry(0.014, 0.014, 0.21, 12), 'white', [Math.cos((i * TAU) / 4 + 0.5) * 0.105, 0.72 + Math.sin((i * TAU) / 4 + 0.5) * 0.105, 0.09], [0, 0, (i * TAU) / 4 + 0.5 + Math.PI / 2]]);
    thing(0.28, -0.05, -0.45, [
      [new TorusGeometry(0.21, 0.024, 14, 60), 'white', [0, 0.72, 0.09]], ...spokes, [new CylinderGeometry(0.042, 0.042, 0.05, 24), 'steel', [0, 0.72, 0.1], [Math.PI / 2, 0, 0]],
      [new CylinderGeometry(0.02, 0.02, 0.24, 20), 'steel', [0, 0.72, -0.03], [Math.PI / 2, 0, 0]], [new SphereGeometry(0.115, 36, 24), 'black', [0, 0.72, -0.15]],
      [new CylinderGeometry(0.072, 0.072, 0.68, 36), 'black', [0, 0.34, -0.15]], [new CylinderGeometry(0.13, 0.13, 0.035, 40), 'steel', [0, 0.53, -0.15]], [new CylinderGeometry(0.16, 0.16, 0.035, 40), 'steel', [0, 0.0175, -0.15]],
    ]);
    const face = 0.93, dial = [-2.2, -1.65, -1.1, -0.55, 0, 0.55, 1.1, 1.65, 2.2].map((a): [BufferGeometry, Finish, [number, number, number], [number, number, number]] => [new BoxGeometry(0.008, 0.032, 0.006), 'dark', [Math.sin(a) * 0.142, face + Math.cos(a) * 0.142, 0.056], [0, 0, -a]]);
    thing(0.98, -0.06, -0.28, [
      [new CylinderGeometry(0.2, 0.2, 0.09, 64), 'steel', [0, face, 0], [Math.PI / 2, 0, 0]], [new CylinderGeometry(0.176, 0.176, 0.012, 64), 'white', [0, face, 0.046], [Math.PI / 2, 0, 0]], [new TorusGeometry(0.19, 0.014, 12, 64), 'steel', [0, face, 0.046]],
      ...dial, [new BoxGeometry(0.011, 0.15, 0.006), 'lamp', [0.048, face + 0.042, 0.06], [0, 0, -0.85]], [new CylinderGeometry(0.018, 0.018, 0.02, 20), 'dark', [0, face, 0.06], [Math.PI / 2, 0, 0]],
      [new CylinderGeometry(0.03, 0.03, 0.74, 24), 'steel', [0, 0.38, 0]], [new CylinderGeometry(0.15, 0.17, 0.05, 44), 'black', [0, 0.025, 0]],
    ]);
    const balls = Array.from({ length: 11 }, (_, i): [BufferGeometry, Finish, [number, number, number]] => [new SphereGeometry(0.043, 20, 14), 'steel', [Math.cos((i / 11) * TAU) * 0.185, 0.27 + Math.sin((i / 11) * TAU) * 0.185, 0]]);
    const ring = (r0: number, r1: number) => { const s = new Shape(); s.absarc(0, 0, r1, 0, TAU, false); s.holes.push(new Path().absarc(0, 0, r0, 0, TAU, true) as Path); const g = new ExtrudeGeometry(s, { depth: 0.11, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 48 }); g.translate(0, 0, -0.055); return g; };
    thing(1.5, 0.1, -0.62, [[ring(0.215, 0.262), 'steel', [0, 0.27, 0]], [ring(0.1, 0.155), 'steel', [0, 0.27, 0]], ...balls]);

    this.home = this.things.map((t) => t.group.position.clone());
    const board = new RoundedBoxGeometry(SHELF.wide, 0.035, 0.62, 2, 0.012);
    for (const y of SHELF.boards) { const mesh = new Mesh(openTo(board), finish('dark', around, env, partLight())); mesh.position.set(0, y - 0.0175, 0); this.shelf.add(mesh); }
    this.shelf.visible = false;
    this.bench.add(this.shelf);
    this.root.add(this.bench);
  }
  protected override fit(ask: Direction) { return ask.upright ? SHELF.wide + 0.04 : this.width; }
  /** On a phone the row would be so long that every thing in it is tiny. There they stand on three shelves. */
  private stack(on: boolean) {
    if (on === this.stacked) return;
    this.stacked = on;
    this.shelf.visible = on;
    this.things.forEach((t, i) => { const [x, y, z] = SHELF.places[i]!; if (on) t.group.position.set(x, y, z); else t.group.position.copy(this.home[i]!); });
  }
  enter() { this.yaw.set(this.ask.yaw ?? 0); }

  perform(ask: Direction, view: View) {
    this.stack(!!ask.upright);
    if (ask.upright) this.scale = Math.min(this.place.w / (SHELF.wide + 0.04), this.place.h / SHELF.high);
    const { dt, time, W, H, pointer } = view, s = this.scale, g = this.bench, u = this.around[0]!, far = H * 2.0826;
    u.uTime.value = time;
    this.lens.x += ((pointer.x / W - 0.5) * pointer.on - this.lens.x) * follow(3, dt);
    this.lens.y += ((pointer.y / H - 0.5) * pointer.on - this.lens.y) * follow(3, dt);
    g.scale.setScalar(s);
    g.position.set(this.spot.x, this.floor, 0);
    g.rotation.set(0.1 + this.lens.y * 0.05, (this.yaw.to(ask.yaw ?? 0, dt) * Math.PI) / 180 + this.lens.x * 0.12 + Math.sin(time * 0.3) * 0.02, 0);
    g.updateMatrixWorld(true);
    // A light sweep for the entrance, and an edge of light around everything that has been found.
    const goal = ask.scan === undefined ? -9 : mix(-2.1, 2.1, ask.scan), found = ask.step ?? 0;
    this.things.forEach((t, i) => {
      t.light.uHot.value += ((ask.focus === i + 1 ? 1 : i < found ? 0.3 : 0) - t.light.uHot.value) * follow(6, dt);
      t.light.uScan.value = goal;
      t.light.uSpot.value = this.spot.x / s;
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const p of t.hull) { at.copy(p).applyMatrix4(t.group.matrixWorld); const k = far / (far - at.z), x = W / 2 + at.x * k, y = H / 2 - at.y * k; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const box = (seen[i] ??= { x: 0, y: 0, w: 0, h: 0 });
      box.x = x0; box.y = y0; box.w = x1 - x0; box.h = y1 - y0;
    });
    this.shadow.position.set(g.position.x, this.floor + 1, 0);
    this.shadow.rotation.set(-Math.PI / 2, 0, g.rotation.y);
    this.shadow.scale.set(s * 2.1, s * 0.7, 1);
    this.shadow.material.uniforms.uPower!.value = 0.55;
  }
  protected override get turned() { return this.bench; }
}
