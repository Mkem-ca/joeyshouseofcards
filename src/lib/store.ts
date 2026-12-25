import { inferRemoteSize } from 'astro/assets/utils';
import { EBAY_APP_ID, EBAY_CERT_ID } from 'astro:env/server';
import { grabs } from '../data/site.ts';
import { fetchListings } from './listings.ts';
import { withPhotos, type Print } from './photos.ts';
import { remember } from './remember.ts';

export type { Print };
export type Display = { prints: Print[]; total?: number; feedback?: string };

const live = remember(14 * 60_000, async (): Promise<Display> => {
  const { listings, total, feedback } = await fetchListings({ id: EBAY_APP_ID, secret: EBAY_CERT_ID });
  return { prints: await withPhotos(listings, grabs.count, inferRemoteSize), total, feedback };
});

export async function highestPricedPrints(): Promise<Display> {
  if (__RECORDED_STORE__) return (await import('./recorded.ts')).recordedPrints(grabs.count);
  return live();
}
