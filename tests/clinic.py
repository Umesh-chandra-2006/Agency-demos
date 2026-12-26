from kit import *

def tap(p, area):
    b = p.locator(f'[data-area={area}] .part-shape').first
    b.scroll_into_view_if_needed(); b = b.bounding_box()
    p.mouse.click(b['x'] + b['width'] * .12, b['y'] + b['height'] * .5)

def book(p, name='Kavitha', age='34', phone='98400 12345'):
    p.fill('#name', name); p.fill('#age', age); p.fill('#phone', phone)
    p.get_by_role('button', name='Check my booking').click()

with site('clinic') as s:
    for w in SIZES:
        # body map to confirmed booking
        with s.page(w) as p:
            s.shot(p, f'home-{w}')
            p.locator('[data-area=chest]').first.click()
            s.ok(p.locator('.answer [data-urgent]').is_visible(), f'{w} chest shows 112 notice')
            s.ok(p.evaluate("document.querySelector('[data-urgent]').compareDocumentPosition(document.querySelector('.answer .room')) & 4"), 'notice comes before doctor')
            s.shot(p, f'chest-{w}')
            if w < 900: p.get_by_role('button', name='Clear choice').click()
            tap(p, 'knee')
            s.ok(p.locator('.answer h2').inner_text() == 'Knee' and not p.locator('[data-urgent]').count(), f'{w} knee has no notice')
            s.shot(p, f'knee-{w}'); s.layout(p, f'home {w}')
            p.locator('.answer .slot').first.click()
            p.get_by_role('button', name='Check my booking').click()
            s.ok(p.locator('.field-err').count() == 3 and p.evaluate("document.activeElement.id") == 'name', f'{w} errors shown, first focused')
            s.shot(p, f'errors-{w}'); s.layout(p, f'details {w}')
            book(p); s.shot(p, f'review-{w}'); s.layout(p, f'review {w}')
            p.get_by_role('button', name='Book this visit').click()
            p.locator('.ticket').wait_for(); s.shot(p, f'done-{w}'); s.layout(p, f'done {w}')
            with p.expect_download() as d: p.get_by_role('button', name='Add to calendar').click()
            s.ok('BEGIN:VEVENT' in Path(d.value.path()).read_text(), 'calendar file')
        # list version, back view
        with s.page(w) as p:
            p.get_by_role('button', name='Use a list').click()
            for a in ('Head', 'Chest', 'Abdomen', 'Lower abdomen'):
                p.locator('.area-list').get_by_role('button', name=a, exact=True).click()
                s.ok(p.locator('.answer [data-urgent]').is_visible(), f'{w} list {a} notice')
            s.shot(p, f'list-{w}'); s.layout(p, f'list {w}')
            p.get_by_role('button', name='Use the body map').click(); p.get_by_role('button', name='See the back').click()
            p.wait_for_timeout(500); p.locator('[data-area=lowerback]').click(); s.shot(p, f'back-{w}')
        # every other page
        for path in ('doctors/', 'doctors/meera/', 'treatments/?open=physio-knee', 'visit/', 'book/', 'book/?step=time&doctor=arun'):
            with s.page(w, path) as p:
                p.wait_for_timeout(600)
                n = path.split('?')[0].strip('/').replace('/', '-') + ('-time' if 'time' in path else '')
                s.shot(p, f'{n}-{w}', full=True); s.layout(p, f'{path} {w}')
    # states
    with s.page(390, 'book/?step=time&doctor=meera', state='full') as p:
        p.get_by_text('This day is fully booked').wait_for(); s.shot(p, 'state-full'); s.layout(p, 'full')
    with s.page(1440, 'book/?step=time&doctor=meera', state='slow') as p:
        s.ok(p.locator('.slot-wait').count() > 0, 'loading skeleton')
    for state, text in (('lost', 'was just taken by someone else'), ('fail', 'did not go through')):
        with s.page(390, 'doctors/arun/', state=state) as p:
            p.locator('.week .slot').first.click(); book(p)
            p.get_by_role('button', name='Book this visit').click()
            p.get_by_text(text).wait_for(); s.shot(p, f'state-{state}'); s.layout(p, state)
            if state == 'fail':
                p.get_by_role('button', name='Try again').click(); p.locator('.ticket').wait_for(); s.ok(True, 'retry')
            else:
                p.locator('.slot-grid .slot:not(:disabled)').first.click(); p.get_by_role('button', name='Continue with').click()
                s.ok(p.locator('#name').input_value() == 'Kavitha', 'details kept after losing a slot')
    with s.page(1440, 'doctors/') as p:
        p.select_option('#area', 'chest'); p.get_by_label('Kannada').check(force=True)
        p.get_by_text('No doctor matches').wait_for(); s.shot(p, 'state-nomatch'); s.layout(p, 'no match')
        p.get_by_role('button', name='Any language').click(); s.ok(p.locator('.doc-row').count() == 2, 'relax filter')
    # keyboard only, with reduced motion
    with s.page(1440, reduced_motion='reduce') as p:
        p.locator('[data-area=knee]').focus(); p.keyboard.press('Enter')
        s.ok(p.locator('.answer h2').inner_text() == 'Knee', 'keyboard picks area')
        p.get_by_role('button', name='Demo states').focus(); p.keyboard.press('Enter'); s.shot(p, 'demo-menu'); s.layout(p, 'demo menu')
        p.keyboard.press('Escape'); s.ok(p.locator('.demo-bar fieldset').is_hidden(), 'escape closes demo menu')
    # links, back button, 404
    with s.page(390, 'nothing-404/') as p: pass
    with s.page(1440) as p:
        for h in p.eval_on_selector_all('a[href^="/agency-demos/clinic"]', 'els => [...new Set(els.map(e => e.href))]'):
            s.ok(p.request.get(h).status == 200, f'dead link {h}')
        p.get_by_role('link', name='Treatments', exact=True).first.click(); p.go_back()
        s.ok(p.locator('#ask').is_visible(), 'back button')
    s.report()
