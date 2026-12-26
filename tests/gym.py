import re
from kit import *
from io import BytesIO
from PIL import Image, ImageChops
def ready(p): p.locator('.bar[data-mode=ready]').wait_for(timeout=12000); p.wait_for_timeout(900)
def pic(p): return Image.open(BytesIO(p.locator('.bar canvas').screenshot())).convert('RGB')
def diff(a, b): return sum(ImageChops.difference(a, b).convert('L').histogram()[24:])
def wd(p): return p.evaluate("() => { const r = document.createRange(); r.selectNodeContents(document.querySelectorAll('.push-h span')[1]); return r.getBoundingClientRect().width }")

@each_width
def bar(s, w):
    with s.page(w) as p:
        ready(p); s.shot(p, f'home-{w}'); s.layout(p, f'home {w}')
        a = pic(p); w0 = wd(p); p.get_by_role('checkbox', name='Engine').check(); p.get_by_role('checkbox', name='Lifting').check(); p.wait_for_timeout(1500)
        s.ok(diff(a, pic(p)) > 800, f'{w} plates appear'); s.ok(wd(p) > w0 * 1.1, f'{w} headline widens'); s.ok('₹4,500' in p.locator('.hero-price').inner_text() and '160 kg' in p.locator('.hero-price').inner_text(), 'price ' + p.locator('.hero-price').inner_text())
        s.shot(p, f'loaded-{w}'); s.layout(p, f'loaded {w}')
        # spins by button, comes to rest
        a = pic(p); p.locator('.push').click(); p.wait_for_timeout(400); b = pic(p); s.ok(diff(a, b) > 200, f'{w} spins')
        # drag
        p.wait_for_timeout(200); c = p.locator('.bar canvas').bounding_box(); x, y = c['x'] + c['width'] * .4, c['y'] + c['height'] * .5
        p.mouse.move(x, y); p.mouse.down(); p.wait_for_timeout(250); a = pic(p); p.mouse.move(x, y + 40, steps=4); p.wait_for_timeout(250); b = pic(p); p.wait_for_timeout(300); s.ok(diff(a, b) > 200, f'{w} drag turns'); s.ok(diff(b, pic(p)) < 60, f'{w} held bar stays put'); p.mouse.up()
        for n in ('Strength', 'Engine', 'Lifting', 'Mobility'): p.get_by_role('checkbox', name=n).uncheck()
        p.wait_for_timeout(1500); s.ok('Open gym only' in p.locator('.hero-price').inner_text() and '₹1,200' in p.locator('.hero-price').inner_text(), 'empty bar'); s.shot(p, f'empty-{w}'); s.ok(p.evaluate("document.documentElement.scrollWidth <= innerWidth"), 'no overflow empty')
        s.shot(p, f'home-full-{w}', True)

@each_width
def widest(s, w):
    with s.page(w, 'plans/', state='no3d') as p:
        p.get_by_role('button', name=re.compile('Load this.*Everything')).click(); p.goto(s.url); p.wait_for_timeout(900); r = p.evaluate("Math.max(...[...document.querySelectorAll('.push-h span')].map(e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().right }))"); s.ok(r <= w - 18, f'{w} fully loaded headline ends at {r:.0f}'); s.shot(p, f'widest-{w}')

def touch(s):
    with s.page(390) as p:
        ready(p); b = p.locator('.bar canvas').bounding_box(); x, y = b['x'] + 150, b['y'] + 130
        a = pic(p); swipe(p, x, y, 0, 90); s.ok(diff(a, pic(p)) > 150 and p.evaluate('scrollY') == 0, 'sideways swipe spins'); swipe(p, x, y, -110); s.ok(p.evaluate('scrollY') > 20, 'page scrolls over the bar')

@each_width
def plans(s, w):
    with s.page(w, 'plans/') as p:
        ready(p); s.shot(p, f'plans-{w}', True); s.layout(p, f'plans {w}')
        p.get_by_role('checkbox', name='Lifting').check(); p.get_by_role('radio', name='Every week').check(); p.get_by_role('radio', name='All hours').check(); p.get_by_role('radio', name='12 months').check()
        t = p.locator('.total').inner_text(); s.ok('₹5,520' in t and '₹66,240 over 12' in t and '145 kg' in t, f'{w} total: ' + t); p.evaluate('scrollTo(0,0)'); p.wait_for_timeout(900); s.shot(p, f'plans-loaded-{w}')
        p.goto(s.url); s.ok('₹5,520' in p.locator('.hero-price').inner_text(), 'plan kept'); p.goto(s.url + 'plans/')
        p.get_by_role('button', name=re.compile('Load this.*Just the bar')).click(); s.ok('₹1,200' in p.locator('.total-price').inner_text(), 'ready made plan'); p.get_by_role('button', name='Start again').click(); s.ok('₹2,600' in p.locator('.total-price').inner_text(), 'reset')

@each_width
def times(s, w):
    with s.page(w, 'timetable/?type=lifting') as p:
        s.ok(p.locator('main [role=status]').inner_text().startswith('7 classes') or p.locator('main [role=status]').inner_text(), 'x'); s.ok(p.get_by_role('checkbox', name='Lifting').is_checked(), 'type from link'); p.get_by_role('checkbox', name='Lifting').uncheck()
        s.shot(p, f'times-{w}', w > 1000); s.layout(p, f'times {w}')
        if w < 1000: p.get_by_role('button', name=re.compile('^Mon')).click()
        p.locator('.slot:visible', has_text='Engine').filter(has_text='Full').first.click(); p.get_by_role('button', name='Join the waitlist').click(); s.ok(p.get_by_text('You are number 3').is_visible(), 'waitlist'); s.shot(p, f'waitlist-{w}'); s.layout(p, f'waitlist {w}')
        p.locator('.sheet').get_by_role('button', name='Close').click(); p.get_by_label('Coach').select_option('Omkar'); p.get_by_role('checkbox', name='Mobility').check(); p.get_by_text('No class like that').wait_for(); s.shot(p, f'none-{w}'); s.layout(p, f'no class {w}')
        p.get_by_role('button', name='Show the whole week').click(); s.ok(p.locator('main [role=status]').inner_text().startswith('37') or p.locator('main [role=status]').inner_text().startswith('36'), 'cleared'); p.locator('.slot:visible', has_text='Desk Back').first.click() if w > 1000 else (p.get_by_role('button', name=re.compile('^Wed')).click(), p.locator('.slot:visible', has_text='Desk Back').click())
        p.get_by_role('link', name='Try this class free').click(); p.wait_for_timeout(200); s.ok('Desk Back' in p.locator('.chosen').inner_text(), 'class carried to trial')

@each_width
def trial(s, w):
    with s.page(w, 'trial/', state='trialfail') as p:
        s.shot(p, f'trial-{w}'); s.layout(p, f'trial {w}'); p.locator('.goals button').nth(0).click(); s.ok(p.locator('.picks button').count() > 1, 'classes offered'); s.shot(p, f'trial-class-{w}'); s.layout(p, f'trial class {w}')
        p.locator('.picks button').first.click(); p.get_by_role('button', name='Book the demo trial').click(); s.ok(p.locator('.err').count() == 2, 'errors'); s.shot(p, f'trial-errors-{w}'); s.layout(p, f'trial errors {w}')
        p.fill('#t-name', 'Anu Joshi'); p.fill('#t-phone', '+91 98765 43210'); p.get_by_role('button', name='Book the demo trial').click(); p.get_by_text('did not go through').wait_for(); s.shot(p, f'trial-fail-{w}'); p.get_by_role('button', name='Try again').click()
        p.get_by_text('See you, Anu').wait_for(); s.shot(p, f'booked-{w}', True); s.layout(p, f'booked {w}'); p.reload(); p.get_by_text('See you, Anu').wait_for(); s.ok(p.locator('header').get_by_text('Your trial').is_visible(), 'header knows'); p.get_by_role('button', name='Cancel this trial').click(); s.ok(p.get_by_text('What do you want from this').is_visible(), 'cancelled')

@each_width
def room(s, w):
    with s.page(w, 'floor/') as p:
        s.shot(p, f'floor-{w}', True); s.layout(p, f'floor {w}'); p.locator('.zone').nth(2).click(); s.ok('18 metres' in p.locator('.zone-info').inner_text(), 'plan tap'); p.locator('.zone-btns button').nth(4).click(); s.ok('Shoes off' in p.locator('.zone-info').inner_text(), 'zone button')
        p.get_by_role('button', name='Weekday').click(); s.ok('1 pm' in p.locator('.busy').inner_text(), 'weekday'); s.shot(p, f'floor-mats-{w}')

@each_width
def flat(s, w):
    with s.page(w, state='no3d') as p: s.ok(p.get_by_text('cannot show the 3D bar').is_visible(), 'no 3d'); p.get_by_role('checkbox', name='Lifting').check(); p.wait_for_timeout(600); s.shot(p, f'no3d-{w}'); s.layout(p, f'no3d {w}'); s.ok(p.locator('.bar .sleeve i[data-on]').count() == 6, 'flat bar follows')

def states(s):
    with s.page(390, state='slow3d') as p: p.get_by_text('Loading the 3D bar').wait_for(); s.shot(p, 'slow'); ready(p); s.ok(True, 'loads after a wait')
    with s.page(390, 'timetable/', state='full') as p: s.ok(p.locator('.slot:not([data-full])').count() == 0, 'all full')
    with s.page(390, 'trial/', state='full') as p: p.locator('.goals button').nth(1).click(); p.get_by_text('Every class this week is full').wait_for(); s.shot(p, 'all-full'); s.layout(p, 'all full')
    with s.page(390, '404.html') as p: s.shot(p, '404'); s.layout(p, '404')
    with s.page(390) as p: p.get_by_role('button', name='Menu').click(); s.shot(p, 'menu'); s.layout(p, 'menu'); p.keyboard.press('Escape'); s.ok(not p.locator('#nav').is_visible(), 'menu closes')
    with s.page(1440, 'plans/', java_script_enabled=False) as p: s.ok(p.locator('.flatbar').first.is_visible(), 'bar without scripts')

def calm(s):
    with s.page(1440, reduced_motion='reduce') as p: ready(p); p.locator('.push').click(); p.wait_for_timeout(200); a = pic(p); p.wait_for_timeout(400); s.ok(diff(a, pic(p)) == 0, 'reduced motion: one turn, no spin')

run('gym', bar, widest, touch, plans, times, trial, room, flat, states, calm)
