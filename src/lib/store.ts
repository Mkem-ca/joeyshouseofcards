import { inferRemoteSize } from 'astro/assets/utils';
import { EBAY_APP_ID, EBAY_CERT_ID } from 'astro:env/server';
import { grabs } from '../data/site.ts';
import { lowestPrice } from './listing.ts';
import { fromEbay, fromVercel, withPhotos, type Print } from './photos.ts';
import { remember } from './remember.ts';
import { fetchListings } from './sources.ts';

export type { Print };
export type Display = { prints: Print[]; total?: number; from?: string; feedback?: string };

const live = remember(14 * 60_000, async (): Promise<Display> => {
  const { listings, total, feedback } = await fetchListings({ id: EBAY_APP_ID, secret: EBAY_CERT_ID });
  const cards = await withPhotos(listings, grabs.count, inferRemoteSize);
  const prints = cards.map(import.meta.env.PROD ? fromVercel : fromEbay);
  return { prints, total, from: lowestPrice(listings, total), feedback };
});

export async function highestPricedPrints(): Promise<Display> {
  if (__RECORDED_STORE__) return (await import('./recorded.ts')).recordedPrints(grabs.count);
  return live();
}
