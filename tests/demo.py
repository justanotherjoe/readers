from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for w,h,lab in [(390,844,'phone'),(1280,900,'desktop')]:
        pg=b.new_page(viewport={'width':w,'height':h});errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)[:130]))
        pg.goto('file:///tmp/test_demo.html');pg.wait_for_timeout(1500)
        pg.click('[data-act=howto]');pg.wait_for_timeout(600)
        print(f'--- {lab}')
        print('  slides:',pg.locator('.dmslide').count(),' dots:',pg.locator('.dmdots button').count(),
              ' arrows shown:',pg.evaluate("getComputedStyle(document.querySelector('.dmarr')).display"))
        c=pg.evaluate("""(()=>{const d=document.querySelector('dialog[open]'),w=document.querySelector('.demo-w');
          const dr=d.getBoundingClientRect(),wr=w.getBoundingClientRect();
          return {dlgOffL:Math.round(dr.left),dlgOffR:Math.round(innerWidth-dr.right),
                  innL:Math.round(wr.left-dr.left),innR:Math.round(dr.right-wr.right)}})()""")
        print('  dialog gap L/R:',c['dlgOffL'],c['dlgOffR'],' content gap L/R:',c['innL'],c['innR'])
        print('  slide 1 msg:',pg.locator('.dmslide p').first.inner_text()[:46])
        pg.locator('.dmdots button').nth(1).click();pg.wait_for_timeout(900)
        print('  after dot 2, active dot:',pg.evaluate("[...document.querySelectorAll('.dmdots button')].findIndex(b=>b.classList.contains('on'))"))
        pg.wait_for_timeout(1800)
        print('  slide 2 animating:',pg.locator('#dmst1 .dmseg span.on').count()>0)
        pg.locator('.dmdots button').nth(2).click();pg.wait_for_timeout(1600)
        print('  slide 3 dots:',pg.locator('#dmst2 .dmdot').count())
        pg.screenshot(path=f'/tmp/dm_{lab}.png')
        print('  errs',errs)
        pg.close()
    b.close()
