/** Only for checks: shows one character alone, from any side, on a plain ground, through the same picture pipeline as the site. Never part of the built site. */
import { unitOf } from '../src/lib/timing';
import { DirectionalLight, HemisphereLight, PerspectiveCamera, Scene, ShaderMaterial, Vector3, WebGLRenderer } from 'three';
import { createPicture } from '../src/stage/picture';
import { makeStudio, TURQUOISE } from '../src/stage/shared/studio';
import { weather } from '../src/stage/weather';
import type { Living } from '../src/stage/characters/living';
import type { View } from '../src/stage/actor';
import { momentOf, type Key, type Moment } from '../src/data/moments';

export interface Shot { who: 'ayam' | 'zyren'; w: number; h: number; /** The pose, what they feel and what they wear. */ ask?: Partial<Omit<Key, 'at'>> & Pick<Moment, 'outfit'>; /** Instead of `ask`: a moment of the site, such as "home/about", and how far it has come, 0 to 1. */ moment?: string; far?: number; /** Films: seconds since the last picture (nothing is held still then), and pixels scrolled in them. */ dt?: number; flow?: number; time?: number; /** Degrees around and from above. */ around?: number; above?: number; ground?: [number, number, number]; box?: [number, number, number, number]; key?: number; rim?: number; day?: number }
let stage: Promise<Awaited<ReturnType<typeof open>>> | null = null;
async function open() {
  document.body.innerHTML = '<canvas style="position:fixed;left:0;top:0"></canvas><section style="position:fixed;left:0;right:0;top:0;height:200vh"><div style="position:fixed;inset:0;height:100vh"><div id="box" style="position:absolute"></div></div></section>';
  document.body.style.cssText = 'margin:0;background:#000';
  const canvas = document.querySelector('canvas')!, renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, preserveDrawingBuffer: true, stencil: false, depth: false });
  renderer.setClearColor(0x000000, 0);
  renderer.autoClear = false;
  const env = makeStudio(renderer), picture = createPicture(renderer, 4);
  const [{ AyamActor }, { ZyrenActor }] = await Promise.all([import('../src/stage/characters/ayam'), import('../src/stage/characters/zyren')]);
  return { renderer, picture, make: { ayam: () => new AyamActor(env, false) as Living, zyren: () => new ZyrenActor(env, false) as Living }, cast: new Map<string, Living>() };
}
let filmed: Moment | null = null;
export async function show(shot: Shot) {
  const s = await (stage ??= open()), { renderer, picture } = s, { w, h } = shot;
  renderer.setPixelRatio(1);
  renderer.setSize(w, h);
  picture.resize(w, h, 1);
  const box = document.querySelector<HTMLElement>('#box')!, [x, y, bw, bh] = shot.box ?? [0, 0.04, 1, 0.9];
  box.style.cssText = `position:absolute;left:${x * w}px;top:${y * h}px;width:${bw * w}px;height:${bh * h}px`;
  if (!s.cast.has(shot.who)) s.cast.set(shot.who, s.make[shot.who]());
  const actor = s.cast.get(shot.who)!, scene = new Scene(), LENS = 8, camera = new PerspectiveCamera(LENS, w / h, 100, 20000), far = h / 2 / Math.tan((LENS * Math.PI) / 360);
  camera.position.z = far;
  camera.near = far * 0.5;
  camera.far = far * 3;
  camera.updateProjectionMatrix();
  const key = new DirectionalLight(0xffffff, 1.5 * (shot.key ?? 1)), rim = new DirectionalLight(TURQUOISE, 1.7 * (shot.rim ?? 0.6)), fill = new HemisphereLight(0xffffff, 0x88a5a2, shot.ground && shot.ground[0] > 0.5 ? 1.3 : 0);
  key.position.set(-0.5, 1.1, 0.9);
  rim.position.set(0.6, 0.5, -0.75);
  scene.add(key, rim, fill, actor.root, actor.shadow);
  const air = { ...weather.still, key: shot.key ?? 1, rim: shot.rim ?? 0.6, auraX: 0.3, auraY: 0.1, floor: 0 };
  const view: View = { W: w, H: h, dt: 1 / 60, time: 0, pointer: { x: w / 2, y: h / 2, on: 0 }, quick: false, narrow: false, air, day: shot.day ?? (shot.ground && shot.ground[0] < 0.5 ? 0 : 1), ratio: 1, aim: { x: 0, y: 0, on: 0 }, flow: shot.flow ?? 0, still: !shot.dt };
  if (shot.dt) Object.assign(view, { dt: shot.dt, time: shot.time });
  document.querySelector<HTMLElement>('section')!.style.top = `${-(shot.far ?? 1) * innerHeight}px`;
  const { outfit, ...pose } = shot.ask ?? {}, moment: Moment = shot.moment ? momentOf(shot.moment, shot.who)! : { does: '', outfit, keys: [{ at: 0, face: shot.who === 'ayam' ? 'calm' : 'smirk', pose: 'cross', ...pose }] }, section = document.querySelector('section')!;
  // In a film the mark stays the same, so that nothing begins anew.
  if (!shot.dt || filmed !== moment) actor.setMarks([{ el: box, section, ask: {}, enter: 'here', from: 'back', after: false, hold: null, blocks: [{ el: box, moment, unit: unitOf(box), span: [0, 1] }], at: shot.far ?? 1 }]);
  if (actor.marks[0]) actor.marks[0].at = shot.far ?? 1;
  filmed = shot.dt ? moment : null;
  actor.root.rotation.set(0, 0, 0);
  actor.root.position.set(0, 0, 0);
  actor.update(view);
  // The character turns, the light stays: like the pictures.
  const a = ((shot.around ?? 0) * Math.PI) / 180, b = ((shot.above ?? 0) * Math.PI) / 180, middle = new Vector3(actor.spot.x, actor.floor + actor.height * actor.scale * 0.45, 0);
  actor.root.rotation.set(b, a, 0, 'XYZ');
  actor.root.updateMatrix();
  actor.root.position.copy(middle).sub(middle.clone().applyEuler(actor.root.rotation));
  actor.shadow.visible = !b && !a;
  if (!shot.dt) actor.update(view);
  actor.shadow.visible = !b && !a;
  const g = shot.ground ?? [0.955, 0.958, 0.953];
  picture.air(new ShaderMaterial({ vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: `void main() { gl_FragColor = vec4(${g.map((v) => v.toFixed(3)).join(',')}, 0.0); }`, depthTest: false }));
  picture.uniforms.uActors.value = 1;
  picture.uniforms.uDay.value = 0;
  picture.uniforms.uReflect.value = 0;
  picture.world(scene, camera, null);
  picture.show();
  return { error: renderer.getContext().getError(), visible: actor.visible, floor: actor.floor, scale: actor.scale, x: actor.spot.x, size: [innerWidth, innerHeight] };
}
/** Scrolls evenly from one share of a moment to another in `seconds`, then waits. Returns `n` pictures side by side while it moves and `after` of them when it stands. */
export async function film(shot: Shot & { from: number; to: number; seconds: number; n: number; after: number; every?: number }) {
  const { from, to, seconds, n, after, w, h } = shot, dt = 1 / 60, sheet = Object.assign(document.createElement('canvas'), { width: (w / 2) * (n + after), height: h / 2 }), g = sheet.getContext('2d')!, every = Math.max(1, Math.round((seconds * 60) / n)), rest = Math.round((shot.every ?? 0.2) * 60);
  let x = 0, time = 0, before = from;
  const step = async (far: number) => { time += dt; await show({ ...shot, far, dt, time, flow: (far - before) * innerHeight * 1 }); before = far; };
  const keep = () => g.drawImage(document.querySelector('canvas')!, (x++ * w) / 2, 0, w / 2, h / 2);
  for (let i = 0; i < 30; i++) await step(from);
  for (let i = 0; i < n * every; i++) { if (i % every === 0) keep(); await step(from + ((to - from) * (i + 1)) / (n * every)); }
  for (let i = 0; i < after * rest; i++) { if (i % rest === 0) keep(); await step(to); }
  return sheet.toDataURL('image/jpeg', 0.88);
}
Object.assign(window, { lab: show, film });
