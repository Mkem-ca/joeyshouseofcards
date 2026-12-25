import type { binder } from './binder';
import { part } from './draw';
import { departure } from './exit';
import type { Station } from './player';
import { ease, type Point } from './poses';
import type { journey } from './ride';
import { roof, type Beat } from './roof';
import { poolInView } from './route';

type State = 'book' | 'dive' | 'below' | Beat | 'sink' | 'return';
const length = { rise: 404, build: 1100, hold: 740, fall: 816, again: 925 };
const next = { rise: 'build', build: 'hold', hold: 'fall', fall: 'flat', again: 'hold' } as const;

export function ending(
  ride: ReturnType<typeof journey>,
  album: ReturnType<typeof binder>,
  reduced: MediaQueryList,
  schedule: () => void,
  changed: () => void,
) {
  const scene = roof(),
    exit = departure(album);
  const drawing = document.querySelector<SVGSVGElement>('.last-pool')!;
  let state: State = 'book';
  let since = 0,
    seated = 0,
    previous = 0,
    time = 0,
    last = 0;
  let gate = 0,
    bottom = 0,
    unit = 1;
  let waiting = false,
    early = false,
    replay = false;
  let trick = 0,
    trickAt = 0,
    hint = 0,
    hover = false,
    restoring = true;
  const active = () => state !== 'book' && state !== 'dive' && state !== 'below' && state !== 'return';

  function enter(s: State, now: number) {
    const before = state;
    state = s;
    drawing.dataset.live = state;
    since = now;
    if (s === 'flat') trick = 0;
    if (before === 'flat' || s === 'flat') changed();
    schedule();
  }

  function rest(n: number) {
    if (state !== 'flat' || trick) return;
    trick = n;
    trickAt = performance.now();
    schedule();
  }
  const station: Station = {
    view: part('foot-window'),
    actor: {
      visible: false,
      get performing() {
        return !!trick;
      },
      pause() {},
      reset() {
        trick = 0;
      },
      tick() {
        return false;
      },
    },
    idle: () => rest(2),
    tap(x) {
      if (x === undefined) return rest(1);
      const now = performance.now();
      if (state === 'hold') enter('fall', now);
      else if (state === 'build' || state === 'rise') early = true;
      else if (state === 'fall') replay = true;
      else if (state === 'flat') enter('again', now);
    },
  };

  function returnHome() {
    waiting = early = replay = hover = false;
    trick = hint = time = 0;
    if (state === 'book') return;
    scene.under(1);
    exit(0);
    enter('book', performance.now());
    ride.exiting = false;
  }

  function start(now: number) {
    waiting = false;
    album.station.actor.reset();
    ride.exiting = true;
    if (reduced.matches) {
      exit(500);
      enter('hold', now);
      scene.draw('hold', 0);
      scene.under(0);
    } else enter('dive', now);
  }

  function scroll() {
    const y = Math.min(bottom, ride.scroll);
    const down = y > previous;
    previous = y;
    const now = performance.now();
    if (y < ride.geometry.end - 1.5 || ride.jumping) {
      seated = 0;
      returnHome();
      return;
    }
    seated ||= now;
    if (y < Math.min(gate, bottom) - 48 * unit) {
      waiting = early = replay = false;
      if (reduced.matches) returnHome();
      else if (state === 'dive' || state === 'below') enter('return', now - Math.max(0, 476 - time));
      else if (active() && state !== 'sink') enter('sink', now);
      return;
    }
    if (state === 'book' && down && !restoring && y >= Math.min(bottom, gate) - 1.5) request();
    if (state === 'below' && y >= bottom - 36 * unit) schedule();
  }

  function request() {
    if (state !== 'book' || ride.jumping || !ride.seated || previous < Math.min(bottom, gate) - 1.5) return;
    if (reduced.matches) start(performance.now());
    else {
      waiting = true;
      schedule();
    }
  }

  function measure() {
    const { about, narrow } = ride.geometry;
    bottom = poolInView();
    const book = document.querySelector('.album')!.getBoundingClientRect();
    unit = book.width / (narrow ? 375.824 : 660.68);
    const glimpse = book.top + scrollY + book.width * 0.52 - innerHeight;
    gate = Math.max(about + (narrow ? 145 : 115) * unit, glimpse);
    previous = Math.min(bottom, scrollY);
    if (state !== 'book' && previous < Math.min(gate, bottom) - 48 * unit) returnHome();
    scroll();
  }

  function tick(now: number, pointer: Point | null) {
    const elapsed = Math.min(48, now - last);
    last = now;
    if (waiting && state === 'book') {
      if (!ride.seated) {
        waiting = false;
        return false;
      }
      if (now - seated < 600 || (album.station.actor.performing && album.station.actor.visible)) return true;
      start(now);
    }
    if (state === 'book') return false;
    let t = Math.max(0, now - since);
    if (state === 'return') {
      if (t >= 476) {
        returnHome();
        scroll();
        if (previous >= gate) request();
        return false;
      }
      exit(476 - t);
      return true;
    }
    if (state === 'sink') {
      scene.under(ease(t / 160));
      if (t >= 160) enter('return', now);
      return true;
    }
    if (state === 'dive') {
      time = t;
      exit(t);
      if (t < 476) return true;
      enter('below', now);
    }
    if (state === 'below') {
      if (previous < bottom - 36 * unit) return false;
      enter('rise', now);
      scene.under(0);
      t = 0;
    }
    let beat = state as Beat;
    if (beat !== 'flat' && t >= length[beat]) {
      const dest = beat === 'build' && early ? 'fall' : next[beat];
      early = early && beat === 'rise';
      t -= length[beat];
      beat = dest === 'flat' && replay ? 'again' : dest;
      if (beat === 'again') replay = false;
      enter(beat, now - t);
    }
    const aim = beat === 'flat' && hover ? 1 : 0;
    hint += (aim - hint) * (1 - Math.exp(-elapsed / 66));
    if (Math.abs(aim - hint) < 0.01) hint = aim;
    if (now - trickAt >= 925 || (beat !== 'flat' && (beat !== 'again' || t > 120))) trick = 0;
    scene.draw(beat, t, trick, hint, now - trickAt);
    const watching = scene.look.tick(now, pointer);
    return beat !== 'flat' || !!trick || hint !== aim || watching;
  }

  function begin() {
    measure();
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', measure);
    new ResizeObserver(measure).observe(document.body);
    const settle = () => {
      measure();
      requestAnimationFrame(() => {
        restoring = false;
      });
    };
    window.addEventListener('pageshow', settle);
    if (document.readyState === 'complete') settle();
    reduced.addEventListener('change', () => {
      const was = state !== 'book' || waiting;
      returnHome();
      measure();
      if (was) request();
    });
    window.addEventListener(
      'wheel',
      (e) => {
        if (e.deltaY > 0 && !e.ctrlKey) request();
      },
      { passive: true },
    );
    let finger = 0;
    window.addEventListener(
      'touchstart',
      (e) => {
        finger = e.touches[0].clientY;
      },
      { passive: true },
    );
    window.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches.length === 1 && e.touches[0].clientY < finger - 12) request();
      },
      { passive: true },
    );
    window.addEventListener('keydown', (e) => {
      if (['End', 'PageDown', 'ArrowDown', ' '].includes(e.key) && !e.shiftKey) request();
    });
    document.addEventListener('visibilitychange', schedule);
  }

  return {
    station,
    begin,
    tick,
    active,
    atRest: () => state === 'flat',
    aim(pointer: Point | null) {
      if (!active()) return;
      hover = !!pointer && scene.over(pointer.x, pointer.y);
      schedule();
    },
    hit(target: Element, x: number, y: number) {
      if (active() && (scene.contains(target) || scene.over(x, y))) return station;
    },
  };
}
