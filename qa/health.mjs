/**
 * Opens every page the way a visitor does and looks for anything broken. Works on a folder and on a published address, in the engines of Chrome, Firefox and Safari.
 *
 *   node qa/health.mjs dist                                         Chrome, 1440 x 900 and 390 x 844
 *   node qa/health.mjs dist --engine firefox                        or webkit, which is Safari's engine
 *   node qa/health.mjs https://name.github.io/folder --pages dist   the live site, with the list of pages from a folder
 *   --slow   a slow phone connection. Only in Chrome
 *   --flat   a device without 3D graphics: still pictures take the place of the stage. Only in Chrome
 *
 *   load     the page answers, the loader goes, the 3D stage or its still pictures are there
 *   files    nothing is missing, whatever the page asks for
 *   console  no error and no warning
 *   words    every heading, text, link and button is visible once the page rests there
 *   late     and it was already visible while the page was scrolled in wheel steps, nine a second, so nobody passes an empty place
 *   pictures every picture has arrived
 *   width    the page does not scroll sideways
 *   links    every link inside the site leads straight to a page, without a detour, and to a part of it that exists
 */
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pagesOf, serve } from './serve.mjs';

const playwright = createRequire(process.env.PLAYWRIGHT_FROM ? join(resolve(process.env.PLAYWRIGHT_FROM), 'x.js') : import.meta.url)('playwright');
const args = process.argv.slice(2), value = (name) => { const i = args.indexOf(name); return i < 0 ? undefined : args.splice(i, 2)[1]; }, flag = (name) => { const i = args.indexOf(name); return i >= 0 && !!args.splice(i, 1); };
const engine = value('--engine') ?? 'chromium', list = value('--pages'), only = value('--size'), hands = Number(value('--hands') ?? 0), slow = flag('--slow'), flat = flag('--flat'), where = args.shift() ?? 'dist', live = /^https?:/.test(where);
const site = live ? { url: where.replace(/\/$/, ''), close() {} } : await serve(where), pages = pagesOf(list ?? where).filter((p) => !args.length || args.includes(p === '/' ? 'home' : p.slice(1)));
const gpu = ['--enable-gpu', '--ignore-gpu-blocklist', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])], browser = await playwright[engine].launch(engine === 'chromium' ? { args: flat ? ['--disable-3d-apis'] : gpu } : engine === 'firefox' ? { firefoxUserPrefs: { 'webgl.force-enabled': true } } : {});
const total = {}, failed = [], stages = new Set(), wanted = new Map();
const say = (kind, ok, text) => { (total[kind] ??= [0, 0])[ok ? 0 : 1]++; if (!ok) failed.push(`${kind}: ${text}`); };

async function look(path, W, H) {
  const small = W < 600, label = `${path} ${W}x${H}`, context = await browser.newContext({ viewport: { width: W, height: H }, ...(small ? { hasTouch: true, ...(engine === 'firefox' ? {} : { isMobile: true }) } : {}) }), page = await context.newPage(), loud = [], lost = [];
  await page.addInitScript(() => localStorage.setItem('auraliss-sound', 'off'));
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && loud.push(m.text().slice(0, 200)));
  page.on('pageerror', (e) => loud.push(`${e.message.slice(0, 200)}`));
  page.on('response', (r) => r.status() >= 400 && lost.push(`${r.status()} ${r.url()}`));
  page.on('requestfailed', (r) => !/ERR_ABORTED|NS_BINDING_ABORTED|cancelled/i.test(r.failure()?.errorText ?? '') && lost.push(`${r.failure()?.errorText} ${r.url()}`));
  if (slow) { const cdp = await context.newCDPSession(page); await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 300, downloadThroughput: 200000, uploadThroughput: 90000 }); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); }
  try {
    const answer = await page.goto(`${site.url}${path === '/' ? '/' : `${path}/`}?stage`, { timeout: 60000 }), t = Date.now();
    say('load', answer.ok(), `${label}: answers ${answer.status()}`);
    const gone = await page.waitForFunction(() => !document.documentElement.classList.contains('loading'), null, { timeout: slow ? 40000 : 15000 }).then(() => true, () => false);
    say('load', gone, `${label}: the loader stays (${Date.now() - t} ms)`);
    await page.waitForTimeout(slow ? 3000 : 900);
    // Down through the whole page as a visitor would, and every word that has been in the window must have been visible there.
    const hidden = await page.evaluate(async () => {
      const wait = (ms) => new Promise((d) => setTimeout(d, ms)), seen = new Map(), what = (e) => `${e.tagName.toLowerCase()} "${e.textContent.replace(/\s+/g, ' ').trim().slice(0, 40)}"`;
      const all = [...document.querySelectorAll('main :is(h1, h2, h3, p, a, button, dt, dd, li, blockquote, figcaption, label), footer :is(p, a, button)')].filter((e) => e.textContent.trim() && !e.closest('[aria-hidden="true"], [hidden], .warm, noscript') && !(e.children.length && [...e.children].every((c) => c.matches('[aria-hidden="true"]')) && ![...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) && ![...e.children].some((c) => c.matches('h1, h2, h3, p, a, dt, dd, li') && c.textContent.trim() === e.textContent.trim()));
      const strong = (e) => { let o = 1; for (let n = e; n && n !== document.body; n = n.parentElement) { const s = getComputedStyle(n); if (s.visibility === 'hidden' || s.display === 'none') return 0; o *= Number(s.opacity); } return o; };
      // Where texts take turns in one place, somebody who reads them scrolls more slowly.
      const step = 100, turns = () => [...document.querySelectorAll('[data-time]')].some((e) => { const r = e.getBoundingClientRect(); return r.top < innerHeight * 0.55 && r.bottom > innerHeight * 0.9; });
      for (let y = 0; y <= document.documentElement.scrollHeight - innerHeight + step; y += step) {
        scrollTo({ top: y, behavior: 'instant' }); await wait(y ? (turns() ? 280 : 110) : 1400);
        for (const e of all) { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > innerHeight) continue; seen.set(e, Math.max(seen.get(e) ?? 0, strong(e))); }
      }
      // What was not visible on the way: is it visible when the page rests there? In a section that holds still each line has its turn somewhere on the way, and the words on the rings go round by themselves.
      const late = all.filter((e) => seen.has(e) && seen.get(e) < 0.5), never = [];
      for (const e of late) {
        const track = e.closest('[data-seq], .shot, section'), box = track.getBoundingClientRect(), top = box.top + scrollY, r = e.getBoundingClientRect(), at = [r.top + scrollY - innerHeight * 0.45, top + Math.min(0, box.height - innerHeight), top - innerHeight * 0.1], room = box.height - innerHeight;
        // While its section holds: at nine moments of the hold.
        const hold = e.closest('.hold'); if (hold) { const h = hold.getBoundingClientRect(), stick = parseFloat(getComputedStyle(hold.firstElementChild).top) || 0; for (let k = 8; k >= 0; k--) at.unshift(h.top + scrollY - stick + ((h.height - hold.firstElementChild.offsetHeight) * k) / 8); }
        for (let k = 0; k <= 8; k++) at.push(room > 40 ? top + (room * k) / 8 : top - innerHeight * 0.4 + ((box.height + innerHeight * 0.1) * k) / 8);
        let best = 0; for (const y of at) { scrollTo({ top: y, behavior: 'instant' }); for (let n = 0; n < (e.closest('.system') ? 70 : 5) && best < 0.5; n++) { await wait(220); const q = e.getBoundingClientRect(); if (q.bottom > 0 && q.top < innerHeight) best = Math.max(best, strong(e)); } if (best >= 0.5) break; }
        if (best >= 0.5) continue;
        // A view behind a tab: it has to be there when its tab is chosen.
        const view = e.closest('[role="tabpanel"]')?.parentElement, tabs = view ? [...view.querySelectorAll('[role="tab"]')] : [];
        for (const tab of tabs) { tab.click(); await wait(450); best = Math.max(best, strong(e)); if (best >= 0.5) break; }
        tabs[0]?.click();
        if (best < 0.5) never.push(e);
      }
      return { never: never.map((e) => `${what(e)} ${strong(e).toFixed(2)}`), late: late.filter((e) => !never.includes(e) && !e.closest('.system, [role="tabpanel"]')).map((e) => `${what(e)} ${seen.get(e).toFixed(2)}`) };
    });
    stages.add(await page.evaluate(() => (document.documentElement.classList.contains('stage-on') ? 'the 3D stage' : 'still pictures')));
    const some = (l) => l.slice(0, 6).join(', ') + (l.length > 6 ? ` and ${l.length - 6} more` : '');
    say('words', !hidden.never.length, `${label}: never visible: ${some(hidden.never)}`);
    say('late', !hidden.late.length, `${label}: not yet visible: ${some(hidden.late)}`);
    const { pictures, wide, links } = await page.evaluate(() => ({ pictures: [...document.images].filter((i) => i.getClientRects().length && (!i.complete || !i.naturalWidth)).map((i) => i.currentSrc || i.src), wide: document.documentElement.scrollWidth - document.documentElement.clientWidth, links: [...document.querySelectorAll('a[href]')].map((a) => a.href) }));
    say('pictures', !pictures.length, `${label}: ${pictures.join(', ')}`);
    say('width', wide <= 1, `${label}: ${wide} px too wide`);
    for (const href of links) if (href.startsWith(new URL(site.url).origin)) (wanted.get(href) ?? wanted.set(href, new Set()).get(href)).add(path);
  } catch (error) { say('load', false, `${label}: ${error.message.split('\n')[0]}`); }
  // Remarks of a browser about its own work are no fault of the page: the graphics driver, and Safari's engine about files it has fetched early.
  const real = [...new Set(loud)].filter((t) => !/GPU stall|GL Driver Message|swap(?:ping)? chain|no further warnings will be reported for this WebGL|microtasks on this page was reordered|scroll-linked positioning effect|preloaded using link preload|lazy initialization|Error creating WebGL context|WebGL warning: .*(?:Drawing buffer|preserveDrawingBuffer)/i.test(t));
  say('console', !real.length, `${label}: ${real.slice(0, 3).join(' | ')}`);
  say('files', !lost.length, `${label}: ${[...new Set(lost)].slice(0, 4).join(', ')}`);
  await context.close();
}

const sizes = only ? [only.split('x').map(Number)] : [[1440, 900], [390, 844]], queue = sizes.flatMap(([w, h]) => pages.map((p) => [p, w, h]));
await Promise.all(Array.from({ length: hands || (engine === 'chromium' ? 4 : 3) }, async () => { for (let job; (job = queue.shift()); ) await look(...job); }));
const texts = new Map(), text = async (url) => { if (!texts.has(url)) texts.set(url, fetch(url).then(async (r) => ({ ok: r.ok && !r.redirected, status: r.redirected ? `sent on to ${r.url}` : r.status, html: await r.text() }))); return texts.get(url); };
for (const [href, from] of wanted) {
  const [url, part] = href.split('#'), { ok, status, html } = await text(url), inside = href.startsWith(site.url);
  say('links', ok && inside, `${href} on ${[...from].slice(0, 3).join(', ')}: ${inside ? status : 'leads out of the folder of the site'}`);
  if (part) say('links', html.includes(`id="${part}"`), `${href}: there is no part "${part}"`);
}
await browser.close();
site.close();
console.log(`${engine}${slow ? ', slow connection' : ''}${flat ? ', no 3D graphics' : ''}: ${pages.length} pages, shown with ${[...stages].join(' and ')}`);
for (const [kind, [ok, bad]] of Object.entries(total)) console.log(`  ${bad ? 'FAILED' : 'passed'}  ${kind}: ${ok} of ${ok + bad}`);
if (failed.length) { console.log(failed.slice(0, 40).map((f) => '    ' + f).join('\n')); process.exitCode = 1; }
