import { fromEbay, type Key, type Shop } from './ebay.ts';
import { readFeed } from './feed.ts';

const auctionNudge =
  'https://www.auctionnudge.app/feed/item/js/' +
  'SellerID/joeys_little_house_of_cards/siteid/2/theme/details/lang/english/' +
  'MaxEntries/100/page/init/img_size/400/sortOrder/PricePlusShippingHighest';

async function fromAuctionNudge(): Promise<Shop> {
  const response = await fetch(auctionNudge, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ShopListings/1.0)' },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Auction Nudge answered ${response.status}`);
  return { listings: readFeed(await response.text()) };
}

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
