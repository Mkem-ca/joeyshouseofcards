import { move, part, translate } from './draw.ts';
import { show, fade } from './inking.ts';
import { curve, ease } from './poses.ts';
import type { binder } from './binder.ts';

export function departure(album: ReturnType<typeof binder>) {
  const big = part('album-big-seat'),
    little = part('album-little-seat');
  const home = [big, little].map((el) => el.getAttribute('transform')!);
  const pocket = part('pocket-front');
  const wall = document.querySelector<SVGSVGElement>('.wall')!;
  const sprays = ['album-spray-1', 'album-spray-2', 'album-spray-3', 'album-zap', 'album-flash', 'album-heart-flash'];
  const cards = ['spade', 'heart'].map((s) => ({
    paper: part('binder-' + s + '-card'),
    loose: part('out-' + s),
    shine: 'binder-' + s + '-gloss',
  }));

  return (t: number) => {
    const lift = curve(t, 156, 0, 343, 1.13, 403, 0.98, 474, 1);
    const gone = ease((t - 428) / 48);
    const shrink = 1 - gone;
    move(part('album'), translate(0, -57 * lift));
    move(part('burst-settle'), translate(0, 80 * lift) + ' scale(1 ' + (1 - 0.15 * lift) + ')');
    for (const key of sprays) fade(key, 1 - ease((t - 49) / 137));
    fade('album-little-trace', ease((t - 102) / 85));
    wall.style.visibility = t > 365 ? 'visible' : 'hidden';
    wall.style.opacity = String(ease((t - 365) / 111));
    wall.style.translate = '0 ' + -25 * (1 - ease((t - 365) / 111)) + '%';

    const reach = curve(t, 0, 0, 78, -0.09, 180, 1, 214, 1.08, 264, 1);
    const flick = ease((t - 214) / 65);
    for (const [i, { paper, loose, shine }] of cards.entries()) {
      show(paper, t < 251);
      show(loose, t >= 251 && t < 475);
      const center = i ? 80 : 170;
      move(
        paper,
        translate((i ? -7 : 8) * reach, (i ? -55 : -82) * reach) +
          ' translate(' +
          center +
          ' 62) rotate(' +
          (i ? -6 : 9) * reach +
          ') scale(' +
          (1 - 0.97 * flick) +
          ' 1) ' +
          translate(-center, -62),
      );
      fade(shine, ease((t - 103) / 116));
      const x = i ? curve(t, 251, 238, 343, 510, 428, 548, 475, 574) : curve(t, 251, 134, 350, 47, 428, 88);
      const y = i ? curve(t, 251, 309, 352, 282, 428, 420, 475, 530) : curve(t, 251, 201, 348, 258, 428, 405, 475, 551);
      const a = curve(t, 251, 14, 347, i ? 46 : -47, 428, i ? 14 : -9);
      const size = curve(t, 251, 0.54, 358, 0.71, 428, 0.65);
      move(
        loose,
        translate(x, y) +
          ' rotate(' +
          a +
          ') scale(' +
          size * ease((t - 251) / 75) * shrink +
          ' ' +
          size * shrink +
          ') translate(-69 -92)',
      );
    }

    for (const el of [big, little, part('album-heart')]) show(el, gone < 1);
    if (gone === 1) return;
    if (t > 86 && little.previousElementSibling !== pocket) pocket.after(little);
    if (t <= 86 && little.nextElementSibling !== pocket) pocket.before(little);
    album.dive(t);
    if (t === 0) {
      move(big, home[0]);
      move(little, home[1]);
      album.station.actor.reset();
      return;
    }
    const press = curve(t, 0, 0, 79, -0.1, 180, 1, 283, 0.23, 428, 0);
    const bx = curve(t, 0, 263, 180, 267, 321, 195, 428, 186);
    const by = curve(t, 0, 166, 180, 296, 268, 345, 428, 551, 476, 653);
    const bw = (1 - 0.2 * press - 0.38 * ease((t - 256) / 172)) * shrink;
    const bh = (1 - 0.28 * press - 0.65 * ease((t - 320) / 108)) * shrink;
    move(
      big,
      translate(bx, by + 57 * lift) +
        ' rotate(' +
        curve(t, 0, 0, 220, 4, 428, -9) +
        ') scale(' +
        bw +
        ' ' +
        bh +
        ') translate(-263 -166) ' +
        home[0],
    );
    const lx = curve(t, 0, 458, 95, 469, 180, 511, 320, 497, 428, 456);
    const ly = curve(t, 0, 264, 86, 187, 180, 383, 342, 431, 428, 536, 476, 627);
    const lw = curve(t, 0, 1, 86, 0.88, 180, 0.76, 372, 0.92, 428, 0.99) * shrink;
    const lh = curve(t, 0, 1, 86, 1.16, 180, 0.74, 320, 1, 428, 0.71) * shrink;
    move(
      little,
      translate(lx, ly + 57 * lift) +
        ' rotate(' +
        curve(t, 0, 0, 86, -8, 180, 17, 428, 24) +
        ') scale(' +
        lw +
        ' ' +
        lh +
        ') translate(-458 -264) ' +
        home[1],
    );
  };
}
