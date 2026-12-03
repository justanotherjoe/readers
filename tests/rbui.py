import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page();errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(800)
        r=lambda m,ok:print(('PASS ' if ok else 'FAIL ')+m)
        await pg.evaluate("""cloud.on=true;cloud.ready=true;cloud.synced=true;cloud.user={id:"me",email:"t@t.t"};cloud.blocks=[];
          cloud.clubs=[{id:'c1',name:'Club',code:'abc',owner:'me',pickId:null,past:[],noms:[],bookId:'the book|a',bt:'The Book',ba:'A',pages:100,chapters:['One','Two','Three'],sched:[],myCh:3,myName:'Me',members:[],
           posts:[{id:'p1',ch:1,who:'Rude Rob',uid:'rob',text:'hello there',ts:new Date().toISOString()},{id:'p2',ch:1,who:'Me',uid:'me',text:'mine',ts:new Date().toISOString()}]}];
          {const bb=addBook({t:'The Book',a:'A',pages:100},'reading');bb.chapters=['One','Two','Three'];bb.cur=3};cid='c1';cch=1;go('clubs');render()""")
        await pg.wait_for_timeout(400)
        n=await pg.locator('[data-act=rpost]').count();bn=await pg.locator('[data-act=bpost]').count()
        r('report and block only on others posts',n==1 and bn==1)
        calls=[]
        await pg.evaluate("window.__c=[];db.report=async(...a)=>{__c.push(['report',...a])};db.block=async(...a)=>{__c.push(['block',...a])};db.blocks=async()=>[{blocked:'rob',name:'Rude Rob'}];db.unblock=async(...a)=>{__c.push(['unblock',...a])};loadClubs=async()=>{}")
        await pg.click('[data-act=rpost]');await pg.wait_for_timeout(200)
        await pg.select_option('#fm select[name=r]','Spam');await pg.click('#fm button[type=submit]');await pg.wait_for_timeout(200)
        r('report sent with reason',(await pg.evaluate("__c[0]"))[:3]==['report','p1','Spam'])
        await pg.click('[data-act=bpost]');await pg.wait_for_timeout(200)
        t=await pg.inner_text('#fm');r('block confirm names reader','Rude Rob' in t)
        await pg.click('#fm button[type=submit]');await pg.wait_for_timeout(300)
        r('block sent',(await pg.evaluate("__c[1]"))[:3]==['block','rob','Rude Rob'])
        await pg.evaluate("go('profile')");t=await pg.inner_text('main')
        r('profile lists blocked reader','Blocked readers' in t and 'Rude Rob' in t)
        await pg.click('[data-act=unblock]');await pg.wait_for_timeout(300)
        r('unblock sent',(await pg.evaluate("__c[2]"))[:2]==['unblock','rob'])
        await pg.evaluate("cloud.admin=true;cloud.inbox=[{id:'r1',text:'[report] Spam | by Rob: \"hi\"',page:'report:p1',created_at:new Date().toISOString(),done:false,name:'Sam'}];go('inbox')")
        t=await pg.inner_text('main');r('inbox shows report with remove button','Report' in t and await pg.locator('[data-act=inboxrm]').count()==1)
        r('no page errors',not errs);print(errs)
        await b.close()
asyncio.run(main())
