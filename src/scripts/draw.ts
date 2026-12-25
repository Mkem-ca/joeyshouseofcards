import { ease, type Actor, type Point, type Pose } from './poses.ts';

export const part = (id: string) => document.getElementById(id)!;
export const move = (el: Element, value: string) => el.setAttribute('transform', value);
export const translate = (x: number, y: number) => 'translate(' + x + ' ' + y + ')';

export function pivot(el: Element, x: number, y: number, dx: number, dy: number, turn: number, w: number, h: number) {
  move(el, translate(x + dx, y + dy) + ' rotate(' + turn + ') scale(' + w + ' ' + h + ') ' + translate(-x, -y));
}

export function eye(id: string) {
  const pupil = part(id + '-pupil');
  const lid = part(id + '-lid');
  const [outline, edge, shine] = lid.children;
  const w = Number(outline.getAttribute('rx'));
  const h = Number(outline.getAttribute('ry'));
  const clip = document.createElementNS('http://www.w3.org/2000/svg', 'clipPath');
  clip.id = id + '-aperture';
  const ellipse = document.createElementNS(clip.namespaceURI, 'ellipse');
  ellipse.setAttribute('rx', String(w));
  ellipse.setAttribute('ry', String(h));
  clip.append(ellipse);
  document.querySelector('.house defs')!.append(clip);
  outline.setAttribute('fill', 'none');
  lid.append(outline);
  edge.setAttribute('clip-path', 'url(#' + clip.id + ')');
  edge.setAttribute('fill', '#70ED28');
  const glint = shine?.getAttribute('transform');
  return (x: number, y: number, close: number) => {
    move(pupil, translate(x, y));
    lid.setAttribute('opacity', close > 0 ? '1' : '0');
    if (close <= 0) return;
    const gap = 1 - Math.min(1, close);
    const line = (dy: number) => {
      const end = h * (0.12 + dy);
      const mid = h * (-0.42 + dy);
      return 'M' + (-1.16 * w) + ' ' + end + 'Q' + (-0.1 * w) + ' ' + mid + ' ' + (1.16 * w) + ' ' + end;
    };
    edge.setAttribute('d', line(-1.25 * gap) + 'V' + (-2 * h) + 'H' + (-1.16 * w) + 'Z'
      + line(1.34 * gap) + 'V' + (2 * h) + 'H' + (-1.16 * w) + 'Z');
    if (shine) {
      shine.setAttribute('opacity', String(ease((close - 0.55) / 0.38)));
      move(shine, translate(0, -gap * h * 0.8) + ' ' + glint);
    }
  };
}

export function gaze(name: 'big' | 'album-big' | 'foot-big') {
  let previous = 0;
  function watch(side: string) {
    const id = name + '-' + side;
    const socket = document.querySelector<SVGGElement>('#' + id + '-eye')!;
    const pupil = part(id + '-pupil');
    const white = part(id + '-white').firstElementChild!;
    const dot = pupil.firstElementChild!;
    const range = (attr: string) => 0.88 * (Number(white.getAttribute(attr)) - Number(dot.getAttribute(attr)));
    const w = range('rx'), h = range('ry');
    const offsetX = Number(dot.getAttribute('cx')), offsetY = Number(dot.getAttribute('cy'));
    const initial = pupil.getAttribute('transform')?.match(/translate\(([^ ]+) ([^)]+)\)/);
    const draw = eye(id);
    let homeX = Number(initial?.[1] ?? 0), homeY = Number(initial?.[2] ?? 0);
    let x = homeX, y = homeY;
    return {
      pose(dx: number, dy: number, lid: number) {
        homeX = dx;
        homeY = dy;
        draw(dx, dy, lid);
      },
      aim(pointer: Point | null, amount: number) {
        if (!previous) { x = homeX; y = homeY; }
        let tx = homeX, ty = homeY;
        const matrix = pointer && socket.getScreenCTM();
        if (pointer && matrix && Math.abs(matrix.a * matrix.d - matrix.b * matrix.c) > 0.000001) {
          const target = new DOMPoint(pointer.x, pointer.y).matrixTransform(matrix.inverse());
          const scale = Math.max(1, Math.hypot(target.x / w, target.y / h));
          tx = target.x / scale - offsetX;
          ty = target.y / scale - offsetY;
        }
        x += (tx - x) * amount;
        y += (ty - y) * amount;
        if (Math.hypot(tx - x, ty - y) < 0.08) {
          x = tx;
          y = ty;
        }
        return x !== tx || y !== ty;
      },
      paint() { move(pupil, translate(x, y)); },
      reset() { move(pupil, translate(homeX, homeY)); },
    };
  }
  const left = watch('left'), right = watch('right');
  return {
    left: left.pose,
    right: right.pose,
    tick(now: number, pointer: Point | null) {
      if (!pointer && !previous) return false;
      const dt = previous && now - previous < 60 ? now - previous : 16;
      const amount = 1 - Math.exp(-dt / (pointer ? 19 : 30));
      const a = left.aim(pointer, amount);
      const b = right.aim(pointer, amount);
      previous = pointer || a || b ? now : 0;
      left.paint();
      right.paint();
      return a || b;
    },
    reset() {
      if (!previous) return;
      left.reset();
      right.reset();
      previous = 0;
    },
  };
}

export function bend(el: Element, influence: (x: number, y: number) => { x?: number[]; y?: number[] }) {
  const d = el.getAttribute('d')!;
  const parts = d.split(/(-?\d+(?:\.\d+)?)/);
  const weights: { index: number; base: number; factors: number[] }[] = [];
  for (let n = 1; n < parts.length; n += 4) {
    const x = Number(parts[n]), y = Number(parts[n + 2]);
    const factors = influence(x, y);
    if (factors.x?.some(Boolean)) weights.push({ index: n, base: x, factors: factors.x });
    if (factors.y?.some(Boolean)) weights.push({ index: n + 2, base: y, factors: factors.y });
  }
  return (...values: number[]) => {
    for (const { index, base, factors } of weights) {
      let value = base;
      for (let i = 0; i < factors.length; i++) value += factors[i] * values[i];
      parts[index] = String(value);
    }
    el.setAttribute('d', parts.join(''));
  };
}

export function skin(actor: Actor, prefix = '') {
  const paths = Array.from(part(prefix + actor + '-skin').children);
  if (actor === 'little') {
    const tail = (x: number) => Math.max(0, (x - 568) / 100);
    const curves = paths.map((path) => bend(path, (x, y) => ({
      x: [0, tail(x)],
      y: [ease((y - 600) / 65) * (0.15 + 0.85 * Math.cos((x - 544) * 0.022))],
    })));
    const freckles = Array.from(part(prefix + 'little-freckles').querySelectorAll('g'), (spot, i) => {
      const base = spot.getAttribute('transform');
      return (fold: number) => move(spot, translate(fold * tail(i ? 622 : 609), 0) + ' ' + base);
    });
    return (p: Pick<Pose, 'width' | 'sag'>) => {
      const fold = -Math.max(0, p.width - 1) * 131 / p.width;
      curves.forEach((update) => update(p.sag, fold));
      freckles.forEach((update) => update(fold));
    };
  }
  const centers = [262, 332, 395, 544];
  const curves = paths.map((path) => bend(path, (x, y) => {
    const low = ease((y - 375) / 52);
    return { y: [low, ...centers.map((cx) => low * ease(1 - Math.abs(x - cx) / 42) * 0.07)] };
  }));
  const drops = centers.map((_, i) => {
    const bead = part(prefix + 'big-drip-' + (i + 1));
    const spot = part(prefix + 'big-freckles').querySelectorAll(':scope > ellipse')[i + 1];
    const placement = bead.getAttribute('transform');
    const glint = spot.getAttribute('transform');
    const low = ease((Number(spot.getAttribute('cy')) - 375) / 52);
    return (sag: number, length: number) => {
      move(bead, translate(0, sag + length) + ' ' + placement);
      move(spot, translate(0, low * (sag + length * 0.07)) + ' ' + glint);
    };
  });
  return (p: Pick<Pose, 'sag' | 'drop1' | 'drop2' | 'drop3' | 'drop4'>) => {
    const lengths = [p.drop1, p.drop2, p.drop3, p.drop4];
    curves.forEach((update) => update(p.sag, ...lengths));
    drops.forEach((update, i) => update(p.sag, lengths[i]));
  };
}

export function tongue(prefix = '') {
  const tongue = part(prefix + 'big-tongue');
  const point = tongue.querySelector('ellipse')!;
  const arch = (y: number) => Math.sin(Math.PI * Math.max(0, Math.min(1, (y - 357) / 152)));
  const paths = Array.from(tongue.querySelectorAll('path'), (path) => bend(path, (_, y) => ({ x: [arch(y)] })));
  return (p: Pick<Pose, 'swing' | 'breadth' | 'length' | 'curl'>) => {
    pivot(tongue, 448, 357, 0, 0, p.swing, p.breadth, p.length);
    paths.forEach((update) => update(p.curl));
    move(point, translate(arch(435) * p.curl, 0));
  };
}

export function puppeteer(actor: Actor, look?: ReturnType<typeof gaze>) {
  const big = actor === 'big';
  const body = part(actor + '-body');
  const mouth = part(actor + '-mouth');
  const left = look?.left ?? eye(actor + '-left');
  const right = look?.right ?? eye(actor + '-right');
  const hem = skin(actor);
  const lick = big && tongue();
  return (p: Pose) => {
    pivot(body, big ? 389 : 541, big ? 375 : 658, p.x, p.y, p.angle, p.width, p.height);
    pivot(mouth, big ? 437 : 543, big ? 306 : 623, 0, 0, 0, p.smile, p.jaw);
    left(p.lx, p.ly, p.left);
    right(p.rx, p.ry, p.right);
    hem(p);
    if (lick) {
      pivot(part('big-cheeks'), 437, 306, 0, 0, 0, p.smile, p.jaw);
      move(part('big-brows'), translate(0, p.brow));
      lick(p);
    } else {
      const bead = part('little-bubble');
      bead.setAttribute('opacity', p.bubble > 0 ? '1' : '0');
      if (p.bubble > 0) move(bead, translate(p.bubbleX, p.bubbleY) + ' scale(' + p.bubble + ') translate(-550 -546)');
      const pop = part('little-pop');
      pop.setAttribute('opacity', String(p.pop));
      move(pop, translate(12 * (p.pop - 1), 0));
    }
  };
}

export function keepInk(house: SVGSVGElement, selector = '#big-body [stroke-width], #little-body [stroke-width]', factor = 1) {
  const ink = house.querySelectorAll<SVGGeometryElement>(selector);
  const widths = Array.from(ink, (path) => {
    let width = Number(path.getAttribute('stroke-width')) * factor;
    for (let group = path.parentElement; group && !group.id.endsWith('-body'); group = group.parentElement) {
      const factor = group.getAttribute('transform')?.match(/scale\(([\d.]+)\)/);
      if (factor) width *= Number(factor[1]);
    }
    path.setAttribute('vector-effect', 'non-scaling-stroke');
    return width;
  });
  new ResizeObserver(([{ contentRect }]) => {
    const scale = contentRect.width / house.viewBox.baseVal.width;
    ink.forEach((path, i) => path.setAttribute('stroke-width', String(widths[i] * scale)));
  }).observe(house);
}
