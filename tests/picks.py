from playwright.sync_api import sync_playwright
SEED = """
const b=S.books.find(x=>x.chapters)||S.books[0];
b.chapters=['a','b','c'];b.cur=3;
S.clubs=[{id:'p1',name:'Coffee & Chapters',bookId:b.id,bt:b.t,ba:b.a,members:[{n:'Dana',ch:3}],posts:[],sched:[],noms:[],past:[]}];
S.books.filter(x=>x.shelf!=='want').slice(0,3).forEach(x=>x.shelf='want');
save();go('clubs')
"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for w,h,lab in [(390,844,'mobile'),(1280,900,'web')]:
        pg=b.new_page(viewport={'width':w,'height':h});errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)[:130]))
        pg.goto('file:///tmp/test_local.html');pg.wait_for_timeout(1400)
        pg.evaluate(SEED);pg.wait_for_timeout(600)
        print(f'--- {lab} {w}px')
        print('  close button:', pg.locator('[data-act=finishpick]').count())
        pg.click('[data-act=finishpick]');pg.wait_for_timeout(300)
        pg.click('#fm button.pri');pg.wait_for_timeout(600)
        print('  between books:', 'Choosing what to read next' in pg.inner_text('main'))
        print('  shelf suggestions:', pg.locator('.sug').count())
        print('  past list:', pg.locator('.pastr').count())
        if lab=='mobile': pg.screenshot(path='/tmp/pick_between.png', full_page=True)
        # nominate from shelf
        # A suggestion now opens the info overlay first, so the book can be
        # read about before it goes on the table.
        pg.locator('.sug').first.click();pg.wait_for_timeout(400)
        print('  overlay before nominating:', pg.locator('dialog[open] #pvdesc').count()>0)
        pg.locator('dialog[open] [data-act=nomgo]').click();pg.wait_for_timeout(500)
        print('  nominations after tap:', pg.locator('.nomr').count())
        # start it
        pg.locator('[data-act=startpick]').first.click();pg.wait_for_timeout(300)
        pg.fill('#fm [name=n]','6');pg.click('#fm button.pri');pg.wait_for_timeout(700)
        print('  reading again:', pg.evaluate("!!CLS()[0].bookId"), ' chapters:', pg.evaluate("(bk(CLS()[0].bookId)||{}).chapters?.length"))
        print('  member ch reset:', pg.evaluate("CLS()[0].members.every(m=>m.ch===0)"))
        print('  noms cleared:', pg.evaluate("(CLS()[0].noms||[]).length"))
        print('  errs', errs)
        if lab=='web': pg.screenshot(path='/tmp/pick_web.png')
        pg.close()
    b.close()
