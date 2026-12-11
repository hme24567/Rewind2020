# Rewind 2020

**An unofficial fan project. Not made by, endorsed by, or affiliated with Roblox Corporation.**

A 2020-style Roblox game discovery site for playing classic games with friends and family. It has a time machine (2014–2022), nostalgia collections, filters for modern low-effort content, favorites, shareable playlists, and live Game Night rooms where everyone votes on what to play next. Every Play button opens the real game on roblox.com or in the official Roblox app.

## What's inside

```
server/      zero-dependency Node.js server (Node 18+)
  roblox.js    client for Roblox's public APIs (no login, no cookies)
  crawl.js     builds the game list (hundreds to thousands of real games)
  classify.js  clickbait / simulator / copy / "changed" / AI-thumbnail estimates
  rooms.js     Game Night rooms (nickname + room code)
  server.js    serves the site + /api
public/      the website (HTML/CSS/JS PWA, no build step)
data/curation.json   titles for the hand-picked collections (search terms only, no IDs or stats)
test/        fake Roblox API + browser tests for every major feature
render.yaml  one-click Render config     Dockerfile   for any container host
.github/workflows/refresh-catalog.yml    rebuilds the game list nightly
```

## How the game list is built

On first start the server builds `data/catalog.json` from Roblox's public web APIs. This takes about 5–15 minutes, and the site shows a "Setting up" screen meanwhile.

1. It looks up every title in `data/curation.json` (for example "Natural Disaster Survival") with Roblox search. It keeps a match only if the name matches exactly and the game was created before 2023.
2. It runs about 80 broad searches ("obby", "tycoon", "story", "survival"…), plus Roblox's front-page sorts.
3. It fetches the real details for each game: ID, name, creator, creation date, description, genre, visits, favorites, current players, votes, icon and screenshots. Then it keeps games created **before 2023** with at least 250,000 visits, plus every curated match.
4. It refreshes player counts every 10 minutes and rebuilds the whole list every 24 hours.

No game IDs, dates or statistics are typed in by hand. Every fact comes from Roblox's API. If a curated title has no confident match, it is skipped and logged.

## Run it on your computer

```bash
node server/server.js     # then open http://localhost:8080
```

## Host it for free (so cousins in different houses can use it)

### Option A — Render (recommended, free, includes Game Night rooms)
1. Create a free GitHub account and a new **private or public repository**. Upload this whole folder to it (on github.com: "Add file → Upload files", then drag the folder contents in).
2. Create a free account at **render.com**, click **New → Blueprint**, and pick your repository. Render reads `render.yaml` and deploys it.
3. After a few minutes you get a link like `https://rewind-2020.onrender.com`. Send it to your cousins.
4. *Optional but recommended:* in your GitHub repo, open **Actions** and enable workflows. The "Refresh game list" workflow rebuilds the list nightly and commits it, so the site starts instantly instead of building from scratch.

Free Render servers go to sleep after about 15 minutes of no visitors. The first visit after that takes about a minute to wake up, so open the site a minute before game night.

### Option B — one person hosts from home (free, no accounts)
1. Install Node.js 18+ and run `node server/server.js`.
2. Install Cloudflare's free `cloudflared` and run `cloudflared tunnel --url http://localhost:8080`. It prints a public `https://….trycloudflare.com` link to share.

The site is available only while that computer is on.

### Option C — static hosting (GitHub Pages, Netlify…)
Once the nightly workflow has committed `public/data/catalog.json`, you can publish the `public/` folder as a static site. Browsing, the time machine, filters, favorites, playlists, share links, Nostalgia Night and the random game generator all work. **Game Night rooms, adding games by link, and refreshed player counts need the server** (options A or B).

## Install as an app (PWA)
- **iPhone/iPad (Safari):** Share → *Add to Home Screen*.
- **Android (Chrome):** ⋮ menu → *Install app* / *Add to Home screen*.
- **Windows (Chrome/Edge):** the install icon in the address bar.

## Playing together
1. One person opens **Game Night → Create room** and shares the 5-letter code or the invite link.
2. Everyone adds games and votes; **Lock in top vote** (or a random pick) shows the same game on every device.
3. Everyone presses **Play**. Roblox puts each person in a server. Join each other from the Roblox friends list, or use a private server if the game has one. A website can't choose a Roblox server.

## Limitations (honest list)
- **Games open as they are today.** No website can bring back old versions of Roblox games.
- **No public historical statistics.** Roblox doesn't publish past player counts, rankings or front pages, so every number is today's. The time machine filters by each game's real creation date. "Popular around 2020" is an editor's list, clearly labelled as such.
- **Thumbnails are current.** Roblox's API only serves a game's current images.
- **Filters are estimates** built from simple rules on public data, not image analysis. The AI-thumbnail filter mainly uses creation year and title style.
- **Looks are an approximation** of the 2020 site, built from scratch. Montserrat stands in for Roblox's licensed font, and no Roblox logos or site code are used.

## Safety
The site never asks for Roblox passwords, cookies or tokens, and it never needs downloads, extensions or modified clients. Rooms use only a nickname. Favorites and playlists stay in each person's browser (Settings → Copy backup to move them).

## Tests
`npm test` starts a fake Roblox API with made-up fixture games, builds a catalog from it, and runs 17 browser tests on desktop, phone and tablet sizes. The tests cover the time machine, search, filters, favorites, hiding, playlists, share links, nostalgia, dark mode, two-device rooms, the PWA and console errors. It needs Python 3 with Playwright.
