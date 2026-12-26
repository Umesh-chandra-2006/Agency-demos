from kit import *
@each_width
def flows(s, w):
    with s.page(w) as p:
        s.shot(p, f'home-{w}', full=True); s.layout(p, f'gallery {w}')
        for h in p.eval_on_selector_all('a.open', 'els => els.map(e => e.href)'):
            s.ok(p.request.get(h).status == 200, f'dead link {h}')
        s.ok(p.locator('.cta').count() == 0, 'contact hidden while config is empty')

def states(s):
    with s.page(390, 'missing-404/') as p: s.ok('does not exist' in p.locator('h1').inner_text(), '404 page')
    # a demo's bar links back here
    with s.page(390, 'clinic/') as p:
        p.locator('.demo-bar-home').click(); s.ok(p.url == s.url, 'demo bar returns to gallery')

run('gallery', flows, states)
