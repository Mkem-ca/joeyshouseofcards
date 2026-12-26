import { highestPriced, tidy, type Listing } from './listing.ts';

type Size = { width: number; height: number };
type Card = ReturnType<typeof tidy> & Size;
export type Print = Card & { src: string; srcset?: string };

export const conversion = {
  sizes: [320, 400, 480, 640, 760, 1600],
  qualities: [80],
  formats: ['image/avif', 'image/webp'],
  domains: [],
  remotePatterns: [{ protocol: 'https', hostname: '^i\\.ebayimg\\.com$', pathname: '^/images/g/[\\w~-]+/s-l1600\\.jpg$', search: '' }],
};
const edges = [400, 500, 640, 960, 1200, 1600];
const spare = 4;

const original = (card: Card) => `${card.photo}/s-l960.jpg`;

export function fromVercel(card: Card): Print {
  const photo = encodeURIComponent(`${card.photo}/s-l1600.jpg`);
  const srcset = conversion.sizes
    .filter((_, i, sizes) => !i || sizes[i - 1] < card.width)
    .map((size) => `/_vercel/image?url=${photo}&w=${size}&q=${conversion.qualities[0]} ${Math.min(size, card.width)}w`);
  return { ...card, src: original(card), srcset: srcset.join(', ') };
}

export function fromEbay(card: Card): Print {
  const share = card.width / Math.max(card.width, card.height);
  const srcset = edges.map((edge) => `${card.photo}/s-l${edge}.webp ${Math.round(edge * share)}w`);
  return { ...card, src: original(card), srcset: srcset.join(', ') };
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
): Promise<Card[]> {
  const tries = await Promise.all(
    highestPriced(listings, count + spare).map(async (listing) => {
      const address = `${listing.photo}/s-l1600.jpg`;
      try {
        const { width, height } = await within(patience, measure(address));
        return [{ ...tidy(listing), width, height }];
      } catch (error) {
        console.warn(`Left out ${listing.href}, no photo at ${address}: ${error}`);
        return [];
      }
    }),
  );
  const cards = tries.flat().slice(0, count);
  const wanted = Math.min(count, listings.length);
  if (cards.length < wanted / 2) throw new Error(`Only ${cards.length} of ${wanted} photos from eBay could be read`);
  return cards;
}
