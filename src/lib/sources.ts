import { fromAuctionNudge } from './auction-nudge.ts';
import { fromEbay, type Key } from './ebay.ts';
import type { Shop } from './listing.ts';

export async function fetchListings(key: Key): Promise<Shop> {
  const sources = [() => fromEbay(key), fromAuctionNudge];
  const problems: unknown[] = [];
  for (const source of sources) {
    try {
      const shop = await source();
      if (shop.listings.length) return shop;
      console.warn('A source says that the shop has no listings');
    } catch (error) {
      console.warn(String(error));
      problems.push(error);
    }
  }
  if (!problems.length) return { listings: [] };
  throw new AggregateError(problems, 'No source gave the listings');
}
