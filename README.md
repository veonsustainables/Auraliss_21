# AURALISS website

## Run it

```
npm install
npm run dev
```

Open the address shown in the terminal. `npm run build` checks the code and builds the site into `dist/`. `npm run preview` shows that built version.

## Publish on GitHub Pages

`.github/workflows/pages.yml` builds the site on every push to `main` of a GitHub repository and puts it on the branch `gh-pages`, which GitHub Pages shows. The address is then `https://<owner>.github.io/<repository>/`. This version is in `veonsustainables/Auraliss_21`, at https://veonsustainables.github.io/Auraliss_21/. The versions before it are in `Auraliss_17`, `Auraliss_18` and `Auraliss_19`.

One-time setup, if GitHub has not switched Pages on by itself: in the repository, open **Settings → Pages**, choose **Source: Deploy from a branch**, then the branch **gh-pages** and the folder **/ (root)**.

Internal links are written with `link()` from `src/lib/link.ts`, so they work at the root and in the repository folder. Write a new link the same way.

Before and after publishing, `node qa/health.mjs` opens every page like a visitor and looks for anything broken, on a folder or on the published address, in the engines of Chrome, Firefox and Safari.

## Where to add things

| What | Where |
|---|---|
| **Logo** | `public/logo.svg` (or `public/logo.png`). Transparent, in white or turquoise. It then appears in the header, footer and loader. |
| **Background videos** | `public/videos/`, as `.mp4` or `.webm`. They play in the full-screen section of the home page, in your colours, and dissolve into each other. No code change. |
| Page headlines and summaries | `src/data/pages.ts` |
| Slogan, menu, contact details | `src/data/site.ts` |
| Home page copy, quotes, team | `src/data/home.ts` |
| **The six products and three services**: names, one-line texts, addresses | `src/data/catalogue.ts`. The menu, footer, Home, overview pages and contact form all read it. |
| Automation as a Service: headline options, steps, dashboards, alert | `src/data/factory.ts`. Three headlines are in `headlines`. The number in `headline` picks one: 0, 1 or 2. |
| Ayam, Zyren, Nimolink, Eidos and Guardian | `src/data/products.ts` |
| Agents page, with the hand-off | `src/data/agents.ts` |
| Services and Auraflow, research, contact form | `src/data/services.ts`, `research.ts`, `contact.ts` |
| **What Ayam and Zyren do, feel and wear**, page by page | `src/data/moments.ts`. Then run `npm run build` and `npm run cast`. |
| Blog posts | `src/content/blog/`, one `.md` file per post. Remove `placeholder: true` when a post is real. |
| **Sound files (stems)** | `public/audio/`, as `.mp3`, `.m4a`, `.ogg` or `.wav`. Optional. They play under the generated sound. No code change. |
| Loudness, brightness and notes of the sound | `src/audio/config.ts` |
| Colours, type, spacing, timing | `src/styles/tokens.css` and `src/motion/tokens.ts` |

All copy is draft. Anything that starts with "Placeholder" needs real content. While developing, a line under the footer names the files that hold that page's copy.

## Not connected yet

- **Contact form.** It checks the answers and sends nothing. Add your email service at the marked line in `src/motion/form.ts`, then change the messages in `src/data/contact.ts`.
- **Guardian.** The page describes it, but all its text is draft. Change `guardian` in `src/data/products.ts` and its line in `src/data/catalogue.ts`. The small note "Draft copy" on the page is `note` in the same place.
- **Ayam and Zyren** are characters on the site. They do not answer questions yet, and no page says that they do.

## Who is who

| Name | What | Where it appears |
|---|---|---|
| **Ayam** | AI Super Engineer. A drop of golden gel with two large dark eyes and a white hard hat. | Home, Products, Ayam, Agents. On the first screen only on the Ayam page |
| **Zyren** | Super Admin. A small, calm figure in a dark hood, with a long coat and a cape lined in turquoise. | Home, Products, Zyren, Agents. On the first screen only on the Zyren page |

## Place a character or a machine

A character has a place beside a block of text, and the block says what they do there. The actions are in `src/data/moments.ts`:

```astro
<section data-act="home/about">
  <h2>…</h2>
  <Figure who="zyren" right="1.5vw" from="right" describe />
</section>
```

They scroll with the text and walk or bounce to the next place. One block, one calm action. Leave room for them in the layout, so that they never stand over words. Size and floor line are the same everywhere (`--stature`, `--ayam` and `--floor` in `src/styles/tokens.css`). [docs/characters.md](docs/characters.md) describes it.

A machine is an empty box: `<Mark actor="motor" class="my-box" ask={{ yaw: -28 }} describe />`.

## Change the characters

They are made in code, in `src/stage/characters/`. [docs/characters.md](docs/characters.md) says which file does what. After a change, photograph the still pictures for visitors without motion (the dev server has to run on port 4331):

```
npm run stills -- ayam zyren
```

If you get real `.glb` models one day, load them in `ayam.ts` and `zyren.ts` in place of the shapes in `gel.ts` and `figure.ts`.

## Dashboards

The dashboards are drawn in code, in `src/components/factory/Dash.astro`, and every one is labelled "Illustrative demo data". When you have pictures of the real ones, put them into `references/dashboard/`. They can then be redrawn to match. That folder is never published.

Automation as a Service means live data from machines that exist already: sensors, hardware at the machine, software, and a phone or a browser. The system reads. It never controls or replaces a machine. [docs/factory-audit.md](docs/factory-audit.md) lists what was corrected in v2.2. New text and pictures have to follow the same rule.

## Scroll sequences

[docs/motion-inventory.md](docs/motion-inventory.md) lists them all. Lists that move are `<Rows kind="…" />`, for example `kind="plugs"`. To remove a scene, delete its line in the page, for example `<Graph />` in `src/pages/index.astro`. Posts are sorted into topics on the Blog page by the list `of` in `src/data/sequences.ts`.

**When a section moves** is one rule for the whole site, in `src/lib/timing.ts`: 0 % until it can be seen, 12 % while it comes in, the rest while it holds, and it lets go at 100 %. Put `<Hold name="…">` around a section to give it a hold. How long it holds is one number for laptops and one for phones, `--hold` in `src/styles/timing.css`. Open a page with `?debug=scroll` to see every section with its percentage and its marks. More in [docs/timing.md](docs/timing.md).

## Set the light of a section

`data-scene="dawn"` picks one of the settings in `src/stage/weather.ts`: `dawn`, `corona`, `studio`, `studioLeft`, `hall`, `silk`, `still`, `dusk`, `day`. The light then moves from one section to the next by itself. `data-air='{"auraX":0.4}'` adjusts one value, `data-ground="light"` makes a daylight section, and `data-video="0.5"` shows the background videos there.

## Tune the sound

The sound is made live in the browser, from oscillators and noise. There is no recording, so there is no loop: chords, small notes and filters draw new random values every time.

All settings are in `src/audio/config.ts`. Change a number, save, and switch the sound off and on again.

| Setting | What it does |
|---|---|
| `volume` | Loudness of everything. 0.25 is the default. |
| `brightness` | 0.6 is dark and soft, 1.5 is bright and clear. |
| `pingDensity` | How often small notes appear. 0 is never, 2 is twice as often. |
| `root`, `scale` | The key, and the notes that may be used. |
| `levels` | Balance between pad, drone, air, shimmer, small notes, pulse, character chimes, clicks and your own files. 0 switches a part off. |
| `scroll` | How much scrolling opens the sound. |
| `moods` | What each page asks for: brighter, sparser, with a pulse, or settled on one chord. |

Your own files in `public/audio/` are optional. They are played in long pieces that start at random places and melt into each other. Use calm material of 40 seconds or more, in D major or without a clear key. `levels.stems` sets how loud they are.

Browsers allow sound only after a click, tap or key press. A first visit to the home page therefore ends the loader with **Enter with sound** and **Enter muted**. The choice is remembered, so the buttons do not come back, and a remembered "on" starts with the first click. To see the buttons again, delete `auraliss-sound` from the browser's local storage, or open a private window.

`engine.ts` makes the sound, and `sound.ts` tells it about scrolling, sections, pages and characters and runs the button in the header.

## Change a model

The machines are original shapes described in code, in `scripts/models/`. After a change:

```
npm run models -- motor
npm run stills -- motor
```

`models` rebuilds the file in `public/models/`. `stills` photographs it for visitors who see the site without motion. It needs the dev server running on port 4331, and Playwright (`npm i --no-save playwright`).

## Test it

The tests look at the built site in Chrome, so run `npm run build` first. They need Playwright (`npm i --no-save playwright`).

| Command | What it checks |
|---|---|
| `node qa/timing.mjs dist` | Every section that moves: 0 % when it first appears, 20 % at most when it has come in, 100 % when it lets go, how long it holds, and that only one moves at a time. `--size 390x844` for a phone, `--extra` also after a reload halfway down, a resize and a page change |
| `node qa/fling.mjs dist` | Fast scrolling: what has been flung past shows its last picture, nothing plays on, and a pose is never more than 0.3 s behind |
| `node qa/steps.mjs` | Every page with single steps of the mouse wheel: each step brings new words or a new part of a picture. Another size: `node qa/steps.mjs dist --size 1366x650` |
| `node qa/overlaps.mjs` | Every page: no words on words, nothing cut off, at 1920x950, 1536x730, 1366x650, 1024x768 and 390x844 |
| `node qa/travel.mjs` | Ayam and Zyren: they scroll with their text, no jump and no frame without them, the right action after a fling, nothing flips between two blocks, at rest within half a second, never over words, never without words. One part, page and size: `node qa/travel.mjs dist fling zyren 1366x650` |
| `node qa/live.mjs` | Small motion without scrolling, eyes on the mouse and on a finger, who is on which page and first screen, a changed window, a reload further down. One part: `node qa/live.mjs dist eyes` |
| `node qa/header.mjs` | The header and both menus on every page, at the top, middle and bottom. Also `dist touch` |
| `node qa/phone.mjs` | Every page as a phone shows it, at six sizes from 360x740 to a tablet and a phone held sideways: as wide as the screen, nothing under 12 px, everything to tap at least 44 px, no section holds for longer than half a screen, no empty screen, no errors. Safari's engine: `--engine webkit` |
| `node qa/menu.mjs` | The menu of a phone on every page, with a finger: it fills the screen, Products and Services show all six and all three, and it closes after a choice |
| `node qa/smooth.mjs dist` | How smoothly one section scrolls with a slowed processor, and what costs the time. Run it alone |
| `node qa/products.mjs` | All six products stay visible, also when scripts fail |
| `node qa/pages.mjs` | Every page: console, links, width, no words on words, no picture held for longer than a screen, characters loaded only where they appear |
| `node qa/visit.mjs` | Clicking from page to page without a reload, and changing the window: the characters stand as after a fresh load, and the menus open |
| `npm run cast` | One action for each block of text, and how often Ayam wears his hard hat |

## Compare two versions

`node qa/shoot.mjs after dist` photographs every page of the built site, and `node qa/compare.mjs before after` lists every difference in text, place, size, font and colour from the frozen version. Both explain themselves at the top of the file. [docs/v2.2-differences.md](docs/v2.2-differences.md) is the list for this version. [docs/motion-inventory.md](docs/motion-inventory.md) lists the sequences that exist.

`node qa/shots.mjs laptop-after dist` makes comparable pictures at laptop sizes, every window height, and `node qa/same.mjs laptop-before laptop-after` compares them pixel by pixel. That shows whether a change for phones has touched the laptop version.

## How it works

- **Stage** (`src/stage/`): one Three.js canvas behind every page. It is kept when the page changes, so the background never restarts. `atmosphere.ts` paints the air, `picture.ts` puts each frame together, `actor.ts` places characters and machines. A page loads only what it shows.
- **Motion** (`src/motion/`): `scenes.ts` runs the steps of a scene, `reveal.ts` brings in text, `sequences/` holds the scroll sequences, `pages/` holds what only one page does. The page always scrolls at its normal speed. Sections that move hold with `position: sticky`, and nothing takes over the scroll.
- **Phones** (below 1024 px): the same pages and components with a layout of their own, in `@media (max-width: 63.99rem)` and behind `onPhone()`. Large drawings have a second, standing version in the same component. [docs/mobile.md](docs/mobile.md) says what is different and why.
- **Without motion**: visitors who prefer reduced motion, or who use the switch in the footer, get still pictures and the same content. The same applies without WebGL.
