# How the site is built

One page, made with Astro 7, for Vercel. Unknown addresses get `src/pages/404.astro`, a fixed page that answers "not found" and sends people to the front page.

## Where things are

| What | Where |
| --- | --- |
| Words and links | `src/data/site.ts` |
| Page and its head | `src/pages/index.astro`, `src/layouts/Page.astro` |
| Styles of the page | `src/styles/page.css` |
| A button with its arrow, and text whose lines break where `site.ts` says | `src/components/ArrowLink.astro`, `src/components/Lines.astro` |
| The clothesline with its cards and pegs | `src/components/Prints.astro`, `src/components/Peg.astro`, `src/styles/prints.css` |
| A card up close | `src/components/Inspection.astro`, `src/styles/inspection.css` |
| Drawings | `src/art/`, see [Drawings](#drawings) |
| What moves, and when | `src/scripts/`, see [motion.md](motion.md) |
| Where the cards come from | `src/lib/`, see [listings.md](listings.md) |
| The check that builds the site and draws the page | `tests/built/page.test.ts`, started by `npm run test:page` |
| The look at the live site, daily and after each deploy, not switched on yet | `.github/workflows/cards.yml`, `tests/live/cards.ts`, see [listings.md](listings.md#when-the-cards-stop-coming) |
| The live site: Vercel, the domain, the firewall | [launch.md](launch.md) |
| Recorded listings and photos, for building and testing without the internet | `tests/recorded/`, read by `src/lib/recorded.ts` |

## Drawings

All drawings are SVG inside the page, so scripts can move their parts. All words are HTML text. The build takes the blanks and line breaks between the tags out (`withoutBlanks` in `astro.config.mjs`), so the files in `src/art/` can stay readable.

| In `src/art/` | What it is |
| --- | --- |
| `house.svg` | The house with Big and Little. The dot patterns at its top serve the other drawings too |
| `burst.svg`, `burst-small.svg` | The burst behind the house and the slime below it, on a computer and on a phone |
| `strip.svg` | The gold strip with the shop's feedback rating. `.hits` in it are the lines and the star that flash when it lands |
| `drip.svg`, `runlet.svg` | The slime on the fourth and on the ninth card |
| `rider.svg` | Little on the way down the page |
| `seam.svg` | The slime below the cards, with its face |
| `album.svg` | The binder with Big and Little |
| `wall.svg` | The drops that stay beside the binder after the two have dived |
| `last-pool.svg` | The slime at the end, with the last two cards |
| `impact.svg`, `impact-small.svg` | The burst behind an open card, on a computer and on a phone |
| `pop.svg` | The flash at the peg when it opens |

The pegs are in `Peg.astro`, the lines and the suits in `Prints.astro`. `Ink.astro` draws the outlines of buttons and cards: one on the edge and one around the base below. Both follow when the words inside wrap.

## Layout

- Below 800 pixels the opening and the binder stand in one column, from there on side by side. The clothesline has its own steps, see [listings.md](listings.md).
- Everything grows with the width of the page, up to 1,560 pixels. Only the words and buttons around the cards, and the binder, keep their size between 523 and 799 pixels.
- Sizes hang on the width of `body` (`cqw`). On a phone held sideways that leaves out the strips beside the camera, so nothing else has to know about them. 24 pixels of each strip are used all the same, because the page has that much air at its sides.
- A card keeps its photo's shape free before the photo arrives. It gets as tall as photo and title need, and the next line hangs below the tallest card of the row. A short last row hangs in the middle of the same curve.
- The yellow button grows to the right with its number. Below 800 pixels it leaves out the price, because a phone only has the room between the monster's eyes and the edge of the screen. It stays when there are no cards.
- A pressed button sinks into its base.

## Fonts

`public/fonts/` is cut from the fonts in `brand/fonts/`. `basic` holds the letters, digits and signs that English and nearly every title need. `accents` holds the rest, for example ä, č and ł, and a browser loads it only when a title has one. To cut a file again, for example with another letter in `basic`:

```sh
uvx --from 'fonttools[woff]' pyftsubset brand/fonts/Barlow-Bold.ttf \
  --unicodes='U+20-7E,U+A0,…' --layout-features=kern,liga \
  --flavor=woff2 --output-file=public/fonts/barlow-700-basic.woff2
```

The letters are the ones after `unicode-range` in `page.css`, without the spaces. `barlow-800` comes from `Barlow-ExtraBold.ttf`, `lilita-one` from `LilitaOne.ttf`. A changed file needs a new name.

## Small things that are there for a reason

| What | Why |
| --- | --- |
| `.shop-end` has a 2 pixel shadow upwards in the colour of the ground | Without it a thin blue line shows between the cards and the slime at 125% and 150% scaling |
| The frame of a photo is an outline that starts 1 pixel inside the photo | A box shadow leaves pale dashes along the edge of a tilted card |
| `z-index` 3 on `.opening` and on the yellow button, 2 on `.prints`, 1 on `.seam`, 4 on the header | The tongue of the face in the slime stays clickable, and the shadow of the lowest cards stays visible |
| The hook `live-home` in `astro.config.mjs` | It has the front page made when somebody visits. Without it the page would be made once per deploy, and its cards and prices would stay as they were. `npm run test:page` watches this |
| `oldest` in `astro.config.mjs`, and `--full` with the two `@supports` lines in `page.css` | iPhones that stopped at iOS 15. The build used to shorten `max-width` into a form that Safari knows only since 16.4, and those phones got the computer layout. They also don't know the unit `cqw`, on which all sizes hang, nor `overflow: clip` |
| `together` in `Prints.astro` | Keeps "2007-08", "BGS 9.5" and "/99" on one line |
| `headers` in `vercel.json` and `tests/files.test.ts` | See "What is kept for how long". A changed file needs a new name, and the test fails without one |
| Each font in two files, split by `unicode-range` in `page.css` | See [Fonts](#fonts) |
| `Almost Barlow` and `Almost Lilita` in `page.css` | Until the real letters arrive, the browser shows Arial at the same width and height. The text neither wraps differently nor jumps when they take over |
| `preload` in `Page.astro`, styles inside the page (`inlineStylesheets`) | Letters and styles start to load with the first bytes. On a slow phone the real letters came after 2.6 seconds, now after 0.6 |
| The last lines of `page.ts` | The photos wait until letters and script have had their turn (`loading="lazy"`), then all twelve load at once, so none is missing after a quick scroll |
| `passthroughImageService` in `astro.config.mjs` | The page itself converts no pictures. Vercel does it outside, see [listings.md](listings.md#photos). Without this line the page's function carried a 19 MB image converter |
| The slashes in `.vercelignore` | `/brand` keeps only the folder at the top away from Vercel. Without the slash the line also takes `public/brand`, and the logo is missing on the site. `tests/files.test.ts` watches this |
| The shake in `wire.ts` starts from `pointermove`, not from `pointerenter` or `:hover` | A mouse starts it only when it has really moved, once, and not while the page scrolls. Keyboard focus starts it too. At a card's lower edge the shake used to push the card out from under the mouse and back, without end |
| `at-the-foot` in `page.css`, set by the observer at the end of `page.ts`. It turns `html` and `body` lime, while `main` carries the sky | Safari shows that colour below the end of the page, behind the toolbar of an iPhone. Without it a blue band stood under the slime. On phones the body has to change as well, because its colour lies over the one of `html`. On wider screens it doesn't, or the bar at the top would turn green |
| `body::after` in `page.css`, for windows from 600 pixels | On an iPad the page bounces at its end, and a navy strip flashed up under the slime. This paints 40% of the window's height in lime below the page. A shadow, because it doesn't make the page longer, and a real transform, because Safari cuts it off at the page's edge otherwise |
| `on-the-line` in `page.css`, set right below it in `page.ts` | Safari tints its own bars with the colour of `body`. Behind the cards that colour is navy, otherwise a turquoise haze lay over them at the bars. Phones go by the middle of the window, wider screens by its top edge, where their bar is |
| Every `:hover` colour stands in `@media (hover: hover)` | On a phone the buttons stayed yellow after a touch |
| `quiet` in `inspection.ts` and `prints.css` | After a swipe Safari left the white focus ring round the card. The first key brings it back, so people who use the keyboard still see where they are |
| `og:title` in `Page.astro` | Shared links show only the shop's name. Apple's Messages takes a site's own name out of a longer title when it matches the address, so "Joey's Little House of Cards \| Sports Cards and Comics" became "Sports Cards and Comics". The browser tab and search engines get the longer `title` |
| `in-page` in `inspection.ts` and `inspection.css` | On an iPhone and iPad a card up close opens inside the page, not as a modal dialog. Safari draws nothing under its own bars that is fixed or modal, so the card and its burst were cut off in a straight line there. What a modal dialog does by itself is done by hand in this case: the rest of the page is `inert`, Escape closes, and the place follows when the phone is turned |
| `viewport-fit=cover` in `Page.astro`, with `--before` and `--after` in `page.css` | On an iPhone held sideways Safari kept a strip free on both sides and filled it with the colour of the page: turquoise beside the navy cards, lime at the foot. Now the drawings run to both edges, and words and cards stay clear of the camera |
| `follow` in `inspection.ts` | After pinching in on a card and out again, Safari had moved the page, and the card hung too low with its button behind the toolbar |
| `.caption .button` sets its own line, corners and shadow | The card up close stands outside `main`, where the sizes of the other buttons come from. In low, wide windows the button had square corners |
| `inspection.ts` sets the width of `body` while a card is open | The bar for scrolling disappears then, and the page would jump to the right. The width used to hang on a variable on `html`, and changing that made the browser work out the style of every element again |
| `boxes` at the top of `page.ts` | The two monsters are measured before the script changes any drawing. Afterwards the browser had to lay the drawing out again for each |
| The step that `inspection.ts` adds to the browser's history | Back closes an open card. Without the step it left the site. The address stays the same, so Vercel Analytics counts no second visit. When the page has to load again after eBay, `pageshow` takes a step that was left over away |
| `preserveAspectRatio="none"` and `vector-effect` in `strip.svg` | The paper stretches with its words: flatter on a phone, taller where they wrap, wider when somebody sets more space between letters. Its outline keeps one thickness all the same. The words keep "on eBay" together with a fixed space in `site.ts` |
| `#sill-bubble-2` to `#sill-bubble-4` move between 800 and 960 pixels in `page.css` | The words on the strip don't get smaller than 13 pixels, so it takes more room there and covered these bubbles |
| `100svh / 680` in `page.css` | On low laptop windows the opening shrinks until both buttons and the gold strip are in view, but never below nine tenths of a pixel per drawing unit. The heading above the cards shrinks with it, because it stands on the same slime |
| The blocks for windows under 350 and under 260 pixels near the end of `page.css` | Somebody who enlarges the page on a phone gets a narrower window, and sizes that hang on its width shrink at the same rate: the words stayed as small as before. In the first block they have a size of their own, and the parts stand below each other. In the second the number on the gold strip stands above its words |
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
| `/fonts`, `/brand`, `social-card-2.jpg`, the script | A year, without asking again | Until the next deploy |
| The page with the cards | Asks each time, and gets the finished page from Vercel's cache | 15 minutes, then it is made again in the background, see [listings.md](listings.md#how-fresh-the-cards-are) |
| The photos of the cards | A year | A year, also after a deploy |
| `favicon.ico`, `robots.txt`, `sitemap.xml`, `404.html` | Vercel's default, because their names can't change | Until the next deploy |

The first visit after a deploy waits two to four seconds, because the page doesn't exist yet. Open the page once yourself after each deploy. GitHub can make that visit, once it is switched on, see [listings.md](listings.md#when-the-cards-stop-coming).

To check on the live site: `curl -sI https://joeyshouseofcards.com/brand/logo.svg | grep -iE "^(age|cache-control)"` should show `max-age=31536000, immutable`.

## Speed

A change shouldn't make any of these clearly worse.

**On Vercel,** on 27 December 2026, Lighthouse 13.9.1 gave 100 in every category, on a phone and on a computer:

| | Phone, slow 4G | Computer |
| --- | --- | --- |
| First view and largest part | 0.9 s | 0.3 s |
| Time that the page is blocked | 30 ms | 0 ms |
| Shifts while loading | 0 | 0 |
| Weight | 255 KB | 309 KB |

**In detail,** on 25 December 2026 over HTTP/2, compressed, with a local stand-in for Vercel that sends the photos as AVIF:

| On a slow phone (slow 4G, processor slowed down four times) | Milliseconds after the first byte |
| --- | --- |
| First view | 251 |
| The real letters | 550 |
| First photo | 986 |
| The script: monsters move, cards come up close | 1,167 |
| All twelve photos | 2,148 |

Links work from the first view on, because they need no script.

- **Weight:** 116 KB for the page with letters, logo and script. The twelve photos come on top, 220 to 290 KB on a phone.
- **Work per frame:** the goal is under 5 ms. On a computer nine of ten frames need less than 3.
