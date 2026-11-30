import sys
from playwright.sync_api import sync_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 390
U='http://localhost:8765/index.html'
ok=lambda c,m:print(('  ok   ' if c else '  FAIL ')+m)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome')
    pg=b.new_page(viewport={'width':W,'height':844})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(U);pg.wait_for_timeout(800)
    print(f'--- {W}px ---')
    def menu_theme(k=None,act=None):
        if not pg.locator('#acctmenu').count(): pg.locator('#acct').click();pg.wait_for_timeout(200)
        if not pg.locator('#acctmenu .am-th[aria-expanded=true]').count(): pg.locator('[data-act="themeopen"]').click();pg.wait_for_timeout(150)
        pg.locator(f'[data-act="{act}"]' if act else f'[data-act="theme"][data-k="{k}"]').click();pg.wait_for_timeout(350)
    def open_theme():
        if not pg.locator('#acctmenu').count(): pg.locator('#acct').click();pg.wait_for_timeout(200)
        if not pg.locator('#acctmenu .am-th[aria-expanded=true]').count(): pg.locator('[data-act="themeopen"]').click();pg.wait_for_timeout(150)
    menu_theme('cotton')
    ok(pg.evaluate('document.body.dataset.skin')=='cotton','cotton applied')
    ok(pg.evaluate("getComputedStyle(document.body).backgroundImage").startswith('url("data:image/svg'),'grain present')
    ok(pg.evaluate("getComputedStyle(document.body).backgroundColor")=='rgb(245, 239, 225)','cream page color')
    pg.screenshot(path=f'/tmp/t_cotton_{W}.png')
    # picker
    menu_theme(act='themecustom')
    ok(pg.locator('dialog[open] .tpb').count()==1,'picker opens')
    pg.locator('dialog[open] [data-act="tpbg"][data-c="#000000"]').click()
    pg.locator('dialog[open] [data-act="tpacc"][data-c="#111111"]').click();pg.wait_for_timeout(150)
    t=pg.inner_text('dialog[open] #tpc')
    ok('Fixed for you' in t and 'too close' in t,'black on black is fixed and explained')
    pg.screenshot(path=f'/tmp/t_picker_{W}.png')
    pg.locator('dialog[open] [data-act="tpsave"]').click();pg.wait_for_timeout(500)
    ok(pg.evaluate('document.body.dataset.tk')=='custom','custom applied')
    chk=pg.evaluate("""()=>{const g=n=>getComputedStyle(document.body).getPropertyValue(n).trim();
      const bg=g('--page-bg'),acc=g('--page-green'),surf=g('--surf'),text=g('--page-text'),sub=g('--page-sub'),lab=g('--on-acc');
      return {bg,acc,surf,text,sub,lab,t:cCr(text,bg),s:cCr(sub,bg),a:cCr(acc,bg),as:cCr(acc,surf),l:cCr(lab,acc)}}""")
    print('   ',chk)
    ok(chk['t']>=7 and chk['s']>=4.5 and chk['a']>=4.5 and chk['as']>=4.5 and chk['l']>=4.5,'all contrast checks hold on the live page')
    ok(chk['bg'].lower()=='#000000' and chk['acc'].lower()!='#111111','background kept black, accent lifted off black')
    pg.screenshot(path=f'/tmp/t_blackhome_{W}.png')
    # walk pages for errors
    for p in ['shelf','clubs','discover','stats','profile','help','chall']:
        pg.evaluate(f"go('{p}')");pg.wait_for_timeout(250)
    pg.screenshot(path=f'/tmp/t_blackprofile_{W}.png')
    # persists
    pg.reload();pg.wait_for_timeout(800)
    ok(pg.evaluate('document.body.dataset.tk')=='custom' and pg.evaluate("S.themeCustom.bg")=='#000000','survives reload')
    # menu row wording and switching
    open_theme()
    ok('Your theme' in pg.inner_text('#acctmenu') and 'Tap to change' in pg.inner_text('#acctmenu'),'menu shows Your theme')
    pg.locator('[data-act="theme"][data-k="light"]').click();pg.wait_for_timeout(300)
    ok(pg.evaluate("document.body.style.getPropertyValue('--page-bg')")=='' and pg.evaluate("getComputedStyle(document.body).backgroundColor")!='rgb(0, 0, 0)','custom colors cleared on Light')
    open_theme()
    ok('Your saved colors' in pg.inner_text('#acctmenu'),'saved colors offered')
    pg.locator('[data-act="themecustom"]').click();pg.wait_for_timeout(300)
    ok(pg.evaluate('document.body.dataset.tk')=='custom' and pg.locator('dialog[open]').count()==0,'one tap switches back to saved theme')
    # mid grey background gets fixed, and any-color input works
    menu_theme(act='themecustom')
    pg.evaluate("""()=>{const i=document.querySelector('dialog[open] [data-tp=bg]');i.value='#808080';i.dispatchEvent(new Event('input',{bubbles:true}))}""");pg.wait_for_timeout(150)
    ok('background color a little' in pg.inner_text('dialog[open] #tpc'),'mid grey background is fixed and explained')
    pg.evaluate("""()=>{const i=document.querySelector('dialog[open] [data-tp=acc]');i.value='#ffe98a';i.dispatchEvent(new Event('input',{bubbles:true}))}""")
    pg.locator('dialog[open] [data-act="tpbg"][data-c="#FFF8B8"]').click();pg.wait_for_timeout(150)
    pg.screenshot(path=f'/tmp/t_picker2_{W}.png')
    pg.locator('dialog[open] [data-act="close-dlg"]').click();pg.wait_for_timeout(300)
    ok(pg.evaluate("S.themeCustom.bg")=='#000000','Cancel changes nothing')
    ok(pg.evaluate('document.body.scrollWidth')<=W+1,'no sideways scroll')
    print('  errors:',errs or 'none')
    b.close()
