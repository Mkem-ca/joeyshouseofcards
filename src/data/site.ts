export const site = {
  name: "Joey's Little House of Cards",
  otherNames: ['Joeys Little House of Cards', "Joey's House of Cards"],
  title: "Joey's Little House of Cards | Sports Cards and Comics",
  description:
    'Sports cards, comics and collectables from a dad who shares the hobby with his daughter. Shop on eBay, priced in Canadian dollars, or follow on Instagram.',
  picture:
    "Joey's Little House of Cards logo beside a house of playing cards. A green slime monster sticks out its tongue from the roof while a smaller one looks up.",
  address: 'https://joeyshouseofcards.com/',
};

const email = 'info@mkem.ca';

export const links = {
  store: 'https://www.ebay.ca/usr/joeys_little_house_of_cards',
  feedback: 'https://www.ebay.ca/fdbk/feedback_profile/joeys_little_house_of_cards',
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
    text: 'A dad opened this shop to share his love of sports cards and comics with his daughter.',
    wide: [10],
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
  offers: 'or best offer',
  store: (total?: number, from?: string) => ({
    label: from ? `Shop all ${total} from ${from.replace(' ', '\u00a0')}` : total ? `Shop all ${total} on eBay` : 'Shop all on eBay',
    href: links.store,
  }),
};

export const about = {
  headline: 'About Us',
  opening: { text: 'I started this to connect with my daughter over the love of collectables.', wide: [6, 11] },
  paragraphs: [
    {
      text: "We're in Canada and buy, sell and trade modern and vintage sports cards and comics, with a focus on basketball.",
      wide: [8, 15],
      narrow: [8, 13],
    },
    {
      text: 'We can also list your cards for you on commission. Looking for something special? Email us or DM us on Instagram.',
      wide: [10, 14],
      narrow: [9, 14],
    },
    {
      text: 'Not everything on our Instagram is on eBay, so if you like something there, just ask.',
      wide: [8],
    },
  ],
  instagram: { label: '@joeyslittlehouseofcards', href: links.instagram },
  email: { label: 'Email us', href: `mailto:${email}` },
};

export const footer = {
  owner: (year: number) => `© ${year} ${site.name}`,
  email,
};
