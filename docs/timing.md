# When a section moves

Fix brief 5, 30 December 2026, on the branch `scroll-timing` from the tag `before-timing`. Only the timing has changed. Before, animations and what Ayam and Zyren do were over before a section had come in, sometimes before they could be seen.

## The rule

One file says it for everything on the site, for the page and for both characters: `src/lib/timing.ts`.

| When | How much has been played |
|---|---|
| The section and who acts in it cannot be seen yet, or the section before still holds | 0 % |
| It scrolls in | up to 12 % |
| Its top has reached the header. It holds with `position: sticky` | the other 88 %, with the scroll, forwards and backwards |
| It lets go | 100 % |

- **How long it holds** is one number for a laptop and one for a phone, `--hold` in `src/styles/timing.css`: 70 % and 50 % of the window. Where only a small sign is drawn it is 50 % and 35 %.
- **Three scenes hold for longer**, up to one window, because they have four to six steps: the turntable on Ayam's page, Zyren's walk, and the hand-off on Agents. The scenes with steps at the top of a product or service page are as long as their text, as before. There the words scroll beside the picture.
- **A section without a movement has no hold**: the first screen of Home, the quotes, the research list, Contact and others.
- **A section that is higher than the window** is not held as a whole. It holds as soon as who acts in it can be seen completely.
- **Very long sections on a phone** (the steps on Automation and Application, the signals, the task cards) have no hold. Each picture in them begins when it can be seen completely and is over before it leaves.
- **Titles and texts that appear** come in with the scroll and are there before their section holds. Only the first screen of a page still appears by itself when the page opens.
- Nothing locks, snaps or takes over the scroll. With "Reduce motion" nothing holds, and every picture is finished.

## Look at it yourself

Open any page with `?debug=scroll` at the end of the address. A list at the bottom left shows every section with its percentage, and the marks of ScrollTrigger show where each one begins and ends. It stays on while you go from page to page and is off without it.

## What was wrong

Measured with the debug mode in the old version: how much had been played at the moment a section had come in completely.

| Window | Moving things | More than 20 % played | Already finished |
|---|---|---|---|
| 1920 x 950, before | 77 | 57 | 28 |
| 1536 x 730, before | 81 | 57 | 11 |
| 390 x 844, before | 82 | 65 | 23 |
| all three, now | | 0 | 0 |

| Looked for | Found |
|---|---|
| Starts at `top bottom` or shortly after | **Yes, the main cause.** Most began when the first strip of the section was in the window (`top 98%` to `top 66%`) and ended when the section stood in the middle. The characters began at 92 % of the window |
| No held space | **Yes.** Since fix brief 3 nothing held, so everything had to be over while the section was passing |
| Something that plays by itself | **Yes:** the opening of the motor and the scan of the twin (started once at 62 %), the drawn signs on Services, the typed lines under the name, titles that rise, and the plucked strings |
| Positions measured before fonts and models are there | No. Fonts were awaited, and models never change the height of a page. New: if a page grows or shrinks later, it is measured again |
| Order of the triggers | They were sorted. Now there is one for each section, and each knows when the one before lets go |
| Smooth scroll out of step | No. Lenis and ScrollTrigger work in the same frame |
| Poses that come late | The characters needed up to half a second, the motor and the things on Eidos almost a second. Now all of them are there within 0.3 s |

## Small changes beside the timing

A title has to stay on the screen while its section holds. A few sections were a little too high for that in a low laptop window, so there is slightly less room inside them there: "Listen in", "Every question leads to another", "Which one first?", "Before and after", the six products, and the two introductions on Agents.

- "Walk through a decision with her" is one line on a laptop now and stays above Zyren while she walks.
- "The work and the decision, in one place": Ayam stands 1 % of the window further left. He rests there with his sunglasses now, and they touched the "i" at 1440 x 900.
- Home on a phone: the app with the live data waits half lit below the pump from the beginning of the hold and lights up when the data arrive. Before, there was nothing to read beside Ayam until then.

- Texts that take turns, and marks that light up with the scroll, took 0.35 to 0.9 s for it. All of them take 0.3 s now (`--t-step` in `src/styles/tokens.css`). Hover effects, the menu and the header have kept their time.
- Blog on a phone: the notes that float before they are sorted stay a little nearer to their place, because one line was cut at the edge. Ayam's list of parts is complete from the beginning on a phone held sideways, where it is higher than the window.

Colours, words, characters and everything else are as they were.

## Exceptions

- **Eleven sections are higher than the screen of a phone.** There the title has scrolled past when the section holds. The picture and whoever acts are in view: the hand-off and "What they work with" on Agents, Automation, the digital twin, nine blocks and the notes on Home, "Listen in" on Products, the twin on Auraflow, the seven things on Eidos, "Which one first?" on Services, and the alert on Automation.
- **A phone held sideways** is only 390 px high. The drawing at the beginning of Eidos fills it alone, so its title is not there while it holds. On Automation the three choices stand partly below the window while Zyren acts.
- **A pose is there within 0.3 s**, which means nine tenths of it. The last small rest of a movement settles after that, half a second after the scroll stops at the latest. With a wheel or a finger Zyren keeps up on her walk as well. Only a jump over a third of it at once takes her longer, about 0.6 s on a laptop and up to 0.85 s on a phone, because she has to walk the way.
- **Between two sections** there are up to five small wheel steps (500 px, seven on a phone) in which the finished section leaves and the next title comes in, and nothing else happens.

## Everything else that was tested

On the finished build, 30 December 2026.

| Test | What it looks at | Result |
|---|---|---|
| `qa/travel.mjs` | Ayam and Zyren with a wheel, a finger and flings, 1440 x 900 and 390 x 844 | steps 68 of 68, flings 626 of 626, never over words 865 of 865, never without words 11 of 11 |
| `qa/live.mjs` | eyes on the mouse and the finger, first screens, reload, resize | eyes 216 of 216, touch 12 of 12, first screens 34 of 34, resize 155 of 155, reload 33 of 33 |
| `qa/overlaps.mjs` | words on words and lines cut off, 19 pages at 8 window sizes | 152 of 152 |
| `qa/steps.mjs` | every wheel step brings something, laptop and phone | passed, with the stretches between two sections named above |
| `qa/pages.mjs` | links, width, console, 1440 x 900 and 390 x 844 | passed |
| `qa/phone.mjs` | six phone and tablet sizes, also sideways | passed |
| `qa/header.mjs`, `qa/menu.mjs`, `qa/visit.mjs`, `qa/products.mjs` | header, menus, going from page to page, the six products | passed |
| `qa/health.mjs` | every page like a visitor, in the engines of Chrome, Firefox and Safari | Chrome and Safari's engine passed on all 19 pages at both sizes. Firefox passed too, one page only when it was opened alone, because three test programs were running at once |
| `qa/fling.mjs` | what has been flung past is finished, and how late a pose is | everything flung past is finished and stays so. 120 of 124 sudden jumps are caught up within 0.3 s, all but Zyren's walk |
| `qa/smooth.mjs` | pictures a second with a processor four times slower | 60 on a phone, 59 on a laptop, as before |

Not tested: a real phone and a real Safari. Phones were imitated, and Safari's engine runs here on Windows.

## Every section, measured

`node qa/timing.mjs dist --size 1920x950 --extra` looks at every section of every page: when it first appears, when it has come in, in the middle of its hold, and when it lets go. With `--extra` it does that again after a reload halfway down, after a resize (a phone is turned sideways and back), and after going to another page and back.

| Window | Sections | First seen | Entered, most | Let go | Faults |
|---|---|---|---|---|---|
| 1920 x 950 | 77 | 0 % | 12.1 % | 100 % | 0 |
| 1536 x 730 | 77 | 0 % | 12.1 % | 100 % | 0 |
| 390 x 844 | 101 | 0 % | 12.1 % | 100 % | 0 |

"At once" stands at the top of a page: the visitor is already in it when the page opens. "Passes" has no hold. "Words scroll" is a scene with steps, whose picture stays while the text goes by. "Room" is how long it holds, as a share of the window. The three articles of the blog are built alike, so one stands for all, and pages that show the same as another one are left out.

### 1920 x 950

| Page | Section | First seen | Entered | Middle | Let go | Room, share of the window |
| --- | --- | --- | --- | --- | --- | --- |
| home | what we are | 0 % | 12 % | 56.1 % | 100 % | 70 % |
| home | Automation as a Service | 0 % | 12 % | 55.9 % | 100 % | 70 % |
| home | the digital twin | 0 % | 12 % | 55.9 % | 100 % | 70 % |
| home | where does it hurt | 0 % | 12 % | 55.9 % | 100 % | 70 % |
| home | nine blocks | 0 % | 12 % | 56 % | 100 % | 70 % |
| home | the work and the decision | 0 % | 12 % | 56 % | 100 % | 70 % |
| home | every question | 0 % | 12 % | 56 % | 100 % | 70 % |
| home | notes | 0 % | 12 % | 56 % | 100 % | 70 % |
| home | the people | 0 % | 12 % | 56 % | 100 % | 70 % |
| home | the name | 0 % | 12.1 % | 56 % | 100 % | 70 % |
| agents | one goes close, one keeps the distance | 0 % | 12 % | 56.1 % | 100 % | 70 % |
| agents | he goes close | 0 % | 4 % | 52.1 % | 100 % | 85 %, words scroll |
| agents | she steps back | 0 % | 4.1 % | 52 % | 100 % | 82 %, words scroll |
| agents | the hand-off | 0 % | 2.1 % | 51.1 % | 100 % | 88 %, words scroll |
| agents | what they work with | 0 % | 12.1 % | 56 % | 100 % | 70 % |
| blog | the latest note | 0 % | 12 % | 56.1 % | 100 % | 70 % |
| blog | earlier notes | 0 % | 12 % | 56.1 % | 100 % | 70 % |
| blog | pick a card | 0 % | 12 % | 55.9 % | 100 % | 70 % |
| blog | topics | 0 % | 12 % | 55.9 % | 100 % | 70 % |
| blog/questions-before-you-connect-a-machine | read next | 0 % | 12 % | 56.1 % | 100 % | 50 % |
| products | all six | 0 % | 12 % | 56.1 % | 100 % | 70 % |
| products | Ayam | 0 % | 12 % | 56.1 % | 100 % | 70 % |
| products | Zyren | 0 % | 12 % | 56.1 % | 100 % | 70 % |
| products | same moment | 0 % | 12.1 % | 56 % | 100 % | 50 % |
| products | two points of view | 0 % | 4 % | 52 % | 100 % | 80 %, words scroll |
| products | listen in | 0 % | 6 % | 53 % | 100 % | 70 % |
| products | same centre | 0 % | 12 % | 56 % | 100 % | 70 % |
| products/auraflow | the twin is built | at once | 0 % | 50.1 % | 100 % | 70 % |
| products/auraflow | what you can try | 0 % | 12 % | 56.1 % | 100 % | 70 % |
| products/auraflow | both move as one | 0 % | 12 % | 55.9 % | 100 % | 70 % |
| products/auraflow | four futures | 0 % | 12 % | 55.9 % | 100 % | 70 % |
| products/ayam | his name | at once | 0 % | 50.1 % | 100 % | 70 % |
| products/ayam | the turntable | 0 % | 3 % | 51.6 % | 100 % | 94 %, words scroll |
| products/ayam | the open machine | 0 % | 12 % | 56.1 % | 100 % | 70 % |
| products/ayam | the measures | 0 % | 12 % | 56 % | 100 % | 70 % |
| products/ayam | what he is good at | 0 % | 12 % | 56 % | 100 % | 70 % |
| products/ayam | every part | 0 % | 12 % | 56 % | 100 % | 70 % |
| products/ayam | last words | 0 % | 12 % | 56 % | 100 % | 70 % |
| products/eidos | it finds seven things | at once | 0 % | 50.1 % | 100 % | 70 % |
| products/eidos | three questions | 0 % | 12 % | 56.1 % | 100 % | 70 % |
| products/eidos | it starts with edges | 0 % | 12 % | 56 % | 100 % | 70 % |
| products/guardian | five companies | at once | 0 % | 50 % | 100 % | 240 %, words scroll |
| products/guardian | made for owners | 0 % | 12 % | 56.1 % | 100 % | 70 % |
| products/nimolink | it closes around the motor | at once | 0 % | 50 % | 100 % | 96 %, words scroll |
| products/nimolink | what it listens to | 0 % | 12 % | 56.1 % | 100 % | 70 % |
| products/nimolink | what a vibration is made of | 0 % | 12 % | 56.1 % | 100 % | 70 % |
| products/nimolink | where its readings go | 0 % | 12 % | 56.1 % | 100 % | 70 % |
| products/zyren | her name | at once | 0 % | 50.1 % | 100 % | 70 % |
| products/zyren | a walk through a decision | 0 % | 0 % | 50 % | 100 % | 100 % |
| products/zyren | what she keeps an eye on | 0 % | 12 % | 56 % | 100 % | 70 % |
| products/zyren | one role at a time | 0 % | 6 % | 53 % | 100 % | 70 % |
| products/zyren | nothing without you | 0 % | 12 % | 56 % | 100 % | 70 % |
| products/zyren | four gates | 0 % | 12 % | 55.9 % | 100 % | 70 % |
| products/zyren | last words | 0 % | 12 % | 55.9 % | 100 % | 70 % |
| research | question 1 | 0 % | 12 % | 56.1 % | 100 % | 50 % |
| research | question 2 | 0 % | 12 % | 56.1 % | 100 % | 50 % |
| research | question 3 | 0 % | 12 % | 56.1 % | 100 % | 50 % |
| research | what we read | 0 % | 12 % | 56 % | 100 % | 70 % |
| research | five years | 0 % | 12 % | 56 % | 100 % | 70 % |
| services | Automation as a Service | 0 % | 12 % | 56.1 % | 100 % | 50 % |
| services | Electrical and Instrumentation | 0 % | 12 % | 56.1 % | 100 % | 50 % |
| services | Application as a Service | 0 % | 12 % | 56.1 % | 100 % | 50 % |
| services | three layers | 0 % | 12 % | 56.1 % | 100 % | 70 % |
| services | which one first | 0 % | 12 % | 56.1 % | 100 % | 70 % |
| services | before and after | 0 % | 12 % | 56 % | 100 % | 70 % |
| services/application | an app is built | at once | 0 % | 50 % | 100 % | 194 %, words scroll |
| services/application | what it can become | 0 % | 12 % | 56 % | 100 % | 70 % |
| services/application | tap here, see it there | 0 % | 12 % | 55.9 % | 100 % | 70 % |
| services/automation | from machine to dashboard | at once | 0 % | 50 % | 100 % | 264 %, words scroll |
| services/automation | what we connect | 0 % | 12 % | 56 % | 100 % | 70 % |
| services/automation | six handwritings | 0 % | 4 % | 52 % | 100 % | 70 % |
| services/automation | four views | 0 % | 6 % | 53 % | 100 % | 70 % |
| services/automation | how a project runs | 0 % | 12 % | 56 % | 100 % | 70 % |
| services/automation | it tells you | 0 % | 12 % | 56 % | 100 % | 70 % |
| services/electrical-instrumentation | one cabinet | at once | 0 % | 50 % | 100 % | 144 %, words scroll |
| services/electrical-instrumentation | from tangle to order | 0 % | 12 % | 56.1 % | 100 % | 70 % |
| services/electrical-instrumentation | what we look after | 0 % | 12 % | 56.1 % | 100 % | 70 % |

### 1536 x 730

| Page | Section | First seen | Entered | Middle | Let go | Room, share of the window |
| --- | --- | --- | --- | --- | --- | --- |
| home | what we are | 0 % | 12 % | 56.1 % | 100 % | 70 % |
| home | Automation as a Service | 0 % | 12 % | 56 % | 100 % | 70 % |
| home | the digital twin | 0 % | 12 % | 56.1 % | 100 % | 70 % |
| home | where does it hurt | 0 % | 12 % | 56 % | 100 % | 70 % |
| home | nine blocks | 0 % | 12 % | 55.9 % | 100 % | 70 % |
| home | the work and the decision | 0 % | 12 % | 55.9 % | 100 % | 70 % |
| home | every question | 0 % | 12 % | 56 % | 100 % | 70 % |
| home | notes | 0 % | 12 % | 55.9 % | 100 % | 70 % |
| home | the people | 0 % | 12 % | 56 % | 100 % | 70 % |
| home | the name | 0 % | 12 % | 56 % | 100 % | 70 % |
| agents | one goes close, one keeps the distance | 0 % | 12 % | 56.1 % | 100 % | 70 % |
| agents | he goes close | 0 % | 4 % | 52.1 % | 100 % | 98 %, words scroll |
| agents | she steps back | 0 % | 4 % | 52 % | 100 % | 93 %, words scroll |
| agents | the hand-off | 0 % | 2 % | 51 % | 100 % | 88 %, words scroll |
| agents | what they work with | 0 % | 12 % | 56 % | 100 % | 70 % |
| blog | the latest note | 0 % | 12 % | 56 % | 100 % | 70 % |
| blog | earlier notes | 0 % | 12.1 % | 56 % | 100 % | 70 % |
| blog | pick a card | 0 % | 12 % | 55.9 % | 100 % | 70 % |
| blog | topics | 0 % | 12 % | 56.1 % | 100 % | 70 % |
| blog/questions-before-you-connect-a-machine | read next | 0 % | 12 % | 55.9 % | 100 % | 50 % |
| products | all six | 0 % | 12.1 % | 56 % | 100 % | 70 % |
| products | Ayam | 0 % | 12.1 % | 56 % | 100 % | 70 % |
| products | Zyren | 0 % | 12 % | 56 % | 100 % | 70 % |
| products | same moment | 0 % | 12.1 % | 56 % | 100 % | 50 % |
| products | two points of view | 0 % | 4 % | 52 % | 100 % | 80 %, words scroll |
| products | listen in | 0 % | 6 % | 52.9 % | 100 % | 70 % |
| products | same centre | 0 % | 12.1 % | 56 % | 100 % | 70 % |
| products/auraflow | the twin is built | at once | 0 % | 50.1 % | 100 % | 70 % |
| products/auraflow | what you can try | 0 % | 12 % | 56.1 % | 100 % | 70 % |
| products/auraflow | both move as one | 0 % | 12 % | 56 % | 100 % | 70 % |
| products/auraflow | four futures | 0 % | 12.1 % | 56 % | 100 % | 70 % |
| products/ayam | his name | at once | 0 % | 50.1 % | 100 % | 70 % |
| products/ayam | the turntable | 0 % | 3 % | 51.5 % | 100 % | 95 %, words scroll |
| products/ayam | the open machine | 0 % | 12 % | 56 % | 100 % | 70 % |
| products/ayam | the measures | 0 % | 12 % | 55.9 % | 100 % | 70 % |
| products/ayam | what he is good at | 0 % | 12 % | 56 % | 100 % | 70 % |
| products/ayam | every part | 0 % | 12 % | 56 % | 100 % | 70 % |
| products/ayam | last words | 0 % | 12 % | 55.9 % | 100 % | 70 % |
| products/eidos | it finds seven things | at once | 0 % | 50.1 % | 100 % | 70 % |
| products/eidos | three questions | 0 % | 12 % | 56.1 % | 100 % | 70 % |
| products/eidos | it starts with edges | 0 % | 12 % | 56 % | 100 % | 70 % |
| products/guardian | five companies | at once | 0 % | 50 % | 100 % | 240 %, words scroll |
| products/guardian | made for owners | 0 % | 12 % | 55.9 % | 100 % | 70 % |
| products/nimolink | it closes around the motor | at once | 0 % | 50.1 % | 100 % | 96 %, words scroll |
| products/nimolink | what it listens to | 0 % | 12 % | 56 % | 100 % | 70 % |
| products/nimolink | what a vibration is made of | 0 % | 12 % | 56.1 % | 100 % | 70 % |
| products/nimolink | where its readings go | 0 % | 12.1 % | 56 % | 100 % | 70 % |
| products/zyren | her name | at once | 0 % | 50.1 % | 100 % | 70 % |
| products/zyren | a walk through a decision | 0 % | 0 % | 50 % | 100 % | 100 % |
| products/zyren | what she keeps an eye on | 0 % | 12 % | 56 % | 100 % | 70 % |
| products/zyren | one role at a time | 0 % | 6 % | 53.1 % | 100 % | 70 % |
| products/zyren | nothing without you | 0 % | 12 % | 56.1 % | 100 % | 70 % |
| products/zyren | four gates | 0 % | 12 % | 56 % | 100 % | 70 % |
| products/zyren | last words | 0 % | 12 % | 56 % | 100 % | 70 % |
| research | question 1 | 0 % | 12 % | 56.1 % | 100 % | 50 % |
| research | question 2 | 0 % | 12 % | 55.9 % | 100 % | 50 % |
| research | question 3 | 0 % | 12.1 % | 56 % | 100 % | 50 % |
| research | what we read | 0 % | 12 % | 55.9 % | 100 % | 70 % |
| research | five years | 0 % | 12 % | 56 % | 100 % | 70 % |
| services | Automation as a Service | 0 % | 12 % | 56.1 % | 100 % | 50 % |
| services | Electrical and Instrumentation | 0 % | 12.1 % | 56 % | 100 % | 50 % |
| services | Application as a Service | 0 % | 12 % | 56.1 % | 100 % | 50 % |
| services | three layers | 0 % | 12 % | 56 % | 100 % | 70 % |
| services | which one first | 0 % | 12 % | 56 % | 100 % | 70 % |
| services | before and after | 0 % | 12 % | 55.9 % | 100 % | 70 % |
| services/application | an app is built | at once | 0 % | 50 % | 100 % | 199 %, words scroll |
| services/application | what it can become | 0 % | 12 % | 56.1 % | 100 % | 70 % |
| services/application | tap here, see it there | 0 % | 12 % | 56 % | 100 % | 70 % |
| services/automation | from machine to dashboard | at once | 0 % | 50 % | 100 % | 270 %, words scroll |
| services/automation | what we connect | 0 % | 12 % | 55.9 % | 100 % | 70 % |
| services/automation | six handwritings | 0 % | 4 % | 52.1 % | 100 % | 70 % |
| services/automation | four views | 0 % | 6 % | 53.1 % | 100 % | 70 % |
| services/automation | how a project runs | 0 % | 12 % | 56 % | 100 % | 70 % |
| services/automation | it tells you | 0 % | 12.1 % | 56 % | 100 % | 70 % |
| services/electrical-instrumentation | one cabinet | at once | 0 % | 50 % | 100 % | 148 %, words scroll |
| services/electrical-instrumentation | from tangle to order | 0 % | 12 % | 56 % | 100 % | 70 % |
| services/electrical-instrumentation | what we look after | 0 % | 12 % | 56 % | 100 % | 70 % |

### 390 x 844

| Page | Section | First seen | Entered | Middle | Let go | Room, share of the window |
| --- | --- | --- | --- | --- | --- | --- |
| home | what we are | 0 % | 12 % | 56 % | 100 % | 50 % |
| home | Automation as a Service | 0 % | 12 % | 56 % | 100 % | 50 % |
| home | the digital twin | 0 % | 12 % | 55.9 % | 100 % | 50 % |
| home | where does it hurt | 0 % | 12.1 % | 56.1 % | 100 % | 50 % |
| home | nine blocks | 0 % | 12 % | 55.9 % | 100 % | 50 % |
| home | the work and the decision | 0 % | 12 % | 55.9 % | 100 % | 50 % |
| home | every question | 0 % | 12.1 % | 56.1 % | 100 % | 50 % |
| home | notes | 0 % | 12 % | 56 % | 100 % | 50 % |
| home | the people | 0 % | 12.1 % | 56.1 % | 100 % | 50 % |
| home | the name | 0 % | 12 % | 56 % | 100 % | 50 % |
| agents | one goes close, one keeps the distance | 0 % | 12 % | 56 % | 100 % | 50 % |
| agents | he goes close | 0 % | 12 % | 56 % | 100 % | 50 % |
| agents | she steps back | 0 % | 12 % | 56 % | 100 % | 50 % |
| agents | handoff | 0 % | 12.1 % | 56.1 % | 100 % | 45 %, passes |
| agents | handoff | 0 % | 12.1 % | 56.1 % | 100 % | 45 %, passes |
| agents | handoff | 0 % | 12.1 % | 56.1 % | 100 % | 45 %, passes |
| agents | handoff | 0 % | 12.1 % | 56.1 % | 100 % | 45 %, passes |
| agents | the hand-off | 0 % | 12.1 % | 56.1 % | 100 % | 50 % |
| agents | what they work with | 0 % | 12 % | 56 % | 100 % | 50 % |
| blog | the latest note | 0 % | 12.1 % | 56.1 % | 100 % | 50 % |
| blog | earlier notes | 0 % | 12 % | 56 % | 100 % | 50 % |
| blog | pick a card | 0 % | 12 % | 56 % | 100 % | 50 % |
| blog | topics | 0 % | 12 % | 55.9 % | 100 % | 50 % |
| blog/questions-before-you-connect-a-machine | read next | 0 % | 12 % | 56 % | 100 % | 35 % |
| products | all six | 0 % | 12 % | 56 % | 100 % | 50 % |
| products | Ayam | 0 % | 12 % | 56 % | 100 % | 50 % |
| products | Zyren | 0 % | 12 % | 55.9 % | 100 % | 50 % |
| products | converge | 0 % | 12 % | 56.1 % | 100 % | 45 %, passes |
| products | two points of view | 0 % | 12 % | 56 % | 100 % | 50 % |
| products | ayam | 0 % | 12.1 % | 56.1 % | 100 % | 45 %, passes |
| products | listen in | 0 % | 6.1 % | 53.1 % | 100 % | 50 % |
| products | same centre | 0 % | 12 % | 55.9 % | 100 % | 50 % |
| products/auraflow | the twin is built | 0 % | 12 % | 56 % | 100 % | 50 % |
| products/auraflow | what you can try | 0 % | 12 % | 56 % | 100 % | 50 % |
| products/auraflow | both move as one | 0 % | 12 % | 56 % | 100 % | 50 % |
| products/auraflow | four futures | 0 % | 12.1 % | 56.1 % | 100 % | 50 % |
| products/ayam | his name | at once | 0 % | 50 % | 100 % | 50 % |
| products/ayam | the turntable | 0 % | 12 % | 56 % | 100 % | 50 % |
| products/ayam | the open machine | 0 % | 12 % | 56 % | 100 % | 50 % |
| products/ayam | the measures | 0 % | 12 % | 55.9 % | 100 % | 50 % |
| products/ayam | what he is good at | 0 % | 12 % | 56 % | 100 % | 50 % |
| products/ayam | every part | 0 % | 12.1 % | 56.1 % | 100 % | 50 % |
| products/ayam | last words | 0 % | 12 % | 56 % | 100 % | 50 % |
| products/eidos | it finds seven things | 0 % | 12 % | 56 % | 100 % | 50 % |
| products/eidos | three questions | 0 % | 12 % | 56 % | 100 % | 50 % |
| products/eidos | it starts with edges | 0 % | 12.1 % | 56.1 % | 100 % | 50 % |
| products/guardian | five companies | 0 % | 12 % | 56 % | 100 % | 50 % |
| products/guardian | made for owners | 0 % | 12.1 % | 56.1 % | 100 % | 50 % |
| products/nimolink | it closes around the motor | 0 % | 12 % | 56 % | 100 % | 50 % |
| products/nimolink | clamp | 0 % | 12 % | 56 % | 100 % | 45 %, passes |
| products/nimolink | clamp | 0 % | 12 % | 56 % | 100 % | 45 %, passes |
| products/nimolink | clamp | 0 % | 12 % | 56 % | 100 % | 45 %, passes |
| products/nimolink | what it listens to | 0 % | 12 % | 55.9 % | 100 % | 50 % |
| products/nimolink | what a vibration is made of | 0 % | 12.1 % | 56.1 % | 100 % | 50 % |
| products/nimolink | where its readings go | 0 % | 12.1 % | 56.1 % | 100 % | 50 % |
| products/zyren | her name | at once | 0 % | 50 % | 100 % | 50 % |
| products/zyren | a walk through a decision | 0 % | 0 % | 50 % | 100 % | 100 % |
| products/zyren | what she keeps an eye on | 0 % | 12 % | 56 % | 100 % | 50 % |
| products/zyren | one role at a time | 0 % | 12.1 % | 56.1 % | 100 % | 50 % |
| products/zyren | nothing without you | 0 % | 12 % | 56 % | 100 % | 50 % |
| products/zyren | four gates | 0 % | 12 % | 56 % | 100 % | 50 % |
| products/zyren | last words | 0 % | 12 % | 56 % | 100 % | 50 % |
| research | question 1 | 0 % | 12 % | 56.1 % | 100 % | 35 % |
| research | question 2 | 0 % | 12 % | 56.1 % | 100 % | 35 % |
| research | question 3 | 0 % | 12.1 % | 56 % | 100 % | 35 % |
| research | what we read | 0 % | 12 % | 55.9 % | 100 % | 50 % |
| research | five years | 0 % | 12.1 % | 56.1 % | 100 % | 50 % |
| services | Automation as a Service | 0 % | 12 % | 56.1 % | 100 % | 35 % |
| services | Electrical and Instrumentation | 0 % | 12 % | 56 % | 100 % | 35 % |
| services | Application as a Service | 0 % | 12 % | 56 % | 100 % | 35 % |
| services | three layers | 0 % | 12 % | 55.9 % | 100 % | 50 % |
| services | which one first | 0 % | 12 % | 55.9 % | 100 % | 50 % |
| services | before and after | 0 % | 12 % | 56 % | 100 % | 50 % |
| services/application | pieces | 0 % | 12 % | 56 % | 100 % | 45 %, passes |
| services/application | pieces | 0 % | 12 % | 56 % | 100 % | 45 %, passes |
| services/application | pieces | 0 % | 12 % | 56 % | 100 % | 45 %, passes |
| services/application | pieces | 0 % | 12 % | 56.2 % | 100 % | 34 %, passes |
| services/application | what it can become | 0 % | 12 % | 56 % | 100 % | 50 % |
| services/application | tap here, see it there | 0 % | 12 % | 56 % | 100 % | 50 % |
| services/automation | chapter | 0 % | 12 % | 56 % | 100 % | 45 %, passes |
| services/automation | chapter | 0 % | 12 % | 56 % | 100 % | 45 %, passes |
| services/automation | chapter | 0 % | 12 % | 56 % | 100 % | 45 %, passes |
| services/automation | chapter | 0 % | 12.1 % | 55.9 % | 100 % | 30 %, passes |
| services/automation | chapter | 0 % | 12.1 % | 55.9 % | 100 % | 30 %, passes |
| services/automation | what we connect | 0 % | 12.1 % | 56.1 % | 100 % | 50 % |
| services/automation | signatures | 0 % | 12.1 % | 55.9 % | 100 % | 45 %, passes |
| services/automation | signatures | 0 % | 12.1 % | 55.9 % | 100 % | 45 %, passes |
| services/automation | signatures | 0 % | 12.1 % | 55.9 % | 100 % | 45 %, passes |
| services/automation | signatures | 0 % | 12.1 % | 55.9 % | 100 % | 45 %, passes |
| services/automation | signatures | 0 % | 12.1 % | 55.9 % | 100 % | 45 %, passes |
| services/automation | signatures | 0 % | 12.1 % | 55.9 % | 100 % | 45 %, passes |
| services/automation | views | 0 % | 12.1 % | 55.9 % | 100 % | 30 %, passes |
| services/automation | how a project runs | 0 % | 12 % | 55.9 % | 100 % | 50 % |
| services/automation | alert | 0 % | 12.1 % | 56.1 % | 100 % | 45 %, passes |
| services/automation | alert | 0 % | 12.1 % | 56.1 % | 100 % | 45 %, passes |
| services/automation | it tells you | 0 % | 12.1 % | 56.1 % | 100 % | 50 % |
| services/electrical-instrumentation | cabinet | 0 % | 12 % | 55.9 % | 100 % | 34 %, passes |
| services/electrical-instrumentation | cabinet | 0 % | 12.1 % | 56 % | 100 % | 34 %, passes |
| services/electrical-instrumentation | cabinet | 0 % | 12.1 % | 56 % | 100 % | 34 %, passes |
| services/electrical-instrumentation | from tangle to order | 0 % | 12.1 % | 56.1 % | 100 % | 50 % |
| services/electrical-instrumentation | what we look after | 0 % | 12 % | 56 % | 100 % | 50 % |
