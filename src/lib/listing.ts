export type Listing = {
  id: string;
  title: string;
  price: string;
  cents: number;
  href: string;
  photo: string;
  offers: boolean;
};

export type Shop = { listings: Listing[]; total?: number; feedback?: string };

const emoji = /\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F|[\u200D\uFE0F\u20E3]/gu;

export function tidy(listing: Listing): Listing {
  return {
    ...listing,
    title: listing.title.replace(emoji, ' ').replace(/\s+/g, ' ').trim(),
    price: listing.price.replace(/\.00$/, ''),
  };
}

export function highestPriced(listings: Listing[], count: number) {
  return [...listings].sort((a, b) => b.cents - a.cents).slice(0, count);
}

export function lowestPrice(listings: Listing[], total?: number) {
  if (!listings.length || listings.length !== total) return undefined;
  return tidy(listings.reduce((low, next) => (next.cents < low.cents ? next : low))).price;
}
