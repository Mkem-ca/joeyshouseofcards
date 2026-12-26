import { eye, move, part, pivot, translate } from './draw.ts';
import { outlines, show } from './inking.ts';
import { curve, ease } from './poses.ts';
import { Player, type Station } from './player.ts';
import { route, type Shape } from './route.ts';
import type { rigging } from './wire.ts';

const forms: Shape[] = ['skid', 'sit', 'roll', 'hang'];
const resting = { left: 0, right: 0, look: 0, puff: 0, bead: 0, bob: 0, tip: 0 };

export function journey(
  wire: ReturnType<typeof rigging> | undefined,
  schedule: () => void,
  reduced: MediaQueryList,
  album: Station,
  home: Station[],
  changed: () => void,
) {
  const rider = part('traveller'),
    flight = rider.parentElement!;
  const house = part('house'),
    lip = part('pocket-front');
  const drain = part('drain-slot'),
    ripple = part('drain-ring');
  house.append(drain, ripple);
  const upper = part('big'),
    lower = part('album-big');
  const jumpBody = document.querySelector<SVGGElement>('#little-body')!;
  let departing: DOMPoint | null = null;
  const left = eye('ride-little-left'),
    right = eye('ride-little-right');
  const body = part('ride-skin');
  const cuts = [0, 1].map((n) => outlines(forms.map((id) => part('ride-' + id).children[n])));
  const mouth = part('ride-little-smile');
  const expressions = [0, 1].map((n) => outlines([mouth.children[n].cloneNode() as Element, part('ride-o').children[n]]));
  const splashes = ['ride-hit', 'ride-fling'].map((id) => ({ el: part(id), base: part(id).getAttribute('transform')! }));
  const scene = flight.parentElement!;
  const emphasis = ['album-spray-3', 'album-flash', 'album-heart-flash'];
  const heart = part('album-heart');
  const heartPose = heart.getAttribute('transform')!;
  let map: ReturnType<typeof route> & { homeScroll: number };
  let base = 0,
    at = 0,
    last = -1,
    slim = false,
    jump = false;
  let place: 'home' | 'road' | 'album' = 'home';
  let bigHome = true;
  let idle = resting;
  let exiting = false;
  let timer = 0;
  let ready = false;
  function face(t: number, active: boolean) {
    const lid = curve(t, 109, 0, 172, 1, 210, 1, 284, 0);
    return {
      left: lid,
      right: active ? curve(t, 314, 0, 370, 1, 430, 1, 501, 0) : lid,
      look: curve(t, 0, 0, 79, 1, 357, 1, 548, -0.6, 835, 0),
      puff: curve(t, 77, 0, 184, 0.18, 352, -0.1, 551, 0.04, 818, 0),
      bead: active ? curve(t, 118, 0, 352, 0.96, 524, 1.3, 589, 0) : 0,
      bob: curve(t, 0, 0, 184, 6, 352, -7, 567, 3, 840, 0),
      tip: curve(t, 110, 0, 220, -7, 420, 6, 680, -1.5, 840, 0),
    };
  }
  const actor = new Player(
    schedule,
    resting,
    (p) => {
      idle = p;
      if (place === 'road') draw(last);
    },
    () => resting,
    0,
    120,
  );
  const station: Station = {
    view: part('ride-window'),
    actor,
    idle: () => actor.play('idle', 840, (t) => face(t, false)),
    tap: () => actor.play('tap', 840, (t) => face(t, true)),
  };

  function migrate(next: typeof place, upstairs: boolean) {
    if (place === next && bigHome === upstairs && ready) return;
    const was = place;
    place = next;
    bigHome = upstairs;
    ready = true;
    show(part('little'), place === 'home');
    show(part('little-emphasis'), place === 'home');
    show(part('big'), bigHome);
    show(part('big-emphasis'), bigHome);
    show(part('album-big-seat'), !bigHome);
    show(part('album-little-seat'), place === 'album');
    show(rider, place === 'road');
    show(part('tell'), false);
    show(ripple, false);
    if (place !== 'road') {
      for (const el of [lip, part('little')]) el.removeAttribute('transform');
      if (was !== 'album') heart.setAttribute('transform', heartPose);
      if (was !== 'home') home[1].actor.reset();
    }
    if (was === 'album' && place !== 'album') album.actor.reset();
    if (was === 'road' && place !== 'road') actor.reset();
    for (const id of emphasis) show(part(id), place === 'album');
    changed();
  }

  function skin(a: Shape, b: Shape, t: number, smile = false) {
    const u = ease((t - 0.18) / 0.66);
    for (const [n, cut] of cuts.entries()) cut(body.children[n], forms.indexOf(a), forms.indexOf(b), u);
    const weight = (s: Shape) => (a === s ? 1 - u : 0) + (b === s ? u : 0);
    const dash = weight('skid'),
      drop = weight('hang');
    show(part('ride-reflections'), dash > 0.95);
    show(part('ride-little-hook'), drop > 0.96);
    show(part('ride-wake'), dash > 0.86);
    const round = smile ? 0 : drop;
    for (const [n, cut] of expressions.entries()) cut(mouth.children[n], 0, 1, round);
    const tooth = Math.max(0, 1 - 1.6 * round);
    pivot(part('ride-little-teeth'), 25, 41, -12 * round, 0, 0, tooth, tooth);
    pivot(body, 0, 22, 0, 0, 0, 1 + idle.puff, 1 - idle.puff);
  }

  function draw(s: number) {
    const { sample, stops, pocket, end, home: matrix, landing, below, start } = map;
    const inBook = s >= stops.at(-2)!.at;
    const sink = (s - below) / (stops[3].at - below);
    const edge = curve(sink, 0, 785, 0.34, 694, 0.77, 661, 1, 602);
    const crest = curve(sink, 0.18, 0, 0.38, 1, 0.79, 0.89, 1.28, 0);
    show(ripple, crest > 0.02);
    if (crest > 0.02) move(ripple, translate(550, Math.max(662, edge)) + ' scale(' + crest + ')');
    if (sink < 1) move(part('drain-surface'), translate(550, edge));
    const local = Math.max(0, Math.min(1, (s - pocket) / (end - pocket)));
    const p = sample(Math.min(s, pocket));
    const a = p.a,
      b = p.b;
    const tell = wire && stops[7] && p.i >= 7 && p.i <= 8 ? curve(s, stops[6].at, 0, stops[7].at, 1, stops[8].at, 0) : 0;
    show(part('tell'), tell > 0);
    if (tell) {
      const width = (slim ? 96 : 184) * map.unit;
      const ox = stops[7].x,
        oy = stops[7].y - base;
      move(part('tell-left'), translate(ox - width, oy + (70 - 35 * tell) * map.unit) + ' scale(' + map.unit * tell + ')');
      move(part('tell-right'), translate(ox + width, oy - (42 + 47 * tell) * map.unit) + ' scale(' + map.unit * tell + ')');
    }
    let { x, y, scale, angle, stretch, look } = p;
    const wink = curve(p.phase, 0, Math.abs(a.wink), 0.34, 0, 0.76, 0, 1, Math.abs(b.wink));
    let gazeY = 0.43;
    const side = p.phase < 0.5 ? a : b;
    const close = Math.min(1, wink);
    let l = side.wink < 0 ? 0 : close,
      r = side.wink === 1 ? 0 : close;
    const blink = ease((s - start) / (landing - start));
    const hop = (s - start) / (below - start);
    if (s < below) {
      const delta = s - start;
      const span = below - start;
      const first = curve(delta, 0, 0, 0.24 * span, 17, landing - start, 44, span, 86);
      const here = new DOMPoint(523 + curve(hop, 0, 0, 0.24, 8, 0.51, 9, 1, 21), 575 + first).matrixTransform(matrix);
      const blend = 1 - ease(hop * 4);
      x = here.x + (departing?.x ?? 0) * blend;
      y = here.y + map.homeScroll + (departing?.y ?? 0) * blend;
      look = curve(hop, 0, -0.45, 0.22, 0.3, 1, 0.48);
      gazeY = -0.57 + 1.35 * blink;
      l = r = curve(hop, 0, 0, 0.3, 0, 0.51, 1, 0.555, 1, 0.755, 0);
    }
    if (inBook) {
      if (rider.parentElement !== lip.parentElement) lip.before(rider);
      const t = local * 238;
      x = curve(t, 0, 550, 70, 518, 149, 477, 191, 452, 238, 458);
      y = curve(t, 0, 62, 70, 151, 149, 304, 191, 225, 238, 264);
      if (s < pocket) y -= (1 - p.phase) * 60;
      angle = curve(t, 0, 18, 70, 3, 149, -18, 191, -10, 238, -10);
      scale = s < pocket ? 0.78 * ease(p.phase) : curve(t, 0, 0.78, 70, 0.83, 149, 1.16, 191, 0.94, 238, 1.04);
      stretch = curve(t, 0, 0.78, 70, 0.9, 149, 0.58, 191, 1.1, 238, 1);
      look = curve(t, 0, 0, 70, -0.25, 149, -1, 191, -0.67, 238, -0.79);
      gazeY = curve(t, 0, 0.86, 70, 0.86, 149, 0, 191, -0.56, 238, -0.54);
      l = r = curve(t, 108, 0, 146, 1, 153, 1, 183, 0);
      skin('hang', 'sit', t / 146);
      move(lip, translate(0, curve(t, 104, 0, 149, 10, 191, -3, 238, 0)));
      const bump = Math.max(-40, ((s - pocket) / (end - pocket)) * 238);
      const hx = curve(bump, -40, 447, 0, 400, 70, 391, 149, 414, 191, 433, 238, 447);
      const hy = curve(bump, -40, 143, 0, 140, 70, 136, 149, 97, 191, 122, 238, 143);
      move(
        heart,
        translate(hx, hy) +
          ' rotate(' +
          curve(t, 0, 11, 70, -5, 149, 12, 191, 17, 238, 13) +
          ') scale(' +
          curve(t, 0, 0.77, 70, 0.82, 149, 0.76, 191, 0.8, 238, 0.83) +
          ')',
      );
    } else {
      move(lip, translate(0, 0));
      heart.setAttribute('transform', heartPose);
      const atJoin = !map.narrow && s >= stops.at(-6)!.at;
      skin(a.shape, b.shape, p.phase, atJoin);
      const atHome = s < stops[3].at;
      const target = atHome ? drain : flight;
      if (rider.parentElement !== target) target.append(rider);
      if (atHome) {
        const point = new DOMPoint(x, y - map.homeScroll).matrixTransform(matrix.inverse());
        x = point.x;
        y = point.y;
        scale /= Math.hypot(matrix.a, matrix.b);
        angle += 5;
      } else y -= base;
    }
    const flip = !inBook && side.flip;
    move(
      rider,
      translate(x, y + idle.bob * scale) +
        ' rotate(' +
        (angle + idle.tip) +
        ') scale(' +
        (flip ? -1 : 1) * scale +
        ' ' +
        scale * stretch +
        ')',
    );
    const dx = (flip ? -look : look) * 0.95 + idle.look * 0.52;
    left(dx * 11, gazeY * 13, Math.max(l, idle.left));
    right(dx * 14, gazeY * 16, Math.max(r, idle.right));
    pivot(part('ride-mouth'), 5, 52, 0, 0, 0, 1 + idle.puff * 0.5, 1 - idle.puff);
    const impact = inBook
      ? curve(local, 0, 0, 0.51, 0, 0.63, 1, 0.79, 0)
      : side.shape === 'roll'
        ? Math.max(0, 1 - 3 * Math.abs(p.phase - (side === a ? 0 : 1)))
        : 0;
    const flick = ease(impact * 3);
    for (const { el, base } of splashes) {
      show(el, flick > 0.12);
      if (flick > 0.12) move(el, base + ' scale(' + flick + ')');
    }
    const bead = Math.max(idle.bead, flick);
    show(part('ride-bead'), bead > 0.12);
    if (bead > 0.12) move(part('ride-bead'), translate(104 - idle.bead * 27, -71 - idle.bead * 38) + ' scale(' + bead + ')');
  }

  function update(force = false) {
    const s = (at = Math.max(0, scrollY));
    if (!map || exiting) return;
    if (!force && s === last) return;
    last = s;
    const homeOnly = s <= map.start;
    if (place === 'home' && !homeOnly && s < map.below) {
      const normal = new DOMPoint(523, 575).matrixTransform(map.home);
      const live = new DOMPoint(523, 575).matrixTransform(jumpBody.getScreenCTM()!);
      departing = new DOMPoint(live.x - normal.x, live.y + s - normal.y - map.homeScroll);
    } else if (homeOnly || s >= map.below) departing = null;
    const seated = (jump && s > map.start) || s >= map.end - 1.5;
    const upstairs = !seated && s < map.cross;
    const sink = map.cover && !reduced.matches && !jump ? 1 - ease(Math.abs(s - map.cross) / map.cover) : 0;
    if (sink && upstairs) pivot(upper, 441, 375, 0, 185 * sink, 0, 1 - 0.47 * sink, 1 - sink);
    else upper.removeAttribute('transform');
    if (sink && !upstairs) pivot(lower, 441, 375, 0, 72 * sink, 0, 1 - 0.47 * sink, 1 - sink);
    else lower.removeAttribute('transform');
    const seat = seated ? 'album' : homeOnly ? 'home' : reduced.matches ? (upstairs ? 'home' : 'album') : 'road';
    migrate(seat, upstairs);
    if (seat === 'road') {
      if (actor.performing) actor.reset();
      draw(s);
    }
    if (jump) {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        stop();
        update(true);
      }, 220);
    }
  }
  function stop() {
    jump = false;
    document.documentElement.style.scrollBehavior = '';
  }
  function measure() {
    map = { ...route(wire), homeScroll: scrollY };
    base = scene.getBoundingClientRect().top + scrollY;
    slim = innerWidth < 700;
    update(true);
  }
  function available(s: Station) {
    if (s === home[0]) return bigHome;
    if (s === home[1]) return place === 'home';
    if (s === station) return place === 'road';
    if (s === album) return place === 'album' && !exiting;
    return true;
  }
  function begin() {
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    observer.observe(scene);
    window.addEventListener('pageshow', measure);
    window.addEventListener('resize', measure);
    document.fonts.ready.then(measure);
    reduced.addEventListener('change', measure);
    window.addEventListener('scroll', () => update(), { passive: true });
    document.querySelector('a[href="#about"]')!.addEventListener('click', (e) => {
      if (e instanceof MouseEvent && (e.ctrlKey || e.shiftKey || e.metaKey || e.altKey)) return;
      jump = true;
      if (!reduced.matches) document.documentElement.style.scrollBehavior = 'smooth';
      update(true);
    });
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    window.addEventListener('keydown', stop);
  }
  return {
    station,
    available,
    begin,
    get seated() {
      return place === 'album';
    },
    get jumping() {
      return jump;
    },
    set exiting(value: boolean) {
      exiting = value;
      if (!value) {
        ready = false;
        update(true);
      }
      changed();
    },
    get geometry() {
      return map;
    },
    get scroll() {
      return at;
    },
  };
}
