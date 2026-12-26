import { curve } from './poses.ts';
import type { rigging } from './wire.ts';

export type Shape = 'sit' | 'skid' | 'roll' | 'hang';
type Waypoint = {
  at: number;
  x: number;
  y: number;
  scale: number;
  angle: number;
  shape: Shape;
  look: number;
  wink: number;
  flip: boolean;
  stretch: number;
};

export const poolInView = () =>
  Math.max(0, document.querySelector('.finale')!.getBoundingClientRect().bottom + scrollY - innerHeight);

export function route(wire?: ReturnType<typeof rigging>) {
  const vh = innerHeight,
    mid = document.body.clientWidth / 2;
  const narrow = matchMedia('(max-width: 799.98px)').matches;
  const columns = matchMedia('(min-width: 2080px)').matches ? 4 : matchMedia('(min-width: 700px)').matches ? 3 : 2;
  const pair = columns === 2;
  const home = document.querySelector<SVGGElement>('#house')!.getScreenCTM()!;
  const from = new DOMPoint(523, 575).matrixTransform(home);
  const h = Math.hypot(home.a, home.b);
  const book = document.querySelector<SVGSVGElement>('.album')!.getBoundingClientRect();
  const about = document.querySelector('#about')!.getBoundingClientRect().top + scrollY;
  const seam = document.querySelector('.shop-end')!.getBoundingClientRect();
  const u = seam.height / (wire ? (narrow ? 122 : 164) : narrow ? 208 : 341);
  const end = Math.max(1, Math.min(about, poolInView()));
  const pocket = Math.max(1, end - (narrow ? 150 : 238) * Math.min(1.28, u));
  const placements = (wire?.mounts ?? []).map((m) => {
    const b = m.anchor.getBoundingClientRect();
    const top = b.top + scrollY - m.dy;
    return { x: b.left + b.width / 2, top, bottom: top + b.height, width: b.width };
  });
  const unit = placements.length ? placements[0].width / (pair ? 174 : 332) : u;
  const stops: Waypoint[] = [];
  function add(
    at: number,
    x: number,
    y: number,
    scale: number,
    angle: number,
    shape: Shape,
    look: number,
    wink = 0,
    flip = false,
    stretch = 1,
  ) {
    stops.push({ at, x, y, scale, angle, shape, look, wink, flip, stretch });
  }
  const leave = Math.min(end * 0.3, Math.max(42 * h, from.y + scrollY - vh * (narrow ? 0.575 : 0.55)));
  const start = Math.max(1, leave);
  const first = start + (narrow ? 175 * u : 264 * h);
  const foot = new DOMPoint(544, 661).matrixTransform(home);
  const crouch = new DOMPoint(532, 619).matrixTransform(home);
  add(start, from.x, from.y + scrollY, h, -5, 'sit', 0.15);
  add(start + (first - start) * 0.31, crouch.x, crouch.y + scrollY, h * 1.18, -5, 'sit', 0.36, 2, false, 0.42);
  add(start + (first - start) * 0.6, foot.x, foot.y + scrollY, h * 0.87, -7, 'hang', 0.28, 0, false, 0.87);
  add(start + (first - start) * 0.79, foot.x + 10 * h, foot.y + scrollY + 17 * h, 0.61 * h, -5, 'hang', -0.35, 2, false, 0.38);

  for (let n = 0; n < placements.length; n += columns) {
    const row = placements.slice(n, n + columns);
    const i = n / columns;
    const a = row[0],
      last = row[row.length - 1];
    const single = a === last;
    const far = columns === 4;
    const atWire = (x: number, y: number, angle: number, shape: Shape, look: number, wink = 0, flip = false) => {
      const s = !n ? first : y - vh * (pair ? 0.525 : 0.548);
      add(s, x, y, (pair ? 0.38 : 0.65) * unit, angle, shape, look, wink, flip);
    };
    if (!i) {
      const x = single ? a.x + a.width * 0.28 : (last.x + row[row.length - 2].x) / 2;
      const y = last.top - (pair ? 30 : 40) * unit;
      add(first, x + (pair ? -5 : 22) * unit, y, unit * (pair ? 0.361 : 0.59), -7, 'skid', -0.87);
    } else if (pair) {
      const offset = [0, 66, 83, -50, 122, 61][i];
      const base = i === 5 ? last : a;
      const ball = i === 1 || i === 3 || i === 5;
      atWire(
        base.x + (single ? 50 : offset) * unit,
        base.top - (ball ? 32 : 28) * unit,
        [0, 6, -5, 68, -7, -22][i],
        ball ? 'roll' : 'skid',
        i === 2 ? -0.8 : 0.82,
        i === 1 ? 1 : i === 3 ? 2 : 0,
        i === 4,
      );
    } else {
      const base = i === 1 ? a : i === 2 && !single ? row[row.length - 2] : last;
      const dx = i === 1 ? 120 : i === 2 && !single ? 173 : -84;
      atWire(
        base.x + dx * unit,
        base.top - (i === 1 ? 44 : 65) * unit,
        i === 1 ? 9 : i === 2 ? -7 : -23,
        i === 2 ? 'skid' : 'roll',
        i === 3 ? -0.78 : 0.85,
        i === 1 ? 1 : 0,
        i === 2,
      );
    }

    const land = stops.at(-1)!;
    if (i > 0) {
      land.y -= (pair ? 6 : i === 1 ? 20 : 9) * unit;
      const linger = unit * (pair ? 35 : 49);
      const drift = unit * (land.shape === 'skid' ? (land.flip ? 41 : -41) : 9);
      add(
        land.at + linger,
        land.x + drift,
        land.y + unit * 3,
        land.scale,
        land.angle * 0.7,
        land.shape,
        land.look,
        0,
        land.flip,
        0.92,
      );
    }
    const s = stops.at(-1)!.at;
    const scale = unit * (pair ? 0.36 : 0.6);
    const next = placements[n + columns];
    const gap = single ? a.x + a.width / 2 : (a.x + row[1].x) / 2;
    const behind = pair ? a : (row[1] ?? a);
    const height = behind.bottom - behind.top;
    if (!i) {
      const run = Math.min(height * 0.86, (pair ? 300 : 474) * unit);
      const begin = s + (pair ? 95 : 60) * unit;
      const entry = behind.x + behind.width * 0.54;
      add(begin, entry, behind.top - 38 * unit, scale, 0, 'skid', -0.8);
      add(begin + 0.19 * run, entry - 12 * unit, behind.top + 0.17 * height, scale, 66, 'sit', -0.76);
      add(begin + 0.39 * run, behind.x, behind.top + height * 0.4, scale, 112, 'sit', -0.83);
      add(
        begin + 0.65 * run,
        gap + (pair ? 3 : -5) * unit,
        behind.top + height * (pair ? 0.66 : 0.53),
        scale,
        -80,
        'sit',
        -0.75,
      );
      add(begin + run, gap - 5 * unit, behind.bottom - 54 * unit, scale, -13, 'hang', 0.3);
    } else if (i === 1 && row.some((_, j) => n + j === 3)) {
      const glove = placements[3];
      const x = glove.x + (pair ? 43 : 21) * unit,
        y = glove.bottom + (pair ? 50 : 65) * unit;
      add(s + (y - glove.top) * 0.34, glove.x, glove.top + (y - glove.top) * 0.33, scale, 48, 'sit', -0.8);
      const hang = y - vh * (pair ? 0.535 : 0.547);
      add(hang, x, y, (pair ? 0.415 : 0.7) * unit, pair ? 6 : 13, 'hang', pair ? -0.7 : 0.87);
      add(hang + unit * (pair ? 13 : 37), x - unit * 13, y - unit * 7, scale, -7, 'hang', pair ? -0.7 : 0.87);
    } else if (pair && i === 3 && next) {
      add(s + 124 * unit, a.x + 8 * unit, a.top + 90 * unit, scale, 156, 'roll', 0.8);
      add(s + 240 * unit, gap, a.top + 205 * unit, scale, 98, 'sit', -0.7);
      add(s + 338 * unit, gap - 45 * unit, a.bottom - 36 * unit, scale, 27, 'hang', 0.46);
    } else if (pair && i === 5) {
      add(s + 160 * unit, last.x, last.top + 103 * unit, scale, 89, 'roll', -0.83);
      const y = last.bottom + 23 * unit;
      add(y - vh * 0.51, last.x - 52 * unit, y, 0.37 * unit, 172, 'sit', -0.7);
    } else {
      const outer = !pair && (i === 2 || (far && i === 1));
      const y = behind.top + height * (pair ? (i === 2 ? 0.57 : 0.41) : i === 2 ? 0.49 : 0.39);
      const x = outer ? last.x + last.width / 2 + 24 * unit : gap;
      add(s + height * 0.14, behind.x, behind.top + height * 0.14, scale, 45, 'roll', -0.8);
      add(
        y - vh * (pair ? 0.52 : 0.545),
        x,
        y,
        unit * (pair ? 0.32 : 0.425),
        i === 4 ? -88 : 89,
        'sit',
        0.91,
        i === 2 && outer ? -1 : i === 4 ? 1 : 0,
      );
      add(y - vh * 0.54 + height * 0.35, x + (outer ? -56 : 48) * unit, behind.bottom - 39 * unit, scale, 27, 'hang', -0.58);
    }
  }

  if (placements.length && !narrow) {
    const y = about - 94 * u;
    const turn = stops.at(-1)!;
    turn.x = mid - 388 * u;
    turn.y = Math.min(turn.y, about - 226 * u);
    turn.angle = -16;
    turn.shape = 'sit';
    add(y - 0.515 * vh, mid - 391 * u, y, 0.72 * u, -22, 'hang', 0.54);
  }
  const diveX = narrow ? mid + 42 * u : mid - 400 * u;
  const button = document.querySelector('.shop-end .button')!.getBoundingClientRect().bottom + scrollY;
  add(pocket - 113 * u, diveX, narrow ? button - 22 * u : about - 72 * u, 0.34 * u, 22, 'hang', 0.6, 2, false, 0.4);
  add(pocket - 84 * u, diveX, narrow ? button - 10 * u : about - 45 * u, 0, 10, 'roll', 0.75);
  const rim = book.width / 664;
  add(pocket - 46 * u, book.left + rim * 566, book.top + scrollY + rim * 10, 0, 5, 'hang', -0.6);
  add(pocket, book.left + rim * 550, book.top + scrollY + rim * 62, rim * 0.78, 18, 'hang', -0.26, 0, false, 0.78);

  const available = Math.max(1, pocket - start);
  const step = Math.min(26 * unit, (available / stops.length) * 0.45);
  stops.forEach((p, i) => {
    const min = i ? stops[i - 1].at + step : start;
    p.at = Math.max(min, Math.min(p.at, pocket - (stops.length - 1 - i) * step));
  });
  const channel = (key: 'x' | 'y' | 'scale' | 'angle' | 'look' | 'stretch') => {
    const values = stops.flatMap((p) => [p.at, p[key]]);
    return (s: number) => curve(s, ...values);
  };
  const x = channel('x'),
    y = channel('y'),
    size = channel('scale'),
    angle = channel('angle');
  const look = channel('look'),
    stretch = channel('stretch');

  function sample(at: number) {
    const i = Math.max(
      1,
      stops.findIndex((p) => p.at >= at),
    );
    const a = stops[i - 1],
      b = stops[i];
    const phase = (at - a.at) / (b.at - a.at);
    let across = x(at),
      down = y(at);
    if (i === 4 && placements.length) {
      const drip = mid + (narrow ? 172 : 412) * u;
      across = curve(phase, 0, a.x, 0.47, drip, 0.68, drip - 12 * u, 1, b.x);
      down = curve(phase, 0, a.y, 0.46, b.y - (narrow ? 82 : 127) * u, 0.77, b.y - 6 * u, 1, b.y);
    }
    return {
      x: across,
      y: down,
      scale: size(at),
      angle: angle(at),
      look: look(at + 8 * unit),
      stretch: stretch(at),
      phase,
      a,
      b,
      i,
    };
  }
  const middle = (start + end) / 2;
  const boundary = new DOMPoint(444, 526).matrixTransform(home).y + scrollY;
  const edge = book.top + scrollY - vh;
  const cross = edge > boundary ? Math.min(edge, Math.max(boundary, middle)) : middle;
  const cover = edge <= boundary ? Math.max(1, Math.min(123 * h, (end - start) * 0.28)) : 0;
  return {
    sample,
    stops,
    start,
    pocket,
    end,
    about,
    home,
    unit,
    narrow,
    cross,
    cover,
    landing: stops[1].at,
    below: stops[2].at,
  };
}
