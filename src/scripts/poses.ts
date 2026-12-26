export type Actor = 'big' | 'little';
export type Point = { x: number; y: number };

export const rest = {
  x: 0, y: 0, angle: 0, width: 1, height: 1, sag: 0,
  lx: 0, ly: 0, rx: 0, ry: 0, left: 0, right: 0, brow: 0,
  smile: 1, jaw: 1, swing: 0, length: 1, breadth: 1, curl: 0,
  drop1: 0, drop2: 0, drop3: 0, drop4: 0,
  bubbleX: 491, bubbleY: 517, bubble: 0, pop: 0,
};

export type Pose = typeof rest;
export const channels = Object.keys(rest) as (keyof Pose)[];

export function ease(value: number) {
  const u = Math.min(1, Math.max(0, value));
  return u * u * (3 - 2 * u);
}

function tangent(a: number, b: number) {
  return a * b <= 0 ? 0 : 2 * a * b / (a + b);
}

export function curve(t: number, ...keys: number[]) {
  if (t <= keys[0]) return keys[1];
  const slope = (i: number) => (keys[i + 3] - keys[i + 1]) / (keys[i + 2] - keys[i]);
  for (let i = 0; i < keys.length - 2; i += 2) {
    if (t > keys[i + 2]) continue;
    const span = keys[i + 2] - keys[i];
    const u = (t - keys[i]) / span;
    const a = i === 0 ? 0 : tangent(slope(i - 2), slope(i));
    const b = i + 4 === keys.length ? 0 : tangent(slope(i), slope(i + 2));
    return keys[i + 1] + (keys[i + 3] - keys[i + 1]) * ease(u)
      + span * u * (1 - u) * (a * (1 - u) - b * u);
  }
  return keys[keys.length - 1];
}

function heavyEyelids(t: number): Pose {
  const sink = curve(t, 150, 0, 323, 1, 416, -0.5, 578, 0.09, 740, 0);
  const tip = curve(t, 195, 0, 339, 1, 447, -0.82, 610, 0.15, 740, 0);
  const look = curve(t, 0, 0, 160, 1, 320, 1, 421, 0.8, 625, 0);
  return {
    ...rest,
    x: Math.max(0, sink), y: sink * 5.5, width: 1 + sink * 0.04, height: 1 - sink * 0.065,
    sag: curve(t, 188, 0, 351, 4, 466, -2, 696, 0),
    lx: -8.28 * look, ly: curve(t, 0, 0, 160, 6.23, 305, 6, 410, -1.18, 588, 0),
    rx: 6.88 * look, ry: curve(t, 0, 0, 160, 3.52, 320, 3, 456, -5.32, 680, 0),
    left: curve(t, 188, 0, 252, 0.23, 309, 1, 345, 1, 410, 0),
    right: curve(t, 201, 0, 260, 0.2, 325, 1, 411, 1, 479, 0),
    brow: curve(t, 77, 0, 160, 7, 318, 20, 418, -2, 640, 0),
    length: 1 + 0.08 * tip, swing: -5 * tip, curl: -4 * sink,
  };
}

function tooClose(t: number): Pose {
  const flinch = curve(t, 350, 0, 520, 0.2, 610, 1, 769, -0.23, 990, 0);
  return {
    ...rest,
    y: curve(t, 320, 0, 520, 3, 606, 6, 765, -1.6, 990, 0),
    width: 1 + 0.08 * flinch, height: 1 - 0.1 * flinch,
    sag: curve(t, 542, 0, 639, -4, 822, 1, 990, 0),
    lx: curve(t, 0, 0, 91, -14, 170, -13.5, 520, -9.3, 600, -9, 798, 2, 990, 0),
    ly: curve(t, 0, 0, 170, -1.78, 520, -4.06, 600, -4, 761, 2, 990, 0),
    rx: curve(t, 0, 0, 103, -2.91, 520, 2.27, 600, 2.27, 824, 0),
    ry: curve(t, 0, 0, 170, -2.95, 520, -5.65, 600, -5, 764, 2, 990, 0),
    left: curve(t, 529, 0, 591, 1, 665, 1, 752, 0),
    right: curve(t, 541, 0, 605, 1, 647, 1, 731, 0),
    smile: 1 - 0.12 * flinch, jaw: 1 - 0.25 * flinch,
    bubbleX: curve(t, 170, 491, 344, 495, 520, 506, 551, 506, 990, 491),
    bubbleY: curve(t, 170, 517, 520, 492, 551, 492, 990, 517),
    bubble: curve(t, 112, 0, 170, 0.43, 520, 0.9, 533, 1.04, 552, 0),
    pop: curve(t, 545, 0, 590, 1, 620, 1, 690, 0),
  };
}

export function idle(actor: Actor, t: number) {
  return actor === 'big' ? heavyEyelids(t) : tooClose(t);
}

function pupils(actor: Actor, p: Point, weight: number) {
  const big = actor === 'big';
  const dx = p.x - (big ? 441 : 522);
  const dy = p.y - (big ? 240 : 575);
  const r = Math.max(big ? 54 : 35, Math.hypot(dx, dy));
  const x = dx / r, y = dy / r;
  const eye = (angle: number, side: number, w: number, h: number, cx: number, cy: number) => {
    const a = angle * Math.PI / 180;
    const u = 0.39 * (x * Math.cos(a) + y * Math.sin(a)) + side * 0.064;
    const v = 0.38 * (y * Math.cos(a) - x * Math.sin(a));
    const limit = Math.max(1, Math.hypot(u / 0.45, v / 0.39));
    return [(w * u / limit - cx) * weight, (h * v / limit - cy) * weight];
  };
  const [lx, ly] = big ? eye(-15, 1, 48, 57, 15, 16) : eye(-21, 1, 30, 38, 6, -10);
  const [rx, ry] = big ? eye(13, -1, 53, 68, -9, 23) : eye(17, -1, 37, 45, -13, -11);
  return { lx, ly, rx, ry };
}

export function approach(actor: Actor, t: number, eyes: Point, lean: Point, tip: Point): Pose {
  if (actor === 'big') {
    const side = Math.tanh((lean.x - 441) / 94);
    const taste = Math.tanh((tip.x - 441) / 94);
    const reach = curve(t, 62, 0, 138, 0.4, 249, 1, 365, 0.6);
    return {
      ...rest, ...pupils(actor, eyes, ease(t / 62)),
      x: side * reach * 10, y: -2 * reach, angle: side * reach * 3,
      width: curve(t, 138, 1, 249, 0.99, 365, 1),
      height: curve(t, 138, 1, 249, 1.02, 365, 1),
      sag: curve(t, 79, 0, 217, 3, 294, -1, 365, 0),
      swing: taste * curve(t, 78, 0, 138, -4, 249, -13, 365, -8),
      curl: side * curve(t, 62, 0, 150, -6, 265, 4, 365, 0),
      breadth: curve(t, 78, 1, 138, 0.98, 249, 0.96, 365, 1),
      length: curve(t, 78, 1, 138, 0.95, 249, 1.01, 365, 1),
    };
  }
  const hide = -Math.tanh((lean.x - 522) / 69);
  const tuck = curve(t, 60, 0, 140, 0.32, 229, 1, 345, 0.47);
  return {
    ...rest, ...pupils(actor, eyes, ease(t / 60)),
    x: 6 * tuck * hide, angle: hide * curve(t, 140, 0, 229, 2, 345, 2),
    y: curve(t, 60, 0, 140, 4, 229, 8, 345, 4),
    width: 1 + 0.08 * tuck, height: 1 - 0.15 * tuck,
    left: curve(t, 158, 0, 215, 1, 239, 1, 324, 0),
    sag: curve(t, 99, 0, 189, -3, 287, 1, 345, 0),
  };
}

export function raspberry(t: number, repeat: number | null): Pose {
  const echo = repeat === null ? 0 : curve(t - Math.max(380, repeat), 0, 0, 110, -9, 220, 3, 362, 0);
  const squeeze = curve(t, 67, 0, 125, 0.39, 240, 1, 260, 1, 374, -0.5, 583, 0.1, 737, -0.025, 880, 0);
  const lips = curve(t, 133, 0, 260, 1, 364, 0);
  return {
    ...rest,
    x: curve(t, 260, 0, 378, -4, 585, 0.8, 790, 0),
    y: curve(t, 65, 0, 125, 3, 260, 4, 378, -7, 583, 1, 880, 0),
    angle: curve(t, 264, 0, 378, -5, 561, 0.4, 742, 0),
    width: curve(t, 68, 1, 125, 1.05, 260, 1.12, 378, 0.96, 583, 1.02, 760, 0.997, 880, 1),
    height: 1 - 0.2 * squeeze, smile: 1 - 0.17 * lips, jaw: 1 + 0.04 * lips,
    lx: curve(t, 0, 0, 64, -10.68, 249, -10.68, 365, -20.76, 583, -8.28, 825, 0),
    ly: curve(t, 0, 0, 80, 2.24, 378, 0.53, 583, 3.38, 822, 0),
    rx: curve(t, 0, 0, 69, 4.23, 249, 4.23, 369, -6.9, 583, 6.88, 825, 0),
    ry: curve(t, 0, 0, 80, -1.24, 378, -3.28, 583, 0.12, 822, 0),
    left: curve(t, 149, 0, 214, 1, 276, 1, 340, 0),
    right: curve(t, 161, 0, 223, 1, 281, 1, 349, 0),
    brow: curve(t, 59, 0, 125, 12, 260, 28, 357, -6, 533, 2, 699, 0),
    length: curve(t, 55, 1, 125, 0.56, 241, 0.27, 260, 0.27, 320, 0.78, 378, 1.22, 521, 0.97, 639, 1.03, 880, 1),
    breadth: curve(t, 125, 1, 260, 1.24, 378, 0.93, 583, 1.01, 880, 1),
    swing: curve(t, 51, 0, 125, -14, 260, 8, 378, 31, 424, 29, 583, -14, 742, 4, 880, 0) + echo,
    curl: curve(t, 56, 0, 128, -8, 251, 4, 327, -12, 389, 18, 537, 14, 617, -9, 749, 3, 880, 0),
    sag: curve(t, 88, 0, 166, 4, 272, -4, 371, 6, 480, -3, 640, 1, 840, 0),
    drop1: curve(t, 289, 0, 378, 25, 410, 27, 583, 0),
    drop2: curve(t, 304, 0, 378, 32, 396, 33, 565, 0),
    drop3: curve(t, 316, 0, 378, 17, 432, 21, 575, 0),
    drop4: curve(t, 294, 0, 378, 38, 430, 39, 583, 9, 685, 0),
  };
}

export function jump(t: number): Pose {
  const flight = (t - 195) / 200;
  const lift = flight < 0 ? curve(t, 65, 0, 165, 6, 195, 0)
    : flight < 2 ? -73 * flight * (2 - flight)
    : curve(t, 595, 0, 616, 5, 650, 4, 748, -7, 845, 2, 965, 0);
  const smile = curve(t, 208, 0, 350, 1, 441, 1, 594, 0);
  return {
    ...rest,
    x: curve(t, 68, 0, 165, -2, 395, -4, 616, 2, 748, 0, 850, -0.5, 965, 0),
    y: lift, angle: curve(t, 176, 0, 395, -5, 589, 0, 748, 1, 965, 0),
    width: curve(t, 65, 1, 165, 1.18, 194, 1.08, 260, 0.81, 395, 0.83, 570, 0.9, 616, 1.23, 748, 0.98, 845, 1.045, 965, 1),
    height: curve(t, 65, 1, 165, 0.58, 195, 0.91, 254, 1.17, 395, 1.07, 560, 1.13, 616, 0.61, 748, 1.04, 845, 0.95, 965, 1),
    sag: curve(t, 92, 0, 165, -3, 223, 13, 396, 2, 543, 11, 618, -6, 727, 4, 841, -1, 965, 0),
    smile: 1 - 0.19 * smile, jaw: 1 + 0.35 * smile,
    left: curve(t, 85, 0, 153, 1, 186, 1, 245, 0, 545, 0, 610, 1, 654, 1, 720, 0),
    right: curve(t, 95, 0, 160, 1, 194, 1, 252, 0, 554, 0, 615, 1, 647, 1, 709, 0),
    lx: curve(t, 0, 0, 63, -3.3, 165, -3.3, 395, -7.5, 539, -2, 748, -8.1, 956, 0),
    ly: curve(t, 0, 0, 65, -6.34, 220, -6.34, 395, -3.68, 540, 19, 650, 19, 748, -1.4, 956, 0),
    rx: curve(t, 0, 0, 63, 9.67, 165, 9.67, 395, 4.49, 539, 11, 748, 3.75, 956, 0),
    ry: curve(t, 0, 0, 65, -8.35, 220, -8.35, 395, -5.2, 540, 23, 650, 23, 748, -2.5, 956, 0),
    pop: curve(t, 585, 0, 616, 1, 649, 1, 719, 0),
  };
}
