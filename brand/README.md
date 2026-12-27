# Brand guide: Joey's Little House of Cards

The shop's logo, artwork, colours and fonts, as files that are ready to use. Written for people and for their coding agents. The folder works on its own: copy all of it, or only the file you need.

## Which file do I need?

| For | Take |
| --- | --- |
| The logo on white, paper, sky or gold | `logo/logo.svg` |
| The logo on a dark colour, a photo or a busy picture | `logo/logo-sticker.svg` |
| A stamp, an engraving or print in one colour | `logo/logo-one-colour.svg`, on dark grounds `logo/logo-one-colour-white.svg` |
| An icon, or any place narrower than 110 pixels | `logo/logo-icon.svg` |
| A profile picture on eBay, Instagram or Facebook, also where it is cut round | `logo/profile-picture.png` |
| A shared link or a wide post, 1200 × 630. Not for Instagram, which cuts the logo off | `art/share-picture.jpg` |
| An Instagram post, 1080 × 1350 | Make one from the drawings in `art/`. Keep the outer 40 pixels on the left and right free, because the profile page cuts them off |
| An email | Only PNGs, because many mail programs don't show SVG. `logo/logo-sticker.png` also works on a dark background. Put headlines into the picture, because the fonts don't load |
| Something printed | The PDF with the same name, see [Print](#print) |
| Colours, fonts, buttons and paper for a web page | `theme.css` |
| Characters and other drawings | `art/`, see [Artwork](#artwork) |
| Fonts to install or embed | `fonts/` |

Every SVG has a PNG and a PDF with the same name beside it. Take the SVG wherever you can, because it stays sharp at every size. Take the PNG for Instagram, eBay and programs that can't open SVG. It has a see-through background and 2,000 pixels on its longest side (the icon has 1,024). For print, take the PDF. Don't make one yourself with a browser, because that turns the dots into squares.

## Get the files

Only this folder:

```sh
git clone --depth 1 --filter=blob:none --sparse https://github.com/Mkem-ca/joeyshouseofcards.git
cd joeyshouseofcards
git sparse-checkout set brand
```

A single file: `https://raw.githubusercontent.com/Mkem-ca/joeyshouseofcards/main/brand/logo/logo.svg`

Without git: open a file on GitHub and press the download arrow, or take everything with Code, then Download ZIP.

## Name

Always **Joey's Little House of Cards**, with the apostrophe. The website is joeyshouseofcards.com, Instagram is @joeyslittlehouseofcards and the eBay store is joeys_little_house_of_cards.

## Logo

![Every version of the logo on the ground it is made for](logo/overview.jpg)

| File | For |
| --- | --- |
| `logo` | White, paper, sky and gold |
| `logo-sticker` | Dark colours, photos and busy pictures. It brings its own paper edge |
| `logo-one-colour`, `logo-one-colour-white` | One ink, on light and on dark grounds |
| `logo-icon` | Everything small |
| `profile-picture` | The icon on paper, 1080 × 1080, only as PNG. Nothing is lost where pictures are cut round |

- The logo is final. Make it bigger or smaller in proportion, and nothing else. Never redraw, recolour, stretch, crop, tilt or simplify it, and never rebuild it with a font. Only `logo-one-colour` takes the colour of the one ink it is printed or stamped with.
- Leave at least a tenth of its width free on every side.
- Use it at 110 pixels wide or more, on paper at 3 cm (1.2 inches) or more. Below that, take the icon. Only the website's own header goes a little lower, on narrow phones.
- Its dark outline (`#28101B`) and pink tongue (`#FF427A`) belong to the logo only. For everything else use the colours below.

## Colours

| Name | Hex | RGB | For |
| --- | --- | --- | --- |
| Sky | `#01C6D7` | 1, 198, 215 | The main background |
| Ink | `#14223B` | 20, 34, 59 | Outlines, text, dark backgrounds |
| Paper | `#FFF9E6` | 255, 249, 230 | Cards, second buttons, text on ink |
| Lime | `#70ED28` | 112, 237, 40 | Slime and main buttons |
| Gold | `#FFCE2C` | 255, 206, 44 | Bursts, the strip with the feedback rating, and the one button that has to stand out |
| Red | `#FA3919` | 250, 57, 25 | Hearts, tongues and card edges, in small amounts |
| Dark green | `#008040` | 0, 128, 64 | Only for the dots and shade in the slime |

- Write in ink on paper, gold, lime or sky, or in paper on ink. Other pairs are too hard to read.
- No red and green stripes next to each other. They look like Christmas. The string that the cards hang on is sky and paper.

## Type

- **Headlines:** Lilita One, very big, in normal upper and lower case, one or two short lines (three on a phone), tilted 3 degrees upwards. On ink the letters are paper.
- **Prices, and the number in the rating:** Lilita One too, about 1.6 times as big as the words beside them.
- **Everything else:** Barlow Bold (700). Barlow ExtraBold (800) for links, buttons and short lines that should stand out. Nothing thinner.

Both fonts are free, also for print. The files and their licences are in `fonts/`.

## Shapes

- **Outline:** ink, thick, with round corners. When you put drawings side by side, size them so that their outlines look equally thick.
- **Base:** buttons and cards stand on a hard-edged base, a little lower and to the right. It never has a blur.
- **On ink:** outlines and ink bases disappear there. That is fine for Big and Little. The house needs the burst behind it, and so does the peg, unless it hangs on its string with a card, as on the website. Cards get a red or a sky edge on their base, and the website's yellow button stands half on slime, so its base still shows.
- **Shade:** dots, never a gradient. A tile is 8 × 8 with two dots, turned by 18 degrees. The ready patterns are at the top of `art/house-of-cards.svg`.
- **Order:** sky, ink and sky follow each other down a page, and slime runs over the edges between them.
- **Tilt:** cards hang slightly crooked, by 1 to 3 degrees.

`theme.css` has the exact measures of the website's buttons and paper:

```html
<link rel="stylesheet" href="brand/theme.css">
<body class="joey">
  <main style="display: grid; gap: 40px; justify-items: start; padding: 40px">
    <img src="brand/logo/logo.svg" alt="Joey's Little House of Cards" width="220">
    <h1 class="headline">Up for grabs.</h1>
    <a class="button" href="https://www.ebay.ca/usr/joeys_little_house_of_cards">Visit eBay Store</a>
    <div class="paper">A card, a price or a note</div>
  </main>
</body>
```

For a dark page write `class="joey dark"` and take `logo-sticker.svg`. The theme is made for screens. For print, set your own sizes.

## Artwork

| | File | What it is |
| --- | --- | --- |
| <img src="art/house-of-cards.svg" width="130" alt=""> | `house-of-cards` | The main picture. Big on the roof, Little at the right-hand corner |
| <img src="art/house-empty.svg" width="130" alt=""> | `house-empty` | The house without the monsters |
| <img src="art/big.svg" width="130" alt=""> | `big` | Big, the one with the tongue |
| <img src="art/little.svg" width="130" alt=""> | `little` | Little, the one with the one tooth |
| <img src="art/binder.svg" width="130" alt=""> | `binder` | Both of them in a card binder |
| <img src="art/last-two-cards.svg" width="130" alt=""> | `last-two-cards` | Both of them building with the last two cards. A strip for the foot of a page |
| <img src="art/slime-with-face.svg" width="130" alt=""> | `slime-with-face` | A strip of slime between two backgrounds |
| <img src="art/slime-drip.svg" width="80" alt=""> | `slime-drip` | Slime running over an edge |
| <img src="art/peg.svg" width="60" alt=""> | `peg` | The peg that holds a card on the line |
| <img src="art/burst.svg" width="130" alt=""> | `burst` | Goes behind something that has to stand out |
| <img src="art/heart.svg" width="50" alt=""> | `heart` | Small extra |
| <img src="art/bolt.svg" width="50" alt=""> | `bolt` | Small extra |
| <img src="art/drop.svg" width="36" alt=""> | `drop` | Small extra |

- Use the drawings as they are. You may resize them and put them in front of the colours above, with two exceptions: the burst disappears on gold, and on ink the peg and the house need the burst behind them.
- Keep the faces, colours and outlines. Don't make new poses or new characters with an image generator. If something is missing, ask the shop.
- `house-of-cards`, `big`, `little`, `bolt` and `drop` come from one drawing. At the same scale the house is 735 wide, Big 421, Little 277, the bolt 82 and the drop 45. Keep these proportions when you use them together, and their outlines match.
- The two strips are cut off straight at the sides. Let them run to both edges of the page. The slime goes on beyond the frame, so for a low, wide format open the frame in the SVG instead of enlarging the strip: in `last-two-cards`, change the `viewBox` to `-410 -6 1650 336` for twice the width.
- The parts inside each SVG have names, such as `big-tongue` or `little-eyes`, in case something should move.

## Print

- Every drawing and every logo has a PDF, sharp at every size.
- Add 3 mm (1/8 inch) of background on every side that gets cut, and keep words and the logo 6 mm (1/4 inch) away from the edge. For a sticker in the shape of the logo, ask the printer to add 3 mm of paper colour around `logo-sticker`.
- No text smaller than 9 points.
- If you have to use a PNG, it is sharp up to 17 cm (6.7 inches) on its longest side, at 300 dots per inch. The icon and the profile picture reach 8.5 cm (3.3 inches), the share picture 10 cm (4 inches).
- Screens show lime and sky brighter than a printer can. Ask for a proof before you print a lot.

## Words and pictures

- Short, plain and warm, with a joke where it comes easily: "Little was a while ago." "Up for grabs."
- Canadian spelling and Canadian dollars.
- Never invent a number, a review or a promise. The rating and the number of listings change, so take them from the eBay store.
- Cards and comics appear only in the shop's own photos, whole and not cropped. No stock photos.
- The dad and the daughter in the shop's story are real people. Don't draw them or make pictures of them.
- No gradients, glows, soft shadows, 3D or painted pictures, and no thin grey lines.

## What you may do with it

The name, the logo and the artwork belong to Joey's Little House of Cards. All rights reserved.

- **Work for the shop:** if you make something that the shop asked for, use everything here.
- **Everybody:** you may show the unchanged logo to write about the shop or to link to it.
- **Anything else** needs written permission: mikey@mkem.ca.

The full text is in [`LICENSE-CONTENT.md`](../LICENSE-CONTENT.md). The fonts have their own free licences.
