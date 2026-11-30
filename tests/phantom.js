const fs=require('fs'),{JSDOM}=require('jsdom');
const html=fs.readFileSync('/tmp/test_cloud.html','utf8');
// One club that has finished its book: book_title null, chapters null, pick_id null.
const ROWS=[{id:'c1',name:'Thursday Club',code:'abc123',owner:'u1',pick_id:null,
  book_title:null,book_author:null,pages:null,chapters:null,sched:[],
  club_members:[{user_id:'u1',name:'Joe',ch:0}],club_posts:[],
  club_picks:[{id:'p1',book_title:'Piranesi',book_author:'Susanna Clarke',pages:272,started_at:'2026-11-01',finished_at:'2026-11-28'}],
  club_noms:[]}];
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/',
 beforeParse(w){
  w.matchMedia=q=>({matches:false,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});
  w.requestAnimationFrame=f=>setTimeout(f,0);w.IntersectionObserver=class{observe(){}unobserve(){}disconnect(){}};w.scrollTo=()=>{};
  const sess={user:{id:'u1',email:'joe@x.test',user_metadata:{name:'Joe'}}};
  w.supabase={createClient:()=>({
   auth:{getSession:async()=>({data:{session:sess}}),onAuthStateChange(){},signOut:async()=>({})},
   from:(t)=>{const q={select:()=>q,eq:()=>q,order:async()=>({data:t==='clubs'?ROWS:[],error:null}),
     maybeSingle:async()=>({data:t==='user_data'?{data:{v:1,goal:24,custom:[],dismissed:[],books:[],clubs:[],sort:'recent',profile:{name:'Joe',since:2026,vis:'friends',priv:{},imported:0}}}:null,error:null}),
     upsert:async()=>({error:null}),insert:async()=>({error:null}),delete:()=>q};return q},
   rpc:async(n)=>({data:n==='my_friends'?[]:[],error:null})})};
 }});
(async()=>{
 await new Promise(r=>dom.window.addEventListener('load',r));
 await new Promise(r=>setTimeout(r,500));
 const w=dom.window;
 const books=w.eval('JSON.stringify(S.books.map(b=>({id:b.id,t:b.t,shelf:b.shelf})))');
 console.log('  books on shelf after load:',books);
 console.log('  cloud.err:',JSON.stringify(w.eval('cloud.err')));
 console.log('  clubs loaded:',w.eval('cloud.clubs.length'));
 let shelf='(threw)';
 try{w.eval("go('shelf')");shelf=/My Shelf/.test(w.document.querySelector('main').innerHTML)?'renders':'STALE'}catch(e){shelf='THROW: '+e.message.slice(0,70)}
 console.log('  My Shelf:',shelf);
 const h=w.document.querySelector('main').innerHTML;
 if(shelf!=='renders')console.log('  main still showing:',/Currently reading|landhero|Your reading life|hblk/.test(h)?'HOME':'other');
 dom.window.close();
})();
