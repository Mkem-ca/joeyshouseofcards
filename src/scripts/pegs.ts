import { bend, eye, keepInk, part, pivot } from './draw.ts';
import { curve, ease, type Point } from './poses.ts';
import { Player, type Station } from './player.ts';

const rest = {
  lx: 0, ly: 0, rx: 0, ry: 0, left: 0, right: 0,
  angle: 0, height: 1, width: 1, sink: 0, lever: 0, spring: 0,
  jaw: 1, mouth: 1, lift: 0, snap: 0, flash: 1,
};

function peg(svg: SVGSVGElement, schedule: () => void, inward: () => number) {
  const id = svg.firstElementChild!.id;
  const get = (key: string) => part(id + '-' + key);
  const mark = get('snap');
  const still = { ...rest, snap: Number(mark.getAttribute('opacity')) };
  const left = eye(id + '-left');
  const right = eye(id + '-right');
  const pupil = (side: string) => {
    const dot = get(side + '-pupil').firstElementChild!;
    const white = get(side + '-white').firstElementChild!;
    const offset = (attr: string) => Number(dot.getAttribute(attr)) - Number(white.getAttribute(attr));
    return { x: offset('cx'), y: offset('cy') };
  };
  const l = pupil('left'), r = pupil('right');
  const body = get('body'), lever = get('lever'), spring = get('spring'), mouth = get('mouth');
  const back = bend(get('back').firstElementChild!, (_, y) => ({
    x: [y < -50 ? 1 : 0], y: [y > 0 ? 1 : 0],
  }));
  keepInk(svg, '[stroke-width]');

  function draw(p: typeof rest) {
    pivot(body, 0, 4, 0, p.sink, p.angle, p.width, p.height);
    pivot(lever, -2, -29, 0, 0, p.lever, 1, 1);
    back(Math.max(0, p.lever) * 0.56, Math.min(0, p.jaw - 1) * 19);
    pivot(spring, 0, -32, 0, p.spring, -p.lever * 0.15, 1, 1 - 0.12 * p.spring);
    pivot(mouth, 0, 0, 0, p.lift, 0, p.mouth, p.jaw);
    left(p.lx, p.ly, p.left);
    right(p.rx, p.ry, p.right);
    mark.setAttribute('opacity', String(p.snap));
    pivot(mark, 0, 2, 0, 0, 0, p.flash, p.flash);
  }

  const open = get('open');
  function grip(angle: number, pull: number, jaw: number, blink: number, gap: number, snap: number, side: number) {
    const pose = look(1, side * 3.5, 5);
    draw({ ...pose, angle, lever: pull, left: blink, right: blink, jaw, snap, flash: 1.25 });
    open.setAttribute('opacity', gap ? '1' : '0');
    pivot(open, 0, 0, 0, 0, 0, 1, 0.45 + gap * 0.55);
  }

  function look(amount: number, x: number, y: number) {
    return {
      ...still,
      lx: (x + 0.8 - l.x) * amount, ly: (y - l.y) * amount,
      rx: (x - 0.8 - r.x) * amount, ry: (y - r.y) * amount,
    };
  }

  function wink(side: number, echo: boolean) {
    actor.play('idle', 720, (t) => {
      const gaze = echo ? curve(t, 181, 0, 262, 1, 508, 1, 720, 0) : curve(t, 0, 0, 74, 1, 294, 1, 435, 0);
      const p = look(gaze, side * 4, curve(t, 85, 1.3, 272, 0.65, 435, 1.17));
      const lid = curve(t - (echo ? 307 : 0), 73, 0, 128, 1, 164, 1, 224, 0);
      if (side > 0) p.right = lid;
      else p.left = lid;
      return p;
    });
  }

  let answering = false;
  function bite(side: number, echo: boolean) {
    answering = echo;
    actor.play('tap', 650, (time) => {
      const t = time - (echo ? 154 : 0);
      const cock = curve(t, 58, 0, 134, 1, 154, 0.93, 218, 0);
      const snap = curve(t, 157, 0, 218, 1, 230, 0.98, 292, 0);
      const rebound = curve(t, 228, 0, 370, 1, echo ? 496 : 650, 0);
      const watch = curve(t, 0, 0, 61, 1, 149, 1, 212, 0);
      const p = look(watch + rebound, side * (rebound ? 4 : 2.2), echo || rebound ? -1.3 : 5);
      p.angle = side * (echo ? -5 * cock + 6 * snap - 1.7 * rebound : -8 * cock + 5 * snap - 3 * rebound);
      p.sink = -2 * cock + snap;
      p.width = 1 + 0.02 * cock + (echo ? 0.09 : 0.11) * snap - 0.05 * rebound;
      p.height = 1 - 0.02 * cock - (echo ? 0.11 : 0.14) * snap + 0.04 * rebound;
      p.lever = side * curve(t, echo ? 12 : 53, 0, echo ? 64 : 134, echo ? -15 : -18, 205, 0, 240, 4, 322, -1.7, 411, 0);
      p.spring = curve(t, 80, 0, 153, -0.8, 225, 1.6, 283, -0.54, 376, 0);
      p.jaw = 1 + (echo ? 0.15 : 0.29) * cock - (echo ? 0.35 : 0.36) * snap;
      p.mouth = 1 - 0.05 * snap;
      p.lift = -2 * cock;
      p.left = p.right = curve(t, 160, 0, 211, 1, 244, 1, 296, 0);
      p.snap = curve(t, 10, still.snap, 110, 0, 190, 0, 218, 1, 249, 1, 298, 0, 390, 0, echo ? 496 : 635, still.snap);
      p.flash = curve(t, 179, 1, 199, 0.91, 230, 1.19, 302, 1);
      return p;
    });
  }

  let paperSide = 0;
  function near(t: number, eyes: Point, lean: Point, echo: boolean) {
    if (paperSide) {
      const side = paperSide;
      const p = look(ease(t / 60), side * 4, 4.4);
      p.angle = side * curve(t, 60, 0, 116, 2, 206, 10, 320, 6);
      p.lever = side * curve(t, 60, 0, 116, -7, 206, -12, 320, -6);
      p.jaw = curve(t, 60, 1, 116, 0.69, 206, 1.18, 320, 1);
      p.snap = 0;
      return p;
    }
    const x = Math.max(-1, Math.min(1, eyes.x / 26));
    const y = Math.max(-1, Math.min(1, (eyes.y + 17) / 35));
    const p = look(ease((t - (echo ? 57 : 0)) / 55), x * 4.03, y * (echo ? 2 : 4));
    const tilt = Math.max(-1, Math.min(1, (lean.x + inward() * 12) / 21));
    if (echo) {
      p.angle = tilt * curve(t, 116, 0, 205, 5, 328, 3);
    } else {
      p.angle = tilt * curve(t, 56, 0, 116, 5, 205, 9, 328, 7);
      p.lever = tilt * curve(t, 118, 0, 205, 4, 328, 0);
    }
    return p;
  }

  const actor = new Player(schedule, still, draw, near, 328, 135);
  const center = () => {
    const box = svg.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.width * 0.8, scale: box.width / 100 };
  };
  const hint = (side: number) => { paperSide = side; };
  const pending = () => answering && actor.action === 'tap' && actor.elapsed < 372;
  return { actor, grip, hint, view: svg, center, wink, bite, pending };
}

export function clothesline(schedule: () => void) {
  const three = matchMedia('(min-width: 700px)');
  const four = matchMedia('(min-width: 2080px)');
  const columns = () => four.matches ? 4 : three.matches ? 3 : 2;
  let hint = -1;
  let direction = 1;
  let pointerX: number | undefined;
  const views = document.querySelectorAll<SVGSVGElement>('.peg');
  const pegs = Array.from(views, (svg, i) => peg(svg, schedule, () => {
    const count = columns();
    if (i % count === 0) return i + 1 === views.length ? 0 : 1;
    return i % count === count - 1 || i + 1 === views.length ? -1 : 0;
  }));

  function neighbour(i: number, pointer = pointerX) {
    const count = columns();
    const first = i - i % count;
    const end = Math.min(pegs.length, first + count) - 1;
    const right = pointer === undefined ? Math.random() > 0.5 : pointer >= pegs[i].center().x;
    const side = i === first ? 1 : i === end || !right ? -1 : 1;
    return { side, other: end === first ? undefined : pegs[i + side] };
  }

  const stations: Station[] = pegs.map((peg, i) => ({
    actor: peg.actor,
    view: peg.view,
    idle() {
      const { side, other } = neighbour(i);
      peg.wink(side, false);
      if (other?.actor.visible && other.actor.action !== 'tap') other.wink(-side, true);
    },
    tap(x) {
      const { side, other } = neighbour(i, x);
      for (const p of pegs) {
        if (p.pending() || p.actor.action === 'idle') p.actor.release();
      }
      if (peg.actor.action === 'tap' && peg.actor.elapsed >= 218 && peg.actor.elapsed < 305) return;
      peg.bite(side, false);
      if (other?.actor.visible && other.actor.action !== 'tap') other.bite(-side, true);
    },
  }));

  function aim(pointer: Point | null) {
    pointerX = pointer?.x;
    const i = hint >= 0 || !pointer ? -1 : pegs.findIndex((peg) => {
      if (!peg.actor.visible) return false;
      const { x, y, scale } = peg.center();
      const dx = Math.max(0, Math.abs(pointer.x - x) - 20 * scale);
      const dy = Math.max(0, Math.abs(pointer.y - y + 28 * scale) - 43 * scale);
      return Math.hypot(dx, dy) <= 24;
    });
    const peer = i < 0 ? undefined : neighbour(i, pointer!.x).other;
    pegs.forEach((peg, index) => {
      peg.hint(index === hint ? direction : 0);
      if (index === hint) {
        peg.actor.aim({ x: direction * 28, y: 22 });
      } else if (pointer && (index === i || peg === peer) && peg.actor.visible) {
        const { x, y, scale } = peg.center();
        peg.actor.aim({ x: (pointer.x - x) / scale, y: (pointer.y - y) / scale }, peg === peer);
      } else {
        peg.actor.aim(null);
        if (i >= 0 && peg.actor.action === 'idle') peg.actor.release();
      }
    });
  }

  function hit(target: Element, x: number, y: number) {
    const i = pegs.findIndex((peg) => {
      if (peg.view.contains(target)) return true;
      if (!peg.actor.visible) return false;
      const center = peg.center();
      const above = center.y - y;
      return Math.abs(x - center.x) <= 22 && above >= 5 && above <= Math.max(49, 71 * center.scale);
    });
    return stations[i];
  }

  function tug(index: number, side: number) {
    hint = index;
    direction = side;
    aim(null);
  }
  return { stations, aim, hit, pegs, tug, columns };
}
