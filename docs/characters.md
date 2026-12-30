# Ayam and Zyren

Both are real 3D models, written in Three.js code and modelled after the pictures in `references/characters/`. The reference pictures themselves are never shown on the site and never published.

- **Ayam, AI Super Engineer:** a glossy drop of golden gel with two large dark eyes. No body, no mouth. In most scenes he wears his white hard hat.
- **Zyren, Super Admin:** a small, calm figure in a dark hood, with a long open coat, one light and one dark sleeve, and a cape lined in turquoise.

`qa/characters/` holds pictures of both from the front, side, back and at an angle, next to the references (kept out of git, because the references are in them). `node qa/characters.mjs` makes them again.

## They travel with the text

- The text scrolls normally. Each of them has an empty **place** beside a block of text (`src/components/Figure.astro`) and scrolls with it. While their section holds, they hold with it.
- `data-act="home/about"` on a block says which action belongs to it. The actions are in `src/data/moments.ts`: **one calm action for each block**, with a pose before, the action, and a pose after.
- The block nearest to the reading line (the middle of the window, on phones a little lower beside a picture) decides. Another one takes over only when it is nearer by 6 percent of the window, so nothing can flip back and forth between two.
- When the next block has its own place, Zyren walks there and Ayam bounces, or they step in from the side or from further back. Nobody is ever in two places.
- How far an action has come is the same number the rest of the section moves by (`src/lib/timing.ts`): 0 until they can be seen, 12 % when the section begins to hold, 100 % when it lets go. The pose is there at most 0.3 s later.

## Why nothing can jump

- The scroll never sets a pose or a position. It only says what is **wanted**. Every value then goes there by itself (`Follow` in `living.ts`), and there is exactly one thing that moves it.
- Speed limit: 2.7 metres a second across the page, 2.2 toward you. Poses blend in about 0.4 seconds. When the scroll stops they are there within half a second.
- While the page rushes past faster than 1.5 windows a second, they stay with what they are doing. The next action is the one of the block where the page comes to rest. The ones in between are not played.
- Zyren's feet stay where she puts them down until it is their turn. In her walk through the decision she keeps the pace of somebody who walks, and the lights on the floor read the same number (`paced` in `src/lib/moment.ts`).

## What goes on without scrolling

A second, small layer lies on top (`living.ts`). It never starts, stops or replaces an action.

| What | How |
|---|---|
| Breathing, blinking, a slight float and jiggle (Ayam), a gentle sway of the coat (Zyren) | About 1 percent of their height on average. The largest is Ayam's float, 4 percent up and down over a few seconds |
| Eyes | Follow the mouse anywhere on the page. Ayam's eyes slide over his face, under the hat and never off it. Zyren has pupils of their own |
| Head | Follows a little, by 9.6 degrees at most |
| On a phone | The eyes follow a finger, then go back to the middle |
| Closed eyes | Do not follow |

## Zyren's clothes

Coat, overcoat, cape and lab coat are one garment. It hangs on eight chains of three joints each (`cloth.ts`): seven around the hem and one for the narrow panel in front. The chains hang on her chest, so they are pulled along by steps, turns and arms, are blown by fast scrolling, and settle. Her legs push the cloth from inside. Her arms are always outside the coat, and the cloth makes a soft hollow where one lies on it.

## Where they are

| Page | Who | Blocks of text |
|---|---|---|
| Home, Products, Agents | both | four, six and twelve, nobody on the first screen |
| Ayam | only Ayam, also on the first screen | seven |
| Zyren | only Zyren, also on the first screen | five |
| Everything else | nobody, and their models are not loaded | none |

On the Ayam page Zyren's model is not loaded, and the other way round. [placements.md](placements.md) lists every place. [expressions.md](expressions.md) is the table of faces and outfits, written by `npm run cast`. That command also stops with an error if a block has no action or more than one, if someone is on the wrong page, or if Ayam has his hard hat in less than 70 percent of his.

## Size

Set once, in `src/styles/tokens.css`:

| Value | What |
|---|---|
| `--stature` | Zyren's height. A smaller one for phones |
| `--ayam` | Ayam's box as a share of hers, with the hat. His body is about 40 percent of her height |
| `--floor` | The floor line, from the top of the window |

Only the first screen and the turntable on the Ayam page are larger (`grow`, at most 1.2).

## Where things are

| What | Where |
|---|---|
| What they do on each page | `src/data/moments.ts` |
| Which block is read, how far it has passed, the pace of the walk | `living.ts`, `src/lib/moment.ts` |
| Their places in the layout | `src/components/Figure.astro` |
| Ayam: body and movement | `src/stage/characters/ayam.ts` |
| Ayam: the gel and the eyes | `gel.ts` |
| Zyren: movement | `zyren.ts` |
| Zyren: body, coat and face | `figure.ts` |
| Zyren: the chains of her clothes | `cloth.ts` |
| What both share: where they stand, the way there, blending, eyes, blinking | `living.ts` |
| Light, edge light, shadow | `look.ts` |
| Expressions as numbers | `faces.ts` |
| Hard hat, glasses, lab coat | `hat.ts`, `wear.ts` |

After a change, make the still pictures again: `npm run stills -- ayam zyren`. Then build and run `node qa/travel.mjs` and `node qa/live.mjs`.
