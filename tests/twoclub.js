const fs=require('fs'),{JSDOM}=require('jsdom');
const html=fs.readFileSync('/tmp/test_local.html','utf8');
// Joe's shape: two clubs, one reading, one between books. Run it with and
// without the phantom book that the old build left on the shelf.
const run=async(withPhantom)=>{
 const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/',
  beforeParse(w){w.matchMedia=q=>({matches:false,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});
   w.requestAnimationFrame=f=>setTimeout(f,0);w.IntersectionObserver=class{observe(){}unobserve(){}disconnect(){}};w.scrollTo=()=>{}}});
 await new Promise(r=>dom.window.addEventListener('load',r));
 await new Promise(r=>setTimeout(r,200));
 const w=dom.window;
 w.eval(`
  const a=S.clubs[0];
  const b2=JSON.parse(JSON.stringify(a));
  b2.id='club2';b2.name='Make American Barack Again';b2.code='bbbbbb';
  b2.past=[{book_title:'Piranesi',book_author:'Susanna Clarke',finished_at:'2026-11-28T00:00:00Z'}];
  b2.bookId=null;b2.bt=null;b2.posts=[];b2.noms=[];
  S.clubs=[a,b2];
  ${withPhantom?"S.books.unshift({id:'null|null',t:null,a:null,shelf:'reading',tags:[],custom:[],notes:[],cats:{},pages:null,rating:null,pr:0,fin:null,method:'',started:null,img:null,chapters:null,cur:0});":""}
  cid='club2';save();
 `);
 try{w.eval("go('clubs')")}catch(e){console.log('  THROW: '+e.message);return}
 const txt=w.document.querySelector('main').textContent.replace(/\s+/g,' ').trim();
 console.log('\n=== two clubs, phantom book on shelf: '+withPhantom+' ===');
 console.log(txt.slice(0,620));
 const hits=[...txt.matchAll(/.{26}(null|undefined|NaN).{26}/g)].map(m=>'…'+m[0]+'…');
 console.log(hits.length?'  >>> LITERAL LEAK:\n   '+hits.join('\n   '):'  >>> clean');
 dom.window.close();
};
(async()=>{await run(false);await run(true)})();
