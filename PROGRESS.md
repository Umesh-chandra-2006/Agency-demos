# Progress

**Exact next step:** start the restaurant demo (`demos/restaurant`). Write `palette.json`, run the contrast check, then build the banana leaf and main order flow.

| Order | Site | Status |
|---|---|---|
| 1 | Clinic | Done |
| 2 | Gallery, basic | Done |
| 3 | Restaurant | Next |
| 4 | Real estate | |
| 5 | Boutique | |
| 6 | Gym | |
| 7 | Hotel | |
| 8 | Gallery, final polish | |

## Lighthouse, mobile, production build on this PC

| Page | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Clinic home, book, doctors, doctor, treatments, visit | 100 | 100 | 100 | 100 |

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
