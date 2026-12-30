# Progress

## Scroll timing, 30 December 2026

On the branch `scroll-timing`, from the tag `before-timing`. The rule, the causes and all measurements are in [timing.md](timing.md).

**Published on 30 December 2026** in `veonsustainables/Auraliss_21`, at https://veonsustainables.github.io/Auraliss_21/, when the user asked for it. The pictures in `references/`, the comparison pictures in `qa/` and the brief documents stay on this computer.

| Step | State |
|---|---|
| 0. Commit, tag, branch | done |
| 1. Find the cause | done. `?debug=scroll` shows every section with its percentage and marks |
| 2. One timing rule for every scroll animation | done, for the page and for both characters |
| 3. Short holds | done. 70 % of the window on a laptop, 50 % on a phone, never more than one window |
| 4. Fast scrolling | done. A pose is at most 0.3 s behind, except after a jump over a third of Zyren's walk. What has been flung past is finished |
| 5. Tests | done, see the tables in [timing.md](timing.md) |

## The website on a phone, 30 December 2026

On the branch `mobile`, from the tag `before-mobile`. Everything about it is in [mobile.md](mobile.md).

**Published on 30 December 2026** in `veonsustainables/Auraliss_20`, at https://veonsustainables.github.io/Auraliss_20/, when the user asked for it. The pictures in `references/`, the comparison pictures in `qa/` and the brief documents stay on this computer.

| Step | State |
|---|---|
| 0. Tag, branch, pictures of every page before | done |
| 1. Why it looked shrunk | done. Drawings and dashboards were scaled down together with their words |
| 2. Design for the phone | done, every page, in the same code and at the same addresses |
| 3. Scrolling and characters | done. Nothing holds still except Zyren's six steps |
| 4. The slow section | done. The longest stop on a laptop fell from about 340 ms to 50 ms or less, with a processor four times slower |
| 5. Phone performance | done. Not measured on a real phone |
| 6. Tests | done, see the table in [mobile.md](mobile.md) |

## Published on 29 December 2026

In `veonsustainables/Auraliss_19`, at https://veonsustainables.github.io/Auraliss_19/, when the user asked for it. The whole history is there, and the versions before are the tags `start`, `before-fix`, `before-fix-2` and `before-fix-3`. The pictures in `references/`, the comparisons in `qa/characters/` and the brief documents stay on this computer.

Every push to `main` builds the site and puts it on the branch `gh-pages`, which GitHub Pages shows.

Before that every page was opened like a visitor does (`qa/health.mjs`), and what was broken was repaired. The list is at the top of [bugs.md](bugs.md).

| Opened with | Pages | Result |
|---|---|---|
| Chrome, 1440 x 900 and 390 x 844, on the published address | all 19, both sizes | nothing broken |
| Firefox, 1440 x 900 | all 19 | nothing broken |
| Safari's engine, 1440 x 900 or 390 x 844 | all 19 | nothing broken |
| A device without 3D graphics | the nine with the most movement, both sizes | nothing broken |
| Clicking through the published site: menus, back, forward, reload in the middle, a wrong address | Chrome, Firefox, Safari's engine | nothing broken |

Not tested: a real iPhone, a real Android phone, Safari on a Mac.

Known: on phones five pages have a stretch of 3 or 4 steps of 100 pixels with nothing new to read, as high as one character.

## The third fix, 29 December 2026

On the branch `fix-characters-travel`, from the tag `before-fix-3`.

| Step | State |
|---|---|
| 0. Tag, branch, list of every hold | done, see [holds.md](holds.md) |
| 1. No waiting | done. All holds and spacers for characters are gone. Seven sections still hold still, because their words change at each step |
| 2. Characters travel with the text | done, see [characters.md](characters.md) and [placements.md](placements.md) |
| 3. One calm action per block, speed limit | done, 45 actions beside 34 blocks. Hard hat in 21 of Ayam's 23 (91 percent) |
| 4. Flicker | done, the causes are in [bugs.md](bugs.md) |
| 5. Overlapping text | done, on all pages at five sizes |
| 6. Tests | done, see below |

### Results

Chrome on this computer, on the finished build. "Five sizes" are 1920 x 950, 1536 x 730, 1366 x 650, 1024 x 768 and 390 x 844.

| Test | Sizes | Result |
|---|---|---|
| Single wheel steps, every page: never more than two steps in a row without something new (`qa/steps.mjs`) | 1440 x 900 and the four large ones of the five | all 19 pages passed at each size. Before: 18 of 19 failed at 1440 x 900, with up to 19 empty steps in a row |
| The same on a phone | 390 x 844 | 13 of 19 passed. The other six have a stretch of 3 or 4 steps, see below |
| Characters in wheel steps and hard flings: no jump, no flash, speed limit, no action played on the way, the right one at rest (`qa/travel.mjs`) | five sizes and 1440 x 900 | 1,976 checks passed |
| To and fro over the border of two blocks: no flipping | the same six | 145 passed |
| Nobody over words or under the header, nobody alone on the screen | the same six | 1,669 and 30 passed |
| Standing still half a second after the scroll. Who still has a way to go gets the time for it at walking pace | the same six | 262 of 270. See below |
| Words over words, cut words, sideways scrolling, console (`qa/overlaps.mjs`) | 19 pages at the five sizes | 380 checks passed. The build before fails with "What she keeps an eye on" at all four large sizes |
| Eyes and head on the mouse, touch, small motion, new window size, reload, first screens, one character per page (`qa/live.mjs`) | 1440 x 900, 390 x 844 | 722 checks passed |
| Header and menus on every page (`qa/header.mjs`) | mouse, tablet, phone | 2,010 checks passed |
| Every page (`qa/pages.mjs`), six products (`qa/products.mjs`), clicking through the site (`qa/visit.mjs`) | 1440, 1024, 390 | all passed |
| Empty pictures while the window or the quality changes | 1440 x 900 | none in 804 frames |

### What is not perfect

- **At rest within half a second:** when one of them still has a way to go as the page stops, it takes longer, because the speed is limited. Zyren's last footstep then comes after 0.6 to 0.9 seconds. The longest are in her walk through the decision, which was to stay as it is, and at 1366 x 650.
- **In that walk** she may go up to 5.4 metres a second in a hard fling, so that she stays beside her point. Everywhere else the limit is 2.7.
- **On phones** six pages have a stretch of 3 or 4 steps of 100 pixels with nothing new to read. That is the height of one character, and the sizes were to stay. There are always words on the screen beside them.

### Height of each page, before → after, in pixels

| Page | 1440 x 900 | 1920 x 950 | 1536 x 730 | 1366 x 650 | 1024 x 768 | 390 x 844 |
|---|---|---|---|---|---|---|
| / | 19,302 → 11,363 | 20,507 → 12,200 | 16,599 → 10,247 | 15,407 → 9,688 | 16,917 → 10,095 | 19,883 → 12,723 |
| /agents | 12,959 → 8,273 | 13,661 → 8,759 | 10,637 → 7,009 | 9,536 → 6,342 | 11,137 → 7,170 | 12,784 → 7,829 |
| /blog | 5,801 → 4,289 | 6,166 → 4,570 | 5,226 → 3,992 | 4,924 → 3,812 | 5,174 → 3,869 | 5,874 → 4,507 |
| /blog/questions-before-you-connect-a-machine | 3,341 → 3,197 | 3,779 → 3,627 | 3,311 → 3,183 | 3,207 → 3,079 | 3,013 → 2,885 | 3,368 → 3,165 |
| /blog/what-is-a-digital-twin | 2,681 → 2,537 | 2,875 → 2,723 | 2,647 → 2,519 | 2,579 → 2,451 | 2,440 → 2,312 | 2,910 → 2,708 |
| /blog/where-to-start-with-automation | 2,896 → 2,752 | 3,182 → 3,030 | 2,872 → 2,744 | 2,786 → 2,658 | 2,593 → 2,465 | 3,039 → 2,836 |
| /contact | 1,602 → 1,602 | 1,615 → 1,615 | 1,591 → 1,591 | 1,593 → 1,593 | 1,550 → 1,550 | 2,702 → 2,702 |
| /products | 15,073 → 7,660 | 15,916 → 8,119 | 12,473 → 6,510 | 11,251 → 5,967 | 12,978 → 6,647 | 14,395 → 7,745 |
| /products/auraflow | 8,067 → 4,647 | 8,522 → 4,912 | 6,816 → 4,051 | 6,241 → 3,788 | 7,118 → 4,263 | 8,107 → 5,086 |
| /products/ayam | 11,642 → 7,262 | 12,451 → 7,828 | 9,952 → 6,418 | 9,145 → 5,971 | 10,101 → 6,353 | 11,803 → 7,478 |
| /products/eidos | 6,175 → 4,033 | 6,523 → 4,262 | 5,262 → 3,514 | 4,822 → 3,251 | 5,387 → 3,554 | 6,207 → 4,384 |
| /products/guardian | 6,625 → 5,041 | 6,998 → 5,326 | 5,627 → 4,331 | 5,147 → 3,979 | 5,825 → 4,469 | 6,038 → 4,822 |
| /products/nimolink | 7,255 → 5,041 | 7,665 → 5,328 | 6,237 → 4,441 | 5,785 → 4,177 | 6,409 → 4,606 | 7,152 → 5,203 |
| /products/zyren | 14,895 → 7,373 | 15,725 → 7,861 | 12,251 → 6,350 | 11,012 → 5,822 | 12,790 → 6,500 | 13,670 → 7,325 |
| /research | 7,824 → 4,943 | 8,244 → 5,172 | 6,609 → 4,283 | 6,061 → 3,965 | 6,782 → 4,346 | 7,755 → 5,590 |
| /services | 9,810 → 7,506 | 10,244 → 7,812 | 8,380 → 6,489 | 7,780 → 6,040 | 8,598 → 6,622 | 9,376 → 7,055 |
| /services/application | 7,824 → 5,358 | 8,255 → 5,670 | 6,604 → 4,647 | 6,022 → 4,291 | 6,805 → 4,713 | 7,238 → 5,255 |
| /services/automation | 12,865 → 9,125 | 13,561 → 9,699 | 10,812 → 7,880 | 9,869 → 7,289 | 11,260 → 8,048 | 12,026 → 9,030 |
| /services/electrical-instrumentation | 7,194 → 4,926 | 7,590 → 5,196 | 6,093 → 4,275 | 5,595 → 3,987 | 6,348 → 4,408 | 6,833 → 4,968 |
| **All 19** | **-35 %** | **-34 %** | **-33 %** | **-32 %** | **-34 %** | **-31 %** |

Not tested: a real phone, a real touch screen (touch was simulated in Chrome), Safari and Firefox.

Decided on the way:

- **Second and third line of "The work and the decision, in one place"** stand on the right, and the last one comes a little later, because nobody may stand over the words and every scroll has to bring something.
- **The step-by-step walk** kept its hold, its points and its movement. Only her pace has a limit now, and the lights wait for her.
- **The menu** closed by Escape no longer opens again when something moves under a mouse that lies still. Nothing else in the header changed.

## The fix of 29 December 2026

On the branch `fix-characters-hold`, from the tag `before-fix-2`. On this computer only, not pushed.

| Step | State |
|---|---|
| 0. Tag, branch, list of every place | done, see [placements.md](placements.md) |
| 1. Hold, action, move on | done in all 21 moments |
| 2. Small motion, eyes on the mouse | done, see [characters.md](characters.md) |
| 3. Coat, overcoat and cape | done, the cause is in [bugs.md](bugs.md) |
| 4. Ayam and Zyren pages | done |
| 5. Tests | done, see below |

Last run, on the finished build in Chrome:

| Test | Sizes | Result |
|---|---|---|
| `qa/scroll.mjs`: holds, start and end, five poses, same picture however you got there, nobody over words | 1440 x 900 and 390 x 844 | 2,113 checks passed. Also passed at 1920 x 1080 and 1024 x 768 |
| `qa/live.mjs`: flicks and scrollbar jumps, small motion, eyes, touch, who is on which page, new window size | 1440 x 900 and 390 x 844 | 935 checks passed |
| `qa/header.mjs`: header and menus on 19 pages | mouse, tablet, phone | 2,010 checks. All passed, but one of the mouse runs had 5 misses while another test was running, and none when run alone |
| `qa/products.mjs`: six products | 1440, 1024 and 390, also without scripts | 132 checks passed |
| `qa/pages.mjs`: every page | 1440 and 390 | 301 passed, 1 failed, see below |
| `qa/visit.mjs`: clicking through the site, new window sizes | 1440, 1024, 1920 | 99 checks passed |

**The one that failed:** on the Products page on a phone, two small words on the rings in "Different paths, same centre" can cross for a moment ("repairs" and "weighs"). They turn slowly by themselves. It was the same before this fix, and that section was to stay as it is.

Not tested: a real phone, a real touch screen (touch was simulated in Chrome), Safari and Firefox.

Decided on the way:

- The Zyren page has five moments. The rule of four at most is older than this brief.
- Nobody stands on the first screen of Agents. The two begin directly under it.
- The words on the closing of each page still name the other one ("Ayam finds it. Zyren decides when."), because the copy was to stay.

## The fix of 28 December 2026

On the branch `fix-characters-scroll`, from the tag `before-fix`.

| Step | State |
|---|---|
| 0. Tag, branch, bugs reproduced | done, see [bugs.md](bugs.md) |
| 1. Characters move only with the scroll | done, see [characters.md](characters.md) |
| 2. Where they appear | done, the table is [expressions.md](expressions.md) |
| 3. Size and hard hat | done. 10 of 12 moments with the hat (83 percent) |
| 4. Zyren whole from every side | done |
| 5. Header, menus, six products | done |
| 6. Sync and hand-off, no heart monitor | done |
| 7. Guardian | done, all text is draft |
| 8. Scroll audit | done, see [motion-inventory.md](motion-inventory.md) |
| 9. Tests | done, see below |

Last run, on the finished build in Chrome:

| Test | Sizes | Result |
|---|---|---|
| `qa/scroll.mjs`: the characters | 1440, 1920, 1024 and 390 wide | 1,814 checks passed |
| `qa/header.mjs`: header and menus on 19 pages | mouse, tablet, phone | 2,010 checks passed |
| `qa/products.mjs`: six products | 1440, 1024 and 390, also without scripts | 132 checks passed |
| `qa/pages.mjs`: every page | 1920, 1440, 1024 and 390 | 616 checks passed |
| `qa/visit.mjs`: clicking through the site, new window sizes | 1440, 1024, 1920 | 99 checks passed |

Not tested: a real phone, Safari and Firefox, a real touch screen (touch was simulated in Chrome), and how the site sounds.

Decisions made without asking:

- **Four moments per page at most**, so some sections have none: "What he is good at" on Ayam's page, and the list at the end of Agents.
- **The turntable on the Ayam page is a section of its own**, because nobody may stand on a first screen.
- **The line about Guardian on Agents** was changed although the brief says "nothing else there". It said that Guardian is a placeholder.
- **Pictures without a character stay in view longer than one screen** while their words walk past. Nothing stands still there.

# Before that

If the work stops, start again at the first line that is not done. `git log` shows the same steps.

| Step | State |
|---|---|
| 1. Folder, copy, before pictures, inventory | done |
| 2a. Ayam model, compared with the references | done, see `qa/characters/ayam-*.jpg` (kept out of git) |
| 2b. Zyren model, compared with the references | done, see `qa/characters/zyren-*.jpg` (kept out of git) |
| 3. Movement, expressions, outfits, entrances | done on every page. The table is [expressions.md](expressions.md) |
| 4. Six products, three services, navigation | done. Menu, footer, contact topics and overviews come from `src/data/catalogue.ts` |
| 5. Agents tab | done. What was there before is in [agents-tab-before.md](agents-tab-before.md) |
| 6. A sequence for every section that only faded | done, listed in [motion-inventory.md](motion-inventory.md) |
| 7. Final check, differences | done, see [differences.md](differences.md) |

## Decisions made without asking

- **Route for the models:** no `.glb` files and no Blender on this computer, so both are built in Three.js code.
- **Old brief documents and the first character pictures** stay in `Aura Web 2`. They are not needed here.
- **Reference pictures and the comparisons in `qa/characters`** are kept out of git, so they can never be published by accident.
- **Old addresses:** `/services/factory-automation` now leads to `/services/automation`, and `/services/digital-twin` to `/products/auraflow`. They are two small pages (`src/layouts/Moved.astro`), because the redirects built into Astro do not work in a subfolder.
- **Eidos looks at a shelf of our own things** (gear, crate, hard hat, bolt, valve, gauge, bearing). The page says that the boxes are drawn by us.
- **All texts about the new products and services are drafts** and say only what the brief says.
- **Pushed to `veonsustainables/Auraliss_18` on 28 December 2026**, when the user asked for it.
- **Published on 25 December 2026**, when the user asked for it, to `veonsustainables/Auraliss_17`. The pictures in `references/`, the comparisons in `qa/characters/` and the brief documents stay on this computer.
- **Expression table:** three rows were added to the one in the brief (people and stories, how something works, a decision or a result), because some headings fit none of its groups.
- **First screens:** the characters also left the first screens of Home, Contact and the page-not-found page. On short pages they come in at the footer.
- **Agents:** the software agents Kiln and Murmur, their workspace and "One signal" were replaced, because Ayam and Zyren are the agents now. How they work with each product is a draft.
- **Home** has one new section, "Nine blocks, one floor", so that all six products and three services can be found from there.
- **Lab coat and glasses** have no reference picture. They are my own design in the style of the hard hat.
- **Left without a new sequence:** first screens (frozen), "Papers and results" on Research (one sentence that leads into the staircase), Contact and page not found.

## Checked at the end

- Every page at 1440, 1024 and 390 pixels: no errors, no character on a loader or first screen, no words covered by a character, standing or walking in.
- Quick jumps through every page on desktop and phone leave nothing behind on the screen.
- All links and files, at the root address and in a subfolder.
- Text, places, fonts and colours compared with the start: [differences.md](differences.md).

## Not tested

- A real phone, Safari and Firefox. Phone sizes were checked in Chrome.
- How the site sounds. The sound code is the same.

## Still needed from you

- A look at the text about Guardian.
- A look at all new texts. They are drafts.
- What was already open: logo, contact details, quotes, team, research, blog posts, an email service for the form, pictures of the real dashboards.
