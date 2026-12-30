/* ============================================================================
   GuideMe City · SETTINGS
   This is the only file you normally need to change when setting the app up.

   supabaseUrl / supabaseAnonKey
     Real accounts that work on every device, cloud saving, bookings, and shared
     features (friends groups, votes, leaderboard, travel twin).
     Find them in Supabase → Project Settings → API. The "anon public" key is
     meant to be public, so it is safe here. NEVER put the service_role key here.
     Leave both empty and accounts are saved on each device only.

   liveApi
     Where the live data server lives (Google photos and ratings, weather,
     exchange rates, AI). It is built into this website as Netlify Functions,
     so the default (this website's own address) is right. Only change it if
     you run the server somewhere else.

   mapsEmbedKey
     Optional: a Google "Maps Embed API" key. With it, 360° street views open
     inside the app; without it they open in Google Maps. This key is meant
     to be public: restrict it to your website in Google Cloud → Credentials.

   sheetHookUrl / sheetKey
     Optional: a Google Apps Script web app that records sign-ups and log-ins
     in a Google Sheet.
   ============================================================================ */
const GUIDEME_CONFIG = {
  supabaseUrl: "",
  supabaseAnonKey: "",
  liveApi: /^https?:$/.test(location.protocol) ? location.origin : "",
  mapsEmbedKey: "",
  sheetHookUrl: "",
  sheetKey: ""
};
