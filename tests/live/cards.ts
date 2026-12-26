import { fileURLToPath } from 'node:url';

export function problem(page: string) {
  const made = page.match(/ data-made="([^"]+)"/)?.[1];
  if (!(Date.now() - Date.parse(made ?? '') < 2 * 3_600_000))
    return `The page was last made at ${made}. Since then neither eBay nor Auction Nudge has answered, so visitors see old cards and prices.`;
  if (!page.includes('class="print"')) return 'The page shows no cards. That is right only while the shop is empty or closed for a holiday.';
  if (!/Shop all \d/.test(page)) return 'The cards come from Auction Nudge, because eBay refuses. Most likely something is wrong with the key.';
}

const wait = (minutes: number) => new Promise((done) => setTimeout(done, minutes * 60_000));

const reason = (error: unknown) => (error instanceof Error ? error.message : error);

async function open(address: string | URL, accept = '*/*') {
  const response = await fetch(address, { headers: { accept }, signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`it answers with status ${response.status}`);
  return response.text();
}

async function missing(page: string, address: string) {
  const photos = new Set(page.replaceAll('&amp;', '&').match(/\/_vercel\/image\?[^" ]+/g));
  for (const photo of photos) {
    try {
      await open(new URL(photo, address), 'image/avif,image/webp');
    } catch (error) {
      return `Vercel doesn't deliver a photo (${reason(error)}): ${photo}. Visitors get eBay's own photo instead, which weighs about three times as much.`;
    }
  }
}

async function look(address: string) {
  try {
    await open(address);
    await wait(1);
    const page = await open(address);
    return problem(page) ?? (await missing(page, address));
  } catch (error) {
    return `${address} can't be opened: ${reason(error)}.`;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let found = await look(process.argv[2]);
  for (let again = 0; found && again < 2; again++) {
    await wait(20);
    found = await look(process.argv[2]);
  }
  if (found) {
    console.log(`${found}\n\nWhat to do is in docs/listings.md, under "When the cards stop coming".`);
    process.exitCode = 1;
  }
}
