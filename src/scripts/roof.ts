import { eye, gaze, move, part, pivot, translate } from './draw.ts';
import { fade, show } from './inking.ts';
import { curve, ease } from './poses.ts';

export type Beat = 'rise' | 'build' | 'hold' | 'fall' | 'flat' | 'again';

const poses = [
  [
    [0.76, 0.26, -0.26, 0.76, 300, 104],
    [0.78, -0.18, 0.18, 0.78, 385, 126],
    [533, 113, 0.56, 14],
    [207, 246, 0.5, 5, 0.2],
    [650, 248, 0.49, 10, 0.2],
  ],
  [
    [0.9, 0.17, -0.07, 1, 274, 65],
    [0.95, -0.1, 0.18, 0.09, 479, 243],
    [644, 148, 0.56, 12],
    [162, 143, 0.76, 1, 1],
    [660, 182, 0.82, -5, 1],
  ],
  [
    [0.97, 0.16, -0.43, 1, 378, 64],
    [0.96, -0.25, 0.1, 1, 471, 80],
    [625, 133, 0.58, 19],
    [167, 162, 0.74, -6, 0.87],
    [669, 160, 0.83, -18, 1],
  ],
  [
    [0.97, 0.16, -0.43, 1, 378, 64],
    [0.97, 0.16, 0.59, 0.94, 378, 64],
    [572, 45, 0.62, 28],
    [168, 143, 0.77, -5, 1],
    [694, 153, 0.8, -9, 1],
  ],
  [
    [0.97, 0.16, -0.43, 1, 378, 64],
    [0.97, 0.16, 0.59, 0.94, 378, 64],
    [460, 41, 0.72, -12],
    [174, 143, 0.79, -6, 1],
    [692, 174, 0.84, -10, 1],
  ],
  [
    [0.97, 0.16, -0.64, 0.88, 350, 88],
    [0.97, 0.16, 0.92, 0.8, 350, 88],
    [434, 73, 0.79, -14],
    [163, 153, 0.76, 5, 0.94],
    [706, 184, 0.85, 9, 0.86],
  ],
  [
    [0.93, 0.18, -0.7, 0.32, 311, 180],
    [0.96, 0.12, 0.93, 0.42, 431, 154],
    [405, 33, 0.61, 10],
    [147, 125, 0.78, -14, 1],
    [720, 142, 0.82, 22, 1],
  ],
  [
    [0.91, 0.13, -0.66, 0.19, 321, 226],
    [0.96, -0.18, 0.69, 0.19, 421, 254],
    [533, 74, 0.58, 28],
    [158, 198, 0.82, 1, 0.59],
    [685, 210, 0.98, 0, 0.51],
  ],
  [
    [0.87, 0.13, -0.59, 0.19, 321, 223],
    [0.96, -0.18, 0.62, 0.2, 422, 248],
    [648, 111, 0.74, -10],
    [160, 168, 0.8, -5, 0.87],
    [664, 188, 0.84, 4, 0.94],
  ],
  [
    [0.87, 0.13, -0.59, 0.19, 321, 223],
    [0.96, -0.18, 0.62, 0.2, 422, 248],
    [634, 163, 0.77, 8],
    [152, 173, 0.76, -2, 0.78],
    [661, 217, 1.09, 8, 0.48],
  ],
  [
    [0.94, 0.31, -0.64, 0.75, 350, 71],
    [0.83, -0.43, 0.58, 0.82, 379, 140],
    [515, 29, 0.69, 21],
    [153, 133, 0.8, -7, 1],
    [638, 132, 0.85, -8, 1.04],
  ],
];

function reel(...keys: [number, number][]) {
  const channels = poses[0].map((group, i) => group.map((_, j) => keys.flatMap(([at, k]) => [at, poses[k][i][j]])));
  return (t: number) => channels.map((group) => group.map((path) => curve(t, ...path)));
}

const clips = {
  rise: reel([0, 0], [217, 0], [404, 1]),
  build: reel([0, 1], [347, 2], [684, 3], [1100, 4]),
  hold: reel([0, 4]),
  fall: reel([0, 4], [140, 5], [266, 6], [446, 7], [816, 8]),
  flat: reel([0, 8]),
  again: reel([0, 8], [170, 9], [461, 10], [925, 4]),
};

export function roof() {
  const stage = part('at-the-bottom');
  const screen = stage.closest('svg')!;
  const big = part('foot-big-seat'),
    little = part('end'),
    tongue = part('tongue-over-spade');
  const look = gaze('foot-big');
  const left = eye('end-little-left'),
    right = eye('end-little-right');
  const flag = part('flag-heart');
  const cards = [part('roof-spade'), part('roof-heart')];
  const hit = [big, little, tongue, flag];
  let heads = [
    [0, 0],
    [0, 0],
  ];
  screen.dataset.live = '';
  show(stage, false);

  function draw(beat: Beat, t: number, trick = 0, attention = 0, idle = 0) {
    const rise = beat === 'rise',
      build = beat === 'build',
      hold = beat === 'hold';
    const fall = beat === 'fall',
      flat = beat === 'flat',
      again = beat === 'again';
    const [spade, heart, stone, b, s] = clips[beat](t);
    const peek = rise ? ease((t - 220) / 137) : 1;
    const paper = rise ? ease((t - 55) / 158) : 1;
    const shiver = hold ? 2 * Math.sin((t * Math.PI) / 54) * Math.sin((Math.PI * t) / 740) : 0;
    const bump = fall ? curve(t, 315, 0, 446, 1, 522, -0.44, 636, 0.12, 798, 0) : 0;
    const blink = rise
      ? 1 - ease((t - 267) / 64)
      : fall
        ? curve(t, 334, 0, 403, 1, 504, 1, 592, 0)
        : again
          ? curve(t, 67, 0, 127, 1, 225, 1, 309, 0)
          : 0;
    const carry = flat ? 1 : again ? 1 - ease(t / 120) : 0;
    const wobble = trick === 1 ? carry * curve(idle, 25, 0, 180, -7, 390, 56, 565, 0, 657, 9, 790, 0) : 0;
    const lick = trick === 2 ? carry * curve(idle, 45, 0, 184, -0.14, 353, 1, 539, 0.88, 697, -0.04, 910, 0) : 0;
    const wink = trick ? carry * curve(idle, 461, 0, 549, 1, 601, 1, 725, 0) : 0;
    const lean = carry * attention * 4;
    const brace = build ? ease((t - 433) / 224) : again ? ease((t - 637) / 248) : fall ? 1 - ease(t / 101) : +hold;
    const lock = build ? ease((t - 174) / 173) : again ? ease((t - 524) / 324) : fall ? 1 - ease(t / 84) : +hold;
    const tease = rise || build ? 0 : fall ? ease((t - 510) / 178) : flat ? 1 : again ? 1 - ease(t / 93) : 0;

    fade(
      'roof-halo',
      build ? ease((t - 415) / 225) : again ? ease((t - 496) / 318) : hold ? 1 : fall ? 1 - ease((t - 140) / 115) : 0,
    );
    const sparks = hold ? 1 : build ? ease((t - 934) / 149) : again ? ease((t - 765) / 144) : fall ? 1 - ease(t / 114) : 0;
    for (const id of ['shake-left', 'shake-right', 'heart-rays', 'roof-zap', 'attention']) fade(id, sparks);
    for (const id of [
      'foot-big-spit',
      'foot-big-bead',
      'last-run',
      'last-run-small',
      'last-bubble-1',
      'last-bubble-2',
      'last-bubble-3',
    ])
      fade(id, peek);
    for (const [i, name] of ['big', 'little'].entries()) {
      const k = rise ? curve(t - i * 37, 0, 0, 155, 1, 222, 1.13, 256, 0) : 0;
      const id = 'foot-' + name + '-wake';
      show(part(id), k > 0);
      if (k) move(part(id), translate(i ? 653 : 217, (i ? 213 : 199) + 36 * (1 - k)) + ' scale(' + k + ')');
    }
    const slam = fall ? curve(t, 184, 0, 245, 1, 456, 1, 576, 0) : 0;
    fade('foot-crash', slam);
    if (slam) pivot(part('foot-crash'), 413, 249, 0, 0, 0, 0.7 + 0.3 * slam, slam);
    for (const side of ['left', 'right']) fade('foot-fall-' + side, fall ? curve(t, 158, 0, 245, 1, 330, 1, 396, 0) : 0);
    for (const word of ['surprise', 'answer']) fade('foot-' + word, tease);
    fade('foot-bonk', again ? curve(t, 91, 0, 156, 1, 200, 1, 271, 0) : 0);
    for (const id of ['throw', 'snap', 'sling']) fade('foot-' + id, again ? curve(t, 299, 0, 393, 1, 519, 1, 721, 0) : 0);

    const sight = build ? ease((t - 84) / 738) : fall ? 1 - ease((t - 87) / 392) : again ? ease((t - 108) / 255) : +hold;
    const caught = flat ? 1 : fall ? ease((t - 554) / 173) : again ? 1 - ease(t / 133) : 0;
    look.left(17.33 + 3.26 * sight + 0.82 * caught, 9.14 - 13.74 * sight - 3.43 * caught, blink);
    look.right(17.82 - 3.13 * sight - 0.78 * caught, -0.34 - 16.54 * sight - 4.13 * caught, blink);
    left(-10.36 + 3.35 * sight + 5.73 * caught, 0.47 - 10.52 * sight - 17.99 * caught, Math.max(blink, wink));
    right(-11.95 - 3.37 * sight - 5.76 * caught, 10.4 - 12.75 * sight - 21.81 * caught, blink);
    b[1] -= lean + lick * 9;
    b[3] -= lick * 9 + lean;
    s[1] -= lean + wobble * 0.21;
    s[3] += wobble * 0.12 + lean;
    s[4] += wobble * 0.003;
    stone[1] -= wobble + lean;
    stone[3] += wobble * 0.74;
    heads = [b, s];
    const pose = ([x, y, k, a, h]: number[]) =>
      translate(x, y) + ' rotate(' + a + ') scale(' + k * peek + ' ' + k * h * peek + ')';
    move(big, pose(b));
    move(little, pose(s));
    move(tongue, pose(b));
    for (const el of [big, little, tongue]) show(el, peek > 0);
    pivot(part('foot-big-brows'), 439, 196, 0, -Math.max(0, bump * 13) - lean * 2, 0, 1, 1);
    for (const [i, card] of [spade, heart].entries()) {
      card[4] += shiver;
      card[5] += 106 * (1 - paper);
      if (fall && t > 446) card[5] += curve(t, 446, 0, 522, -5, 634, 1, 776, 0);
      if (!i) card[5] -= 9 * lick;
      move(cards[i], 'matrix(' + card.join(' ') + ') scale(' + paper + ')');
      show(cards[i], paper > 0);
    }
    const [x, y, size, tilt] = stone;
    move(flag, translate(x, y + 78 * (1 - paper)) + ' rotate(' + tilt + ') scale(' + size * paper + ')');
    show(flag, paper > 0);
    const arm = part('little-brace');
    pivot(arm, 665, 238, 0, 0, 0, brace, brace);
    show(arm, brace > 0);
    const tip = part('foot-big-tongue'),
      wag = part('foot-wag');
    show(tip, lock > 0.05);
    show(wag, lock <= 0.05);
    pivot(tip, 433, 353, 0, 0, 31 * (1 - lock), 0.54 + 0.46 * lock, 1);
    const flick = fall ? curve(t, 64, 0, 140, 1, 278, 0) : lick;
    const gulp = fall ? curve(t, 140, 0, 258, 1, 473, 1, 687, 0) : again ? curve(t, 0, 0, 165, 1, 268, 1, 474, 0) : 0;
    pivot(wag, 448, 357, 0, 0, 17 - 69 * flick, 1 - 0.17 * gulp, 0.62 + 0.35 * flick - 0.4 * gulp);
  }

  function under(depth: number) {
    show(stage, depth < 1);
    if (depth >= 1) look.reset();
    else pivot(stage, 415, 260, 0, 96 * depth, 0, 1 - 0.15 * depth, 1 - depth);
  }

  function over(x: number, y: number) {
    const matrix = screen.getScreenCTM();
    if (!matrix) return false;
    const p = new DOMPoint(x, y).matrixTransform(matrix.inverse());
    return heads.some(
      ([cx, cy], i) =>
        Math.hypot((p.x - cx) / (i ? 72 : 106), (p.y - cy) / (i ? 60 : 85)) < 1 ||
        Math.hypot(p.x - cx, p.y - cy) * matrix.a < 22,
    );
  }

  return { draw, under, over, look, contains: (target: Element) => hit.some((el) => el.contains(target)) };
}
