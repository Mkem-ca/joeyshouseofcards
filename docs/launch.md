# Putting the site online

**It isn't online yet.** On 26 December 2026 joeyshouseofcards.com still shows the previous site, and this one has never run on Vercel. These are the steps, in their order. They also fit a move to another Vercel account.

The commands are for version 69.10 of Vercel's command line tool. Nobody has run them for this site yet, so look at `npx vercel <command> --help` when one of them complains.

## 1. Test it in private

```sh
npx vercel login
npx vercel project create joeyshouseofcards
npx vercel project protection enable joeyshouseofcards --vercel-authentication --deployment-type all
npx vercel project web-analytics enable joeyshouseofcards
npx vercel env add EBAY_APP_ID --project joeyshouseofcards --environment production,preview --sensitive
npx vercel env add EBAY_CERT_ID --project joeyshouseofcards --environment production,preview --sensitive
```

The protection comes before the first version goes up, because that one gets a public address. With it, only people with access to the Vercel project can open the site. The last two commands ask for the eBay key, see [listings.md](listings.md#settings).

Send the site up from a fresh copy, so that only files from the repository get there:

```sh
gh repo clone Mkem-ca/joeyshouseofcards fresh-copy
cd fresh-copy
npx vercel deploy --prod --project joeyshouseofcards
```

Open the address that it prints, twice, because the first visit takes a few seconds. Then go through this list. `npx vercel curl` gets past the protection, plain `curl` doesn't.

| Look at | It's right when |
| --- | --- |
| The yellow button below the cards | It says "Shop all" and a number. Without a number the eBay key doesn't work there, and the cards come from the second source |
| The gold strip | It shows the shop's rating. That needs the eBay key too |
| The photos | They are sharp on a phone and on a large screen, and their addresses start with `/_vercel/image`. The quality is in `conversion` in `src/lib/photos.ts` |
| `npx vercel curl /brand/logo.svg --deployment <address> -- -sI` | `cache-control` says `max-age=31536000, immutable` |
| `npx vercel curl / --deployment <address> -- -sI`, twice | `x-vercel-cache` says `HIT` the second time |
| `/home`, `/wp-sitemap.xml` and `/wp-login.php` | The first leads to the page, the second to `/sitemap.xml`, and the third answers "not found" |
| An iPhone, an iPad, an Android phone and a Windows computer | Everything under "Check your work" in [`AGENTS.md`](../AGENTS.md) is fine. Also swipe an open card away, leave one with Back, and turn the phone while one is open |
| Speed | Lighthouse and the times are no worse than in [build.md](build.md#speed). Write the new numbers there |

Every version that people open asks eBay for itself. The test can need up to 96 searches a day of its own, beside those of the live site.

## 2. Watch the bots

On vercel.com, in the project: Firewall, Rules, Bot Management. Set Bot Protection and AI Crawlers to Log and publish the change. A few days after the launch, look at what they have counted. Block only what makes up a large share of the visits, and always let AI Assistants and search engines in. After blocking anything, see whether the daily look from GitHub still gets through.

## 3. Before the domain changes

1. The shop has said yes to every word on the page (`src/data/site.ts`).
2. There is a backup of the previous site, its files and its database, and a note of the domain's DNS records as they are now. Together they are the way back.
3. Google Search Console has the domain as a property, so that its numbers start before the change.
4. Both names belong to the project, and `www` leads to the name without it. Vercel suggests it the other way round. Then every address that the page gives for itself would be a detour.

   ```sh
   npx vercel domains add joeyshouseofcards.com joeyshouseofcards
   npx vercel domains add www.joeyshouseofcards.com joeyshouseofcards --redirect joeyshouseofcards.com --redirect-status-code 308
   ```

5. The certificates are ready, so that nobody sees a warning. The first command shows TXT records for the domain's DNS. When they are in, the second one makes the certificates.

   ```sh
   npx vercel certs issue joeyshouseofcards.com www.joeyshouseofcards.com --challenge-only
   npx vercel certs issue joeyshouseofcards.com www.joeyshouseofcards.com
   ```

## 4. The change

1. Open the site to everybody. Otherwise visitors are asked to log in to Vercel.

   ```sh
   npx vercel project protection enable joeyshouseofcards --vercel-authentication --deployment-type standard
   ```

2. In the domain's DNS, give `@` the A record and `www` the CNAME that Vercel shows under Domains in the project. Take out every old A and AAAA record of the two, or some visitors keep getting the previous site. If the DNS provider has a proxy, it stays off for both.
3. All four addresses have to end at `https://joeyshouseofcards.com/` with 200 and the word `Vercel`. The previous site answers 200 as well, so the last word counts.

   ```sh
   for a in {http,https}://{,www.}joeyshouseofcards.com; do curl -sLo /dev/null -w '%{http_code} %{url_effective} %header{server}\n' $a; done
   ```

4. If something is wrong, put the old DNS records back.

## 5. Afterwards

1. Start the daily look at the site, and run it once by hand. What it does is in [listings.md](listings.md#when-the-cards-stop-coming).

   ```sh
   gh variable set SITE --body https://joeyshouseofcards.com/
   gh workflow run cards.yml
   ```

2. In Search Console, ask Google to index the page, and give it `sitemap.xml`. Send yourself a link to the site and look at its picture.
3. Connect the repository. From then on everything that gets into `main` goes live by itself. Vercel's free plan does this only once the repository is public, because it belongs to an organization. Until then a merge changes nothing on the site, and every version goes up by hand, as in step 1.

   ```sh
   npx vercel git connect https://github.com/Mkem-ca/joeyshouseofcards --project joeyshouseofcards
   ```

4. In the project's settings, under Build and Deployment, Deployment Checks, add the check `site` from GitHub. Without it a version goes live even when its tests fail.
5. Vercel asks before it builds a pull request from somebody else's copy of the repository. Read the change first, because a build can read the keys.
6. Take out the sentences that say the site isn't online yet: at the top of this file, in `README.md`, in `AGENTS.md`, and under "Speed" in `build.md`.
