/**
 * Is this a website for a phone? Opens every page like a phone and scrolls it from top to bottom.
 *   width    the page is as wide as the screen: nothing zooms it out, nothing can be moved sideways, and no line runs out of the window
 *   small    every word can be read: nothing under 12 px as it is on the screen (drawings and dashboards too), and sentences have at least 16 px
 *   tap      everything that can be tapped is at least 44 x 44 px. Links inside a sentence are left out, as in the rules for accessibility
 *   pinned   a section that moves holds for half a window at most, Zyren's walk for one (src/lib/timing.ts). Nothing else holds
 *   empty    no window height without any words or pictures
 *   console  no errors
 *
 *   npm run build && node qa/phone.mjs                               all pages at 360x740, 390x844, 430x932, 768x1024 and a phone held sideways
 *   node qa/phone.mjs dist home,agents 390x844                       only these pages and sizes
 *   node qa/phone.mjs dist --engine webkit                           Safari's engine
 */
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pagesOf, serve } from './serve.mjs';

const engines = createRequire(process.env.PLAYWRIGHT_FROM ? join(resolve(process.env.PLAYWRIGHT_FROM), 'x.js') : import.meta.url)('playwright');
const args = process.argv.slice(2), take = (name) => { const i = args.indexOf(name); return i < 0 ? undefined : args.splice(i, 2)[1]; }, engine = take('--engine') ?? 'chromium', hands = Number(take('--hands') ?? 5);
const isSize = (a) => /^\d+x\d+/.test(a), root = args.find((a) => /dist/.test(a)) ?? 'dist', only = args.find((a) => a !== root && !isSize(a))?.split(','), sizes = (args.find(isSize) ?? '360x740,390x844,430x932,768x1024,844x390,740x360').split(',');
const server = await serve(root), browser = await engines[engine].launch(engine === 'chromium' ? { args: ['--disable-3d-apis'] } : {});
const jobs = [...pagesOf(root), '/nothing-here'].filter((p) => !only || only.some((o) => (o === 'home' ? p === '/' : p === `/${o}` || p.endsWith(`/${o}`)))).flatMap((path) => sizes.map((size) => ({ path, size })));
const total = { width: [0, 0], small: [0, 0], tap: [0, 0], pinned: [0, 0], empty: [0, 0], console: [0, 0] }, failed = [];
const say = (kind, ok, text) => { total[kind][ok ? 0 : 1]++; if (!ok) failed.push(`${kind}: ${text}`); };

/** Runs in the page, at one place. */
function look() {
  const small = {}, wide = {}, W = document.documentElement.clientWidth, H = innerHeight, walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), range = document.createRange(), seen = new Map();
  const shown = (e) => { if (!e || e === document.documentElement) return 1; if (seen.has(e)) return seen.get(e); const c = getComputedStyle(e), o = c.display === 'none' || c.visibility === 'hidden' || c.clipPath.startsWith('inset(50%') ? 0 : Number(c.opacity) * shown(e.parentElement); seen.set(e, o); return o; };
  /** What is left of a box after the frames around it have cut it. */
  const cut = (e, r) => { let f = { left: r.left, right: r.right, top: r.top, bottom: r.bottom }; for (let n = e; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if (/clip|hidden|auto|scroll/.test(c.overflowX + c.overflowY)) { const b = n.getBoundingClientRect(); if (c.overflowX !== 'visible') { f.left = Math.max(f.left, b.left); f.right = Math.min(f.right, b.right); } if (c.overflowY !== 'visible') { f.top = Math.max(f.top, b.top); f.bottom = Math.min(f.bottom, b.bottom); } } } return f; };
  let words = 0;
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const e = n.parentElement;
    if (!n.data.trim() || !e || e.closest('script, style, noscript, title, desc, option, [data-loader], .skip, .draft-note')) continue;
    range.selectNodeContents(n);
    const boxes = [...range.getClientRects()].filter((r) => r.width > 1 && r.bottom > 0 && r.top < H);
    if (!boxes.length || shown(e) < 0.2) continue;
    const c = getComputedStyle(e), svg = e.ownerSVGElement, m = svg ? e.getScreenCTM() : null;
    let k = m ? Math.hypot(m.b, m.d) : 1;
    if (!m) { const h = e.offsetHeight; if (h) { const b = e.getBoundingClientRect(); if (b.height && b.height < h) k = b.height / h; } }
    const px = parseFloat(c.fontSize) * k, text = n.data.trim().replace(/\s+/g, ' '), key = `"${text.slice(0, 38)}" ${px.toFixed(1)} px`;
    if (px < 11.95) small[key] = 1;
    else if (px < 15.95 && text.length > 45 && !e.closest('.seq__note, .note, small, figcaption')) small[key] = 1;
    for (const r of boxes) { const f = cut(e, r); if (f.bottom - f.top < 2 || f.right - f.left < 2) continue; if (!e.closest('[data-header]')) words++; if (f.right > W + 1 || f.left < -1 || f.right < r.right - 3 || f.left > r.left + 3) wide[`"${text.slice(0, 38)}" from ${Math.round(r.left)} to ${Math.round(r.right)}`] = 1; }
  }
  const picture = [...document.querySelectorAll('main svg, main .mark, main .card, main canvas, main [role="img"], footer .switch')].some((e) => { const r = e.getBoundingClientRect(); return r.height > 30 && r.bottom > 90 && r.top < H - 30 && shown(e) > 0.2; });
  return { small: Object.keys(small), wide: Object.keys(wide), blank: words === 0 && !picture };
}
/** Everything that can be tapped, over the whole page. */
function taps() {
  return [...document.querySelectorAll('a, button, input, select, textarea, [role="button"], summary')].filter((e) => {
    if (e.closest('.skip, [data-loader], [inert]') || !e.checkVisibility({ visibilityProperty: true })) return false;
    // A link that is a word in a sentence.
    return !(e.tagName === 'A' && getComputedStyle(e).display === 'inline' && [...e.parentElement.childNodes].some((n) => n !== e && n.textContent.trim()));
  }).map((e) => { const r = e.getBoundingClientRect(); return { r, text: `${e.tagName.toLowerCase()} "${(e.getAttribute('aria-label') ?? e.textContent ?? e.id).trim().replace(/\s+/g, ' ').slice(0, 30)}"` }; }).filter(({ r }) => r.width && (r.width < 43.5 || r.height < 43.5)).map(({ r, text }) => `${text} ${Math.round(r.width)}x${Math.round(r.height)}`);
}

async function visit({ path, size }) {
  const [width, height] = size.split('x').map(Number), at = `${path} ${size}`, context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, hasTouch: true, ...(engine === 'firefox' ? {} : { isMobile: true }) }), page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !(path === '/nothing-here' && m.text().includes('404'))) errors.push(m.text().slice(0, 160)); });
  await page.addInitScript(() => { try { localStorage.setItem('auraliss-sound', 'off'); } catch {} });
  await page.goto(server.url + (path === '/' ? '/' : `${path}/`));
  await page.waitForFunction(() => !document.documentElement.classList.contains('loading'), null, { timeout: 20000 });
  await page.waitForTimeout(1300);
  const small = new Set(), wide = new Set(), blank = [], stuck = new Map();
  const { tall, sticky } = await page.evaluate(() => ({ tall: document.documentElement.scrollHeight, sticky: [...document.querySelectorAll('main *')].filter((e) => getComputedStyle(e).position === 'sticky').map((e, i) => { e.dataset.qaStick = i; return `${e.className || e.tagName}`.replace(/\s*astro-\S+/g, ''); }) }));
  let worst = 0, before = null;
  for (let y = 0; ; y += height * 0.4) {
    const to = Math.min(y, tall - height);
    await page.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), to);
    await page.waitForTimeout(140);
    let now = await page.evaluate(look);
    // Something may be on its way in, or be turning over. What is wrong is still wrong a moment later.
    if (now.small.length || now.blank) { await page.waitForTimeout(700); const later = await page.evaluate(look); now = { ...now, small: later.small, blank: later.blank }; }
    const room = await page.evaluate(() => ({ inner: innerWidth, view: visualViewport.width, scale: visualViewport.scale, all: document.documentElement.scrollWidth, x: scrollX, tops: Object.fromEntries([...document.querySelectorAll('[data-qa-stick]')].map((e) => { const r = e.getBoundingClientRect(); return [e.dataset.qaStick, r.bottom > 80 && r.top < innerHeight ? r.top : null]; })), y: scrollY }));
    now.small.forEach((t) => small.add(t)); now.wide.forEach((t) => wide.add(t));
    if (now.blank) blank.push(Math.round(to));
    worst = Math.max(worst, room.inner, room.all, room.view * room.scale);
    if (before) for (const [i, top] of Object.entries(room.tops)) if (top !== null && before.tops[i] !== null && Math.abs(top - before.tops[i]) < 1 && room.y > before.y) stuck.set(i, (stuck.get(i) ?? 0) + room.y - before.y);
    before = room;
    if (to >= tall - height - 1) break;
  }
  await page.evaluate(() => scrollTo(scrollX + 200, scrollY));
  const moved = await page.evaluate(() => scrollX);
  say('width', worst <= width + 0.5 && moved < 1, `${at} is ${Math.round(worst)} px wide${moved ? `, and moves ${moved} px sideways` : ''}`);
  say('width', !wide.size, `${at} lines out of the window: ${[...wide].slice(0, 12).join(' | ')}${wide.size > 12 ? ` and ${wide.size - 12} more` : ''}`);
  say('small', !small.size, `${at} ${[...small].slice(0, 14).join(' | ')}${small.size > 14 ? ` and ${small.size - 14} more` : ''}`);
  for (const [i, far] of stuck) { const name = await page.evaluate((k) => document.querySelector(`[data-qa-stick="${k}"]`).closest('[data-time]')?.dataset.time ?? '', i); say('pinned', !!name && far <= height * (/walk/.test(name) ? 1.06 : 0.56), `${at} "${name || sticky[i]}" holds for ${(far / height).toFixed(2)} windows`); }
  if (!stuck.size) say('pinned', true, '');
  say('empty', !blank.length, `${at} nothing to see at ${blank.join(', ')} px`);
  const bad = await page.evaluate(taps);
  say('tap', !bad.length, `${at} ${[...new Set(bad)].slice(0, 12).join(' | ')}${bad.length > 12 ? ` and ${bad.length - 12} more` : ''}`);
  say('console', !errors.length, `${at} ${errors.join(' | ')}`);
  await context.close();
}
await Promise.all(Array.from({ length: hands }, async () => { for (let job = jobs.shift(); job; job = jobs.shift()) await visit(job).catch((e) => say('console', false, `${job.path} ${job.size} ${e.message.split('\n')[0]}`)); }));
console.log(failed.sort().join('\n'));
console.log(Object.entries(total).map(([k, [good, bad]]) => `${k} ${good} passed${bad ? `, ${bad} FAILED` : ''}`).join('\n'));
await browser.close();
server.close();
process.exitCode = failed.length ? 1 : 0;
