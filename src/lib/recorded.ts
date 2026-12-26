import answer from '../../tests/recorded/ebay-2026-12-25.json';
import sizes from '../../tests/recorded/photo-sizes.json';
import { read } from './ebay.ts';
import { highestPriced, lowestPrice, tidy } from './listing.ts';
import type { Display } from './store.ts';

export function recordedPrints(count: number): Display {
  const { listings, total, feedback } = read(answer);
  const chosen = __RECORDED_PICK__.length
    ? __RECORDED_PICK__.flatMap((id) => listings.find((listing) => listing.id === id) ?? [])
    : highestPriced(listings, count);
  const prints = chosen.map((listing) => {
    const [width, height] = (sizes as Record<string, number[]>)[listing.id];
    const src = `/recorded/${listing.id}.jpg`;
    const srcset = `${src} ${width * 0.75}w, /recorded/large/${listing.id}.webp ${width}w`;
    return { ...tidy(listing), width, height, src, srcset };
  });
  return { prints, total, from: lowestPrice(listings, total), feedback };
}
