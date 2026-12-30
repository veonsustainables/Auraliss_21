# Where the page is held

**Since fix brief 5 (30 December 2026) every section that moves holds again, for about 70 % of a window on a laptop and 50 % on a phone.** The rule and the list are in [timing.md](timing.md). What follows is the history.

**From fix brief 4 until fix brief 5 nothing held still on a phone, except Zyren's six steps on her page, for one extra screen.** The tables below are about the laptop version, and about phones before that day. See [mobile.md](mobile.md).

## Fix brief 3, 29 December 2026

No page waits for a character any more. All 21 holds and all the extra room in the lists below are gone, with one exception that was to stay: Zyren's walk.

A section stands still only when its **text changes at each step**. These seven are left:

| Page | Section | What changes while it stands still | Room to scroll |
| --- | --- | --- | --- |
| Zyren | Walk through a decision with her | six points light up one after the other, options open, one is chosen | one screen, as before |
| Zyren | One role at a time | three roles | 24 % of a screen, 10 % on phones |
| Agents | The hand-off | five texts and a list of tasks | 88 % |
| Eidos | It scans, and it finds | three texts and seven names | 68 % |
| Auraflow | First, the sensors tell it everything | three texts | 52 % |
| Automation | Every sensor has its own handwriting | six rows open one after the other | 66 % |
| Automation | One look for every question | four views | 34 % |

In some places a **picture stays beside words that scroll** (Ayam's turntable, "Same moment, two points of view", the steps on Agents, Automation, Guardian and Nimolink). Nothing waits there either: the words go on at normal speed.

The other pictures that used to stand still for a screen now move while they scroll past: Nine blocks, the six products, the rings, the four gates, the tools of the agents, the vibration, the edges, the four futures, the twin in step, the three layers, "tap here, see it there", the alert, "from tangle to order", the helix of papers and the cards of the blog.

`node qa/steps.mjs` scrolls every page with single steps of the mouse wheel and says what each step brings. `node qa/travel.mjs` follows the characters.

---

# Before: where the page was held for a character

Written before fix brief 3, on the build of tag `before-fix-3`, and measured at 1440 x 900.
One screen is `100svh`, so 900 px there and 844 px on a phone of 390 x 844. Every hold had the same length on phones.

## Holds: the page stood still while somebody acted

| Page | Section | Who | Length |
| --- | --- | --- | --- |
| Home | "We are a technology company …" | Zyren | 900 px |
| Home | Automation as a Service | Ayam | 900 px |
| Home | Auraflow, the digital twin | Zyren | 900 px |
| Home | The work and the decision, in one place | both, with no words beside them | 900 px |
| Products | Ayam | Ayam | 900 px |
| Products | Zyren | Zyren | 900 px |
| Products | Same moment, two points of view (three steps) | both | 900 px |
| Products | Listen in | both | 900 px |
| Ayam | First screen | Ayam | 900 px |
| Ayam | The turntable (four steps) | Ayam | 900 px |
| Ayam | Every part knows where it belongs | Ayam | 900 px |
| Ayam | Last words | Ayam | 900 px |
| Zyren | First screen | Zyren | 900 px |
| Zyren | Walk through a decision with her | Zyren | 900 px |
| Zyren | What she keeps an eye on | Zyren | 900 px |
| Zyren | Nothing happens without you | Zyren | 900 px |
| Zyren | Last words | Zyren | 900 px |
| Agents | One goes close, one keeps the distance | both | 900 px |
| Agents | Ayam: he goes closer (two steps) | Ayam | 900 px |
| Agents | Zyren: she steps back (two steps) | Zyren | 900 px |
| Agents | The hand-off (five texts) | both | 900 px |

21 holds, 18,900 px of scrolling at 1440 x 900.

## Extra room: empty height that kept two places of one character apart, or that filled the window while it held

| Page | Section | Where in the code | Length |
| --- | --- | --- | --- |
| Home | "We are a technology company …" | `.about` min-height 134svh | 34svh more than the window |
| Home | Automation, Auraflow | `.work` min-height 118svh | 18svh each |
| Home | The work and the decision | `.showcase` min-height 172svh | 72svh, the last screen of it without words |
| Products | Ayam, Zyren | `.meet` min-height 112svh | 12svh each |
| Products | Same moment, two points of view | `.gap` padding | 24svh, phones 42svh |
| Products | Listen in | `.apart` | 40svh |
| Ayam | The turntable | `.apart` | 46svh, phones 25svh |
| Ayam | Every part knows where it belongs | `.tree-band` min-height | 12svh |
| Ayam | Last words | `.apart` | 23svh |
| Zyren | Walk through a decision | padding above and below the title | 32svh |
| Zyren | What she keeps an eye on | `.day` min-height 186svh, phones margin 16svh and padding 10svh | 86svh |
| Zyren | Nothing happens without you | `.rule` min-height | 10svh |
| Ayam, Zyren | Last words | `.closing` min-height 120svh | 20svh |
| Agents | Ayam, Zyren | `.shot--intro .shot__view` margin | 40svh each |
| Agents | The hand-off | `.floor` margin | 68svh, phones 24svh |

## Holds without a character

These sections also stood still for one screen (900 px, phones 717 px) while a drawing moved. The new rule counts for them too:
a held section is allowed only when its text changes at each step.

| Page | Section | Words that change while it holds |
| --- | --- | --- |
| Home | Nine blocks, one floor | none, names only light up |
| Products | One after the other, they step into the light | the names come forward one by one, then a last line |
| Products | Different paths, same centre | none |
| Zyren | One role at a time | three roles, one after the other |
| Zyren | Nothing slips through | none |
| Agents | What they work with | none, rows only light up |
| Nimolink | What a vibration is made of | one label at the end |
| Eidos | It scans, and it finds | three texts and seven names |
| Eidos | It starts with edges | one label at the end |
| Auraflow | First, the sensors tell it everything | three texts |
| Auraflow | Four futures, one choice | four names, all early |
| Auraflow | Until both move as one | none |
| Services | Three layers, one system | none |
| Application | Tap here, see it there | none |
| Automation | Every sensor has its own handwriting | six rows open one after the other |
| Automation | One look for every question | four views |
| Automation | It tells you, and then it is your turn | none, a message and a choice in the picture |
| Electrical | From tangle to order | none |
| Research | What we read along the way | none |
| Blog | Pick a card | none |
