# The live site

https://joeyshouseofcards.com is online since 27 December 2026. It runs on Vercel, straight from this repository:

- **Everything that gets into `main` goes live by itself,** usually within a minute. It does so even when its tests fail, so wait for the check `site` before you merge.
- **Every pull request gets a test version of its own,** with a link in the pull request. Only people with access to the Vercel project can open it.
- **A pull request from somebody else's copy of the repository** is built only after the maintainer allows it. Read the change first, because a build can read the keys.

## How Vercel is set up

| Setting | Value |
| --- | --- |
| Build | Nothing to set by hand. It comes from `vercel.json`, `astro.config.mjs` and the Node version in `package.json` |
| Environment variables | `EBAY_APP_ID` and `EBAY_CERT_ID`, for Production and Preview, see [listings.md](listings.md#settings). A changed key counts from the next deploy on |
| Domains | `joeyshouseofcards.com` is the main one. `www.joeyshouseofcards.com` leads to it with status 308. The other way round, every address that the page gives for itself would be a detour |
| DNS | An A record for `@` and a CNAME for `www`, with the values that Vercel shows under Domains. If the DNS provider has a proxy, it stays off for both |
| Analytics | Web Analytics is on |

## After a change

Open the site twice, because the first visit after a deploy can take a few seconds. Most changes need only a look at the page. After a change to the cards, the photos, the caching or Vercel's settings, go through this list:

| Look at | It's right when |
| --- | --- |
| The yellow button below the cards | It says "Shop all" and a number. Without a number the eBay key doesn't work, and the cards come from the second source |
| The gold strip | It shows the shop's rating. That needs the eBay key too |
| The photos | They are sharp on a phone and on a large screen, and their addresses start with `/_vercel/image`. The quality is in `conversion` in `src/lib/photos.ts` |
| `curl -sI https://joeyshouseofcards.com/brand/logo.svg` | `cache-control` says `max-age=31536000, immutable` |
| `curl -sI https://joeyshouseofcards.com/`, twice | `x-vercel-cache` says `HIT` the second time |
| `/home` and `/wp-sitemap.xml`, addresses of the previous site | The first leads to the page, the second to `/sitemap.xml` |
| An iPhone, an iPad, an Android phone and a Windows computer | Everything under "Check your work" in [`AGENTS.md`](../AGENTS.md) is fine. Also swipe an open card away, leave one with Back, and turn the phone while one is open |
| Speed | Lighthouse and the times are no worse than in [build.md](build.md#speed) |

After a change to the domain or its DNS, all four addresses have to end at `https://joeyshouseofcards.com/` with 200 and the word `Vercel`:

```sh
for a in {http,https}://{,www.}joeyshouseofcards.com; do curl -sLo /dev/null -w '%{http_code} %{url_effective} %header{server}\n' $a; done
```

Every version that people open asks eBay for itself. A test version can need up to 96 searches a day of its own, beside those of the live site.

## Back to an earlier version

In the Vercel project, on the tile of the live version, press Instant Rollback and choose the version. It takes effect at once. **From then on, merges don't go live any more.** When the mistake is repaired, press Manage on the same tile and choose the newest version. That switches it on again.

## Not switched on

None of these is needed for the site to work.

- **The daily look at the site.** GitHub can open it every day and after each deploy, and report when the cards stop coming, see [listings.md](listings.md#when-the-cards-stop-coming). These two commands start it:

  ```sh
  gh variable set SITE --body https://joeyshouseofcards.com/
  gh workflow run cards.yml
  ```

- **A stop for failed tests.** In the project's settings, under Build and Deployment, Deployment Checks, add the check `site` from GitHub. Then a version whose tests fail doesn't go live.

## Bots

On vercel.com, in the project: Firewall, Rules, Bot Management. Set Bot Protection and AI Crawlers to Log first, and look at what they have counted after a few days. Block only what makes up a large share of the visits, and always let AI Assistants and search engines in. If the daily look is switched on, see whether it still gets through after blocking anything.

## Moving to another Vercel account

1. Import the repository in the new account, with both environment variables, and switch Web Analytics on.
2. Go through the list under "After a change" on the address that ends in `vercel.app`.
3. Write down the DNS records as they are now. They are the way back.
4. Add both domains to the new project. Vercel suggests `www` as the main one: choose the one without it. While the old project still has the domains, Vercel asks for a TXT record first.
5. Put the new values into the DNS and take the old ones out. For a few minutes visitors may see a warning about the certificate, or still get the old version.
6. Test the four addresses.
