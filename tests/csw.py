from playwright.sync_api import sync_playwright
SEED = """
const names=['Thursday Night Readers','Ishiguro Readalong','Coffee & Chapters','Dad & me','Sunday Page Turners','The Night Shift'];
const base=S.clubs[0];
S.clubs=names.map((n,i)=>Object.assign({},base,{id:'c'+i,name:n}));
save();go('clubs')
"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for w,h,lab in [(390,844,'phone'),(1280,900,'desktop')]:
        pg=b.new_page(viewport={'width':w,'height':h});errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)[:110]))
        pg.goto('file:///tmp/test_local.html');pg.wait_for_timeout(1300)
        pg.evaluate(SEED);pg.wait_for_timeout(700)
        sw=pg.locator('.cswitch')
        print(f"--- {lab} {w}px")
        print("  switcher height:", pg.evaluate("Math.round(document.querySelector('.cswitch').getBoundingClientRect().height)"))
        print("  content starts at:", pg.evaluate("Math.round(document.querySelector('.grid.club').getBoundingClientRect().top)"))
        print("  cards:", pg.locator('.cs-c').count(), " dots:", pg.locator('.cs-d button').count(),
              " arrows visible:", pg.evaluate("getComputedStyle(document.querySelector('.cs-a')).display"))
        print("  active:", pg.evaluate("document.querySelector('.cs-c.on .cs-t b').textContent"))
        # switch via dot 3
        pg.locator('.cs-d button').nth(3).click(); pg.wait_for_timeout(500)
        print("  after dot 3:", pg.evaluate("document.querySelector('.cs-c.on .cs-t b').textContent"))
        print("  centered scrollLeft:", pg.evaluate("Math.round(document.querySelector('#csr').scrollLeft)"))
        if lab=='desktop':
            pg.locator('.cs-a').last.click(); pg.wait_for_timeout(500)
            print("  after next arrow:", pg.evaluate("document.querySelector('.cs-c.on .cs-t b').textContent"))
        pg.screenshot(path=f'/tmp/csw_{lab}.png')
        print("  errs:",errs)
        pg.close()
    b.close()
