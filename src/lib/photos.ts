import { highestPriced, tidy, type Listing } from './listing.ts';

type Size = { width: number; height: number };
export type Print = Listing & Size & { src: string; srcset?: string };

const edges = [400, 500, 640, 960, 1200, 1600];
const spare = 4;

function print(listing: Listing, { width, height }: Size): Print {
  const share = width / Math.max(width, height);
  return {
    ...tidy(listing),
    width,
    height,
    src: `${listing.photo}/s-l960.jpg`,
    srcset: edges.map((edge) => `${listing.photo}/s-l${edge}.webp ${Math.round(edge * share)}w`).join(', '),
  };
}

function within<T>(patience: number, work: Promise<T>) {
  return new Promise<T>((done, fail) => {
    const timer = setTimeout(() => fail(new Error(`No answer within ${patience} ms`)), patience);
    work.then(done, fail).finally(() => clearTimeout(timer));
  });
}

export async function withPhotos(
  listings: Listing[],
  count: number,
  measure: (address: string) => Promise<Size>,
  patience = 8000,
): Promise<Print[]> {
  const tries = await Promise.all(
    highestPriced(listings, count + spare).map(async (listing) => {
      const address = `${listing.photo}/s-l1600.jpg`;
      try {
        return [print(listing, await within(patience, measure(address)))];
      } catch (error) {
        console.warn(`Left out ${listing.href}, no photo at ${address}: ${error}`);
        return [];
      }
    }),
  );
  const prints = tries.flat().slice(0, count);
  const wanted = Math.min(count, listings.length);
  if (prints.length < wanted / 2) throw new Error(`Only ${prints.length} of ${wanted} photos from eBay could be read`);
  return prints;
}
