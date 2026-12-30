/**
 * The stage: one full-screen canvas behind the whole site. It starts once and is never rebuilt.
 * Sections choose the weather with data-scene. Marks choose which character or machine stands where.
 * Only what a page needs is loaded.
 */
import { DirectionalLight, HemisphereLight, PerspectiveCamera, Scene, Vector2, WebGLRenderer } from 'three';
import gsap from 'gsap';
import { momentOf, type Moment } from '../data/moments';
import type { Actor, Block, MarkData, View } from './actor';
import { holdOf, unitOf } from '../lib/timing';
import { phone } from '../motion/tokens';
import { createAtmosphere, MAX_QUIET } from './atmosphere';
import { createMotes } from './motes';
import { createPicture, MAX_LIGHT } from './picture';
import { loadModel } from './shared/models';
import { prepare } from './shared/prepare';
import { clamp, follow, mix, smooth } from './shared/motion';
import { makeStudio, TURQUOISE } from './shared/studio';
import { mood, seen, type ActorName } from './score';
import { rests } from './shared/rest';
import { weather, weatherKeys, type Weather, type WeatherName } from './weather';

const FOV = 27;

export async function createStage(canvas: HTMLCanvasElement, videos: string[]) {
  const narrow = matchMedia(phone), coarse = matchMedia('(pointer: coarse)').matches, small = narrow.matches || Math.min(innerWidth, innerHeight) < 640;
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: false });
  renderer.setClearColor(0x000000, 0);
  renderer.autoClear = false;
  /** Pixels drawn for each pixel of the page. Very large screens are drawn a little smaller and scaled up, which nobody sees in soft light. */
  let ratio = 1, quality = 1;
  const MOST = 4.4e6;

  const picture = createPicture(renderer, small ? 2 : 4, narrow.matches), atmosphere = createAtmosphere(videos), motes = createMotes(narrow.matches ? 22 : small ? 46 : 90, picture.uniforms.uSections);
  const front = new Scene(), actors = new Scene(), camera = new PerspectiveCamera(FOV, 1, 100, 20000);
  front.add(motes.points);
  const env = makeStudio(renderer);
  const key = new DirectionalLight(0xffffff, 1), rim = new DirectionalLight(TURQUOISE, 1), fill = new HemisphereLight(0xffffff, 0x88a5a2, 0);
  key.position.set(-0.5, 1.1, 0.9);
  actors.add(key, rim, fill);

  let W = 1, H = 1;
  function resize() {
    W = canvas.clientWidth || innerWidth;
    H = canvas.clientHeight || innerHeight;
    ratio = Math.min(devicePixelRatio, narrow.matches ? 1.5 : small ? 1.6 : 1.75, Math.sqrt(MOST / (W * H))) * quality;
    renderer.setPixelRatio(ratio);
    renderer.setSize(W, H, false);
    picture.resize(W, H, ratio);
    camera.aspect = W / H;
    // At this distance one unit is one pixel, so characters can be placed in the layout like any other element.
    const far = H / 2 / Math.tan((FOV * Math.PI) / 360);
    camera.position.set(0, 0, far);
    camera.near = far * 0.2;
    camera.far = far * 3;
    camera.updateProjectionMatrix();
    atmosphere.uniforms.uAspect.value = motes.uniforms.uAspect.value = W / H;
    motes.uniforms.uHeight.value = H * ratio;
  }
  resize();

  /* Actors are made the first time a page asks for them. */
  const cast = new Map<ActorName, Actor>(), making = new Map<ActorName, Promise<void>>();
  /** One after the other. Otherwise the first picture of one waits until the shaders of the next one are ready, and the page with it. */
  let turn: Promise<void> = Promise.resolve();
  async function make(key: ActorName): Promise<Actor> {
    const name = key.split('#')[0] as ActorName;
    if (name === 'zyren' || name === 'ayam') {
      return name === 'zyren' ? new (await import('./characters/zyren')).ZyrenActor(env, small) : new (await import('./characters/ayam')).AyamActor(env, small);
    }
    if (name === 'motor' || name === 'twin') {
      const [{ MotorActor }, model] = await Promise.all([import('./machines/motor'), loadModel('motor')]);
      return new MotorActor(name, model, env);
    }
    return new (await import('./machines/goods')).GoodsActor(env);
  }
  /** On a phone two places of one machine can be on the screen together, because they stand below each other. The second one then has a machine of its own (`data-copy`). */
  const keyOf = (el: HTMLElement) => `${el.dataset.actor!}${narrow.matches && el.dataset.copy ? `#${el.dataset.copy}` : ''}` as ActorName;
  function need(name: ActorName) {
    let job = making.get(name);
    if (!job) {
      job = make(name).then(async (actor) => {
        actors.add(rests(actor.root), actor.shadow);
        // Shaders are prepared before the first appearance, and for the buffer they are drawn into, so nothing stutters on stage.
        await (turn = turn.then(async () => {
          await prepare(renderer, actor.root, actors, camera, picture.layer);
          await prepare(renderer, actor.shadow, actors, camera, picture.layer);
        }));
        cast.set(name, actor);
        actor.setMarks(marks.filter((m) => keyOf(m.el) === name));
        fresh.set(name, 0);
      });
      making.set(name, job);
    }
    return job;
  }
  /** How far each machine has faded in since it was ready. The characters never fade: the scroll alone says where they are. */
  const fresh = new Map<ActorName, number>();

  interface Section { el: HTMLElement; /** The part that stays in view, if the section has one. */ hold: HTMLElement; air: Weather; video: number }
  let sections: Section[] = [], lights: HTMLElement[] = [], quiets: HTMLElement[] = [], marks: MarkData[] = [];
  /** The weather of this place on the page, and the weather on the stage, which follows it slowly. */
  const place: Weather = { ...weather.still }, now: Weather = { ...weather.still, power: 0, floor: 0 };
  let first = true, lastScroll = scrollY, quick = false;

  /** The texts of a section somebody has something to do beside (`data-act`, an address in src/data/moments.ts). */
  function blocksOf(mark: HTMLElement, section: HTMLElement): Block[] {
    const who = mark.dataset.actor as 'ayam' | 'zyren';
    const alone = narrow.matches && mark.dataset.alone !== undefined, unit = (el: HTMLElement) => unitOf(el, who, alone);
    if (mark.dataset.moment) return [{ el: mark, moment: JSON.parse(mark.dataset.moment) as Moment, unit: unit(mark), span: [0, 1] }];
    // On a phone they stand between two blocks of text, and there is one calm action for each place: the first one of the section, or the one the place names itself.
    if (narrow.matches) {
      const address = mark.dataset.actSmall ?? [section, ...section.querySelectorAll<HTMLElement>('[data-act]')].map((el) => el.dataset.act).find((a) => a && momentOf(a, who)), moment = address ? momentOf(address, who) : undefined;
      if (!moment?.walks) return moment ? [{ el: mark, moment, unit: unit(mark), span: [0, 1] }] : [];
    }
    const all = [...(section.dataset.act ? [section] : []), ...section.querySelectorAll<HTMLElement>('[data-act]')].flatMap((el) => { const moment = momentOf(el.dataset.act!, who); return moment ? [{ el, moment, unit: unit(el) }] : []; });
    // Texts that pass the same picture have the same share of its time each, unless they say it themselves.
    return all.map((b) => { const same = all.filter((o) => o.unit === b.unit), i = same.indexOf(b); return { ...b, span: (b.el.dataset.span?.split(' ').map(Number) ?? [i / same.length, (i + 1) / same.length]) as [number, number] }; });
  }

  const coming = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { coming.unobserve(e.target); need(keyOf(e.target as HTMLElement)).catch((error: unknown) => console.warn('A model could not be loaded.', error)); } }, { rootMargin: '150% 0%' });
  /** Reads the sections and marks of the current page. Returns when its actors are ready. */
  function setPage() {
    sections = [...document.querySelectorAll<HTMLElement>('[data-scene]')].filter((el) => el.getClientRects().length).map((el) => ({ el, hold: [...el.querySelectorAll<HTMLElement>('[data-hold]')].find((h) => h.getClientRects().length) ?? el, air: { ...weather[el.dataset.scene as WeatherName], ...JSON.parse(el.dataset.air ?? '{}') }, video: Number(el.dataset.video ?? 0) }));
    // The room in which a light section holds is light as well.
    lights = [...document.querySelectorAll<HTMLElement>('[data-ground="light"]')].map((el) => el.closest<HTMLElement>('.hold') ?? el);
    quiets = [...document.querySelectorAll<HTMLElement>('[data-quiet]')];
    // A place that this layout does not show has no box, and nobody is asked for it.
    marks = [...document.querySelectorAll<HTMLElement>('[data-actor]')].filter((el) => el.getClientRects().length).map((el) => {
      const section = el.closest<HTMLElement>('section') ?? el, { ask, enter, from, after, at } = el.dataset;
      return { el, section, ask: JSON.parse(ask ?? '{}'), enter: enter ?? 'here', blocks: blocksOf(el, section), hold: holdOf(el), from: (from ?? 'back') as MarkData['from'], after: after !== undefined, at: at ? Number(at) : undefined };
    });
    lastScroll = scrollY;
    for (const [name, actor] of cast) actor.setMarks(marks.filter((m) => keyOf(m.el) === name));
    const names = [...new Set(marks.map((m) => keyOf(m.el)))];
    coming.disconnect();
    const near = (name: ActorName) => marks.some((m) => { const r = m.el.getBoundingClientRect(); return keyOf(m.el) === name && r.top < H * 0.98 && r.bottom > 0; });
    // What this screen shows comes first. The rest follows at once, long before its section arrives. `all` tells when everybody is there.
    // A phone asks for somebody only when their place is one and a half screens away.
    const ready = Promise.all(names.filter(near).map(need)), all = narrow.matches ? ready : ready.then(() => Promise.all(names.map(need)));
    if (narrow.matches) marks.forEach((m) => coming.observe(m.el));
    return { ready: ready.then(() => {}), all: all.then(() => {}) };
  }

  /** How far a section has moved from its place, in screen heights. Characters, floor and horizon move by the same amount. */
  function moved(s: Section) {
    const r = s.hold.getBoundingClientRect();
    if (r.height < H * 0.98) return (H / 2 - (r.top + r.height / 2)) / H;
    return (r.top > 0 ? -r.top : r.bottom < H ? H - r.bottom : 0) / H;
  }
  let shift = 0;

  /** Blends the weather of the sections around the middle of the screen. */
  function forecast(dt: number) {
    if (!sections.length || !sections[0]!.el.isConnected) return 0;
    const middle = H / 2, zone = H * 0.42;
    let i = 0, t = 0;
    for (; i < sections.length - 1; i++) {
      const edge = (sections[i]!.el.getBoundingClientRect().bottom + sections[i + 1]!.el.getBoundingClientRect().top) / 2;
      t = clamp((middle + zone - edge) / (2 * zone));
      if (t < 1) break;
    }
    if (i === sections.length - 1) t = 0;
    const a = sections[i]!, b = sections[Math.min(i + 1, sections.length - 1)]!, k = smooth(t);
    shift = mix(moved(a), moved(b), k);
    const ease = first || held ? 1 : follow(1.9, dt);
    for (const name of weatherKeys) {
      const goal = (place[name] = mix(a.air[name], b.air[name], k));
      // A floor never rises through the picture: it fades in where it belongs.
      if (name === 'horizon' && (now.floor < 0.03 || first)) now.horizon = goal;
      else now[name] += (goal - now[name]) * ease;
    }
    atmosphere.setVideo(mix(a.video, b.video, k));
    if (first) { now.power *= 0; now.floor *= 0; }
    first = false;
    return k;
  }

  function readPage() {
    const u = picture.uniforms.uSections.value;
    let i = 0;
    u.forEach((v) => v.set(-9, -9));
    let day = 0;
    for (const el of lights) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -H * 0.3 || r.top > H * 1.3 || i >= MAX_LIGHT) continue;
      u[i++]!.set(r.top / H, r.bottom / H);
      // It turns to day while the edge of the section crosses the middle of the screen.
      day = Math.max(day, smooth((H * 0.68 - r.top) / (H * 0.36)) * smooth((r.bottom - H * 0.32) / (H * 0.36)));
    }
    const q = atmosphere.uniforms.uQuiet.value, aspect = W / H;
    q.forEach((v) => v.set(0, 0, 0, 0));
    i = 0;
    for (const el of quiets) {
      const r = el.getBoundingClientRect();
      if (!r.height || r.bottom < -40 || r.top > H + 40 || i >= MAX_QUIET) continue;
      q[i++]!.set(((r.left + r.width / 2) / W - 0.5) * aspect, 0.5 - (r.top + r.height / 2) / H, r.width / 2 / H, r.height / 2 / H);
    }
    return day;
  }

  /* Cursor */
  const pointer = { x: W / 2, y: H / 2, on: 0 }, cursor = { x: W / 2, y: H / 2, on: 0 }, lean = new Vector2();
  /** What the eyes of Ayam and Zyren follow: the mouse, or a finger while it is on the screen. */
  const aim = { x: W / 2, y: H / 2, on: 0 };
  addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; Object.assign(aim, { x: e.clientX, y: e.clientY, on: 1 }); if (!coarse) Object.assign(cursor, aim); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { cursor.on = aim.on = 0; });
  // A finger also scrolls the page. Touch events go on while it does, pointer events do not.
  const touch = (e: TouchEvent) => { const t = e.touches[0]; if (t) Object.assign(aim, { x: t.clientX, y: t.clientY, on: 1 }); else aim.on = 0; };
  for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel'] as const) addEventListener(type, touch, { passive: true });

  let running = false, last = 0, before = 0, rested = false, slow = 0, checked = 0, time = 0, shown = 0, held = false, stale = false;
  const tick = (seconds: number) => {
    const beat = seconds - before;
    before = seconds;
    // On a phone the air alone, on a page that rests, is drawn every second time. Nobody sees it, and the battery lasts longer.
    if (narrow.matches && !held && !stale && !shown && !rested && scrollY === lastScroll && mood.dark < 0.01) { rested = true; return; }
    rested = false;
    // A new size empties the canvas, so it is only ever set right before the next picture is drawn. Between two pictures it would show as a flash.
    if (stale) { stale = false; resize(); }
    const raw = seconds - last, dt = held ? 0 : clamp(raw, 0.001, 0.05);
    last = seconds;
    time += dt;
    const moved = scrollY - lastScroll;
    lastScroll = scrollY;
    quick = Math.abs(moved) > H * 0.5;
    motes.uniforms.uScroll.value += clamp(moved, -H, H) / H;

    const k = follow(6, dt);
    pointer.x += (cursor.x - pointer.x) * k;
    pointer.y += (cursor.y - pointer.y) * k;
    pointer.on += (cursor.on - pointer.on) * follow(1.6, dt);
    lean.set((pointer.x / W - 0.5) * 2 * pointer.on, (0.5 - pointer.y / H) * 2 * pointer.on);

    forecast(dt);
    const day = readPage();
    const air = atmosphere.air;
    for (const name of weatherKeys) air[name].value = now[name];
    air.horizon.value = now.horizon + shift;
    air.auraY.value = now.auraY + shift * 0.45;
    atmosphere.uniforms.uPointer.value.copy(lean);
    atmosphere.update(dt);

    // Characters and machines take their light from this place on the page. It depends on the scroll position and on nothing else.
    const view: View = { W, H, dt, time, pointer, quick, narrow: narrow.matches, air: place, day, ratio, aim, flow: moved, still: held };
    key.intensity = place.key * 1.5;
    rim.intensity = place.rim * 1.7;
    rim.position.set(place.auraX * (W / H) * 0.5 + 0.12, place.auraY + shift * 0.45 + 0.35, -0.75);
    fill.intensity = day * 1.3;
    let any = 0;
    for (const [name, actor] of cast) {
      if (held && name !== 'ayam' && name !== 'zyren') { actor.root.visible = actor.shadow.visible = false; continue; }
      actor.update(view);
      if (actor.visible && !narrow.matches && (name === 'ayam' || name === 'zyren')) any = 1;
      else if (actor.visible) { fresh.set(name, Math.min(1, (fresh.get(name) ?? 0) + dt / 1.1)); any = Math.max(any, smooth(fresh.get(name)!)); }
    }
    shown = any;

    picture.air(atmosphere.material);
    const u = picture.uniforms, dark = held ? 0 : mood.dark;
    u.uActors.value = shown;
    u.uTime.value = motes.uniforms.uTime.value = time;
    u.uDark.value = dark * 0.82;
    u.uDay.value = motes.uniforms.uDay.value = 1 - smooth(dark);
    // Characters and machines only sink with the light when a page is left. On a new page they are there at once, wherever the visitor lands.
    u.uShow.value = mood.leaving ? 1 - smooth(mood.dark * 1.3) : 1;
    motes.uniforms.uMotes.value = held ? 0 : now.motes * (1 - mood.dark);
    motes.uniforms.uAura.value.set(now.auraX * (W / H) * 0.5, now.auraY + shift * 0.45);
    motes.uniforms.uPointer.value.copy(lean);
    const reflect = !small && now.floor > 0.05;
    if (shown > 0) picture.world(actors, camera, reflect ? (on) => cast.forEach((a) => a.visible && a.reflect(on)) : null);
    picture.show();
    renderer.render(front, camera);

    // On a machine that stays slow, lower the resolution in steps instead of dropping frames.
    if (time > 5 && beat < 0.25) { checked++; if (beat > 0.0215) slow++; }
    if (checked === 120) { if (slow > 60 && ratio > 0.6 && W * H * ratio * ratio > 6e5) { quality *= 0.84; stale = true; } slow = checked = 0; }
  };

  addEventListener('resize', () => { stale = true; });

  // The background is ready before anybody is asked for, so that it never waits behind their shaders.
  await picture.ready(atmosphere.material);
  await prepare(renderer, motes.points, front, camera, null);

  return {
    setPage,
    start() { if (running) return; running = true; last = before = gsap.ticker.time; gsap.ticker.add(tick); },
    stop() { running = false; gsap.ticker.remove(tick); },
    /** For tests: the background and the small motion of the characters hold still and the machines are gone, so that two pictures of an action can be compared. */
    hold(on: boolean) { held = on; if (on) { time = 0; atmosphere.rest(); } },
    /** For tests and for the still pictures (scripts/stills.mjs). */
    renderer, layer: picture.layer,
    inspect: () => ({ ratio, time, seen, air: { ...now }, actors: Object.fromEntries([...cast].map(([name, a]) => [name, { visible: a.visible, spot: a.spot.toArray(), scale: a.scale, floor: a.floor, mark: a.mark?.el.className ?? null }])) }),
    actors: cast,
    /** For tests: who has been asked for and is not there yet. */
    waiting: () => [...making.keys()].filter((name) => !cast.has(name)),
  };
}
export type Stage = Awaited<ReturnType<typeof createStage>>;
