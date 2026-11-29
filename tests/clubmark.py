from playwright.sync_api import sync_playwright
SEED = """
const rd=S.books.filter(b=>b.shelf==='reading');
if(rd.length<3){S.books.filter(b=>b.shelf==='want').slice(0,3-rd.length).forEach(b=>b.shelf='reading')}
const all=S.books.filter(b=>b.shelf==='reading');
S.clubs=[{id:'k1',name:'Coffee & Chapters',bookId:all[0].id,members:[{n:'Dana',ch:4}],posts:[],sched:[]}];
if(all[1])S.clubs.push({id:'k2',name:'Dad & me',bookId:all[1].id,members:[{n:'Ray',ch:2}],posts:[],sched:[]});
save();go('home')
"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':900});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:120]))
    pg.goto('file:///tmp/test_local.html');pg.wait_for_timeout(1400)
    pg.evaluate(SEED);pg.wait_for_timeout(600)
    for d in ['compact','roomy','lines']:
        pg.evaluate(f"S.home.d='{d}';save();render()");pg.wait_for_timeout(450)
        chip=pg.locator('.now .cchip')
        vis = chip.count()>0 and pg.evaluate("(()=>{const e=document.querySelector('.now .cchip');return e?getComputedStyle(e).display!=='none':false})()")
        print(f"{d:8} hero chip in dom={chip.count()} visible={vis} text={chip.first.inner_text() if chip.count() else '-'}")
        pg.screenshot(path=f'/tmp/cm_{d}.png')
    pg.evaluate("S.home.d='compact';save();render()");pg.wait_for_timeout(400)
    print('group labels:', [pg.locator('.alsor .grp').nth(i).inner_text() for i in range(pg.locator('.alsor .grp').count())])
    print('also rows:', pg.locator('.alsor .alr').count())
    # with no clubs at all
    pg.evaluate("S.clubs=[];save();render()");pg.wait_for_timeout(400)
    print('no clubs -> chips:', pg.locator('.cchip').count(), ' group labels:', pg.locator('.alsor .grp').count())
    print('errs',errs)
    b.close()
