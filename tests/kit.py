"""Small helpers for browser tests: one server, one browser, always closed."""
import contextlib, inspect, os, shutil, socket, subprocess, sys, tempfile, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')  # rupee signs on a Windows console
ROOT = Path(__file__).resolve().parent.parent
SHOTS = ROOT / '.shots'
PORT = int(os.environ.get('PORT', 4173))
BASE = f'http://localhost:{PORT}/agency-demos/'
SIZES = {390: 844, 768: 1024, 1440: 900}
SETTLE = "document.getAnimations().forEach(a => { try { if (a.effect.getComputedTiming().iterations !== Infinity) a.finish() } catch {} })"
AXE = ROOT / 'node_modules/axe-core/axe.min.js'

def free_port():
    with socket.socket() as k: k.bind(('127.0.0.1', 0)); return k.getsockname()[1]

def chrome_path():
    for v in ('PROGRAMFILES', 'PROGRAMFILES(X86)', 'LOCALAPPDATA'):
        f = Path(os.environ.get(v, '')) / 'Google/Chrome/Application/chrome.exe'
        if f.exists(): return str(f)
    return shutil.which('google-chrome') or shutil.which('chrome') or sys.exit('Chrome not found')

def up(url):
    for _ in range(100):
        try: urllib.request.urlopen(url, timeout=1); return
        except urllib.error.HTTPError: return
        except Exception: time.sleep(.1)
    raise SystemExit(f'{url} did not start')

def run(demo, *parts, workers=5):
    """Runs independent parts side by side, each in its own session of ONE browser, against ONE server.
    A part is a function taking a Site. `python tests/x.py 390` runs only parts whose name contains 390."""
    want = sys.argv[1:]
    todo = []
    for f in parts:
        if getattr(f, 'widths', None): todo += [(f'{f.__name__}-{w}', lambda s, f=f, w=w: f(s, w)) for w in f.widths]
        else: todo.append((f.__name__, f))
    todo = [t for t in todo if not want or any(x in t[0] for x in want)]
    SHOTS.mkdir(exist_ok=True); t0 = time.time()
    dbg = free_port(); prof = tempfile.mkdtemp(prefix='demo-test-')
    srv = subprocess.Popen(['node', str(ROOT / 'scripts/serve.mjs')], stdout=subprocess.DEVNULL)
    chrome = None
    try:
        # Started directly: an idle Playwright parent would attach to every page and stall it.
        chrome = subprocess.Popen([chrome_path(), '--headless=new', f'--remote-debugging-port={dbg}', f'--user-data-dir={prof}', '--no-first-run',
            '--no-default-browser-check', '--disable-extensions', '--disable-component-extensions-with-background-pages', '--disable-default-apps', '--disable-background-networking', '--disable-renderer-backgrounding',
            '--disable-backgrounding-occluded-windows', '--force-color-profile=srgb', '--hide-scrollbars', 'about:blank'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        up(BASE); up(f'http://127.0.0.1:{dbg}/json/version')
        def work(t, tries=2):
            name, fn = t; t1 = time.time()
            try: return attempt(name, fn, t1)
            except Exception as e:  # only a failed connection lands here, failed checks are recorded in the part
                if tries: return work(t, tries - 1)
                raise e
        def attempt(name, fn, t1):
            with sync_playwright() as q:
                s = Site(q.chromium.connect_over_cdp(f'http://127.0.0.1:{dbg}'), demo)
                try: fn(s)
                except Exception as e: s.problems.append(f'{name} STOPPED: {str(e)[:400]}')
            s.time = f'{name} {time.time() - t1:.0f}s'
            return s
        # A session that joins resets the emulated motion setting of every open page, so reduced-motion parts run alone.
        alone = [t for t in todo if "reduced_motion='reduce'" in inspect.getsource(next(f for f in parts if t[0].startswith(f.__name__)))]
        with ThreadPoolExecutor(workers) as ex: done = list(ex.map(work, [t for t in todo if t not in alone]))
        done += [work(t) for t in alone]
    finally:
        if chrome: chrome.terminate(); chrome.wait()
        srv.terminate(); srv.wait(); time.sleep(.3); shutil.rmtree(prof, ignore_errors=True)
    probs = list(dict.fromkeys(x for s in done for x in s.problems))
    print(f'{sum(s.passed for s in done)} checks passed, {len(probs)} problems in {time.time() - t0:.0f}s ({", ".join(s.time for s in done)})')
    for x in probs: print(' -', x)
    sys.exit(1 if probs or not done else 0)

def swipe(p, x, y, dy, dx=0):
    """A real finger drag, so scrolling and gestures compete as they do on a phone."""
    c = p.context.new_cdp_session(p)
    c.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]})
    for k in range(1, 13):
        c.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x + dx * k / 12, 'y': y + dy * k / 12}]}); p.wait_for_timeout(16)
    c.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); p.wait_for_timeout(400)

def each_width(f):
    f.widths = list(SIZES); return f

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
            pg.screenshot(path=SHOTS / f'{self.demo}-fail-{width}-{len(self.problems)}.png')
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
