# Progress

**Exact next step:** real estate. Data, plans and palette are in `demos/realestate/src`. Write the 3D building and floor drawer, then the pages.

| Order | Site | Status |
|---|---|---|
| 1 | Clinic | Done |
| 2 | Gallery, basic | Done |
| 3 | Restaurant | Done |
| 4 | Real estate | In progress |
| 5 | Boutique | |
| 6 | Gym | |
| 7 | Hotel | |
| 8 | Gallery, final polish | |

## Lighthouse, mobile, production build on this PC

| Page | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Clinic home, book, doctors, doctor, treatments, visit | 100 | 100 | 100 | 100 |
| Gallery with clinic and restaurant | 100 | 100 | 100 | 100 |
| Restaurant home, menu, tables, order, about | 100, 98, 99, 100, 100 | 100 | 100 | 100 |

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
- `scripts/detect.sh` checks all pages in one browser run per width. Its low contrast hits on the restaurant home page are false: that text sits on the leaf drawing.
- `python scripts/sheet.py out 1000 name name` joins screenshots from `.shots/` into one image for review.
- `scripts/sub.py` makes exact text edits and fails if the passage is missing.
- Shared demo states: each demo reads `useDemoState('<name>')`, and tests set them with `state=`.
