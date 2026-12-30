# GuideMe City

A phone-first travel guide for every country and city: places with photos, tickets, tour guides, food, a trip planner, maps, a 3D globe, games and rewards, and an AI travel assistant.

- **Live site:** https://guidemecity.netlify.app
- **Code:** this repository. Netlify publishes every push to `main` on its own.

## Contents

1. [How it fits together](#how-it-fits-together)
2. [Folder map](#folder-map)
3. [Settings and keys](#settings-and-keys)
4. [Google Sheet of log-ins](#google-sheet-of-log-ins)
5. [Real accounts (Supabase)](#real-accounts-supabase)
6. [Making changes](#making-changes)
7. [Features](#features)
8. [Data and credits](#data-and-credits)
9. [Not connected yet](#not-connected-yet)

## How it fits together

```
Visitor's browser ── index.html + css/ + js/ + data/   (plain files, no build step)
        │
        └── /api/...  → Netlify Functions in netlify/   (keeps every secret key on the server)
                ├── Google Places   ratings, photos, opening hours
                ├── Claude API      AI guides, chat, plans, photo translator
                ├── Wikipedia       descriptions, photos, top sights
                ├── Open-Meteo      weather          (free, no key)
                ├── Frankfurter     exchange rates   (free, no key)
                ├── YouTube         travel videos
                ├── Google Sheet    sign-ups, log-ins and log-outs
                └── Netlify Blobs   shared data: friends groups, votes, chat, leaderboard, meet travellers
```

At each deploy, Netlify also runs `scripts/fetch-wikipedia.mjs`. It saves Wikipedia text and photos for every country onto the site, and stops after 2½ minutes so a deploy can never hang.

## Folder map

| Path | What's in it |
|---|---|
| `index.html` | The page shell. It loads the files below in order. |
| `css/app.css` | Base styles. |
| `css/theme.css` | The photo-first look (white, coral accent, galleries, background). It wins over `app.css`. |
| `js/config.js` | ⚙️ **Your settings** (Supabase, optional keys). The only file you normally edit. |
| `js/01-data.js` … `js/19-events-start.js` | The core app, one file per area. Each file's first line says what it does. |
| `js/20-world-guides.js` | Every country and city: instant guides, the About card, all cities and towns, city search. |
| `js/21-new-look.js` | City photo gallery header, filters button, page background. |
| `js/22-alive.js` | Play & earn, daily world quiz, Did you know, videos and 360°, motion, log-out logging, `#partners`. |
| `js/23-shared-data.js` | Connects groups, votes, chat, leaderboard, Meet travellers and Travel twin to your site's own storage. |
| `js/vendor/` | three.js (3D globe) and the QR code library. |
| `assets/img/` | Built-in city photos, globe textures. |
| `icons/`, `manifest.webmanifest`, `sw.js` | Install to home screen and offline use. |
| `data/countries.json` | Facts for all 250 countries and territories. |
| `data/cities/<ISO>.json` | Every city and town with 1,000+ people, one file per country (about 112,000). |
| `data/cityidx/<xx>.json` | City search index, by the first two letters. |
| `data/SOURCES.md` | Where the data comes from, with licences. |
| `netlify/functions/` | The server: `health`, `fx`, `weather`, `place`, `photo`, `wiki`, `videos`, `hotels`, `signin`, `docs` (shared data). |
| `package.json` | Only gives the server its storage library (`@netlify/blobs`). The website itself has no build. |
| `netlify/edge-functions/ai.js` | The AI endpoint. It streams, so long answers don't time out. |
| `netlify/lib/` | Code shared by the functions (security checks, Wikipedia). |
| `scripts/fetch-wikipedia.mjs` | Runs on Netlify at each deploy (see above). |
| `scripts/data/` | Rebuilds the country and city data: `npm install`, then `npm run build`. Only needed to refresh the data. |
| `google-sheet/Code.gs` | The Apps Script that writes log-ins into your Google Sheet. |
| `supabase/schema.sql` | Database setup for real accounts. |
| `netlify.toml` | Netlify settings: build step, functions, cache headers. |
| `.env.example` | The names of the keys Netlify needs. The values go in Netlify, never in this repo. |

## Settings and keys

Secret keys go in **Netlify → guidemecity → Site configuration → Environment variables**, then **Deploys → Trigger deploy**. Every key is optional: without it, that feature just stays off.

| Variable | Switches on | Where to get it |
|---|---|---|
| `ANTHROPIC_API_KEY` | AI city guides, trip chat, plans, photo translator | console.anthropic.com → API keys |
| `GOOGLE_PLACES_KEY` | Real Google ratings, photos, opening hours | Google Cloud → enable **Places API (New)** → API key |
| `YOUTUBE_API_KEY` | Videos that play inside the app | Google Cloud → enable **YouTube Data API v3** → API key |
| `SHEET_HOOK_URL`, `SHEET_KEY` | Log-ins in your Google Sheet | See the next section |
| `AI_MODEL`, `AI_MODEL_QUICK` | Different Claude models | Optional |
| `ALLOWED_ORIGINS` | Other web addresses allowed to use your server | Optional, comma separated |
| `WIKI_BUILD_SECONDS` | Time limit for the Wikipedia step at deploy (default 150) | Optional |

These settings are public, so they go in `js/config.js`: `supabaseUrl`, `supabaseAnonKey` and `mapsEmbedKey` (a Google Maps Embed key, restricted to your site, for in-app 360° views).

To check what's switched on, open https://guidemecity.netlify.app/api/health.

To keep costs in check, set a monthly limit in the Anthropic console and quotas in Google Cloud. The server only answers requests from your own site.

## Google Sheet of log-ins

Every sign-up, log-in and log-out is added as a row to **GuideMe City Log-ins** in your Google Drive. The columns are: time (Dubai), event, name, email, sign-in method, home city, device, country, city and page. Passwords are never sent. To set it up once:

1. Open the sheet and go to **Extensions → Apps Script**. Replace everything there with `google-sheet/Code.gs`, change `CHANGE-ME-to-a-long-random-word` to your own long random word, and click **Save**.
2. Click **Deploy → New deployment**, use the ⚙️ to pick **Web app**, set **Execute as: Me** and **Who has access: Anyone**, and click **Deploy**. Allow access when Google asks, and copy the **Web app URL**.
3. In Netlify, add `SHEET_HOOK_URL` (that URL) and `SHEET_KEY` (your word), then trigger a deploy.
4. Log in on the site. A row appears within seconds.

If you change the script later, use **Deploy → Manage deployments → ✏️ → Version: New version**, so the web address stays the same.

## Real accounts (Supabase)

Without Supabase, accounts are saved on each device. To use real accounts that work across devices:

1. Create a project at supabase.com. In **SQL Editor**, run all of `supabase/schema.sql`.
2. Under **Authentication → URL Configuration**, set the Site URL to your Netlify address.
3. Under **Project Settings → API**, copy the Project URL and the **anon public** key into `js/config.js`. Never use the `service_role` key.

## Making changes

- **Through Claude:** ask in the chat. Changes are tested, then pushed here, and Netlify publishes them.
- **On GitHub:** open a file, click ✏️, edit, then **Commit changes**. For bigger edits, press `.` on the repo page to open the web editor.
- **Hold updates for approval:** turn on **Netlify → Deploys → Stop auto publishing**, then click **Publish deploy** when you're ready.
- **Phones keep an offline copy.** After a big change, raise the number in `guideme-v12` in `sw.js` so everyone gets the new version.
- **Partners and admin page:** add `#partners` to the site address while logged in.

## Features

- **Every country and city:** search any of the 250 countries and territories, or any of about 112,000 cities and towns. A guide opens straight away, with facts, a Wikipedia description and photos, and top sights. Each city you open is added to its country's guide. **All cities and towns →** lists a whole country.
- **City pages:** a photo gallery, local time and weather, places with filters, a day planner, map, food, tips, tour guides, tickets, a passport of stamps, and a travel kit.
- **Travel with friends:** start a group and share its code; friends join from the same site, vote on places and split costs. Meet travellers, the leaderboard, Travel twin and the traveller chat all work for everyone on your site. The data is kept in your Netlify site's own storage (Netlify Blobs), or in Supabase if you set that up.
- **Play & earn:** day streak, points, stamps, daily missions, a **daily world quiz**, a city quiz and a rewards shop.
- **Did you know?** facts with read-aloud, and a story for each sight.
- **Watch & explore:** 360° street views and travel videos.
- **Motion:** the city photo slowly zooms, cards glide in, the clock is live, and weather and aeroplanes drift in the background. All of it switches off when a device asks for reduced motion.
- **AI assistant** (needs `ANTHROPIC_API_KEY`): adds prices, restaurants, phrases and tips to guides, plus a chat for trip planning.

## Data and credits

Country facts and cities come from open datasets (GeoNames, mledoze/countries, samayo/country-json and others). Descriptions, photos and sights come from Wikipedia (CC BY-SA 4.0), which the app credits and links wherever it shows them. See `data/SOURCES.md`.

## Not connected yet

- **Live hotel prices for Price watch** need a hotel partner account. Connect one in `netlify/functions/hotels.mjs`.
- **Ticket checkout** is a demo. It takes no payment.
