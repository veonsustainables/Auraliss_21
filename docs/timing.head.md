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

A title has to stay on the screen while its section holds. A few sections were a little too high for that in a low laptop window, so there is slightly less room inside them there: "Listen in", "Every question leads to another", "Which one first?", "Before and after", the six products, and the two introductions on Agents. "Walk through a decision with her" is one line on a laptop now and stays above Zyren while she walks. Colours, words, characters, their size and place are as they were.

On a phone eleven sections are higher than the screen. There the title has scrolled past when the section holds, and the picture and whoever acts are in view with the words beside them.

