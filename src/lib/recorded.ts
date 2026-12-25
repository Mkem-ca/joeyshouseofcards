import feed from '../../tests/recorded/feed-2026-12-24.txt?raw';
import sizes from '../../tests/recorded/sizes-2026-12-24.json';
import { highestPriced, readFeed, tidy, type Listing } from './feed.ts';
import type { Display } from './store.ts';

export function recordedPrints(count: number): Display {
  const listings = readFeed(feed);
  const chosen = __RECORDED_PICK__.length
    ? __RECORDED_PICK__.map((id) => listings.find((listing) => listing.id === id)).filter((listing): listing is Listing => Boolean(listing))
    : highestPriced(listings, count);
  const prints = chosen.map((listing) => {
    const [width, height] = (sizes as Record<string, number[]>)[listing.id];
    const src = `/recorded/${listing.id}.jpg`;
    const srcset = `${src} ${width * .75}w, /recorded/large/${listing.id}.webp ${width}w`;
    return { ...tidy(listing), width, height, src, srcset };
  });
  return { prints, total: listings.length, feedback: '100.0' };
}
