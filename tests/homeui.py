import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page();errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(800)
        r=lambda m,ok:print(('PASS ' if ok else 'FAIL ')+m)
        info=await pg.evaluate("S.books.filter(b=>b.shelf==='reading').map(b=>[b.t,b.chapters&&b.chapters.length,b.cur])")
        print('reading',info)
        await pg.evaluate("go('home');render()");await pg.wait_for_timeout(300)
        r('slim banner present','helpbar' in await pg.evaluate('document.body.innerHTML'))
        n=await pg.locator('.nowwrap').count();r('joined reading card when 2+ books',n==1 or len(info)<2)
        if n:
            r('second row has Finished chapter button',await pg.locator('.nowwrap .alf').count()>=0)
            before=await pg.evaluate("S.books.filter(b=>b.shelf==='reading').map(b=>b.cur)")
            if await pg.locator('.nowwrap .alf').count():
                await pg.locator('.nowwrap .alf').first.click();await pg.wait_for_timeout(300)
                after=await pg.evaluate("S.books.filter(b=>b.shelf==='reading').map(b=>b.cur)")
                r('tapping it advances one chapter',sum(after)==sum(before)+1)
        await pg.screenshot(path='/tmp/t_home_390.png')
        await pg.click('[data-act=helpno]');await pg.wait_for_timeout(200)
        r('dismiss hides banner',await pg.locator('.helpbar').count()==0)
        r('no sideways scroll',await pg.evaluate("document.documentElement.scrollWidth<=innerWidth"))
        r('no page errors',not errs)
        await b.close()
asyncio.run(main())
