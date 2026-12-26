import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { highestPriced, lowestPrice } from '../src/lib/listing.ts';
import { withPhotos } from '../src/lib/photos.ts';
import { remember } from '../src/lib/remember.ts';
import { fetchListings } from '../src/lib/sources.ts';

const recorded = (name: string) => readFileSync(new URL(`./recorded/${name}`, import.meta.url), 'utf8');
const store = recorded('ebay-2026-12-25.json');
const feed = recorded('auction-nudge-2026-12-24.txt');
const key = { id: 'id', secret: 'secret' };
const refused = () => new Response('', { status: 503 });

function answer(t: { mock: typeof test.mock }, ebay: () => Response, auctionNudge: () => Response) {
  t.mock.method(globalThis, 'fetch', async (address: string) => {
    const { host, pathname } = new URL(address);
    if (host !== 'api.ebay.com') return auctionNudge();
    return pathname.endsWith('/token') ? Response.json({ access_token: 'token' }) : ebay();
  });
  t.mock.method(console, 'warn', () => {});
}

test('eBay gives the listings, how many there are and the rating', async (t) => {
  answer(t, () => new Response(store), refused);
  const { listings, total, feedback } = await fetchListings(key);
  assert.deepEqual([listings.length, total, feedback], [90, 90, '100.0']);
  assert.deepEqual(highestPriced(listings, 1), [
    {
      id: '407131916486',
      title: 'Invincible #1 CGC 9.6 White Pages 2003 1st Print 1st Invincible Omni-Man',
      price: 'C $8,500.00',
      cents: 850000,
      href: 'https://www.ebay.ca/itm/407131916486',
      photo: 'https://i.ebayimg.com/images/g/XfYAAeSwan9qc1l9',
      offers: true,
    },
  ]);
  assert.equal(listings.filter(({ offers }) => offers).length, 88);
});

test('the lowest price is named only when every listing was read', async (t) => {
  answer(t, () => new Response(store), refused);
  const { listings, total } = await fetchListings(key);
  assert.equal(lowestPrice(listings, total), 'C $10');
  assert.equal(lowestPrice(listings, 250), undefined);
  answer(t, refused, () => new Response(feed));
  const reserve = await fetchListings(key);
  assert.equal(lowestPrice(reserve.listings, reserve.total), undefined);
});

test('Auction Nudge steps in when eBay refuses, the key is missing or the listings are not ours', async (t) => {
  const others = store.replaceAll('joeys_little_house_of_cards', 'somebody_else');
  for (const [ebay, known] of [
    [refused, key],
    [() => new Response(store), {}],
    [() => new Response(others), key],
  ] as const) {
    answer(t, ebay, () => new Response(feed));
    const { listings, total } = await fetchListings(known);
    assert.deepEqual([listings.length, total], [90, undefined]);
  }
});

test('no answer from either is an error, not an empty shop', async (t) => {
  answer(t, refused, refused);
  await assert.rejects(fetchListings(key));
});

test('one odd listing costs itself, not the others', async (t) => {
  const odd = JSON.parse(store);
  delete odd.itemSummaries[0].seller;
  delete odd.itemSummaries[1].image.imageUrl;
  answer(t, () => Response.json(odd), refused);
  assert.equal((await fetchListings(key)).listings.length, 88);
  answer(t, refused, () => new Response(feed.replace('Invincible #1', 'Invincible &#1114112;')));
  assert.equal((await fetchListings(key)).listings.length, 90);
});

test('the shop is empty only when both sources say so', async (t) => {
  const none = () => Response.json({ total: 0, limit: 200, offset: 0 });
  const nothing = () => new Response(`AN_Item_items.init({item_html:'<p class="no-items">No items found.</p>',container_attrs:''`);
  answer(t, none, nothing);
  const { listings } = await fetchListings(key);
  assert.deepEqual(await withPhotos(listings, 12, () => Promise.reject()), []);
  answer(t, none, () => new Response(feed));
  assert.equal((await fetchListings(key)).listings.length, 90);
  for (const [ebay, auctionNudge] of [[none, refused], [refused, nothing]]) {
    answer(t, ebay, auctionNudge);
    await assert.rejects(fetchListings(key));
  }
});

test('a photo that is missing or never comes costs its card, not the page', { timeout: 5000 }, async (t) => {
  answer(t, () => new Response(store), refused);
  const { listings } = await fetchListings(key);
  const [missing, silent, ...rest] = highestPriced(listings, 14);
  const prints = await withPhotos(
    listings,
    12,
    async (address) => {
      if (address.startsWith(missing.photo)) throw new Error('404');
      if (address.startsWith(silent.photo)) await new Promise(() => {});
      return { width: 1200, height: 1600 };
    },
    20,
  );
  assert.deepEqual(prints.map(({ id }) => id), rest.map(({ id }) => id));
});

test('when most photos are missing, the page before stays', async (t) => {
  answer(t, () => new Response(store), refused);
  const { listings } = await fetchListings(key);
  const [only] = highestPriced(listings, 1);
  await assert.rejects(
    withPhotos(listings, 12, async (address) => {
      if (!address.startsWith(only.photo)) throw new Error('404');
      return { width: 1200, height: 1600 };
    }),
  );
});

test('the dearest card stays when eBay gives the address of its small photo', async (t) => {
  answer(t, () => new Response(store.replaceAll('/images/g/XfYAAeSwan9qc1l9/', '/thumbs/images/g/XfYAAeSwan9qc1l9/')), refused);
  const { listings } = await fetchListings(key);
  assert.equal(highestPriced(listings, 1)[0].photo, 'https://i.ebayimg.com/images/g/XfYAAeSwan9qc1l9');
});

test('requests that get past the page cache share one answer from eBay, and a failure is asked again', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  let searches = 0;
  let works = false;
  answer(t, () => (searches++, works ? new Response(store) : refused()), refused);
  const shop = remember(14 * 60_000, () => fetchListings(key));
  await assert.rejects(shop());
  works = true;
  await Promise.all([shop(), shop(), shop()]);
  t.mock.timers.tick(14 * 60_000 - 1);
  await shop();
  assert.equal(searches, 2);
  t.mock.timers.tick(1);
  await shop();
  assert.equal(searches, 3);
});
