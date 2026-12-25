import type { Listing, Shop } from './listing.ts';

const address =
  'https://www.auctionnudge.app/feed/item/js/' +
  'SellerID/joeys_little_house_of_cards/siteid/2/theme/details/lang/english/' +
  'MaxEntries/100/page/init/img_size/400/sortOrder/PricePlusShippingHighest';

const entities: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
};

function decode(text: string) {
  return text
    .replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (whole, code: string) => {
      if (!code.startsWith('#')) return entities[code.toLowerCase()] ?? whole;
      const point = Number(code.replace(/^#(x?)/i, '0$1'));
      return point <= 0x10ffff ? String.fromCodePoint(point) : whole;
    })
    .replace(/\s+/g, ' ')
    .trim();
}

export function readFeed(source: string): Listing[] {
  const body = source.match(/_items\.init\(\{[\s\S]*?item_html:'([\s\S]*?)',container_attrs:/)?.[1];
  if (body === undefined) throw new Error('The store feed has no list of items');
  const markup = body.replace(/\\(["'/])/g, '$1');
  const blocks = markup.split('<table').slice(1);
  const listings = blocks.flatMap((block) => {
    const link = block.match(/<td class="title"[^>]*><a href="https:\/\/www\.ebay\.ca\/itm\/(\d+)[^"]*"[^>]*>([\s\S]*?)<\/a>/);
    const photo = block.match(/<img src="(https:\/\/i\.ebayimg\.com\/images\/g\/[\w~-]+)\/s-l\d+\.\w+"/);
    const price = decode(block.match(/<div class="price"><b>([\s\S]*?)<\/b>/)?.[1] ?? '');
    const amount = price.match(/^C \$([\d,]+\.\d{2})$/);
    if (!link || !photo || !amount) return [];
    return {
      id: link[1],
      title: decode(link[2]),
      price,
      cents: Math.round(Number(amount[1].replaceAll(',', '')) * 100),
      href: `https://www.ebay.ca/itm/${link[1]}`,
      photo: photo[1],
      offers: false,
    };
  });
  if (blocks.length > 0 && listings.length === 0) throw new Error('The store feed could not be read');
  return listings;
}

export async function fromAuctionNudge(): Promise<Shop> {
  const response = await fetch(address, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ShopListings/1.0)' },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Auction Nudge answered ${response.status}`);
  return { listings: readFeed(await response.text()) };
}
