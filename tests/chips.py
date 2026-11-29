from playwright.sync_api import sync_playwright
SEED = """
const names=['Thursday Night Readers','Ishiguro Readalong','Coffee & Chapters','Dad & me','Sunday Page Turners','The Night Shift'];
const base=S.clubs[0];
S.clubs=names.map((n,i)=>Object.assign({},base,{id:'c'+i,name:n}));
save();go('clubs')
"""
ROWS = "(()=>{const t=new Set([...document.querySelectorAll('.chips .chip')].map(e=>Math.round(e.getBoundingClientRect().top)));return t.size})()"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':390,'height':844})
    pg.goto('file:///tmp/test_local.html');pg.wait_for_timeout(1300)
    pg.evaluate(SEED);pg.wait_for_timeout(700)
    print('clubs:', pg.evaluate("S.clubs.length"))
    print('chip rows:', pg.evaluate(ROWS))
    print('chips height:', pg.evaluate("Math.round(document.querySelector('.chips').getBoundingClientRect().height)"))
    print('px used before club content starts:', pg.evaluate("Math.round(document.querySelector('.chips').getBoundingClientRect().bottom)"))
    pg.screenshot(path='/tmp/chips6.png')
    b.close()
