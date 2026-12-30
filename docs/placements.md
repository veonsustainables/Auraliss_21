# Where Ayam and Zyren appear

## Now (fix brief 3, 29 December 2026)

Each of them stands beside the block that is being read and does **one** calm thing that belongs to its heading. The action begins when he or she can be seen and is played while the section holds, together with everything else there ([timing.md](timing.md)).

When the next block has a place of its own, Zyren walks there and Ayam bounces. Nobody is ever in two places: the next one is taken as soon as the last one has gone behind the header.

45 actions beside 34 blocks of text. The last two columns say where the character stands: on a desktop beside the words, on a phone above or below them.

Since 30 December 2026 phones have one more: Zyren on Automation as a Service, in "It tells you, and then it is your turn", between the alert and the three choices. The brief for phones names her there. On a laptop she is not on that page.

| Page | Words | Who | What he or she does | Desktop | Phone |
|---|---|---|---|---|---|
| Home | We are a technology company for people who run machines. We … | Zyren | Uncrosses her arms and opens her hand to the words | right | middle |
| Home | Automation as a Service | Ayam | Turns from the machine to the words | middle | middle |
| Home | Auraflow, the digital twin | Zyren | In her lab coat, takes out her tablet and compares the motor with its twin | middle | middle |
| Home | The work and the decision, in one place | Ayam | In sunglasses, looks up at her | left | right |
| Home | The work and the decision, in one place | Zyren | In sunglasses, crosses her arms | left | left |
| Products | Ayam | Ayam | Leans over to you, curious | left | middle |
| Products | Zyren | Zyren | Folds her arms and turns to the words | right | middle |
| Products | A machine makes a new noise | Ayam | Leans down to the new noise and listens | middle | left |
| Products | A machine makes a new noise | Zyren | Thinks about what a stop would delay | right | comes as soon as the place before is gone |
| Products | An order changes | Ayam | Looks up and works out the new settings | middle | left |
| Products | An order changes | Zyren | Takes out her tablet and moves the plan | right | right |
| Products | Two repairs are due at once | Ayam | Straightens up and says how long each one takes | middle | left |
| Products | Two repairs are due at once | Zyren | Points to the one that goes first | right | right |
| Products | Listen in | Ayam | Leans across and tells her what he has heard | left | left |
| Products | Listen in | Zyren | Opens her hand and answers him | right | right |
| Ayam page | Ayam | Ayam | Stretches up and turns to you | right | middle |
| Ayam page | He looks before he touches | Ayam | Looks along the machine, from one side to the other | right | middle |
| Ayam page | Something does not add up | Ayam | Tilts his head: something does not add up | right | middle |
| Ayam page | He gets down to the cause | Ayam | Ducks down to the cause | right | middle |
| Ayam page | And then he knows | Ayam | Comes up again, and knows | right | middle |
| Ayam page | Every part knows where it belongs | Ayam | In his lab coat, follows the parts from the first to the last | left | middle |
| Ayam page | Ayam finds it. Zyren decides when. | Ayam | Turns to the words and winks | comes as soon as the place before is gone | middle |
| Zyren page | Zyren | Zyren | Uncrosses her arms and opens her hand to her name | left | middle |
| Zyren page | Walk through a decision with her | Zyren | Walks through a decision from point to point, stops at the options, and leaves the last point to you | left | right |
| Zyren page | What she keeps an eye on | Zyren | Goes through the list on her tablet | right | middle |
| Zyren page | Nothing happens without you | Zyren | Opens both hands to you: the last word is yours | right | middle |
| Zyren page | She has the overview. He has the tools. | Zyren | Waves to you | left | middle |
| Agents | One goes close, one keeps the distance | Ayam | Leans forward into the first light | right | left |
| Agents | One goes close, one keeps the distance | Zyren | Keeps her distance in the second light and folds her arms | right | right |
| Agents | Ayam | Ayam | Looks over to the points of light | left | comes as soon as the place before is gone |
| Agents | He goes closer | Ayam | Goes closer | left | left |
| Agents | Until one point is wrong | Ayam | Looks up at the one that is wrong | left | left |
| Agents | Zyren | Zyren | Folds her arms and looks over the floor | right | middle |
| Agents | She steps back | Zyren | Steps back | right | middle |
| Agents | Until the floor makes sense | Zyren | Points out what comes first | right | middle |
| Agents | A machine says something | Ayam | Listens to the machine | left | left |
| Agents | A machine says something | Zyren | Reads on her tablet | right | right |
| Agents | Ayam picks it up | Ayam | Bends down to it and knows the cause | left | left |
| Agents | Ayam picks it up | Zyren | Looks up at him | right | right |
| Agents | He passes it across | Ayam | Turns to her and sends it across | left | left |
| Agents | He passes it across | Zyren | Takes it in her open hand | right | right |
| Agents | Zyren makes it a decision | Ayam | Watches her | left | left |
| Agents | Zyren makes it a decision | Zyren | Ticks off one task after the other | right | right |
| Agents | And you have the last word | Ayam | Turns to you | left | left |
| Agents | And you have the last word | Zyren | Folds her arms and looks at you | right | right |

All other pages have no characters, and their models are not loaded there. `node qa/travel.mjs` follows both of them through every page, frame by frame.

---

# Before fix brief 3 (tag `before-fix-3`)

This part describes the build in which sections were held for the characters. The test it names was replaced by `qa/travel.mjs`.

One rule for every place was, on a desktop and on a phone:

1. The character scrolls in with its section, in the first pose.
2. As soon as the character is fully in the window, the section is held. This is where the action **starts**.
3. For one screen of scrolling the action plays with the scroll, forwards and backwards.
4. The last pose is reached when the hold **ends**. Then the page moves on, and the character leaves in that pose.

The numbers say from where to where the section is held, in screens scrolled from the top of the page. `node qa/scroll.mjs` checks all of them and keeps five pictures of each in `qa/poses/`.

| Page | Section | Who | Action | Start to end, 1440 x 900 | Start to end, phone 390 x 844 |
|---|---|---|---|---|---|
| Home | Statement under the opening | Zyren | Walks up to you, waves and opens her hand | 1.17 to 2.17 | 1.17 to 2.17 |
| Home | Automation as a Service | Ayam | Hops up to the machine, ducks to look under it, follows the pipes and turns to you with the answer | 3.43 to 4.43 | 3.71 to 4.71 |
| Home | Auraflow, the digital twin | Zyren | In her lab coat, turns to the motor, checks it on her tablet, thinks, shows you the twin and winks | 5.62 to 6.62 | 6.35 to 7.35 |
| Home | Full-screen scene with the large words | Ayam | Ducks, rolls through the air, and the sunglasses land on him | 11.41 to 12.41 | 11.74 to 12.74 |
| Home | Full-screen scene with the large words | Zyren | Turns once around with her coat flying, the sunglasses land on her, and she throws the coat open | 11.41 to 12.41 | 11.74 to 12.74 |
| Products | Ayam | Ayam | Rolls to one side and the other, ducks and rolls through the air for joy | 3.14 to 4.14 | 2.82 to 3.82 |
| Products | Zyren | Zyren | Walks up, lets her coat fly open, crosses her arms and points the way to her page | 5.26 to 6.26 | 4.85 to 5.85 |
| Products | Same moment, two points of view | Zyren | Thinks about what it would delay; moves the plan on her tablet; recommends which goes first | 7.98 to 8.98 | 7.63 to 8.63 |
| Products | Same moment, two points of view | Ayam | Hears the new noise, starts and looks for the part; works out the new settings; says how long each repair takes | 7.98 to 8.98 | 7.63 to 8.63 |
| Products | Listen in | Ayam | Says what he has heard, listens, and knows that the part is there | 10.70 to 11.70 | 10.44 to 11.44 |
| Products | Listen in | Zyren | Listens, weighs it, looks at the plan and answers | 10.70 to 11.70 | 10.44 to 11.44 |
| Ayam page | First screen, beside the heading | Ayam | Greets you: hops closer, rolls to both sides, rolls through the air and lands proudly | 0.00 to 1.00 | 0.00 to 1.00 |
| Ayam page | He looks before he touches | Ayam | On the turntable: looks closely; goes around it; gets down to the cause; knows | 2.46 to 3.46 | 2.25 to 3.25 |
| Ayam page | Every part knows where it belongs | Ayam | In his lab coat, hops from part to part with his eyes and jumps when the last one has its place | 7.73 to 8.73 | 7.99 to 8.99 |
| Ayam page | Ayam finds it. Zyren decides when. | Ayam | Bounces up to the words, rolls over once and winks | 10.12 to 11.12 | 10.27 to 11.27 |
| Zyren page | First screen, beside the heading | Zyren | Uncrosses her arms, walks over, turns once around with her coat flying, opens her hand and takes out her tablet | 0.00 to 1.00 | 0.00 to 1.00 |
| Zyren page | Walk through a decision with her | Zyren | Walks through a decision from point to point, stops at the options, and leaves the last point to you | 2.67 to 3.67 | 2.00 to 3.00 |
| Zyren page | What she keeps an eye on | Zyren | Takes out her tablet, goes through the list, points at one row and nods | 5.37 to 6.37 | 4.56 to 5.56 |
| Zyren page | Nothing happens without you | Zyren | Steps up to you, opens her hands, waits for your answer and is pleased with it: the last word is yours | 9.58 to 10.58 | 8.58 to 9.58 |
| Zyren page | She has the overview. He has the tools. | Zyren | Turns once around, waves, shows the way to him and winks | 13.73 to 14.73 | 12.56 to 13.56 |
| Agents | One goes close, one keeps the distance | Ayam | Hops into the first light, turns around once and rolls through the air | 1.00 to 2.00 | 1.00 to 2.00 |
| Agents | One goes close, one keeps the distance | Zyren | Walks into the second light, waves and opens her hand | 1.00 to 2.00 | 1.00 to 2.00 |
| Agents | Ayam | Ayam | Hops up to the points of light, ducks to look closer, and finds the one that is wrong | 3.40 to 4.40 | 3.63 to 4.63 |
| Agents | Zyren | Zyren | Steps back until she sees the whole floor, looks at the plan, and says what she would do first | 5.80 to 6.80 | 6.22 to 7.22 |
| Agents | A machine says something | Ayam | Listens to the machine, knows the cause, and sends it across | 8.48 to 9.48 | 8.46 to 9.46 |
| Agents | A machine says something | Zyren | Looks up from her tablet, takes what he sends in her open hand, and ticks off one task after the other | 8.48 to 9.48 | 8.46 to 9.46 |

### What changed in the list

- **Ayam page:** only Ayam. New on the first screen. At the closing, where Zyren used to come in, he now bounces up to the words and winks.
- **Zyren page:** only Zyren. New on the first screen. In "What she keeps an eye on", where Ayam used to report for work, she goes through the list on her tablet. At the closing she turns, waves and winks. That makes five moments on this page.
- **Agents:** the first screen shows only the words and the empty lights. The two of them come in right under it, because a hold can only begin when both are fully in view, and nobody stands on this first screen.
- Everywhere else the same characters are in the same sections as before.

### Places that had no visible action before

In these 14 of 24 places 73 to 84 percent of the action was over before the character was fully in view, and the rest ended an eighth of a screen later. All of them have a full action now.

- **Home:** the statement, Automation as a Service, the digital twin, and both characters in the full-screen scene.
- **Products:** Ayam, Zyren, and both of them in "Listen in".
- **Ayam page:** "Every part knows where it belongs", and Zyren at the closing.
- **Zyren page:** "What she keeps an eye on", "Nothing happens without you", and Ayam at the closing.

## Before (tag `before-fix-2`, 28 December 2026)

Measured in a real browser at 1440 x 900. The last column is why so little was seen: it says how much of the action was left once the character was fully on the screen.

| Page | Section | Who | Action | Started | Ended | Left once fully on screen |
|---|---|---|---|---|---|---|
| Home | Statement under the opening | Zyren | Walks in and opens her hand to welcome you | 64 % of a screen before fully on screen (1 % of the figure seen) | 12 % of a screen after | 16 % |
| Home | Automation as a Service | Ayam | Drops in beside the machine, looks along the pipes and nods | 35 % of a screen before fully on screen (4 % of the figure seen) | 13 % of a screen after | 26 % |
| Home | Auraflow, the digital twin | Zyren | In her lab coat, turns to the motor and compares it with its twin | 63 % of a screen before fully on screen (2 % of the figure seen) | 13 % of a screen after | 17 % |
| Home | Full-screen scene with the large words | Ayam | The sunglasses land on him | 36 % of a screen before fully on screen (1 % of the figure seen) | 12 % of a screen after | 25 % |
| Home | Full-screen scene with the large words | Zyren | The sunglasses land on her, and her coat opens | 64 % of a screen before fully on screen (1 % of the figure seen) | 12 % of a screen after | 16 % |
| Products | Ayam | Ayam | Comes in and jumps for joy | 35 % of a screen before fully on screen (4 % of the figure seen) | 13 % of a screen after | 26 % |
| Products | Zyren | Zyren | Walks in and shows you the way to her page | 63 % of a screen before fully on screen (3 % of the figure seen) | 12 % of a screen after | 16 % |
| Products | Same moment, two points of view | Zyren | Thinks about what it would delay; moves the plan; recommends which goes first | 63 % of a screen before fully on screen (2 % of the figure seen) | 112 % of a screen after | 72 % |
| Products | Same moment, two points of view | Ayam | Hears the new noise, starts, and looks for the part; works out the new settings; says how long each repair takes | 35 % of a screen before fully on screen (4 % of the figure seen) | 112 % of a screen after | 75 % |
| Products | Listen in | Ayam | Says what he has heard | 35 % of a screen before fully on screen (4 % of the figure seen) | 13 % of a screen after | 26 % |
| Products | Listen in | Zyren | Listens, weighs it and answers | 64 % of a screen before fully on screen (1 % of the figure seen) | 12 % of a screen after | 16 % |
| Ayam page | He looks before he touches | Ayam | Hops onto the turntable and looks closely; goes around it; gets down to the cause; knows | 41 % of a screen before fully on screen (3 % of the figure seen) | 113 % of a screen after | 81 % |
| Ayam page | Every part knows where it belongs | Ayam | In his lab coat, looks from part to part and nods when the last one has its place | 35 % of a screen before fully on screen (2 % of the figure seen) | 13 % of a screen after | 27 % |
| Ayam page | Ayam finds it. Zyren decides when. | Zyren | The other half of the pair comes in and winks | 63 % of a screen before fully on screen (2 % of the figure seen) | 13 % of a screen after | 17 % |
| Zyren page | Walk through a decision with her | Zyren | Walks through a decision from point to point, stops at the options, and leaves the last point to you | 64 % of a screen before fully on screen (1 % of the figure seen) | 47 % of a screen after | 42 % |
| Zyren page | What she keeps an eye on | Ayam | Reports for work | 35 % of a screen before fully on screen (4 % of the figure seen) | 13 % of a screen after | 26 % |
| Zyren page | Nothing happens without you | Zyren | Opens her hand: the last word is yours | 63 % of a screen before fully on screen (2 % of the figure seen) | 13 % of a screen after | 17 % |
| Zyren page | She has the overview. He has the tools. | Ayam | The other half of the pair comes in and winks | 36 % of a screen before fully on screen (2 % of the figure seen) | 12 % of a screen after | 25 % |
| Agents | Two agents for the work behind the work | Ayam | Drops into the first light | at the first scroll | 36 % of a screen after | 100 % |
| Agents | Two agents for the work behind the work | Zyren | Walks into the second light and opens her hand | at the first scroll | 36 % of a screen after | 100 % |
| Agents | Ayam | Ayam | Comes in, goes up to the points of light, and finds the one that is wrong | 35 % of a screen before fully on screen (4 % of the figure seen) | 112 % of a screen after | 80 % |
| Agents | Zyren | Zyren | Comes in and steps back until she sees the whole floor, then says what she would do first | 63 % of a screen before fully on screen (3 % of the figure seen) | 112 % of a screen after | 73 % |
| Agents | A machine says something | Ayam | Listens to the machine, knows the cause, and sends it across | 35 % of a screen before fully on screen (4 % of the figure seen) | 63 % of a screen after | 63 % |
| Agents | A machine says something | Zyren | Comes in, takes what he sends in her open hand, and ticks off one task after the other | 63 % of a screen before fully on screen (3 % of the figure seen) | 63 % of a screen after | 49 % |
