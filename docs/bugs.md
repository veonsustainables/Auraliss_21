# Scroll timing, 30 December 2026 (tag `before-timing`)

Why everything was over too early, with numbers before and after, is in [timing.md](timing.md). Bugs that were found on the way:

| Seen | Cause | Repair |
|---|---|---|
| Products, "Same moment, two points of view": the title was gone for a moment in the middle | Two copies of it faded out before the one in the middle faded in | The left one stays where it is and turns white |
| Products, the six cards at 1536x730: the card that is lifted covered the title | In a low window the cards stood too high | They stand lower there |
| Six titles went under the header in low laptop windows ("Listen in", "The work and the decision", "Every question leads to another", "Before and after", "Which one first?", Ayam and Zyren on Agents) | Their sections are a little higher than the window | A little less room inside them, only in low windows |
| Zyren's walk: the title scrolled away while she walked | It stood above the part that holds | It stays above her, in one line, until she lets go |
| Services, "Which one first?": the last line stayed dim until the very end | It waited for the last row to land | It lights up while the last row lands |
| Research: every second question stood on the other side | The styles counted sections, and they now have a box around them | They have a class |

# The website on a phone, 30 December 2026 (tag `before-mobile`)

What was wrong on every page is in [mobile.md](mobile.md). Bugs that were found on the way:

| Seen | Cause | Repair |
|---|---|---|
| **Laptop and phone: "It tells you, and then it is your turn" stopped for a third of a second** | At the first step of the scroll two curves were measured with up to 900 questions to the browser each. Then the marker moved by `left`, so the page was laid out again while it scrolled | The points are calculated from the drawing itself, once. The marker moves by `transform` |
| Phones: two pictures of the same motor on Ayam's page, and only one was drawn | The laptop never shows both together | The second place has a motor of its own |
| Phones: rows of the Blog list came in from outside the window | They travel by 62 percent of their width, made for a wide screen | 5 percent on a phone |
| Phones: Escape closed the list inside the menu, but not the menu | One rule for both sizes | On a phone it closes the menu |
| Footer on pages with switches in their lists: a line lay around "Reduce motion" | Two things had the same class name | The footer takes the line away |
| Reduced motion on phones: the opened motor on Ayam's page was a small closed one | There was no still picture of the upright motor | There is one now (`npm run stills -- apart`) |

# Before publishing, 29 December 2026

Every page was opened the way a visitor does, in the engines of Chrome, Firefox and Safari, in the folder GitHub Pages uses (`qa/health.mjs`).

| Seen | Cause | Repair |
|---|---|---|
| **Eidos and Auraflow opened without their name.** The first words were those of the second step, and on Eidos all boxes lay on each other in the corner for a moment | Since the third fix a picture whose words take turns begins to move while it comes in. These two stand at the top of a page, so they were half over before anybody scrolled | What stands at the top of a page begins with the page. The boxes wait until the stage says where the things are |
| **Phones: the three options in Zyren's walk opened outside the screen** | The picture moved the wrong way, because one time in the code was later than the end it was meant to reach | She moves to the left first, and the options open beside her |
| Eidos on a device without 3D graphics: the boxes had no place | Only the stage knew where the things are | Without the stage the places come from the still picture |
| Phones: "finds" and "plans" on the rings of Products could never be read | The inner ring was so flat that its word was always behind the name | On phones the rings are rounder |
| Phones: the first role on the Zyren page was over before its words came into the window | The words stand under the wheel and come later than it does | The wheel turns while the words can be read |
| Firefox: the page stood still for two to five seconds shortly after it opened | Firefox prepares each shader the moment it is used, and all of them came in one go | They are prepared one by one with a pause after each. What is hidden at first follows while nobody scrolls. The longest stop is now about half a second |
| Automation, Products, Home: some lines came later than the eye when somebody scrolled quickly | Long delays, and a row that was open for one step of the wheel only | Shorter delays, and each row stays open longer |
| iPhones before iOS 18: the words of the page could be read behind the menu | Safari knew the blur only under an older name | The older name is there too, and a browser that cannot blur gets a darker header |
| On GitHub Pages every click was first sent on to another address | Links were written without the slash at the end | `link()` writes it |

# The third fix, 29 December 2026 (tag `before-fix-3`)

## Why the characters flickered

Measured frame by frame on the old build, before anything was changed.

| Possible cause | Found? | What it was, and the repair |
|---|---|---|
| Smooth scroll and ScrollTrigger out of sync | No | The page and the picture never drifted apart, in 0 frames |
| An empty picture | **Yes** | When the drawing changed its size (a step in quality, or a phone hiding its address bar), the canvas was cleared after the picture had been drawn, so one frame was empty. Now the picture is drawn again before the frame is shown (`src/stage/index.ts`) |
| Two animations on one bone or position | No, but close | The recorded action was tied straight to the scroll. In a fling an action of five seconds went by in about five frames. Now the scroll only says what is wanted, and one thing moves each value, with a speed limit |
| State flipping at the border of two blocks | **Yes** | There was no margin. A character changed its place and came back within a few frames, and every change reset coat, jelly and eyes, up to 14 times in one fling. Now another block has to be nearer by 6 percent of the window, and a change resets nothing |
| Models rebuilt when the block changes | No | Each model was built once for a page, and still is |

## Other bugs

| Seen | Cause | Repair |
|---|---|---|
| **On the Zyren page the heading "What she keeps an eye on" lay over the plan, the people, the stock and the risks** | The heading was made to stay in view while the section was held for her, and the list walked through under it. It happened at 1920 x 950, 1536 x 730, 1366 x 650 and 1024 x 768 | Nothing is held there any more. The heading scrolls with its list, and she stands in a column of her own beside it |
| After a reload in the middle of a page every picture that is tied to the scroll stood at its beginning until the next scroll | ScrollTrigger calls nobody when the page opens further down | Every picture is drawn for the place of the page after it has been measured (`kit.ts`) |
| The two of them stood over the large words on Home in wide, low windows | The letters grew with the width only | They are measured from the height that is left as well |
| Guardian: the small note lay on "Company E" | The picture filled the window down to the note | The note has a strip of its own |
| Phones: Zyren was alone on the screen for a moment, on Home and on her own page | She stood below the last words of a section | She stands between the heading and the text |
| Phones: up to 600 pixels of scrolling with nothing new to read | The picture was as high as the window, with room for the header above and empty space under the feet | The picture is only as high as the characters are, and the words follow right under them |
| After a tablet was turned, or a window went from phone size to desktop size, pictures were moved for the old size, and Zyren stood beside her light | The pictures were set up once, for the size the page opened with, and the last drawing ran after the cleaning up | They are set up again when that line is crossed, and cleaning up comes last (`site.ts`, `kit.ts`) |
| A menu closed by Escape could open again by itself | A picture moved under a mouse that lay still, and the browser reports that like a movement of the mouse | It only counts when the mouse has moved |
| Phones: with "Reduce motion" switched on in the middle of a page, words beside pictures stayed invisible | They kept the strength the scroll had given them last | Without motion the scroll no longer says how strong they are |

---

# The second fix, 29 December 2026 (tag `before-fix-2`)

| Seen | Cause | Repair |
|---|---|---|
| The characters hardly seemed to act | An action began when the edge of its section came in, and was finished when the section stood in the middle. By the time a character was fully in view, 73 to 84 percent of it was over at most places ([placements.md](placements.md)) | The section is held when the character is fully in view, and the action begins and ends with the hold |
| **Zyren stood still in the overcoat section** | Two causes. The overcoat was **not** a separate, unbound mesh: coat, overcoat, cape and lab coat are the same two sheets, fixed to her chest. But they had no joints, only three numbers that bent the hem, and their sway was tied to the second of the clip. So the cloth froze with the clip. And in all four places where she wears the open overcoat, 83 to 84 percent of the action was over before she was fully in view | Eight chains with three joints each, hung on her chest. Every outfit uses the same ones. And a full action in every place |
| Her right hand vanished under the cape, and the cuff cut through it when she walked | The resting wrist lay in the plane of the cloth | Her arms hang outside the coat, and the cloth gives way to them |
| The edge of the cape came through the front panel at the waist | The two sheets moved differently there | The short edge stays behind the panel |
| Ayam's eyes were lines at some key poses | A blink was part of the recorded action, so it could stop halfway | Blinks belong to the small layer and always end by themselves |
| The disc under Ayam on the turntable was off its middle | The tool that shrinks the CSS drops `translate` when `transform` follows in the same rule | One `transform` |

---

# Bugs found before the fix (tag `before-fix`)

Each one was reproduced in Chrome on the built site before anything was changed. Sizes are for a window of 1440 x 900.

## 1. The characters live by the clock, not by the scroll

**Seen.** At the same scroll position the picture was different each time. Walk on the Zyren page at 22 percent of the page, a third of a second after arriving:

| Reached | Her place (metres) | Her turn (radians) | How solid |
|---|---|---|---|
| slowly from above | -3.62 | 1.47 | 0.66 |
| by a jump | -1.93 | 0.73 | 1 |
| from below | 1.39 | 0.71 | 0.54 |
| after a reload | -3.24 | 1.40 | 1 |

Three seconds later, without any scrolling, every one of these numbers had changed again (from -3.62 to 0.34 in the first row). Ayam turned by 0.75 radians on the Products page while the page stood still.

**Causes.**

- `living.ts`, `ayam.ts`, `zyren.ts`: every value eases on a spring that is moved by the time since the last frame. The pose depends on how long you have been there.
- Things that start by themselves: `Whim` (steps, turns, reading, wind), `Blink`, `glance`, breathing, hovering, and a random `phase` for each visit.
- The eyes follow the cursor (`attend`).
- `actor.ts`: the entrance starts when the mark is first seen and then runs for about two seconds (`entered`, `trip`). A fast scroll is over before it ends.
- `cast.ts`, `scenes.ts` and the sequences send short cues (`cue('ayam', 'spin')`) when a border is crossed **forwards**. Backwards nothing plays, and a jump over the border skips it.
- `cast.ts`: after 30 seconds he falls asleep, and fast scrolling makes him dizzy.

## 2. They appear early, late, or not at all

**Seen.** In the pairs scene of the Products page they are 30 and 37 percent solid a third of a second after a slow arrival, and still walking in. On the Zyren page she comes from 0.95 metres outside each time you return.

**Causes.**

- Presence (`here`) grows for 1.7 seconds from the first frame in which the mark is seen, wherever the section is by then.
- "Past the first screen" (`past`) has two different limits, one for going down and one for going up, so the same place gives two answers.
- Models of later sections are loaded only after the first screen is ready, and then fade in for another 1.1 seconds (`fresh`).

## 3. They have a different size in each section

**Seen.** Pixels for one metre of Zyren: 133, 137, 179, 183, 289, 389. For Ayam: 130, 148, 212, 371.

**Cause.** `actor.ts` fits each character into the box of its section, so the box decides the size.

## 4. Zyren looks half drawn

**Seen.** For more than a second after each entrance her face, coat and trousers are see-through at the same time, and the background shows through her body. On black her trousers cannot be told from the ground. On white her white coat cannot. A dark spot sits on the back of the cape.

**Causes.**

- `look.ts` (`present`): while she gathers out of light, every part gets an opacity below 1, but still writes its depth. The front part hides the parts behind it, and only the background is left to shine through. The coat is in front of almost everything, so it is the worst part.
- `zyren.ts` (`uLab`) blends the coat to white over time, so a grey coat is seen in between.
- `figure.ts`: the outside of the cape is shaded by the round shapes that stand for her arms, although they are behind the cloth. That is the dark spot.
- The edge light depends on the section (`rim`), and is nearly off in light sections.
- Not the cause: the parts are never culled (`frustumCulled` is off), the cape has two sides and a thickness, the camera does not cut her, and no body part is hidden during the change of coat.

## 5. The menus

**Seen.** Hovering Products or Services showed an empty strip, 18 pixels high, on nine of seventeen pages: the services Automation, Electrical and Application, and all six product pages. Moving down to a link closed it. The keyboard focus opened nothing, on any page.

**Causes.**

- `lists.css` has a class `.drop` for a falling light in a list, with a height of 1.1rem. The submenu in `Header.astro` has the same class name. On every page with such a list the submenu became 18 pixels high and hid its own links.
- The submenu opens only by a script (`pointerenter` and the arrow button). There is no rule for keyboard focus, and nothing opens it if the script has not run.
- Not the cause: the canvas has `pointer-events: none`, the header is above the page (10 over 1), no parent is transformed, and there is no gap between the link and the list.

## 6. The six products

**Seen.** While scrolling through the first scene, panels 2 to 6 are hidden until their turn. Halfway through, three are visible. If the script stopped at that point, the others would never come.

**Cause.** `arrivals()` in `products.ts` starts by setting `visibility: hidden` on every panel, and the scene is 620 percent of the screen high.

## 7. Ayam's small panel

**Seen.** When he reads, a small display covers his left half of the face.

**Cause.** `ayam.ts` puts the display 0.51 metres to his side. His body is 0.5 metres wide on that side, so it overlaps as soon as he turns.

## 8. Lines like a heart monitor

`lib/beats.ts` (Agents), `InStep.astro` (Auraflow), the wave in the hand-off (`HandOff.astro`), the signal in `hologram.ts`, and the small icons for Nimolink and Automation.

---

# What was done about them

| Bug | Repair |
|---|---|
| 1. Clock | The springs, idle loops, blink timers, cursor following and cues are gone. Each moment is a clip that is set to a second, worked out from the layout (`src/lib/moment.ts`) |
| 2. Early, late, missing | The same calculation decides whether they are there. No enter or leave events. Models load right after the first screen |
| 3. Size | One height for each in `tokens.css`, used by every page |
| 4. Zyren half drawn | She is never see-through. The coat changes in one step. The cape is no longer shaded by arms behind it. Edge light and floor shadow follow the brightness of the section |
| 5. Menus | The class in the header has a name of its own. Hover, focus and tap work by CSS, the script only adds Escape and touch |
| 6. Six products | Nothing is hidden any more. The scene is one screen long and only adds light |
| 7. Panel | Removed |
| 8. Heart monitor | Sync on Auraflow, hand-off on Agents. The icons and signals have other shapes |

# Found on the way

| Seen | Cause | Repair |
|---|---|---|
| Pictures held still for up to five screens | Section heights of 300 to 620 percent | Every held picture is one screen at most |
| The dial, the alert and the motif on Services played on their own | Tweens started when they came into view | They follow the scroll |
| On phones the words disappeared before the next ones came | They faded by their place in the text, not by the picture above | They stay until they come near the picture |
| Eidos on phones: the boxes hung over the next section | The boxes kept following the picture after it had left the screen | They stay where they were and leave with it |
| Products on phones: small words crossed the names in "Different paths" | Both run on rings around the same middle | A word is gone while it passes a name |
| Lists: on tall windows the last row was still faint when the section stood in the middle | Their end was tied to the list, not to the section | In a section that fits the window, every movement is over when it stands in the middle (`over` in `kit.ts`) |
| Services: "What a calmer week looks like" was a jagged line | It looked like a heart monitor | Columns |
| Blog posts on a window 1024 wide: the list of contents ran into the text | The margin on the right was fixed at 12 percent, so the text moved under the list | The margin gives way first |
| Home, a very fast scroll: the letters of the name touched the line below | They stretched downward too | They stretch upward only |
| Without motion: characters over words on phones (Home, Agents), pairs on top of each other, the graph on Zyren's page out of line | The still version put every character into the text flow, and a rule for the graph was written in a way that never applied | Pairs keep their places on one floor line, the graph stands in line |
