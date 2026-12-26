from kit import *

@each_width
def flow1(s, w):
    # leaf, customiser, order, copy
    with s.page(w, permissions=['clipboard-read', 'clipboard-write']) as p:
        s.shot(p, f'home-{w}'); s.layout(p, f'home {w}')
        if w == 1440: s.ok(p.locator('.tray').bounding_box()['y'] < 752, 'tray in first screen')
        p.locator('.tray button').nth(6).click()
        s.ok(p.locator('.leaf li').count() == 1, f'{w} tap serves dish')
        p.get_by_role('link', name='Menu').first.is_visible()
        p.locator('.leaf li button').first.click(); p.locator('dialog.custom[open]').wait_for()
        p.get_by_label('Large,').check(); p.locator('#c-heat').fill('4'); p.get_by_label('Drumstick').check()
        p.get_by_role('button', name='One more Sambar').click()
        s.shot(p, f'custom-{w}'); s.layout(p, f'custom {w}')
        s.ok('180' in p.locator('.custom-foot .btn-red').inner_text(), f'{w} live price: ' + p.locator('.custom-foot .btn-red').inner_text())
        p.locator('.custom-foot .btn-red').click()
        p.goto(s.url + 'order/'); p.wait_for_load_state('networkidle')
        s.ok(p.locator('.lines li').count() == 1 and 'Kochi hot, No drumstick' in p.locator('.lines').inner_text(), f'{w} choices kept')
        p.fill('#oname', 'Anu'); p.get_by_role('button', name='Copy message').click()
        got = p.evaluate('navigator.clipboard.readText()')
        s.ok('*DEMO ORDER' in got and '2 x *Sambar*, ₹180' in got and '₹189*' in got and 'Name: Anu' in got, f'{w} message: {got!r}')
        s.shot(p, f'order-{w}', True); s.layout(p, f'order {w}')

@each_width
def flow2(s, w):
    with s.page(w) as p:
        p.get_by_role('button', name='Serve me the usual').click(); p.wait_for_timeout(1300)
        s.ok(p.locator('.leaf li').count() == 9, f'{w} usual'); s.shot(p, f'usual-{w}')

@each_width
def flow3(s, w):
    # menu filters
    with s.page(w, 'menu/') as p:
        s.shot(p, f'menu-{w}', w == 1440); s.layout(p, f'menu {w}')
        p.get_by_role('radio', name='Non-veg').check()
        if w < 1000: p.get_by_role('button', name='Set heat and allergens').click()
        p.locator('#mheat').fill('1')
        s.ok('1 of 27' in p.locator('.board-count').inner_text(), f'{w} filters: ' + p.locator('.board-count').inner_text())
        p.get_by_label('shellfish').check(); p.get_by_text('Nothing on the board fits').wait_for(); s.shot(p, f'nomatch-{w}'); s.layout(p, f'no match {w}')
        p.get_by_role('button', name='Allow any heat').click(); s.ok(p.locator('.rows li').count() == 5, f'{w} relax')
        p.locator('.rows .btn').first.click(); s.ok(p.locator('.go-bar').is_visible(), 'order bar')
        p.locator('.row-name').first.click(); p.locator('dialog.custom[open]').wait_for(); p.go_back(); p.wait_for_timeout(150)
        s.ok(p.locator('dialog.custom[open]').count() == 0, 'back closes customiser')

@each_width
def flow4(s, w):
    # tables
    with s.page(w, 'tables/') as p:
        p.get_by_label('Tomorrow').check(); s.shot(p, f'tables-{w}'); s.layout(p, f'tables {w}')
        p.locator('.table[data-s=free]').first.click()
        p.get_by_role('button', name='Book table').click(); s.ok(p.get_by_text('Enter a name').is_visible(), 'name error')
        s.shot(p, f'table-pick-{w}', True); s.layout(p, f'table chosen {w}')
        p.fill('#tname', 'Anu'); p.get_by_role('button', name='Book table').click()
        p.get_by_text('is yours').wait_for(); s.shot(p, f'table-done-{w}'); s.layout(p, f'table booked {w}')

@each_width
def flow5(s, w):
    with s.page(w, 'about/') as p:
        p.get_by_label('milk').check(); s.shot(p, f'about-{w}', True); s.layout(p, f'about {w}')

@each_width
def flow6(s, w):
    with s.page(w, 'order/') as p: p.get_by_text('Your leaf is empty').wait_for(); s.shot(p, f'empty-{w}'); s.layout(p, f'empty {w}')

def states(s):
    # drag onto the leaf, and drop outside it
    with s.page(1440) as p:
        a = p.locator('.tray button').nth(1).bounding_box(); L = p.locator('.leaf').bounding_box()
        def drag(x, y):
            p.mouse.move(a['x'] + 60, a['y'] + 50); p.mouse.down(); p.mouse.move(x, y, steps=8); p.mouse.up(); p.wait_for_timeout(100)
        drag(20, 120); s.ok(p.locator('.leaf li').count() == 0, 'drop outside does nothing')
        drag(L['x'] + 600, L['y'] + 200); s.ok(p.locator('.leaf li').count() == 1, 'drag serves dish')
    # states
    with s.page(390, 'menu/', state='soldout') as p:
        s.ok(p.get_by_role('button', name='Sold out').count() == 3, 'sold out'); p.goto(s.url + 'menu/?dish=meen'); p.get_by_text('Sold out for today').wait_for(); s.shot(p, 'state-soldout')
    with s.page(390, 'tables/', state='taken') as p:
        p.get_by_label('Tomorrow').check(); p.locator('.table[data-s=free]').first.click(); p.fill('#tname', 'Anu'); p.get_by_role('button', name='Book table').click()
        p.get_by_text('was just taken').wait_for(); s.shot(p, 'state-taken'); s.layout(p, 'taken')

def more(s):
    with s.page(390, state='nocopy') as p:
        p.get_by_role('button', name='Serve me the usual').click(); p.wait_for_timeout(1200); p.goto(s.url + 'order/')
        p.get_by_role('button', name='Copy message').click(); p.get_by_text('did not allow copying').wait_for(); s.shot(p, 'state-nocopy'); s.layout(p, 'copy blocked')
    # keyboard and reduced motion
    with s.page(1440, 'tables/', reduced_motion='reduce') as p:
        p.get_by_label('Tomorrow').check(); p.locator('.table[data-s=free]').first.focus(); p.keyboard.press('Enter'); s.ok(p.locator('.table-book').is_visible(), 'keyboard table')
    with s.page(1440, reduced_motion='reduce') as p:
        p.locator('.tray button').first.focus(); p.keyboard.press('Enter'); s.ok(p.locator('.leaf li').count() == 1, 'keyboard serve')
        p.locator('.leaf li button').focus(); p.keyboard.press('Enter'); p.locator('dialog.custom[open]').wait_for(); p.keyboard.press('Escape'); p.wait_for_timeout(100); s.ok(p.locator('dialog.custom[open]').count() == 0, 'escape closes')
        for h in p.eval_on_selector_all('a[href^="/agency-demos/restaurant"]', 'els => [...new Set(els.map(e => e.href))]'): s.ok(p.request.get(h).status == 200, f'dead link {h}')

run('restaurant', flow1, flow2, flow3, flow4, flow5, flow6, states, more)
