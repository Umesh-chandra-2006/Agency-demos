# Progress

**Exact next step:** import the GitHub repo in Vercel and press Deploy. Still open: the agency name and WhatsApp number in `shared/agency.config.ts`. Sites now build for the domain root, which is what Vercel needs.

| Order | Site | Status |
|---|---|---|
| 1 | Clinic | Done |
| 2 | Gallery, basic | Done |
| 3 | Restaurant | Done |
| 4 | Real estate | Done |
| 5 | Boutique | Done |
| 6 | Gym | Done |
| 7 | Hotel | Done |
| 8 | Gallery, final polish | Done |

## Lighthouse, mobile, production build on this PC

| Page | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Clinic home, book, doctors, doctor, treatments, visit | 100 | 100 | 100 | 100 |
| Gallery with all six demos | 100 | 100 | 100 | 100 |
| Real estate home (with 3D running; first score was 82, fixed by splitting the 3D start-up) | 98 to 99 | 100 | 100 | 100 |
| Real estate flats, flat, emi, compare, around, visit | 100 | 100 | 100 | 100 |
| Restaurant home, menu, tables, order, about | 100, 98, 98, 99, 100 | 100 | 100 | 100 |
| Boutique home, shop, piece, outfit, size, wishlist, bag | 100 | 100 | 100 | 100 |
| Gym home, with 3D running (first score was 75: fewer shader types, plates built one at a time) | 90 to 93 | 100 | 100 | 100 |
| Gym plans, with 3D running (first score was 74) | 97 | 100 | 100 | 100 |
| Gym timetable, trial, floor | 100 | 100 | 100 | 100 |
| Hotel home (first score was 97), rooms, room, dates (first score was 96, layout shift from the stand-in font), days, stay, here | 100 | 100 | 100 | 100 |

## Final test run

| Suite | Checks passed | Problems |
|---|---|---|
| clinic | 196 | 0 |
| restaurant | 170 | 0 |
| real estate | 293 | 0 |
| boutique | 431 | 0 |
| gym | 244 | 0 |
| hotel | 337 | 0 |
| gallery | 46 | 0 |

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
- Tests run their parts side by side as separate sessions of one Chrome against one server, about 45 seconds a demo. `python tests/clinic.py 390` runs only matching parts.
- Parts that use `reduced_motion='reduce'` run alone after the rest, because a joining session resets the emulated setting of every open page.
- `scripts/detect.sh` checks all pages in one browser run per width. Its low contrast hits on the restaurant home page are false: that text sits on the leaf drawing.
- `python tests/look.py <demo> 1440:path 390:path` takes quick screenshots while building.
- `python scripts/sheet.py out 1000 name name` joins screenshots from `.shots/` into one image for review.
- `scripts/sub.py` makes exact text edits and fails if the passage is missing.
- Shared demo states: each demo reads `useDemoState('<name>')`, and tests set them with `state=`.
