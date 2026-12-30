/**
 * The timing rule of the site (src/lib/timing.ts, docs/timing.md), looked at in the finished pages:
 *   first    0 % when the first strip of a section comes into the window
 *   entered  20 % at most when its top has reached the header and it begins to hold
 *   middle   half of the hold later it stands where it stood, with words on the screen and whoever acts completely in view
 *   release  100 %, and 60 px later it has moved on
 * and besides: no hold is longer than it may be, no two sections move at once, the way back gives the same numbers, and everything holds after a reload halfway down, after a resize and after a page change.
 *
 *   node qa/timing.mjs [folder of the built site] [page ...] [--size 1920x950] [--hands 3] [--table file.md] [--extra]   (--extra: also reload, resize and page change)
 */
import { appendFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pagesOf, serve } from './serve.mjs';
const { chromium } = createRequire(`${process.env.PLAYWRIGHT_FROM ?? process.cwd()}/`)('playwright');

const args = process.argv.slice(2), value = (name) => { const i = args.indexOf(name); return i < 0 ? undefined : args.splice(i, 2)[1]; }, flag = (name) => { const i = args.indexOf(name); return i < 0 ? false : !!args.splice(i, 1); };
const [W, H] = (value('--size') ?? '1920x950').split('x').map(Number), hands = Number(value('--hands') ?? 3), table = value('--table'), extra = flag('--extra'), [folder = 'dist', ...only] = args;
const small = W < 1024, name = (p) => (p === '/' ? 'home' : p.slice(1)), site = await serve(folder), twins = new Set(['services/factory-automation', 'services/digital-twin', 'contact', '404']);
const pages = pagesOf(folder).filter((p) => (only.length ? only.includes(name(p)) : !twins.has(name(p)))).filter((p, i, all) => only.length || !p.startsWith('/blog/') || all.findIndex((q) => q.startsWith('/blog/')) === i), queue = [...pages], rows = [], bad = [], titles = [];

/** Runs in the page. Goes to the marks of every unit and reads what is there. */
const look = async (which) => {
  const H = innerHeight, small = matchMedia('(max-width: 63.99rem)').matches, head = document.querySelector('[data-header]').offsetHeight, frames = (n) => new Promise((done) => { const f = () => (n-- > 0 ? requestAnimationFrame(f) : done()); f(); });
  const go = async (y) => { scrollTo({ top: Math.round(y), behavior: 'instant' }); await frames(4); };
  // From the top of the page, where nothing holds: inside a section that holds everything stands lower than its place.
  await go(0);
  const all = () => window.__scroll(), units = all().filter((u) => u.unit).map(({ name, unit: u }) => { const home = u.el.getBoundingClientRect().top + scrollY; return { name, u, home, from: home + u.from, enter: home + u.enter, to: home + u.to, edge: (u.pin ?? u.part).getBoundingClientRect().top + scrollY }; }).sort((a, b) => a.enter - b.enter);
  const p = (q) => Math.round(all().find((a) => a.unit === q.u).progress * 1000) / 10, max = document.documentElement.scrollHeight - H, out = [], faults = [], hidden = [];
  const section = (u) => (u.el.matches('section') ? u.el : u.el.querySelector('section') ?? u.el.closest('section') ?? u.el);
  /** Lines that can be read now, in the text or in a drawing. */
  const words = (box) => { let n = 0; const pen = document.createRange(), walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT); while (walk.nextNode()) { const e = walk.currentNode.parentElement; if (!walk.currentNode.data.trim() || e.closest('script, style, .mark, noscript') || getComputedStyle(e).visibility === 'hidden') continue; pen.selectNodeContents(walk.currentNode); for (const r of pen.getClientRects()) if (r.height && r.top > head - r.height * 0.3 && r.bottom < H + r.height * 0.3 && r.right > 0 && r.left < innerWidth) { n++; break; } } return n; };
  for (const [i, q] of units.entries()) {
    if (which && !which.includes(i)) continue;
    const { u } = q, opening = u.share === 0 && q.enter <= 2, hold = !!u.pin, shot = hold && !u.el.matches('.hold') && !!u.el.querySelector('.shot__text, .say'), people = [...(u.pin ?? u.part).querySelectorAll('.mark.figure')].filter((e) => e.getClientRects().length && !(small && e.dataset.alone !== undefined)), say = (text) => faults.push(`${q.name}: ${text}`), box = u.pin ?? u.part;
    let first = null;
    if (!opening) { const edge = hold ? q.home : q.edge; await go(Math.max(0, edge - H + 2)); first = p(q); if (first > 0) say(`${first} % when it first appears`); }
    await go(q.enter); const entered = p(q), stood = box.getBoundingClientRect().top;
    if (entered > 20) say(`${entered} % when it has come in`);
    await go((q.enter + q.to) / 2); const middle = p(q), stands = box.getBoundingClientRect().top, seen = words(hold ? u.el : box), cut = people.filter((e) => { const r = e.getBoundingClientRect(); return r.top < head * 0.4 || r.bottom > H + 2; }).length;
    if (hold && Math.abs(stands - stood) > 1.5 && !(q.enter < -u.stick + q.home - 2)) say(`moved by ${(stands - stood).toFixed(0)} px while it holds`);
    // A phone held sideways is so low that a drawing alone can fill it. Whoever acts never stands there without words.
    if (hold && !seen && (people.length || H >= 480)) say('no words on the screen while it holds');
    // The title of a section that holds can be read all the time.
    const title = hold && (small || !shot) ? [...u.pin.querySelectorAll('h1, h2, [data-words]')].find((e) => e.getClientRects().length && !e.closest('[data-steps]')) : null, r = title?.getBoundingClientRect();
    if (r && (r.top < head - 14 || r.bottom > H + 4)) hidden.push(`${q.name}: the title is ${r.bottom < head ? 'gone' : 'cut'} while it holds (${Math.round(r.top)} to ${Math.round(r.bottom)})`);
    if (cut) say(`${cut} of ${people.length} characters not completely in view while it holds`);
    if (middle < 40 || middle > 70) say(`${middle} % in the middle`);
    await go(Math.ceil(q.to)); const release = p(q), left = box.getBoundingClientRect().top;
    if (release < 99.4) say(`only ${release} % when it lets go`);
    if (hold && q.to + 60 < max) { await go(Math.ceil(q.to) + 60); if (box.getBoundingClientRect().top > left - 50) say('does not let go'); }
    await go((q.enter + q.to) / 2); if (Math.abs(p(q) - middle) > 1) say(`${p(q)} % instead of ${middle} % on the way back`);
    // How long it stands still. A picture that is higher than the window may begin a little before that.
    const long = hold ? (u.el.offsetHeight - u.pin.offsetHeight) / H : (q.to - q.enter) / H;
    if (hold && long > (small ? 0.52 : 0.72) && !shot && !u.el.matches('.room, .handoff')) say(`holds for ${Math.round(long * 100)} % of the window`);
    if (hold && shot && !opening && long > 1.005) say(`stays for ${Math.round(long * 100)} % of the window`);
    // Nothing in a later section begins before this one is over.
    const mine = section(u), later = units.filter((n) => section(n.u) !== mine && n.home > q.home + 2 && n.from < q.to - 1.5);
    later.forEach((n) => say(`"${n.name}" begins ${(q.to - n.from).toFixed(0)} px before it is over${n.enter < q.to - 1.5 ? `, and has come in ${(q.to - n.enter).toFixed(0)} px before` : ''}`));
    out.push({ name: q.name, first, from: q.from, entered, middle, release, long: Math.round(long * 100), stick: Math.round(stood), kind: hold ? (shot ? 'words scroll' : 'holds') : 'passes', words: seen, people: people.length });
  }
  return { out, faults, hidden };
};

const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
await Promise.all(Array.from({ length: Math.min(hands, pages.length) }, async () => {
  const context = await browser.newContext({ viewport: { width: W, height: H }, isMobile: small, hasTouch: small });
  await context.addInitScript(() => localStorage.setItem('auraliss-sound', 'off'));
  const page = await context.newPage(), errors = [];
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text())) errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  const ready = async () => { await page.waitForFunction(() => window.__scroll?.().length && !document.documentElement.classList.contains('loading') && document.querySelector('main[data-page]'), null, { timeout: 40000 }); await page.waitForFunction(() => { const s = window.__stage(); return !s || !s.waiting().length; }, null, { timeout: 30000 }).catch(() => {}); await page.waitForTimeout(500); };
  for (let path; (path = queue.shift()); ) {
    const note = (when, { faults }) => faults.forEach((f) => bad.push(`${path} ${when}${f}`));
    await page.goto(`${site.url}${path}?stage`); await ready();
    const { out, faults, hidden } = await page.evaluate(look, null);
    note('', { faults }); titles.push(...hidden.map((h) => `${path} ${h}`)); rows.push(...out.map((o) => ({ path, ...o })));
    if (extra && out.length) {
      const k = Math.min(out.length - 1, Math.floor(out.length / 2)), which = [...new Set([k, out.length - 1])];
      // Loaded again halfway down, in the middle of a hold.
      await page.evaluate((k) => { const u = window.__scroll().filter((x) => x.unit).map((x) => x.unit).sort((a, b) => a.el.getBoundingClientRect().top + a.enter - b.el.getBoundingClientRect().top - b.enter)[k]; scrollTo({ top: u.el.getBoundingClientRect().top + scrollY + (u.enter + u.to) / 2, behavior: 'instant' }); }, k);
      await page.waitForTimeout(250);
      const read = () => page.evaluate(() => ({ y: Math.round(scrollY), p: window.__scroll().filter((x) => x.unit).map((x) => `${x.name} ${Math.round(x.progress * 100)}`).sort().join(' | ') })), before = await read();
      await page.reload(); await ready();
      const after = await read();
      if (Math.abs(before.y - after.y) > 2 || before.p !== after.p) bad.push(`${path} after a reload halfway down: at ${after.y} instead of ${before.y}: ${after.p} / ${before.p}`);
      note('after a reload: ', await page.evaluate(look, which));
      // Another size, and back.
      await page.setViewportSize(small ? { width: H, height: W } : { width: Math.round(W * 0.8), height: Math.round(H * 0.86) }); await page.waitForTimeout(700);
      note('after a resize: ', await page.evaluate(look, which));
      await page.setViewportSize({ width: W, height: H }); await page.waitForTimeout(700);
      note('after a resize back: ', await page.evaluate(look, which));
      // Through the site to another page and back here.
      await page.evaluate((to) => { const a = document.createElement('a'); a.href = to; document.querySelector('main').append(a); a.click(); }, path === '/' ? `${site.base}/research` : `${site.base}/`);
      await page.waitForTimeout(1500); await page.goBack(); await page.waitForTimeout(1500); await ready();
      note('after a page change: ', await page.evaluate(look, which));
    }
    if (errors.length) bad.push(...errors.splice(0).map((e) => `${path} console: ${e.slice(0, 160)}`));
  }
  await context.close();
}));
await browser.close(); site.close();

rows.sort((a, b) => pages.indexOf(a.path) - pages.indexOf(b.path) || a.from - b.from);
const show = (v) => (v === null ? 'at once' : `${v} %`);
if (table) appendFileSync(table, `\n### ${W} x ${H}\n\n| Page | Section | First seen | Entered | Middle | Let go | Room, share of the window |\n| --- | --- | --- | --- | --- | --- | --- |\n${rows.map((r) => `| ${name(r.path)} | ${r.name.replace(/^[^:]*: /, '')} | ${show(r.first)} | ${show(r.entered)} | ${show(r.middle)} | ${show(r.release)} | ${r.long} %${r.kind === 'holds' ? '' : `, ${r.kind}`} |`).join('\n')}\n`);
else rows.forEach((r) => console.log(`${name(r.path).padEnd(28)} ${r.name.padEnd(48)} ${show(r.first).padStart(8)} ${show(r.entered).padStart(7)} ${show(r.middle).padStart(7)} ${show(r.release).padStart(6)}  ${String(r.long).padStart(3)} % ${r.kind}, at ${r.stick}`));
console.log(`\n${W}x${H}: ${rows.length} sections on ${pages.length} pages, ${bad.length} faults`);
bad.forEach((b) => console.log('  FAIL', b));
titles.forEach((t) => console.log('  title', t));
process.exitCode = bad.length ? 1 : 0;
