import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { grabs } from '../../src/data/site.ts';
import { problem } from '../live/cards.ts';

process.env.EBAY_APP_ID = process.env.EBAY_CERT_ID = 'test';
const file = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url));
const { routes, images } = JSON.parse(String(file('.vercel/output/config.json')));
const home = routes.find(({ dest }: { dest?: string }) => dest?.startsWith('/_isr?')).dest.replace('$1', '/');
const entry = new URL('../../.vercel/output/functions/_isr.func/.vercel/output/server/entry.mjs', import.meta.url);
const { default: page } = await import(entry.href);
const visit = () => page.fetch(new Request(new URL(home, 'https://example.com')));

test('without an answer from the shop the page is a 503, so Vercel keeps the last good one', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('', { status: 500 }));
  t.mock.method(console, 'warn', () => {});
  t.mock.method(console, 'error', () => {});
  assert.equal((await visit()).status, 503);
});

test('with an answer it shows the cards, and every file it asks for exists', async (t) => {
  t.mock.method(globalThis, 'fetch', async (input: string | URL | Request) => {
    const { host, pathname } = new URL(input instanceof Request ? input.url : input);
    if (host !== 'api.ebay.com') return new Response(file('tests/recorded/photos/407131916486.jpg'));
    return pathname.endsWith('/token')
      ? Response.json({ access_token: 'token' })
      : new Response(file('tests/recorded/ebay-2026-12-25.json'));
  });
  const response = await visit();
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.equal(html.match(/class="print"/g)?.length, Math.min(grabs.count, 12));
  assert.equal(problem(html), undefined);
  assert.match(problem(html.replace(/data-made="[^"]+/, 'data-made="2026-12-01T00:00:00Z'))!, /old cards/);
  const photos = html.replaceAll('&amp;', '&').match(/\/_vercel\/image\?[^" ]+/g) ?? [];
  const [source] = images.remotePatterns;
  assert.ok(photos.length > 12);
  for (const photo of photos) {
    const { searchParams } = new URL(photo, 'https://example.com');
    const { hostname, pathname, search } = new URL(searchParams.get('url')!);
    assert.ok(images.sizes.includes(Number(searchParams.get('w'))) && images.qualities.includes(Number(searchParams.get('q'))), photo);
    assert.ok(new RegExp(source.hostname).test(hostname) && new RegExp(source.pathname).test(pathname) && search === source.search, photo);
  }
  const asked = [...html.matchAll(/(?:href|src)="(\/[^"]+\.\w+)"|url\(["']?(\/[^"')]+)|https:\/\/joeyshouseofcards\.com(\/[^"]+\.\w+)"/g)];
  const files = asked.map(([, ...found]) => found.find(Boolean)).filter((path) => !path!.startsWith('/_vercel/'));
  assert.ok(files.length > 10);
  assert.deepEqual(files.filter((path) => !existsSync(new URL(`../../.vercel/output/static${path}`, import.meta.url))), []);
});
