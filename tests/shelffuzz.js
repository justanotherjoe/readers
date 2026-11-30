const fs=require('fs'),{JSDOM}=require('jsdom');
const html=fs.readFileSync('/tmp/test_local.html','utf8');
// Shapes a real user could plausibly be carrying: data written by an older
// build, half-migrated records, stale ordering, values no longer in range.
const cases={
 'book from a build before custom shelves':b=>{delete b.custom},
 'book from a build before tags':b=>{delete b.tags},
 'book from a build before cats':b=>{delete b.cats},
 'finished book with a numeric fin':b=>{b.shelf='finished';b.fin=20260101},
 'finished book with fin null':b=>{b.shelf='finished';b.fin=null},
 'book with chapters as a number':b=>{b.chapters=12},
 'book with chapters []':b=>{b.chapters=[]},
 'book with no title':b=>{delete b.t},
 'book with notes as a string':b=>{b.notes='old note'},
 'book with rating as a string':b=>{b.rating='4'},
 'book with custom as a string':b=>{b.custom='did-not-finish'},
 'book with pages null + pg set':b=>{b.pages=null;b.pg=120},
};
const extra={
 'stale S.order naming a gone shelf':S=>{S.order=['Ghost shelf','Top ranked']},
 'S.sort set to something retired':S=>{S.sort='pagecount'},
 'custom shelf name with quotes':S=>{S.custom=['Joe\'s "best" <picks>'];S.books[0].custom=['Joe\'s "best" <picks>']},
 'custom shelf no book carries':S=>{S.custom=['Empty shelf']},
 'S.custom containing a number':S=>{S.custom=[7]},
};
(async()=>{
 const run=async(label,mut)=>{
  const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/',
   beforeParse(w){w.matchMedia=q=>({matches:false,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});
    w.requestAnimationFrame=f=>setTimeout(f,0);w.IntersectionObserver=class{observe(){}unobserve(){}disconnect(){}};
    w.scrollTo=()=>{};}});
  await new Promise(r=>dom.window.addEventListener('load',r));
  await new Promise(r=>setTimeout(r,120));
  const w=dom.window;
  try{
   const S=w.eval('S');mut(S);w.eval('normalize()');
   w.eval("go('shelf')");
   const h=w.document.querySelector('main').innerHTML;
   const onShelf=/My Shelf|Something went wrong opening/.test(h);
   console.log((onShelf?'  ok   ':'  STALE')+'  '+label+(onShelf?'':'   <- main still shows: '+(/Currently reading|landhero|Your reading life/.test(h)?'HOME':'other')));
  }catch(e){console.log('  THROW '+label+'   '+String(e.message).slice(0,90))}
  dom.window.close();
 };
 for(const[k,v]of Object.entries(cases))await run(k,S=>v(S.books[0]));
 for(const[k,v]of Object.entries(extra))await run(k,v);
})();
