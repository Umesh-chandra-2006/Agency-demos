from kit import *

def xy(p, i): b = p.locator('.photo').nth(i).bounding_box(); return b['x'] + b['width'] / 2, b['y'] + b['height'] / 2

@each_width
def throw(s, w):
    with s.page(w) as p:
        s.shot(p, f'home-{w}'); s.layout(p, f'home {w}')
        s.shot(p, f'home-full-{w}', True)
        p.evaluate('scrollTo(0,0)')
        i = 2; x, y = xy(p, i)
        # follows 1:1
        p.mouse.move(x, y); p.mouse.down(); p.mouse.move(x - 10, y); p.mouse.move(x - 60, y + 30, steps=6); p.wait_for_timeout(120)
        x2, y2 = xy(p, i); s.ok(abs(x2 - x + 60) < 14 and abs(y2 - y - 30) < 14, f'{w} follows pointer: {x2-x:.0f},{y2-y:.0f}')
        p.mouse.up(); p.wait_for_timeout(250); s.ok(p.locator('.photo-in[data-back]').count() == 0, f'{w} drag is not a click')
        # throw keeps going
        for k in (-1, 1, -1):  # a busy computer can stretch the flick into a slow drag, which rightly does not fly
            x, y = xy(p, i); p.mouse.move(x, y); p.mouse.down(); p.mouse.move(x + 20 * k, y); p.mouse.move(x + 90 * k, y, steps=4); p.mouse.up()
            a, _ = xy(p, i); p.wait_for_timeout(700); b, _ = xy(p, i)
            if abs(b - a) > 8: break
        s.ok(abs(b - a) > 8, f'{w} carries on after release: {a:.0f} to {b:.0f}')
        # turn over
        f = p.locator('.photo').nth(i).locator('.photo-front'); f.focus(); p.keyboard.press('Enter'); p.wait_for_timeout(500)
        s.ok(p.evaluate("document.activeElement.matches('.photo-back a')"), f'{w} focus goes to the back'); s.shot(p, f'turned-{w}'); s.layout(p, f'turned {w}')
        fit = p.evaluate("[...document.querySelectorAll('.photo-back')].filter(e => e.scrollHeight > e.clientHeight + 1).map(e => e.innerText.slice(0,20))"); s.ok(not fit, f'{w} backs overflow: {fit}')
        p.keyboard.press('Escape'); p.wait_for_timeout(100); s.ok(p.locator('.photo-in[data-back]').count() == 0, f'{w} escape turns back')
        a, _ = xy(p, i); p.keyboard.press('Shift+ArrowRight'); p.wait_for_timeout(700); b, _ = xy(p, i); s.ok(60 < b - a < 110, f'{w} arrow key moves: {b-a:.0f}')
        p.get_by_role('button', name='Tidy up').click(); p.wait_for_timeout(1100); s.shot(p, f'tidy-{w}')
        hit = p.evaluate("""() => { const r=[...document.querySelectorAll('.photo')].map(e=>e.getBoundingClientRect()); let n=0; r.forEach((a,i)=>r.slice(i+1).forEach(b=>{ if (a.left<b.right-2&&b.left<a.right-2&&a.top<b.bottom-2&&b.top<a.bottom-2) n++ })); return n }"""); s.ok(hit == 0, f'{w} tidy overlaps {hit}')
        p.get_by_role('button', name='Mess it up again').click(); p.wait_for_timeout(300); p.get_by_role('button', name='Throw them all').click(); p.wait_for_timeout(2600); s.shot(p, f'thrown-{w}')
        out = p.evaluate("() => { const t=document.querySelector('.look-table').getBoundingClientRect(); return [...document.querySelectorAll('.photo')].filter(e=>{const r=e.getBoundingClientRect(),x=(r.left+r.right)/2,y=(r.top+r.bottom)/2;return x<t.left||x>t.right||y<t.top||y>t.bottom}).length }"); s.ok(out == 0, f'{w} photos off the table: {out}')

def touch(s):
    with s.page(390) as p:
        y0 = p.evaluate('scrollY'); swipe(p, 200, 200, -150); s.ok(p.evaluate('scrollY') > y0, 'page scrolls from the text')
        p.evaluate('scrollTo(0,0)'); p.wait_for_timeout(100); x, y = xy(p, 2); swipe(p, x, y, -60, -40)
        s.ok(p.evaluate('scrollY') == 0, 'dragging a photo does not scroll'); a, b = xy(p, 2); s.ok(b < y - 30, f'finger moves photo {b-y:.0f}')
        p.touchscreen.tap(*xy(p, 9)); p.wait_for_timeout(600); s.ok(p.locator('.photo-in[data-back]').count() == 1, 'tap turns')
        p.locator('.photo-in[data-back] .photo-back a').first.tap()
        p.wait_for_timeout(300); s.ok('/piece/' in p.url, 'link on the back works by touch')

def calm(s):
    with s.page(1440, reduced_motion='reduce') as p:
        x, y = xy(p, 2); p.mouse.move(x, y); p.mouse.down(); p.mouse.move(x - 100, y, steps=4); p.mouse.up(); a = xy(p, 2)[0]; p.wait_for_timeout(500)
        s.ok(abs(xy(p, 2)[0] - a) < 6, 'reduced motion: no fling'); p.get_by_role('button', name='Tidy up').click(); p.wait_for_timeout(80); a = xy(p, 0); p.wait_for_timeout(300); s.ok(a == xy(p, 0), 'reduced motion: tidy is instant')

@each_width
def fabric(s, w):
    with s.page(w) as p:
        p.locator('.cloth').scroll_into_view_if_needed(); s.ok('do not cut' in p.locator('.cloth').inner_text(), 'organza not cut')
        p.locator('.cloth-list label').nth(0).click(); s.ok('₹21,000' in p.locator('.cloth').inner_text(), 'fabric price'); p.locator('.cloth .btn').click(); p.wait_for_timeout(200)
        s.ok('fabric=silk' in p.url and 'Lake blue' in p.locator('.piece-text').inner_text(), 'colour carried: ' + p.url)

@each_width
def shop(s, w):
    with s.page(w, 'shop/') as p:
        s.shot(p, f'shop-{w}', w < 1000); s.layout(p, f'shop {w}')
        if w < 768: p.get_by_role('button', name='Fabric, colour and price').click()
        p.get_by_role('radio', name='Saris').check(); s.ok('3 pieces' in p.locator('main [role=status]').inner_text(), 'saris')
        p.get_by_role('checkbox', name='Organza').check(); s.ok('1 piece' == p.locator('main [role=status]').inner_text(), 'organza sari')
        p.get_by_role('checkbox', name='Indigo').check(); p.get_by_text('Nothing on the rail').wait_for(); s.shot(p, f'none-{w}', True); s.layout(p, f'no results {w}')
        p.get_by_role('button', name='Any colour').click(); s.ok('1 piece' == p.locator('main [role=status]').inner_text(), 'relaxed')
        p.locator('#max').fill('5000'); p.get_by_role('button', name='Clear all filters').click(); s.ok('18' in p.locator('main [role=status]').inner_text(), 'cleared')
        p.locator('.card .wish').first.click(); s.ok(p.locator('.card .wish').first.get_attribute('aria-pressed') == 'true', 'hearted')
        p.goto(s.url + 'wishlist/'); p.wait_for_load_state('networkidle'); s.ok(p.locator('.card').count() == 1, 'on wishlist')

@each_width
def buy(s, w):
    with s.page(w, 'piece/raat/', state='payfail') as p:
        s.shot(p, f'piece-{w}', True); s.layout(p, f'piece {w}')
        p.get_by_role('button', name='Add to bag').click(); s.ok(p.get_by_text('Choose a size first').is_visible(), 'size needed')
        p.get_by_role('radio', name='S, sold out').check(); s.ok(p.get_by_text('S is sold out').is_visible(), 'sold out'); s.shot(p, f'soldout-{w}'); s.layout(p, f'sold out {w}')
        p.get_by_role('button', name='Tell me when S').click(); s.ok(p.get_by_text('Noted on this device').is_visible(), 'noted')
        p.get_by_role('radio', name='L', exact=True).check(); p.get_by_role('radio', name='Georgette').check(); s.ok('₹15,000' in p.locator('.price').inner_text(), 'price ' + p.locator('.price').inner_text())
        p.get_by_role('button', name='Add to bag').click(); p.get_by_role('link', name='Go to bag').click(); p.wait_for_timeout(200)
        s.ok('Indigo, georgette, size L' in p.locator('.lines').inner_text(), 'choices kept: ' + p.locator('.lines').inner_text()); p.get_by_role('button', name='One more').click(); s.ok('₹30,000' in p.locator('.sum').inner_text(), 'total')
        s.shot(p, f'bag-{w}'); s.layout(p, f'bag {w}')
        p.get_by_role('button', name='Check out').click(); p.wait_for_timeout(100); p.get_by_role('button', name='Place demo order').click(); s.ok(p.locator('.checkout .err').count() == 4, 'four errors'); s.shot(p, f'errors-{w}', True); s.layout(p, f'errors {w}')
        for k, v in dict(name='Anu', phone='98765 43210', pin='302001', address='12 Johari Bazaar, Jaipur').items(): p.fill('#' + k, v)
        p.get_by_role('button', name='Place demo order').click(); p.get_by_text('did not go through').wait_for(); s.shot(p, f'payfail-{w}', True); p.get_by_role('button', name='Try again').click()
        p.get_by_text('All yours, in theory').wait_for(); s.ok('₹30,000' in p.locator('main').inner_text(), 'paid total'); s.shot(p, f'done-{w}'); s.layout(p, f'done {w}')
        p.goto(s.url + 'bag/'); p.get_by_text('Your bag is empty').wait_for(); s.shot(p, f'empty-bag-{w}'); s.layout(p, f'empty bag {w}')

@each_width
def outfit(s, w):
    with s.page(w, 'outfit/') as p:
        s.shot(p, f'outfit-{w}', True); s.layout(p, f'outfit {w}')
        p.locator('.picks button').filter(has_text='Sona Buti').click(); p.get_by_role('button', name='Dupatta', exact=True).click(); s.ok(p.get_by_text('brings its own drape').is_visible(), 'sari drape'); s.shot(p, f'outfit-sari-{w}')
        p.get_by_role('button', name='Top', exact=True).click(); p.locator('.picks button').filter(has_text='Mogra').click(); p.fill('#oname', 'Didi ki shaadi'); p.get_by_role('button', name='Save outfit').click(); p.get_by_role('link', name='Open wishlist').click(); p.wait_for_timeout(200)
        s.shot(p, f'wishlist-{w}'); s.layout(p, f'wishlist {w}'); p.locator('.saved a').first.click(); p.get_by_text('is back on the form').wait_for()
        s.ok('Sona Buti in jamun' in p.locator('.outfit-form svg').get_attribute('aria-label'), 'restored'); p.get_by_role('button', name='Put it all in the bag').click(); s.ok('All 3 pieces' in p.locator('.outfit-sum').inner_text(), 'bagged'); s.ok(p.locator('.bag-n').inner_text() == '3', 'bag count')
        for g, n in (('Top', 'Mogra'), ('Skirt, sharara or sari', 'Sona'), ('Jewellery', 'Rani Haar')): p.get_by_role('button', name=g, exact=True).click(); p.locator('.picks button').filter(has_text=n).click()
        p.get_by_role('button', name='Dupatta', exact=True).click(); p.locator('.picks button').filter(has_text='Dhoop').click(); s.ok(p.get_by_text('The dummy is cold').is_visible(), 'empty outfit'); s.layout(p, f'empty outfit {w}')
    with s.page(w, 'wishlist/') as p: p.get_by_text('No crushes yet').wait_for(); s.shot(p, f'empty-wish-{w}'); s.layout(p, f'empty wishlist {w}')

@each_width
def size(s, w):
    with s.page(w, 'size/') as p:
        s.shot(p, f'size-{w}', True); s.layout(p, f'size {w}')
        def fill(b, a, h): p.fill('#bust', b); p.fill('#waist', a); p.fill('#hip', h)
        out = lambda: p.locator('.size-out').inner_text()
        p.fill('#bust', '5'); s.ok(p.get_by_text('We expect 28 to 54 inches').is_visible(), 'range error'); fill('36', '30', '39'); s.ok(out().startswith('M') and 'All three' in out(), 'M'); s.shot(p, f'size-m-{w}')
        p.get_by_role('radio', name='Room to dance').check(); s.ok(out().startswith('L'), 'easy fit'); p.get_by_role('radio', name='Close to me').check()
        fill('34', '32', '41'); s.ok('do not agree' in out() and 'blouses and kurtas in S and skirts in L' in out(), 'mixed: ' + out()); s.shot(p, f'size-mixed-{w}', True); s.layout(p, f'size mixed {w}')
        p.get_by_role('radio', name='Centimetres').check(); s.ok(p.input_value('#bust') == '86.5' and out().startswith('L'), 'cm keeps size: ' + p.input_value('#bust')); p.get_by_role('radio', name='Inches').check()
        fill('48', '40', '50'); s.ok('We would cut this' in out(), 'beyond'); s.shot(p, f'size-past-{w}'); s.layout(p, f'size past {w}')
        fill('34', '32', '41'); p.get_by_role('button', name='Use L').click(); p.goto(s.url + 'piece/gulabi/'); p.wait_for_load_state('networkidle'); s.ok(p.get_by_role('radio', name='L', exact=True).is_checked(), 'size preselected')

def states(s):
    with s.page(390, 'shop/', state='slow') as p: s.ok(p.get_by_text('Bringing the clothes out').is_visible(), 'slow'); s.shot(p, 'slow'); s.layout(p, 'slow'); p.get_by_text('18 pieces').wait_for()
    with s.page(390, 'piece/gulabi/', state='soldout') as p: s.ok(p.locator('.sizes [data-gone]').count() == 5, 'sold out state')
    with s.page(390, '404.html') as p: s.shot(p, '404'); s.layout(p, '404')
    with s.page(390) as p: p.get_by_role('button', name='More', exact=True).click(); s.shot(p, 'menu'); s.layout(p, 'menu'); p.keyboard.press('Escape'); s.ok(not p.locator('#nav').is_visible(), 'menu closes')
    with s.page(1440, java_script_enabled=False) as p: s.ok(p.locator('.photo').count() == 10, 'works without scripts'); s.shot(p, 'nojs')

def pieces(s):
    with s.page(1440, 'shop/') as p:
        for h in p.eval_on_selector_all('.card-link', 'e => e.map(a => a.getAttribute("href"))'):
            p.goto('http://localhost:%d%s' % (PORT, h)); s.ok(p.locator('.stage svg').is_visible(), h); s.layout(p, h)

run('boutique', throw, touch, calm, fabric, shop, buy, outfit, size, states, pieces)
