import { bend, eye, keepInk, move, part, pivot, translate } from './draw.ts';
import { curve, ease, type Point } from './poses.ts';
import { local, Player, type Station } from './player.ts';

const rest = {
  x: 0, y: 0, tilt: 0, w: 1, h: 1, lx: 0, ly: 0, rx: 0, ry: 0, left: 0, right: 0,
  swing: 0, length: 1, curl: 0, brow: 0, surface: 2520, ripple: 0, spread: 1,
  bubble: 0, bubbleSeed: 1,
};

function watch(t: number) {
  const p = { ...rest };
  p.lx = curve(t, 0, 0, 72, -21.24, 161, -21.24, 435, -19.64, 710, -15.16, 851, -11, 1015, 0);
  p.ly = curve(t, 0, 0, 76, 14.46, 161, 14.46, 435, 5.88, 710, -6.99, 851, -6, 1015, 0);
  p.rx = curve(t, 0, 0, 72, -21.18, 161, -21.18, 435, -20.85, 710, -16.23, 851, -11, 1015, 0);
  p.ry = curve(t, 0, 0, 76, 16.3, 161, 16.3, 435, 6.4, 710, -8.45, 851, -6, 1015, 0);
  p.left = curve(t, 648, 0, 710, 1, 771, 1, 834, 0);
  p.x = curve(t, 161, 0, 435, -7, 710, -8, 802, -8, 1120, 0);
  p.y = curve(t, 161, 0, 435, 2, 710, 0, 785, 2, 1120, 0);
  p.tilt = curve(t, 161, 0, 435, -3, 710, -4, 815, -4, 1120, 0);
  p.brow = curve(t, 62, 0, 210, -3, 592, -2, 710, 4, 918, 0);
  p.curl = curve(t, 291, 0, 530, 4, 747, 1, 963, -2, 1120, 0);
  p.bubbleSeed = curve(t, 7, 1, 92, 0, 820, 0, 1030, 1);
  p.bubble = curve(t, 92, 0, 161, 0.8, 435, 1.4, 592, 1.22, 710, 0.7, 795, 0);
  return p;
}

function hello(t: number, eyes: Point, lean: Point) {
  const p = { ...rest };
  const dx = eyes.x - 389, dy = eyes.y - 2370;
  const radius = Math.max(43, Math.hypot(dx, dy));
  const look = ease(t / 64);
  const down = curve(t, 0, 0.38, 148, 0.39, 238, 0.36, 380, 0.34);
  p.lx = (dx / radius * 13.6 - 11) * look;
  p.ly = (dy / radius * 39 * down + 9) * look;
  p.rx = (dx / radius * 14 - 6) * look;
  p.ry = (dy / radius * 45 * down + 10) * look;
  const turn = ease((415 - lean.x) / 33);
  p.x = turn * curve(t, 67, 0, 148, -5, 238, -14, 380, -9);
  p.y = turn * curve(t, 67, 0, 148, 2, 238, 3, 380, 1);
  p.h -= turn * curve(t, 90, 0, 238, 0.02, 380, 0);
  p.tilt = turn * curve(t, 67, 0, 148, -3, 238, -6, 380, -4);
  p.swing = turn * curve(t, 148, 0, 238, 13, 380, 7);
  p.curl = turn * curve(t, 173, 0, 281, -5, 380, -1);
  return p;
}

function dive(t: number) {
  const p = { ...rest };
  p.lx = curve(t, 0, 0, 75, -8.12, 204, -8.12, 393, -11, 650, -11, 829, -5.88, 1008, 0);
  p.ly = curve(t, 0, 0, 75, 24.99, 204, 24.99, 393, -3.48, 650, -3.48, 829, 0.03, 1008, 0);
  p.rx = curve(t, 0, 0, 75, -8.97, 204, -8.97, 393, -11.94, 650, -11.94, 829, -6.66, 1008, 0);
  p.ry = curve(t, 0, 0, 75, 28.45, 204, 28.45, 393, -4.4, 650, -4.4, 829, -0.35, 1008, 0);
  p.left = curve(t, 135, 0, 196, 1, 471, 1, 540, 0);
  p.right = curve(t, 149, 0, 204, 1, 459, 1, 526, 0);
  p.x = curve(t, 75, 0, 204, -6, 320, -8, 650, -8, 829, 0);
  p.y = curve(t, 75, 0, 204, 16, 320, 22, 451, 22, 552, -5, 650, -14, 829, 4, 973, -1, 1080, 0);
  p.w = curve(t, 75, 1, 204, 1.1, 326, 0.96, 451, 0.96, 552, 0.89, 650, 0.92, 829, 1.03, 996, 0.998, 1080, 1);
  p.h = curve(t, 75, 1, 204, 0.57, 320, 0.42, 451, 0.42, 544, 1, 650, 1.12, 829, 0.92, 976, 1.014, 1080, 1);
  p.brow = curve(t, 60, 0, 204, 3, 498, -5, 654, -2, 842, 3, 1010, 0);
  p.surface = curve(t, 183, 2520, 250, 2439, 325, 2383, 450, 2383, 509, 2434, 582, 2520);
  p.ripple = curve(t, 210, 0, 288, 1, 353, 0.8, 413, 0, 453, 0, 504, 1, 590, 0);
  p.spread = curve(t, 210, 0.64, 413, 1.42, 444, 0.76, 590, 1.5);
  p.length = curve(t, 87, 1, 204, 0.52, 298, 0.4, 470, 0.4, 650, 1.23, 705, 1.26, 830, 1, 918, 1.05, 1080, 1);
  p.swing = curve(t, 476, 0, 650, -6, 735, -9, 855, 3, 1080, 0);
  p.curl = curve(t, 125, 0, 219, 4, 464, 0, 581, -7, 734, 5, 930, -2, 1080, 0);
  p.bubbleSeed = curve(t, 197, 1, 287, 0, 728, 0, 829, 1);
  p.bubble = curve(t, 291, 0, 425, 1.4, 650, 0.9, 735, 0);
  return p;
}

export function sill(schedule: () => void) {
  const face = part('peek-face');
  const svg = face.closest('svg')!;
  const left = eye('peek-left'), right = eye('peek-right');
  const brow = part('peek-brows'), tongue = part('peek-tongue');
  const curveTip = Array.from(tongue.querySelectorAll('path'), (path) =>
    bend(path, (_, y) => ({ x: [ease((y - 2444) / 31)] })));
  const shine = tongue.querySelector('ellipse')!;
  const surface = part('peek-surface'), ripple = part('peek-ripple');
  const bubble = part('peek-float'), seed = part('peek-bubble-2');
  let bubbleX = 304, bubbleY = 2392;
  keepInk(svg, '#peek-face [stroke-width]');

  function draw(p: typeof rest) {
    pivot(face, 389, 2420, p.x, p.y, p.tilt, p.w, p.h);
    left(p.lx, p.ly, p.left);
    right(p.rx, p.ry, p.right);
    move(brow, translate(0, p.brow));
    pivot(tongue, 405, 2441, 0, 0, p.swing, 1 - (p.length - 1) * 0.35, p.length);
    curveTip.forEach((update) => update(p.curl));
    move(shine, translate(p.curl * ease(12 / 31), 0) + ' rotate(-16 428 2456)');
    move(surface, translate(0, p.surface - 2520));
    ripple.setAttribute('opacity', String(p.ripple));
    pivot(ripple, 384, 2400, 0, p.surface - 2400, 0, p.spread, p.ripple);
    pivot(seed, 252, 2353, 0, 0, 0, p.bubbleSeed, p.bubbleSeed);
    bubble.setAttribute('opacity', p.bubble > 0 ? '1' : '0');
    if (p.bubble > 0) pivot(bubble, 252, 2353, bubbleX - 252, bubbleY - 2353, 0, p.bubble, p.bubble);
  }

  const actor = new Player(schedule, rest, draw, hello, 380, 170);
  const station: Station = {
    actor, view: part('peek-window'),
    idle() {
      actor.play('idle', 1120, (t) => {
        const p = watch(t);
        bubbleX = curve(t, 92, 307, 161, 304, 435, 285, 710, 272, 795, 268);
        bubbleY = curve(t, 92, 2396, 161, 2392, 435, 2368, 710, 2328, 795, 2317);
        return p;
      });
    },
    tap() {
      if (actor.action === 'tap' && actor.elapsed < 540) return;
      actor.play('tap', 1080, (t) => {
        const p = dive(t);
        if (p.bubble > 0) {
          bubbleX = curve(t, 291, 368, 425, 355, 650, 320, 735, 311);
          bubbleY = curve(t, 291, 2392, 425, 2361, 650, 2322, 735, 2306);
        }
        return p;
      });
    },
  };

  function aim(pointer: Point | null) {
    const at = actor.visible && pointer && local(svg, pointer);
    const close = at && (at.near(386, 2370, 66, 42) || at.near(409, 2439, 40, 36));
    actor.aim(close ? at : null);
  }

  function hit(target: Element, x: number, y: number) {
    if (face.contains(target)) return station;
    const at = actor.visible && local(svg, { x, y });
    if (at && at.on(387, 2370)) return station;
  }

  return { station, aim, hit };
}
