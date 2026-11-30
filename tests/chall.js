const fs=require('fs'),{JSDOM}=require('jsdom');
const html=fs.readFileSync('/tmp/test_local.html','utf8');
const mk=async()=>{const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/',
 beforeParse(w){w.matchMedia=q=>({matches:false,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});
  w.requestAnimationFrame=f=>setTimeout(f,0);w.IntersectionObserver=class{observe(){}unobserve(){}disconnect(){}};w.scrollTo=()=>{};
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
  w.HTMLDialogElement.prototype.close=function(){this.open=false};}});
 await new Promise(r=>dom.window.addEventListener('load',r));await new Promise(r=>setTimeout(r,200));return dom};
(async()=>{
 const dom=await mk();const w=dom.window;const ev=x=>w.eval(x);

 // window maths
 console.log('--- windows ---');
 console.log(ev(`JSON.stringify(chWin('week'))`));
 console.log(ev(`JSON.stringify(chWin('month'))`));
 console.log(ev(`JSON.stringify(chWin('year'))`));
 console.log('  week starts Monday:', ev(`new Date(chWin('week').a+'T12:00:00').getDay()===1`));
 console.log('  week is 7 days:', ev(`(new Date(chWin('week').b)-new Date(chWin('week').a))/864e5===6`));
 console.log('  prev month before this:', ev(`chWin('month',-1).b < chWin('month').a`));
 console.log('  12 distinct month keys:', ev(`new Set([...Array(12)].map((x,i)=>chWin('month',-i).key)).size`));

 // the goal is a challenge, and nothing migrated
 console.log('--- goal absorbed ---');
 console.log('  goal in list:', ev(`chAll()[0].id==='goal'`), '| n from S.goal:', ev(`S.goal`), '=', ev(`chAll()[0].n`));
 ev(`chStep('goal',1)`);
 console.log('  stepping goal writes S.goal:', ev(`S.goal`));
 console.log('  goal cannot be ended:', ev(`chEnd('goal'),chGet('goal')!==undefined`));
 console.log('  home unchanged with no challenges:', ev(`go('home'),!/CHALLENGES/.test(document.querySelector('main').textContent)`));

 // progress math
 console.log('--- progress ---');
 ev(`S.books.forEach(b=>{b.shelf='want'});
   const w=chWin('month');
   const mk=(t,pg,tags,fin,wasWant)=>{const b={id:'x'+t,t:t,a:'A',shelf:'finished',fin:fin,pages:pg,tags:tags,custom:[],notes:[],cats:{},rating:4,pr:100,method:'',started:null,img:null,wasWant:wasWant};S.books.push(b);return b};
   mk('One',300,['fantasy'],w.a,true);
   mk('Two',250,['memoir'],w.b,false);
   mk('Three',100,['fantasy'],chWin('month',-1).a,true);
   save();`);
 console.log('  books this month (2 of 3):', ev(`chHave({kind:'books',win:'month',n:1})`));
 console.log('  pages this month (550):', ev(`chHave({kind:'pages',win:'month',n:1})`));
 console.log('  genres this month (2):', ev(`chHave({kind:'genres',win:'month',n:1})`));
 console.log('  want cleared this month (1):', ev(`chHave({kind:'want',win:'month',n:1})`));
 console.log('  last month books (1):', ev(`chHave({kind:'books',win:'month',n:1},-1)`));

 // add, adjust, meet, end
 console.log('--- lifecycle ---');
 ev(`chMake('books','month')`);
 const id=ev(`S.ch[0].id`);
 console.log('  added, default n:', ev(`S.ch[0].n`), '| on home:', ev(`S.ch[0].home`));
 console.log('  home block appears:', ev(`go('home'),/CHALLENGES/.test(document.querySelector('main').textContent)`));
 ev(`chPut('${id}',c=>{c.n=2})`);
 console.log('  met at n=2:', ev(`chMet(chGet('${id}'))`));
 console.log('  bell item when met:', ev(`S.notif.chall&&notifItems().some(i=>i.t==='chall')`));
 console.log('  bell off when toggled:', ev(`S.notif.chall=false;!notifItems().some(i=>i.t==='chall')`));
 ev(`S.notif.chall=true`);
 console.log('  switching window retargets:', ev(`chPut('${id}',c=>{c.win='week';c.n=CHD['week'][c.kind]});chGet('${id}').n`));
 console.log('  challenges page renders:', ev(`go('chall'),/Challenges/.test(document.querySelector('main').textContent)`));
 console.log('  You page has a way in:', ev(`go('profile'),/Open Challenges/.test(document.querySelector('main').innerHTML)`));
 console.log('  errors: none');
 dom.window.close();
})().catch(e=>{console.log('FAILED: '+e.message)});
