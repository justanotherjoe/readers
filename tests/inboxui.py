import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844});pg=await ctx.new_page();errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(800)
        r=lambda m,ok:print(('PASS ' if ok else 'FAIL ')+m)
        await pg.evaluate("go('profile')")
        t=await pg.inner_text('main')
        r('non admin sees no inbox card','Feedback inbox' not in t)
        await pg.evaluate("cloud.on=true;cloud.user={id:'x',email:'t@t.t'};render()");t=await pg.evaluate('document.body.innerHTML');r('feedback box tells testers where it goes','straight to Joe' in t);await pg.evaluate("cloud.user=null;cloud.on=false;render()")
        await pg.evaluate("cloud.admin=true;cloud.inbox=[{id:'a1',text:'The chapter bar is confusing',page:'clubs',created_at:new Date().toISOString(),done:false,name:'DVReads'},{id:'a2',text:'[help no] add-a-friend: no button on my screen',page:'help',created_at:new Date().toISOString(),done:false,name:'JenMeyers'},{id:'a3',text:'old one',page:'home',created_at:new Date().toISOString(),done:true,name:'Westjohn24'}];render()")
        t=await pg.inner_text('main');r('admin sees inbox card with count','Feedback inbox' in t and '2 open' in t)
        await pg.click('[data-act=goinbox]');await pg.wait_for_timeout(300)
        t=await pg.inner_text('main')
        r('shows open messages','chapter bar is confusing' in t and 'Guide did not help' in t)
        r('hides done by default','old one' not in t)
        await pg.click('[data-act=inboxall]');t=await pg.inner_text('main');r('show done reveals','old one' in t)
        await pg.screenshot(path='/tmp/t_inbox_390.png')
        await pg.evaluate("db.inboxDone=async()=>{}");await pg.click('[data-fid=a1]');t=await pg.inner_text('main');r('mark done updates','Reopen' in t)
        sw=await pg.evaluate("document.documentElement.scrollWidth<=innerWidth");r('no sideways scroll',sw)
        r('no page errors',not errs)
        await b.close()
asyncio.run(main())
