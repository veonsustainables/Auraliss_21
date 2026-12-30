# The website on a phone

One website, one code base, the same addresses. Everything below 1024 px follows the phone rules on this page. From 1024 px on the approved laptop version is untouched.

Starting point: tag `before-mobile`. Work: branch `mobile`. Pictures: `qa/laptop-before`, `qa/laptop-after`, `qa/mobile-before` and `qa/mobile-after` (not published).

## Why it looked shrunk

| Suspected | Found |
|---|---|
| Viewport tag missing or wrong | No. It was right |
| Something wider than the screen | No page was wider. But on three pages single lines ran out of the window: Blog, Zyren, Automation |
| Fixed pixel widths and `min-width` | Not the cause |
| **Drawings and dashboards scaled down** | **Yes, the main cause.** They were sized by the width of the window (`cqw`, `em`, the view box of a drawing), so their words shrank with them: 3.3 to 11.8 px on nine pages |
| **Text sized only in `vw`** | Yes, in some headings and in the words inside the drawings |
| Also found | The laptop scenes were kept: a picture that holds still while text passes, with half a screen of nothing around it, three narrow columns, and a header and a footer built for a mouse (links 32 px high) |

## What was wrong, page by page

Seen in the pictures of 360x740, 390x844 and 430x932 (`qa/mobile-before`).

| Page | Problems |
|---|---|
| Every page | Footer in one narrow column, 2.5 screens long, links 32 px high. Header 80 px high. The menu was a list without a clear order |
| Home | The pump drawing shrunk until nothing could be read. Words of the showcase half hidden behind the shutter. The plan of nine blocks tiny |
| Products | Six products in three narrow columns. Words on the ring cut |
| Ayam | The opened motor tiny, its parts in two narrow columns. The label "Height" lost. Large gaps |
| Zyren | Words of her walk cut on both sides. The dial with empty space around it |
| Nimolink | Small motor, the three signals cut, one large gap |
| Eidos | Labels tiny. The note lay on "7 of 7 found" |
| Guardian | Companies and cards tiny, then a long empty stretch |
| Auraflow | Machine small, the drawing of its twin 1.9 times as wide as the screen. The two futures on two different screens |
| Agents | Pictures that hold still with empty areas beside them. Text too dim |
| Services | The emblem lay over the edge |
| Automation | The factory drawing tiny. Words on the laptop and the phone unreadable (about 5 px). The three choices in three narrow cells |
| Electrical | Words in the cabinet 7 to 11 px |
| Application | The lying screen unreadable |
| Research | The papers cut left and right |
| Blog | Lines of the list pushed out of the window. The hand of cards cut, its words hidden |
| Contact | Good already. The button was narrow |

## What a phone gets now

- **One column.** Text 16 px or more, nothing under 12 px, buttons and links at least 44 px high.
- **Header** 64 px: name, sound, menu. The menu fills the screen. Products and Services open on tap and show all six and all three. A choice closes it.
- **Pictures were built again for a standing screen**, not shrunk:
  - Home: the drawing from the pump to the app runs from top to bottom.
  - Ayam: the opened motor stands upright, with every part named beside it.
  - Zyren: one large line for each step of her decision, and the choices beside her.
  - Nimolink: name, motor, words, then three signals over the full width.
  - Eidos: the things stand on three shelves.
  - Guardian: a line down the page, with one company after the other.
  - Auraflow: machine, stream, twin, then the control.
  - Automation: five pictures instead of one long drawing. Four tabs change what the app shows.
  - Electrical: drawing, cabinet and gauges as three pictures.
  - Application: sketch, parts and data, one below the other.
  - Research: papers over the full width. Blog: the cards open downwards.
- **Scrolling is the phone's own.** No smooth scroll. Since fix brief 5 a section that moves holds for half a screen ([timing.md](timing.md)). Before that nothing held still, except Zyren's six steps, for one extra screen.
- **Characters** are on the same pages as before, in a space of their own above or below the text. One calm action each, and their eyes follow the finger. One addition: Zyren stands in "It tells you, and then it is your turn", because the brief names her there. She is not there on a laptop.
- **Browser bars and notches**: heights use `svh`, and the edges keep the safe area free.
- **Speed**: pixel ratio 1.5 at most, fewer particles, a simpler background, characters are loaded shortly before they appear, and what is off the screen is not drawn.
- Reduced motion and phones without 3D get the same order with still pictures.

## The slow section: "It tells you, and then it is your turn"

Measured with `qa/smooth.mjs`, processor slowed four times.

Three runs of each version, with nothing else running. The first columns give the range, the last one the average.

| | Pictures a second | Late pictures | Longest stop | Scripts, layout, painting for each picture |
|---|---|---|---|---|
| Laptop 1366x650, before | 49.5 to 52.6 | 8 to 14 % | **333 to 350 ms** | 4.6, 6.2, 5.8 ms |
| Laptop 1366x650, after | 59.1 to 59.9 | 0 to 2 % | **33 to 50 ms** | 3.3, 2.1, 5.6 ms |
| Phone 390x844, before | 59.7 | 0 % | 33 ms | 2.5, 1.1, 6.4 ms |
| Phone 390x844, after | 60.0 | 0 % | 17 ms | 1.7, 0.2, 0.6 ms |

**Cause 1, the stop.** At the first step of the scroll two curves were measured with up to 900 questions to the browser each (`getPointAtLength`). That alone took 319 ms. Now the points are calculated from the drawing (`spread()` in `src/motion/sequences/kit.ts`).

**Cause 2, the rough scrolling after it.** The section wrote new styles, among them `left` for the marker, and then smooth scroll, ScrollTrigger and the stage asked for positions. So the browser laid out the page in the middle of a picture. The marker moves by `transform` now, and positions are measured once.

**Looked at and ruled out:** the 3D canvas behind it, blur, shadows, the moving rings and the charts. Without each of them, and without all of them, the stop was still there (47.7 to 50.5 pictures a second, 317 to 383 ms).

On the phone the section was not slow in this measurement, but its words were about 5 px high. It is now in the order of the brief: heading, text, chart with its limit line, alert, Zyren, three choices, note.

The same measurement over whole pages at 390x844 is in the table under "Results".

## Results, 30 December 2026

Chrome on this computer, on the finished build, if nothing else is said.

| Test | Result |
|---|---|
| `qa/phone.mjs`: width, text size, tap size, nothing holds still, no empty screen, console. All 20 pages at 360x740, 390x844, 430x932, 768x1024, 844x390 and 740x360 | passed, 840 of 840. Before: 0 of 20 pages had large enough links, and 9 of 20 had text under 12 px |
| The same at 390x844 in the engines of Safari and Firefox | passed |
| `qa/menu.mjs`: menu on every page, and at all six sizes. Safari's engine too | passed |
| `qa/overlaps.mjs` at 360x740, 390x844, 768x1024 and 844x390 | passed |
| `qa/travel.mjs`, `qa/live.mjs` at 390x844: characters travel with the text, stand in their own space, eyes follow a finger | passed |
| `qa/same.mjs laptop-before laptop-after`: 420 pictures at 1920x950, 1536x730 and 1366x650 | 400 the same. In the other 20 something runs by the clock (rings, dots, waves). The old version photographed twice differs from itself in the same way, and by the same amount |
| Old and new at 1024x768, 136 pictures | 133 the same, the others by 0.23 % at most, for the same reason |
| `qa/pages.mjs`, `products.mjs`, `header.mjs`, `visit.mjs`, `live.mjs` on a laptop | passed |
| `qa/health.mjs`, with 3D and without | passed |
| `qa/travel.mjs` on a laptop | one value just over the limit: at the end of her walk Zyren needs 533 ms to stand still, the limit is 520. The old version needs 533 ms too |
| `qa/steps.mjs` at 390x844 | on five pages there are 3 or 4 steps of 100 px with nothing new to read. That is the height of one character, who stands between the texts, as the brief asks |
| `npm run build` | passed, no errors |

### Whole pages, processor four times slower, 390x844

| Page | Before | After |
|---|---|---|
| Home | 60.0 pictures a second, longest stop 33 ms | 60.0, 17 ms |
| Ayam | 60.0, 17 ms | 60.0, 17 ms |
| Zyren | 60.0, 17 ms | 60.0, 17 ms |
| Agents | 59.9, 33 ms | 60.0, 17 ms |

### What needs a real phone

- How well the characters keep up with a fast finger. The page is scrolled by the phone, the characters are drawn by the site, so they can be one picture behind.
- Browser bars that come and go, and the notch.
- Sound after the first tap, on an iPhone with the silent switch.
- Speed, warmth and battery on a mid-range Android phone. A slowed laptop processor says little about the graphics chip of a phone.
- The keyboards of the contact form.
