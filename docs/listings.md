# Where the cards come from

The page shows the twelve listings with the highest price in the shop's eBay store, dearest first. The number is `count` in `src/data/site.ts`, and twelve is the most that the lines can hold. It fills every row: two cards on a phone, three from 700 pixels, four from 2,080. The same two widths are in `src/styles/prints.css`, `src/scripts/pegs.ts` and `src/scripts/route.ts`, and the 700 also in `src/scripts/ride.ts` and in `sizes` in `src/components/Prints.astro`. Titles are shown without emoji, and prices as "$8,500 CAD", without ".00" (`tidy` in `src/lib/listing.ts`).

Three more things come with eBay's answer: the number of listings and the lowest price for the button under the cards, "or best offer" in an open card whose listing takes offers, and the shop's feedback rating on the gold strip in the opening. An auction counts with its current bid. The button leaves the lowest price out on phones, and when not every listing came or could be used, for example when the store has more than 200.

## Which file does what

| In `src/lib/` | What it does |
| --- | --- |
| `store.ts` | What the page asks: the cards, the number of listings, the lowest price and the rating |
| `sources.ts` | Asks eBay first, then Auction Nudge |
| `ebay.ts`, `auction-nudge.ts` | The two sources |
| `listing.ts` | What a listing is. Sorts listings, and tidies title and price |
| `photos.ts` | Asks for each photo's size, leaves out cards whose photo is missing, and writes the addresses of the photos |
| `remember.ts` | Keeps the answer for a while |
| `recorded.ts` | The recorded cards, instead of live ones |

## The two sources

| Order | Source | Needs | Code |
| --- | --- | --- | --- |
| 1 | eBay's Browse API | `EBAY_APP_ID` and `EBAY_CERT_ID` | `src/lib/ebay.ts` |
| 2 | Auction Nudge, a feed of a seller's listings | Nothing | `src/lib/auction-nudge.ts` |

The second one steps in when eBay refuses, takes longer than 8 seconds for one of its two requests, or when there is no key. It knows neither how many listings there are nor which ones take offers, and it has no rating. Then the button reads "Shop all on eBay", and "or best offer" and the gold strip are left out.

- eBay gets two requests: one for a token, then one search for all listings of the seller, up to 200.
- `category_ids=0` isn't in eBay's documentation. It returns everything a seller has. If that ever stops, ask once per top category: 1, 212, 24409, 263076, 50116, 51, 63 and 64482.
- An answer counts only if at least 90% of the listings belong to `joeys_little_house_of_cards`, are priced in Canadian dollars and have a photo. Otherwise the second source is asked. Single listings that can't be used are left out, and their numbers are written into the log.
- An auction without a fixed price shows its current bid.
- The shop counts as empty only when both sources say so, for example while it is closed for a holiday. Then the page shows no cards. If only one says so, the cards of the other are shown. If the other fails, the whole answer counts as a failure.

## Photos

A card needs its photo's width and height, so the page asks eBay's photo server for the sixteen dearest and shows the first twelve that answer within 8 seconds. One broken photo costs one card, not the page. If more than half are missing, visitors keep the page from before.

Visitors load the photos from Vercel, not from eBay. Vercel takes eBay's largest version, makes it as wide as the screen needs and sends it as AVIF or WebP, at about a third of the weight. Nothing is cut off. The widths and the quality are in `conversion` in `photos.ts`, and `npm run test:page` fails when the page asks for something that Vercel wouldn't convert.

- A new card costs one conversion for each width and format that somebody asks for, eighteen at most. Vercel's free plan has 5,000 a month. The result is kept for a year, also after a deploy.
- If Vercel refuses a photo, the page shows eBay's own instead, on the line (`page.ts`) and up close (`sleeve.ts`), at about three times the weight. `npm run dev` always shows eBay's.
- On a phone a photo is 39% as wide as the page, but `sizes` in `Prints.astro` says 33. Phones have so many pixels that nobody sees the difference, and the photos weigh a quarter to a third less.

## How fresh the cards are

- Vercel keeps the finished page for 15 minutes. The first visitor after that still gets the old page while the new one is made. After a quiet night the first visitor can therefore see a card that was sold in the evening.
- `src/lib/remember.ts` also keeps the answer inside the running function, for 14 minutes (set in `store.ts`). Requests that don't get the page from Vercel's cache then don't cost a search each. It is one minute less than the page, or a new page could be made from an old answer.
- eBay allows 5,000 searches and 1,000 tokens a day. While everything works, the site needs at most 96 of each, whatever the number of visitors. While both sources fail, Vercel tries again every 30 seconds, as long as visitors come.
- If neither source answers, the page is sent with status 503 and without the cards. By Vercel's documentation such an answer is never kept, so visitors go on seeing the last good page. That page belongs to one deployment, and a new one starts without it: don't deploy while the cards are missing.

## When the cards stop coming

Visitors don't notice a failure: they get the reserve's cards, or the last good page, sold cards included. So GitHub opens the site every day, and each time a new version goes live (`.github/workflows/cards.yml`, `tests/live/cards.ts`). It also asks for every photo in every width, so Vercel has them ready before a visitor comes. When something is wrong three times within 45 minutes, it opens an issue called "The cards have stopped coming" and assigns it to the maintainer. GitHub emails them about it, unless they have switched that off in their notification settings.

| The issue says | Do this |
| --- | --- |
| eBay refuses | Sign in at developer.ebay.com with the account the key belongs to, and see whether the Production keyset is still active. Put a new Cert ID into Vercel's settings and deploy again |
| Neither source has answered | Look at Vercel's log for the reason. If only the reserve works again, the rest is as above |
| No cards | Nothing, if the shop is closed for a holiday |
| Vercel doesn't deliver a photo | Visitors see eBay's own meanwhile. Status 402: the free plan's 5,000 conversions are used up, see Image Optimization in Vercel. Status 400: Vercel's settings don't allow the address, see `conversion` in `photos.ts`. Status 502: Vercel didn't get the photo from eBay, so see whether it still exists |
| It can't be opened | With status 503, neither source has answered since this version went live, and there is no older page to show instead: do the same as for "Neither source has answered". Otherwise open the site yourself. If it works for you, Vercel's bot protection may have stopped the check |

The time the page was made stands in `data-made` on `<html>`. The check starts once the repository knows the address: `gh variable set SITE --body https://joeyshouseofcards.com/`. Do that after the domain shows this site, see [launch.md](launch.md#5-afterwards). Without it, nothing runs. The visit after a deploy also needs the Vercel project to be connected to this repository, because Vercel then tells GitHub that a new version is live. In a public repository GitHub switches a schedule off after 60 days without a change, so the check switches itself on again each time.

## Settings

| Name | Where | What it does |
| --- | --- | --- |
| `EBAY_APP_ID`, `EBAY_CERT_ID` | `.env` on your computer, environment variables on Vercel | The eBay key. The Cert ID is a password |
| `DEV_HOST` | `.env` | Address for `npm run dev`, if it shouldn't be localhost. With an address of your own network you can open the page on a phone |
| `STORE=recorded` | Before `npm run build`. `npm run build:recorded` sets it for you | Recorded cards instead of live ones |
| `PICK=id,id` | Before `npm run build:recorded` | Chooses other recorded cards. The ids are the names of the files in `tests/recorded/photos/` |

`.env.example` shows the format. All of them are optional.

## Recorded cards

`npm run build:recorded` makes a plain folder, `dist`, with the listings of 25 December 2026 from `tests/recorded/`. It needs no internet, and it looks the same every time, which helps when you compare two versions. `STORE=recorded npx astro preview` then shows it at http://localhost:4330.

Put a choice before the build to see special cases:

| Before `npm run build:recorded` | Shows |
| --- | --- |
| `PICK=0` | No cards at all |
| `PICK=407122667041` | One card with a long title in capitals |
| `PICK=407099856165,406942182583` | A long title and a photo in landscape |
| `PICK=407131916486,407258574358,407258565377,406915432670,406915441314` | Five cards. Add `407099850359,407102558883` for seven |
