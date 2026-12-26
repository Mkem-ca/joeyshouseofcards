export type Listing = {
  id: string;
  title: string;
  cents: number;
  href: string;
  photo: string;
  offers: boolean;
};

export type Shop = { listings: Listing[]; total?: number; feedback?: string };

const emoji = /\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F|[\u200D\uFE0F\u20E3]/gu;
const dollars = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', trailingZeroDisplay: 'stripIfInteger' });

const price = (cents: number) => `${dollars.format(cents / 100)} CAD`;

export function tidy(listing: Listing) {
  return {
    ...listing,
    title: listing.title.replace(emoji, ' ').replace(/\s+/g, ' ').trim(),
    price: price(listing.cents),
  };
}

export function highestPriced(listings: Listing[], count: number) {
  return [...listings].sort((a, b) => b.cents - a.cents).slice(0, count);
}

export function lowestPrice(listings: Listing[], total?: number) {
  if (!listings.length || listings.length !== total) return undefined;
  return price(Math.min(...listings.map(({ cents }) => cents)));
}
