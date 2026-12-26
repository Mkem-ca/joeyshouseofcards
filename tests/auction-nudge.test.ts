import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { readFeed } from '../src/lib/auction-nudge.ts';
import { highestPriced, tidy } from '../src/lib/listing.ts';

const recorded = readFileSync(new URL('./recorded/auction-nudge-2026-12-24.txt', import.meta.url), 'utf8');

test('shows the six most expensive listings of the store, dearest first', () => {
  const listings = readFeed(recorded);
  assert.equal(listings.length, 90);
  assert.deepEqual(
    highestPriced(listings, 6).map(tidy).map(({ id, price }) => [id, price]),
    [
      ['407131916486', '$8,500 CAD'],
      ['407258574358', '$4,600 CAD'],
      ['407258565377', '$4,500 CAD'],
      ['406915432670', '$2,499.99 CAD'],
      ['406915441314', '$1,499.99 CAD'],
      ['407099850359', '$1,399.99 CAD'],
    ],
  );
});

test('a card shows the title without emoji and the price without empty cents, and nothing else changes', () => {
  const listings = readFeed(recorded);
  const shown = new Map(listings.map((listing) => [listing.id, tidy(listing)]));
  const titles = new Set([...shown.values()].map(({ title }) => title));
  assert.ok(titles.has('Auston Matthews Game Used CCM Pro Hockey Gloves Toronto Maple Leafs NHL Used'));
  assert.ok(titles.has('RJ Barrett 2019-20 Donruss Optic “The Rookies” Red Prizm /99 – BGS 9'));
  assert.ok(titles.has('2006 SP Authentic Future Watch Auto Evgeni Malkin RC /999 BGS 9 Auto 10 Penguins'));
  assert.equal(listings.filter(({ id, title }) => shown.get(id)!.title !== title).length, 8);
  assert.deepEqual(['407131916486', '406915432670'].map((id) => shown.get(id)!.price), ['$8,500 CAD', '$2,499.99 CAD']);
});

test('an answer that is not a list of listings is an error, not an empty store', () => {
  assert.throws(() => readFeed('<!doctype html><title>Down for maintenance</title>'));
  assert.throws(() => readFeed("AN_Item_items.init({item_html:'<table><tr><td>changed</td></tr></table>',container_attrs:''"));
});
