# Where the country data comes from

`countries.json` (built into the site) combines these open datasets:

- **Countries, capitals, languages, currencies, borders, calling codes:** mledoze/countries ("world-countries"), ODbL 1.0.
- **Population, national dish, government type, independence year, average temperature:** samayo/country-json, MIT.
- **All cities and towns (1,000+ people), their locations and population:** GeoNames via "all-the-cities", CC BY 4.0. Stored in `cities/<ISO>.json` and the search index `cityidx/`.
- **Time zones:** "countries-and-timezones" (IANA tz database), MIT.
- **Emergency numbers:** "emergency-numbers" (from Wikipedia's list of emergency telephone numbers).

Some figures, population in particular, can be a few years old. Treat them as a guide.

`wiki/<ISO>.json` is created on Netlify at every deploy by `scripts/fetch-wikipedia.mjs`. It holds the country and city summaries, photos and top landmarks from Wikipedia. Wikipedia text is CC BY-SA 4.0, and the app credits and links to Wikipedia wherever it shows it.
