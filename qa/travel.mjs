/**
 * Tests how Ayam and Zyren travel with the text, in every single frame that is drawn.
 *
 *   npm run build && node qa/travel.mjs              every part on every page with characters, at 1440 x 900 and 390 x 844
 *   node qa/travel.mjs dist fling zyren 1920x950     only these parts, pages and sizes
 *
 *   steps    down the whole page in single wheel steps: nobody jumps, nobody flashes on and off, nobody moves or turns faster than a natural pace
 *   fling    hard flings down and up: the same, no empty picture, and none of the actions in between is played. At rest: the action of the block that is on the screen
 *   edge     the page is pushed to and fro over every border between two blocks: the action changes once and does not flip
 *   settle   half a second after the scroll stops, place and pose stand still
 *   free     nobody lies over words or under the header
 *   words    nobody is on the screen without words
 *
 * Needs Playwright: npm i --no-save playwright. Or set PLAYWRIGHT_FROM to a folder that has it.
 */
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { serve, wake } from './serve.mjs';

const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM ? join(resolve(process.env.PLAYWRIGHT_FROM), 'x.js') : import.meta.url)('playwright');
const PAGES = { home: '/', products: '/products', ayam: '/products/ayam', zyren: '/products/zyren', agents: '/agents', automation: '/services/automation' }, args = process.argv.slice(2), root = args.find((a) => /dist/.test(a)) ?? 'dist', verbose = args.includes('--all');
const server = await serve(root), browser = await chromium.launch({ args: ['--enable-gpu', '--ignore-gpu-blocklist', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])] });
const total = {}, failed = [], best = {};
const say = (kind, ok, text) => { (total[kind] ??= [0, 0])[ok ? 0 : 1]++; if (!ok) failed.push(`${kind}: ${text}`); };
const most = (name, value, where) => { if (!best[name] || value > best[name][0]) best[name] = [value, where]; };

/** Runs in the page. */
function tools() {
  const stage = window.__stage(), H = () => innerHeight, cast = () => ['ayam', 'zyren'].map((n) => [n, stage.actors.get(n)]).filter(([, a]) => a);
  window.go = (y) => scrollTo({ top: y, behavior: 'instant' });
  /** How far a unit has come, by the same rule as src/lib/timing.ts. */
  const share = (u) => { const y = -u.el.getBoundingClientRect().top; return y <= u.from ? 0 : y < u.enter ? (u.share * (y - u.from)) / (u.enter - u.from) : y < u.to ? u.share + ((1 - u.share) * (y - u.enter)) / (u.to - u.enter) : 1; };
  /** Every block of text with an action, and the scroll position in the middle of it. */
  window.stops = () => cast().flatMap(([who, a]) => a.marks.flatMap((m) => m.blocks.map((b) => {
    // In the middle of its time: that is while its section holds, or while its text passes the picture.
    const u = b.unit, home = u.el.getBoundingClientRect().top + scrollY, k = (b.span[0] + b.span[1]) / 2, most = document.documentElement.scrollHeight - H();
    return { who, does: b.moment.does, y: Math.round(Math.min(most, Math.max(0, home + (k <= u.share ? u.enter : u.enter + ((k - u.share) / (1 - u.share)) * (u.to - u.enter))))) };
  }))).sort((p, q) => p.y - q.y);
  /** The block that should be on now, from the layout alone. Who is still in the window belongs to the words there: nobody can be in two places. */
  window.wanted = (who) => { const a = stage.actors.get(who), all = a.marks.flatMap((m) => m.blocks.map((b) => ({ b, m }))), small = matchMedia('(max-width: 36rem), (max-width: 54rem) and (max-aspect-ratio: 1/1)').matches, i = a.marks.indexOf(a.mark), f = a.mark?.el.getBoundingClientRect(), near = f && f.bottom > 0 && f.top < H() ? [a.marks[i - 1], a.mark, a.marks[i + 1]].filter((k, n) => k && (n === 1 || (!small && (n ? k : a.mark).after))) : a.marks; let best = [];
    for (const { b, m } of all) { if (!near.includes(m)) continue; const f = m.el.getBoundingClientRect(); if (f.bottom < 0 || f.top > H()) continue; const line = H() * 0.5, [from, to] = b.span, many = to - from < 1, r = (many ? b.unit.pin ?? b.el : b.el).getBoundingClientRect(), p = share(b.unit); best.push([Math.max(0, r.top - line, line - r.bottom) + (many ? Math.max(0, from - p, p - to) * H() * 2 : 0), b.moment.does]); }
    return best.sort((p, q) => p[0] - q[0]); };
  /** Writes down every frame that is drawn. */
  window.record = () => {
    const log = (window.log = []); let run = true; window.stopRecord = () => { run = false; return log; };
    const wire = new MessageChannel(); let t0 = performance.now();
    wire.port1.onmessage = () => {
      const t = performance.now(), frame = { t: t - t0, y: scrollY, who: {} };
      for (const [n, a] of cast()) {
        const m = a.mark, view = a.visible && a.floor < H() / 2 + 2 && a.floor + a.height * a.scale > -H() / 2;
        frame.who[n] = { on: a.visible, view, x: a.spot.x, foot: H() / 2 - a.floor, scale: a.scale, does: a.shown.moment?.does ?? '', far: a.shown.far, mark: m ? a.marks.indexOf(m) : -1, dom: m ? m.el.getBoundingClientRect().bottom : 0, turn: a.body3.rotation.y, tilt: a.body3.rotation.z, up: a.body3.position.y, z: a.body3.position.z, jump: a.live.jump, dt: a.live.dt, clock: a.live.time, next: m ? [m, a.marks[a.marks.indexOf(m) + 1]].some((k) => k?.after) : false };
      }
      log.push(frame);
      if (run) next();
    };
    const next = () => requestAnimationFrame(() => wire.port2.postMessage(0)); next();
  };
  window.calm = async (ms = 0) => { let y = -1, n = 0; while (n < 5) { n = scrollY === y ? n + 1 : 0; y = scrollY; await new Promise((d) => requestAnimationFrame(d)); } if (ms) await new Promise((d) => setTimeout(d, ms)); };
  /** The drawn picture of the characters against every line of text and against the header. */
  window.covers = () => {
    const here = cast().map(([, a]) => a).filter((a) => a.visible && a.floor + a.height * a.scale > -H() / 2 && a.floor < H() / 2);
    if (!here.length) return { found: [], words: 1, there: false };
    stage.hold(true);
    return new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => {
      const { renderer, layer } = stage, k = layer.width / innerWidth, all = new Uint16Array(layer.width * layer.height * 4), found = []; let count = 0;
      renderer.readRenderTargetPixels(layer, 0, 0, layer.width, layer.height, all);
      stage.hold(false);
      const half = (v) => { const e = (v >> 10) & 31, f = v & 1023; return e ? 2 ** (e - 15) * (1 + f / 1024) : 2 ** -14 * (f / 1024); };
      const solid = (r) => { let n = 0; for (let y = Math.max(0, r.top); y < Math.min(innerHeight, r.bottom); y += 3) for (let x = Math.max(0, r.left); x < Math.min(innerWidth, r.right); x += 3) if (half(all[((layer.height - 1 - Math.floor(y * k)) * layer.width + Math.floor(x * k)) * 4 + 3]) > 0.5) n++; return n * 9; };
      const words = document.createTreeWalker(document.querySelector('main').parentElement, NodeFilter.SHOW_TEXT), range = document.createRange(), head = document.querySelector('[data-header]').getBoundingClientRect().bottom;
      while (words.nextNode()) {
        const t = words.currentNode, el = t.parentElement;
        if (!t.data.trim() || el.closest('script, style, [data-header], svg, .mark, noscript')) continue;
        range.selectNodeContents(t);
        for (const r of range.getClientRects()) {
          if (r.bottom < head + 6 || r.top > innerHeight - 6 || r.width < 4) continue;
          let see = 1; for (let e = el; e && e !== document.body; e = e.parentElement) { const c = getComputedStyle(e); see *= Number(c.opacity); if (c.visibility === 'hidden') see = 0; }
          if (see < 0.12) continue;
          if (see > 0.4) count++;
          const n = solid(r); if (n > 60) { found.push(`"${t.data.trim().slice(0, 30)}" (${n} px, opacity ${see.toFixed(2)})`); break; }
        }
      }
      // How much of them is in the window at all.
      const part = Math.max(...here.map((a) => { const foot = H() / 2 - a.floor, tall = a.height * a.scale; return (Math.min(H(), foot) - Math.max(head, foot - tall)) / tall; }));
      done({ found, words: count, there: part > 0.35 });
    })));
  };
}

async function open(name, W, H) {
  const small = W < 600, context = await browser.newContext({ viewport: { width: W, height: H }, isMobile: small, hasTouch: small }), page = await context.newPage(), label = `${name} ${W}x${H}`;
  await page.addInitScript(() => localStorage.setItem('auraliss-sound', 'off'));
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && say('console', false, `${label}: ${m.text().slice(0, 160)}`));
  page.on('pageerror', (e) => say('console', false, `${label}: ${e.message.slice(0, 160)}`));
  await page.goto(`${server.url}${PAGES[name]}?stage`);
  await wake(page);
  await page.waitForFunction(() => window.__stage?.()?.actors && !document.documentElement.classList.contains('loading') && [...document.querySelectorAll('[data-actor="ayam"], [data-actor="zyren"]')].filter((m) => m.getClientRects().length).every((m) => window.__stage().actors.has(m.dataset.actor)), null, { timeout: 40000 });
  await page.waitForTimeout(700);
  await page.evaluate(tools);
  await page.mouse.move(W / 2, H * 0.4);
  return { page, label, close: () => context.close() };
}

/** What a natural pace is. Metres a second across the page and toward you, radians a second for a turn. One frame may come late, so a little is allowed on top. */
const PACE = { x: 9.4, z: 4.4, turn: 13 };
/** Goes through the frames of one recording. */
function judge(kind, label, log, small) {
  const names = Object.keys(log[0]?.who ?? {});
  for (const who of names) {
    let hops = 0, hop = '', quick = 0, spin = 0, lost = 0, lostAt = '', off = -1e9, gone = -1, flash = 0, shift = 0;
    for (let i = 1; i < log.length; i++) {
      const p = log[i - 1], q = log[i], a = p.who[who], b = q.who[who], dt = Math.min(0.12, Math.max(0.006, b.dt, b.clock - a.clock, (q.t - p.t) / 1000));
      if (a.on && !b.on) { off = q.t; gone = a.mark; }
      if (!a.on && b.on && b.view && b.mark === gone && q.t - off < 250) flash++;
      // Another place that is not joined to the last one: they have left the window and come in again.
      if (!a.on || !b.on || !a.view || !b.view || b.jump || (a.mark !== b.mark && !(a.next && b.next))) continue;
      const m = Math.abs(b.x - a.x) / b.scale, still = a.mark === b.mark;
      // The walk goes along a picture that is moved sideways on a phone, so there only the walk itself has a pace.
      if (!small) { quick = Math.max(quick, m / dt); if (m > PACE.x * dt + 0.06) { hops++; hop ||= `${m.toFixed(2)} m in ${Math.round(dt * 1000)} ms at y ${Math.round(q.y)} (${b.does})`; } }
      spin = Math.max(spin, Math.abs(b.turn - a.turn) / dt);
      // They scroll with the page: the feet are where the layout keeps a place for them, or on the floor on the way to the next one.
      const slip = still ? Math.abs(b.foot - a.foot - (b.dom - a.dom)) : 0, scrolled = Math.abs(q.y - p.y);
      // Two floors can be at different heights. Then they go down or up a little on the way, 12 % of the scroll at most. A jump is more than that.
      if (slip > scrolled * 1.12 + 3) { lost++; lostAt ||= `${Math.round(slip)} px at y ${Math.round(q.y)}`; }
      if (!still) shift = Math.max(shift, Math.abs(b.foot - a.foot) - scrolled);
    }
    say(kind, !hops, `${label} ${who}: jumps across in ${hops} frames, first ${hop}`);
    say(kind, !flash, `${label} ${who}: goes off and on again within a quarter of a second, ${flash} times`);
    say(kind, !lost && shift < 40, `${label} ${who}: not with the page in ${lost} frames (${lostAt}), ${Math.round(shift)} px at a change of place`);
    say(kind, spin < PACE.turn, `${label} ${who}: turns by ${spin.toFixed(1)} radians a second`);
    most(`${kind}: fastest way across, m/s`, quick, `${label} ${who}`); most(`${kind}: fastest turn, rad/s`, spin, `${label} ${who}`);
  }
}

const PARTS = {
  async steps(name, W, H) {
    const { page, label, close } = await open(name, W, H), long = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    if (W < 600) { const cdp = await page.context().newCDPSession(page); await page.evaluate(() => record()); for (let y = 0; y < long; y += H * 0.55) { await cdp.send('Input.synthesizeScrollGesture', { x: W / 2, y: H * 0.7, yDistance: -H * 0.55, speed: 1400, preventFling: true }); } }
    else { await page.evaluate(() => record()); for (let y = 0; y < long; y += 100) { await page.mouse.wheel(0, 100); await page.waitForTimeout(100); } }
    judge('steps', label, await page.evaluate(() => stopRecord()), W < 600);
    await close();
  },

  async fling(name, W, H) {
    const { page, label, close } = await open(name, W, H), small = W < 600, cdp = await page.context().newCDPSession(page), long = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    const fling = async (way, n) => { if (small) await cdp.send('Input.synthesizeScrollGesture', { x: W / 2, y: H / 2, yDistance: -way * H * 0.4 * n, speed: 7000, preventFling: true }); else for (let i = 0; i < n; i++) { await page.mouse.wheel(0, way * 640); await page.waitForTimeout(24); } };
    let y = 0;
    for (const [way, n] of [[1, 4], [1, 7], [-1, 3], [1, 9], [-1, 6], [1, 12], [-1, 14]]) {
      await page.evaluate(() => record());
      await fling(way, n);
      await page.evaluate(() => calm());
      const rest = await page.evaluate(() => performance.now());
      await page.waitForTimeout(620);
      const log = await page.evaluate(() => stopRecord());
      judge('fling', label, log, small);
      // The actions seen while they were in the window: the one from before, those of places passed at speed, and the last. What is played is what has gone on for a while.
      const at = await page.evaluate(() => ({ y: Math.round(scrollY), who: ['ayam', 'zyren'].map((n) => [n, __stage().actors.get(n)]).filter(([, a]) => a?.visible).map(([n, a]) => ({ n, does: a.shown.moment.does, want: wanted(n) })) }));
      for (const { n: who, does, want } of at.who) { const near = want.filter((w) => w[0] - want[0][0] < H * 0.07).map((w) => w[1]); say('fling', near.includes(does), `${label} ${who} at ${at.y}: "${does}", but "${want[0]?.[1]}" is on the screen`); }
      for (const who of Object.keys(log[0].who)) {
        // How long an action was wanted that is neither the first nor the last one, while the page was slow enough for it to be followed. When the page only coasts on at a reading pace, the block is on the screen and its action is right.
        const own = log.filter((f) => f.who[who].on && f.who[who].view); if (own.length < 3) continue;
        const first = own[0].who[who].does, last = own.at(-1).who[who].does, time = {};
        for (let i = 1; i < own.length; i++) { const d = own[i].who[who], ms = own[i].t - own[i - 1].t; const pace = Math.abs(own[Math.min(own.length - 1, i + 3)].y - own[Math.max(0, i - 3)].y) / Math.max(6, own[Math.min(own.length - 1, i + 3)].t - own[Math.max(0, i - 3)].t) * 1000; if (d.does !== first && d.does !== last && pace < H * 1.5 && pace > H * 0.4) time[d.does] = (time[d.does] ?? 0) + Math.min(ms, 100); }
        const [which, longest] = Object.entries(time).sort((p, q) => q[1] - p[1])[0] ?? ['', 0];
        most('fling: longest time for an action in between, ms', longest, `${label} ${who} "${which}"`);
        say('fling', longest < 350, `${label} ${who}: "${which}" for ${Math.round(longest)} ms on the way`);
      }
      y = at.y;
    }
    void y; void long;
    await close();
  },

  async edge(name, W, H) {
    const { page, label, close } = await open(name, W, H);
    for (const who of ['ayam', 'zyren']) {
      const stops = (await page.evaluate(() => stops())).filter((s) => s.who === who);
      for (let i = 1; i < stops.length; i++) {
        const a = stops[i - 1], b = stops[i]; if (b.y - a.y > H * 0.9 || b.y === a.y) continue;
        // Find where the action changes, then go to and fro over it by three hundredths of the window.
        const flips = await page.evaluate(async ({ who, a, b }) => {
          const does = () => __stage().actors.get(who).shown.moment?.does, two = () => new Promise((d) => requestAnimationFrame(() => requestAnimationFrame(d))); go(a); await two(); await two();
          const from = does(); let y = a; while (y < b && does() === from) { y += 6; go(y); await two(); }
          if (does() === from) return 0;
          // Only what can be seen counts: at the end of one place he or she is behind the header, and at the beginning of the next one still under the window.
          const shows = () => { const q = __stage().actors.get(who), feet = innerHeight / 2 - q.floor; return q.visible && Math.min(feet, innerHeight) - Math.max(feet - q.height * q.scale, 80) > innerHeight * 0.05; };
          let n = 0, last = does(); for (let k = 0; k < 8; k++) { go(y + (k % 2 ? 1 : -1) * innerHeight * 0.025); await two(); if (does() !== last && shows()) { n++; last = does(); } } return n;
        }, { who, a: a.y, b: b.y });
        say('edge', flips <= 1, `${label} ${who}: between "${a.does}" and "${b.does}" it flips ${flips} times`);
      }
    }
    await close();
  },

  async settle(name, W, H) {
    const { page, label, close } = await open(name, W, H), stops = await page.evaluate(() => stops());
    for (const s of stops) {
      if (W < 600) { await page.evaluate((y) => go(y - 140), s.y); await page.waitForTimeout(350);
        // On a phone the points of Zyren's walk come to her. How far they come is the way she has to go.
        await page.evaluate(() => { const w = document.querySelector('.world'); window.floor = w && w.getClientRects().length ? () => w.firstElementChild.getBoundingClientRect().left : () => 0; window.floorAt = floor(); });
        // A finger that moves the page by 140 pixels in a quarter of a second and then stops.
        await page.evaluate(async (y) => { const t = performance.now(); for (let k = 0; k < 1; ) { await new Promise((d) => requestAnimationFrame(d)); k = Math.min(1, (performance.now() - t) / 250); go(y - 140 * (1 - k) ** 2); } }, s.y); }
      else { await page.evaluate((y) => go(Math.max(0, y - 420)), s.y); await page.waitForTimeout(350); for (let i = 0; i < 4; i++) { await page.mouse.wheel(0, 105); await page.waitForTimeout(40); } }
      const ms = await page.evaluate(async ({ who }) => {
        const a = __stage().actors.get(who), own = who === 'ayam' ? 9 : 11, read = () => [a.spot.x / a.scale, a.body3.position.z / a.scale, ...a.now].filter((_, i) => i !== own + 2); await calm(); const t = performance.now(), list = [];
        while (performance.now() - t < 1300) { list.push([performance.now() - t, read()]); await new Promise((d) => requestAnimationFrame(d)); }
        const end = list.at(-1)[1], start = list[0][1], wide = Math.max(...end.map((v, i) => Math.abs(v - start[i]))); let last = 0;
        // Ayam's ripple has a clock of its own, which is not a movement (channel 9). Neither is how much Zyren stands (channel 11): her feet show it, and they count.
        // Settled: nothing is more than two hundredths (of a metre, or of a radian) from where it ends.
        for (const [when, v] of list) if (v.some((x, i) => Math.abs(x - end[i]) > 0.02)) last = when; return { last, wide, way: Math.max(Math.abs(end[0] - start[0]), Math.abs(end[1] - start[1]), window.floor ? Math.abs(floor() - floorAt) / a.scale : 0) };
      }, s), walks = ms.way > 0.1;
      most(`settle: longest time until everything stands still${walks ? ' when there was still a way to go' : ''}, ms`, ms.last, `${label} ${s.who} "${s.does}"`);
      // Half a second. Who still has a way to go when the scroll stops needs the time for the way as well, at a walking pace.
      say(walks ? 'settle, with a way to go' : 'settle', ms.last <= 520 + (walks ? (ms.way / 2.7) * 1000 : 0), `${label} ${s.who} "${s.does}": still moves ${Math.round(ms.last)} ms after the scroll has stopped${walks ? `, with ${ms.way.toFixed(2)} m to go` : ''}`);
    }
    await close();
  },

  async free(name, W, H) {
    const { page, label, close } = await open(name, W, H), long = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight); let alone = 0, where = 0;
    for (let y = 0; y <= long; y += H * 0.16) {
      await page.evaluate((v) => go(v), y); await page.waitForTimeout(330);
      const { found, words, there } = await page.evaluate(() => covers());
      say('free', !found.length, `${label} at ${Math.round(y)}: over ${found.join(', ')}`);
      if (there && !words) { alone++; where ||= Math.round(y); }
    }
    say('words', !alone, `${label}: on the screen without words at ${alone} places, first at ${where}`);
    await close();
  },
};

const parts = args.filter((o) => PARTS[o]), names = args.filter((o) => PAGES[o]), sizes = args.filter((o) => /^\d+x\d+$/.test(o)).map((o) => o.split('x').map(Number));
const jobs = (parts.length ? parts : Object.keys(PARTS)).flatMap((part) => (names.length ? names : Object.keys(PAGES)).flatMap((name) => (sizes.length ? sizes : [[1440, 900], [390, 844]]).map(([w, h]) => ({ part, name, w, h })))).filter((j) => j.name !== 'automation' || j.w < 1024); // Zyren is on that page on phones only.
await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) { const { part, name, w, h } = jobs.shift(); await PARTS[part](name, w, h).catch((e) => { say(part, false, `${name} ${w}x${h}: ${e.message.slice(0, 300)}`); }); } }));
await browser.close(); server.close();
total.console ??= [1, 0];
for (const [kind, [ok, bad]] of Object.entries(total)) console.log(`  ${bad ? 'FAILED' : 'passed'}  ${kind}: ${ok} of ${ok + bad}`);
for (const [k, [v, where]] of Object.entries(best)) console.log(`    ${k}: ${v.toFixed(v > 50 ? 0 : 1)} (${where})`);
if (failed.length) { console.log([...new Set(failed)].slice(0, verbose ? 999 : 45).map((f) => '    ' + f).join('\n')); process.exitCode = 1; }
