import json, re
from kit import *

DATES = """() => { // a run of nights that is free for Burans, and one that is not, read from the calendar itself
  const all = [...document.querySelectorAll('.cal button:not(:disabled)')], free = all.map(b => !b.dataset.gone), day = all.map(b => new Date(b.dataset.day + 'T00:00').getDay())
  let ok = -1, bad = -1
  for (let i = 0; i + 3 < all.length; i++) { if (ok < 0 && free[i] && free[i+1] && free[i+2]) ok = i; if (bad < 0 && free[i] && !free[i+1]) bad = i }
  return { ok: [all[ok].dataset.day, all[ok+3].dataset.day], bad: [all[bad].dataset.day, all[bad+2].dataset.day] } }"""
def book(p, s, a, b): p.locator(f'[data-day="{a}"]').click(); p.locator(f'[data-day="{b}"]').click()
def stay(p, s, frm, to, plan=None):
    p.evaluate("([f,t,pl]) => { localStorage.setItem('hotel:stay', JSON.stringify({room:'burans',opts:{bed:'double',view:'valley',heat:'oil',corner:'chair',meals:'breakfast'},from:f,to:t,guests:2})); localStorage.setItem('hotel:plan', JSON.stringify(pl||{})) }", [frm, to, plan])

@each_width
def walk(s, w):
    with s.page(w) as p:
        p.locator('.walk[data-on]').wait_for(); p.wait_for_timeout(400); s.shot(p, f'walk0-{w}'); s.layout(p, f'gate {w}'); y0 = p.locator('.dog').bounding_box()
        for i, n in enumerate(['Orchard', 'Kitchen', 'Rooms', 'Ridge'], 1):
            p.locator('.map button', has_text=n).click(); p.wait_for_timeout(1900); s.ok(p.locator('.map [aria-current]').inner_text() == n, f'{w} arrives at {n}')
            t = p.locator('.stop').nth(i).locator('.stop-text').bounding_box(); s.ok(t['x'] >= 0 and t['x'] + t['width'] <= w and t['y'] > 0 and t['y'] + t['height'] < SIZES[w], f'{w} {n} text on screen {t}')
            m = p.locator('.map').bounding_box(); s.ok(t['y'] + t['height'] < m['y'] or t['x'] + t['width'] < m['x'] or t['x'] > m['x'] + m['width'], f'{w} {n} text clear of map')
            d = p.locator('.dog-art').bounding_box(); s.ok(0 < d['x'] < w and 0 < d['y'] < m['y'] + (0 if w < 768 else 999), f'{w} dog in view at {n} {d}'); s.shot(p, f'walk{i}-{w}')
        s.ok(p.locator('.map b').inner_text() == '9:00 pm', 'night at the top'); s.layout(p, f'ridge {w}')
        p.evaluate('scrollTo(0, document.body.scrollHeight)'); p.wait_for_timeout(500); s.shot(p, f'walk-foot-{w}')
        p.locator('.map button', has_text='Gate').click(); p.wait_for_timeout(1900); s.ok(p.evaluate('scrollY') < 5, 'back to the gate')
        p.locator('#kitchen a').focus(); p.wait_for_timeout(2200); s.ok(p.locator('.map [aria-current]').inner_text() == 'Kitchen', f'{w} tabbing walks there'); s.ok(p.evaluate("document.querySelector('.walk-view').scrollTop") == 0, 'view not displaced')

@each_width
def rooms(s, w):
    with s.page(w, 'rooms/') as p:
        s.shot(p, f'rooms-{w}', True); s.layout(p, f'rooms {w}'); p.get_by_role('button', name='Set up Himal').click(); p.wait_for_timeout(300)
        s.ok('Himal' in p.locator('h1').inner_text() and '₹11,500' in p.locator('.config-price').inner_text(), 'himal: ' + p.locator('.config-price').inner_text())
        for n in ('Two single beds', 'Bukhari', 'Desk', 'All meals'): p.get_by_role('radio', name=re.compile('^' + n)).check()
        t = p.locator('.config-art svg').first.get_attribute('aria-label'); s.ok('two single beds' in t and 'bukhari' in t and 'desk' in t and 'all meals' in t, t); s.ok('₹12,000' in p.locator('.config-price').inner_text(), 'stove price'); s.shot(p, f'room-{w}', w > 1000); s.layout(p, f'room {w}')
        p.get_by_role('radio', name=re.compile('^Deodar')).check(); s.ok('two single beds' in p.locator('.config-art svg').first.get_attribute('aria-label') and 'valley' in p.locator('.config-art svg').first.get_attribute('aria-label') or 'forest' in p.locator('.config-art svg').first.get_attribute('aria-label'), 'view falls back'); s.shot(p, f'room-deodar-{w}')

@each_width
def dates(s, w):
    with s.page(w, 'dates/') as p:
        s.shot(p, f'dates-{w}', True); s.layout(p, f'dates {w}'); d = p.evaluate(DATES)
        book(p, s, *d['bad']); p.get_by_text(re.compile('is taken on')).wait_for(); s.shot(p, f'dates-taken-{w}', True); s.layout(p, f'taken {w}')
        if p.get_by_role('button', name='Take those').count(): p.get_by_role('button', name='Take those').click(); s.ok(p.locator('.lines-total').count() == 1, 'offered dates work')
        p.get_by_role('button', name='Clear dates').click(); book(p, s, *d['ok']); s.ok(p.locator('.lines-total').inner_text().startswith('3 nights'), 'three nights'); s.shot(p, f'dates-ok-{w}', True); s.layout(p, f'priced {w}')
        a = p.locator('.lines-total dd').inner_text(); p.goto(s.url + 'stay/'); p.wait_for_load_state('networkidle'); s.ok(a in p.locator('.lines-total').inner_text(), 'same total on the stay page')
        # keyboard
        p.goto(s.url + 'dates/'); p.wait_for_load_state('networkidle'); p.get_by_role('button', name='Clear dates').click(); f = p.locator(f'[data-day="{d["ok"][0]}"]'); f.focus(); p.keyboard.press('Enter')
        for _ in range(3): p.keyboard.press('ArrowRight'); p.wait_for_timeout(80)
        p.keyboard.press('Enter'); s.ok(p.locator('.lines-total').inner_text().startswith('3 nights'), f'{w} keyboard picks the same nights')

@each_width
def minimum(s, w):
    with s.page(w, 'dates/') as p:
        # one night over New Year is never enough
        seen = p.evaluate("() => { const y = new Date().getFullYear(), m = new Date().getMonth(); return (11 - m) }")
        for _ in range(min(seen, 8)): p.get_by_role('button', name='Later').click()
        k = p.evaluate("() => { const f = [...document.querySelectorAll('.cal button:not(:disabled):not([data-gone])')].filter(b => /-12-(2[0-9]|30)|-01-0[1-4]/.test(b.dataset.day)); return f.length && f[0].dataset.day }")
        if k:
            n = p.evaluate("k => { const [y,m,d] = k.split('-').map(Number), x = new Date(y, m-1, d+1); return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}` }", k)
            book(p, s, k, n); s.ok(p.get_by_text('needs at least 3 nights').first.is_visible(), 'minimum stay'); s.shot(p, f'min-{w}')
        else: s.ok(True, 'new year out of range')

@each_width
def days(s, w):
    with s.page(w, 'days/') as p:
        p.get_by_text('We need your dates first').wait_for(); s.shot(p, f'days-empty-{w}'); s.layout(p, f'days empty {w}')
        y = p.evaluate('new Date().getFullYear() + 1'); a = [f'{y}-02-{n:02d}' for n in range(9, 13)]
        stay(p, s, a[0], a[3]); p.reload(); p.wait_for_load_state('networkidle'); s.shot(p, f'days-{w}', True); s.layout(p, f'days {w}')
        th = lambda n: p.locator('.tray button', has_text=n); sl = lambda d, k: p.locator(f'[data-slot="{d}|{k}"]'); msg = lambda: p.locator('.plan-msg').inner_text()
        # drag
        def drag(e, to):
            e.scroll_into_view_if_needed(); b = e.bounding_box(); t = to.bounding_box(); p.mouse.move(b['x'] + 40, b['y'] + 20); p.mouse.down(); p.mouse.move(b['x'] + 40, b['y'] + 34, steps=2); p.mouse.move(t['x'] + 40, min(t['y'] + 25, SIZES[w] - 150), steps=6)
            if to.bounding_box()['y'] > SIZES[w] - 150 or abs(to.bounding_box()['y'] - t['y']) > 2: t = to.bounding_box(); p.mouse.move(t['x'] + 40, t['y'] + 25, steps=2)
        if w > 1000:
            drag(th('Cook with Hema'), sl(a[1], 'am')); s.shot(p, 'days-drag'); s.ok(p.locator('.ghost .thing').is_visible(), 'follows the pointer'); p.mouse.up(); s.ok('Cook with Hema' in sl(a[1], 'am').inner_text(), 'dropped'); s.ok('₹1,400' in msg(), 'cost for two: ' + msg())
            drag(sl(a[1], 'am').locator('.slot-has'), sl(a[1], 'pm')); p.mouse.up(); s.ok('Cook' in sl(a[1], 'pm').inner_text() and 'Cook' not in sl(a[1], 'am').inner_text(), 'moved to the afternoon')
        else: th('Cook with Hema').click(); s.shot(p, f'days-held-{w}'); s.layout(p, f'days holding {w}'); sl(a[1], 'pm').locator('button').click(); s.ok('Cook' in sl(a[1], 'pm').inner_text(), 'tapped in')
        # refusals
        th('Ridge walk').click(); sl(a[1], 'am').locator('button').click(); s.ok('needs the whole day' in msg(), 'clash: ' + msg()); b = p.locator('.plan-msg').bounding_box(); s.ok(b['y'] > 0 and b['y'] + b['height'] < SIZES[w], f'{w} reason in view'); s.shot(p, f'days-clash-{w}'); s.layout(p, f'days clash {w}'); sl(a[2], 'am').locator('button').click(); s.ok('Ridge walk' in sl(a[2], 'pm').inner_text(), 'fills two slots')
        th('Pick apples').click(); s.ok('out of season' in msg(), 'season: ' + msg()); p.keyboard.press('Escape')
        th('Stars by the fire').click(); sl(a[1], 'am').locator('button').click(); s.ok('only runs in the evening' in msg(), 'evening only'); sl(a[1], 'eve').locator('button').click()
        s.shot(p, f'days-full-{w}', True); p.get_by_role('button', name='Remove Ridge walk').click(); s.ok('Free' in sl(a[2], 'pm').inner_text(), 'removed from both')
        p.goto(s.url + 'stay/'); p.wait_for_load_state('networkidle'); s.ok('stars by the fire' in p.locator('.sum-days').inner_text() and '₹2,200' in p.locator('.lines').inner_text(), 'plan on the stay page: ' + p.locator('.lines').inner_text())

@each_width
def ask(s, w):
    with s.page(w, 'stay/', state='sendfail') as p:
        p.get_by_text('No stay yet').wait_for(); s.shot(p, f'stay-empty-{w}'); s.layout(p, f'stay empty {w}'); p.goto(s.url + 'dates/'); p.wait_for_load_state('networkidle'); d = p.evaluate(DATES); stay(p, s, *d['ok']); p.goto(s.url + 'stay/'); p.wait_for_load_state('networkidle')
        s.shot(p, f'stay-{w}', True); s.layout(p, f'stay {w}'); p.get_by_role('button', name='Send demo request').click(); s.ok(p.locator('.err').count() == 2, 'errors'); s.shot(p, f'stay-errors-{w}'); s.layout(p, f'stay errors {w}')
        p.fill('#s-name', 'Anu Joshi'); p.fill('#s-phone', '9876543210'); p.get_by_role('button', name='Send demo request').click(); p.get_by_text('did not go through').wait_for(); s.shot(p, f'stay-fail-{w}'); p.get_by_role('button', name='Try again').click()
        p.get_by_text('Saved, Anu').wait_for(); s.shot(p, f'stay-saved-{w}', True); s.layout(p, f'stay saved {w}'); p.reload(); p.get_by_text('Saved, Anu').wait_for(); s.ok(True, 'kept after reload'); p.get_by_role('button', name='Cancel and start again').click(); p.get_by_text('No stay yet').wait_for()

@each_width
def here(s, w):
    with s.page(w, 'here/') as p:
        s.shot(p, f'here-{w}', True); s.layout(p, f'here {w}'); p.get_by_role('button', name='By road').click(); s.ok('Bhowali' in p.locator('.legs').inner_text(), 'road'); p.locator('.months button').nth(6).click(); s.ok('Jul' in p.locator('.month-info').inner_text() and '21 days' in p.locator('.month-info').inner_text(), 'july')

def touch(s):
    with s.page(390, 'days/') as p:
        y = p.evaluate('new Date().getFullYear() + 1'); stay(p, s, f'{y}-02-09', f'{y}-02-12'); p.reload(); p.wait_for_load_state('networkidle'); p.evaluate("scrollTo(0, document.querySelector('.plan').offsetTop - 260)"); p.wait_for_timeout(300); b = p.locator('.tray button').nth(1).bounding_box(); t = p.locator('.slot[data-slot]').nth(0).bounding_box()
        swipe(p, b['x'] + 30, b['y'] + 30, t['y'] - b['y']); s.ok(p.locator('.slot-has').count() == 1, f'dragged in by finger {b} {t}'); s.shot(p, 'days-touch')
        swipe(p, 200, 600, -200); s.ok(p.evaluate('scrollY') > 50, 'page scrolls')
    with s.page(390) as p: p.locator('.walk[data-on]').wait_for(); swipe(p, 200, 600, -400); s.ok(p.evaluate('scrollY') > 200, 'finger climbs')

def states(s):
    with s.page(1440, state='still') as p: s.ok(p.locator('.walk[data-on]').count() == 0, 'still'); s.shot(p, 'still', True); s.layout(p, 'still')
    with s.page(390, state='still') as p: s.shot(p, 'still-390', True); s.layout(p, 'still 390')
    with s.page(390, '404.html') as p: s.shot(p, '404'); s.layout(p, '404')
    with s.page(390) as p: p.get_by_role('button', name='Menu').click(); s.shot(p, 'menu'); s.layout(p, 'menu'); p.keyboard.press('Escape'); s.ok(not p.locator('#nav').is_visible(), 'menu closes')

def calm(s):
    with s.page(1440, reduced_motion='reduce') as p: p.wait_for_timeout(900); s.ok(p.locator('.walk[data-on]').count() == 0, 'reduced motion keeps still pictures'); s.ok(not p.evaluate("performance.getEntriesByType('resource').some(r => /ScrollTrigger/.test(r.name))"), 'and never loads GSAP')

run('hotel', walk, rooms, dates, minimum, days, ask, here, touch, states, calm)
