/**
 * Puts a character or a machine on the page.
 * A "mark" is an empty box in the layout (src/components/Mark.astro). The actor stands in that box and belongs to it:
 * it scrolls with the page like everything else and keeps its distance from the text. Machines are worked by the page. What characters do depends on the text beside them.
 */
import { Object3D, PlaneGeometry, Mesh, ShaderMaterial, Vector3 } from 'three';
import type { Moment } from '../data/moments';
import type { Unit } from '../lib/timing';
import { directionOf, type ActorName, type Direction } from './score';
import type { Weather } from './weather';
import { smooth, Spring } from './shared/motion';
import type { Surroundings } from './shared/materials';

/** A block of text, and what somebody does beside it. */
export interface Block {
  el: HTMLElement; moment: Moment;
  /** What says how far it has come, the same as for the page (src/lib/timing.ts). Where several texts share it, `span` is the part of this one, 0 to 1. */
  unit: Unit; span: readonly [number, number];
}
export interface MarkData {
  el: HTMLElement; section: Element; ask: Direction; enter: string;
  /** Characters: the texts beside this place. */
  blocks: Block[];
  /** What holds still with this place in it, if anything does. */
  hold: Unit | null;
  /** From where they step up to it: from an edge of the window, or from further back. */
  from: 'left' | 'right' | 'back';
  /** They come from the place before this one, without leaving the window. */
  after: boolean;
  /** For pictures of the characters (scripts/stills.mjs, qa/lab.ts): how far, 0 to 1, instead of asking the scroll. */
  at?: number;
}
export interface View {
  W: number; H: number; dt: number; time: number; pointer: { x: number; y: number; on: number }; quick: boolean;
  /** The phone layout, with words under the picture. */
  narrow: boolean;
  /** The light at this place on the page. It depends on the scroll position only. */
  air: Weather; /** 0 at night, 1 in daylight, by the same rule. */ day: number;
  /** How many pixels are drawn for each pixel of the page. */
  ratio: number;
  /** The mouse or a finger, as it is now, and whether there is one. */
  aim: { x: number; y: number; on: number };
  /** How many pixels the page was scrolled since the last picture. */
  flow: number;
  /** For tests: nothing but the scroll position counts. */
  still: boolean;
}

export abstract class Actor {
  readonly root = new Object3D();
  marks: MarkData[] = [];
  mark: MarkData | null = null;
  /** Where the mark is on the stage, and how many pixels a metre is. */
  readonly spot = new Vector3();
  scale = 1;
  floor = 0;
  visible = false;
  readonly shadow = makeShadow();

  constructor(readonly name: ActorName, readonly around: Surroundings[], /** Height in metres that fills the mark, and the width that must also fit. */ readonly height: number, readonly width = 0) {}

  setMarks(marks: MarkData[]) { this.marks = marks; this.mark = null; this.visible = false; }
  abstract update(view: View): void;

  /** Hides everything, or shows it. */
  protected present(on: boolean) { this.visible = this.root.visible = this.shadow.visible = on; }
  /** Higher up the screen the floor is further from the eye and shows less, so no reflection is left hanging between two sections. In daylight the floor hardly shines. */
  protected ground(H: number, light: boolean) {
    const fade = this.scale * (light ? 0.2 : 0.62) * (1 - 0.94 * smooth((this.floor / H + 0.24) / 0.28));
    for (const a of this.around) { a.uFloor.value = this.floor; a.uFade.value = fade; a.uUnit.value = this.scale; }
  }
  /** The part that moves inside the actor, and so the part that is turned over. */
  protected get turned(): Object3D { return this.root; }

  /** Draws the actor upside down under the floor, for the reflection. */
  reflect(on: boolean) {
    const body = this.turned;
    body.scale.y *= -1;
    body.position.y = 2 * this.floor - body.position.y;
    // Turned over, a lean to one side becomes a lean to the other.
    body.rotation.x *= -1;
    body.rotation.z *= -1;
    this.shadow.visible = this.visible && !on;
    for (const a of this.around) a.uMirror.value = on ? 1 : 0;
  }
}

/** A machine. It changes mark only while neither is in view, and every value it is given eases toward its target. */
export abstract class Machine extends Actor {
  private entered = false;
  private room = new Spring(1, 1.6, 1);
  /** The size of the place it stands in, in pixels. */
  protected readonly place = { w: 1, h: 1 };

  /** The width in metres that must fit on a narrow screen. A machine that opens needs more. */
  protected fit(_ask: Direction) { return this.width; }
  /** What the mark asks for, with the page's directions on top. */
  get ask(): Direction { return { ...this.mark?.ask, ...directionOf(this.name, this.mark?.section) }; }
  abstract enter(how: string, view: View): void;
  abstract perform(ask: Direction, view: View): void;
  override setMarks(marks: MarkData[]) { super.setMarks(marks); this.entered = false; }

  update(view: View) {
    const { W, H } = view, near = (m: MarkData) => { const r = m.el.getBoundingClientRect(); return r.height > 0 && r.bottom > -H * 0.12 && r.top < H * 1.12 ? r : null; };
    let rect = this.mark && near(this.mark);
    if (!rect) {
      let best: MarkData | null = null, far = Infinity;
      for (const m of this.marks) { const r = near(m); if (!r) continue; const d = Math.abs(r.top + r.height / 2 - H / 2); if (d < far) { far = d; best = m; rect = r; } }
      if (best !== this.mark) { this.mark = best; this.entered = false; }
    }
    this.present(!!rect);
    if (!rect || !this.mark) return;
    const need = view.narrow ? this.fit(this.ask) : this.width;
    if (!this.entered) this.room.set(need);
    const width = this.room.to(need, view.dt);
    this.place.w = rect.width; this.place.h = rect.height;
    this.scale = Math.min(rect.height / this.height, width ? rect.width / width : Infinity) * Number(this.mark.el.dataset.size ?? 1);
    this.floor = H / 2 - rect.bottom;
    this.spot.set(rect.left + rect.width / 2 - W / 2, this.floor, 0);
    if (!this.entered) {
      // The entrance waits until there is something to see. On a fast jump down the page the machine is simply there.
      const seen = (rect.top < H * 0.82 || rect.bottom <= H) && rect.bottom > H * 0.1;
      this.enter(seen ? (view.quick ? 'here' : this.mark.enter) : 'wait', view);
      if (seen) this.entered = true;
      // Nobody should see it waiting in the wings.
      else if (this.mark.enter !== 'here') { this.present(false); return; }
    }
    this.perform(this.ask, view);
    this.ground(H, (this.mark.section as HTMLElement).dataset.ground === 'light');
  }
}

/** A soft contact shadow. On dark floors it dims the floor's glow, in daylight it grounds the actor. */
function makeShadow() {
  const mesh = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    transparent: true, depthWrite: false, premultipliedAlpha: true, uniforms: { uPower: { value: 0.6 } },
    vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 vP; uniform float uPower; void main() { float d = length(vP); gl_FragColor = vec4(0.0, 0.0, 0.0, uPower * exp(-d * d * 3.6) * smoothstep(1.0, 0.6, d)); }',
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
  return mesh;
}
