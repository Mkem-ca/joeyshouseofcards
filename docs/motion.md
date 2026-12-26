# How the page moves

Big is the large monster, Little the small one. A "print" is one card on the line: photo, title and price on their paper, the "mount". "The line" is the clothesline with the cards, "the binder" the drawing beside About Us, "the last pool" the slime at the end of the page.

## Which script does what

| In `src/scripts/` | What it does |
| --- | --- |
| `page.ts` | Starts everything, and passes the pointer and the taps on. It also loads the photos and tells Safari's bars their colour |
| `interval.ts` | Decides when something moves: first after 1.5 seconds, then every 4. Both numbers are at the top |
| `monster.ts`, `poses.ts` | Big and Little in the house. `poses.ts` also has the curves that all movements run on |
| `pegs.ts`, `wire.ts` | The pegs, and the lines that bend and swing |
| `inspection.ts`, `sleeve.ts` | A card up close: opening, closing and dragging, and the blue case with the sharp photo |
| `sill.ts` | The face in the slime below the cards |
| `binder.ts` | Big and Little in the binder |
| `ride.ts`, `route.ts` | Little's ride down the page, and the way it takes |
| `ending.ts`, `exit.ts`, `roof.ts` | The ending: what happens when, out of the binder and back, and the two cards and their fall |
| `player.ts`, `draw.ts`, `inking.ts` | Used by the others: playing a movement, moving eyes, mouths and bodies, and turning one outline into another |

The monsters never scroll the page themselves. How the page is laid out, and why some lines look odd, is in [build.md](build.md).

## The gold strip

The strip with the feedback rating slaps onto the page once, 450 ms after the first picture: it grows from 44% to 104%, lands at 142 ms with a few lines and a star, and lies still at 315 ms. That is all CSS (`stick` and `hit` in `page.css`), and the link works the whole time. With reduced motion it simply lies there. On phones the lines at its right tip are left out, because there is no room beside it.

## Taking a print down

A plain click, tap or Enter tugs the wire, squeezes the peg's eyes shut, snaps the lever open and carries the selected photograph into a clear sleeve. The open mouth brings its own jaw, throat and tongue (`peg-1-open` in `Peg.astro`), and `grip` in `pegs.ts` flattens all three together when it shuts. Pull decreases with price rank, from 34 drawing units and 176 ms for first place to 13 and 92 ms for twelfth. A mouse held for 320 ms borrows the print until release. Letting go within 700 ms of the take counts as a slow click, and the print stays open. Modified clicks, middle and right clicks and a touch long press retain the listing link.

`inspection.ts` moves the actual peg into the inspection dialog. The paper keeps its space. The body keeps its measured gutter and the same scroll position. Both listing links in the dialog use the original destination. Focus starts on See it on eBay and cycles between there and the X. A print opened with the keyboard scrolls the reading area until the focused link is in view, which matters in low windows and at high zoom. Enter counts once, however long it is held. After a pointer take, returning by swipe, tap or click puts focus back on the print with the `quiet` class. The first key or a blur clears it so the keyboard ring can show again. The dialog takes its accessible name and description from the title and price. While the print is on its way, for about two thirds of a second, clicks and Enter do nothing, so not even a slow double click follows the listing. The X works at any time.

On touch WebKit the browser crops its modal layer at the bars. Here the same dialog opens in the page, with `aria-modal` and the rest of the page inert. It sits at the current scroll position and refits on resize. Pinching in works on the open print. When the pinch ends Safari may have scrolled the page underneath, so `follow` puts the dialog back over the window. While the page is zoomed `innerHeight` and `scrollY` describe the visible part, which is why the dialog takes its height from `clientHeight` and its top from `visualViewport`. The wash and the scrollable reading area extend behind both bars. Matching padding keeps the sleeve and caption in their usual places while letting them travel under the toolbar. The burst and peg can paint past the top and bottom too. Other browsers use `showModal()` and retain native cancellation, including Android Back.

`sleeve.ts` fits the case around the whole photograph. It uses the line's current image while the sharpest version decodes, then replaces it inside the same rectangle. The largest source sits outside the line's srcset until requested. If it can't be had, eBay's own photo takes its place. The caption comes from the same mount, including its suit and grade breaks. The close view stacks in narrow windows, allows long captions to scroll and leaves two fingers free to zoom. The light crosses all four rails once on arrival. The price fits the space beside the lower suit with a fixed gap in drawing units.

Use the X, the space outside the paper, Escape, the browser's Back or its dialog cancellation to hang it back. A downward pull with one finger, while the caption is scrolled to its top, commits at 72 CSS pixels or a flick above 0.55 pixels/ms after 24 pixels. A shorter pull eases back. Return takes 625 ms with the bite at 289 ms. A second native dismissal may close immediately. If a turned phone or another window size leaves any part of the print's place outside the window while it is up close, `resize` scrolls that place to the middle. Both endings restore the peg, focus and wire. The photo and the green button both open the listing.

Taking a print down adds one step to the browser's history, with the same address, and hanging it back takes the step away again. The step remembers the place on the page. After a turn of the phone, or when the page has to load again on the way back from eBay, `stay` returns to that place. If Safari has already drawn the way back as a swipe, the print is home at once, without a flight. A press on another print is remembered from 250 ms into the return, and that print comes down as soon as the first one has landed.

## One trip down the page

`wire.ts` bends the wire through the actual hinge positions, fixing the ends and carrying the original tangents through each joint. The line hangs still while the page scrolls. A mouse that moves onto a print tugs it once: the wire dips, the print swings and settles at its lean within 780 ms. The same print doesn't swing again while it is still swinging, but its neighbour can. After scrolling, the page has to stand still for 300 ms first. A mouse that rests while the page moves under it starts nothing. Keyboard focus tugs the same way, also while the page scrolls to that print. The fourth and ninth drips lag behind the paper. Each print swings as a rigid sheet.

`route.ts` measures the unswung mounts, gaps, last row and binder after layout and whenever their size changes. Live titles, photo shapes and line breaks set the height of the page, and with it the places where Little disappears and comes back. The numbered stops of the ride become distances along those measured rows. `ride.ts` takes Little out of the house, changes the outline between skid, roll, hang and sit, and puts the same traveller under the pocket lip for the last bounce. Reversing the scroll retraces the route. At the first drop a moving slit in the pool takes Little under the green, then the eyes come out to the right of the lettering. The smile and the round mouth share one changing outline. Little goes left of the waiting eyes at the other end. The shop button and the printed words are above the travelling ink. The face at the join is a separate character. With no prints Little takes the short route through the join. Below 800 pixels the last stop before the binder hangs on the lower edge of the yellow button, so Little dives behind the button and no tip shows below it.

Big changes seats out of view where possible. If the window can see both places, Big squashes down at the handoff. Only one copy of each actor is on stage. Direct About arrivals seat the pair. The About link skips the ride and leaves the heart toss available. A resize, history restoration or reload remeasures the route.

## The two borrowed cards

The pair stay on the binder while people read. The dive starts when a third of the green in the last pool has come into the window, and not before they have had 600 ms together. A toss finishes first. If all of About fits already, as on an upright tablet, the dive starts when the whole pool is in view. The two top cards leave their sleeves. The book lifts and the empty pockets catch the light. The only ink that travels past the paragraphs is a drop and two beads in the margin.

They come up at once: two bubbles, the cards and then the faces. Big props up the spade with the tongue. Little raises the heart card and tips the floating heart onto the ridge. The roof holds for 740 ms before it slips. Paper lands before the loose heart. Tap during assembly to release once the ridge meets, tap during the hold to let it slip or tap during the fall to queue one more try. Tap either face in the wreck to build again. Only a deliberate replay rebuilds the house.

`ending.ts` handles the transitions. `exit.ts` returns the cards to the same pockets on the way back. `roof.ts` interpolates the projected corners, eyelids, contact poses and impact drawings. The 48-unit margin prevents a small reversal from restarting the scene. The pool adds 284 desktop or 170 phone units, limited to 45% of a shallow window. The footer stands below it on the same lime, and `poolInView` in `route.ts` gives the scroll position where the pool's lower edge meets the window's, so the footer delays neither the ride nor the ending. It scales around the bottom centre. The rim, halftone and green cutout in `last-pool.svg` follow the waves past both sides of a 3,440-point window, even when the height limit shrinks the scene.

## The interval

The first visible performance starts after 1.5 seconds. The shared clock in `interval.ts` gives the next turn every 4 seconds. A new scene needs 45% of its observation area in view. A click or tap takes priority and restarts the four seconds. The clock waits while the dialog is open or the document is hidden.

| Scene | Turns on the clock | Nearby pointer | Press |
| --- | --- | --- | --- |
| House | Raspberry, first jump, heavy eyelids, too close | Big leans. Little ducks and peeks out. | Big flicks the tongue. Little jumps. |
| Line | Double take and catch a wink | The nearer peg tips in. Its neighbour looks over. | A lever calls for a smaller bite next door 154 ms later. The paper opens the close view. |
| Ride | A bead and a double wink, then a glance and a puff | The traveller stays at the current stop. | The listing keeps its hit area. |
| Join | Submarine and watch a bubble | The face tips away from the button. | The face goes under, comes up again and lets a bubble go. |
| Binder | Heart to heart and the look | The pair read the pointer together. | Either face or the heart starts the toss. |
| Pool | Little bounces the loose heart. Big tries to move the fallen spade with the tongue. | The pair lean up. | The pair try the roof again. |

Big follows the pointer in the house, the book and the last pool. On a touch screen the eyes follow a finger and hold the last point for 1.2 seconds. Each eye projects its target into the moving socket. The lever has a target above the mount, 44 pixels wide and at least 44 high. A solo peg can perform alone. Dragging through a face does not count as a tap. Decorative ink stays out of the reading order and the tab sequence.

Reduced motion gives immediate takes and returns, still highlights, quiet wires, single-frame seat changes, and the roof held up in the last pool while the book above it stays empty. Without JavaScript the paper is an ordinary listing link, the opening and binder keep their printed poses and two still cards stand in the last pool.
