# How the site is built

One page, made with Astro 7, for Vercel. Unknown addresses get `src/pages/404.astro`, a fixed page that answers "not found" and sends people to the front page.

| What | Where |
| --- | --- |
| Words and links | `src/data/site.ts` |
| Page and its head | `src/pages/index.astro`, `src/layouts/Page.astro` |
| The clothesline with its cards and pegs | `src/components/Prints.astro`, `src/components/Peg.astro` |
| Drawings | `src/art/` |
| When something moves | `src/scripts/interval.ts`: the first movement after 1.5 seconds, then one every 4. Both numbers are at the top |
| How the monsters move | `src/scripts/`: `house.ts` and `poses.ts` (the opening), `pegs.ts`, `sill.ts` (the face in the slime), `binder.ts`, and `player.ts` and `draw.ts` for all of them |
| A card up close | `src/components/Inspection.astro`, `src/styles/inspection.css`, `src/scripts/inspection.ts` (opening, closing, dragging) and `sleeve.ts` (the blue case and the sharp photo) |
| The little one's ride down the page | `src/scripts/ride.ts` (the traveller), `route.ts` (measures the way) and `wire.ts` (the lines bend and swing) |
| The ending | `src/scripts/ending.ts` (what happens when), `roof.ts` (the two cards and the fall) and `exit.ts` (out of the binder and back) |
| How all of this plays together | `docs/motion.md` |
| Asking for the listings | `src/lib/ebay.ts` (eBay, with the shop's key), `src/lib/listings.ts` (the order of the sources, and Auction Nudge), `src/lib/feed.ts` (reads Auction Nudge's answer, sorts and tidies), `src/lib/photos.ts` (asks each photo's size, and leaves out cards whose photo is missing), `src/lib/remember.ts` (keeps the answer for 14 minutes) |
| The prints with their photo sizes | `src/lib/store.ts` |
| The check that builds the site and draws the page | `tests/built/page.test.ts`, started by `npm run test:page` |
| The daily look at the live site | `.github/workflows/cards.yml`, `tests/live/cards.ts`, see `docs/listings.md` |
| Listings of 24 and 25 December 2026, for building and testing without the internet | `src/lib/recorded.ts`, `tests/recorded/` |

## Small things that are there for a reason

| What | Why |
| --- | --- |
| `.shop-end` has a 2 pixel shadow upwards in the colour of the ground | Without it a thin blue line shows between the cards and the slime at 125% and 150% scaling |
| The frame of a photo is an outline that starts 1 pixel inside the photo | A box shadow leaves pale dashes along the edge of a tilted card |
| `z-index` 3 on `.opening`, 2 on `.prints`, 1 on `.shop-end`, 4 on the header | The tongue of the face in the slime stays clickable, and the shadow of the lowest cards stays visible |
| The hook `live-home` in `astro.config.mjs` | It has the front page made when somebody visits. Without it the page would be made once per deploy, and its cards and prices would stay as they were. `npm run test:page` watches this |
| `oldest` in `astro.config.mjs`, and `--full` with the two `@supports` lines in `page.css` | iPhones that stopped at iOS 15. The build used to shorten `max-width` into a form that Safari knows only since 16.4, and those phones got the computer layout. They also don't know the unit `cqw`, on which all sizes hang, nor `overflow: clip` |
| `together` in `Prints.astro` | Keeps "2007-08", "BGS 9.5" and "/99" on one line |
| `headers` in `vercel.json` and `tests/files.test.ts` | See "What is kept for how long". A changed file needs a new name, and the test fails without one |
| Barlow in two files per weight, split by `unicode-range` in `page.css` | The first holds everything English needs, at two thirds of the size. The second, with letters such as č and ł, loads only when a title has one |
| `Almost Barlow` and `Almost Lilita` in `page.css` | Until the real letters arrive, the browser shows Arial at the same width and height. The text neither wraps differently nor jumps when they take over |
| `preload` in `Page.astro`, styles inside the page (`inlineStylesheets`) | Letters and styles start to load with the first bytes. On a slow phone the real letters came after 2.6 seconds, now after 0.7 |
| The last lines of `house.ts` | The photos wait until letters and script have had their turn (`loading="lazy"`), then all twelve load at once, so none is missing after a quick scroll |
| `passthroughImageService` in `astro.config.mjs` | The page converts no pictures. Without this line Vercel's function carried a 19 MB image converter |
| The slashes in `.vercelignore` | `/brand` keeps only the folder at the top away from Vercel. Without the slash the line also takes `public/brand`, and the logo is missing on the site. `tests/files.test.ts` watches this |
| The shake in `wire.ts` starts from `pointermove`, not from `pointerenter` or `:hover` | Only a mouse that has really moved starts it, once, and not while the page scrolls. At a card's lower edge the shake used to push the card out from under the mouse and back, without end |
| `at-the-foot` in `page.css`, set by the observer at the end of `house.ts`. It turns `html` and `body` lime, while `main` carries the sky | Safari shows that colour below the end of the page, behind the toolbar of an iPhone. Without it a blue band stood under the slime. On phones the body has to change as well, because its colour lies over the one of `html`. On wider screens it doesn't, or the bar at the top would turn green |
| `body::after` in `page.css`, for windows from 600 pixels | On an iPad the page bounces at its end, and a navy strip flashed up under the slime. This paints 40% of the window's height in lime below the page. A shadow, because it doesn't make the page longer, and a real transform, because Safari cuts it off at the page's edge otherwise |
| `on-the-line` in `page.css`, set right below it in `house.ts` | Safari tints its own bars with the colour of `body`. Behind the cards that colour is navy, otherwise a turquoise haze lay over them at the bars. Phones go by the middle of the window, wider screens by its top edge, where their bar is |
| Every `:hover` colour stands in `@media (hover: hover)` | On a phone the buttons stayed yellow after a touch |
| `quiet` in `inspection.ts` and `prints.css` | After a swipe Safari left the white focus ring round the card. The first key brings it back, so people who use the keyboard still see where they are |
| `in-page` in `inspection.ts` and `inspection.css` | On an iPhone and iPad a card up close opens inside the page, not as a modal dialog. Safari draws nothing under its own bars that is fixed or modal, so the card and its burst were cut off in a straight line there. What a modal dialog does by itself is done by hand in this case: the rest of the page is `inert`, Escape closes, and the place follows when the phone is turned |
| `viewport-fit=cover` in `Page.astro`, with `--before` and `--after` in `page.css` | On an iPhone held sideways Safari kept a strip free on both sides and filled it with the colour of the page: turquoise beside the navy cards, lime at the foot. Now the drawings run to both edges, and words and cards stay clear of the camera |
| `follow` in `inspection.ts` | After pinching in on a card and out again, Safari had moved the page, and the card hung too low with its button behind the toolbar |
| `.caption .button` sets its own line, corners and shadow | The card up close stands outside `main`, where the sizes of the other buttons come from. In low, wide windows the button had square corners |
| The step that `inspection.ts` adds to the browser's history | Back closes an open card. Without the step it left the site. The address stays the same, so Vercel Analytics counts no second visit. When the page has to load again after eBay, `pageshow` takes a step that was left over away |
| `100svh / 655` in `page.css` | On low laptop windows the opening shrinks until both buttons and the feedback line are in view, but never below nine tenths of a pixel per drawing unit. The heading above the cards shrinks with it, because it stands on the same slime |
| The last block for windows under 350 pixels in `page.css` | Somebody who enlarges the page on a phone gets a narrower window, and sizes that hang on its width shrink at the same rate: the words stayed as small as before. In this block they have a size of their own, and the parts stand below each other |
| `min-width: max-content` on `.button`, `min-height` on `.intro` and `flex-wrap` on `.actions` | Some people set wider letter spacing for all pages. The words ran out of the buttons and into the drawing |
| `forced-colors` in `page.css` | In Windows' high contrast the ground turns black, and the dark upper line of the logo disappeared on it. The logo keeps its blue there |
| `redirects` in `vercel.json` | Addresses of the old WordPress site that search engines may still ask for |
| `poolInView` in `route.ts` | The ride and the ending count from the lower edge of the slime, not from the end of the page. Otherwise the footer below it would make the monsters come up later. Both have to use the same line, because the ending waits until the ride is over |
| The scroll and animation frames in `wire.ts`, `ride.ts` and `ending.ts` never read a size after they have written one | A read after a write makes the browser lay out the whole page again. On a phone it did so four times per frame, now once. The eyes that follow the pointer are the exception (`gaze` in `draw.ts`): on a processor slowed down four times that costs 0.3 milliseconds per frame |
| `overflow-anchor: none` on `#about` | Safari keeps a text in place when something above it moves, and took the dive of the monsters for that. The page slid back by up to 68 pixels at its end and hid the footer |
| Smooth scrolling is switched on in `ride.ts`, only by the About Us link | Set for the whole page, it also glided after a reload and made the visitor watch |

## What is kept for how long

| What | In the browser | On Vercel |
| --- | --- | --- |
| `/fonts`, `/brand`, `social-card.jpg`, the script | A year, without asking again | Until the next deploy |
| The page with the cards | Asks each time, and gets the finished page from Vercel's cache | 15 minutes, then it is made again in the background, see `docs/listings.md` |
| `favicon.ico`, `robots.txt`, `sitemap.xml`, `404.html` | Vercel's default, because their names can't change | Until the next deploy |

The first visit after a deploy waits two to four seconds, because the page doesn't exist yet. Open it once yourself after each one.

To check on the live site: `curl -sI https://joeyshouseofcards.com/brand/logo.svg | grep -iE "^(age|cache-control)"` should show `max-age=31536000, immutable`.

## Speed

Measured on 25 December 2026 with live cards, compressed and over HTTP/2. A change shouldn't make any of these clearly worse.

| On a slow phone (slow 4G, processor slowed down four times) | Milliseconds after the first byte |
| --- | --- |
| First view | 272 |
| The real letters | 709 |
| The script: monsters move, cards come up close | 1,553 |
| First photo | 1,860 |
| All twelve photos | 3,771 |

Links work from the first view on, because they need no script.

- **Lighthouse:** 100 in every category on a computer. On a phone 100 for access, best practices and search, and 96 for speed.
- **Weight:** 122 KB for the page with letters, logo and script. The twelve photos come on top, 570 to 840 KB on a phone.
- **Work per frame:** the goal is under 5 ms. On a computer nine of ten frames need less than 3.
