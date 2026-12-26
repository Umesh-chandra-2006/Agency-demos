# Agency demos

Six interactive demo websites and a gallery. Static files only, made for GitHub Pages.

    npm install
    npm run dev -- clinic      work on one site (http://localhost:5173)
    npm run build              build everything into dist/
    npm run serve              preview dist/ like GitHub Pages does

**Your details:** edit `shared/agency.config.ts`. Contact buttons stay hidden until an email or WhatsApp number is set. Rebuild after editing.

**Repo renamed?** Change `BASE` in `scripts/config.mjs`, or build with `BASE_PATH=/new-name/`. For a custom domain use `BASE_PATH=/`.

**Tests** use Python Playwright and your installed Chrome, one at a time: `python tests/clinic.py`. Lighthouse: `node scripts/lighthouse.mjs clinic home book/`.

See PLAN.md for the design, PROGRESS.md for status and CREDITS.md for sources.
