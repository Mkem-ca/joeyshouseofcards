import type { Listing } from './feed.ts';

export type Key = { id?: string; secret?: string };
export type Shop = { listings: Listing[]; total?: number; feedback?: string };

type Money = { value: string; currency: string };
type Item = {
  legacyItemId: string;
  title: string;
  price?: Money;
  currentBidPrice?: Money;
  image?: { imageUrl?: string };
  seller?: { username: string; feedbackPercentage: string };
  buyingOptions?: string[];
};
type Answer = { itemSummaries?: Item[]; total: number };

const seller = 'joeys_little_house_of_cards';
const search = new URLSearchParams({
  category_ids: '0',
  limit: '200',
  sort: '-price',
  filter: `sellers:{${seller}},buyingOptions:{FIXED_PRICE|AUCTION}`,
});

function listing(item: Item): Listing[] {
  const price = item.price ?? item.currentBidPrice;
  const amount = Number(price?.value);
  const photo = item.image?.imageUrl?.match(/^https:\/\/i\.ebayimg\.com\/(?:thumbs\/)?(images\/g\/[\w~-]+)\/s-l\d+\.\w+$/)?.[1];
  if (item.seller?.username !== seller || price?.currency !== 'CAD' || !(amount > 0) || !photo) return [];
  return [
    {
      id: item.legacyItemId,
      title: item.title.replace(/\s+/g, ' ').trim(),
      price: `C $${amount.toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      cents: Math.round(amount * 100),
      href: `https://www.ebay.ca/itm/${item.legacyItemId}`,
      photo: `https://i.ebayimg.com/${photo}`,
      offers: item.buyingOptions?.includes('BEST_OFFER') ?? false,
    },
  ];
}

export function read({ itemSummaries = [], total }: Answer): Shop {
  const listings = itemSummaries.flatMap(listing);
  if (total !== 0 && (!listings.length || listings.length < itemSummaries.length * 0.9))
    throw new Error(`Only ${listings.length} of ${itemSummaries.length} listings from eBay could be used`);
  const usable = new Set(listings.map(({ id }) => id));
  const dropped = itemSummaries.map(({ legacyItemId }) => legacyItemId).filter((id) => !usable.has(id));
  if (dropped.length) console.warn(`Listings from eBay that could not be used: ${dropped.join(', ')}`);
  const own = itemSummaries.find((item) => item.seller?.username === seller);
  return { listings, total, feedback: own?.seller?.feedbackPercentage };
}

async function ask(path: string, options: RequestInit) {
  const response = await fetch(`https://api.ebay.com${path}`, { ...options, signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`eBay answered ${response.status}`);
  return response.json();
}

export async function fromEbay({ id, secret }: Key): Promise<Shop> {
  if (!id || !secret) throw new Error('The eBay key is missing');
  const { access_token } = await ask('/identity/v1/oauth2/token', {
    method: 'POST',
    headers: { Authorization: `Basic ${btoa(`${id}:${secret}`)}` },
    body: new URLSearchParams({ grant_type: 'client_credentials', scope: 'https://api.ebay.com/oauth/api_scope' }),
  });
  return read(
    await ask(`/buy/browse/v1/item_summary/search?${search}`, {
      headers: { Authorization: `Bearer ${access_token}`, 'X-EBAY-C-MARKETPLACE-ID': 'EBAY_CA' },
    }),
  );
}
