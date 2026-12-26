"""Quick look at pages while building: python tests/look.py realestate 1440:?floor=6 390:flats/   (~ night and picks, ! full page)"""
import kit, re, sys
from kit import *
demo, *jobs = sys.argv[1:]; sys.argv = sys.argv[:1]
def make(job):
    w, _, path = job.partition(':'); n = 'look-' + w + '-' + (re.sub(r'\W+', '_', path.replace('~', 'night ')) or 'home')
    def f(s):
        with s.page(int(w), path.replace('!', '').replace('~', '')) as p:
            if '~' in path: p.evaluate("localStorage.setItem('realestate:night', 'true'); localStorage.setItem('realestate:compare', JSON.stringify(['6D', '7C', '9A']))"); p.reload()
            p.wait_for_timeout(3500); s.shot(p, n, full='!' in path)
    f.__name__ = n; return f
run(demo, *[make(j) for j in jobs])
