import { fileURLToPath } from 'node:url';

export function problem(page: string) {
  const made = page.match(/ data-made="([^"]+)"/)?.[1];
  if (!(Date.now() - Date.parse(made ?? '') < 2 * 3_600_000))
    return `The page was last made at ${made}. Since then neither eBay nor Auction Nudge has answered, so visitors see old cards and prices.`;
  if (!page.includes('class="print"')) return 'The page shows no cards. That is right only while the shop is empty or closed for a holiday.';
  if (!/Shop all \d/.test(page)) return 'The cards come from Auction Nudge, because eBay refuses. Most likely something is wrong with the key.';
}

const wait = (minutes: number) => new Promise((done) => setTimeout(done, minutes * 60_000));

async function open(address: string) {
  const response = await fetch(address, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`it answers with status ${response.status}`);
  return response.text();
}

async function look(address: string) {
  try {
    await open(address);
    await wait(1);
    return problem(await open(address));
  } catch (error) {
    return `${address} can't be opened: ${error instanceof Error ? error.message : error}.`;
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
