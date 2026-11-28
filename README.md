# AURUM — Black Friday Deal Atelier

[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Fslrm123/black-friday-deal-finder-01-entry/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Fslrm123/black-friday-deal-finder-01-entry/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

A hand-checked Black Friday / Cyber Monday 2026 deal finder, built for make.fun's
[Build the best real Black Friday deal finder](https://make.fun/c/black-friday-deal-finder-01) bounty.

Every deal on the site was found and price-checked on **28 November 2026 (WIB)** at the
store named on its card, or in a deals source that names the store (PC Guide, GaGadget's
Amazon price-history checks, Digital Trends, Benzinga, and the stores' own product pages).
Each card shows the product, store, store link, sale price, usual price, discount,
the time the price was checked, where it was read, and an honest verdict —
**New low**, **Strong price**, **Routine sale**, or **Inflated MSRP** — with the
evidence for that verdict.

## Run it

Static files, no build step, no network requests:

```
node serve.ts          # serves app/ at http://localhost:8080
```

Hand the entry in (copies `app/` + `screenshots/` to `/output`, writes `dossier.json`):

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `app/index.html` — page structure: hero picks, controls, grid, method note, detail dialog
- `app/style.css` — dark, gilded, responsive styling (system fonts only)
- `app/deals.js` — the checked deal catalogue and verdict definitions
- `app/format.js` — price / discount / check-time formatting
- `app/filters.js` — pure search, filter, and sort logic
- `app/render.js` — card, hero, grid, and dialog rendering
- `app/main.js` — state, URL deep links (`?q=&cat=&store=&min=&sort=&deal=`), wiring
- `main.ts` — hand-in program (writes `dossier.json` via `vendor/makefun-frontend.ts`)
- `serve.ts` — tiny local preview server
- `screenshots/` — real renders of the site (desktop cover, filtered view, deal detail, phone)

MIT licensed. Prices were correct when checked on 28 Nov 2026; the store page is the
final word at checkout.
