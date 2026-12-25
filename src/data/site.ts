export const site = {
  name: "Joey's Little House of Cards",
  otherNames: ['Joeys Little House of Cards', "Joey's House of Cards"],
  title: "Joey's Little House of Cards | Sports Cards and Comics",
  description:
    'Sports cards, comics and collectables from a dad who shares the hobby with his daughter. Shop on eBay, priced in Canadian dollars, or follow on Instagram.',
  address: 'https://joeyshouseofcards.com/',
};

export const links = {
  store: 'https://www.ebay.ca/usr/joeys_little_house_of_cards',
  instagram: 'https://www.instagram.com/joeyslittlehouseofcards/',
};

export const menu = [
  { label: 'About Us', href: '#about' },
  { label: 'Instagram', href: links.instagram },
  { label: 'eBay Store', href: links.store },
];

export const hero = {
  headline: ['Little was', 'a while ago.'],
  sentence: {
    text: 'A dad opened this shop to share his love of cards and comics with his daughter.',
    wide: [8],
    narrow: [9],
  },
  store: { label: 'Visit eBay Store', href: links.store },
  instagram: { label: 'Follow on Instagram', href: links.instagram },
  feedback: (rating: string) => `${Number(rating)}% positive feedback on eBay`,
};

export const grabs = {
  headline: 'Up for grabs.',
  count: 12,
  listing: 'See it on eBay',
  close: 'Close',
  store: (total?: number) => ({ label: total ? `Shop all ${total} on eBay` : 'Shop all on eBay', href: links.store }),
};

export const about = {
  headline: 'About Us',
  opening: { text: 'I started this to connect with my daughter over the love of collectables.', wide: [6, 11] },
  paragraphs: [
    {
      text: 'If you would like us to list your cards or collectibles for you just reach out to us to discuss commission rates.',
      wide: [10, 19],
      narrow: [10, 18],
    },
    {
      text: "Also if there's something special you want us to keep an eye out for just let us know and we'll reach out to you if we come across it.",
      wide: [8, 20],
      narrow: [7, 19],
    },
    {
      text: 'As we get new cards and sealed boxes in stock we typically post our favourites on Instagram.',
      wide: [11],
      narrow: [7, 14],
    },
  ],
  instagram: { label: '@joeyslittlehouseofcards', href: links.instagram },
};

export const footer = {
  owner: (year: number) => `© ${year} ${site.name}`,
  email: 'info@mkem.ca',
};
