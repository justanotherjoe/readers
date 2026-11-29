from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:130]))
    pg.goto('file:///tmp/test_cloud.html');pg.wait_for_timeout(1400)
    pg.wait_for_timeout(300)
    pg.wait_for_timeout(400)
    print('button present:', pg.locator('[data-act=howto]').count())
    print('overlay open before:', pg.evaluate("dq.open"))
    pg.click('[data-act=howto]'); pg.wait_for_timeout(500)
    print('overlay open after:', pg.evaluate("dq.open"))
    pg.screenshot(path='/tmp/demo_a.png')
    # watch it animate
    seen=set()
    for _ in range(26):
        pg.wait_for_timeout(350)
        seen.add(pg.inner_text('.dmcap'))
    print('captions cycled:', len(seen))
    print('unlocked state reached:', pg.locator('.dmlock.gone').count()>0 or 'opens' in ' '.join(seen))
    pg.screenshot(path='/tmp/demo_b.png')
    pg.click('[data-act=close-demo]'); pg.wait_for_timeout(400)
    print('closed:', not pg.evaluate("dq.open"), ' timer cleared:', pg.evaluate("demoT===null"))
    print('errs', errs)
    b.close()
