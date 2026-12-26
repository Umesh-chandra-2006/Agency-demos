from kit import *
READY = ".view[data-mode=ready]"

def pixels(p):
    """True when the canvas really shows a building: many different colours in a screenshot of it."""
    from PIL import Image; import io
    im = Image.open(io.BytesIO(p.locator('.view').screenshot())).convert('RGB').resize((60, 40))
    return len({(r // 24, g // 24, b // 24) for r, g, b in im.get_flattened_data()}) > 12 if hasattr(im, 'get_flattened_data') else len(set(im.getdata())) > 60

@each_width
def building(s, w):
    with s.page(w) as p:
        s.ok('Pull out a floor' in p.locator('h1').inner_text().replace('\xa0', ' '), 'headline')
        p.locator(READY).wait_for(timeout=20000); p.wait_for_timeout(2500)
        s.ok(pixels(p), f'{w} 3D is drawn'); s.shot(p, f'home-{w}'); s.layout(p, f'home {w}')
        # pull floor 7 with the pointer
        v = p.locator('.view').bounding_box(); x, y = v['x'] + v['width'] * .5, v['y'] + v['height'] * .4
        if w > 1000:
            p.mouse.move(x, y); p.mouse.down(); p.mouse.move(x, y + 40, steps=4); p.mouse.move(x, y + 170, steps=8); p.mouse.up()
        else:
            swipe(p, x, y, 176)
        p.locator('.side h1', has_text='Floor').wait_for()
        s.ok('floor=' in p.url, f'{w} dragging down opens a floor'); s.ok(p.evaluate('scrollY') == 0, f'{w} page did not scroll while pulling')
        p.locator('.on-flat[data-show]').first.wait_for(timeout=12000); p.wait_for_timeout(1500); s.shot(p, f'floor-{w}'); s.layout(p, f'floor {w}')
        p.locator('.on-flat[data-letter=D]').click(); p.locator('.side h1', has_text='Flat').wait_for(); p.wait_for_timeout(300)
        s.shot(p, f'flat-panel-{w}'); s.layout(p, f'flat panel {w}')
        p.get_by_role('switch', name='Night').click(); p.wait_for_timeout(1500)
        p.locator('.side .text-btn', has_text='Back to floor').click(); p.get_by_role('button', name='Push it back').click(); p.wait_for_timeout(2500)
        s.shot(p, f'night-{w}'); s.layout(p, f'night {w}')

@each_width
def lists(s, w):
    with s.page(w, 'flats/') as p:
        s.ok(p.locator('.list tbody tr').count() == 15, 'free flats'); s.shot(p, f'flats-{w}', True); s.layout(p, f'flats {w}')
        p.get_by_role('button', name='Total price').click(); s.ok(p.locator('.list tbody a').first.inner_text() == '9A', 'sorted down')
        p.get_by_role('radio', name='3 BHK').check(force=True); p.locator('#max').fill('125'); p.get_by_text('No flat fits').wait_for(); s.shot(p, f'nomatch-{w}'); s.layout(p, f'no match {w}')
        p.get_by_role('button', name='Any number of bedrooms').click(); s.ok(p.locator('.list tbody tr').count() > 0, 'relax')
        p.get_by_role('button', name='Clear').count(); p.locator('#max').fill('175')
        for i in range(3): p.locator('.c-cmp button').nth(i).click()
        p.locator('.c-cmp button').nth(3).click(); p.get_by_text('Three is the most').wait_for(); s.shot(p, f'tray-{w}'); s.layout(p, f'tray {w}')
        p.get_by_role('link', name='Compare 3 flats').click(); s.ok(p.locator('.cmp thead th').count() == 4, 'three compared'); s.shot(p, f'compare-{w}', True); s.layout(p, f'compare {w}')
        p.get_by_role('button', name='Clear all').click(); p.get_by_text('Nothing to compare yet').wait_for(); s.shot(p, f'compare-empty-{w}'); s.layout(p, f'compare empty {w}')

@each_width
def flat(s, w):
    for path, n in (('flat/6d/', 'flat'), ('flat/6b/', 'flat-held'), ('flat/5c/', 'flat-sold')):
        with s.page(w, path) as p:
            if n == 'flat':
                p.locator('.sunplan .range').fill('7.5'); s.ok('living' in p.locator('.sun-words').inner_text(), 'morning sun from the east balcony')
                p.locator('.sunplan .range').fill('16'); s.ok('living' not in p.locator('.sun-words').inner_text(), 'no afternoon sun there')
                p.locator('.rooms button').nth(3).click(); s.ok(p.locator('.pl-room[data-mark]').count() == 1, 'room marked')
            s.shot(p, f'{n}-{w}', True); s.layout(p, f'{n} {w}')

@each_width
def money(s, w):
    with s.page(w, 'emi/?flat=4a') as p:
        s.ok(p.locator('#flat').input_value() == '4A', 'flat carried over')
        p.fill('#cost', '10000000'); p.fill('#down', '20'); p.fill('#rate', '8.5'); p.fill('#years', '20')
        s.ok('69,426' in p.locator('.emi-big').inner_text(), 'EMI maths: ' + p.locator('.emi-big').inner_text())
        p.get_by_role('button', name='Show all 20 years').click(); s.ok(p.locator('.years tbody tr').last.locator('td').last.inner_text() == '₹0', 'loan ends at zero')
        s.shot(p, f'emi-{w}', True); s.layout(p, f'emi {w}')
        p.fill('#rate', '45'); s.ok(p.locator('#rate-e').is_visible(), 'rate error'); s.shot(p, f'emi-error-{w}'); s.layout(p, f'emi error {w}')
    with s.page(w, 'around/') as p:
        p.locator('.pin', has_text='Lake').click(); s.ok('12 min on foot' in p.locator('.place').inner_text(), 'place'); s.shot(p, f'around-{w}', True); s.layout(p, f'around {w}')
        p.get_by_label('Only places I can walk to').check(); s.ok(p.locator('.placelist li').count() == 4, 'walk filter')

@each_width
def visit(s, w):
    with s.page(w, 'visit/?flat=6d') as p:
        s.ok(p.locator('.chips button').count() == 1, 'flat carried over'); p.get_by_role('button', name='Book the visit').click(); s.ok(p.locator('.err').count() == 3, 'three errors')
        s.shot(p, f'visit-errors-{w}', True); s.layout(p, f'visit errors {w}')
        p.locator('#times input:not(:disabled)').first.check(force=True); p.fill('#name', 'Farah'); p.fill('#phone', '98480 12345'); p.get_by_role('button', name='Book the visit').click()
        p.get_by_text('See you on').wait_for(); s.shot(p, f'visit-done-{w}'); s.layout(p, f'visit done {w}')

def states(s):
    with s.page(390, '?floor=5', state='no3d') as p:
        p.get_by_text('cannot show the 3D view').wait_for(); s.ok(p.get_by_text('This floor is sold out').is_visible(), 'sold out floor'); s.shot(p, 'state-no3d-floor'); s.layout(p, 'no3d')
        p.locator('.on-flat[data-letter=B]').click(); s.ok('Flat 5B' in p.locator('.side h1').inner_text(), 'drawing picks a flat')
    with s.page(1440, state='no3d') as p: s.ok(p.locator('.elev').is_visible(), 'elevation'); s.shot(p, 'state-no3d'); s.layout(p, 'no3d wide')
    with s.page(1440, state='slow3d') as p: p.get_by_text('Loading the 3D building').wait_for(); s.shot(p, 'state-loading'); s.layout(p, 'loading 3D')
    with s.page(390, 'visit/', state='visitfail') as p:
        p.locator('#times input:not(:disabled)').first.check(force=True); p.fill('#name', 'Farah'); p.fill('#phone', '9848012345'); p.get_by_role('button', name='Book the visit').click()
        p.get_by_text('did not go through').wait_for(); s.shot(p, 'state-visitfail'); s.layout(p, 'visit failed'); p.get_by_role('button', name='Try again').click(); p.get_by_text('See you on').wait_for(); s.ok(True, 'retry')

def keys(s):
    with s.page(1440, reduced_motion='reduce') as p:
        p.locator(READY).wait_for(timeout=20000)
        p.get_by_role('button', name='Floor 4').focus(); p.keyboard.press('Enter'); p.locator('.side h1', has_text='Floor 4').wait_for(); p.locator('.on-flat[data-show]').nth(3).wait_for()
        s.ok(p.locator('.on-flat[data-show]').count() == 4, 'reduced motion opens at once')
        p.locator('.side-flat').first.focus(); p.keyboard.press('Enter'); s.ok('Flat 4A' in p.locator('.side h1').inner_text(), 'keyboard flat')
        p.keyboard.press('Escape')
        for h in p.eval_on_selector_all('a[href^="/agency-demos/realestate"]', 'els => [...new Set(els.map(e => e.href))]'): s.ok(p.request.get(h).status == 200, f'dead link {h}')
    # the page can still be scrolled by swiping up on the building
    with s.page(390) as p:
        p.locator(READY).wait_for(timeout=20000); swipe(p, 160, 350, -260)
        s.ok(p.evaluate('scrollY') > 150, 'swipe up on the building scrolls the page')

run('realestate', building, lists, flat, money, visit, states, keys)
