# GuideMe City

A phone-first travel app for city trips. It covers places, tickets, tour guides and restaurants, plus a trip planner, maps, a 3D globe, AI city guides and chat, and shared trips with friends.

This is the clean rebuild. It has the same features as before, split into organised files with its own live data server built in.

---

## Every country, instantly

Search any of the 250 countries and territories, or one of their main cities (for example "Mumbai" or "Nairobi, Kenya"). A guide opens straight away. It has:

- **Every city and town with 1,000+ people (about 112,000)**, stored on your site per country (`data/cities/`) with a quick search index (`data/cityidx/`). Type any town on the home page, or open **All cities and towns** on a country's page. Each city you open is added to that country's guide.
- **Facts built into your site** (`data/countries.json`): capital, population, area, languages, currency, calling code, the side of the road people drive on, time zones, government, independence year, national dish, emergency numbers, neighbouring countries, and up to 5 main cities with map positions.
- **A description, photos and top sights from Wikipedia.** These are saved onto your site at every deploy (`data/wiki/`, made by `scripts/fetch-wikipedia.mjs`). Cities not covered there are fetched through your own server (`/api/wiki`) and kept on Netlify's CDN for 30 days.
- **AI extras, if you add `ANTHROPIC_API_KEY`:** ticket prices, restaurants, phrases, tipping, events and tips are added in the background.

Without the AI, sights show **"Check price"** instead of a made-up price, and the food tab stays empty for those cities. Wikipedia text is credited and linked wherever it appears.

## What's in the project

```
index.html              the page shell (small; loads everything below)
css/app.css             all the styles
js/config.js            ⚙️ YOUR SETTINGS: Supabase keys go here
js/01-data.js … 20-*.js the app, one file per area (names say what's inside)
data/countries.json     facts for every country (see data/SOURCES.md)
scripts/                runs on Netlify at deploy: saves Wikipedia data for every country
js/vendor/              three.js (3D globe) and QR code library, kept locally
assets/img/             city photos, globe textures, background
icons/, manifest.webmanifest, sw.js   install to home screen and offline use
netlify/functions/      live data server: places, photos, weather, rates, Wikipedia, hotels, health
netlify/edge-functions/ AI (Claude) for city guides, chat, plans, photo translator
supabase/schema.sql     database setup for real accounts
netlify.toml            Netlify settings
.env.example            list of the secret keys Netlify needs (values go in Netlify, not here)
```

The JS files load in number order. When you edit, keep them in that order.

---

## Step 1: Upload to GitHub

1. Go to https://github.com/new and create a repository called `guideme-city`. Leave "Add a README" unticked.
2. Click **uploading an existing file**.
3. Unzip the download and drag in **everything inside the `guideme-city` folder**, including all the folders. `index.html` must sit at the top level of the repo.
   - GitHub's web upload doesn't take hidden files. If `.gitignore` and `.env.example` don't go up, that's fine because the site doesn't need them.
4. Click **Commit changes**.

## Step 2: Publish on Netlify

1. Go to https://app.netlify.com, choose **Add new site → Import an existing project → GitHub**, then pick `guideme-city`.
2. Leave the build settings as they are. `netlify.toml` sets them. The build step only downloads Wikipedia data, takes about 1–2 minutes, and never stops a deploy.
3. Click **Deploy**. The site works straight away. Weather and live exchange rates work without any keys.

Every commit you make on GitHub is published automatically after that.

## Step 3: Switch on Google places and AI (optional)

In Netlify open **Site configuration → Environment variables → Add a variable** and add:

| Name | What it switches on | Where to get it |
|---|---|---|
| `GOOGLE_PLACES_KEY` | Real Google ratings, photos and opening hours | Google Cloud Console → enable **Places API (New)** → Credentials → API key |
| `ANTHROPIC_API_KEY` | AI city guides, trip chat, plans, photo translator | https://console.anthropic.com → API keys |
| `YOUTUBE_API_KEY` | Travel videos that play inside the app (otherwise a "Watch on YouTube" link) | Google Cloud Console → enable **YouTube Data API v3** → API key |

Optional: put a Google **Maps Embed API** key in `mapsEmbedKey` in `js/config.js` to show 360° street views inside the app. Without it, they open in Google Maps. Restrict that key to your website.

Then go to **Deploys → Trigger deploy**. Open the app's ⚙️ settings and look for **Live data server**. It should show "Connected · Google Places on · AI on".

To keep costs in check, set a monthly spend limit in the Anthropic console and a quota on the Places API in Google Cloud. The server only answers requests coming from your own website.

## Step 4: Real accounts on every device (optional)

1. Create a free project at https://supabase.com.
2. Open **SQL Editor → New query**, paste everything from `supabase/schema.sql`, and click **Run**.
3. Under **Authentication → URL Configuration**, set **Site URL** to your Netlify address (for example `https://guideme-city.netlify.app`).
4. Under **Project Settings → API**, copy the **Project URL** and the **anon public** key into `js/config.js`:
   ```js
   supabaseUrl: "https://xxxx.supabase.co",
   supabaseAnonKey: "eyJ...",
   ```
5. Commit. Sign-ups now create real accounts, and trips sync across devices. Friends groups, votes, leaderboard and Travel twin also start working for everyone.

The anon key is designed to be public. **Never** put the `service_role` key in any file.

---

## Log-ins in a Google Sheet

Every sign-up, log-in and log-out is added as a row to the Google Sheet **GuideMe City Log-ins** in your Drive. Each row has the time (Dubai time), what happened, name, email, sign-in method, home city, device, and the visitor's country and city. Passwords are never sent. To switch it on (about 5 minutes, once):

1. Open the sheet, then go to **Extensions → Apps Script**.
2. Delete what's there, paste everything from `google-sheet/Code.gs`, and change `CHANGE-ME-to-a-long-random-word` to your own long random word. Click **Save**.
3. Click **Deploy → New deployment**, click the ⚙️ next to "Select type", and choose **Web app**. Set **Execute as: Me** and **Who has access: Anyone**, then click **Deploy**. Allow access when Google asks, and copy the **Web app URL**.
4. In Netlify open **Site configuration → Environment variables** and add:
   - `SHEET_HOOK_URL` = the Web app URL
   - `SHEET_KEY` = the same random word you put in the script
5. Go to **Deploys → Trigger deploy**. Then log in on your site, and a new row appears in the sheet within a few seconds.

The sheet's address and key stay on Netlify, so nobody can see them in your site's code. If you edit the script later, use **Deploy → Manage deployments → ✏️ → Version: New version** so the web address stays the same.

## Partners and admin page

The footer no longer links to it. To open it, add `#partners` to your site address (for example `https://guideme-city.netlify.app/#partners`) while you're logged in.

## Editing on GitHub

- **Small change:** open the file, click ✏️, edit, then **Commit changes**. It goes live in about a minute.
- **Bigger change:** press `.` on the repo page to open the full editor in your browser.
- **Find the right file:** every JS file starts with a one-line description. Search the repo (press `/` on GitHub) for a word you can see on screen.
- **Phones keep a copy for offline use.** Pages refresh automatically. If someone still sees an old version after a big change, open `sw.js` and raise the number in `guideme-v8`.

## What changed in the rebuild

- The single 2.2 MB file is now organised files: styles, 19 app files, images and libraries. Each is small enough to edit on GitHub.
- Photos and globe textures are real image files instead of embedded text, so the app loads faster and phones can cache them.
- The live data server is built in as Netlify Functions, so there's no separate server to run.
- The AI runs on a Netlify Edge Function, so long answers such as full city guides don't time out.
- Fixed: Google places and live weather only appeared after you typed a server address in settings. They now work as soon as the keys are added.
- Supabase database setup is included (`supabase/schema.sql`) with security rules.
- Install to home screen and offline mode now refresh files in the background.

## Not connected yet

- **Live hotel prices for Price watch** need a hotel partner account (Booking.com Affiliate, Expedia Rapid or Amadeus). Until then, Price watch opens Booking.com sorted by price. The place to plug a partner in is `netlify/functions/hotels.mjs`.
- **Ticket checkout is a demo.** No payment is taken.
- **Sign-in records in a Google Sheet:** add a Google Apps Script web app URL as `sheetHookUrl` in `js/config.js` if you want them.
