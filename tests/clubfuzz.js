const fs=require('fs'),{JSDOM}=require('jsdom');
const html=fs.readFileSync('/tmp/test_local.html','utf8');
const M=[
 ['no book, chapters null',     c=>{c.bookId=null;c.bt=null;c.chapters=null}],
 ['no book, chapters undefined',c=>{c.bookId=null;c.bt=null;delete c.chapters}],
 ['no book, members have no ch',c=>{c.bookId=null;c.bt=null;c.members=[{n:'DV'},{n:'BCG'}]}],
 ['no book, members ch null',   c=>{c.bookId=null;c.bt=null;c.members=[{n:'DV',ch:null}]}],
 ['no book, sched left over',   c=>{c.bookId=null;c.bt=null;c.sched=[{upto:5,due:'2026-12-01'}]}],
 ['no book, myCh left over',    c=>{c.bookId=null;c.bt=null;c.myCh=7}],
 ['no book, past missing title',c=>{c.bookId=null;c.bt=null;c.past=[{book_title:null,book_author:null}]}],
 ['no book, nom missing pages', c=>{c.bookId=null;c.bt=null;c.noms=[{id:'n1',title:'X',author:'Y',pages:null,name:'DV'}]}],
 ['book but chapters []',       c=>{c.chapters=[]}],
 ['book but cur null',          c=>{const b=null;c.myCh=null}],
 ['members ch undefined w/book',c=>{c.members=[{n:'DV'}]}],
 ['club book has chapters []',  c=>{const b=S.books.find(x=>x.id===c.bookId);if(b)b.chapters=[]}],
 ['club book chapters [] cur 3',c=>{const b=S.books.find(x=>x.id===c.bookId);if(b){b.chapters=[];b.cur=3}}],
];
(async()=>{
 for(const [label,mut] of M){
  const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/',
   beforeParse(w){w.matchMedia=q=>({matches:false,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});
    w.requestAnimationFrame=f=>setTimeout(f,0);w.IntersectionObserver=class{observe(){}unobserve(){}disconnect(){}};w.scrollTo=()=>{};
    w.console.error=()=>{}}});
  await new Promise(r=>dom.window.addEventListener('load',r));
  await new Promise(r=>setTimeout(r,120));
  const w=dom.window;
  // two clubs so the switcher renders, then mutate the second
  w.eval(`const a=S.clubs[0];const b2=JSON.parse(JSON.stringify(a));b2.id='club2';b2.name='Second Club';b2.past=[];b2.noms=[];b2.posts=[];S.clubs=[a,b2];cid='club2';normalize();`);
  w.eval('(function(){const c=S.clubs[1];('+mut.toString()+')(c)})()');
  let txt='',raw='',err='';
  try{w.eval("go('clubs')");txt=w.document.querySelector('main').textContent.replace(/\s+/g,' ');raw=w.document.querySelector('main').innerHTML}catch(e){err=e.message}
  const nan=[...txt.matchAll(/.{0,26}(NaN|\bnull\b|undefined).{0,26}/g)].map(m=>m[0].trim());
  const rawnan=[...raw.matchAll(/.{0,22}NaN.{0,14}/g)].map(m=>m[0].trim());
  if(rawnan.length&&!nan.length)nan.push('[in markup] '+[...new Set(rawnan)].slice(0,2).join(' | '));
  const card=/could not|went wrong opening/i.test(txt);
  console.log((nan.length||err||card?'  BAD  ':'  ok   ')+label+
   (err?'   THREW: '+err:'')+(card?'   [error card]':'')+
   (nan.length?'\n         '+[...new Set(nan)].slice(0,3).join('\n         '):''));
  dom.window.close();
 }
})();
