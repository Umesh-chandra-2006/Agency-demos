from kit import *
@each_width
def flows(s, w):
    with s.page(w) as p:
        s.shot(p, f'home-{w}', full=True); s.layout(p, f'gallery {w}')
        for h in p.eval_on_selector_all('a.open', 'els => els.map(e => e.href)'):
            s.ok(p.request.get(h).status == 200, f'dead link {h}')
        s.ok(p.locator('.cta').count() == 0, 'contact hidden while config is empty')

def peeks(s):
    with s.page(1440) as p:
        p.locator('.peek-khidki button').click(); p.locator('.kh-floor', has=p.locator('rect')).first.scroll_into_view_if_needed()
        p.get_by_role('button', name='Floor 8').focus(); p.keyboard.press('Enter'); s.ok('Floor 8: 3 of 4' in p.locator('.kh-bar p').inner_text(), 'khidki floor')
        p.wait_for_timeout(500); p.locator('#realestate').screenshot(path=SHOTS / 'gallery-khidki.png'); s.layout(p, 'gallery night')

def cloth(s):
    with s.page(1440) as p:
        p.get_by_role('radio', name='Lake blue').check(); p.get_by_role('button', name='Change the skirt print').click(); p.get_by_role('button', name='Change the dupatta').click()
        s.ok('lake blue bandhani' in p.locator('.peek-form svg').first.get_attribute('aria-label'), 'cloth changes'); p.locator('#boutique').screenshot(path=SHOTS / 'gallery-boutique.png')

def lift(s):
    with s.page(1440) as p:
        p.locator('.peek-bar button').nth(1).click(); p.locator('.peek-bar button').nth(2).click(); s.ok('140 kg ₹4,000' in p.locator('.peek-bar p').inner_text(), 'bar loads: ' + p.locator('.peek-bar p').inner_text()); p.wait_for_timeout(500); p.locator('#gym').screenshot(path=SHOTS / 'gallery-gym.png')

def states(s):
    with s.page(390, 'missing-404/') as p: s.ok('does not exist' in p.locator('h1').inner_text(), '404 page')
    # a demo's bar links back here
    with s.page(390, 'clinic/') as p:
        p.locator('.demo-bar-home').click(); s.ok(p.url == s.url, 'demo bar returns to gallery')

run('gallery', flows, peeks, cloth, lift, states)
