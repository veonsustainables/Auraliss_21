/**
 * Fast scrolling, with a real mouse wheel or a finger (docs/timing.md):
 *   past     a section that has been flung past shows its last picture, the same one as after slow scrolling
 *   quiet    two tenths of a second after the page stands still, nothing that has been left moves any more
 *   back     after a fling back to the top every section is at its beginning again
 *   lag      how long Ayam and Zyren need after a sudden jump in the middle of a hold until nine tenths of the pose are there: 0.3 s at most.
 *            Her feet are left out: she puts them down one after the other.
 *
 *   node qa/fling.mjs [folder of the built site] [page ...] [--size 1536x730] [--hands 3]
 */
import { createRequire } from 'node:module';
import { pagesOf, serve } from './serve.mjs';
const { chromium } = createRequire(`${process.env.PLAYWRIGHT_FROM ?? process.cwd()}/`)('playwright');

const args = process.argv.slice(2), value = (name) => { const i = args.indexOf(name); return i < 0 ? undefined : args.splice(i, 2)[1]; };
const [W, H] = (value('--size') ?? '1536x730').split('x').map(Number), hands = Number(value('--hands') ?? 3), [folder = 'dist', ...only] = args, small = W < 1024, name = (p) => (p === '/' ? 'home' : p.slice(1));
const site = await serve(folder), twins = new Set(['services/factory-automation', 'services/digital-twin', 'contact', '404']);
const pages = pagesOf(folder).filter((p) => (only.length ? only.includes(name(p)) : !twins.has(name(p)))).filter((p, i, all) => only.length || !p.startsWith('/blog/') || all.findIndex((q) => q.startsWith('/blog/')) === i), queue = [...pages], bad = [], lags = []; let checked = 0;

/** Runs in the page: what every section looks like. Everything a script can set is in the attributes. */
const tools = () => {
  const units = () => window.__scroll().filter((u) => u.unit && u.unit.pin), wide = (el) => el.getBoundingClientRect();
  window.snap = () => units().map(({ name, unit: u }) => { const box = wide(u.el), all = [...u.el.querySelectorAll('[data-seq], [data-seq] *, [data-steps] > *')].filter((n) => !n.closest('.mark')); return { name, above: box.bottom < 0, below: box.top > innerHeight, look: all.map((n) => `${n.tagName}|${n.getAttribute('style') ?? ''}|${n.getAttribute('transform') ?? ''}|${n.getAttribute('d') ?? ''}|${n.getAttribute('opacity') ?? ''}|${n.hasAttribute('data-active')}${n.hasAttribute('data-lit')}${n.hasAttribute('data-on')}`) }; });
  // Small numbers behind the comma are not a difference one can see.
  // Left out as well: the letters of the name, which stretch with the speed of the page, the rings of the sensors, and the place of the closed shutter, which nobody sees.
  const nums = (s) => s.replace(/-?\d+\.?\d*(e-?\d+)?/g, (n) => String(Math.round(Number(n) * 20) / 20));
  // What moves while nobody scrolls (waves, a pulse, sparks) has a clock of its own and says nothing about the scroll. It is found by looking twice.
  window.clocks = {};
  window.idle = async (name) => { const look = () => snap().find((s) => s.name === name)?.look ?? [], a = look(); for (let n = 0; n < 4; n++) { await new Promise((d) => setTimeout(d, 90)); look().forEach((l, k) => { if (l !== a[k]) (clocks[name] ??= new Set()).add(k); }); } };
  const none = (l) => /opacity: 0(;|$)|visibility: hidden/.test(l.split('|')[1]) || l.split('|')[4] === '0.00';
  window.differ = (a, b) => a.flatMap((x, i) => { const y = b[i]; if (!y || x.look.length !== y.look.length) return []; const n = x.look.findIndex((l, k) => l !== y.look[k] && !clocks[x.name]?.has(k) && !(none(l) && none(y.look[k])) && !/font-variation-settings|^circle.transform: scale|--finder/.test(l) && nums(l) !== nums(y.look[k])); return n < 0 ? [] : [`${x.name}: ${x.look[n].slice(0, 90)} / ${y.look[n].slice(0, 90)}`]; });
  window.still = async () => { let y = -1, n = 0; while (n < 6) { n = Math.abs(scrollY - y) < 0.5 ? n + 1 : 0; y = scrollY; await new Promise((d) => requestAnimationFrame(d)); } };
};

const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
await Promise.all(Array.from({ length: Math.min(hands, pages.length) }, async () => {
  const context = await browser.newContext({ viewport: { width: W, height: H }, isMobile: small, hasTouch: small });
  await context.addInitScript(() => localStorage.setItem('auraliss-sound', 'off'));
  const page = await context.newPage(), cdp = await context.newCDPSession(page);
  page.on('pageerror', (e) => bad.push(`console: ${e}`));
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text())) bad.push(`console: ${m.text().slice(0, 160)}`); });
  for (let path; (path = queue.shift()); ) {
    const say = (kind, list) => { checked++; list.slice(0, 4).forEach((t) => bad.push(`${kind} ${path} ${t}`)); };
    await page.goto(`${site.url}${path}?stage`);
    await page.waitForFunction(() => window.__scroll?.().length && !document.documentElement.classList.contains('loading'), null, { timeout: 40000 });
    await page.waitForFunction(() => { const s = window.__stage(); return !s || !s.waiting().length; }, null, { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(400); await page.evaluate(tools); await page.mouse.move(W / 2, H / 2);
    const long = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight), throws = async (way) => { for (let i = 0; i < Math.ceil(long / (small ? H * 2.4 : 900)) + 2; i++) { if (small) await cdp.send('Input.synthesizeScrollGesture', { x: W / 2, y: H / 2, yDistance: -way * H * 2.4, speed: 9000, preventFling: true }); else { await page.mouse.wheel(0, way * 900); await page.waitForTimeout(30); } } await page.evaluate(() => still()); };
    // How it looks when it is read slowly: every section before it, and after it.
    await page.evaluate(async () => { window.start = snap(); for (const u of window.__scroll().filter((x) => x.unit?.pin)) for (const k of [0.02, 0.3, 0.55, 0.8, 0.98]) { scrollTo({ top: u.unit.el.getBoundingClientRect().top + scrollY + u.unit.enter + (u.unit.to - u.unit.enter) * k, behavior: 'instant' }); await new Promise((d) => setTimeout(d, 120)); await idle(u.name); }
      // On a phone some pictures move before their section holds. Their clocks are found there.
      for (const q of window.__scroll().filter((x) => x.unit && !x.unit.pin)) { const hold = window.__scroll().find((x) => x.unit?.pin?.contains(q.unit.part)); if (!hold) continue; scrollTo({ top: q.unit.el.getBoundingClientRect().top + scrollY + q.unit.to, behavior: 'instant' }); await new Promise((d) => setTimeout(d, 80)); await idle(hold.name); }
      scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }); await new Promise((d) => setTimeout(d, 500)); window.slow = snap(); scrollTo({ top: 0, behavior: 'instant' }); await new Promise((d) => setTimeout(d, 500)); });
    await throws(1);
    say('past', await page.evaluate(async () => { await new Promise((d) => setTimeout(d, 200)); window.flung = snap(); const gone = (list) => list.filter((_, i) => flung[i].above); return differ(gone(flung), gone(slow)); }));
    say('quiet', await page.evaluate(async () => { await new Promise((d) => setTimeout(d, 900)); const now = snap(), gone = (list) => list.filter((_, i) => flung[i].above); return differ(gone(flung), gone(now)); }));
    await throws(-1);
    say('back', await page.evaluate(async () => { await new Promise((d) => setTimeout(d, 200)); const now = snap(), off = (list) => list.filter((_, i) => now[i].below); return differ(off(now), off(start)); }));
    // From 35 to 65 % of an action, at once.
    lags.push(...(await page.evaluate(async () => {
      const out = [], stage = window.__stage(); if (!stage) return out;
      for (const who of ['ayam', 'zyren']) for (const m of stage.actors.get(who)?.marks ?? []) for (const b of m.blocks) {
        const a = stage.actors.get(who), u = b.unit, home = u.el.getBoundingClientRect().top + scrollY, at = (k) => { const q = b.span[0] + (b.span[1] - b.span[0]) * k; return home + (q <= u.share ? u.enter : u.enter + ((q - u.share) / (1 - u.share)) * (u.to - u.enter)); }, own = who === 'ayam' ? 9 : 11, feet = who === 'zyren' ? [37, 45] : [0, 0];
        for (const [from, to] of [[0.35, 0.65], [0.8, 0.45]]) {
          scrollTo({ top: at(from), behavior: 'instant' }); await new Promise((d) => setTimeout(d, 900));
          if (!a.visible || a.shown.moment !== b.moment) continue;
          const read = () => [a.spot.x / a.scale, a.body3.position.z / a.scale, ...a.now].filter((_, i) => i !== own + 2 && !(i - 2 >= feet[0] && i - 2 < feet[1])), first = read(), list = [], t = performance.now(); scrollTo({ top: at(to), behavior: 'instant' });
          while (performance.now() - t < 900) { await new Promise((d) => requestAnimationFrame(d)); list.push([performance.now() - t, read()]); }
          const end = list.at(-1)[1], ways = end.map((e, i) => [Math.abs(first[i] - e), i]).filter(([way]) => way > 0.08); if (!ways.length) continue;
          // Every part of the pose that has somewhere to go: when is it nine tenths there, or closer than one can see?
          out.push({ who, does: b.moment.does, frames: list.length, ms: Math.round(Math.max(...ways.map(([way, i]) => (list.findLast(([, v]) => Math.abs(v[i] - end[i]) > Math.max(way * 0.1, 0.02)) ?? [0])[0]))), way: +Math.max(...ways.map(([w]) => w)).toFixed(2) });
        }
      }
      return out;
    })).map((l) => ({ path, ...l })));
  }
  await context.close();
}));
await browser.close(); site.close();
lags.sort((a, b) => b.ms - a.ms);
lags.filter((l) => l.ms > 300).forEach((l) => bad.push(`lag ${l.path} ${l.who} "${l.does}": ${l.ms} ms for ${l.way} (${l.frames} pictures in 900 ms)`));
console.log(`${W}x${H}: ${pages.length} pages, ${checked} checks of what has been flung past, ${lags.length} jumps of a pose, slowest ${lags[0]?.ms ?? 0} ms, middle ${lags[Math.floor(lags.length / 2)]?.ms ?? 0} ms, ${bad.length} faults`);
bad.slice(0, 60).forEach((b) => console.log('  FAIL', b));
process.exitCode = bad.length ? 1 : 0;
