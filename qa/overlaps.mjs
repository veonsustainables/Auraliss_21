/**
 * Looks for words that lie on other words, on every page, all the way down, at the window sizes people really have (laptops with display scaling too).
 *   words    the letters of one line touch the letters of another line. Whatever is hidden behind a solid card does not count
 *   cut      a line goes out of the window on the left or on the right. A line in the lowest third may still be on its way in,
 *            and the pictures that travel sideways on a phone (Zyren's walk, the way from the machine to the app) are left out,
 *            and so are the rows of the Blog list while they slide in from the right. Once they stand they are looked at like everything else
 *   width    the page can be moved sideways
 *
 *   npm run build && node qa/overlaps.mjs                      all pages, all sizes
 *   node qa/overlaps.mjs dist zyren 1366x650                   only these pages and sizes
 *
 * Only words are measured, so it runs without the 3D stage. Who stands over words is tested by qa/travel.mjs.
 */
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pagesOf, serve } from './serve.mjs';

const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM ? join(resolve(process.env.PLAYWRIGHT_FROM), 'x.js') : import.meta.url)('playwright');
const args = process.argv.slice(2), isSize = (a) => /^\d+x\d+$/.test(a), root = args.find((a) => /dist/.test(a)) ?? 'dist', sizes = args.filter(isSize), only = args.filter((a) => !isSize(a) && a !== root);
const SIZES = ['1920x950', '1536x730', '1366x650', '1024x768', '768x1024', '844x390', '360x740', '390x844'], server = await serve(root), browser = await chromium.launch({ args: ['--disable-3d-apis'] });
const jobs = pagesOf(root).filter((p) => !only.length || only.some((o) => (o === 'home' ? p === '/' : p.endsWith(`/${o}`)))).flatMap((path) => (sizes.length ? sizes : SIZES).map((size) => ({ path, size }))), pages = jobs.length, total = { words: [0, 0], cut: [0, 0], width: [0, 0], console: [0, 0] }, failed = [];
const say = (kind, ok, text) => { total[kind][ok ? 0 : 1]++; if (!ok) failed.push(`${kind}: ${text}`); };

/** Runs in the page: every line that can be seen, and what touches what. */
function look() {
  const pen = document.createElement('canvas').getContext('2d'), list = [], out = new Set(), walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), range = document.createRange(), head = document.querySelector('[data-header]')?.getBoundingClientRect().bottom ?? 0;
  const seen = (e) => { let o = 1; for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const c = getComputedStyle(n); o *= Number(c.opacity); if (c.visibility === 'hidden' || c.display === 'none' || o < 0.25) return 0; if (c.clipPath.startsWith('inset(50%')) return 0; } return o; };
  /** What is cut away by a frame around it cannot touch anything. */
  const frame = (e) => { const f = { left: 0, right: innerWidth, top: head, bottom: innerHeight }; for (let n = e; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if (/clip|hidden|auto|scroll/.test(c.overflowX + c.overflowY)) { const r = n.getBoundingClientRect(); if (c.overflowX !== 'visible') { f.left = Math.max(f.left, r.left); f.right = Math.min(f.right, r.right); } if (c.overflowY !== 'visible') { f.top = Math.max(f.top, r.top); f.bottom = Math.min(f.bottom, r.bottom); } } } return f; };
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const e = n.parentElement;
    if (!n.data.trim() || !e || e.closest('[data-header], [data-loader], script, style, noscript, title, desc')) continue;
    range.selectNodeContents(n);
    const all = range.getClientRects(); if (!all.length || all[0].top > innerHeight || all[all.length - 1].bottom < head) continue;
    const c = getComputedStyle(e), size = parseFloat(c.fontSize), alpha = (c.color.match(/[\d.]+/g) ?? []).map(Number)[3] ?? 1;
    if (alpha < 0.25 || !seen(e)) continue;
    const f = frame(e), text = n.data.trim().slice(0, 34);
    // How far the letters of this text really reach above and below the line, as a share of its box.
    pen.font = `${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;
    const m = pen.measureText(n.data.trim()), tall = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent, above = Math.max(0, m.fontBoundingBoxAscent - m.actualBoundingBoxAscent) / tall, below = Math.max(0, m.fontBoundingBoxDescent - m.actualBoundingBoxDescent) / tall;
    for (const r of all) {
      // For a line that is written upward the box is turned too.
      const up = r.height > r.width * 1.6 && n.data.trim().length > 3, q = up ? { left: r.left + r.width * above, right: r.right - r.width * below, top: r.top, bottom: r.bottom } : { left: r.left, right: r.right, top: r.top + r.height * above, bottom: r.bottom - r.height * below };
      if (q.right - q.left < 2 || q.bottom < head || q.top > innerHeight) continue;
      const free = q.top > innerHeight * 0.66 || e.closest('[data-seq="walk"], .walk, .journey') || [...document.querySelectorAll('[data-seq="carriage"] > * > *')].some((r) => r.style.translate && r.contains(e));
      if (!free && q.right > innerWidth + 2 && q.left < innerWidth - 2 && f.right >= innerWidth - 1) out.add(`"${text}" by ${Math.round(q.right - innerWidth)} px`);
      if (!free && q.left < -2 && q.right > 2 && f.left <= 1) out.add(`"${text}" by ${Math.round(-q.left)} px`);
      const box = { left: Math.max(q.left, f.left), right: Math.min(q.right, f.right), top: Math.max(q.top, f.top), bottom: Math.min(q.bottom, f.bottom) };
      if (box.right - box.left > 1 && box.bottom - box.top > 1) list.push({ e, box, text, tall: q.bottom - q.top });
    }
  }
  /** Of a slanted line only the box around it is known, and that is taller than its letters: by a quarter, and by as much as the line climbs from one end to the other. */
  const slant = ({ e, box, tall }) => { for (let n = e; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n), m = new DOMMatrixReadOnly(c.transform); if (c.rotate !== 'none' || Math.abs(m.b) > 0.004 || Math.abs(m.c) > 0.004 || !m.is2D) return tall * 0.25 + (m.is2D ? Math.abs(m.b) * (box.right - box.left) : 0); } return 0; };
  /** Is there something solid between the two, so that only one of them can be seen? */
  const solid = (a, b) => { for (let n = a; n && !n.contains(b); n = n.parentElement) { const c = getComputedStyle(n), v = c.backgroundColor.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0]; if ((v[3] ?? 1) > 0.7 || c.backgroundImage !== 'none') return true; } return false; };
  const over = new Set();
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i], b = list[j]; if (a.e === b.e || a.e.contains(b.e) || b.e.contains(a.e)) continue;
    // The letters of one word that is set letter by letter.
    if (a.text.length === 1 && b.text.length === 1 && a.e.closest('.letters') === b.e.closest('.letters')) continue;
    const x = Math.min(a.box.right, b.box.right) - Math.max(a.box.left, b.box.left), y = Math.min(a.box.bottom, b.box.bottom) - Math.max(a.box.top, b.box.top);
    if (x > 2 && y > 2 && y > Math.max(slant(a), slant(b)) && !solid(a.e, b.e) && !solid(b.e, a.e)) over.add(`"${a.text}" on "${b.text}" (${Math.round(x)} x ${Math.round(y)} px)`);
  }
  return { over: [...over], out: [...out], wide: document.documentElement.scrollWidth - innerWidth };
}

async function check({ path, size }) {
  const [W, H] = size.split('x').map(Number), small = W < 600, name = `${path} ${size}`, context = await browser.newContext({ viewport: { width: W, height: H }, isMobile: small, hasTouch: small }), page = await context.newPage(), loud = [];
  await page.addInitScript(() => localStorage.setItem('auraliss-sound', 'off'));
  page.on('pageerror', (e) => loud.push(e.message.slice(0, 160)));
  await page.goto(server.url + path);
  await page.waitForFunction(() => !document.documentElement.classList.contains('loading'));
  await page.waitForTimeout(500);
  const most = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight), over = new Map(), out = new Map(); let wide = 0;
  for (let y = 0; y < most + H * 0.2; y += H * 0.2) {
    const at = Math.round(Math.min(y, most));
    await page.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), at); await page.waitForTimeout(140);
    let found = await page.evaluate(look);
    // One text may fade out while the next one fades in. What still lies there after a moment is a mistake.
    if (found.over.length || found.out.length) { await page.waitForTimeout(900); found = await page.evaluate(look); }
    for (const o of found.over) { const k = o.replace(/ \(\d.*/, ''); if (!over.has(k)) over.set(k, `${o} at ${at}`); }
    for (const o of found.out) { const k = o.replace(/ by .*/, ''); if (!out.has(k)) out.set(k, `${o} at ${at}`); }
    wide = Math.max(wide, found.wide);
  }
  say('words', !over.size, `${name}: ${[...over.values()].slice(0, 6).join('; ')}`);
  say('cut', !out.size, `${name}: ${[...out.values()].slice(0, 6).join('; ')}`);
  say('width', wide <= 0, `${name}: ${wide} px too wide`);
  say('console', !loud.length, `${name}: ${loud.slice(0, 2).join(' | ')}`);
  await context.close();
}
await Promise.all(Array.from({ length: 5 }, async () => { while (jobs.length) { const job = jobs.shift(); await check(job).catch((e) => failed.push(`${job.path} ${job.size}: ${e.message.slice(0, 200)}`)); } }));
await browser.close(); server.close();
console.log(`${pages} pages and sizes`);
for (const [kind, [ok, bad]] of Object.entries(total)) console.log(`  ${bad ? 'FAILED' : 'passed'}  ${kind}: ${ok} of ${ok + bad}`);
if (failed.length) { console.log(failed.sort().map((f) => '    ' + f).join('\n')); process.exitCode = 1; }
