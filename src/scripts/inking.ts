import { part } from './draw.ts';

const number = /-?\d+(?:\.\d+)?/g;

export function outlines(paths: Element[]) {
  const keys = paths.map((path) => path.getAttribute('d')!);
  const segments = keys[0].split(number);
  const coords = keys.map((path) => path.match(number)!.map(Number));
  return (target: Element, a: number, b: number, fraction: number) => {
    if (!fraction || a === b || fraction === 1) {
      target.setAttribute('d', keys[fraction === 1 ? b : a]);
      return;
    }
    let d = segments[0];
    const start = coords[a],
      end = coords[b];
    for (let i = 0; i < start.length; i++) {
      d += Math.round((start[i] + (end[i] - start[i]) * fraction) * 100) / 100 + segments[i + 1];
    }
    target.setAttribute('d', d);
  };
}

export function show(el: Element, visible: boolean) {
  if (visible) el.removeAttribute('display');
  else el.setAttribute('display', 'none');
}

export function fade(id: string, amount: number) {
  const el = part(id);
  el.setAttribute('opacity', String(Math.max(0, Math.min(1, amount))));
  show(el, amount > 0);
}
