/**
 * Scrolls through every page in single mouse-wheel steps (100 px) and asks after each one what is new.
 *   words    a line of text came into the window, appeared, or changed. In a section that holds still also: a dim line lights up because its turn has come
 *   picture  the strip that has just come into the window shows part of a picture, a drawing or a panel. It is looked at in pixels.
 *   none     nothing new. After a hold the finished section leaves and the next title is not in yet: that may take five steps (500 px), and seven on a phone, where the window is higher than it is wide
 *   moves    a section holds, and its picture is not what it was one step before, looked at in pixels
 *   acts     a section holds while Ayam, Zyren or a machine acts in it, and nothing else in it moves. They are not drawn here. qa/travel.mjs tests how they act
 * Ayam and Zyren are left out everywhere else: a step that only shows one of them passing brings nothing.
 *
 *   node qa/steps.mjs [folder of the built site] [page ...] [--size 1440x900] [--json file] [--quiet]
 */
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pagesOf, serve } from './serve.mjs';
const sharp = createRequire(import.meta.url)('sharp'), { chromium } = createRequire(`${process.env.PLAYWRIGHT_FROM ?? process.cwd()}/`)('playwright');

const args = process.argv.slice(2), value = (name) => { const i = args.indexOf(name); return i < 0 ? undefined : args.splice(i, 2)[1]; };
const [W, H] = (value('--size') ?? '1440x900').split('x').map(Number), json = value('--json'), quiet = args.includes('--quiet'), [folder = 'dist', ...only] = args.filter((a) => !a.startsWith('--'));
const site = await serve(folder), pages = pagesOf(folder).filter((p) => !only.length || only.includes(p === '/' ? 'home' : p.slice(1))), small = W < 500, STEP = 100;

// Only words and boxes are measured, so the 3D stage is not needed.
const browser = await chromium.launch({ args: ['--disable-3d-apis'] }), results = {}, queue = [...pages];
async function one() {
  const context = await browser.newContext({ viewport: { width: W, height: H }, isMobile: small, hasTouch: small });
  await context.addInitScript(() => localStorage.setItem('auraliss-sound', 'off'));
  const page = await context.newPage();
  for (let path; (path = queue.shift()); ) {
    await page.goto(`${site.url}${path}?stage`);
    await page.waitForFunction(() => !document.documentElement.classList.contains('loading'));
    await page.addStyleTag({ content: '*{transition-duration:0s!important}' });
    await page.waitForTimeout(500);
    // Everything the 3D stage would draw is there as a still picture. The two characters do not count.
    await page.addStyleTag({ content: '.mark.figure img, [data-header] { visibility: hidden !important; } html::before, html::after, [data-stage] { display: none !important; } html, body { background: #000 !important; }' });
    const { height, pins } = await page.evaluate(() => {
      const H = innerHeight, head = 60;
      const leaves = [...document.querySelectorAll('main *, footer *')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && !['SCRIPT', 'STYLE'].includes(e.tagName));
      const strong = (e) => { let o = 1; for (let n = e; n && n !== document.body; n = n.parentElement) { const s = getComputedStyle(n); if (s.visibility === 'hidden' && n === e) return 0; o *= Number(s.opacity); if (o < 0.05) return 0; } return o; };
      // What can be read now, line by line.
      const look = () => { const seen = new Set(); for (const [i, e] of leaves.entries()) { const r = e.getBoundingClientRect(); if (!r.width || r.bottom < head + 6 || r.top > H - 8 || r.right < 4 || r.left > innerWidth - 4) continue; const k = strong(e); if (k < 0.45) continue; const line = parseFloat(getComputedStyle(e).lineHeight) || r.height; for (let y = r.top, n = 0; y < r.bottom - 4 && n < 40; y += line, n++) if (y > head - line * 0.5 && y < H - line * 0.6) seen.add(`${i}.${n}.${e.textContent.trim().slice(0, 40)}`); if (k > 0.85) seen.add(`!${i}`); } return seen; };
      const units = window.__scroll().filter((u) => u.unit?.pin).map(({ name, unit }) => ({ name, unit, who: [...unit.pin.querySelectorAll('.mark')].some((m) => m.getClientRects().length) })), pins = units.map(({ name }) => ({ text: name }));
      let last = look();
      window.__step = (STEP) => {
        const seen = look(), fresh = [...seen].filter((s) => !last.has(s));
        last = seen;
        const held = units.findIndex(({ unit: u }) => { const y = -u.el.getBoundingClientRect().top; return y > u.enter + STEP * 0.5 && y <= u.to + STEP * 0.5; });
        return { words: fresh.filter((s) => held >= 0 || s[0] !== '!').length, held, who: held >= 0 && units[held].who };
      };
      return { height: document.documentElement.scrollHeight, pins };
    });
    /** Is there anything in the lowest strip of the window? Edges, not light: the background is soft everywhere. */
    const strip = async () => {
      const { data, info } = await sharp(await page.screenshot({ clip: { x: 0, y: H - STEP, width: W, height: STEP }, type: 'png' })).greyscale().raw().toBuffer({ resolveWithObject: true });
      let n = 0; for (let y = 1; y < info.height; y++) for (let x = 1; x < info.width; x++) { const i = y * info.width + x; if (Math.abs(data[i] - data[i - 1]) > 14 || Math.abs(data[i] - data[i - info.width]) > 14) n++; }
      return n;
    };
    /** How many points of the window look different from one step before. */
    let before = null;
    const changed = async () => { const { data } = await sharp(await page.screenshot({ type: 'png' })).resize(Math.round(W / 2)).greyscale().raw().toBuffer({ resolveWithObject: true }); let n = 0; if (before) for (let i = 0; i < data.length; i++) if (Math.abs(data[i] - before[i]) > 16) n++; before = data; return n; };
    const max = height - H, steps = [];
    for (let y = STEP; y < max + STEP; y += STEP) { const now = Math.min(y, max); await page.evaluate((v) => scrollTo(0, v), now); await page.waitForTimeout(380); const { words, held, who } = await page.evaluate((s) => window.__step(s), STEP), other = held >= 0 ? await changed() : ((before = null), 0); steps.push({ y: now, words, held, moves: other > 25, acts: who, pictures: words ? 0 : held < 0 && (await strip()) > 40 ? 1 : 0 }); if (held < 0 && !words) before = null; }
    results[path] = { height, steps, pins };
  }
  await context.close();
}
await Promise.all(Array.from({ length: 5 }, one));
await browser.close(); site.close();

let failed = 0;
for (const path of pages) {
  const { steps, pins, height } = results[path], kind = (s) => (s.words ? 'words' : s.held >= 0 ? (s.moves ? 'moves' : s.acts ? 'acts' : 'none') : s.pictures ? 'picture' : 'none'), count = { words: 0, picture: 0, moves: 0, acts: 0, none: 0 };
  let run = 0, longest = 0, where = 0;
  for (const s of steps) { const k = kind(s); count[k]++; run = k === 'none' ? run + 1 : 0; if (run > longest) { longest = run; where = s.y; } }
  const holds = pins.map((p, i) => { const mine = steps.filter((s) => s.held === i); return { ...p, steps: mine.length, still: mine.filter((s) => kind(s) === 'none').length }; }).filter((h) => h.steps), bad = longest > (small ? 7 : 5);
  if (bad) failed++;
  console.log(`${bad ? 'FAIL' : 'ok  '} ${path.padEnd(38)} ${String(height).padStart(6)} px  ${steps.length} steps: ${count.words} words, ${count.picture} pictures, ${count.moves} movements in a hold, ${count.acts} only somebody acting, ${count.none} nothing, longest run of nothing ${longest}${longest ? ` (to y ${where})` : ''}`);
  if (longest > 2 && !quiet) { let from = -1; steps.forEach((s, i) => { if (kind(s) === "none") { if (from < 0) from = i; } else { if (from >= 0 && i - from > 2) console.log(`       nothing from ${steps[from].y - 100} to ${steps[i - 1].y}${steps[from].held >= 0 ? `, in "${pins[steps[from].held].text}"` : ""}`); from = -1; } }); }
  if (!quiet) for (const h of holds) console.log(`       held ${String(h.steps).padStart(2)} steps, ${h.steps - h.still} with something new: ${h.text}`);
}
if (json) writeFileSync(json, JSON.stringify(results));
console.log(failed ? `${failed} pages have a stretch of more than ${small ? 7 : 5} steps with nothing new` : `every page: never more than ${small ? 7 : 5} steps in a row without something new`);
process.exitCode = failed ? 1 : 0;
