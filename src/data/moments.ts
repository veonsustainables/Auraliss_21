/**
 * What Ayam and Zyren do beside each block of text. This is the only place to change what they do, feel and wear.
 * One block, one calm action. Its first key is how they stand when the block arrives, the middle one is the action, the last one how it ends.
 * `at` is how far its section has come: 0 until they can be seen, about 0.1 when it begins to hold, 1 when it lets go (src/lib/timing.ts).
 * How fast they may move, how one action turns into the next, and how they walk is in src/stage/characters/living.ts.
 * `npm run cast` checks the list against the built pages, counts the hard hats and writes docs/expressions.md.
 */
import type { AyamFace, Outfit, ZyrenFace } from './expressions';

/** What is not mentioned stays as it was in the key before. */
export interface Key {
  at: number;
  /** Degrees. 0 faces the visitor, positive turns to the visitor's right. */
  yaw?: number;
  /** Where the eyes go: to the right and up, from -1 to 1. Without a mouse this is what is seen. */
  look?: readonly [number, number];
  /** Zyren's arms. `read` takes out her tablet. */
  pose?: 'cross' | 'rest' | 'show' | 'think' | 'point' | 'read' | 'wave' | 'open';
  face?: AyamFace | ZyrenFace;
  /** Degrees to the side. */
  tilt?: number;
  /** Bows the head, 0 to 1. */
  nod?: number;
  /** Ayam: -1 is pressed down on the floor, 1 is stretched up. */
  up?: number;
  /** A few steps from their place, in metres: to the right, and toward the visitor. */
  x?: number; z?: number;
}
export interface Moment {
  /** What happens, in one line. */
  does: string;
  outfit?: Outfit;
  keys: readonly Key[];
  /** Zyren's walk through her decision: where she is comes from `walkWay`. */
  walks?: boolean;
}
type Pair = { ayam?: Moment; zyren?: Moment };

/**
 * Zyren's way through her decision. The points are percent of the picture. She walks to the third point, stops at the options, and walks on to the fifth.
 * The page lights the points and moves the picture on phones by the same numbers (src/motion/sequences/products.ts).
 */
export const walkWay = {
  points: [6, 23, 41, 65, 82, 95.5], from: 0.12,
  legs: [{ to: 0.41, at: 0.1, over: 2.7 }, { to: 0.82, at: 5.2, over: 2.6 }],
  /** The options open, one is chosen, and they are gone before she walks on. */
  options: { open: 2.6, choose: 4, gone: 5 },
  /** The light runs on to the last point. */
  yours: [7.9, 8.6],
  /** Seconds the walk takes at her own pace. All the times above count in it. */
  ends: 8.8,
} as const;
const walk = (second: number) => second / walkWay.ends;

export const moments = {
  /** Only on phones: there Zyren stands between the alert and the three choices. */
  automation: {
    alert: { zyren: { does: 'Opens her hand to the three choices', keys: [{ at: 0, yaw: -10, look: [0, 0], pose: 'rest', face: 'focused' }, { at: 0.5, yaw: -16, look: [-0.1, -0.5], pose: 'show', face: 'pleased' }, { at: 1, yaw: -8, look: [0, 0], face: 'proud' }] } },
  },
  home: {
    about: { zyren: { does: 'Uncrosses her arms and opens her hand to the words', keys: [{ at: 0, yaw: -34, look: [-0.4, 0], pose: 'cross', face: 'smirk' }, { at: 0.48, yaw: -22, pose: 'show', face: 'pleased', look: [-0.2, 0] }, { at: 1, yaw: -10, face: 'proud', look: [0, 0] }] } },
    automation: { ayam: { does: 'Turns from the machine to the words', outfit: 'hat', keys: [{ at: 0, yaw: -56, look: [-0.7, 0.2], face: 'focused' }, { at: 0.3, look: [-0.5, -0.2] }, { at: 0.6, yaw: 24, look: [0.4, 0.1], face: 'happy' }, { at: 1, yaw: 32, face: 'proud' }] } },
    twin: { zyren: { does: 'In her lab coat, takes out her tablet and compares the motor with its twin', outfit: 'scientist', keys: [{ at: 0, yaw: 44, look: [0.5, 0.25], pose: 'rest', face: 'smirk' }, { at: 0.46, yaw: 24, pose: 'read', look: [0.1, -0.5], face: 'focused' }, { at: 1, yaw: 34, look: [0.5, 0.2], face: 'proud' }] } },
    showcase: {
      ayam: { does: 'In sunglasses, looks up at her', outfit: 'sunglasses', keys: [{ at: 0, yaw: 10, look: [0.1, 0], face: 'calm' }, { at: 0.55, yaw: -44, look: [-0.6, 0.5], tilt: 8, face: 'happy' }, { at: 1, yaw: -30, tilt: 4 }] },
      zyren: { does: 'In sunglasses, crosses her arms', outfit: 'sunglasses', keys: [{ at: 0, yaw: 22, look: [0.3, 0], pose: 'rest', face: 'smirk' }, { at: 0.5, yaw: 16, pose: 'cross', face: 'proud' }, { at: 1, yaw: 30 }] },
    },
  },

  products: {
    ayam: { ayam: { does: 'Leans over to you, curious', outfit: 'hat', keys: [{ at: 0, yaw: 36, look: [0.4, 0.1], face: 'calm' }, { at: 0.5, yaw: 14, look: [0.1, 0], tilt: 16, face: 'happy' }, { at: 1, yaw: 24, tilt: 6, face: 'excited' }] } },
    zyren: { zyren: { does: 'Folds her arms and turns to the words', keys: [{ at: 0, yaw: 14, look: [0.1, 0], pose: 'rest', face: 'smirk' }, { at: 0.5, yaw: -16, pose: 'cross', look: [-0.2, 0], face: 'proud' }, { at: 1, yaw: -26, look: [-0.3, 0] }] } },
    noise: {
      ayam: { does: 'Leans down to the new noise and listens', outfit: 'hat', keys: [{ at: 0, yaw: -14, look: [-0.2, 0], face: 'surprised' }, { at: 0.5, yaw: -40, tilt: 18, up: -0.4, look: [-0.6, -0.4], face: 'focused' }, { at: 1, tilt: 12 }] },
      zyren: { does: 'Thinks about what a stop would delay', keys: [{ at: 0, yaw: -30, look: [-0.5, 0], pose: 'cross', face: 'smirk' }, { at: 0.5, yaw: -18, pose: 'think', look: [-0.1, 0.5], face: 'thinking' }, { at: 1, look: [0.2, 0.4] }] },
    },
    order: {
      ayam: { does: 'Looks up and works out the new settings', outfit: 'hat', keys: [{ at: 0, yaw: -10, look: [-0.2, 0], face: 'focused' }, { at: 0.5, yaw: 12, tilt: -12, look: [0.4, 0.7], face: 'puzzled' }, { at: 1, yaw: 4, look: [0, 0.3], tilt: -4, face: 'happy' }] },
      zyren: { does: 'Takes out her tablet and moves the plan', keys: [{ at: 0, yaw: -14, look: [0, 0.2], pose: 'rest', face: 'thinking' }, { at: 0.5, yaw: -20, pose: 'read', look: [0, -0.5], face: 'focused' }, { at: 1, look: [-0.3, -0.2] }] },
    },
    repairs: {
      ayam: { does: 'Straightens up and says how long each one takes', outfit: 'hat', keys: [{ at: 0, yaw: -20, look: [-0.3, 0], up: -0.3, face: 'serious' }, { at: 0.55, yaw: -6, up: 0.7, look: [0, 0.1], face: 'excited' }, { at: 1, up: 0.2, face: 'proud' }] },
      zyren: { does: 'Points to the one that goes first', keys: [{ at: 0, yaw: -18, look: [-0.2, -0.2], pose: 'rest', face: 'focused' }, { at: 0.5, yaw: -28, pose: 'point', look: [-0.6, 0.1], face: 'serious' }, { at: 1, face: 'proud' }] },
    },
    talk: {
      ayam: { does: 'Leans across and tells her what he has heard', outfit: 'hat', keys: [{ at: 0, yaw: 30, look: [0.4, 0], face: 'serious' }, { at: 0.5, yaw: 46, look: [0.6, 0.2], tilt: 12, face: 'excited' }, { at: 1, yaw: 40, tilt: 4, face: 'proud' }] },
      zyren: { does: 'Opens her hand and answers him', keys: [{ at: 0, yaw: -34, look: [-0.5, 0], pose: 'cross', face: 'focused' }, { at: 0.55, yaw: -40, pose: 'show', look: [-0.6, 0], face: 'pleased' }, { at: 1, yaw: -30, face: 'proud' }] },
    },
  },

  ayam: {
    hero: { ayam: { does: 'Stretches up and turns to you', outfit: 'hat', keys: [{ at: 0, yaw: -30, look: [-0.3, 0], face: 'happy' }, { at: 0.5, yaw: 6, up: 0.8, look: [0.1, 0.1], face: 'excited' }, { at: 1, yaw: -16, up: 0, face: 'calm' }] } },
    looks: { ayam: { does: 'Looks along the machine, from one side to the other', outfit: 'hat', keys: [{ at: 0, yaw: -44, look: [-0.7, -0.1], face: 'focused' }, { at: 0.7, yaw: 34, look: [0.6, -0.1] }, { at: 1, yaw: 28 }] } },
    doubts: { ayam: { does: 'Tilts his head: something does not add up', outfit: 'hat', keys: [{ at: 0, yaw: 12, look: [0.3, 0], face: 'focused' }, { at: 0.5, yaw: -12, tilt: 22, look: [-0.3, 0.3], face: 'puzzled' }, { at: 1, tilt: 14, look: [-0.4, 0] }] } },
    cause: { ayam: { does: 'Ducks down to the cause', outfit: 'hat', keys: [{ at: 0, yaw: -14, look: [-0.2, -0.3], face: 'serious' }, { at: 0.5, up: -1, yaw: -22, look: [-0.3, -0.8], face: 'focused' }, { at: 1, up: -0.8, look: [0.1, -0.7] }] } },
    knows: { ayam: { does: 'Comes up again, and knows', outfit: 'hat', keys: [{ at: 0, up: -0.5, yaw: -10, look: [0, -0.3], face: 'surprised' }, { at: 0.5, up: 1, yaw: -18, look: [-0.2, 0.2], face: 'excited' }, { at: 1, up: 0.2, face: 'proud' }] } },
    tree: { ayam: { does: 'In his lab coat, follows the parts from the first to the last', outfit: 'scientist', keys: [{ at: 0, yaw: 40, look: [0.6, 0.8], face: 'calm' }, { at: 0.75, yaw: 46, look: [0.7, -0.7], face: 'focused' }, { at: 1, yaw: 30, look: [0.4, 0], face: 'proud' }] } },
    closing: { ayam: { does: 'Turns to the words and winks', outfit: 'hat', keys: [{ at: 0, yaw: -8, look: [-0.1, 0], face: 'calm' }, { at: 0.55, yaw: -30, tilt: 10, look: [-0.4, 0.1], face: 'winking' }, { at: 1, tilt: 4, face: 'happy' }] } },
  },

  zyren: {
    hero: { zyren: { does: 'Uncrosses her arms and opens her hand to her name', keys: [{ at: 0, yaw: 18, look: [0.2, 0], pose: 'cross', face: 'smirk' }, { at: 0.5, yaw: 28, pose: 'show', look: [0.4, 0], face: 'proud' }, { at: 1, yaw: 14, face: 'pleased' }] } },
    walk: {
      zyren: {
        does: 'Walks through a decision from point to point, stops at the options, and leaves the last point to you', walks: true,
        keys: [
          { at: 0, yaw: 24, look: [0.4, -0.1], pose: 'rest', face: 'smirk' }, { at: walk(2.6) }, { at: walk(3.4), pose: 'think', face: 'thinking', look: [0.5, 0] }, { at: walk(3.9) }, { at: walk(4.3), nod: 1 }, { at: walk(4.8), nod: 0 },
          { at: walk(5.3), pose: 'rest', face: 'focused', look: [0.4, -0.1] }, { at: walk(7.6) }, { at: walk(8.4), pose: 'show', face: 'proud', yaw: 18, look: [0.2, 0] },
        ],
      },
    },
    day: { zyren: { does: 'Goes through the list on her tablet', keys: [{ at: 0, yaw: -10, look: [-0.2, 0], pose: 'rest', face: 'smirk' }, { at: 0.42, yaw: -28, pose: 'read', look: [-0.1, -0.5], face: 'focused' }, { at: 1, yaw: -34, look: [-0.6, 0.1], face: 'proud' }] } },
    rule: { zyren: { does: 'Opens both hands to you: the last word is yours', keys: [{ at: 0, yaw: -26, look: [-0.3, 0], pose: 'cross', face: 'serious' }, { at: 0.5, yaw: -4, pose: 'open', look: [0, 0], face: 'pleased' }, { at: 1, yaw: -12 }] } },
    closing: { zyren: { does: 'Waves to you', keys: [{ at: 0, yaw: 26, look: [0.3, 0], pose: 'rest', face: 'smirk' }, { at: 0.42, yaw: 14, pose: 'wave', look: [0.1, 0], face: 'pleased' }, { at: 1, yaw: 10, face: 'proud' }] } },
  },

  agents: {
    duo: {
      ayam: { does: 'Leans forward into the first light', outfit: 'hat', keys: [{ at: 0, yaw: 8, look: [0.2, 0], face: 'calm' }, { at: 0.5, yaw: -18, z: 0.12, tilt: -10, look: [-0.2, 0], face: 'happy' }, { at: 1, tilt: -4 }] },
      zyren: { does: 'Keeps her distance in the second light and folds her arms', keys: [{ at: 0, yaw: -8, look: [-0.1, 0], pose: 'rest', face: 'smirk' }, { at: 0.5, yaw: -20, pose: 'cross', look: [-0.4, 0], face: 'proud' }, { at: 1, yaw: -12 }] },
    },
    ayam: { ayam: { does: 'Looks over to the points of light', outfit: 'hat', keys: [{ at: 0, yaw: 6, look: [0.1, 0], face: 'happy' }, { at: 0.55, yaw: 34, look: [0.6, 0.2], face: 'focused' }, { at: 1, yaw: 38 }] } },
    closer: { ayam: { does: 'Goes closer', outfit: 'hat', keys: [{ at: 0, yaw: 36, look: [0.6, 0.2], face: 'focused', x: 0 }, { at: 0.6, x: 0.5, look: [0.6, 0] }, { at: 1, x: 0.5, up: -0.5, look: [0.6, -0.2] }] } },
    wrong: { ayam: { does: 'Looks up at the one that is wrong', outfit: 'hat', keys: [{ at: 0, yaw: 34, x: 0.5, look: [0.6, -0.1], face: 'puzzled' }, { at: 0.5, up: 0.7, tilt: -10, look: [0.6, 0.6], face: 'surprised' }, { at: 1, up: 0.2, face: 'proud' }] } },
    zyren: { zyren: { does: 'Folds her arms and looks over the floor', keys: [{ at: 0, yaw: -8, look: [-0.1, 0], pose: 'rest', face: 'smirk' }, { at: 0.5, yaw: -24, pose: 'cross', look: [-0.3, -0.4], face: 'proud' }, { at: 1, yaw: -14, look: [0.1, -0.5] }] } },
    back: { zyren: { does: 'Steps back', keys: [{ at: 0, yaw: -10, look: [0, -0.3], pose: 'rest', face: 'focused', z: 0 }, { at: 0.7, z: -0.95, look: [0, -0.5] }, { at: 1 }] } },
    sense: { zyren: { does: 'Points out what comes first', keys: [{ at: 0, yaw: -4, z: -0.95, look: [0, -0.4], pose: 'rest', face: 'thinking' }, { at: 0.5, pose: 'point', yaw: -22, look: [-0.4, 0], face: 'proud' }, { at: 1, yaw: -16 }] } },
    says: {
      ayam: { does: 'Listens to the machine', outfit: 'hat', keys: [{ at: 0, yaw: -36, look: [-0.7, -0.1], face: 'calm' }, { at: 0.6, yaw: -46, tilt: -14, face: 'focused' }, { at: 1 }] },
      zyren: { does: 'Reads on her tablet', keys: [{ at: 0, yaw: 8, look: [0, -0.5], pose: 'read', face: 'focused' }, { at: 1, yaw: 2 }] },
    },
    picks: {
      ayam: { does: 'Bends down to it and knows the cause', outfit: 'hat', keys: [{ at: 0, yaw: -44, tilt: -8, look: [-0.7, -0.4], face: 'focused' }, { at: 0.5, up: -0.7, look: [-0.7, -0.6] }, { at: 1, up: 0.4, yaw: -10, tilt: 0, look: [0, 0.1], face: 'excited' }] },
      zyren: { does: 'Looks up at him', keys: [{ at: 0, yaw: 0, look: [0, -0.4], pose: 'read', face: 'focused' }, { at: 0.6, yaw: -28, look: [-0.7, 0], pose: 'rest', face: 'smirk' }, { at: 1 }] },
    },
    passes: {
      ayam: { does: 'Turns to her and sends it across', outfit: 'hat', keys: [{ at: 0, yaw: 4, look: [0.3, 0.1], face: 'happy' }, { at: 0.5, yaw: 44, tilt: 12, look: [0.7, 0.2], face: 'excited' }, { at: 1, tilt: 6 }] },
      zyren: { does: 'Takes it in her open hand', keys: [{ at: 0, yaw: -30, look: [-0.7, 0], pose: 'rest', face: 'smirk' }, { at: 0.6, pose: 'show', face: 'surprised' }, { at: 1, face: 'pleased' }] },
    },
    decides: {
      ayam: { does: 'Watches her', outfit: 'hat', keys: [{ at: 0, yaw: 42, tilt: 4, look: [0.7, 0.2], face: 'happy' }, { at: 1, yaw: 36, look: [0.6, 0.3] }] },
      zyren: { does: 'Ticks off one task after the other', keys: [{ at: 0, yaw: -22, look: [-0.4, -0.2], pose: 'rest', face: 'smirk' }, { at: 0.3, yaw: -14, pose: 'read', look: [-0.1, -0.5], face: 'focused' }, { at: 1 }] },
    },
    yours: {
      ayam: { does: 'Turns to you', outfit: 'hat', keys: [{ at: 0, yaw: 30, look: [0.4, 0.1], face: 'happy' }, { at: 0.6, yaw: 0, up: 0.4, look: [0, 0], face: 'proud' }, { at: 1 }] },
      zyren: { does: 'Folds her arms and looks at you', keys: [{ at: 0, yaw: -16, look: [-0.1, -0.4], pose: 'rest', face: 'focused' }, { at: 0.6, yaw: -10, pose: 'cross', look: [0, 0], face: 'proud' }, { at: 1 }] },
    },
  },
} as const satisfies Record<string, Record<string, Pair>>;

/** What somebody does beside a block, by its address, such as "home/about". */
export function momentOf(address: string, who: 'ayam' | 'zyren'): Moment | undefined {
  const [page, key] = address.split('/') as [string, string];
  return (moments as Record<string, Record<string, Pair>>)[page]?.[key]?.[who];
}
