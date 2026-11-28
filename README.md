# KidSpace — Protect. Guide. Educate.
Interactive demo prototype: Parent Mode, Kids Mode, AI Smart Access Guardian, 6 educational games.
All monitoring, AI age assurance and app blocking are SIMULATED. No images, biometrics or ID documents are collected.

## Deploy (static, no server)
Upload `index.html` to GitHub Pages / Netlify / Vercel / Cloudflare Pages. That single file is the whole app
(React 18 + Tailwind load from CDNs; app code is precompiled, no Babel at runtime).

## Edit & rebuild
Edit `src/app.jsx`, then `npm i && node build.mjs` → regenerates `index.html`.

## Blank-page incident (root cause)
`src/app.jsx` declared `const PL` twice: planets (Science Explorer) and, after the Guardian feature, the access-policy map.
A duplicate top-level `const` is a SyntaxError, so the whole script failed to compile and nothing rendered.
Fixes: policy map renamed `POL`; JSX is precompiled at build time (a compile error can no longer ship silently);
saved data is validated by `san()` on load; an error boundary shows a Retry/Go-home/Reset screen instead of a blank page;
a load watchdog explains CDN/script failures. The previous broken file is kept in `backup/`.

## Saved data
Stored in the browser under localStorage key `ks`. Invalid fields fall back to defaults; valid fields are kept.
"Reset demo data" erases only that key's contents (points, game counts, requests, history, schedules, settings).

## Tests (Playwright, need a local React bundle; see tests/*.mjs headers)
Parent/Guardian, Kids/games, and corrupted-storage/error-boundary suites.

## Limitations
Simulated data and monitoring; reminders fire only while the page is open; state lives in one browser; needs internet for CDNs.
