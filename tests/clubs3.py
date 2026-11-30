import asyncio,sys
from playwright.async_api import async_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 390
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome')
  pg=await b.new_page(viewport={'width':W,'height':844})
  errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  await pg.goto('file:///tmp/test_local.html');await pg.wait_for_timeout(700)
  # Put the demo club between books.
  await pg.evaluate("""()=>{const c=S.clubs[0];c.past=[{book_title:'Piranesi',book_author:'Susanna Clarke',finished_at:'2026-11-28T00:00:00Z'}];c.bookId=null;c.bt=null;c.posts=[];c.noms=[];save();go('clubs')}""")
  await pg.wait_for_timeout(500)
  t=await pg.inner_text('main')
  print(f'--- {W}px ---')
  print('  no-book message:', 'no book right now' in t)
  print('  leaked null/undefined:', [x for x in ['null','undefined','NaN'] if x in t] or 'none')
  print('  rename button:', await pg.locator('[data-act="renclub"]').count())
  # Home strip wording
  await pg.evaluate("()=>go('home')");await pg.wait_for_timeout(300)
  ht=await pg.inner_text('main')
  print('  home strip says:', 'No book chosen yet' in ht)
  await pg.evaluate("()=>go('clubs')");await pg.wait_for_timeout(300)
  # Overlay from a Want to Read suggestion
  sug=pg.locator('.sug').first
  print('  suggestions:', await pg.locator('.sug').count())
  await sug.click();await pg.wait_for_timeout(400)
  print('  overlay open:', await pg.locator('dialog[open] .dq').count()>0)
  print('  overlay has desc slot:', await pg.locator('dialog[open] #pvdesc').count()>0)
  print('  overlay cta:', (await pg.locator('dialog[open] [data-act="nomgo"]').inner_text()).strip())
  await pg.locator('dialog[open] [data-act="nomgo"]').click();await pg.wait_for_timeout(500)
  print('  nominated:', await pg.locator('.nomr').count())
  print('  overlay closed:', await pg.locator('dialog[open] .dq').count()==0)
  # Overlay from the nomination row
  await pg.locator('.nomt').first.click();await pg.wait_for_timeout(400)
  print('  nom overlay cta:', await pg.locator('dialog[open] [data-act="startpick"]').count(), 'take-off:', await pg.locator('dialog[open] [data-act="unnom"]').count())
  await pg.locator('dialog[open] [data-act="startpick"]').click();await pg.wait_for_timeout(400)
  # startPick asks for the chapter count in a second form
  print('  chapter form:', await pg.locator('dialog[open] input[name="n"]').count()>0)
  await pg.fill('dialog[open] input[name="n"]','9')
  await pg.locator('dialog[open] button[type="submit"]').click();await pg.wait_for_timeout(700)
  t2=await pg.inner_text('main')
  print('  reading again:', 'Current pick' in t2, '| chapters:', await pg.evaluate("()=>{const c=CLS().find(x=>x.id===cid);const b=bk(c.bookId);return b&&b.chapters?b.chapters.length:0}"))
  # Rename, in the reading view
  await pg.locator('[data-act="renclub"]').first.click();await pg.wait_for_timeout(300)
  await pg.fill('dialog[open] input[name="n"]','Sunday Readers')
  await pg.locator('dialog[open] button[type="submit"]').click();await pg.wait_for_timeout(500)
  t3=await pg.inner_text('main')
  print('  renamed:', 'Sunday Readers' in t3)
  # Past read overlay
  await pg.evaluate("""()=>{const c=S.clubs[0];c.bookId=null;c.bt=null;save();go('clubs')}""");await pg.wait_for_timeout(400)
  await pg.locator('.pastr').first.click();await pg.wait_for_timeout(400)
  print('  past overlay:', await pg.locator('dialog[open] .dq').count()>0, '| no stray actions:', await pg.locator('dialog[open] [data-act="nomgo"]').count()==0)
  print('  errors:', errs)
  await b.close()
asyncio.run(main())
