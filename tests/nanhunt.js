const fs=require('fs'),{JSDOM}=require('jsdom');
const html=fs.readFileSync('/tmp/test_local.html','utf8');
// Inject the phantom AFTER normalize so it survives, reproducing what a tester
// carried on the pre-fix build, and look for NaN on every page.
(async()=>{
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
  b2.past=[];b2.posts=[];b2.noms=[];
  // the pre-fix shape: club points at a phantom book id, book has null everything
  b2.bookId='null|null';b2.bt=null;b2.ba=null;b2.pages=null;b2.chapters=null;
  b2.members=[{n:'DVReads',ch:0}];
  S.clubs=[a,b2];
  S.books.unshift({id:'null|null',t:null,a:null,shelf:'reading',tags:[],custom:[],notes:[],cats:{},pages:null,rating:null,pr:0,fin:null,method:'',started:null,img:null,chapters:null,cur:null});
  cid='club2';
 `);
 for(const pg of ['clubs','home','shelf']){
  let txt='';
  try{w.eval("go('"+pg+"')");txt=w.document.querySelector('main').textContent.replace(/\s+/g,' ')}
  catch(e){console.log(pg+': THROW '+e.message);continue}
  const hits=[...txt.matchAll(/.{0,30}(NaN|null|undefined).{0,30}/g)].map(m=>m[0].trim());
  console.log('\n--- '+pg+' ---');
  console.log(hits.length?'  LEAK:\n   '+[...new Set(hits)].join('\n   '):'  clean');
 }
 dom.window.close();
})();
