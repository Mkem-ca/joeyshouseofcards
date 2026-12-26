import { eye, gaze, keepInk, move, part, pivot, skin, tongue, translate } from './draw.ts';
import { curve, ease, type Point } from './poses.ts';
import { local, Player, type Station } from './player.ts';

const rest = {
  blx: 7.08, bly: -4.03, brx: 25.96, bry: -8.72, bleft: 0, bright: 0,
  slx: -13.8, sly: 2.78, srx: -3.28, sry: 2.45, sleft: 0, sright: 0,
  bx: 0, by: 0, ba: 0, width: 1, height: 1, brow: 0,
  swing: 24, breadth: 1, length: 0.82, curl: 0, sag: 0,
  drop1: 0, drop2: 0, drop3: 0, drop4: 0,
  sx: 0, sy: 0, sa: 0, sw: 1, sh: 1, tail: 0,
  hx: 447, hy: 143, turn: 13, size: 0.83, flash: 1, orbit: 0,
};

function wink(t: number) {
  const p = { ...rest };
  const check = curve(t, 0, 0, 78, 1, 235, 1, 365, 0);
  p.blx -= 0.96 * check;
  p.bly += -28.5 * check + curve(t, 502, 0, 705, 1.71, 1030, 0);
  p.brx += -3.18 * check + curve(t, 285, 0, 477, -0.53, 705, -1.59, 1030, 0);
  p.bry += -34 * check + curve(t, 502, 0, 705, 2.04, 1030, 0);
  p.bleft = curve(t, 408, 0, 477, 1, 535, 1, 600, 0);
  p.brow = curve(t, 82, 0, 231, -4, 491, 4, 651, -1, 836, 0);
  const follow = curve(t, 240, 0, 385, 1, 486, 1, 665, 0.21, 705, 0.2, 975, 0);
  p.slx += 4.2 * follow;
  p.sly -= 6.08 * follow;
  p.srx += 5.18 * follow;
  p.sry -= 7.2 * follow;
  p.sright = curve(t, 641, 0, 705, 1, 776, 1, 846, 0);
  p.hx = curve(t, 77, 447, 220, 446, 477, 445, 705, 449, 1090, 447);
  p.hy = curve(t, 77, 143, 220, 133, 477, 122, 705, 141, 801, 145, 1090, 143);
  p.turn = curve(t, 77, 13, 220, 8, 477, 4, 705, 16, 1090, 13);
  p.size = curve(t, 77, 0.83, 220, 0.82, 477, 0.82, 705, 0.83);
  p.flash = curve(t, 358, 1, 501, 1.3, 673, 0.96, 907, 1);
  p.curl = curve(t, 349, 0, 520, -4, 729, 2, 1010, 0);
  return p;
}

function read(t: number, eyes: Point, lean: Point) {
  const p = { ...rest };
  const direction = (x: number, y: number) => {
    const dx = eyes.x - x, dy = eyes.y - y;
    const distance = Math.max(58, Math.hypot(dx, dy));
    return { x: dx / distance, y: dy / distance };
  };
  const big = direction(264, 161), small = direction(458, 266);
  const first = ease(t / 73);
  const second = ease((t - 26) / 83);
  p.blx += (big.x * 21 - 15 - p.blx) * first;
  p.bly += (big.y * 23 - 16 - p.bly) * first;
  p.brx += (big.x * 23 + 9 - p.brx) * first;
  p.bry += (big.y * 27 - 23 - p.bry) * first;
  p.slx += (small.x * 13 - 6 - p.slx) * second;
  p.sly += (small.y * 15 + 10 - p.sly) * second;
  p.srx += (small.x * 16 + 13 - p.srx) * second;
  p.sry += (small.y * 18 + 11 - p.sry) * second;
  const side = Math.min(1, Math.max(-1, (lean.x - 352) / 125));
  p.bx = side * curve(t, 74, 0, 145, 6, 278, 9, 402, 5);
  p.by = curve(t, 74, 0, 145, 1, 278, 0);
  p.ba = side * curve(t, 74, 0, 145, 2, 278, 4, 402, 2);
  p.sx = side * curve(t, 145, 0, 278, 8, 402, 4);
  p.sa = side * curve(t, 145, 0, 278, 5, 402, 3);
  p.hx += side * curve(t, 76, 0, 145, 6, 278, 12, 402, 8);
  p.hy -= curve(t, 76, 0, 145, 7, 278, 15, 402, 8);
  p.turn += side * curve(t, 76, 0, 145, 7, 278, 13, 402, 8);
  p.size += curve(t, 76, 0, 145, 0.01, 278, 0.02, 402, 0.01);
  p.swing -= side * curve(t, 120, 0, 324, 2, 402, 0);
  p.curl = side * curve(t, 121, 0, 281, 5, 402, 1);
  return p;
}

function toss(t: number, reversed: boolean) {
  const p = { ...rest };
  const up = curve(t, 0, 0, 80, 1, 198, 1, 458, 1.267, 546, 1.2, 724, -0.044, 775, -0.044);
  const inward = curve(t, 207, 0, 458, 1, 560, 0.91, 724, 0);
  p.blx -= 6.24 * inward;
  p.bly -= 25.65 * up;
  p.brx -= 9.01 * inward;
  p.bry -= 30.6 * up;
  p.bleft = curve(t, 649, 0, 715, 1, 776, 1, 851, 0);
  p.bright = curve(t, 674, 0, 724, 1, 763, 1, 831, 0);
  const scent = curve(t, 0, 0, 80, 1, 198, 1, 458, 0.476, 544, 0.4, 724, 0.048, 783, 0.048);
  const track = curve(t, 0, 0, 80, 1, 198, 1, 458, 0.905, 550, 0.82, 724, 0);
  p.slx += 6.3 * scent;
  p.sly -= 7.98 * track;
  p.srx += 7.77 * scent;
  p.sry -= 9.45 * track;
  p.sleft = curve(t, 656, 0, 721, 1, 767, 1, 828, 0);

  const big = t - (reversed ? 60 : 0);
  const small = t - (reversed ? 0 : 60);
  const glance = curve(big, 783, 0, 867, 1, 971, 0.49, 1200, 0);
  p.bly -= 5.8 * glance;
  p.bry -= 6.9 * glance;
  p.brx -= 2.15 * glance;
  const reply = curve(small, 783, 0, 847, 1, 970, 0.49, 1200, 0);
  p.sly -= 6.2 * reply;
  p.sry -= 7.35 * reply;
  p.slx += 1.2 * reply;
  p.srx += 1.48 * reply;
  const settle = ease((t - 1080) / 180);
  p.bly -= 25.65 * 0.044 * settle;
  p.bry -= 30.6 * 0.044 * settle;
  p.slx -= 6.3 * 0.048 * settle;
  p.srx -= 7.77 * 0.048 * settle;

  const crouch = curve(t, 80, 0, 198, 1, 338, 0);
  const bump = curve(t, 613, 0, 724, 1, 754, 0.94, 886, 0);
  p.width += 0.05 * crouch + 0.04 * bump;
  p.height += -0.13 * crouch - 0.09 * bump + curve(t, 269, 0, 400, 0.028, 458, 0.02, 618, 0, 798, 0, 911, 0.016, 1044, 0);
  p.by = 4 * bump;
  p.brow = curve(t, 56, 0, 204, -7, 427, -3, 722, 8, 884, -3, 1066, 0);
  p.sag = curve(t, 139, 0, 257, 6, 392, -2, 561, 0, 688, 0, 789, 8, 952, -2, 1162, 0);
  const drip = (lag: number) => curve(t - lag, 135, 0, 242, 9, 470, 0, 647, 0, 760, 13, 952, 1, 1123, 0);
  p.drop1 = drip(19);
  p.drop2 = drip(64) * 0.7;
  p.drop3 = drip(0);
  p.drop4 = drip(37) * 1.2;
  p.swing = curve(t, 99, 24, 255, 29, 497, 23, 573, 24, 724, 9, 776, 8, 923, 27, 1051, 23, 1260, 24);
  p.length = curve(
    t, 100, 0.82, 244, 0.86, 455, 0.82, 568, 0.82, 724, 0.67, 781, 0.66, 928, 0.84, 1092, 0.81,
    1260, 0.82,
  );
  p.breadth -= 0.05 * bump;
  p.curl = curve(t, 173, 0, 256, -6, 367, 3, 584, 0, 715, -12, 814, 8, 959, -4, 1151, 0);

  p.sx = curve(t, 198, 0, 458, -8, 724, 1, 968, 0);
  p.sy = curve(t, 80, 0, 198, 3, 237, 2, 327, -21, 458, -29, 538, -26, 687, 0, 724, 2, 849, -4, 970, 0);
  p.sa = curve(t, 198, 0, 458, -9, 571, -7, 724, 0, 869, 2, 971, 0);
  p.sw = curve(t, 80, 1, 198, 1.1, 310, 0.89, 458, 0.92, 593, 0.96, 724, 1.12, 868, 0.98, 971, 1);
  p.sh = curve(t, 80, 1, 198, 0.78, 308, 1.14, 458, 1.08, 592, 1.04, 724, 0.8, 868, 1.045, 971, 1);
  p.tail = curve(t, 145, 0, 244, 3, 341, 12, 482, 8, 676, -4, 778, 4, 970, 0);

  p.hx = curve(
    t, 80, 447, 198, 459, 257, 459, 327, 440, 458, 394, 594, 412, 651, 406, 724, 390, 814, 417,
    971, 454, 1112, 449, 1260, 447,
  );
  p.hy = curve(
    t, 80, 143, 198, 178, 250, 190, 281, 163, 333, 119, 395, 88, 458, 78, 593, 114, 680, 187,
    724, 226, 772, 198, 852, 154, 971, 129, 1108, 146, 1260, 143,
  );
  p.turn = curve(t, 80, 13, 198, 18, 252, 20, 458, -19, 572, -22, 724, -12, 891, 19, 971, 21, 1162, 12, 1260, 13);
  p.size = curve(
    t, 80, 0.83, 198, 0.7, 253, 0.69, 340, 0.84, 458, 0.96, 569, 0.92, 688, 0.76, 724, 0.68,
    824, 0.84, 971, 0.86, 1108, 0.81, 1260, 0.83,
  );
  p.flash = curve(
    t, 83, 1, 188, 0.72, 274, 1.33, 362, 0.7, 458, 0.88, 641, 0.68, 748, 1.35, 912, 0.88,
    1050, 1.09, 1260, 1,
  );
  p.orbit = curve(t, 199, 0, 333, 44, 458, 93, 561, 95, 724, 59, 876, 18, 1002, 0);
  return p;
}
export function binder(schedule: () => void) {
  const big = part('album-big-body'), little = part('album-little-body');
  const svg = big.closest('svg')!;
  const look = gaze('album-big');
  const sl = eye('album-little-left'), sr = eye('album-little-right');
  const brow = part('album-big-brows');
  const bigSkin = skin('big', 'album-'), littleSkin = skin('little', 'album-');
  const lick = tongue('album-');
  const heart = part('album-heart'), flash = part('album-heart-flash');
  keepInk(svg, '#album-big-body [stroke-width]');
  keepInk(svg, '#album-little-body [stroke-width]', 1.04);

  function draw(p: typeof rest) {
    pivot(big, 389, 375, p.bx, p.by, p.ba, p.width, p.height);
    look.left(p.blx, p.bly, p.bleft);
    look.right(p.brx, p.bry, p.bright);
    move(brow, translate(0, 6 + p.brow));
    bigSkin(p);
    lick(p);
    pivot(little, 541, 658, p.sx, p.sy, p.sa, p.sw, p.sh);
    sl(p.slx, p.sly, p.sleft);
    sr(p.srx, p.sry, p.sright);
    littleSkin({ ...p, width: p.sw, sag: p.tail });
    move(heart, translate(p.hx, p.hy) + ' rotate(' + p.turn + ') scale(' + p.size + ')');
    move(flash, translate(p.hx, p.hy) + ' rotate(' + p.orbit + ') ' + translate(-6, -56)
      + ' rotate(74) scale(' + 0.53 * p.flash + ')');
  }

  const actor = new Player(schedule, rest, draw, read, 402, 185);
  let reversed = false;
  const station: Station = {
    actor, view: part('album-window'),
    idle() {
      actor.play('idle', 1090, wink);
    },
    tap() {
      if (actor.action === 'tap') {
        if (actor.elapsed < 783) reversed = true;
        return;
      }
      reversed = false;
      actor.play('tap', 1260, (t) => toss(t, reversed));
    },
  };

  function aim(pointer: Point | null) {
    const at = actor.visible && pointer && local(svg, pointer);
    const close = at && (at.near(263, 177, 96, 91) || at.near(206, 312, 167, 46)
      || at.near(461, 276, 78, 60) || at.near(447, 143, 40, 40) || at.near(565, 312, 39, 23));
    actor.aim(close ? at : null);
  }

  function hit(target: Element, x: number, y: number) {
    if (big.contains(target) || little.contains(target) || heart.contains(target)) return station;
    const at = actor.visible && local(svg, { x, y });
    if (at && (at.on(263, 166) || at.on(456, 267) || at.on(447, 143))) return station;
  }

  function dive(t: number) {
    const down = curve(t, 0, 0, 75, 1, 230, 1, 425, 0);
    const shut = curve(t, 92, 0, 170, 1, 196, 1, 268, 0, 409, 1);
    draw({
      ...rest, blx: 7 - 11 * down, brx: 26 - 27 * down, bly: 21 * down - 4, bry: 32 * down - 9,
      slx: -13 + 12 * down, srx: -3 + 5 * down, sly: 13 * down + 3, sry: 12 * down + 2,
      sleft: shut, sright: shut, bleft: shut, bright: shut, tail: -24 * down,
      length: curve(t, 0, 0.82, 150, 0.37, 267, 1.03, 428, 0.31),
      swing: curve(t, 0, 24, 155, -33, 293, -124, 428, -11),
      hx: curve(t, 0, 447, 180, 477, 244, 468, 428, 361),
      hy: curve(t, 0, 143, 60, 119, 180, 197, 320, 288, 428, 483),
      turn: curve(t, 0, 13, 233, 24, 428, -12), size: curve(t, 0, 0.83, 222, 0.91, 428, 0.59),
    });
  }

  return { station, aim, hit, look, dive };
}
