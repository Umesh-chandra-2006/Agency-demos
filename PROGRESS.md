# Progress

**Exact next step:** finish the restaurant. All pages are written, but the last round of fixes is not verified, because its test run was stopped before it gave a result.

1. `npm run build -- gallery clinic restaurant`
2. `python tests/restaurant.py`. The last full run, before the fixes, had 144 passes and 5 problems.
3. Look at `.shots/restaurant-*`. Check these fixes: the dish counter stays at the bottom on phones while the leaf is visible, phone menu filters fold away, the allergen table no longer widens the page, and the dish tray is in the first screen at 1440.
4. `sh scripts/detect.sh restaurant "" menu/ tables/ order/ about/`, then the second critique round and fixes.
5. `node scripts/lighthouse.mjs restaurant home menu/ tables/ order/ about/` and record the scores below.
6. `python tests/gallery.py` and look at the new restaurant preview in the gallery (written, never built or tested). Then `node scripts/lighthouse.mjs gallery home`.
7. Add Rozha One and Mukta (Fontsource, OFL 1.1) to CREDITS.md, mark the restaurant done, commit.
8. Start real estate.

| Order | Site | Status |
|---|---|---|
| 1 | Clinic | Done |
| 2 | Gallery, basic | Done |
| 3 | Restaurant | In progress: built, last fixes not verified |
| 4 | Real estate | Next after the restaurant |
| 5 | Boutique | |
| 6 | Gym | |
| 7 | Hotel | |
| 8 | Gallery, final polish | |

## Lighthouse, mobile, production build on this PC

| Page | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Clinic home, book, doctors, doctor, treatments, visit | 100 | 100 | 100 | 100 |
| Gallery, basic (scored before the robots.txt fix in the preview server, needs a re-run) | 100 | 100 | 100 | 91 |

## How each demo is finished

1. `npm run contrast -- <name>` before building.
2. Signature interaction and main flow, then commit.
3. Other pages and states, then commit.
4. `python tests/<name>.py`, look at `.shots/`.
5. `sh scripts/detect.sh <name> "" page/` plus a design review, fix, repeat once.
6. `node scripts/lighthouse.mjs <name> home page/`. Record scores here.
7. Add to `gallery/src/demos.tsx` with a small working preview, credits, commit.

## Notes for the next session

- One server, one browser, one demo at a time. No subagents. Do not push or deploy.
- Impeccable's critique normally uses two subagents. It is run inline here because subagents are ruled out, so it is less independent than intended.
- In Git Bash, pass `home` and not `/` to the Lighthouse script.
- `shared/` holds behaviour only. Never share visual components between demos.
- `design-taste-frontend` stays uninstalled.
- Tests use the installed Chrome (`channel='chrome'`), because Playwright's own browser version is missing.
- `python scripts/sheet.py out 1000 name name` joins screenshots from `.shots/` into one image for review.
- `scripts/sub.py` makes exact text edits and fails if the passage is missing.
- Shared demo states: each demo reads `useDemoState('<name>')`, and tests set them with `state=`.
