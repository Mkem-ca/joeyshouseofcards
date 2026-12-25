import { curve, ease } from './poses.ts';
import type { clothesline } from './pegs.ts';

const shake = 780;
const drop = (t: number) => curve(t, 0, 0, 92, 1, 195, 0.23, 369, -0.46, 565, 0.105, shake, 0);
const swing = (t: number) => curve(t, 0, 0, 92, 1, 195, -0.26, 369, -0.58, 590, 0.13, shake, 0);

export type Line = ReturnType<typeof clothesline>;

export function rigging(line: Line, schedule: () => void, reduced: MediaQueryList) {
  const mounts = line.pegs.map(({ view }, i) => {
    const anchor = view.parentElement!;
    const paper = anchor.querySelector<HTMLAnchorElement>('.print')!;
    const run = anchor.querySelector<SVGSVGElement>('.drip,.runlet');
    return {
      anchor,
      paper,
      run,
      index: i,
      tilt: 0,
      x: 0,
      dy: 0,
      angle: 0,
      lift: 0,
      lean: 0,
      leave: 0,
      release: 0,
      shaken: -Infinity,
      calm: 0,
      way: 1,
      stretch: 1,
    };
  });
  type Mount = (typeof mounts)[number];
  let rows: ReturnType<typeof row>[] = [];
  let phone = false,
    unit = 1;
  let hint: Mount | undefined;
  let hinted = 0,
    side = 1;
  let lastY = scrollY;
  let view = innerHeight;
  let scrolled = -Infinity;
  let busy = -Infinity;
  let pointerX = -1,
    pointerY = -1;
  let selected = -1;

  function row(members: Mount[]) {
    const svg = members[0].anchor.parentElement!.querySelector<SVGSVGElement>(
      ['', '', '.cord', '.wire', '.rope'][line.columns()],
    )!;
    const paths = Array.from(svg.querySelectorAll('path'));
    const d = paths[0].getAttribute('d')!;
    const [x0, y0, cx, cy, x1, y1] = d.match(/-?[\d.]+/g)!.map(Number);
    const tails = d.slice(d.indexOf(' L') < 0 ? d.length : d.indexOf(' L'));
    const width = x1 - x0;
    const height = (x: number) => {
      const t = (x - x0) / width;
      return y0 * (1 - t) ** 2 + 2 * cy * t * (1 - t) + y1 * t * t;
    };
    const points = [
      x0,
      ...members.map((m, j) => {
        m.x = cx + (j - (members.length - 1) / 2) * (phone ? 189 : 380);
        return m.x;
      }),
      x1,
    ];
    const bounds = members.map((m) => m.anchor.getBoundingClientRect());
    const top = Math.min(...bounds.map((r, i) => r.top - members[i].dy)) + scrollY - 150 * unit;
    const bottom = Math.max(...bounds.map((r, i) => r.bottom - members[i].dy)) + scrollY + 110 * unit;
    const ys = points.map(height);
    const slopes = points.map((x) => (2 * ((cy - y0) * (x1 - x) + (y1 - cy) * (x - x0))) / (width * width));
    function draw() {
      let path = d;
      if (members.some((m) => Math.abs(m.dy) > 0.01)) {
        const dy = [0, ...members.map((m) => m.dy / unit), 0];
        path = 'M' + x0 + ' ' + y0;
        for (let j = 1; j < points.length; j++) {
          const dx = (points[j] - points[j - 1]) / 3;
          const y = ys[j] + dy[j];
          path +=
            ' C' +
            (points[j - 1] + dx) +
            ' ' +
            (ys[j - 1] + dy[j - 1] + dx * slopes[j - 1]) +
            ' ' +
            (points[j] - dx) +
            ' ' +
            (y - dx * slopes[j]) +
            ' ' +
            points[j] +
            ' ' +
            y;
        }
        path += tails;
      }
      paths.forEach((p) => p.setAttribute('d', path));
    }
    return {
      members,
      draw,
      svg,
      top,
      bottom,
      moving: false,
      restore() {
        paths.forEach((p) => p.setAttribute('d', d));
        svg.style.opacity = '';
      },
    };
  }

  function measure() {
    view = innerHeight;
    rows.forEach((r) => r.restore());
    rows = [];
    phone = line.columns() === 2;
    unit = mounts[0].anchor.getBoundingClientRect().width / (phone ? 174 : 332);
    for (const m of mounts) {
      m.tilt = parseFloat(m.anchor.parentElement!.style.getPropertyValue(phone ? '--phone-tilt' : '--tilt'));
    }
    for (let i = 0; i < mounts.length; i += line.columns()) rows.push(row(mounts.slice(i, i + line.columns())));
    paint(performance.now());
  }

  function tug(m?: Mount, direction = 1) {
    if (reduced.matches || hint === m || selected >= 0) return;
    const now = performance.now();
    if (hint) {
      hint.leave = now;
      hint.release = hint.lean;
    }
    hint = m;
    side = direction;
    hinted = busy = now;
    if (m && now - m.shaken > shake) {
      m.shaken = now + 24;
      m.calm = 0;
      m.way = side;
    }
    line.tug(m?.index ?? -1, side);
    schedule();
  }

  function paint(now: number) {
    const active = selected < 0 && now - busy < 888;
    const count = line.columns();
    const middle = phone ? 195 : count === 4 ? 790 : 600;
    const half = phone ? 200 : count === 4 ? 806 : 616;
    for (const r of rows) {
      const visible = lastY + view >= r.top && lastY <= r.bottom;
      if (!visible && !r.moving && selected < 0) continue;
      r.moving = visible;
      const at = visible ? now : Infinity;
      let change = false;
      for (const [j, m] of r.members.entries()) {
        const t = at - m.shaken;
        const force = m.calm ? 1 - ease((at - m.calm) / 140) : 1;
        m.lean =
          m === hint
            ? side * curve(at - hinted, 60, 0, 116, -0.55, 206, 0.9, 320, 0.75) * (phone ? 0.54 : 1)
            : m.release * (1 - ease((at - m.leave) / 135));
        const offset = m.lift + force * drop(t) * 13 * (1 - ((m.x - middle) / half) ** 2) * unit * (phone ? 0.5 : 1);
        const angle = m.lean - m.way * force * swing(t) * (phone ? 0.8 : j % 2 ? 1.2 : 1.9);
        if (offset !== m.dy) {
          m.dy = offset;
          m.anchor.style.translate = offset ? '0 ' + offset + 'px' : '';
          change = true;
        }
        if (m.angle !== angle) {
          m.angle = angle;
          m.paper.style.rotate = angle ? angle + 'deg' : '';
        }
        const stretch = 1 + force * drop(t - 73) * 0.12;
        if (m.run && stretch !== m.stretch) {
          m.stretch = stretch;
          m.run.style.transformOrigin = '50% 15%';
          m.run.style.transform = stretch === 1 ? '' : 'scaleY(' + stretch + ')';
        }
      }
      if (change) r.draw();
    }
    return active;
  }

  function select(index: number) {
    if (index >= 0) tug();
    const now = performance.now();
    for (const r of rows) r.svg.style.opacity = '';
    for (const m of mounts) {
      m.lift = m.release = 0;
      m.shaken = m.index === selected ? now : -Infinity;
      m.calm = 1;
    }
    selected = index;
    paint(now);
  }

  window.addEventListener(
    'scroll',
    () => {
      if (scrollY === lastY) return;
      lastY = scrollY;
      scrolled = performance.now();
      if (selected >= 0 || reduced.matches || hint?.paper.matches(':focus-visible')) return;
      tug();
      if (scrolled - busy > 888) return;
      for (const m of mounts) m.calm ||= scrolled;
      schedule();
    },
    { passive: true },
  );
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || (e.clientX === pointerX && e.clientY === pointerY)) return;
    pointerX = e.clientX;
    pointerY = e.clientY;
    if (performance.now() - scrolled < 300 || !(e.target instanceof Element)) return;
    const paper = e.target.closest('.print');
    const m = paper && mounts.find((m) => m.paper === paper);
    if (!m || m === hint) return;
    const { left, width } = m.anchor.getBoundingClientRect();
    tug(m, pointerX < left + width / 2 ? -1 : 1);
  });
  for (const m of mounts) {
    m.paper.addEventListener('pointerleave', () => {
      if (hint === m) tug();
    });
    m.paper.addEventListener('focus', () => {
      if (m.paper.matches(':focus-visible')) tug(m);
    });
    m.paper.addEventListener('blur', () => {
      if (hint === m) tug();
    });
  }
  measure();
  reduced.addEventListener('change', () => {
    hint = undefined;
    line.tug(-1, 1);
    select(-1);
  });
  function detach(amount: number) {
    const r = rows[Math.floor(selected / line.columns())];
    if (r) r.svg.style.opacity = String(1 - amount);
  }
  return { mounts, measure, paint, select, detach };
}
