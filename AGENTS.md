# Joey's Little House of Cards

The website of a small Canadian shop for sports cards and comics, https://joeyshouseofcards.com. One page, made with Astro and TypeScript for Vercel. The cards on it come live from the shop's eBay store. Everything that gets into `main` goes live by itself.

## Read first

| Before you work on | Read |
| --- | --- |
| The logo, colours, fonts or artwork, here or for anything else the shop needs | `brand/README.md` |
| The cards and prices, the eBay key, limits | `docs/listings.md` |
| How the monsters and the cards move | `docs/motion.md` |
| Styles, caching, speed, or a line that looks odd | `docs/build.md` |
| The live site, Vercel's settings, the domain, going back to an earlier version | `docs/launch.md` |
| Sending a change | `CONTRIBUTING.md` |

## Commands

- `npm ci` installs everything. Node 26 or newer. Don't run the `npm audit fix --force` that it suggests: it puts Astro back to version 5, for tools that never reach the site.
- `npm run dev` starts the site at http://localhost:4330. It works without a key, but not without the internet. When an agent starts it, Astro moves it into the background: `npx astro dev stop` ends it.
- `npm test`, `npm run check` and `npm run test:page` have to pass before every pull request. Only the last one draws the page: it builds the site for Vercel and opens it with recorded cards.
- `npm run build` makes the version for Vercel. `npm run build:recorded` makes a plain folder, `dist`, with recorded cards and without the internet. `STORE=recorded npx astro preview` shows it, and `npx astro preview stop` ends it.

## Where things are

- `src/data/site.ts`: every word and link on the page. `wide` and `narrow` beside a text say after how many words a line breaks, on a computer and on a phone. Without `narrow`, phones use `wide` too. After a changed sentence, count again or leave them out. `more` beside a button's label holds the words that phones leave out. The buttons have fixed widths in `src/styles/page.css`, and the one in an open card in `inspection.css`, measured for their present words. The yellow one and the gold strip grow by themselves. After a new word, look at the gap before the arrow at 390, 800 and 1440 pixels
- `src/pages/index.astro`, `src/layouts/Page.astro`, `src/components/`: the page
- `src/styles/`: `page.css`, `prints.css` (the cards on the line), `inspection.css` (a card up close)
- `src/art/`: the drawings of the page. `src/scripts/`: how they move, started by `page.ts`
- `src/lib/`: where the cards come from
- `public/`: files that are served as they are
- `tests/`: `npm test` runs the files at the top. `built/` needs a finished build, `live/` is the look at the real site, daily and after each deploy once it is switched on, and `recorded/` holds the shop's listings and photos of 24 and 25 December 2026
- `brand/`: logo, artwork, fonts and colours for use outside the page. The site doesn't load anything from it

## Rules

- The logo, Big and Little, all other drawings and the colours are final. Don't redraw, regenerate or restyle them. If a task needs that, stop and ask.
- Never invent a price, a number, a review or a claim. Cards appear only in the shop's own photos.
- Browsers keep `public/fonts`, `public/brand` and `public/social-card-2.jpg` for a year. A changed file needs a new name. Change it everywhere in `src/`, because some files are named twice, and put it with its checksum into `tests/kept-for-a-year.json`. `npm test` and `npm run test:page` fail until both are done.
- Keys belong in `.env` or in Vercel's settings. Never commit, print or log them, and never send them to the browser. The page has to work without them.
- In a scroll or animation frame, read sizes first and write after. Move elements only with `transform` and `opacity`. Only the outlines of the monsters and the lines are redrawn, by `draw.ts`, `inking.ts`, `wire.ts` and `inspection.ts`.
- Everything works with a mouse, by touch and with a keyboard, and stands still for people who prefer reduced motion.
- The page has no code comments. If a line needs a reason, write it down in `docs/build.md`.
- No new packages, trackers or requests to other sites without asking.
- Don't commit or push unless you were asked to. Send changes as a pull request. Only the maintainer pushes to `main`.

## Check your work

Look at the page at 1440 and 390 pixels wide, with a card opened and closed, and at its end, where the monsters build with the last two cards. After new words or sizes, look at 195 pixels too: that is a phone enlarged to 200%. For anything that touches the edges of the screen, look in Safari on an iPhone too. It treats them differently from Chrome.
