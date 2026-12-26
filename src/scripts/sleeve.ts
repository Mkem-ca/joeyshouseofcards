import { curve, ease } from './poses.ts';

function picture(address: string) {
  const image = new Image();
  image.alt = '';
  image.draggable = false;
  image.src = address;
  return image;
}

async function decoded(address: string) {
  const image = picture(address);
  await image.decode();
  return image;
}

export function displayCase(dialog: HTMLDialogElement) {
  const find = <T extends HTMLElement = HTMLElement>(selector: string) => dialog.querySelector<T>(selector)!;
  const caption = find('.caption'),
    price = find('#listing-price'),
    terms = find('#listing-terms'),
    title = find('#listing-name');
  const action = find<HTMLAnchorElement>('.button');
  const sleeve = find<HTMLAnchorElement>('.sleeve');
  const spread = find('.spread'),
    windowBox = find('.window');
  const sparks = Array.from(dialog.querySelectorAll<SVGSVGElement>('.spark'));
  const [shade, edge, ...cuts] = dialog.querySelectorAll<SVGPathElement>('.rails > svg:not(.ink) path');
  let aspect = 1,
    width = 0,
    height = 0,
    lip = 0,
    pen = 0;
  let stacked = false,
    s = 1,
    x = 0,
    y = 0,
    left = 0,
    top = 0;
  let request = 0;

  function load(print: HTMLAnchorElement) {
    const image = print.querySelector('img')!;
    title.replaceChildren(...Array.from(print.querySelector('span')!.childNodes, (n) => n.cloneNode(true)));
    price.textContent = print.querySelector('strong')!.textContent;
    terms.textContent = print.dataset.terms ?? '';
    const path = print.querySelector('.suit path')!;
    dialog.querySelectorAll('.rank path').forEach((el) => el.setAttribute('d', path.getAttribute('d')!));
    dialog.style.setProperty('--rim', getComputedStyle(path).fill);
    caption.querySelector('.drip')?.remove();
    const drip = print.parentElement!.querySelector('.drip')?.cloneNode(true) as Element | undefined;
    if (drip) {
      drip.querySelector('[id]')!.removeAttribute('id');
      caption.append(drip);
    }
    action.href = sleeve.href = print.href;
    aspect = Number(image.getAttribute('width')) / Number(image.getAttribute('height'));
    windowBox.replaceChildren(picture(image.currentSrc || image.src));
    const id = ++request;
    if (image.dataset.large) {
      decoded(image.dataset.large)
        .catch(() => decoded(image.src.replace('960.jpg', '1600.webp')))
        .then((large) => {
          if (id === request && dialog.open) windowBox.replaceChildren(large);
        })
        .catch(() => {});
    }
  }

  function fit() {
    const w = dialog.clientWidth,
      h = dialog.clientHeight;
    const wide = aspect > 0.9;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    stacked = w < Math.max(640, 32 * rem) || w / h < 1.08;
    s = stacked ? Math.min(1.62, w / 390, Math.max(0.82, h / 844)) : Math.max(0.56, Math.min(1.6, w / 1200, h / 750));
    dialog.classList.toggle('stacked', stacked);
    dialog.classList.toggle('landscape', !stacked && wide);
    dialog.style.setProperty('--s', s + 'px');
    lip = (stacked ? 11 : 18) * s;
    pen = (stacked ? 3.2 : 5) * s;
    sleeve.style.setProperty('--lip', lip + 'px');
    sleeve.style.setProperty('--pen', pen + 'px');
    const room = Math.min(w - 34 * s, 425 * s);
    const card = stacked ? Math.min(room, w - 36 * s) : Math.max((wide ? 426 : 567) * s, rem * 18.5 + 80 * s);
    const space = card - (stacked ? 38 : wide ? 126 : 144) * s;
    caption.style.width = card + 'px';
    caption.classList.toggle('cramped', rem * 11.6 > space - (stacked ? 0 : 45 * s));
    const money = (stacked ? 46 : wide ? 60 : 78) * s;
    caption.style.setProperty('--money', money + 'px');
    const limit = space - (stacked ? 63 * s : 10 * s);
    const advance = price.offsetWidth;
    if (advance > limit) caption.style.setProperty('--money', (money * limit) / advance + 'px');
    title.style.width = '';
    if (!stacked && !wide) {
      const maxLines = title.offsetHeight;
      title.style.width = '86%';
      if (title.offsetHeight > maxLines) title.style.width = '';
    }
    const ch = caption.offsetHeight;
    if (stacked) {
      const minY = Math.max(78, 109 * s);
      const overlap = 35 * s;
      const available = h - minY - ch + overlap - 24 * s;
      height = Math.min((card - 15 * s) / aspect, Math.max(available, Math.min(h * 0.46, 205 * s)));
      width = height * aspect;
      x = (w - width) / 2 - 0.5 * s;
      y = minY + Math.max(0, available - height) * 0.5;
      left = (w - card) / 2 - 2 * s;
      top = y + height - overlap;
    } else {
      const margin = Math.max(47, 54 * s);
      const available = w - card - margin - 35 * s;
      width = Math.min(available, (h - 99 * s) * aspect, (wide ? 673 : 488) * s + Math.max(0, w - 1200 * s) * 0.36);
      height = width / aspect;
      x = Math.min(w - margin - width, (w - width + card - 26 * s) / 2 + (wide ? 10 : 30) * s);
      y = Math.max(45 * s, (h - height - 4 * s) / 2);
      left = x - card + 26 * s;
      top = Math.max(90 * s, Math.min(h - ch - 32 * s, (h - ch) / 2 + (wide ? 24 : 38.5) * s));
    }
    spread.style.height = Math.max(h, top + ch + 24 * s) + 'px';
    caption.style.left = left + 'px';
    caption.style.top = top + 'px';
    Object.assign(sleeve.style, { left: x + 'px', top: y + 'px', width: width + 'px', height: height + 'px' });
    const a = width + 2 * lip,
      b = height + 2 * lip;
    const p = pen * 0.65;
    shade.setAttribute(
      'd',
      `M${p} ${b * 0.41}l${lip} ${-lip}V${b - lip}H${a - p}Q${a - p} ${b - p} ${a - lip} ${b - p}H${lip}Q${p} ${b - p} ${p} ${b - lip}Z`,
    );
    edge.setAttribute('stroke-width', String(pen * 0.7));
    edge.setAttribute(
      'd',
      `M${pen * 1.4} ${b * 0.32}V${lip}Q${pen * 1.4} ${pen * 1.45} ${lip} ${pen * 1.45}H${a * 0.68}M${a * 0.72} ${pen * 1.45}h${a * 0.05}M${a - pen * 1.4} ${b * 0.82}V${b - lip}Q${a - pen * 1.4} ${b - pen * 1.4} ${a - lip} ${b - pen * 1.4}h${-a * 0.42}`,
    );
    const r = lip - pen;
    cuts.forEach((el) =>
      el.setAttribute(
        'd',
        `M0 0h${2 * r}l${-0.75 * r} ${r}h${-2 * r}Z M${2.36 * r} 0h${0.75 * r}l${-0.75 * r} ${r}h${-0.75 * r}Z`,
      ),
    );
    return { w, h, s, stacked, x, y, width, height, left, top };
  }

  function shine(t: number, extinguish: number) {
    const u = curve(t, 0, 0.08, 96, 0.22, 181, 0.43, 276, 0.64, 460, 0.77);
    const a = lip + width * u,
      b = lip + height * u;
    const far = lip * 1.5 - pen / 2;
    const loc = [
      [a, pen / 2],
      [lip + width * (0.18 + u * 0.8), height + far],
      [lip - pen / 2, lip + height * (0.21 + u * 0.82)],
      [width + 2 * lip - pen / 2, b],
    ];
    cuts.forEach((el, i) =>
      el.setAttribute('transform', 'translate(' + loc[i].join(' ') + ') rotate(' + (i > 1 ? 90 : 0) + ')'),
    );
    sparks.forEach((star, i) => {
      const glow =
        i === 2
          ? curve(t, 103, 0, 181, 1, 243, 0)
          : i
            ? curve(t, 125, 0, 276, 1, 335, 0.85, 460, 0)
            : curve(t, 0, 0, 96, 1, 173, 0.83, 252, 0);
      const k =
        (i === 2 ? (stacked ? 0.23 : 0.39) : stacked ? 0.355 : i ? 0.55 : 0.84) * s * glow * (1 - ease(extinguish / 55));
      const dx = i === 2 ? width * 0.52 : i ? width + (stacked ? 16 : 27) * s : -(stacked ? 15 : 36) * s;
      const dy = i === 2 ? -lip * 1.08 : i ? height - (stacked ? 23 : 92) * s : (stacked ? 9 : 135) * s;
      star.style.transform = `translate(${dx - 40}px,${dy - 50}px) rotate(${i ? 8 : 11}deg) scale(${k})`;
    });
  }

  function fold(
    fraction: number,
    cx: number,
    cy: number,
    zoom: number,
    angle: number,
    drag: number,
    light: number,
    extinguish: number,
  ) {
    const turn = stacked ? 0 : -3;
    const lift = (1 - fraction) * 0.5;
    const dx = cx - x - width / 2,
      dy = cy - y - height / 2;
    sleeve.style.transformOrigin = 'center';
    sleeve.style.transform = `translate(${dx}px,${dy + drag}px) rotate(${angle}deg) scale(${zoom})`;
    const fx = (cx - left - width * zoom * 0.46) * (1 - fraction);
    const fy = (cy - top - height * zoom * 0.3) * (1 - fraction);
    caption.style.transform = `translate(${fx}px,${fy + drag}px) rotate(${turn - 12 * lift}deg) scale(${1 - lift})`;
    caption.style.opacity = String(ease(fraction * 2.8));
    sleeve.style.opacity = String(ease(fraction * 12));
    shine(light, extinguish);
  }
  return { action, sleeve, caption, fit, load, fold };
}
