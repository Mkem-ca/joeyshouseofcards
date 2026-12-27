# Contributing

Thanks for helping with joeyshouseofcards.com. People and their coding agents follow the same steps.

## How changes land

1. Create a branch. If you can't write to this repository, fork it first.
2. Make your change. Keep each pull request about one thing.
3. Run `npm test`, `npm run check` and `npm run test:page`. All three have to pass.
4. Open a pull request against `main`. The template asks what changed and how to check it. If you can see the difference on the page, add a picture from a computer and one from a phone, before and after.
5. The maintainer reviews every pull request.

Direct pushes to `main` are reserved for the maintainer, because `main` is what goes live.

For something small, such as a typo, open the pull request straight away. You need no tools for it: open `src/data/site.ts` on GitHub and press the pencil. GitHub makes the pull request, and the checks run there. For a new section, a new page or a different look, open an issue first, so nobody works for nothing. Making room for a new word, such as a wider button, doesn't need one.

## Ground rules

- **The artwork is final.** The logo, Big and Little, the other drawings and the colours don't change without the shop's yes. The rules are in [`brand/README.md`](brand/README.md).
- **Facts come from the shop.** Never invent a price, a number, a review or a promise. Prices, the rating and the number of listings come live from eBay.
- **Words live in one file,** `src/data/site.ts`.
- **No secrets.** Keys go into a local `.env`, which git ignores, and never into the repository, a picture or an issue.
- **No new packages, trackers or requests to other sites** without asking first.
- **Only your own work.** Don't add photos, fonts or drawings that you may not pass on. What happens to your contribution is in [`LICENSE-CONTENT.md`](LICENSE-CONTENT.md).

## Setup

Node 26 or newer.

```sh
npm ci
npm run dev
```

The site is then at http://localhost:4330, with the shop's real cards. You don't need a key for that. The other commands and the map of the code are in [`AGENTS.md`](AGENTS.md). On Windows, `npm run build:recorded` works only inside WSL.

## Something is broken

Open an issue with the page's address, your device and browser, and what you expected. If it's about security, don't open an issue. Write to mikey@mkem.ca.
