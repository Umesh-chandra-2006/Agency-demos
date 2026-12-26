# Agency demos

Six interactive demo websites and a gallery. Static files only, set up for Vercel. The gallery is the home page and links to every demo.

    npm install
    npm run dev -- clinic      work on one site (http://localhost:5173)
    npm run build              build everything into dist/
    npm run serve              preview dist/ on http://localhost:4173

**Your details:** edit `shared/agency.config.ts`. Contact buttons stay hidden until an email or WhatsApp number is set. Rebuild after editing.

**Deploying:** import the repo in Vercel and press Deploy. `vercel.json` already holds the build settings, and every push to `main` redeploys. For GitHub Pages build with `BASE_PATH=/repo-name/` instead.

**Tests** use Python Playwright and your installed Chrome, one at a time: `python tests/clinic.py`. Lighthouse: `node scripts/lighthouse.mjs clinic home book/`.

See PLAN.md for the design, PROGRESS.md for status and CREDITS.md for sources.
