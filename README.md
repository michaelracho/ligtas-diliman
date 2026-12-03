# Ligtas Diliman

A Disaster Management Information System for the UP Diliman community, built from the LIS 161 project
proposal by Antonio Jose R. Gamboa. React 18 + Vite, installable as a PWA, English and Filipino.

It is a student prototype. It is not an official UP, PAGASA or PHIVOLCS service.

## What it does

- Campus weather, wind and rain advisories (derived from Open-Meteo using PAGASA thresholds) and recent
  earthquakes (USGS), as one alert feed.
- Sign-up, login and password reset by registered mobile number (PBKDF2-hashed, stored in the browser).
- Report an emergency or send an SOS with location and optional photo.
- Responder dispatch and live tracking with a road route and ETA (responder movement is simulated).
- Nearest evacuation point with a walking route.
- Quick-dial emergency numbers and first-aid guides that work offline.
- Responder console to review reports, release units and broadcast alerts or drills.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs dist/
```

## Deploy for free

Any static host works because the app is plain files with hash routing.

- **GitHub Pages**: push to a repo's `main` branch, then Settings > Pages > Source: GitHub Actions.
  The workflow in `.github/workflows/pages.yml` builds and publishes it.
- **Netlify Drop**: drag the `dist` folder onto https://app.netlify.com/drop, then claim the site.
- **Cloudflare Pages / Vercel**: build command `npm run build`, output directory `dist`.

Set `SITE_URL` (for example `SITE_URL=https://you.github.io/ligtas-diliman npm run build`) to write the
canonical URL, social tags, `robots.txt` and `sitemap.xml` for the final address. Without it the page still
sets its canonical URL at load time.

## Data and limits

All accounts, reports and responders live in the browser's local storage, so nothing is shared between
devices. Evacuation points and responder bases are approximate positions from OpenStreetMap, not an
official UP evacuation plan.

Live site: https://michaelracho.github.io/ligtas-diliman/
