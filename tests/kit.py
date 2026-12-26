"""Small helpers for browser tests: one server, one browser, always closed."""
import contextlib, os, subprocess, sys, time, urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SHOTS = ROOT / '.shots'
PORT = int(os.environ.get('PORT', 4173))
BASE = f'http://localhost:{PORT}/agency-demos/'
SIZES = {390: 844, 768: 1024, 1440: 900}
SETTLE = "document.getAnimations().forEach(a => { try { if (a.effect.getComputedTiming().iterations !== Infinity) a.finish() } catch {} })"
AXE = ROOT / 'node_modules/axe-core/axe.min.js'

@contextlib.contextmanager
def site(demo):
    SHOTS.mkdir(exist_ok=True)
    srv = subprocess.Popen(['node', str(ROOT / 'scripts/serve.mjs')], stdout=subprocess.DEVNULL)
    try:
        for _ in range(50):
            try:
                urllib.request.urlopen(BASE, timeout=1); break
            except urllib.error.HTTPError: break
            except Exception: time.sleep(.1)
        with sync_playwright() as p:
            b = p.chromium.launch(channel='chrome')
            try: yield Site(b, demo)
            finally: b.close()
    finally:
        srv.terminate(); srv.wait()

class Site:
    def __init__(self, browser, demo):
        self.browser, self.demo = browser, demo
        self.url = BASE + (demo + '/' if demo != 'gallery' else '')
        self.problems, self.passed = [], 0

    @contextlib.contextmanager
    def page(self, width, path='', state=None, **kw):
        opts = dict(viewport={'width': width, 'height': SIZES.get(width, 900)}, has_touch=width < 1000, reduced_motion='no-preference')
        opts.update(kw)
        ctx = self.browser.new_context(**opts)
        if state: ctx.add_init_script(f"sessionStorage.setItem('{self.demo}:demo-state', JSON.stringify('{state}'))")
        pg = ctx.new_page()
        pg.set_default_timeout(6000)
        pg.on('console', lambda m: m.type in ('error', 'warning') and '404' not in path and 'GPU stall' not in m.text and self.problems.append(f'{width} {path} console: {m.text[:300]}'))
        pg.on('pageerror', lambda e: self.problems.append(f'{width} {path} error: {str(e)[:300]}'))
        pg.on('response', lambda r: r.status >= 400 and '404' not in path and self.problems.append(f'{r.status} {r.url}'))
        pg.goto(self.url + path); pg.wait_for_load_state('networkidle')
        try: yield pg
        except Exception as e:
            self.problems.append(f'{width} {path} FAILED: {str(e)[:500]}')
            pg.screenshot(path=SHOTS / f'{self.demo}-fail-{len(self.problems)}.png')
        finally: ctx.close()

    def shot(self, pg, name, full=False):
        pg.wait_for_timeout(120); pg.evaluate(SETTLE); pg.wait_for_timeout(60)
        pg.screenshot(path=SHOTS / f'{self.demo}-{name}.png', full_page=full)

    def ok(self, cond, what):
        if cond: self.passed += 1
        else: self.problems.append('CHECK ' + what)

    def layout(self, pg, name):
        """Sideways scroll, small tap targets, em dashes and axe problems."""
        over = pg.evaluate("document.documentElement.scrollWidth - innerWidth")
        self.ok(over <= 0, f'{name}: page is {over}px too wide')
        self.ok('\u2014' not in pg.evaluate("document.body.innerText"), f'{name}: em dash in copy')
        small = pg.evaluate("""() => [...document.querySelectorAll('a[href],button,input,select,summary,[role=button],[role=slider]')].filter(e => {
          const r = (e.closest('label') || e).getBoundingClientRect(), s = getComputedStyle(e);
          return r.width && r.height && s.visibility !== 'hidden' && !e.closest('.skip') && !e.closest('p') && !e.closest('svg') && (r.height < 24 || r.width < 24)
        }).map(e => (e.getAttribute('aria-label') || e.textContent || e.name).trim().slice(0, 40))""")
        self.ok(not small, f'{name}: tap targets under 24px: {small[:6]}')
        pg.evaluate(SETTLE)
        pg.add_script_tag(path=str(AXE))
        bad = pg.evaluate("axe.run(document, {runOnly: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}).then(r => r.violations.map(v => v.id + ' x' + v.nodes.length + ' ' + v.nodes[0].target.join(' ') + ' | ' + (v.nodes[0].any[0]?.message || '').slice(0, 160)))")
        self.ok(not bad, f'{name}: axe {bad}')

    def report(self):
        print(f'{self.passed} checks passed, {len(self.problems)} problems')
        for p in dict.fromkeys(self.problems): print(' -', p)
        sys.exit(1 if self.problems else 0)
