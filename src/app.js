const WEBURL=(location.hostname==='localhost'&&location.protocol==='https:')||location.protocol==='capacitor:'?'https://www.readersbook.club/':location.origin+location.pathname;

const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const YEAR=new Date().getFullYear(),TODAY=iso(new Date());
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key=(t,a)=>(t+'|'+a).toLowerCase().replace(/\s+/g,' ').trim();
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
/* ---------- cloud (Supabase). Leave both blank to run in local demo mode ---------- */
const SB_URL='https://mltikckphcxkbtgmgjvw.supabase.co',SB_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1sdGlrY2twaGN4a2J0Z21nanZ3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU2NTY1NzEsImV4cCI6MjExMTIzMjU3MX0.8nwf4Bf881Wv-JTX2--PTR1iqJdt2C7NQEKhdCBNp1M';
const cloud={on:!!(SB_URL&&SB_KEY&&window.supabase),sb:null,user:null,clubs:[],friends:[],recs:[],invs:[],fcode:'',synced:false,ready:false,err:'',admin:false,inbox:[]};
if(cloud.on)cloud.sb=window.supabase.createClient(SB_URL,SB_KEY);
let pushT;
const blank=()=>({v:1,goal:24,custom:[],dismissed:[],books:[],clubs:[],sort:'recent',profile:{name:'Reader',since:new Date().getFullYear(),vis:'friends',priv:{},imported:0}});
const DEMO_POSTS=[['DM','#0F6E56','The statues are doing something and I refuse to be normal about it.'],['MC','#8C4A3B','Called it in chapter 2. Receipts are in that thread.'],['PR','#5B645F','Reading this one slowly on purpose.']];
const dmTicks=(n,done,cur)=>`<div class="dmticks">${Array.from({length:n},(_,i)=>`<span class="${i<done?'done':i===cur?'cur':''}"></span>`).join('')}</div>`;
function dmLock(s){const done=s>=3?6:5;
 return `<div class="dmhd"><span>COFFEE &amp; CHAPTERS</span><span>Chapter ${Math.min(done+1,8)} of 8</span></div>
 ${dmTicks(8,done,done)}
 <div class="dmpane${s>=4?' op':''}"><p class="dmch">CHAPTER 6</p>
  <div class="dmlock${s>=3?' gone':''}"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><b>This chapter is shut</b><small>Three people have talked in here</small></div>
  <div class="dmposts">${DEMO_POSTS.map(([ini,c,t],i)=>`<div class="dmp${s>=4+i?' in':''}"><span class="dmav" style="background:${c}">${ini}</span><p>${esc(t)}</p></div>`).join('')}</div></div>
 <div class="dmbtnw"><div class="dmbtn${s>=3?' done':''}${s===2?' press':''}">${s>=3?'Chapter 6 unlocked':'Finished chapter 5'}</div><span class="dmtap${s===1?' show':''}${s===2?' show hit':''}" aria-hidden="true"></span></div>`}
function dmPace(s){const done=Math.min(s,4)+2,pages=[70,105,140,175,193,193][Math.min(s,5)];
 return `<div class="dmhd"><span>THE REMAINS OF THE DAY</span><span>${s>=5?'by page':'by chapter'}</span></div>
 ${dmTicks(8,done,done)}
 <div class="dmpane sm"><div class="dmbig">${s>=5?'Page '+pages:'Chapter '+Math.min(done+1,8)}<small>${s>=5?'of 258 \u00b7 '+Math.round(pages/258*100)+'% read':'of 8'}</small></div>
  <div class="dmseg"><span class="${s>=5?'':'on'}">Chapters</span><span class="${s>=5?'on':''}">Pages</span></div></div>
 <div class="dmbtnw"><div class="dmbtn done">${s>=5?'Update page':'Finished chapter '+Math.min(done,8)}</div></div>`}
function dmTogether(s){const pos=[[18,18,18,18],[62,30,44,22],[62,48,56,40],[70,62,66,58],[70,62,66,58]][Math.min(s,4)];
 const who=[['J','#0F6E56'],['D','#8A9490'],['M','#8A9490'],['P','#8A9490']];
 return `<div class="dmhd"><span>WHERE EVERYONE IS</span><span>4 reading</span></div>
 <div class="dmline">${who.map(([n,c],i)=>`<span class="dmdot" style="left:${pos[i]}%;background:${c}">${n}</span>`).join('')}<span class="dmrule"></span></div>
 <div class="dmpane sm"><div class="dmbig">${s>=3?'Everyone is around chapter 6':'The group is moving'}<small>${s>=3?'You are the green one. No one is called out for being slow.':'Nobody is ranked, and nobody is chased.'}</small></div></div>
 <div class="dmbtnw"><div class="dmbtn done">Finished chapter 6</div></div>`}
const DEMOS=[
 {t:'Nobody can spoil it',m:'Every chapter gets its own thread, and a thread stays shut until you have read that far.',f:dmLock,h:[2000,500,450,700,600,600,3000]},
 {t:'Chapters or pages, your call',m:'Track however you actually read. Both keep your percentage right, and page numbers are exact.',f:dmPace,h:[900,700,700,700,900,2600]},
 {t:'Together, without the pressure',m:'You see where the group is, never who is ahead of whom. Falling behind is not a status here.',f:dmTogether,h:[900,700,700,700,2800]}];
let demoT=null,demoStep=0,demoSlide=0,demoScrollT=null;
function demoPaint(){DEMOS.forEach((d,i)=>{const el=$('#dmst'+i);if(el)el.innerHTML=d.f(i===demoSlide?demoStep:d.h.length-1)});
 $$('#dmdots button').forEach((b,i)=>{b.classList.toggle('on',i===demoSlide);b.setAttribute('aria-current',i===demoSlide)})}
function demoStop(){clearTimeout(demoT);demoT=null}
function demoLoop(){const h=DEMOS[demoSlide].h;demoT=setTimeout(()=>{demoStep=(demoStep+1)%h.length;demoPaint();demoLoop()},h[demoStep])}
function demoRestart(){demoStop();demoStep=0;demoPaint();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)demoLoop()}
function demoGo(i){const r=$('#dmslides');if(!r)return;demoSlide=Math.max(0,Math.min(DEMOS.length-1,i));
 r.scrollTo({left:demoSlide*r.clientWidth,behavior:'smooth'});demoRestart()}
function openDemo(){const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 demoStop();demoSlide=0;demoStep=still?DEMOS[0].h.length-1:0;
 dq.innerHTML=`<div class="demo-w"><div class="demo-hd"><h4>How Readers App works</h4><button class="btn" data-act="close-demo">Close</button></div>
 <div class="dmwrap"><button class="dmarr" data-act="dmnav" data-d="-1" aria-label="Previous">\u2039</button>
 <div class="dmslides" id="dmslides">${DEMOS.map((d,i)=>`<section class="dmslide"><div class="dmstage" id="dmst${i}" role="img" aria-label="${esc(d.t)}. ${esc(d.m)}"></div><h5>${esc(d.t)}</h5><p>${esc(d.m)}</p></section>`).join('')}</div>
 <button class="dmarr" data-act="dmnav" data-d="1" aria-label="Next">\u203a</button></div>
 <div class="dmdots" id="dmdots">${DEMOS.map((d,i)=>`<button type="button" data-act="dmgo" data-i="${i}" aria-label="Show ${esc(d.t)}"><i></i></button>`).join('')}</div>
 <div class="btnrow" style="margin:18px 0 0;justify-content:center"><button class="btn pri" data-act="signup">Create free account</button>${still?'<button class="btn" data-act="demoplay">Play it</button>':''}</div></div>`;
 demoPaint();if(!dq.open)dq.showModal();
 const r=$('#dmslides');if(r)r.addEventListener('scroll',()=>{clearTimeout(demoScrollT);demoScrollT=setTimeout(()=>{
  const i=Math.round(r.scrollLeft/Math.max(1,r.clientWidth));if(i!==demoSlide){demoSlide=i;demoRestart()}},140)});
 if(!still)demoLoop()}
function gate(){if(!cloud.on)return '';
 if(!cloud.ready)return '<div class="inner"><p class="hint" style="text-align:center;padding:40px 0">Loading…</p></div>';
 if(cloud.user)return '';
 const inv=store.get('readers.join',''),fin=store.get('readers.friend','');return `<div class="inner">${inv?`<div class="card" style="max-width:560px;margin:24px auto 0;text-align:center"><b>You have been invited to a book club.</b><p class="hint" style="margin:6px 0 0">Create an account or sign in and you will join automatically.</p></div>`:fin?(loadInviter(),`<div class="card invwel"><span class="invpill">${invName?esc(invName)+' invited you':'A friend invited you'}</span><b class="invh">Welcome to Readers App</b><p class="hint" style="margin:0">Track what you read, share picks with friends, and join book clubs without spoilers.</p><p class="hint" style="margin:8px 0 0">You will be connected with ${invName?esc(invName):'your friend'} when you join.</p></div>`):''}<section class="land"><div class="landhero"><img class="landlogo" src="${logo.src}" alt=""><h2>Your reading life, all in <em>one place.</em></h2><p class="lead">Readers App is a home for daily readers. Keep a history of every book you finish, then start book clubs where nobody can spoil the ending.</p><div class="btnrow"><button class="btn pri big" data-act="signup">Create free account</button><button class="btn big" data-act="signin">Sign in</button><button class="btn big" data-act="howto">See how it works</button><button class="btn big" data-act="gohelp">Help Center</button></div></div><div class="landgrid"><div class="landc"><span class="li"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H4z"/><path d="M20 5h-6a3 3 0 0 0-3 3"/></svg></span><h3>Track your reading</h3><p>Add books, rate them, keep notes and watch your yearly goal fill up.</p></div><div class="landc"><span class="li"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3.5 20c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.5c3 0 4.8 1.7 4.8 4.5"/></svg></span><h3>Spoiler free book clubs</h3><p>Start a club in seconds with a link. Discussion unlocks chapter by chapter, so you only see what you have already read.</p></div><div class="landc"><span class="li"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg></span><h3>Find your next book</h3><p>Recommendations based on what you actually finished, plus picks from friends. Nothing is sponsored.</p></div></div></section></div>`}
const fail=e=>{track('save_failed');toast((e&&e.message)||'Something went wrong')};
/* Anonymous usage counts: an event name and a small detail, never a user, a title or any text. */
function track(n,d){try{if(!cloud.on||!cloud.sb||store.get('readers.noan',false))return;
 Promise.resolve(cloud.sb.from('app_events').insert({name:n,detail:d||null})).then(()=>{},()=>{})}catch(e){}}
window.addEventListener('appinstalled',()=>track('app_installed'));
const db={
 async getData(){const{data,error}=await cloud.sb.from('user_data').select('data').eq('user_id',cloud.user.id).maybeSingle();if(error)throw error;return data&&data.data},
 async putData(d){const{error}=await cloud.sb.from('user_data').upsert({user_id:cloud.user.id,data:d,updated_at:new Date().toISOString()});if(error)throw error},
 async clubs(){const{data,error}=await cloud.sb.from('clubs').select('*,club_members(user_id,name,ch),club_posts(id,user_id,name,ch,text,created_at,edited_at,pick_id),club_picks!club_picks_club_id_fkey(id,book_title,book_author,pages,started_at,finished_at),club_noms(id,user_id,name,title,author,pages),club_boards(id,name,archived_at,created_at),club_events(id,title,starts_at,ends_at,venue,address,city,online,link,description,thumb,event_rsvps(user_id))').gte('club_events.starts_at',new Date(Date.now()-3*36e5).toISOString()).order('created_at');if(error)throw error;return data||[]},
 async renameClub(id,n){const{data,error}=await cloud.sb.from('clubs').update({name:n}).eq('id',id).select('id');if(error)throw error;if(!data||!data.length)throw new Error('Only the person who started the club can rename it');return data},
 async finishPick(id){const{error}=await cloud.sb.rpc('finish_pick',{p_club:id});if(error)throw error},
 async startPick(id,t,a2,pg,ch){const{data,error}=await cloud.sb.rpc('start_pick',{p_club:id,p_title:t,p_author:a2,p_pages:pg,p_chapters:ch});if(error)throw error;return data},
 async nominate(id,t,a2,pg,nm){const{error}=await cloud.sb.rpc('nominate',{p_club:id,p_title:t,p_author:a2,p_pages:pg,p_name:nm});if(error)throw error},
 async unnominate(id){const{error}=await cloud.sb.from('club_noms').delete().eq('id',id);if(error)throw error},
 async newClub(row,me){const{data,error}=await cloud.sb.from('clubs').insert(row).select().single();if(error)throw error;const r=await cloud.sb.from('club_members').insert({club_id:data.id,name:me.name,ch:me.ch});if(r.error)throw r.error;return data},
 async join(code,name){const{data,error}=await cloud.sb.rpc('join_club',{p_code:code,p_name:name});if(error)throw error;return data},
 async leave(c){if(c.owner===cloud.user.id){if(c.members.length){const u=await cloud.sb.from('clubs').update({owner:c.members[0].uid}).eq('id',c.id);if(u.error)throw u.error}else{const d=await cloud.sb.from('clubs').delete().eq('id',c.id);if(d.error)throw d.error;return}}
  const{error}=await cloud.sb.from('club_members').delete().eq('club_id',c.id).eq('user_id',cloud.user.id);if(error)throw error},
 async post(p){const{data,error}=await cloud.sb.from('club_posts').insert(p).select().single();if(error)throw error;return data},
 async progress(id,ch,name){const{error}=await cloud.sb.from('club_members').update({ch,name}).eq('club_id',id).eq('user_id',cloud.user.id);if(error)throw error},
 async isAdmin(){const{data,error}=await cloud.sb.rpc('is_admin');return error?false:!!data},
 async inbox(){const{data,error}=await cloud.sb.rpc('admin_feedback');if(error)throw error;return data||[]},
 async inboxDone(id,v){const{error}=await cloud.sb.rpc('admin_feedback_done',{fid:id,v});if(error)throw error},
 async feedback(text){const{error}=await cloud.sb.from('feedback').insert({text,page});if(error)throw error},
 async putProfile(name,shared,disc,un){const{error}=await cloud.sb.from('profiles').upsert({user_id:cloud.user.id,name,shared,discoverable:!!disc,username:un||null,updated_at:new Date().toISOString()});if(error)throw error},
 async find(q){const{data,error}=await cloud.sb.rpc('find_readers',{p_q:q});if(error)throw error;return data||[]},
 async reqUser(uid){const{data,error}=await cloud.sb.rpc('request_friend_user',{p_user:uid});if(error)throw error;return data},
 async reqProfile(uid){const{data,error}=await cloud.sb.rpc('request_friend_profile',{p_user:uid});if(error)throw error;return data},
 async sendInvites(rows){const{error}=await cloud.sb.from('club_invites').upsert(rows,{onConflict:'from_user,to_user,code',ignoreDuplicates:true});if(error)throw error},
 async invites(){const{data,error}=await cloud.sb.from('club_invites').select('*').eq('to_user',cloud.user.id).order('created_at',{ascending:false});if(error)throw error;return data||[]},
 async dropInvite(id){const{error}=await cloud.sb.from('club_invites').delete().eq('id',id);if(error)throw error},
 async sendRec(row){const{error}=await cloud.sb.from('recommendations').insert({...row,from_user:cloud.user.id});if(error)throw error},
 async recs(){const{data,error}=await cloud.sb.from('recommendations').select('*').eq('to_user',cloud.user.id).order('created_at',{ascending:false}).limit(50);if(error)throw error;return data||[]},
 async myCode(){const{data,error}=await cloud.sb.from('profiles').select('code').eq('user_id',cloud.user.id).maybeSingle();if(error)throw error;return data&&data.code},
 async friends(){const{data,error}=await cloud.sb.rpc('my_friends');if(error)throw error;return data||[]},
 async reqFriend(code){const{data,error}=await cloud.sb.rpc('request_friend',{p_code:code});if(error)throw error;return data},
 async respond(id,acc){const{error}=await cloud.sb.rpc('respond_friend',{p_id:id,p_accept:acc});if(error)throw error},
 async unfriend(id){const{error}=await cloud.sb.rpc('remove_friend',{p_id:id});if(error)throw error},
 async report(id,reason,note){const{error}=await cloud.sb.rpc('report_post',{p_post:id,p_reason:reason,p_note:note||''});if(error)throw error},
 async block(uid,name){const{error}=await cloud.sb.rpc('block_user',{p_user:uid,p_name:name||''});if(error)throw error},
 async unblock(uid){const{error}=await cloud.sb.rpc('unblock_user',{p_user:uid});if(error)throw error},
 async blocks(){const{data,error}=await cloud.sb.from('blocks').select('blocked,name').order('created_at');if(error)throw error;return data||[]},
 async editPost(id,t){const{data,error}=await cloud.sb.rpc('edit_post',{p_post:id,p_text:t});if(error)throw error;return data},
 async boardPosts(bid){const{data,error}=await cloud.sb.from('board_posts').select('id,board_id,user_id,name,parent_id,title,body,created_at,edited_at').eq('board_id',bid).order('created_at');if(error)throw error;return data||[]},
 async addBoard(cid,name){const{error}=await cloud.sb.from('club_boards').insert({club_id:cid,name});if(error)throw error},
 async renBoard(id,name){const{error}=await cloud.sb.from('club_boards').update({name}).eq('id',id);if(error)throw error},
 async archBoard(id,on){const{error}=await cloud.sb.from('club_boards').update({archived_at:on?new Date().toISOString():null}).eq('id',id);if(error)throw error},
 async delBoard(id){const{error}=await cloud.sb.from('club_boards').delete().eq('id',id);if(error)throw error},
 async addBPost(row){const{error}=await cloud.sb.from('board_posts').insert(row);if(error)throw error},
 async editBPost(id,body,title){const{error}=await cloud.sb.rpc('edit_board_post',{p_post:id,p_body:body,p_title:title||null});if(error)throw error},
 async delBPost(id){const{error}=await cloud.sb.from('board_posts').delete().eq('id',id);if(error)throw error},
 async reportB(id,reason,note){const{error}=await cloud.sb.rpc('report_board_post',{p_post:id,p_reason:reason,p_note:note||''});if(error)throw error},
 async addEvent(row,img){const{data,error}=await cloud.sb.from('club_events').insert(row).select('id').single();if(error)throw error;if(img){const r=await cloud.sb.from('club_event_flyers').insert({event_id:data.id,img});if(r.error)throw r.error}},
 async editEvent(id,row,img){const{error}=await cloud.sb.from('club_events').update(row).eq('id',id);if(error)throw error;if(img){const r=await cloud.sb.from('club_event_flyers').upsert({event_id:id,img},{onConflict:'event_id'});if(r.error)throw r.error}},
 async delEvent(id){const{error}=await cloud.sb.from('club_events').delete().eq('id',id);if(error)throw error},
 async rsvp(id,on){if(on){const{error}=await cloud.sb.from('event_rsvps').insert({event_id:id,user_id:cloud.user.id});if(error&&error.code!=='23505')throw error}else{const{error}=await cloud.sb.from('event_rsvps').delete().eq('event_id',id).eq('user_id',cloud.user.id);if(error)throw error}},
 async flyer(id){const{data,error}=await cloud.sb.from('club_event_flyers').select('img').eq('event_id',id).maybeSingle();if(error)throw error;return data&&data.img},
 async delPost(id){const{error}=await cloud.sb.from('club_posts').delete().eq('id',id);if(error)throw error},
 async rmPost(id){const{error}=await cloud.sb.rpc('admin_remove_post',{p_post:id});if(error)throw error},
 async deleteAccount(){const{error}=await cloud.sb.rpc('delete_my_account');if(error)throw error}
};
{const w=(k,f)=>{const o=db[k];db[k]=async(...a)=>{const r=await o(...a);try{f(...a)}catch(e){}return r}};
 w('newClub',()=>track('club_created'));w('join',()=>track('club_joined'));w('post',()=>track('comment_posted'));
 w('addEvent',()=>track('event_created'));w('addBPost',r=>track(r&&r.parent_id?'comment_posted':'thread_posted'))}

const cloudSoon=()=>{if(!cloud.user||!cloud.synced)return;clearTimeout(pushT);pushT=setTimeout(cloudFlush,1500)};
const CLS=()=>cloud.user?cloud.clubs:S.clubs;
const C=['#0F6E56','#DB5F33','#2C4A41','#7C9A5E','#3D6C8C','#8C4A3A','#6B5B95','#B5893C','#1F5F7A','#A0463A','#4F6D3A','#34495E'];
const MOODS=['Reflective','Cozy','Dark','Epic','Magical','Funny','Emotional','Mysterious','Hopeful','Atmospheric','Adventurous','Heartwarming'];
const SH={reading:'Currently reading',want:'Want to Read',finished:'Finished',dnf:'Did Not Finish'};
const GOAL_UNLOCK=10;

/* ---------- catalog used by the recommendation engine ---------- */
const CAT=[
['Beach Read','Emily Henry',['Romance','Funny','Heartwarming'],361],
['Book Lovers','Emily Henry',['Romance','Funny','Cozy'],377],
['The Hating Game','Sally Thorne',['Romance','Funny','Fast paced'],384],
['Red, White and Royal Blue','Casey McQuiston',['Romance','Funny','Heartwarming'],421],
['The Starless Sea','Erin Morgenstern',['Magical','Atmospheric','Mysterious','Fantasy'],512],
['Hyperion','Dan Simmons',['Epic','Science fiction','Adventurous'],482],
['The Glass Castle','Jeannette Walls',['Memoir','Emotional','Hopeful'],288],
['If We Were Villains','M. L. Rio',['Dark','Academic','Mysterious'],368],
['A Man Called Ove','Fredrik Backman',['Funny','Heartwarming','Cozy'],337],
['The Buried Giant','Kazuo Ishiguro',['Reflective','Slow paced','Literary','Fantasy'],317],
['An Artist of the Floating World','Kazuo Ishiguro',['Reflective','Literary','Historical'],206],
['Jonathan Strange & Mr Norrell','Susanna Clarke',['Magical','Epic','Slow paced','Fantasy'],782],
['Children of Time','Adrian Tchaikovsky',['Science fiction','Epic','Adventurous'],600],
['The Left Hand of Darkness','Ursula K. Le Guin',['Science fiction','Reflective','Literary'],304],
['Remarkably Bright Creatures','Shelby Van Pelt',['Heartwarming','Cozy','Hopeful'],368],
['The Ocean at the End of the Lane','Neil Gaiman',['Magical','Atmospheric','Dark'],181],
['Gone Girl','Gillian Flynn',['Dark','Mysterious','Thriller','Fast paced'],422],
['The Seven Husbands of Evelyn Hugo','Taylor Jenkins Reid',['Emotional','Historical','Hopeful'],389],
['Where the Crawdads Sing','Delia Owens',['Atmospheric','Mysterious','Emotional'],368],
['Sapiens','Yuval Noah Harari',['Reflective','Informative'],443],
['The Splendid and the Vile','Erik Larson',['Historical','Informative','Adventurous'],545],
['The Goldfinch','Donna Tartt',['Dark','Literary','Emotional'],771],
['Mexican Gothic','Silvia Moreno-Garcia',['Dark','Atmospheric','Mysterious'],301],
['The Rosie Project','Graeme Simsion',['Funny','Heartwarming','Cozy'],295],
['Small Things Like These','Claire Keegan',['Reflective','Emotional','Literary','Historical'],116],
['Mistborn','Brandon Sanderson',['Epic','Adventurous','Fast paced','Fantasy'],541],
['The Hobbit','J. R. R. Tolkien',['Adventurous','Cozy','Fantasy'],310],
['Wild','Cheryl Strayed',['Memoir','Emotional','Hopeful','Adventurous'],315],
['Recursion','Blake Crouch',['Science fiction','Fast paced','Mysterious'],329],
['The Hitchhiker\'s Guide to the Galaxy','Douglas Adams',['Funny','Science fiction','Adventurous'],224],
['The Thursday Murder Club','Richard Osman',['Mystery','Funny','Cozy'],382],
['And Then There Were None','Agatha Christie',['Mystery','Dark','Mysterious'],272],
['Gone Girl','Gillian Flynn',['Thriller','Dark','Mysterious'],422],
['The Girl with the Dragon Tattoo','Stieg Larsson',['Mystery','Dark','Fast paced'],465],
['In the Woods','Tana French',['Mystery','Atmospheric','Dark'],429],
['The Silent Patient','Alex Michaelides',['Thriller','Mysterious','Fast paced'],336],
['Big Little Lies','Liane Moriarty',['Mystery','Funny','Emotional'],460],
['The Shining','Stephen King',['Horror','Dark','Atmospheric'],447],
['Mexican Gothic','Silvia Moreno-Garcia',['Horror','Atmospheric','Mysterious'],301],
['The Haunting of Hill House','Shirley Jackson',['Horror','Atmospheric','Dark'],246],
['Pet Sematary','Stephen King',['Horror','Dark','Emotional'],374],
['The Name of the Wind','Patrick Rothfuss',['Fantasy','Epic','Adventurous'],662],
['The Hobbit','J.R.R. Tolkien',['Fantasy','Adventurous','Cozy'],310],
['Circe','Madeline Miller',['Fantasy','Reflective','Atmospheric'],393],
['The Fifth Season','N.K. Jemisin',['Fantasy','Epic','Dark'],468],
['Mistborn: The Final Empire','Brandon Sanderson',['Fantasy','Epic','Adventurous'],541],
['Good Omens','Terry Pratchett and Neil Gaiman',['Fantasy','Funny','Adventurous'],400],
['Project Hail Mary','Andy Weir',['Science fiction','Funny','Hopeful'],476],
['The Martian','Andy Weir',['Science fiction','Funny','Adventurous'],369],
['Ender\'s Game','Orson Scott Card',['Science fiction','Fast paced','Emotional'],324],
['Station Eleven','Emily St. John Mandel',['Science fiction','Atmospheric','Hopeful'],333],
['The Left Hand of Darkness','Ursula K. Le Guin',['Science fiction','Reflective','Slow paced'],304],
['All the Light We Cannot See','Anthony Doerr',['Historical','Emotional','Atmospheric'],531],
['The Book Thief','Markus Zusak',['Historical','Emotional','Hopeful'],552],
['Pachinko','Min Jin Lee',['Historical','Emotional','Reflective'],490],
['The Nightingale','Kristin Hannah',['Historical','Emotional','Heartwarming'],440],
['Wolf Hall','Hilary Mantel',['Historical','Literary','Slow paced'],604],
['Educated','Tara Westover',['Memoir','Emotional','Hopeful'],334],
['Born a Crime','Trevor Noah',['Memoir','Funny','Hopeful'],304],
['When Breath Becomes Air','Paul Kalanithi',['Memoir','Reflective','Emotional'],228],
['Into the Wild','Jon Krakauer',['Memoir','Adventurous','Reflective'],207],
['Bossypants','Tina Fey',['Memoir','Funny','Cozy'],275],
['Sapiens','Yuval Noah Harari',['Informative','Historical','Reflective'],443],
['Atomic Habits','James Clear',['Informative','Hopeful','Fast paced'],320],
['A Short History of Nearly Everything','Bill Bryson',['Informative','Funny','Adventurous'],544],
['The Immortal Life of Henrietta Lacks','Rebecca Skloot',['Informative','Emotional','Historical'],381],
['Braiding Sweetgrass','Robin Wall Kimmerer',['Informative','Reflective','Hopeful'],391],
['Normal People','Sally Rooney',['Literary','Emotional','Reflective'],266],
['Tomorrow, and Tomorrow, and Tomorrow','Gabrielle Zevin',['Literary','Emotional','Hopeful'],416],
['Where the Crawdads Sing','Delia Owens',['Literary','Atmospheric','Mysterious'],368],
['The Midnight Library','Matt Haig',['Literary','Hopeful','Reflective'],288],
['Remarkably Bright Creatures','Shelby Van Pelt',['Literary','Heartwarming','Cozy'],368],
['The Seven Husbands of Evelyn Hugo','Taylor Jenkins Reid',['Romance','Emotional','Historical'],389],
['The Kiss Quotient','Helen Hoang',['Romance','Heartwarming','Funny'],320],
['Pride and Prejudice','Jane Austen',['Romance','Funny','Cozy'],279],
['The Da Vinci Code','Dan Brown',['Thriller','Fast paced','Mysterious'],454]
].map(([t,a,tags,pages])=>({id:key(t,a),t,a,tags,pages}));
{const s=new Set();for(let i=CAT.length-1;i>=0;i--){if(s.has(CAT[i].id))CAT.splice(i,1);else s.add(CAT[i].id)}}
const CATID=Object.fromEntries(CAT.map(c=>[c.id,c]));

/* ---------- data store: one source of truth, saved to localStorage ---------- */
const B=(t,a,shelf,o={})=>({id:key(t,a),t,a,shelf,tags:[],pages:0,rating:null,pr:0,fin:null,custom:[],notes:[],cats:{},method:'',started:null,img:null,...o});
const addDays=(d,n)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return iso(x)};
const STAR='M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.9L12 17.8 5.8 21l1.2-6.9-5-4.9 6.9-1z';
const PEP='M5.5 9.5C8 6.8 13 7.2 15.6 10.6c2.4 3.2 4.2 6.6 5.6 10.2-5.4-.6-10.6-2.8-13.6-7C5.9 11.4 5 10.4 5.5 9.5z';
const PSTEM='M6.4 8.6C5.4 6.2 6.2 4.2 8.6 3c.3 1.2.1 2.3-.8 3.2';
const isRom=b=>(b.tags||[]).includes('Romance');
const method=b=>b.method||(isRom(b)?'chili':'stars');
const CATS=[['plot','Plot'],['characters','Characters'],['world','World building'],['ending','Ending']];
const unit=(k,v)=>k==='chili'?(v===1?'pepper':'peppers'):(v===1?'star':'stars');
const rtext=(k,v)=>v?v+' '+unit(k,v):'Not rated';
const fmtD=d=>d?new Date(d+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric',...(d.slice(0,4)!==String(YEAR)?{year:'numeric'}:{})}):'';
function ico(kind,v){/* v is how much of this icon is filled: 0, .5 or 1 */
 const sv=(c)=>kind==='chili'?`<svg viewBox="3 2 19 20" aria-hidden="true"><path d="${PEP}" fill="${c}"/><path d="${PSTEM}" fill="none" stroke="${v?'#3f8f3a':'rgba(127,127,127,.4)'}" stroke-width="2" stroke-linecap="round"/></svg>`:`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR}" fill="${c}"/></svg>`;
 const on=kind==='chili'?'#d9381e':'#e8a317',off='rgba(127,127,127,.3)';
 return `<span class="ic">${sv(off)}${v?`<span class="fl" style="width:${v*100}%">${sv(on)}</span>`:''}</span>`}
function iconsRow(kind,val){return [1,2,3,4,5].map(i=>ico(kind,Math.max(0,Math.min(1,(val||0)-(i-1))))).join('')}
function raterBlock(b,f,label){const k=method(b),val=f==='overall'?b.rating:(b.cats||{})[f];
 const row=`<div class="rtrow" role="group" aria-label="${esc(label)} rating">${[1,2,3,4,5].map(i=>`<button type="button" class="rb" data-act="rate" data-f="${f}" data-v="${i}" aria-label="${i} ${unit(k,i)}">${ico(k,Math.max(0,Math.min(1,(val||0)-(i-1))))}</button>`).join('')}</div>`;
 const clr=val?`<button type="button" class="rclear" data-act="rate" data-f="${f}" data-v="0" aria-label="Clear ${esc(label)} rating">Clear</button>`:'';
 return `<div class="rater${f==='overall'?'':' rsub'}" data-f="${f}"><div class="rlab"><span>${esc(label)}</span><output>${rtext(k,val)}</output>${clr}</div>${row}</div>`}
function datesHTML(b){const st=b.started,fi=b.fin;
 if(b.shelf==='finished')return `<span class="dt"><em>Started</em> ${st?fmtD(st):'not set'}</span><span class="dt"><em>Finished</em> ${fi?fmtD(fi):'not set'}</span>`;
 if(b.shelf==='reading')return `<span class="dt"><em>Started</em> ${st?fmtD(st):'not set'}</span><span class="dt"><em>Finished</em> reading now</span>`;
 if(b.shelf==='dnf')return `<span class="dt"><em>Started</em> ${st?fmtD(st):'not set'}</span><span class="dt"><em>Finished</em> did not finish</span>`;
 return `<span class="dt"><em>Started</em> not yet</span>`}
const REM=["Prologue: July 1956","Day One, Evening: Salisbury","Day Two, Morning: Salisbury","Day Two, Afternoon: Mortimer's Pond","Day Three, Morning: Taunton","Day Three, Evening: Moscombe","Day Four, Afternoon: Little Compton","Day Six, Evening: Weymouth"];
const genCh=n=>Array.from({length:n},(_,i)=>'Chapter '+(i+1));
function seed(){
 const f=(t,a,rating,fin,pages,tags,o={})=>B(t,a,'finished',{rating,fin,pages,tags,started:addDays(fin,-(6+pages%11)),...o});
 const w=(t,a,tags,pages=0,custom=[])=>B(t,a,'want',{tags,pages,custom});
 const y=YEAR;
 return{v:1,goal:24,custom:['Cozy reads'],dismissed:[],
 profile:{name:'Joe Ingram',since:y,vis:'friends',priv:{},imported:0},
 books:[
  B('The Remains of the Day','Kazuo Ishiguro','reading',{pages:258,tags:['Reflective','Literary','Slow paced','Historical'],chapters:REM,cur:5,started:addDays(TODAY,-9)}),
  B('Piranesi','Susanna Clarke','reading',{pages:272,tags:['Magical','Atmospheric','Mysterious','Fantasy'],chapters:genCh(12),cur:4,started:addDays(TODAY,-4)}),
  w('Tomorrow, and Tomorrow, and Tomorrow','Gabrielle Zevin',['Emotional','Hopeful','Literary'],416),
  w('The Overstory','Richard Powers',['Reflective','Literary','Epic'],502),
  w('Station Eleven','Emily St. John Mandel',['Atmospheric','Science fiction','Hopeful'],333),
  w('A Gentleman in Moscow','Amor Towles',['Historical','Heartwarming','Literary'],462),
  w('The Name of the Wind','Patrick Rothfuss',['Epic','Magical','Adventurous','Fantasy'],662),
  w('Hamnet','Maggie O\'Farrell',['Emotional','Historical','Literary'],305),
  w('Klara and the Sun','Kazuo Ishiguro',['Reflective','Science fiction','Literary'],303),
  w('The Book Thief','Markus Zusak',['Historical','Emotional','Hopeful'],552),
  w('Lessons in Chemistry','Bonnie Garmus',['Funny','Hopeful','Historical'],390),
  w('Project Hail Mary','Andy Weir',['Science fiction','Funny','Adventurous','Fast paced'],476),
  w('The Midnight Library','Matt Haig',['Reflective','Hopeful','Emotional'],304),
  w('Legends and Lattes','Travis Baldree',['Cozy','Heartwarming','Fantasy'],304,['Cozy reads']),
  w('The House in the Cerulean Sea','TJ Klune',['Cozy','Heartwarming','Magical'],398,['Cozy reads']),
  w('A Psalm for the Wild Built','Becky Chambers',['Cozy','Hopeful','Science fiction'],160,['Cozy reads']),
  w('The Thursday Murder Club','Richard Osman',['Funny','Cozy','Mysterious'],382,['Cozy reads']),
  f('People We Meet on Vacation','Emily Henry',4,y+'-11-02',364,['Romance','Funny','Heartwarming'],{cats:{plot:4,characters:5,ending:4},notes:[{id:'n1',t:'The road trip flashbacks were my favorite part.',ts:y+'-11-01T20:10:00'},{id:'n2',t:'Finished in two sittings. Need more of this author.',ts:y+'-11-02T22:30:00'}]}),
  f('Born a Crime','Trevor Noah',4,y+'-10-18',304,['Memoir','Funny','Hopeful']),
  f('Anxious People','Fredrik Backman',3.5,y+'-09-27',336,['Funny','Heartwarming','Cozy']),
  f('Never Let Me Go','Kazuo Ishiguro',4.5,y+'-08-30',288,['Reflective','Literary','Slow paced','Emotional']),
  f('The Secret History','Donna Tartt',4,y+'-07-19',559,['Dark','Academic','Mysterious','Literary']),
  f('Dune','Frank Herbert',5,y+'-06-24',612,['Epic','Science fiction','Adventurous'],{cats:{plot:5,characters:4,world:5,ending:4}}),
  f('Educated','Tara Westover',4,y+'-05-11',334,['Memoir','Emotional','Hopeful']),
  f('The Night Circus','Erin Morgenstern',4.5,y+'-04-02',387,['Magical','Atmospheric','Mysterious','Fantasy']),
  f('The Martian','Andy Weir',4,y+'-03-08',387,['Science fiction','Funny','Fast paced','Adventurous']),
  f('Pachinko','Min Jin Lee',4,y+'-02-14',496,['Historical','Emotional','Epic','Literary']),
  f('Circe','Madeline Miller',4.5,y+'-01-19',393,['Magical','Epic','Fantasy','Emotional']),
  B('Infinite Jest','David Foster Wallace','dnf',{pages:1079,tags:['Literary','Dark']})
 ],
 clubs:[
  {id:'tnr',name:'Thursday Night Readers',bookId:key('Piranesi','Susanna Clarke'),
   members:[{n:'Priya',ch:9},{n:'Marcus',ch:6},{n:'Dana',ch:4}],
   sched:[{upto:6,due:y+'-12-03'},{upto:12,due:y+'-12-17'}],
   posts:[{id:'p1',ch:1,who:'Priya',text:'The setting already feels like a character. Anyone else reading slowly on purpose?',ts:y+'-11-12T19:40:00'},
    {id:'p2',ch:2,who:'Marcus',text:'I love how matter of fact the narrator is about the strange parts.',ts:y+'-11-14T20:10:00'},
    {id:'p3',ch:4,who:'Dana',text:'The notebook habit is growing on me. Small details matter here.',ts:y+'-11-19T18:25:00'},
    {id:'p4',ch:6,who:'Marcus',text:'That last page made me stop and stare at the wall for a minute.',ts:y+'-11-21T21:05:00'},
    {id:'p5',ch:8,who:'Priya',text:'No hints from me. Just keep going.',ts:y+'-11-23T19:15:00'}]},
  {id:'ish',name:'Ishiguro Readalong',bookId:key('The Remains of the Day','Kazuo Ishiguro'),
   members:[{n:'Sam',ch:7},{n:'Lena',ch:5}],
   sched:[{upto:4,due:y+'-12-01'},{upto:8,due:y+'-12-15'}],
   posts:[{id:'p6',ch:1,who:'Sam',text:'Stevens is careful with every single word, and it is wonderful.',ts:y+'-11-16T17:30:00'},
    {id:'p7',ch:3,who:'Lena',text:'The humor is so dry I almost missed it.',ts:y+'-11-20T20:45:00'},
    {id:'p8',ch:7,who:'Sam',text:'This one changed how I read everything before it.',ts:y+'-11-24T18:00:00'}]}
 ]};
}
let S=store.get('readers.v1',null);
if(!S||!Array.isArray(S.books))S=cloud.on?blank():seed();
function normalize(){stkNorm();S.nav=S.nav==='classic'?'classic':'float';S.onbHide=!!S.onbHide;S.impHide=!!S.impHide;S.themeCustom=(S.themeCustom&&/^#[0-9a-f]{6}$/i.test(S.themeCustom.bg)&&/^#[0-9a-f]{6}$/i.test(S.themeCustom.acc))?{bg:S.themeCustom.bg,acc:S.themeCustom.acc}:null;S.helpHide=!!S.helpHide;S.fold=S.fold||{};S.track=S.track==='pages'?'pages':'chapters';S.home=Object.assign({d:'compact',off:{},ord:[]},S.home||{});if(!['roomy','compact','lines'].includes(S.home.d))S.home.d='compact';S.home.off=S.home.off||{};S.home.ord=Array.isArray(S.home.ord)?S.home.ord:[];S.order=Array.isArray(S.order)?S.order:[];S.notif=Object.assign({friends:true,invites:true,recs:true,club:true,chall:true},S.notif||{});S.ch=Array.isArray(S.ch)?S.ch.filter(c=>c&&c.kind&&c.win):[];S.nseen=S.nseen||[];S.liked=S.liked||{};S.nope=S.nope||{};S.custom=S.custom||[];S.dismissed=S.dismissed||[];S.clubs=S.clubs||[];S.profile=S.profile||{name:'Reader',since:YEAR,vis:'friends',priv:{}};S.goal=S.goal||24;S.sort=S.sort||'recent';
 S.books=S.books.filter(b=>b&&b.t&&String(b.t).trim());
 S.books.forEach(b=>{if(b.fin!=null&&typeof b.fin!=='string')b.fin=String(b.fin);b.tags=b.tags||[];b.custom=b.custom||[];if(!Array.isArray(b.notes)){b.notes=b.note?[{id:'n'+Date.now()+Math.random().toString(36).slice(2,5),t:b.note,ts:new Date().toISOString()}]:[]}delete b.note;b.cats=b.cats||{};b.method=b.method||'';if(b.started===undefined)b.started=null})}
normalize();
let saveT;const save=()=>{clearTimeout(saveT);saveT=setTimeout(()=>store.set('readers.v1',S),150);cloudSoon()};
addEventListener('pagehide',()=>{store.set('readers.v1',S);if(cloud.user&&cloud.synced)cloudFlush()});

/* ---------- derived values ---------- */
const bk=id=>S.books.find(b=>b.id===id);
const onShelf=s=>S.books.filter(b=>b.shelf===s);
const progress=b=>b.shelf==='finished'?100:(b.pages&&b.pg!=null)?Math.min(100,Math.round(b.pg/b.pages*100)):b.chapters?Math.round(b.cur/b.chapters.length*100):(b.pr||0);
const setCh=(b,v)=>{const o=stkSnap(b),n=b.chapters.length;b.cur=Math.max(0,Math.min(n,+v||0));b.pr=Math.round(b.cur/n*100);if(b.pages)b.pg=Math.round(b.cur/n*b.pages);stkBump(b,o)};
const setPg=(b,v)=>{if(!b.pages)return;const o=stkSnap(b);b.pg=Math.max(0,Math.min(b.pages,Math.round(+v||0)));b.pr=Math.round(b.pg/b.pages*100);if(b.chapters)b.cur=Math.min(b.chapters.length,Math.floor(b.pg/b.pages*b.chapters.length));stkBump(b,o)};
const pgMode=()=>S.track==='pages';
const byFin=(a,b)=>String(b.fin||'').localeCompare(a.fin||'');
const finYear=()=>onShelf('finished').filter(b=>b.fin&&b.fin.startsWith(YEAR));
const nn=v=>Number.isFinite(+v)?+v:0;
const col=b=>C[(b.t.length+b.a.length)%C.length];
const cvAttrs=o=>`data-cv data-t="${esc(o.t)}" data-a="${esc(o.a)}"${o.img?` data-img="${esc(o.img)}"`:''}`;
const fmtDate=d=>new Date(d+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric'});
const ago=ts=>{const m=(Date.now()-new Date(ts))/6e4;return m<60?Math.max(1,Math.round(m))+' min ago':m<1440?Math.round(m/60)+' h ago':Math.round(m/1440)+' d ago'};
const initials=n=>n.split(/\s+/).map(x=>x[0]).join('').slice(0,2).toUpperCase();
function addBook(o,shelf='want',extra={}){const id=key(o.t,o.a);let b=bk(id);if(b)return b;b=B(o.t,o.a,shelf,{tags:o.tags||[],pages:o.pages||0,img:o.img||null,...extra});S.books.unshift(b);save();return b}
function setShelf(b,s){if(s==='finished'&&b.shelf!=='finished'){track('book_finished');if(b.shelf==='reading')stkLog(0,1)}if(b.shelf==='want'&&s!=='want')b.wasWant=true;b.shelf=s;if((s==='reading'||s==='finished'||s==='dnf')&&!b.started&&s==='reading')b.started=TODAY;if(s==='finished'){b.fin=b.fin||TODAY;if(b.chapters)b.cur=b.chapters.length;b.pr=100}save()}
function place(b,val){if(val.startsWith('c:')){const n=val.slice(2);if(!b.custom.includes(n))b.custom.push(n);save()}else setShelf(b,val)}

/* ---------- covers: queued, cached on this device, loaded only when visible ---------- */
const covers=store.get('readers.covers',{});let cvT;const saveCovers=()=>{clearTimeout(cvT);cvT=setTimeout(()=>store.set('readers.covers',covers),500)};
const jobs=[];let active=0;
function limit(fn){return new Promise((res,rej)=>{jobs.push({fn,res,rej});pump()})}
function pump(){while(active<4&&jobs.length){const j=jobs.shift();active++;j.fn().then(j.res,j.rej).finally(()=>{active--;pump()})}}
const inflight=new Map();
const descs=store.get('readers.descs',{});let dsT;const saveDescs=()=>{clearTimeout(dsT);dsT=setTimeout(()=>store.set('readers.descs',descs),500)};
const dflight=new Map();
const tidy=d=>String(d||'').replace(/<[^>]*>/g,' ').replace(/\[[^\]]*\]\([^)]*\)/g,'').replace(/\s+/g,' ').trim().slice(0,700);
function findDesc(t,a){const k=key(t,a);if(k in descs)return Promise.resolve(descs[k]||'');if(dflight.has(k))return dflight.get(k);
 const p=limit(async()=>{let d='',hard=false;
  try{const m=await findOL(t,a);
   if(m&&m.wk){const w=await fetch('https://openlibrary.org'+m.wk+'.json').then(x=>x.json());
    d=tidy(typeof w.description==='string'?w.description:(w.description&&w.description.value)||'')}}catch(e){hard=true}
  if(!d){try{const r=await fetch('https://www.googleapis.com/books/v1/volumes?maxResults=1&q='+encodeURIComponent('intitle:'+t+' inauthor:'+a));
   if(r.status===429||r.status>=500){hard=true}
   else{const j=await r.json();d=tidy(j.items&&j.items[0]&&j.items[0].volumeInfo&&j.items[0].volumeInfo.description)}}catch(e){hard=true}}
  if(d||!hard){descs[k]=d;saveDescs()}dflight.delete(k);return d});
 dflight.set(k,p);return p}
const num=n=>n.toLocaleString();
function ratingHTML(m){if(!m)return '';
 const bits=[];
 if(m.avg&&m.n>=RMIN)bits.push(`<span class="rchip"><b>${m.avg.toFixed(1)}</b> out of 5 <small>${num(m.n)} ratings</small></span>`);
 else if(m.n>0)bits.push(`<span class="rchip dim">Only ${num(m.n)} rating${m.n===1?'':'s'} so far, too few to mean much</span>`);
 if(m.want>=50)bits.push(`<span class="rchip"><b>${num(m.want)}</b> want to read</span>`);
 return bits.length?`<div class="rmeta">${bits.join('')}<small class="rsrc">Open Library</small></div>`:''}
function findLinks(t,a){const q=encodeURIComponent(t+' '+a);
 return `<div class="fld"><span class="lab">Find this book</span><div class="flinks">
 <a href="https://search.worldcat.org/search?q=${q}" target="_blank" rel="noopener noreferrer">Your library</a>
 <a href="https://bookshop.org/beta-search?keywords=${q}" target="_blank" rel="noopener noreferrer">Bookshop.org</a>
 <a href="https://www.amazon.com/s?i=stripbooks&k=${q}" target="_blank" rel="noopener noreferrer">Amazon</a>
 </div><p class="hint" style="margin:6px 0 0">Plain searches. Readers App earns nothing from these.</p></div>`}
function peek(o,foot){const a=o.a||'';bd.dataset.id='';
 bd.innerHTML=`<div class="dq"><div class="big" id="pvbig" style="background-color:${col({t:o.t,a})};background-size:cover;background-position:center"></div><div><h4>${esc(o.t)}</h4><div class="sub">${esc(a)}</div><p class="hint" style="margin:6px 0 0">${[o.pages?o.pages+' pages':'',(o.tags||[]).slice(0,3).join(' \u00b7 ')].filter(Boolean).join(' \u00b7 ')}</p><div id="pvmeta"></div><p class="pvdesc hint" id="pvdesc" style="margin:12px 0;line-height:1.5">Loading description\u2026</p>${findLinks(o.t,a)}${foot}</div></div>`;
 if(!bd.open)showDlg(bd);
 findCover(o.t,a).then(u=>{const el=$('#pvbig');if(u&&el&&bd.open)el.style.backgroundImage='url('+u.replace('-M.jpg','-L.jpg').replace('zoom=1','zoom=2')+')'}).catch(()=>{});
 findOL(o.t,a).then(mm=>{const el=$('#pvmeta');if(el&&bd.open)el.innerHTML=ratingHTML(mm)}).catch(()=>{});
 findDesc(o.t,a).then(d=>{const el=$('#pvdesc');if(el&&bd.open)el.textContent=d||'No description available for this one yet.'}).catch(()=>{const el=$('#pvdesc');if(el&&bd.open)el.textContent='No description available for this one yet.'})}
function bookPreview(id){const c=CATID[id];if(!c)return;const on=S.books.find(b=>b.id===id);
 peek(c,on?`<p class="hint" style="margin:0 0 10px">Already on your shelf.</p><div class="acts"><button class="btn" data-act="close-dlg">Back</button></div>`:`<div class="fld"><label>Add to<select id="pvshelf">${shelfOpts()}</select></label></div><div class="acts"><button class="btn pri" data-act="recadd" data-id="${esc(c.id)}">Add to shelf</button><button class="btn" data-act="close-dlg">Back</button></div>`)}
/* A club book is only a title and an author, so it opens the same overlay with
   club actions in the footer instead of shelf actions. */
function clubPeek(el){const d=el.dataset,m=d.m||'nom',cl=CLS().find(c=>c.id===d.c);
 const own=!cl?false:(!cloud.user||cl.owner===(cloud.user&&cloud.user.id)||!cl.owner);
 const t=d.t,a=d.a||'',pg=+d.pg||0,at=`data-c="${esc(d.c||'')}" data-t="${esc(t)}" data-a="${esc(a)}" data-pg="${pg}"`;
 let acts='';
 if(m==='sug')acts=`<button class="btn pri" data-act="nomgo" ${at}>Put it on the table</button>`;
 else if(m==='nom'){if(own)acts+=`<button class="btn pri" data-act="startpick" ${at}>Read this next</button>`;
  if(own||d.mine==='1')acts+=`<button class="btn" data-act="unnom" data-id="${esc(d.nid||'')}">Take it off</button>`}
 peek({t,a,pages:pg},`<div class="acts">${acts}<button class="btn" data-act="close-dlg">Back</button></div>`)}
function recAdd(btn){const c=CATID[btn.dataset.id];if(!c)return;track('book_added');const val=$('#pvshelf').value;
 const b=addBook(c,val.startsWith('c:')?'want':val);
 if(val.startsWith('c:'))place(b,val);else if(b.shelf!==val)setShelf(b,val);
 bd.close();toast('Added '+c.t);refreshRails();render()}

const meta=store.get('readers.meta',{});let mtT;const saveMeta=()=>{clearTimeout(mtT);mtT=setTimeout(()=>store.set('readers.meta',meta),500)};
const mflight=new Map();
function findOL(t,a){const k=key(t,a);if(k in meta)return Promise.resolve(meta[k]);if(mflight.has(k))return mflight.get(k);
 const p=limit(async()=>{let m=null;
  try{const r=await fetch('https://openlibrary.org/search.json?title='+encodeURIComponent(t)+'&author='+encodeURIComponent(a)+'&limit=1&fields=key,cover_i,ratings_average,ratings_count,want_to_read_count');
   const j=await r.json(),d=j.docs&&j.docs[0];
   if(d)m={cv:d.cover_i||null,avg:d.ratings_average||null,n:d.ratings_count||0,want:d.want_to_read_count||0,wk:d.key||null}}catch(e){}
  if(m){meta[k]=m;saveMeta()}mflight.delete(k);return m});
 mflight.set(k,p);return p}
const RMIN=25;
function findCover(t,a){const k=key(t,a);if(k in covers)return Promise.resolve(covers[k]||null);if(inflight.has(k))return inflight.get(k);
 const p=limit(async()=>{let url=null,hard=false;
  try{const m=await findOL(t,a);if(m&&m.cv)url='https://covers.openlibrary.org/b/id/'+m.cv+'-M.jpg'}catch(e){hard=true}
  if(!url){try{const r=await fetch('https://www.googleapis.com/books/v1/volumes?maxResults=1&q='+encodeURIComponent('intitle:'+t+' inauthor:'+a));
   if(r.status===429||r.status>=500){hard=true}
   else{const j=await r.json();const it=j.items&&j.items[0];const im=it&&it.volumeInfo&&it.volumeInfo.imageLinks;if(im)url=(im.thumbnail||im.smallThumbnail).replace('http:','https:')}}catch(e){hard=true}}
  if(url||!hard){covers[k]=url||'';saveCovers()}inflight.delete(k);return url});
 inflight.set(k,p);return p}
async function paint(el){const url=el.dataset.img||await findCover(el.dataset.t,el.dataset.a);if(!url||!el.isConnected)return;
 const im=new Image();im.alt='';im.onload=()=>{if(im.naturalWidth<5||!el.isConnected)return;
  if(el.classList.contains('cover')){el.prepend(im);el.classList.add('hasimg');requestAnimationFrame(()=>im.classList.add('ok'))}else el.style.backgroundImage='url("'+url+'")'};im.src=url}
const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);paint(e.target)}}),{rootMargin:'250px'}):null;
const lazy=root=>{$$('[data-cv]',root).forEach(el=>io?io.observe(el):paint(el));requestAnimationFrame(()=>$$('.track',root).forEach(arrows))};
function arrows(t){const r=t.parentElement,l=$('.l',r),x=$('.r',r);if(!l)return;l.disabled=t.scrollLeft<5;x.disabled=t.scrollLeft+t.clientWidth>=t.scrollWidth-5}
document.addEventListener('scroll',e=>{if(e.target.classList&&e.target.classList.contains('track'))arrows(e.target)},true);

/* ---------- recommendation engine: scores the catalog against your ratings ---------- */
function recommend(mood){
 const w={},au={};
 S.books.forEach(b=>{const s=b.shelf==='finished'?(b.rating!=null?b.rating-3:.5):b.shelf==='dnf'?-1.5:b.shelf==='reading'?.5:.25;
  b.tags.forEach(t=>w[t]=(w[t]||0)+s);au[b.a]=(au[b.a]||0)+s});
 Object.keys(S.liked).forEach(t=>w[t]=(w[t]||0)+.6*S.liked[t]);Object.keys(S.nope).forEach(t=>w[t]=(w[t]||0)-.8*S.nope[t]);
 const seen=new Set(S.books.map(b=>b.id).concat(S.dismissed));
 const src=S.books.filter(b=>(b.shelf==='finished'&&b.rating>=3.5)||b.shelf==='reading');
 return CAT.filter(c=>!seen.has(c.id)&&(!mood||c.tags.includes(mood))).map(c=>{
  const sc=c.tags.reduce((a,t)=>a+(w[t]||0),0)/Math.sqrt(c.tags.length)+2*(au[c.a]||0);
  let best=null,bv=-1,shared=[];
  src.forEach(b=>{const sh=b.tags.filter(t=>c.tags.includes(t));const v=sh.length*(b.rating!=null?b.rating-3:.5)+(b.a===c.a?5:0);if(v>bv){bv=v;best=b;shared=sh}});
  return{c,sc,why:why(c,best,shared)}}).sort((x,y)=>y.sc-x.sc)}

/* ---------- lanes: close matches, friends, stretch picks, something different ---------- */
const GENRES=new Set(['Romance','Fantasy','Science fiction','Memoir','Academic','Thriller','Informative','Literary','Historical','Mystery','Horror']);
const gOf=c=>c.tags.filter(t=>GENRES.has(t)),mOf=c=>c.tags.filter(t=>!GENRES.has(t));
function taste(){const g={},m={},tried=new Set();
 S.books.forEach(b=>{const s=b.shelf==='finished'?(b.rating!=null?b.rating-3:.5):b.shelf==='dnf'?-1.5:b.shelf==='reading'?.5:.25;
  b.tags.forEach(t=>{const o=GENRES.has(t)?g:m;o[t]=(o[t]||0)+s;if(GENRES.has(t))tried.add(t)})});
 Object.keys(S.liked).forEach(t=>{const o=GENRES.has(t)?g:m;o[t]=(o[t]||0)+.6*S.liked[t]});
 Object.keys(S.nope).forEach(t=>{const o=GENRES.has(t)?g:m;o[t]=(o[t]||0)-.8*S.nope[t]});
 return{g,m,tried}}
function lanes(mood){
 const{g,m,tried}=taste(),seen=new Set(S.books.map(b=>b.id).concat(S.dismissed)),used=new Set(),out=[];
 const bad=c=>c.tags.some(t=>(S.nope[t]||0)>=2);
 const take=(arr,n)=>{const r=arr.slice(0,n);r.forEach(x=>used.add(x.c.id));return r};
 const diverse=(arr,n,per)=>{const cnt={},r=[];for(const x of arr){const k=gOf(x.c)[0]||'x';if((cnt[k]||0)>=per)continue;cnt[k]=(cnt[k]||0)+1;r.push(x);if(r.length>=n)break}return r};
 const pool=CAT.filter(c=>!seen.has(c.id)&&(!mood||c.tags.includes(mood)));
 const fav=S.books.filter(b=>b.shelf==='finished'&&b.rating>=4).sort((a,b)=>b.rating-a.rating)[0];
 const anchor=mo=>S.books.filter(b=>b.shelf==='finished'&&b.rating>=3.5&&b.tags.includes(mo)).sort((a,b)=>b.rating-a.rating)[0];
 const SI=[];(cloud.user?(cloud.recs||[]):[]).forEach(r=>{const id=key(r.title,r.author);if(seen.has(id)||SI.some(x=>x.c.id===id)||(mood&&!(r.tags||[]).includes(mood)))return;const c=regCat(id,{t:r.title,a:r.author,tags:r.tags||[],pages:r.pages||0});SI.push({c,sc:0,why:`<b>${esc(r.from_name)}</b> recommends this${r.note?': \u201c'+esc(r.note)+'\u201d':'.'}`})});
 if(SI.length)out.push({k:'sent',title:'Sent to you by friends',sub:'Personal picks from people who know you.',items:take(SI,6)});
 const L1=take(recommend(mood).filter(r=>gOf(r.c).some(t=>g[t]>0)&&r.sc>0),6);
 if(L1.length)out.push({k:'close',title:fav?'Because you loved '+fav.t:'More of what you love',sub:'The closest matches to the books you rated highly.',items:L1});
 const fr=cloud.user?(cloud.friends||[]).filter(f=>f.status==='accepted'):[],fm={};
 fr.forEach(f=>(f.shared||[]).forEach(x=>{if(!(x.r>=4))return;const id=key(x.t,x.a);if(seen.has(id)||used.has(id))return;(fm[id]=fm[id]||{x,by:[]}).by.push({n:f.name,r:x.r})}));
 const FI=Object.keys(fm).filter(id=>!mood||(fm[id].x.tg||[]).includes(mood)).map(id=>{const v=fm[id],c=CATID[id]||{id,t:v.x.t,a:v.x.a,tags:v.x.tg||[],pages:v.x.p||0};CATID[id]=c;
  const n=v.by.map(b=>'<b>'+esc(b.n)+'</b>'),avg=v.by.reduce((a,b)=>a+b.r,0)/v.by.length;
  const why=v.by.length===1?`${n[0]} rated this ${v.by[0].r} out of 5.`:v.by.length===2?`${n[0]} and ${n[1]} both rated this highly.`:`${n[0]}, ${n[1]} and ${v.by.length-2} more friend${v.by.length>3?'s':''} rated this highly.`;
  return{c,sc:v.by.length*10+avg,why}}).sort((a,b)=>b.sc-a.sc);
 if(FI.length)out.push({k:'friends',title:'Friends loved these',sub:'Books your friends rated 4 stars or more that are not on your shelves yet.',items:take(FI,6)});
 const st=pool.filter(c=>!used.has(c.id)&&!bad(c)).map(c=>{const cg=gOf(c);if(!cg.length||cg.some(t=>g[t]>0))return null;const sh=mOf(c).filter(t=>m[t]>0);if(!sh.length)return null;
  const mo=sh.sort((a,b)=>m[b]-m[a])[0],b=anchor(mo);
  return{c,sc:sh.reduce((a,t)=>a+m[t],0),why:`New genre, familiar feel. You enjoy <b>${esc(mo.toLowerCase())}</b> reads${b?', like <b>'+esc(b.t)+'</b>':''}, and this one is ${esc(cg[0].toLowerCase())}.`}}).filter(Boolean).sort((x,y)=>y.sc-x.sc);
 const L2=take(diverse(st,4,1),4);
 if(L2.length)out.push({k:'stretch',title:'Stretch picks',sub:'A new genre with a feel you already love, so it is an easy step outside your usual.',items:L2});
 const day=Math.floor(Date.now()/864e5),hs=s=>[...s].reduce((a,ch)=>(a*31+ch.charCodeAt(0))>>>0,7);
 const df=pool.filter(c=>!used.has(c.id)&&!bad(c)).filter(c=>{const cg=gOf(c);return cg.length&&cg.every(t=>!tried.has(t))}).map(c=>({c,sc:(hs(c.id)+day)%1000,
  why:`A genre you have not tried yet: <b>${esc(gOf(c)[0].toLowerCase())}</b>. ${c.pages<=320?'At '+c.pages+' pages it is an easy first step.':'A good place to start exploring it.'}`})).map(x=>({...x,sc:x.sc+(L2.some(y=>gOf(y.c).includes(gOf(x.c)[0]))?0:1000)})).sort((x,y)=>y.sc-x.sc);
 const L3=take(diverse(df,5,1),5);
 if(L3.length)out.push({k:'different',title:'Something different',sub:'Genres you have not tried yet. Low pressure, one book each.',items:L3});
 return out}
function topPicks(){const ls=lanes(),r=[];for(let i=0;i<3&&r.length<6;i++)ls.forEach(l=>{if(l.items[i]&&r.length<6)r.push(l.items[i])});
 if(r.length<6){const ids=new Set(r.map(x=>x.c.id));recommend().forEach(x=>{if(r.length<6&&!ids.has(x.c.id))r.push(x)})}return r}
function why(c,b,sh){
 if(!b||(!sh.length&&b.a!==c.a))return `Popular with readers who like <b>${esc(c.tags[0].toLowerCase())}</b> stories.`;
 const rated=b.rating!=null;
 return `You ${rated?'rated':'are reading'} <b>${esc(b.t)}</b>${rated?' '+b.rating+' '+unit(method(b),b.rating):''}`+(b.a===c.a?' and this is by the same author.':`. Shared vibe: ${sh.slice(0,3).map(x=>esc(x.toLowerCase())).join(', ')}.`)}

/* ---------- navigation ---------- */
const main=$('#main'),logo=$('#logo'),tg=$('#tg'),dq=$('#dq'),bd=$('#bd'),fm=$('#fm');
let page=/^#help/.test(location.hash)?'help':'home',helpFrom='home';
const VIEWS={home:()=>vHome(),shelf:()=>vShelf(),discover:()=>vDiscover(),clubs:()=>vClubs(),stats:()=>vStats(),chall:()=>vChall(),profile:()=>vProfile(),help:()=>vHelp(),inbox:()=>vInbox(),notes:()=>vNotes(),friends:()=>vFriends(),custom:vCustom};
const WIDE={shelf:1,discover:1,clubs:1,stats:1};
const NOSRCH=new Set(['profile','help','inbox']);
function render(){ensureFab();document.body.dataset.pg=page;document.body.dataset.nav=S.nav==='classic'?'classic':'float';if(document.body.dataset.tk==='custom'){if(S.themeCustom)applyCustom();else theme('light')}renderAcct();document.body.dataset.new=hasNew()&&page!=='notes'?'1':'';document.body.dataset.freq=S.notif.friends&&(cloud.friends||[]).some(f=>f.status==='pending'&&f.incoming)?'1':'';refreshNotif();document.body.dataset.recs=onShelf('finished').length<GOAL_UNLOCK?'locked':'open';main.className=WIDE[page]?'wide':'home';const g=page==='help'?'':gate();document.body.dataset.gate=g?'1':'';const gs=(!g&&!NOSRCH.has(page))?`<div class="search${WIDE[page]?'':' flat'}"><input id="q" type="search" placeholder="Search any book or author" autocomplete="off" aria-label="Search books"><div class="results" id="results"></div></div>`:'';let body;try{body=g||VIEWS[page]()}catch(e){console.error('[Readers App] could not build '+page,e);body=`<div class="inner"><div class="card" style="max-width:560px;margin:24px auto"><b>Something went wrong opening this page.</b><p class="hint" style="margin:6px 0 10px">The rest of the app still works. If you can, tell Joe what you tapped just before this.</p><p class="hint" style="margin:0 0 10px;font-family:ui-monospace,monospace;font-size:12px">${esc(page+': '+((e&&e.message)||e))}</p><button class="btn pri" data-act="reload">Reload Readers App</button></div></div>`}
 main.innerHTML='<div class="page">'+gs+body+'</div>';if(page==='clubs')csCenter();lazy(main);if(!g&&!NOSRCH.has(page))wireSearch();if(page==='shelf'){shelfEdit=false;syncFoldAll()}}
const phone=()=>matchMedia('(max-width:700px),(hover:none) and (max-width:900px)').matches;
function go(p){if(p==='help'&&page!=='help')helpFrom=page;if(p!=='help'&&/^#help/.test(location.hash))history.replaceState(null,'',location.pathname+location.search);page=p;$$('.book').forEach(x=>x.classList.toggle('active',x.dataset.p===p||(p==='help'&&x.dataset.p==='profile')||(phone()&&(p==='stats'||p==='notes'||p==='friends'||p==='chall'||p==='inbox')&&x.dataset.p==='profile')));render();if(document.scrollingElement)document.scrollingElement.scrollTop=0}
$$('.book').forEach(b=>b.onclick=()=>{
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return go(b.dataset.p);
 $$('.book').forEach(x=>x.classList.remove('active'));b.classList.add('opening');
 setTimeout(()=>{b.classList.remove('opening');go(b.dataset.p)},280)});
function toast(m,undo){let t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';document.body.appendChild(t)}
 t.textContent=m;t.classList.toggle('act',!!undo);
 if(undo){const b=document.createElement('button');b.type='button';b.className='tundo';b.textContent='Undo';b.onclick=()=>{clearTimeout(t._h);t.classList.remove('show');undo()};t.appendChild(b)}
 t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),undo?6500:2400)}

/* ---------- shared pieces ---------- */
function coverBtn(b){const p=progress(b),k=method(b);
 const cap=b.shelf==='reading'?`<span class="dt">${p}% read</span>`:`${b.rating?`<span class="mini">${iconsRow(k,b.rating)}</span>`:''}<span class="dt">${b.shelf==='finished'?(b.fin?fmtD(b.fin):'Finished'):b.shelf==='dnf'?'Did not finish':b.started?'Started '+fmtD(b.started):''}</span>`;
 return `<div class="cw"><button class="cover" data-act="book" data-id="${esc(b.id)}" ${cvAttrs(b)} style="background:${col(b)}"><i>${esc(b.a)}</i><b>${esc(b.t)}</b>${b.shelf==='reading'?`<div class="prog"><span style="width:${p}%"></span></div>`:''}<div class="info"><strong>${esc(b.t)}</strong>${b.shelf==='reading'?`<span class="dt">${p}% read</span>`:''}${b.rating?`<span class="mini">${iconsRow(k,b.rating)}</span>`:''}${datesHTML(b)}</div></button><div class="cap">${cap}</div></div>`}
function rail(name,count,books,extra=''){const shut=!!(S.fold||{})[name];
 return `<section class="row${shut?' shut':''}"><h3><button type="button" class="fold" data-act="fold" data-k="${esc(name)}" aria-expanded="${!shut}"><svg class="chv" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg><span>${esc(name)}</span> <small>${count}</small></button>${extra}</h3>`+(shut?'':`<div class="rail"><button class="arrow l" aria-label="Scroll left" data-act="scroll" data-d="-1">‹</button><div class="track">${books.length?books.map(coverBtn).join(''):'<p class="hint">Nothing here yet.</p>'}</div><button class="arrow r" aria-label="Scroll right" data-act="scroll" data-d="1">›</button></div>`)+`</section>`}
const nb=n=>n+(n===1?' book':' books');
function recCard(r,actions=true){const c=r.c;return `<article class="rc"><button type="button" class="cv2 tapc" ${cvAttrs(c)} style="background-color:${col(c)}" data-act="prev" data-id="${esc(c.id)}" aria-label="About ${esc(c.t)}"></button><div><h4>${esc(c.t)}</h4><div class="sub">${esc(c.a)} · ${c.pages} pages</div><div class="why">${r.why}</div><div class="tags">${c.tags.slice(0,3).map(t=>`<span>${esc(t)}</span>`).join('')}</div>${actions?`<div class="acts"><button class="btn pri" data-act="rec-want" data-id="${esc(c.id)}">Want to Read</button><button class="btn" data-act="rec-no" data-id="${esc(c.id)}">Not for me</button></div>`:''}</div></article>`}
const meter=(n,of)=>`<div class="meter"><div class="bar"><i style="width:${Math.min(100,n/of*100)}%"></i></div><small>${n} of ${of} books logged</small></div>`;

/* ---------- HOME ---------- */
const HBLK=[['now','Currently reading','Pinned to the top'],['goal','Reading goal','Your books-per-year bar'],['chall','Challenges','Shows once you set one'],['recs','Picked for you','Your recommendations'],['clubs','Your clubs','Where everyone is in the book'],['invites','Club invites','Only shows when you have one'],['act','Friend activity','What friends have been reading'],['check','Setup checklist','Hides itself once finished']];
const MAINB=['now','goal','recs'];
const HT={tab:'today'};
const hOrd=()=>{const all=HBLK.map(x=>x[0]),u=S.home.ord.filter(k=>all.includes(k));return u.concat(all.filter(k=>!u.includes(k)))};
const hOn=k=>k==='now'||!S.home.off[k];
const clubOf=b=>b?CLS().find(c=>c.bookId===b.id):null;
const CLICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3.5 19c0-2.8 2.4-4.6 5.5-4.6s5.5 1.8 5.5 4.6"/><circle cx="17.2" cy="9.2" r="2.2"/><path d="M15 14.6c2.6-.3 5 1.3 5 4.4"/></svg>';
function clubChip(b){const c=clubOf(b);return c?`<span class="cchip"><span class="ci">${CLICON}</span>${esc(c.name)}</span>`:''}
/* ---------- epub reader: opens reader.html over the app, the book file stays on this phone ---------- */
const RDHAS=new Set(),RDOK=typeof indexedDB!=='undefined';
function rdDb(){return new Promise((res,rej)=>{const r=indexedDB.open('readers-epubs',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function rdLoad(){if(!RDOK)return;try{const d=await rdDb();const q=d.transaction('f').objectStore('f').getAllKeys();q.onsuccess=()=>{RDHAS.clear();(q.result||[]).forEach(k=>RDHAS.add(k));if(RDHAS.size)render()}}catch(e){}}
async function rdPut(id,file){const buf=await file.arrayBuffer();const d=await rdDb();await new Promise((res,rej)=>{const t=d.transaction('f','readwrite');t.objectStore('f').put({data:buf,title:file.name.replace(/\.epub$/i,''),size:file.size,added:Date.now()},id);t.oncomplete=res;t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)});RDHAS.add(id)}
async function rdDel(id){try{const d=await rdDb();await new Promise(res=>{const t=d.transaction('f','readwrite');t.objectStore('f').delete(id);t.oncomplete=res;t.onerror=res})}catch(e){}RDHAS.delete(id)}
const rdCan=b=>!!b&&RDHAS.has(b.id);
const rdCanFin=b=>!!(b&&b.chapters&&b.chapters.length&&b.cur<b.chapters.length&&!(pgMode()&&b.pages));
let RDRE='';
function rdOpen(id){const b=bk(id);if(!b||!rdCan(b)||document.getElementById('rdov'))return;RDRE=bd.open&&bd.dataset.id===id?id:'';if(bd.open)bd.close();
 const ov=document.createElement('div');ov.id='rdov';ov.style.cssText='position:fixed;inset:0;z-index:99999;background:#F5EFE1';
 const f=document.createElement('iframe');f.title='Reader';f.style.cssText='border:0;width:100%;height:100%;display:block';
 f.src='reader.html?id='+encodeURIComponent(id)+'&title='+encodeURIComponent(b.t)+'&fin='+(rdCanFin(b)?1:0);
 f.addEventListener('load',()=>{try{f.contentWindow.focus()}catch(e){}});ov.appendChild(f);document.body.appendChild(ov);document.documentElement.style.overflow='hidden'}
function rdPages(id,n){const b=bk(id);n=Math.round(+n);if(!b||!(n>0)||n>20000||b.pagesMan||b.pages===n)return;const old=b.pages;b.pages=n;b.pagesEpub=true;if(old&&b.pg!=null)b.pg=Math.round(b.pg/old*n);else if(b.pr)b.pg=Math.round(b.pr*n/100);save();RDPG=n}
let RDPG=0;
function rdProg(id,p){const b=bk(id);p=+p;if(!b||!(p>=0&&p<=1)||b.shelf==='finished'||b.shelf==='dnf')return;
 if(b.shelf==='want'&&p>0.01)setShelf(b,'reading');
 b.pr=Math.round(p*100);if(b.pages)b.pg=Math.min(b.pages,Math.floor(p*b.pages)+1);save()}
function rdClose(){const o=document.getElementById('rdov');if(o)o.remove();document.documentElement.style.overflow='';render();if(RDRE&&bk(RDRE)){const i=RDRE;RDRE='';openBook(i)}if(RDPG){toast('Page count set to '+RDPG+' from your epub');RDPG=0}}
function rdFinish(id){const b=bk(id);if(!b||!rdCanFin(b))return;if(clubOf(b))clubNext(id);else{setCh(b,b.cur+1);save();render()}
 const f=document.querySelector('#rdov iframe');if(f&&f.contentWindow)f.contentWindow.postMessage({t:'rd-canfin',v:rdCanFin(b)},location.origin)}
async function rdAttach(id,file){if(!/\.epub$/i.test(file.name)&&file.type!=='application/epub+zip')return toast('Only epub files for now');
 if(file.size>150*1024*1024)return toast('That file is over 150 MB');
 try{await rdPut(id,file)}catch(e){return toast('Not enough space on this phone to save that book')}
 rdOpen(id)}
window.addEventListener('message',e=>{if(e.origin!==location.origin||!e.data)return;const m=e.data;
 if(m.t==='rd-close')rdClose();else if(m.t==='rd-finish')rdFinish(m.id);else if(m.t==='rd-pages')rdPages(m.id,m.n);else if(m.t==='rd-prog')rdProg(m.id,m.p);
 else if(m.t==='rd-bad'){rdClose();rdDel(m.id).then(()=>{toast('That epub would not open. Copy protected books cannot be read here.');render()})}});
document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.rdfile){const f=t.files&&t.files[0];t.value='';if(f)rdAttach(t.dataset.rdfile,f)}});
function rdBlock(b){if(!RDOK||b.shelf==='finished')return '';
 return rdCan(b)?`<div class="fld rdbox"><span class="lbl2">Read in Readers App</span><div class="btnrow"><button type="button" class="btn pri" data-act="rdopen" data-id="${esc(b.id)}">Read in Readers App</button><button type="button" class="btn" data-act="rdrm" data-id="${esc(b.id)}">Remove epub</button></div><p class="hint" style="margin:6px 0 0">The book file stays on this phone. Readers App only saves your progress.</p></div>`
 :`<div class="fld rdbox"><span class="lbl2">Read in Readers App</span><label class="btn rdadd">Add an epub from this phone<input type="file" accept=".epub,application/epub+zip" data-rdfile="${esc(b.id)}" hidden></label><p class="hint" style="margin:6px 0 0">Optional. Choose an epub you own. It stays on this phone and never uploads. Copy protected books will not open.</p></div>`}
function heroCmp(r){const n=r.chapters&&r.chapters.length,c=r.cur,line=S.home.d==='lines';
 const ticks=n&&!line?`<div class="ticks sm">${r.chapters.map((_,i)=>`<span class="${i<c?'done':i===c?'cur':''}"></span>`).join('')}</div>`
  :`<div class="bar sm"><i style="width:${progress(r)}%"></i></div>`;
 const cb=clubOf(r);
 let sub=pgMode()&&r.pages?`Page ${r.pg||0} of ${r.pages}`:n?`Chapter ${Math.min(c+1,n)} of ${n}`:`${progress(r)}% read`;
 if(line&&cb)sub+=' \u00b7 '+esc(cb.name);
 const act=pgMode()&&r.pages?(r.pg>=r.pages?['finish','Mark as finished']:null):n&&c<n?['nextch','Finished chapter']:['finish','Mark as finished'];
 return `<section class="now cmp${line?' line':''}"><div class="cv" ${cvAttrs(r)}></div><div class="nb"><div class="lbl">Currently reading</div><h2>${esc(r.t)}</h2><p class="by">${esc(r.a)} · ${sub}</p>${clubChip(r)}${ticks}<div class="cact">${rdCan(r)?`<button class="btn pri rdgo" data-act="rdopen" data-id="${esc(r.id)}">Continue reading</button>`:''}${act?`<button class="btn${rdCan(r)?'':' pri'}" data-act="${act[0]}" data-id="${esc(r.id)}">${esc(act[1])}</button>`:''}<button class="btn mor" data-act="book" data-id="${esc(r.id)}" aria-label="More for ${esc(r.t)}">\u22ef</button></div></div></section>`}
function heroRoomy(r){const n=r.chapters&&r.chapters.length,c=r.cur;
 return `<section class="now"><div class="cv" ${cvAttrs(r)}></div><div><div class="lbl">Currently reading</div><h2>${esc(r.t)}</h2><p class="by">${esc(r.a)}</p>${clubChip(r)}`+
  (pgMode()&&r.pages?`<div class="chap">Page ${r.pg||0} of ${r.pages}<small>${progress(r)}% read${n&&c<n?' · chapter '+(c+1)+' of '+n:''}</small></div><div class="bar" style="max-width:420px;margin:12px 0"><i style="width:${progress(r)}%;background:var(--page-orange);display:block;height:100%"></i></div><div class="pgform"><label>Now on page <input type="number" inputmode="numeric" min="0" max="${r.pages}" value="${r.pg||0}" aria-label="Current page"></label><button class="btn pri" data-act="setpg" data-id="${esc(r.id)}">Update page</button></div>`
   :n?`<div class="chap">${c<n?'Chapter '+(c+1)+' of '+n:'Ready to mark as finished'}${r.chapters[c]?'<small>'+esc(r.chapters[c])+'</small>':''}</div><div class="ticks">${r.chapters.map((_,i)=>`<span class="${i<c?'done':i===c?'cur':''}"></span>`).join('')}</div>`
   :`<div class="chap">${progress(r)}% read</div><div class="bar" style="max-width:420px;margin:12px 0"><i style="width:${progress(r)}%;background:var(--page-orange);display:block;height:100%"></i></div>`)+
  `<div class="btnrow">${rdCan(r)?`<button class="btn pri" data-act="rdopen" data-id="${esc(r.id)}">Continue reading</button>`:''}${pgMode()&&r.pages?(r.pg>=r.pages?`<button class="btn pri" data-act="finish" data-id="${esc(r.id)}">Mark as finished</button>`:''):n&&c<n?`<button class="btn pri" data-act="nextch" data-id="${esc(r.id)}">Finished this chapter</button>`:`<button class="btn pri" data-act="finish" data-id="${esc(r.id)}">Mark as finished</button>`}<button class="btn" data-act="note" data-id="${esc(r.id)}">Add a note</button><button class="btn" data-act="book" data-id="${esc(r.id)}">Details</button></div></div></section>`}
const HF={f:'all'};
function clubStat(b,c){const lead=Math.max(0,...(c.members||[]).map(m=>+m.ch||0)),gap=lead-(b.cur||0);
 if(gap>0)return['late',gap+' chapter'+(gap===1?'':'s')+' behind the club'];return gap===0?['even','Even with the club']:['ahead','Ahead of the club']}
const RING={c:36,r:29,C:2*Math.PI*29};
const setPct=(b,p)=>{const o=stkSnap(b);p=Math.max(0,Math.min(100,Math.round(+p||0)));b.pr=p;if(b.pages)b.pg=Math.round(p/100*b.pages);if(b.chapters)b.cur=Math.min(b.chapters.length,Math.floor(p/100*b.chapters.length));stkBump(b,o)};
function ringSpec(b){const n=b.chapters&&b.chapters.length,pg=progress(b);
 if(pgMode()&&b.pages)return{kind:'pg',sub:'Page '+(b.pg||0)+' of '+b.pages,bub:'Page '+(b.pg||0),add:[10,25,50]};
 if(n&&!b.pages)return{kind:'ch',sub:'Chapter '+Math.min(b.cur+1,n)+' of '+n,bub:b.cur>=n?'Finished':'Chapter '+Math.min(b.cur+1,n),add:null};
 return{kind:'pct',sub:pg+'% read',bub:pg+'%',add:[10,25]}}
function ringApply(b,f){const sp=ringSpec(b);f=Math.max(0,Math.min(1,f));
 if(sp.kind==='pg')setPg(b,f*b.pages);else if(sp.kind==='ch')setCh(b,Math.round(f*b.chapters.length));else setPct(b,f*100)}
function ringHTML(b,sp){const f=Math.max(0,Math.min(1,progress(b)/100)),a=f*2*Math.PI-Math.PI/2,p=progress(b);
 return `<div class="ring" data-id="${esc(b.id)}" role="slider" tabindex="0" aria-label="Progress for ${esc(b.t)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p}" aria-valuetext="${esc(sp.sub)}"><span class="bub"></span><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="29" class="tr"/><circle cx="36" cy="36" r="29" class="ar" transform="rotate(-90 36 36)" stroke-dasharray="${RING.C.toFixed(2)}" stroke-dashoffset="${(RING.C*(1-f)).toFixed(2)}"/><circle class="kn" r="6.5" cx="${(RING.c+RING.r*Math.cos(a)).toFixed(2)}" cy="${(RING.c+RING.r*Math.sin(a)).toFixed(2)}"/></svg><span class="rcn">${p}<small>%</small></span></div>`}
function ringPaint(el,b){const sp=ringSpec(b),p=progress(b),f=Math.max(0,Math.min(1,p/100)),a=f*2*Math.PI-Math.PI/2;
 const ar=$('.ar',el),kn=$('.kn',el);ar.setAttribute('stroke-dashoffset',(RING.C*(1-f)).toFixed(2));kn.setAttribute('cx',(RING.c+RING.r*Math.cos(a)).toFixed(2));kn.setAttribute('cy',(RING.c+RING.r*Math.sin(a)).toFixed(2));
 $('.rcn',el).innerHTML=p+'<small>%</small>';$('.bub',el).textContent=sp.bub;el.setAttribute('aria-valuenow',p);el.setAttribute('aria-valuetext',sp.sub);
 const row=el.closest('.rrow'),s=row&&$('.rsub',row);if(s)s.textContent=sp.sub}
let RD=null;
function ringFrac(el,e,prev){const x=e.clientX-RD.cx,y=e.clientY-RD.cy;let a=Math.atan2(y,x)+Math.PI/2;if(a<0)a+=2*Math.PI;let f=a/(2*Math.PI);if(prev>.85&&f<.15)f=1;if(prev<.15&&f>.85)f=0;return f}
document.addEventListener('pointerdown',e=>{const el=e.target.closest&&e.target.closest('.ring');if(!el)return;const b=bk(el.dataset.id);if(!b)return;
 const q=el.getBoundingClientRect();RD={el,b,cx:q.left+q.width/2,cy:q.top+q.height/2,x:e.clientX,y:e.clientY,on:false,pid:e.pointerId,was:progress(b)};try{el.setPointerCapture(e.pointerId)}catch(x){}});
document.addEventListener('pointermove',e=>{if(!RD||e.pointerId!==RD.pid)return;
 if(!RD.on){if(Math.hypot(e.clientX-RD.x,e.clientY-RD.y)<4)return;RD.on=true;RD.el.classList.add('act');RD.el.querySelector('.bub').classList.add('show')}
 const f=ringFrac(RD.el,e,progress(RD.b)/100);ringApply(RD.b,f);ringPaint(RD.el,RD.b)});
function ringEnd(e){if(!RD||(e&&e.pointerId!==RD.pid))return;const{el,b,on,was}=RD;RD=null;el.classList.remove('act');el.querySelector('.bub').classList.remove('show');if(!on)return;save();const p=progress(b);
 if((p>=100)!==(was>=100))render();else toast(ringSpec(b).sub+(p>=100?'':' saved'))}
document.addEventListener('pointerup',ringEnd);document.addEventListener('pointercancel',ringEnd);
document.addEventListener('keydown',e=>{const el=e.target.closest&&e.target.closest('.ring');if(!el)return;const b=bk(el.dataset.id);if(!b)return;
 const k=e.key,sp=ringSpec(b),stp=sp.kind==='ch'?1/b.chapters.length:sp.kind==='pg'?1/b.pages:.01,cur=progress(b)/100;let f=null;
 if(k==='ArrowRight'||k==='ArrowUp')f=cur+stp;else if(k==='ArrowLeft'||k==='ArrowDown')f=cur-stp;else if(k==='PageUp')f=cur+.1;else if(k==='PageDown')f=cur-.1;else if(k==='Home')f=0;else if(k==='End')f=1;
 if(f===null)return;e.preventDefault();const was=progress(b);ringApply(b,f);ringPaint(el,b);save();if((progress(b)>=100)!==(was>=100))render()});
/* Google sign in inside the Android app (Capacitor plugin). The web client ID is public, not a secret. */
const GOOGLE_WEB_CLIENT_ID='PASTE_WEB_CLIENT_ID.apps.googleusercontent.com';
const nativeGoogle=()=>{const c=window.Capacitor;return !!(c&&c.isNativePlatform&&c.isNativePlatform()&&c.Plugins&&c.Plugins.SocialLogin&&!GOOGLE_WEB_CLIENT_ID.startsWith('PASTE'))};
let sgInit=false;
async function nativeGoogleSignIn(){const SL=window.Capacitor.Plugins.SocialLogin;
 if(!sgInit){await SL.initialize({google:{webClientId:GOOGLE_WEB_CLIENT_ID}});sgInit=true}
 const r=await SL.login({provider:'google',options:{}});const t=r&&r.result&&r.result.idToken;if(!t)throw new Error('no token');
 const {error}=await cloud.sb.auth.signInWithIdToken({provider:'google',token:t});if(error)throw error}
function readList(list){if(!list.length)return '';
 const cl=list.filter(clubOf),so=list.filter(b=>!clubOf(b)),both=cl.length&&so.length;
 if(!both)HF.f='all';
 const shown=HF.f==='clubs'?cl:HF.f==='solo'?so:list;
 const chip=(k,t,n)=>`<button type="button" class="hfc${HF.f===k?' on':''}" data-act="hfilter" data-v="${k}" aria-pressed="${HF.f===k}">${t} (${n})</button>`;
 const chips=both?`<div class="hfs" role="group" aria-label="Filter books">${chip('all','All',list.length)}${chip('clubs','Clubs',cl.length)}${chip('solo','Solo',so.length)}</div>`:'';
 const row=b=>{const n=b.chapters&&b.chapters.length,c=b.cur,cb=clubOf(b),fin=n&&c<n&&!(pgMode()&&b.pages),pg=progress(b),sp=ringSpec(b),done=pg>=100&&b.shelf!=='finished';
  const st=cb?clubStat(b,cb):['solo','No club'];
  const chips=false&&!done&&sp.add?`<div class="rchips" role="group" aria-label="Add progress">${sp.add.map(v=>`<button type="button" class="rchip" data-act="ringadd" data-id="${esc(b.id)}" data-n="${v}" aria-label="Add ${v} ${sp.kind==='pg'?'pages':'percent'}">+${v}${sp.kind==='pg'?'':'%'}</button>`).join('')}</div>`:'';
  const acts=(rdCan(b)?`<button type="button" class="btn pri alf" data-act="rdopen" data-id="${esc(b.id)}">Continue reading</button>`:'')+(done?`<button type="button" class="btn pri alf" data-act="finish" data-id="${esc(b.id)}">Mark as finished</button>`:fin?`<button type="button" class="btn alf" data-act="nextch" data-id="${esc(b.id)}">Finished chapter</button>`:'');
  return `<div class="rrow ${cb?'club':'solo'}"><div class="rtop"><button type="button" class="alm" data-act="book" data-id="${esc(b.id)}"><span class="cv3" ${cvAttrs(b)} style="background-color:${col(b)}"></span><span class="alt"><b>${esc(b.t)}</b><small>${cb?esc(cb.name):'On my own'} · <span class="rsub">${esc(sp.sub)}</span></small><span class="rst ${st[0]}">${esc(st[1])}</span></span></button>${ringHTML(b,sp)}</div>${chips||acts?`<div class="ralf">${chips}${acts}</div>`:''}</div>`};
 return `<section class="rlist">${chips}${shown.slice(0,8).map(row).join('')}</section>`}
function alsoRows(rest){if(!rest.length)return '';
 const row=b=>{const n=b.chapters&&b.chapters.length,c=b.cur,fin=n&&c<n&&!(pgMode()&&b.pages),sub=fin?'Chapter '+(c+1)+' of '+n:progress(b)+'%';
  return `<div class="alr"><button type="button" class="alm" data-act="book" data-id="${esc(b.id)}"><span class="cv3" ${cvAttrs(b)} style="background-color:${col(b)}"></span><span class="alt"><b>${esc(b.t)}</b><small>${sub} \u00b7 ${clubOf(b)?esc(clubOf(b).name):'on your own'}</small></span>${fin?'':'<span class="chev" aria-hidden="true">\u203a</span>'}</button>${fin?`<button type="button" class="btn alf" data-act="nextch" data-id="${esc(b.id)}">Finished chapter</button>`:''}</div>`};
 const club=rest.filter(clubOf),solo=rest.filter(b=>!clubOf(b));
 if(club.length&&solo.length)return `<div class="alsor"><p class="grp">WITH A CLUB</p>${club.slice(0,3).map(row).join('')}<p class="grp">ON YOUR OWN</p>${solo.slice(0,3).map(row).join('')}</div>`;
 return `<div class="alsor">${rest.slice(0,3).map(row).join('')}</div>`}
function clubsStrip(){const cs=CLS();if(!cs.length)return '';
 return `<div class="cstrip"><p class="grp">YOUR CLUBS</p>${cs.slice(0,3).map(c=>{const b=bk(c.bookId),n=b&&b.chapters?b.chapters.length:0;return `<button type="button" class="alr" data-act="goclub" data-id="${esc(c.id)}"><span class="cbar"></span><span class="alt"><b>${esc(c.name)}</b><small>${b?esc(b.t)+(n?' · chapter '+Math.min(nn(b.cur)+1,n)+' of '+n:''):'No book chosen yet'}</small></span><span class="chev" aria-hidden="true">\u203a</span></button>`}).join('')}</div>`}
function vCustom(){const ord=hOrd();
 const seg=['roomy','Roomy','compact','Compact','lines','Lines'];
 return `<div class="inner"><button class="lnk" data-go="profile" style="margin-bottom:10px">\u2190 Profile</button>
 <h2 class="pt">Customize Home</h2><p class="hint" style="margin:0 0 18px">Move things up or down, and turn off what you never look at.</p>
 <section class="card sec"><h3 class="ct">Card size</h3><div class="seg" role="group" aria-label="Card size">${[0,2,4].map(i=>`<button type="button" class="${S.home.d===seg[i]?'on':''}" data-act="hd" data-v="${seg[i]}" aria-pressed="${S.home.d===seg[i]}">${seg[i+1]}</button>`).join('')}</div>
 <p class="hint" style="margin:10px 0 0">${S.home.d==='roomy'?'Big cover, every button on show.':S.home.d==='compact'?'A third of the height, with the main action kept.':'One line per book. Most on screen, least to look at.'}</p></section>
 <section class="card sec"><h3 class="ct">What Home shows</h3><ul class="hlist">${ord.map((k,i)=>{const m=HBLK.find(x=>x[0]===k),on=hOn(k),fix=k==='now';
  return `<li class="${on?'':'off'}"><span class="hm"><b>${esc(m[1])}</b><small>${fix?'Pinned to the top':esc(m[2])}</small></span>
  <span class="hb"><button class="ar" data-act="hmv" data-k="${esc(k)}" data-d="-1" ${i===0?'disabled':''} aria-label="Move ${esc(m[1])} up">\u2191</button><button class="ar" data-act="hmv" data-k="${esc(k)}" data-d="1" ${i===ord.length-1?'disabled':''} aria-label="Move ${esc(m[1])} down">\u2193</button>
  ${fix?'<span class="fixl">Always on</span>':`<button type="button" class="sw ${on?'on':''}" data-act="htg" data-k="${esc(k)}" role="switch" aria-checked="${on}" aria-label="Show ${esc(m[1])} on Home"><i></i></button>`}</span></li>`}).join('')}</ul>
 <p class="hint" style="margin:12px 0 0">${cloud.user?'Saved to your account, so Home matches on every device.':'Saved on this device. Sign in to carry it across.'}</p></section>
 <div class="btnrow"><button class="btn" data-act="hreset">Reset to default</button></div></div>`}
function nookScene(){
 if(document.body.dataset.skin!=='nook')return '';
 const cols=['#8B3A2B','#C98B3C','#4F6B3A','#A8643A','#6B4A38','#B5472A','#D9A441','#5A7A55','#7A3E2B','#C0612B'];let sd=5;const rnd=()=>(sd=(sd*9301+49297)%233280)/233280;
 let shelf='';[62,118,174].forEach(y0=>{let x=4;while(x<150){const w=5+Math.floor(rnd()*5),h=34+Math.floor(rnd()*17);shelf+=`<rect x="${x}" y="${y0+52-h}" width="${w}" height="${h}" rx="1" fill="${cols[Math.floor(rnd()*10)]}"/>`;x+=w+1}shelf+=`<rect x="0" y="${y0+52}" width="154" height="4" fill="#5A3A24"/>`});
 const lf=(x,y,r,c)=>`<ellipse cx="${x}" cy="${y}" rx="9" ry="4.5" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`;
 const plants=[lf(204,128,-50,'#6E9150'),lf(210,120,-10,'#7FA25E'),lf(218,126,40,'#5A7A3F'),lf(262,126,-40,'#7FA25E'),lf(270,118,10,'#6E9150'),lf(278,127,50,'#5A7A3F')].join('');
 const vine='<g class="nk-vine"><path d="M196 36 C190 60 202 80 194 104 M214 30 C210 50 220 68 214 88" stroke="#5A7A3F" stroke-width="2" fill="none"/>'+[[194,52,20,'#6E9150'],[198,76,-25,'#7FA25E'],[196,98,20,'#5A7A3F'],[212,46,-20,'#7FA25E'],[216,66,25,'#6E9150']].map(a=>lf(...a)).join('')+'</g>';
 let fr='';for(let x=168;x<192;x+=4)fr+=`<line x1="${x}" y1="236" x2="${x}" y2="243" stroke="#D9A441" stroke-width="1.5"/>`;
 const nm=((S.profile&&S.profile.name)||'').trim().split(/\s+/)[0];
 return `<section class="nookhero" aria-label="A cozy reading nook"><svg viewBox="0 22 390 278" preserveAspectRatio="xMidYMid meet" role="img" aria-hidden="true"><defs><linearGradient id="nkwl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9B0"/><stop offset="1" stop-color="#F7B955"/></linearGradient><radialGradient id="nkwg"><stop offset="0" stop-color="#FFC46A" stop-opacity=".55"/><stop offset="1" stop-color="#FFC46A" stop-opacity="0"/></radialGradient><linearGradient id="nkfl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A2F1D"/><stop offset="1" stop-color="#2A1A10"/></linearGradient><filter id="nkb"><feGaussianBlur stdDeviation="2.5"/></filter></defs>
<rect y="0" width="390" height="300" fill="#2B1B12"/><g opacity=".55">${shelf}</g>
<g class="nk-glow"><circle cx="235" cy="110" r="120" fill="url(#nkwg)"/><path d="M180 152 V84 A55 55 0 0 1 290 84 V152 Z" fill="url(#nkwl)" stroke="#7A4B2A" stroke-width="5"/></g>
<path d="M235 29 V152 M180 98 H290 M180 128 H290" stroke="#7A4B2A" stroke-width="4"/><rect x="170" y="152" width="130" height="8" rx="2" fill="#7A4B2A"/>
<rect x="196" y="136" width="26" height="16" rx="3" fill="#B5683A"/><rect x="258" y="136" width="26" height="16" rx="3" fill="#B5683A"/>${plants}${vine}
<rect y="236" width="390" height="64" fill="url(#nkfl)"/><ellipse cx="170" cy="268" rx="150" ry="17" fill="#8A3A2B"/><ellipse cx="170" cy="268" rx="128" ry="12" fill="none" stroke="#D9A441" stroke-width="2" stroke-dasharray="6 5" opacity=".7"/>
<rect x="74" y="168" width="104" height="72" rx="28" fill="#B5472A"/><rect x="66" y="206" width="120" height="30" rx="12" fill="#C9642F"/><rect x="58" y="190" width="28" height="52" rx="13" fill="#A63F22"/><rect x="166" y="190" width="28" height="52" rx="13" fill="#A63F22"/><rect x="64" y="238" width="6" height="8" fill="#3A2417"/><rect x="182" y="238" width="6" height="8" fill="#3A2417"/>
<rect x="96" y="186" width="34" height="34" rx="9" fill="#F0DDB8" transform="rotate(-12 113 203)"/><path d="M164 190 Q190 188 192 214 L200 236 L162 236 Q166 214 158 196Z" fill="#D9A441"/>${fr}
<ellipse cx="238" cy="226" rx="22" ry="5" fill="#6B4A32"/><rect x="236" y="226" width="4" height="26" fill="#5A3A24"/><ellipse cx="238" cy="252" rx="13" ry="3.5" fill="#5A3A24"/><rect x="228" y="212" width="16" height="14" rx="4" fill="#EAD3A6"/><path d="M244 216 q7 0 5 6 q-2 3 -5 2" stroke="#EAD3A6" stroke-width="2.5" fill="none"/>
<ellipse class="nk-steam" cx="234" cy="206" rx="2.6" ry="7" fill="#FFEBC8" filter="url(#nkb)"/><ellipse class="nk-steam s2" cx="241" cy="206" rx="2.6" ry="7" fill="#FFEBC8" filter="url(#nkb)"/>
<rect x="326" y="118" width="4" height="128" fill="#5A3A24"/><ellipse cx="328" cy="248" rx="16" ry="4" fill="#5A3A24"/><path d="M310 118 L346 118 L352 92 L304 92Z" fill="#F4DDA0"/><g class="nk-lamp"><ellipse cx="328" cy="150" rx="70" ry="90" fill="url(#nkwg)"/></g>
<rect x="14" y="236" width="48" height="8" fill="#6B4A38"/><rect x="18" y="228" width="42" height="8" fill="#4F6B3A"/><rect x="12" y="220" width="46" height="8" fill="#B5472A"/><rect x="16" y="212" width="40" height="8" fill="#D9A441"/>
<g transform="translate(350 232)"><path d="M0 4 h22 l-3 18 h-16z" fill="#B5683A"/><ellipse cx="11" cy="-4" rx="9" ry="5" fill="#6E9150"/><ellipse cx="4" cy="-9" rx="6" ry="4" fill="#7FA25E"/><ellipse cx="17" cy="-9" rx="6" ry="4" fill="#5A7A3F"/></g></svg><div class="nkhi">${nm?'Settle in, '+esc(nm)+'.':'Settle in.'}</div></section>`}
function vHome(){
 const rd=onShelf('reading'),r=rd.find(b=>b.chapters)||rd[0],rest=rd.filter(b=>b!==r);
 const roomy=S.home.d==='roomy';
 const hero=r?(roomy?heroRoomy(r)+readList(rest):readList(rd))
  :`<section class="card"><h3 style="margin:0 0 6px;font:700 22px Space Grotesk,system-ui,sans-serif">Nothing in progress</h3><p style="margin:0 0 14px">Pick something from Want to Read and start a new chapter.</p><button class="btn pri" data-go="shelf">Open My Shelf</button></section>`;
 const fy=finYear().length,done=onShelf('finished').length,recs=topPicks();
 const goal=roomy?`<section class="goalbar"><div><b>${fy} of ${S.goal}</b> books finished in ${YEAR}</div><div class="bar"><i style="width:${Math.min(100,fy/S.goal*100)}%;background:var(--page-green);display:block;height:100%"></i></div><button class="lnk" data-go="stats">See stats</button></section>`:`<section class="goalbar slim"><div class="gt"><b>${fy} of ${S.goal}</b> in ${YEAR}</div><div class="bar"><i style="width:${Math.min(100,fy/S.goal*100)}%;background:var(--page-green);display:block;height:100%"></i></div><button class="lnk" data-go="stats">Stats</button></section>`;
 const LOCK='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
 const rail=(!roomy&&done>=GOAL_UNLOCK&&recs.length)?`<section class="rrail"><div class="rh"><b>PICKED FOR YOU</b><button class="lnk" data-act="openq">See all</button></div><div class="rr">${recs.slice(0,6).map(x=>`<button type="button" class="ri" data-act="prev" data-id="${esc(x.c.id)}"><span class="cvr" ${cvAttrs(x.c)} style="background-color:${col(x.c)}"></span><b>${esc(x.c.t)}</b></button>`).join('')}</div></section>`:'';
 const rc=rail||(done<GOAL_UNLOCK?`<section class="recs locked"><div class="rl"><h3><span class="lk">${LOCK}</span>Recommendations unlock at ${GOAL_UNLOCK} books</h3><p>Readers App learns your taste from the books you finish and rate. ${GOAL_UNLOCK-done===1?'Just 1 more to go.':(GOAL_UNLOCK-done)+' more to go.'} Nothing here is sponsored.</p>${meter(done,GOAL_UNLOCK).replace('books logged','finished books')}</div><div class="btnrow" style="margin:0"><button class="btn pri" data-go="shelf">Add books</button></div></section>`
 :`<section class="recs"><div><h3>Your recommendations are ready</h3><p>${Math.min(6,recs.length)} books picked from the ${done} you have finished. Go through them one at a time.</p></div><div style="display:flex;align-items:center;gap:18px"><div class="stack">${recs.slice(0,4).map(x=>`<div ${cvAttrs(x.c)}></div>`).join('')}</div><button class="btn pri" data-act="openq">See recommendations</button></div></section>`);
 const B={now:hero,goal,chall:challStrip(),recs:rc,clubs:clubsStrip(),invites:invitesCard(),check:checklist(),act:actCard()};
 const HTABS=[['today','Today',['now','goal','check'],'Nothing here yet. Your reading progress and goal show up here once you add a book.'],['disc','Discover',['recs','chall'],'Nothing here yet. Finish a few books and picks for you will appear, and challenges show once you set one.'],['comm','Community',['clubs','invites','act'],'Nothing here yet. Join a club or add a friend and they will show up here.']];
 if(!HTABS.some(t=>t[0]===HT.tab))HT.tab='today';
 const cur=HTABS.find(t=>t[0]===HT.tab),all=hOrd().filter(k=>hOn(k)&&B[k]),ord=all.filter(k=>cur[2].includes(k));
 const wrap=k=>`<div class="hblk" style="order:${ord.indexOf(k)}">${B[k]}</div>`;
 const wide=HT.tab==='comm';
 const main=ord.filter(k=>wide||MAINB.includes(k)).map(wrap).join('');
 const side=wide?'':ord.filter(k=>!MAINB.includes(k)).map(wrap).join('');
 const nudge=HT.tab==='comm'?`<div class="hblk" style="order:99">${nudgeCard()}</div>`:'';
 const empty=!ord.length&&!nudgeCard()||(!ord.length&&HT.tab!=='comm')?`<section class="card hempty"><p style="margin:0 0 10px">${cur[3]}</p><button class="btn" data-go="custom">Customize Home</button></section>`:'';
 const dot=B.invites&&hOn('invites')?'<i class="tdot" aria-label="New invites"></i>':'';
 const ns=side?'':' hnoside',tabs=`<div class="btabs htabs${ns}" role="tablist">${HTABS.map(t=>`<button type="button" role="tab" class="btab${HT.tab===t[0]?' on':''}" data-act="htab" data-t="${t[0]}" aria-selected="${HT.tab===t[0]}">${t[1]}${t[0]==='comm'?dot:''}</button>`).join('')}</div>`;
 return `${nookScene()}${helpCard()}${tabs}<div class="hgrid${ns}"><div class="hmain">${HT.tab==='comm'?inviteBanner():''}${main}${empty}${nudge}</div><aside class="hside">${side}</aside></div>`}
let QR=[],qi=0;
function renderQ(){
 if(qi>=QR.length){dq.innerHTML='<div class="dqend"><h4 style="font:700 26px Space Grotesk,system-ui,sans-serif;margin:0 0 8px">That is your queue for now</h4><p style="color:var(--page-sub)">Finish another book and Readers App will build a new one.</p><button class="btn pri" data-act="close-dlg">Done</button></div>';return}
 const x=QR[qi],c=x.c;
 dq.innerHTML=`<div class="dq"><div class="big" ${cvAttrs(c)} style="background-color:${col(c)}"></div><div><div class="count">Recommendation ${qi+1} of ${QR.length}</div><h4>${esc(c.t)}</h4><div style="color:var(--page-sub)">${esc(c.a)}</div><div class="why">${x.why}</div><div class="tags">${c.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div><div class="acts"><button class="btn pri" data-q="want">Add to Want to Read</button><button class="btn" data-q="read">Already read</button><button class="btn" data-q="no">Not for me</button></div></div></div><div class="dqfoot"><div class="dots">${QR.map((_,i)=>`<i class="${i===qi?'on':''}"></i>`).join('')}</div><div style="display:flex;gap:8px"><button class="btn" data-act="close-dlg">Close</button><button class="btn" data-q="skip">Next</button></div></div>`;lazy(dq)}
function queueAct(a){const c=QR[qi].c;
 if(a==='want'){addBook(c,'want');toast('Added '+c.t+' to Want to Read')}
 if(a==='read'){const b=addBook(c,'finished');if(b.shelf!=='finished')setShelf(b,'finished');b.fin=null;toast('Added to Finished. Set a rating and date from My Shelf.')}
 if(a==='no'){S.dismissed.push(c.id);save();toast('Thanks. Fewer books like this one.')}
 qi++;renderQ()}

/* ---------- SHELF ---------- */
const SORTS=[['recent','Recently added'],['rating','Top rated overall'],...CATS.map(([c,l])=>[c,'Top for '+l.toLowerCase()]),['title','Title A to Z'],['author','Author A to Z']];
const metric=(b,m)=>m==='rating'?b.rating:(b.cats||{})[m];
function sorted(list){const m=S.sort;if(m==='title')return list.slice().sort((a,b)=>a.t.localeCompare(b.t));if(m==='author')return list.slice().sort((a,b)=>a.a.localeCompare(b.a));
 if(m==='recent')return list;return list.slice().sort((a,b)=>(metric(b,m)||-1)-(metric(a,m)||-1))}
let shelfEdit=false,shelfKeys=[];
function orderItems(items){const o=S.order||[],by=new Map(items.map(x=>[x.k,x]));const first=o.filter(k=>by.has(k)).map(k=>by.get(k)),rest=items.filter(x=>!o.includes(x.k));return first.concat(rest)}
function railsHTML(){
 const fin=onShelf('finished').sort(byFin),fy=fin.filter(b=>b.fin&&b.fin.startsWith(YEAR));
 const m=['rating',...CATS.map(c=>c[0])].includes(S.sort)?S.sort:'rating',top=S.books.filter(b=>metric(b,m)).sort((a,b)=>metric(b,m)-metric(a,b)).slice(0,10);
 const items=[],add=(name,count,books)=>items.push({k:name,count,html:rail(name,count,books)});
 if(top.length)add('Top ranked',m==='rating'?'by overall rating':'by '+(CATS.find(c=>c[0]===m)||[0,m])[1].toLowerCase(),top);
 add(SH.reading,nb(onShelf('reading').length),sorted(onShelf('reading')));add(SH.want,nb(onShelf('want').length),sorted(onShelf('want')));
 add('Finished in '+YEAR,nb(fy.length),sorted(fy));
 if(fin.length>fy.length)add('Finished earlier or undated',nb(fin.length-fy.length),sorted(fin.filter(b=>!fy.includes(b))));
 S.custom.forEach(n=>{const l=S.books.filter(b=>b.custom.includes(n));items.push({k:n,count:'',html:rail(n,'Custom shelf · '+nb(l.length),sorted(l),`<button type="button" class="delsh" data-act="delshelf" data-k="${esc(n)}" aria-label="Delete shelf ${esc(n)}" title="Delete shelf"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/></svg></button>`)})});
 add(SH.dnf,nb(onShelf('dnf').length),sorted(onShelf('dnf')));
 const ord=orderItems(items);shelfKeys=ord.map(x=>x.k);
 if(!shelfEdit)return ord.map(x=>x.html).join('');
 return `<div class="inner"><p class="hint" style="margin:0 0 12px">Use the arrows or drag a shelf to change the order. Your choice is saved.</p><div class="ordlist">${ord.map((x,i)=>`<div class="ord" draggable="true" data-k="${esc(x.k)}"><span class="grip" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg></span><span class="on"><b>${esc(x.k)}</b><small>${esc(x.count)}</small></span><button class="btn mv" data-act="mv" data-k="${esc(x.k)}" data-d="-1" aria-label="Move ${esc(x.k)} up"${i===0?' disabled':''}>↑</button><button class="btn mv" data-act="mv" data-k="${esc(x.k)}" data-d="1" aria-label="Move ${esc(x.k)} down"${i===ord.length-1?' disabled':''}>↓</button></div>`).join('')}</div><p style="margin:14px 0 0"><button class="lnk" data-act="resetorder">Reset to default order</button></p></div>`}
function importCard(force){if(S.impHide&&!force)return '';
 return `<section class="card impc"><div><b>Coming from Goodreads?</b><p class="hint" style="margin:4px 0 10px">Bring your shelves and ratings over from a CSV file. Goodreads only offers the export on its website, not in its app.</p></div><div class="btnrow" style="margin:0"><label class="btn pri filebtn">Import Goodreads CSV<input type="file" accept=".csv,text/csv" data-import="csv" hidden></label><a class="btn" href="#help/import-from-goodreads">How to get the file</a>${force?'':'<button type="button" class="lnk" data-act="imphide">Hide</button>'}</div></section>`}
const SHT={tab:'shelf'};
function importTab(){const n=(S.profile&&S.profile.imported)||0,st=(k,t)=>`<div style="display:flex;gap:10px;align-items:flex-start"><span class="stn">${k}</span><span>${t}</span></div>`;
 return `<section class="card sec imptab"><h3 class="ct">Coming from Goodreads?</h3><p class="hint" style="margin:0 0 12px">Goodreads only offers the export on its website, not in its app. On a phone, open Goodreads in your browser and ask for the desktop site.</p><div class="impsteps">${st(1,'On the Goodreads website, open <b>My Books</b>, then <b>Import and export</b>.')}${st(2,'Choose <b>Export Library</b> and download the CSV file.')}${st(3,'Come back here and choose the file below.')}</div><div class="btnrow" style="margin:14px 0 0"><label class="btn pri filebtn">Import Goodreads CSV<input type="file" accept=".csv,text/csv" data-import="csv" hidden></label><a class="btn" href="#help/import-from-goodreads">Full step by step help</a></div></section>
 ${n?`<section class="card sec"><h3 class="ct">Imported so far</h3><p class="hint" style="margin:0">${nb(n)} brought over from Goodreads. Books already in your library are skipped, so importing again is safe.</p></section>`:''}
 <section class="card sec"><h3 class="ct">Other ways to add books</h3><p class="hint" style="margin:0">Search for a book by title or author from Picked for you, or restore a Readers App backup in Profile.</p></section>`}
function vShelf(){const imp=SHT.tab==='import';
 const tabs=`<div class="btabs htabs" role="tablist">${[['shelf','My Shelf'],['import','Import']].map(t=>`<button type="button" role="tab" class="btab${SHT.tab===t[0]?' on':''}" data-act="shtab" data-t="${t[0]}" aria-selected="${SHT.tab===t[0]}">${t[1]}</button>`).join('')}</div>`;
 const acts=`<div class="hdacts"><label class="sortl">Sort <select id="sortby" aria-label="Sort shelves">${SORTS.map(([k,l])=>`<option value="${k}"${S.sort===k?' selected':''}>${l}</option>`).join('')}</select></label><button class="btn" id="foldall" data-act="foldall">Collapse all</button><button class="btn" id="reorderbtn" data-act="reorder">Reorder</button><button class="btn" data-act="newshelf">New shelf</button></div>`;
 return `<div class="inner"><div class="pagehead shelfhd"><div><h2>My Shelf</h2><p>Your shelves, your rules. Open any book to rate it, move it or add notes.</p></div>${imp?'':acts}</div>${tabs}${imp?importTab():''}</div>${imp?'':`<div id="rails">${railsHTML()}</div>`}`}

let dragK=null;
document.addEventListener('dragstart',e=>{const r=e.target.closest&&e.target.closest('.ord');if(!r)return;dragK=r.dataset.k;r.classList.add('dragging');try{e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',dragK)}catch(x){}});
document.addEventListener('dragover',e=>{if(dragK&&e.target.closest&&e.target.closest('.ord'))e.preventDefault()});
document.addEventListener('dragend',()=>{dragK=null;$$('.ord.dragging').forEach(x=>x.classList.remove('dragging'))});
document.addEventListener('drop',e=>{const r=e.target.closest&&e.target.closest('.ord');if(!r||!dragK)return;e.preventDefault();const to=r.dataset.k;if(to===dragK){dragK=null;return}
 const a2=shelfKeys.filter(k=>k!==dragK),i=a2.indexOf(to),from=shelfKeys.indexOf(dragK),toI=shelfKeys.indexOf(to);a2.splice(from<toI?i+1:i,0,dragK);S.order=a2;dragK=null;save();refreshRails()});
function syncFoldAll(){const rb=$('#reorderbtn');if(rb)rb.textContent=shelfEdit?'Done':'Reorder';const b=$('#foldall');if(!b)return;b.hidden=shelfEdit;const ks=$$('#rails .fold').map(x=>x.dataset.k);b.textContent=ks.some(k=>!S.fold[k])?'Collapse all':'Expand all'}
function refreshRails(){const r=$('#rails');if(r){r.innerHTML=railsHTML();lazy(r)}}
const qcache=new Map();let sAbort,sTimer,lastRes=[];
function hcSearch(q){if(!(cloud.user&&cloud.sb))return Promise.resolve([]);
 let call;try{call=cloud.sb.functions.invoke('hardcover-search',{body:{q}})}catch(e){return Promise.resolve([])}
 call=call.then(r=>{if(r.error||!r.data||!Array.isArray(r.data.results)){track('search_error','hardcover');return[]}return r.data.results}).catch(()=>{track('search_error','hardcover');return[]});
 return Promise.race([call,new Promise(r=>setTimeout(()=>r([]),6000))])}
function mergeHC(res,hc){const seen=new Map(res.map(x=>[key(x.t,x.a),x])),extra=[];
 hc.forEach(h=>{const k=key(h.t,h.a),x=seen.get(k);
  if(x){if(!x.img&&h.img)x.img=h.img;if(!x.pages&&h.pages)x.pages=h.pages;if(!x.y&&h.y)x.y=h.y;if(!x.desc&&h.desc)x.desc=h.desc}
  else{seen.set(k,h);extra.push(h)}});
 const out=[];for(let i=0;i<Math.max(res.length,extra.length);i++){if(res[i])out.push(res[i]);if(extra[i])out.push(extra[i])}return out}
async function searchBooks(q,signal){if(qcache.has(q))return qcache.get(q);let res=[];const hcp=hcSearch(q);
 try{const r=await fetch('https://openlibrary.org/search.json?limit=8&fields=key,title,author_name,cover_i,first_publish_year,number_of_pages_median&q='+encodeURIComponent(q),{signal});const j=await r.json();
  res=(j.docs||[]).map(d=>({key:d.key,t:d.title,a:(d.author_name||['Unknown author'])[0],y:d.first_publish_year,pages:d.number_of_pages_median||0,img:d.cover_i?'https://covers.openlibrary.org/b/id/'+d.cover_i+'-M.jpg':null,src:'Open Library'}))}catch(e){if(e.name==='AbortError')throw e;track('search_error','openlibrary')}
 {const hc=await hcp;if(signal&&signal.aborted)throw new DOMException('Aborted','AbortError');if(hc.length)res=mergeHC(res,hc);track('book_search',!(cloud.user&&cloud.sb)?'signed_out':hc.length?'hc_ok':'hc_miss')}
 if(res.length<4){try{const r=await fetch('https://www.googleapis.com/books/v1/volumes?maxResults=8&q='+encodeURIComponent(q),{signal});const j=await r.json();
  const seen=new Set(res.map(x=>key(x.t,x.a)));
  (j.items||[]).forEach(v=>{const i=v.volumeInfo,x={t:i.title,a:(i.authors||['Unknown author'])[0],y:(i.publishedDate||'').slice(0,4),desc:(i.description||'').replace(/<[^>]*>/g,''),pages:i.pageCount||0,img:i.imageLinks?(i.imageLinks.thumbnail||'').replace('http:','https:'):null,src:'Google Books'};if(!seen.has(key(x.t,x.a)))res.push(x)})}catch(e){if(e.name==='AbortError')throw e}}
 res=res.slice(0,10);if(res.length)qcache.set(q,res);return res}
function wireSearch(){const inp=$('#q'),box=$('#results');if(!inp)return;
 inp.oninput=()=>{clearTimeout(sTimer);const q=inp.value.trim();if(q.length<3){box.classList.remove('open');return}
  box.classList.add('open');box.innerHTML='<div class="status">Searching…</div>';
  sTimer=setTimeout(async()=>{if(sAbort)sAbort.abort();sAbort=new AbortController();let res;
   try{res=await searchBooks(q,sAbort.signal)}catch(e){return}
   if(inp.value.trim()!==q)return;lastRes=res;
   if(!res.length){box.innerHTML='<div class="status">No books found. If this keeps happening, your browser may be blocking outside requests.</div>';return}
   const opts=Object.entries(SH).map(([k,v])=>`<option value="${k}"${k==='want'?' selected':''}>${v}</option>`).join('')+S.custom.map(n=>`<option value="c:${esc(n)}">${esc(n)}</option>`).join('');
   box.innerHTML=res.map((r,i)=>`<div class="res"><button type="button" class="resmain" data-act="sprev" data-i="${i}" aria-label="Preview ${esc(r.t)}"><span class="th" style="${r.img?'background-image:url('+esc(r.img)+')':''}"></span><span class="tx"><b>${esc(r.t)}</b><small>${esc(r.a)}${r.y?' · '+r.y:''}${r.pages?' · '+r.pages+' pages':''}</small><small class="more">Tap for details</small></span></button><div class="resact"><select aria-label="Shelf">${opts}</select><button data-act="sadd" data-i="${i}">Add</button></div></div>`).join('')},350)}}

function shelfOpts(){return Object.entries(SH).map(([k,v])=>`<option value="${k}"${k==='want'?' selected':''}>${v}</option>`).join('')+S.custom.map(n=>`<option value="c:${esc(n)}">${esc(n)}</option>`).join('')}
function searchPreview(i){const r=lastRes[i];if(!r)return;const big=r.img?r.img.replace('-M.jpg','-L.jpg').replace('zoom=1','zoom=2'):'';
 bd.dataset.id='';bd.innerHTML=`<div class="dq"><div class="big" style="${big?'background-image:url('+esc(big)+');':''}background-color:#7C9A5E;background-size:cover;background-position:center"></div><div><h4>${esc(r.t)}</h4><div class="sub">${esc(r.a)}</div><p class="hint" style="margin:6px 0 0">${[r.y,r.pages?r.pages+' pages':'',r.src].filter(Boolean).join(' · ')}</p><p class="pvdesc hint" id="pvdesc" style="margin:12px 0;line-height:1.5">${r.desc?esc(r.desc.slice(0,600)):(r.key?'Loading description…':'No description available.')}</p><div class="fld"><label>Add to<select id="pvshelf">${shelfOpts()}</select></label></div><div class="acts"><button class="btn pri" data-act="sadd2" data-i="${i}">Add to shelf</button><button class="btn" data-act="close-dlg">Back</button></div></div></div>`;
 if(!bd.open)showDlg(bd);
 if(!r.desc&&r.key&&!r.dtried){r.dtried=1;fetch('https://openlibrary.org'+r.key+'.json').then(x=>x.json()).then(j=>{const d=typeof j.description==='string'?j.description:(j.description&&j.description.value)||'';r.desc=d.replace(/\[[^\]]*\]\([^)]*\)/g,'').split('\n')[0].slice(0,600);const el=$('#pvdesc');if(el&&bd.open)el.textContent=r.desc||'No description available.'}).catch(()=>{const el=$('#pvdesc');if(el)el.textContent='No description available.'})}
 else if(!r.desc&&!r.key){}
}
function searchAdd2(btn){track('book_added');const r=lastRes[+btn.dataset.i],val=$('#pvshelf').value;const b=addBook(r,val.startsWith('c:')?'want':val);if(val.startsWith('c:'))place(b,val);else if(b.shelf!==val)setShelf(b,val);bd.close();const rb=document.querySelector('.res [data-act=sadd][data-i="'+btn.dataset.i+'"]');if(rb){rb.textContent='Added';rb.disabled=true}toast('Added '+r.t);refreshRails()}
function searchAdd(btn){track('book_added');const r=lastRes[+btn.dataset.i],val=btn.previousElementSibling.value;
 const b=addBook(r,val.startsWith('c:')?'want':val);if(val.startsWith('c:'))place(b,val);else if(b.shelf!==val)setShelf(b,val);
 btn.textContent='Added';btn.disabled=true;toast('Added '+r.t);refreshRails()}



/* ---------- reading streak ---------- */
const STKMS={7:'One week of reading in a row.',30:'A month of reading. That is a habit.',100:'100 days of reading. Remarkable.',365:'A full year of reading in a row.'};
const stkNow=()=>iso(new Date());
const stkWk=d=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()-(x.getDay()+6)%7);return iso(x)};
function stkNorm(){const s=S.streak=Object.assign({log:{},goal:0,show:true,ms:0},S.streak||{});if(!s.log||typeof s.log!=='object'||Array.isArray(s.log))s.log={};s.goal=[0,5,10,20].includes(+s.goal)?+s.goal:0;s.show=s.show!==false;s.ms=+s.ms||0}
const stkRead=d=>{const e=S.streak.log[d],g=S.streak.goal;return !!e&&(!g||!!e.x||(e.p||0)>=g)};
function stkCalc(){const L=S.streak.log,days=Object.keys(L).filter(stkRead).sort(),today=stkNow(),r={cur:0,best:0,bridged:new Set(),readSet:new Set(days),pend:null,year:0,month:0};
 for(const d of days){if(d.slice(0,4)===today.slice(0,4))r.year++;if(d.slice(0,7)===today.slice(0,7))r.month++}
 if(!days.length)return r;
 let cur=0,best=0,pend=null,lastB=null,d=days[0];
 while(d<=today){
  if(r.readSet.has(d)){if(pend){r.bridged.add(pend);lastB=stkWk(pend);pend=null}cur++;if(cur>best)best=cur}
  else if(d!==today){if(cur>0&&!pend&&stkWk(d)!==lastB)pend=d;else{cur=0;pend=null}}
  d=addDays(d,1)}
 r.cur=cur;r.best=best;r.pend=cur>0?pend:null;return r}
const FLAME=(lit,s=20)=>lit?`<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="sfg${s}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#E4572E"/><stop offset="1" stop-color="#F7A531"/></linearGradient></defs><path d="M12 2c.6 3.2 2.1 4.6 3.6 6.4C17.4 10.5 19 12.6 19 15.4 19 19.1 16 22 12 22s-7-2.9-7-6.6c0-2 .9-3.6 2-4.8.3 1.1.9 2 1.8 2.5C8.5 8.8 9.9 5.2 12 2z" fill="url(#sfg${s})"/><path d="M12 22c-1.9 0-3.3-1.4-3.3-3.2 0-1.5 1-2.5 1.9-3.5.3 1 .8 1.5 1.4 1.8.4-1 1-2 1.2-3.3 1.2 1.2 2.1 2.6 2.1 4.2 0 2.2-1.4 4-3.3 4z" fill="#FFD27A" opacity=".9"/></svg>`:`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 2c.6 3.2 2.1 4.6 3.6 6.4C17.4 10.5 19 12.6 19 15.4 19 19.1 16 22 12 22s-7-2.9-7-6.6c0-2 .9-3.6 2-4.8.3 1.1.9 2 1.8 2.5C8.5 8.8 9.9 5.2 12 2z"/></svg>`;
function stkChip(){const sk=$('#stkb');if(!sk)return;const on=S.streak.show&&Object.keys(S.streak.log).length>0;sk.hidden=!on;if(!on)return;const c=stkCalc(),lit=c.readSet.has(stkNow());sk.className='skc'+(lit?' lit':'');sk.innerHTML=FLAME(lit)+c.cur;sk.setAttribute('aria-label',c.cur+' day reading streak'+(lit?', you read today':'. Open streak details'))}
const stkSnap=b=>({pg:b.pg||0,pr:b.pr||0,cur:b.cur||0});
function stkBump(b,o){if(!b||!o)return;const dp=Math.max(0,(b.pg||0)-o.pg);if(!(dp>0||(b.pr||0)>o.pr||(b.cur||0)>o.cur))return;stkLog(dp,dp>0&&b.pages?0:1)}
function stkLog(p,x){const s=S.streak,d=stkNow(),e=s.log[d]||(s.log[d]={p:0});e.p=(e.p||0)+(p||0);if(x)e.x=1;
 const c=stkCalc().cur;if(c<s.ms)s.ms=0;if(STKMS[c]&&s.ms!==c){s.ms=c;toast(c+' day streak. '+STKMS[c])}
 stkChip();save();const d2=$('#sk');if(d2&&d2.open)stkFill()}
const STKV={y:0,m:0};
function sheetDrag(d){const g=$('.qzg',d);let y0=null;
 g.onpointerdown=e=>{y0=e.clientY;try{g.setPointerCapture(e.pointerId)}catch(_){}};
 g.onpointermove=e=>{if(y0==null)return;d.style.transform='translateY('+Math.max(0,e.clientY-y0)+'px)'};
 g.onpointerup=g.onpointercancel=e=>{if(y0==null)return;const dy=e.clientY-y0;y0=null;d.style.transform='';if(dy>90)d.close()}}
function stkOpen(){let d=$('#sk');if(!d){d=document.createElement('dialog');d.id='sk';d.setAttribute('aria-label','Reading streak');document.body.appendChild(d)}if(d.open)return;
 const n=new Date();STKV.y=n.getFullYear();STKV.m=n.getMonth();d.innerHTML='<div class="qzw" id="skw"></div>';stkFill();d.showModal();sheetDrag(d)}
function stkFill(){const w=$('#skw');if(!w)return;const c=stkCalc(),s=S.streak,t=stkNow(),lit=c.readSet.has(t),{y,m}=STKV;
 const lead=(new Date(y,m,1).getDay()+6)%7,dim=new Date(y,m+1,0).getDate(),mn=new Date(y,m,1).toLocaleDateString(undefined,{month:'long',year:'numeric'}),isNow=y===+t.slice(0,4)&&m===+t.slice(5,7)-1;
 let cells='MTWTFSS'.split('').map(l=>`<span class="h" aria-hidden="true">${l}</span>`).join('')+'<span></span>'.repeat(lead);
 for(let d=1;d<=dim;d++){const ds=iso(new Date(y,m,d,12)),rd=c.readSet.has(ds),rs=!rd&&(c.bridged.has(ds)||ds===c.pend);cells+=`<i class="${rd?'on':rs?'rs':''}${ds>t?' fu':''}${ds===t?' td':''}" aria-label="${new Date(y,m,d).toLocaleDateString(undefined,{month:'long',day:'numeric'})}${rd?', read':rs?', rest day':''}">${d}</i>`}
 const wkNow=stkWk(t),restUsed=[...c.bridged,...(c.pend?[c.pend]:[])].some(d=>stkWk(d)===wkNow);
 w.innerHTML=`<div class="qzg" aria-hidden="true"><i></i></div><div class="qzhd"><h2>Reading streak</h2><button type="button" class="qzdn" data-act="close-dlg">Done</button></div>
 <div class="skb">${FLAME(lit,56)}<div><div class="skn">${c.cur} ${c.cur===1?'day':'days'}</div><small>${lit?'You read today':c.cur?'Read today to reach '+(c.cur+1):'Read today to start a streak'}</small></div></div>
 ${lit?'':'<button type="button" class="skgo" data-act="stklog">I read today</button>'}
 <div class="skt"><div><b>${c.best}</b><small>Longest streak</small></div><div><b>${c.year}</b><small>Days read in ${t.slice(0,4)}</small></div><div><b>${c.month}</b><small>Days this month</small></div></div>
 <div class="skm"><button type="button" class="skmb" data-act="stkmo" data-d="-1" aria-label="Previous month">\u2039</button><b>${mn}</b><button type="button" class="skmb" data-act="stkmo" data-d="1" aria-label="Next month"${isNow?' disabled':''}>\u203a</button></div>
 <div class="skcal">${cells}</div><div class="skkey"><span class="kd"></span>Read<span class="kd rs"></span>Rest day</div>
 <div class="sko"><div><b>Daily goal</b><small>What counts as a reading day</small></div><select class="skgs" aria-label="Daily goal" data-act="stkgoalsel">${[[0,'Any'],[5,'5 pages'],[10,'10 pages'],[20,'20 pages']].map(([n,l])=>`<option value="${n}"${s.goal===n?' selected':''}>${l}</option>`).join('')}</select></div>
 <div class="sko"><div><b>Rest day</b><small>One missed day a week will not break your streak</small></div><span class="skpill${restUsed?' used':''}">${restUsed?'Used this week':'Available'}</span></div>
 <div class="sko"><div><b>Show in header</b><small>${s.show?'The small flame beside the help button':'Hidden. Open it from the account menu'}</small></div><button type="button" class="sksw" role="switch" aria-checked="${s.show}" aria-label="Show streak in header" data-act="stkshow"></button></div>`}

/* ---------- quick add sheet (phones) ---------- */
const QZ={shelf:store.get('readers.qzShelf','want'),res:[],ctl:null,t:null,n:0};
const QZS=['want','reading','finished'],QZL={want:'Want to Read',reading:'Reading',finished:'Finished'};
if(!QZS.includes(QZ.shelf))QZ.shelf='want';
function ensureFab(){if($('#fab'))return;const f=document.createElement('button');f.id='fab';f.type='button';f.dataset.act='qzopen';f.setAttribute('aria-label','Add a book');f.innerHTML='<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';document.body.appendChild(f)}
function qzDlg(){let d=$('#qz');if(!d){d=document.createElement('dialog');d.id='qz';d.setAttribute('aria-label','Add a book');document.body.appendChild(d);d.addEventListener('close',qzClose)}return d}
function qzManual(){return '<button type="button" class="qzman" data-act="qztype">Can\u2019t find it? Add it yourself</button>'}
function qzEmpty(){return '<div class="qzst">Search by title, author or ISBN, or scan the barcode on the back of the book.</div>'+qzManual()}
function qzOpen(){const d=qzDlg();if(d.open)return;QZ.res=[];QZ.n=0;
 d.innerHTML=`<div class="qzw"><div class="qzg" aria-hidden="true"><i></i></div><div class="qzhd"><h2>Add a book</h2><button type="button" class="qzdn" data-act="close-dlg">Done</button></div><div class="qzs"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="qzq" type="search" placeholder="Title, author or ISBN" autocomplete="off" enterkeyhint="search" aria-label="Search books"></div>${qzCamOK()?'<button type="button" class="qzscan" data-act="qzscan"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8V5h3M17 4h3v3M20 16v3h-3M7 20H4v-3M7 9v6M11 9v6M15 9v6"/></svg>Scan a barcode</button>':''}<div class="qzcam" id="qzcam"><video id="qzvid" playsinline muted autoplay></video><div class="qzfr" aria-hidden="true"><i></i><i></i><i></i><i></i><span class="qzln"></span></div><button type="button" class="qztorch" id="qztorch" data-act="qztorch" aria-label="Flashlight" aria-pressed="false" hidden><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h10l-2 6H9zM9 9v3l-1 2v6h8v-6l-1-2V9"/></svg></button><div class="qzhint" id="qzhint" aria-live="polite"></div></div><div class="qzl">Add to</div><div class="qzsh" role="group" aria-label="Add to shelf">${QZS.map(k=>`<button type="button" class="qzchip" aria-pressed="${QZ.shelf===k}" data-act="qzshelf" data-k="${k}">${QZL[k]}</button>`).join('')}</div><div class="qzres" id="qzres" aria-live="polite">${qzEmpty()}</div><div class="qzscw"><div id="qzscs" aria-live="polite"></div><button type="button" class="qzman" data-act="qzback">Search instead</button></div></div>`;
 d.showModal();qzFit();
 const inp=$('#qzq',d);inp.oninput=()=>qzSearch(inp.value.trim());try{inp.focus()}catch(e){}
 const g=$('.qzg',d);let y0=null;
 g.onpointerdown=e=>{y0=e.clientY;try{g.setPointerCapture(e.pointerId)}catch(_){}};
 g.onpointermove=e=>{if(y0==null)return;d.style.transform='translateY('+Math.max(0,e.clientY-y0)+'px)'};
 g.onpointerup=g.onpointercancel=e=>{if(y0==null)return;const dy=e.clientY-y0;y0=null;d.style.transform='';if(dy>90)d.close()}}
function qzFit(){const d=$('#qz');if(!d||!d.open)return;const v=window.visualViewport;if(!v)return;d.style.marginBottom=Math.max(0,innerHeight-v.height-v.offsetTop)+'px';d.style.maxHeight=Math.max(260,v.height-24)+'px'}
if(window.visualViewport){visualViewport.addEventListener('resize',qzFit);visualViewport.addEventListener('scroll',qzFit)}
function qzClose(){const d=$('#qz');qzScanStop(false);clearTimeout(QZ.t);if(QZ.ctl)QZ.ctl.abort();if(d){d.style.marginBottom='';d.style.maxHeight='';d.style.transform=''}
 if(QZ.n){QZ.n=0;render()}}
function qzSearch(q){clearTimeout(QZ.t);const box=$('#qzres');if(!box)return;
 if(q.length<3){QZ.res=[];box.innerHTML=qzEmpty();return}
 box.innerHTML='<div class="qzst">Searching\u2026</div>';
 QZ.t=setTimeout(async()=>{if(QZ.ctl)QZ.ctl.abort();QZ.ctl=new AbortController();let res;
  const dg=q.replace(/^\s*isbn(?:[- ]?1[03])?\s*:?\s*/i,'').replace(/[\s\-\u2010-\u2015]/g,'').toUpperCase(),sq=(/^\d{13}$/.test(dg)||/^\d{9}[\dX]$/.test(dg))?'isbn:'+dg:q;
  try{res=await searchBooks(sq,QZ.ctl.signal)}catch(e){return}
  const inp=$('#qzq'),bx=$('#qzres');if(!inp||!bx||inp.value.trim()!==q)return;QZ.res=res;bx.innerHTML=qzList()},350)}
function qzList(){const rows=QZ.res.map((r,i)=>{const have=bk(key(r.t,r.a));
  return `<div class="qzr"><span class="qzc" style="${r.img?'background-image:url('+esc(r.img)+')':''}"></span><div class="qzt"><b>${esc(r.t)}</b><small>${esc(r.a)}${r.y?' \u00b7 '+esc(r.y):''}${r.pages?' \u00b7 '+r.pages+' pages':''}</small></div>${have?'<button type="button" class="qzadd done" disabled>On shelf</button>':`<button type="button" class="qzadd" data-act="qzadd" data-i="${i}">+ Add</button>`}</div>`}).join('');
 return (rows||'<div class="qzst">No books found. Check the spelling, or add it yourself below.</div>')+qzManual()}
function qzAdd(btn){const r=QZ.res[+btn.dataset.i];if(!r||btn.disabled)return;track('book_added');const b=addBook(r,QZ.shelf);if(b.shelf!==QZ.shelf)setShelf(b,QZ.shelf);QZ.n++;btn.textContent='Added \u2713';btn.disabled=true;btn.classList.add('done');const dn=$('.qzdn');if(dn)dn.textContent='Done ('+QZ.n+')';const st=QS;if(st&&st.on&&st.hold)setTimeout(()=>{if(QS===st&&st.on)qzNext(st)},1000)}

/* ---------- barcode scanning inside the quick add sheet ---------- */
let QS=null;
const qzCamOK=()=>!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
const isbn13=c=>/^97[89]\d{10}$/.test(c)&&[...c].reduce((s,d,i)=>s+(+d)*(i%2?3:1),0)%10===0;
function qzLoadZx(){return window.ZXing?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='vendor/zxing.min.js';s.onload=()=>ok();s.onerror=()=>no(new Error('load'));document.head.appendChild(s)})}
function qzCamMsg(m,err){const c=$('#qzcam'),h=$('#qzhint');if(c)c.classList.toggle('err',!!err);if(h)h.textContent=m}
async function qzScanStart(){const w=$('#qz .qzw');if(!w||QS)return;w.classList.add('scanning');
 const v=$('#qzvid'),sc=$('#qzscs');sc.innerHTML='';$('#qzcam').classList.remove('ok');qzCamMsg('Starting camera\u2026');
 const st={on:true,hold:false,last:'',lastT:0,warnT:0,stream:null,det:null,zx:null,timer:null};QS=st;
 try{st.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false})}
 catch(e){if(QS===st){qzCamMsg(e&&e.name==='NotAllowedError'?'Camera access is off. Allow it in your browser or phone settings, or tap Search instead and type the ISBN.':e&&e.name==='NotFoundError'?'No camera found on this device.':'The camera could not start.',true);st.on=false}return}
 if(QS!==st){st.stream.getTracks().forEach(t=>t.stop());return}
 v.srcObject=st.stream;try{await v.play()}catch(e){}
 try{const tr=st.stream.getVideoTracks()[0];if(tr&&tr.getCapabilities&&tr.getCapabilities().torch)$('#qztorch').hidden=false}catch(e){}
 try{if('BarcodeDetector' in window){const f=await BarcodeDetector.getSupportedFormats();if(f.includes('ean_13'))st.det=new BarcodeDetector({formats:['ean_13']})}}catch(e){}
 if(!st.det){try{await qzLoadZx()}catch(e){if(QS===st){qzCamMsg('The scanner could not load. Check your connection, or tap Search instead.',true);st.on=false}return}
  if(QS!==st)return;const Z=window.ZXing,h=new Map();h.set(Z.DecodeHintType.POSSIBLE_FORMATS,[Z.BarcodeFormat.EAN_13]);h.set(Z.DecodeHintType.TRY_HARDER,true);const r=new Z.MultiFormatReader();r.setHints(h);st.zx={Z,r,cv:document.createElement('canvas')}}
 qzCamMsg('Point at the barcode on the back cover');qzTick()}
async function qzTick(){const st=QS;if(!st||!st.on)return;let code='';
 try{const v=$('#qzvid');if(!st.hold&&v&&v.readyState>=2&&v.videoWidth)code=st.det?await st.det.detect(v).then(r=>(r[0]&&r[0].rawValue)||''):qzReadZx(st,v)}catch(e){}
 if(QS!==st||!st.on)return;if(code)qzFound(st,code);st.timer=setTimeout(qzTick,st.det?100:160)}
function qzReadZx(st,v){const z=st.zx,vw=v.videoWidth,vh=v.videoHeight,cw=Math.round(vw*.9),ch=Math.round(vh*.5),sc=Math.min(1,720/cw);
 z.cv.width=Math.round(cw*sc);z.cv.height=Math.round(ch*sc);z.cv.getContext('2d',{willReadFrequently:true}).drawImage(v,Math.round((vw-cw)/2),Math.round((vh-ch)/2),cw,ch,0,0,z.cv.width,z.cv.height);
 try{const Z=z.Z;return z.r.decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(z.cv)))).getText()}catch(e){return ''}}
function qzFound(st,raw){const now=Date.now(),code=String(raw).replace(/\D/g,'');
 if(!isbn13(code)){if(code.length>=8&&now-st.warnT>4000){st.warnT=now;qzCamMsg('That is not a book barcode. Try the one with the ISBN.')}return}
 if(code===st.last&&now-st.lastT<5000)return;st.last=code;st.lastT=now;st.hold=true;
 try{navigator.vibrate&&navigator.vibrate(35)}catch(e){}
 $('#qzcam').classList.add('ok');qzCamMsg('Found it');qzLookup(st,code)}
async function qzLookup(st,code){const sc=$('#qzscs');if(!sc)return;sc.innerHTML='<div class="qzst">Looking up the book\u2026</div>';let res=[];
 try{res=await searchBooks('isbn:'+code)}catch(e){}
 if(QS!==st||!st.on)return;const r=res[0];
 if(!r){QZ.res=[];sc.innerHTML=`<div class="qzcard"><div class="qzt"><b>No match for ${code}</b><small>It may not be in the book database yet.</small></div></div><div class="qzrow2"><button type="button" class="qzbtn" data-act="qztype">Add it yourself</button><button type="button" class="qzbtn pri" data-act="qznext">Scan next</button></div>`;return}
 QZ.res=[r];const have=bk(key(r.t,r.a));
 sc.innerHTML=`<div class="qzr"><span class="qzc" style="${r.img?'background-image:url('+esc(r.img)+')':''}"></span><div class="qzt"><b>${esc(r.t)}</b><small>${esc(r.a)}${r.y?' \u00b7 '+esc(r.y):''}${r.pages?' \u00b7 '+r.pages+' pages':''}</small></div>${have?'<button type="button" class="qzadd done" disabled>On shelf</button>':'<button type="button" class="qzadd" data-act="qzadd" data-i="0">+ Add</button>'}</div><button type="button" class="qzman" data-act="qznext">Scan next</button>`;
 if(have)setTimeout(()=>{if(QS===st&&st.on&&st.hold)qzNext(st)},2200)}
function qzNext(st){st=st||QS;if(!st||!st.on)return;st.hold=false;const c=$('#qzcam'),sc=$('#qzscs');if(c)c.classList.remove('ok');if(sc)sc.innerHTML='';qzCamMsg('Point at the barcode on the back cover')}
function qzScanStop(back){const st=QS;QS=null;if(st){st.on=false;clearTimeout(st.timer);try{st.stream&&st.stream.getTracks().forEach(t=>t.stop())}catch(e){}}
 const v=$('#qzvid');if(v)v.srcObject=null;const t=$('#qztorch');if(t){t.hidden=true;t.setAttribute('aria-pressed','false')}
 if(back){const w=$('#qz .qzw');if(w)w.classList.remove('scanning');const c=$('#qzcam');if(c)c.classList.remove('ok','err')}}
async function qzTorch(el){const st=QS;if(!st||!st.stream)return;const on=el.getAttribute('aria-pressed')!=='true';try{await st.stream.getVideoTracks()[0].applyConstraints({advanced:[{torch:on}]});el.setAttribute('aria-pressed',String(on))}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&QS)qzScanStop(true)});

function qzType(){const d=$('#qz'),t=(($('#qzq')||{}).value||'').trim();if(d&&d.open)d.close();
 openForm('Add a book yourself',`<div class="fld"><label>Title<input name="t" required maxlength="200" value="${esc(t)}"></label></div><div class="fld"><label>Author<input name="a" maxlength="120" placeholder="Optional"></label></div><div class="fld"><label>Pages<input name="p" type="number" inputmode="numeric" min="0" max="9999" placeholder="Optional"></label></div><div class="fld"><label>Add to<select name="s">${QZS.map(k=>`<option value="${k}"${QZ.shelf===k?' selected':''}>${SH[k]}</option>`).join('')}</select></label></div>`,
  fd=>{const tt=String(fd.get('t')||'').trim();if(!tt)return;const aa=String(fd.get('a')||'').trim()||'Unknown author',s=QZS.includes(fd.get('s'))?fd.get('s'):'want';
   if(bk(key(tt,aa))){toast('That book is already on your shelf');return}
   track('book_added');const b=addBook({t:tt,a:aa,pages:Math.max(0,parseInt(fd.get('p'))||0)},s);if(b.shelf!==s)setShelf(b,s);render();toast('Added '+tt)},'Add book')}

/* ---------- book dialog: rate, move, track progress, note ---------- */
const BT={id:null,tab:'status'};
const NS={q:'',edit:null,fold:{},sort:store.get('readers.notesOld')?'old':'new'};
function noteChip(b){if(b.chapters&&b.chapters.length)return 'Chapter '+Math.min(b.chapters.length,(b.cur||0)+1);if(b.pages&&b.pg)return 'Page '+b.pg;return ''}
function noteRow(b,n){const e=NS.edit===n.id;
 if(e)return `<div class="ncard ned"><input class="nch" id="editch" value="${esc(n.c||'')}" placeholder="Chapter or page (optional)" maxlength="30" aria-label="Chapter or page"><textarea id="editnote" rows="4">${esc(n.t)}</textarea><div class="nrow"><button type="button" class="btn ghost" data-act="noteeditx" data-id="${esc(b.id)}">Cancel</button><button type="button" class="btn" data-act="noteeditok" data-id="${esc(b.id)}" data-n="${esc(n.id)}">Save</button></div></div>`;
 return `<div class="ncard"><div class="nt" data-act="noteedit" data-id="${esc(b.id)}" data-n="${esc(n.id)}" role="button" tabindex="0" aria-label="Edit note">${esc(n.t)}</div><div class="nrow"><small>${fmtD((n.ts||'').slice(0,10))} · tap to edit</small><span><button type="button" class="nx" data-act="notecopy" data-id="${esc(b.id)}" data-n="${esc(n.id)}">Copy</button><button type="button" class="nx del" data-act="delnote" data-id="${esc(b.id)}" data-n="${esc(n.id)}" aria-label="Remove note">Delete</button></span></div></div>`}
function notesHTML(b){if(!b.notes.length)return '<p class="hint" style="margin:6px 0">No notes yet.</p>';
 const q=NS.q.trim().toLowerCase();let list=b.notes.filter(n=>!q||(n.t+' '+(n.c||'')).toLowerCase().includes(q));
 if(NS.sort==='new')list=list.slice().reverse();
 const bar=`<div class="nbar">${b.notes.length>=5?`<input type="search" id="notesq" value="${esc(NS.q)}" placeholder="Search notes" aria-label="Search notes">`:''}<button type="button" class="btn ghost" data-act="notesort" data-id="${esc(b.id)}">${NS.sort==='new'?'Newest first':'Oldest first'}</button></div>`;
 const groups=[];list.forEach(n=>{const k=n.c||'';let g=groups.find(x=>x.k===k);if(!g)groups.push(g={k,items:[]});g.items.push(n)});
 groups.sort((a,z)=>(a.k===''?1:0)-(z.k===''?1:0));
 const flat=groups.length===1&&groups[0].k==='';
 const body=!list.length?'<p class="hint" style="margin:6px 0">No notes match.</p>':groups.map(g=>{if(flat)return g.items.map(n=>noteRow(b,n)).join('');const key=g.k||'none',open=!NS.fold[b.id+key];
  return `<div class="ngrp"><button type="button" class="ngh" data-act="notefold" data-id="${esc(b.id)}" data-k="${esc(key)}" aria-expanded="${open}"><b>${esc(g.k||'No chapter')} (${g.items.length})</b><span>${open?'Collapse':'Expand'}</span></button>${open?g.items.map(n=>noteRow(b,n)).join(''):''}</div>`}).join('');
 return bar+body}
function refreshNotes(b){const el=$('#notesbox');if(el)el.innerHTML=notesHTML(b);const c=$('#notescount');if(c)c.textContent=b.notes.length?b.notes.length+' total':''}
function addNoteFrom(b){const ta=$('#newnote',bd);if(!ta)return;const t=ta.value.trim();if(!t)return ta.focus();const ch=($('#newch',bd).value||'').trim().slice(0,30);b.notes.push({id:'n'+Date.now()+Math.random().toString(36).slice(2,5),t,ts:new Date().toISOString(),c:ch});ta.value='';NS.q='';save();refreshNotes(b);toast('Note added')}
function showDlg(d){d.showModal();d.setAttribute('tabindex','-1');try{d.focus({preventScroll:true})}catch(e){}}
function openBook(id,focusNote){if(!bd.open||bd.dataset.id!==id){NS.q='';NS.edit=null;BT.tab='status'}const b=bk(id);if(!b)return;const n=b.chapters&&b.chapters.length;
 bd.dataset.id=id;
const tabs=[['status','Status'],...(b.shelf==='finished'?[['rating','Rating']]:[]),['notes','Notes'+(b.notes.length?' ('+b.notes.length+')':'')],['details','Details']];
 if(focusNote)BT.tab='notes';if(!tabs.some(t=>t[0]===BT.tab))BT.tab='status';
 const tp=k=>`<div class="bpanel" role="tabpanel" id="bp-${k}"${BT.tab===k?'':' hidden'}>`;
 bd.innerHTML=`<div class="dq"><div class="big" ${cvAttrs(b)} style="background-color:${col(b)}"></div><div><h4>${esc(b.t)}</h4><div class="sub">${esc(b.a)}${b.pages?' · '+b.pages+' pages':''}</div><div class="fld"><label>Shelf<select data-f="shelf">${Object.entries(SH).map(([k,v])=>`<option value="${k}"${b.shelf===k?' selected':''}>${v}</option>`).join('')}</select></label></div><div class="btabs" role="tablist">${tabs.map(t=>`<button type="button" role="tab" class="btab${BT.tab===t[0]?' on':''}" data-act="btab" data-t="${t[0]}" aria-selected="${BT.tab===t[0]}">${t[1]}</button>`).join('')}</div>
 ${tp('status')}${b.shelf==='reading'?`<div class="fld"><span class="lbl2">Track progress by</span><div class="seg" role="group" aria-label="Track progress by"><button type="button" class="${pgMode()?'':'on'}" data-act="track" data-v="chapters" aria-pressed="${!pgMode()}">Chapters</button><button type="button" class="${pgMode()?'on':''}" data-act="track" data-v="pages" aria-pressed="${pgMode()}">Pages</button></div></div>`+(pgMode()?(b.pages?`<div class="fld"><label>Current page <output>${b.pg||0} of ${b.pages}</output><input type="range" min="0" max="${b.pages}" step="1" value="${b.pg||0}" data-f="pg"></label><label class="pgnum">Or type it <input type="number" inputmode="numeric" min="0" max="${b.pages}" value="${b.pg||0}" data-f="pgn"></label><p class="hint" style="margin:6px 0 0">${progress(b)}% read${n?' · about chapter '+Math.min(n,(b.cur||0)+1)+' of '+n:''}</p></div>`:`<div class="fld"><label>Total pages<input type="number" inputmode="numeric" min="1" max="20000" placeholder="e.g. 320" data-f="pages"></label><p class="hint" style="margin:6px 0 0">Add the page count to track by page.</p></div>`):(n?`<div class="fld"><label>Chapters finished <output>${b.cur} of ${n}</output><input type="range" min="0" max="${n}" step="1" value="${b.cur}" data-f="cur"></label>${b.pages?`<div class="chap" style="margin-top:10px">Page ${b.pg||0} of ${b.pages}<small>${progress(b)}% read</small></div><div class="bar" style="margin:8px 0 0"><i style="width:${progress(b)}%;background:var(--page-orange);display:block;height:100%"></i></div>`:''}</div>`:`<div class="fld"><label>Progress <output>${progress(b)}%</output><input type="range" min="0" max="100" step="1" value="${progress(b)}" data-f="pr"></label></div>`)):''}${b.shelf!=='want'?`<div class="fld"><label>Started on<input type="date" data-f="started" value="${b.started||''}" max="${TODAY}"></label></div>`:''}${b.shelf==='reading'&&pgMode()&&!b.pages?'':`<div class="fld"><label>Total pages<input type="number" inputmode="numeric" min="1" max="20000" placeholder="e.g. 320" value="${b.pages||''}" data-f="pages"></label>${b.pagesEpub?'<p class="hint" style="margin:6px 0 0">Counted from your epub. Change it if your edition differs.</p>':''}</div>`}${rdBlock(b)}</div>
 ${b.shelf==='finished'?tp('rating')+`${raterBlock(b,'overall','Overall')}<details class="rank"><summary>Rank the details</summary>${CATS.map(([c,l])=>raterBlock(b,c,l)).join('')}</details>${b.shelf==='finished'?`<div class="fld"><label>Finished on<input type="date" data-f="fin" value="${b.fin||''}" max="${TODAY}"></label></div>`:''}<div class="fld rstyle"><label>Rating style<select data-f="method"><option value=""${!b.method?' selected':''}>Auto (${isRom(b)?'chili peppers for romance':'stars'})</option><option value="stars"${b.method==='stars'?' selected':''}>Stars</option><option value="chili"${b.method==='chili'?' selected':''}>Chili peppers</option></select></label></div></div>`:''}
 ${tp('notes')}<div class="fld notes"><span class="lab">Notes <small id="notescount">${b.notes.length?b.notes.length+' total':''}</small></span><div class="ncomp"><input class="nch" id="newch" value="${esc(noteChip(b))}" placeholder="Chapter or page (optional)" maxlength="30" aria-label="Chapter or page"><textarea id="newnote" rows="2" placeholder="Quotes, thoughts, where you stopped"></textarea><button class="btn" type="button" data-act="addnote" data-id="${esc(b.id)}">Add note</button></div><div id="notesbox">${notesHTML(b)}</div></div></div>
 ${tp('details')}${b.tags.length?`<div class="tags" style="margin-top:10px">${b.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div>`:''}<div id="bmeta"></div>${findLinks(b.t,b.a)}${S.custom.length?`<div class="fld"><span class="lab">Custom shelves</span><div class="chips" style="margin:6px 0 0">${S.custom.map(c=>`<label class="chip chk"><input type="checkbox" data-f="custom" data-name="${esc(c)}"${b.custom.includes(c)?' checked':''}> ${esc(c)}</label>`).join('')}</div></div>`:''}<div class="acts">${cloud.user&&accepted().length?`<button class="btn" data-act="recfriend" data-id="${esc(b.id)}">Recommend to a friend</button>`:''}<button class="btn danger" data-act="remove" data-id="${esc(b.id)}">Remove</button></div></div>
 <div class="acts bdone"><button class="btn pri" data-act="close-dlg">Done</button></div></div></div>`;
 if(!bd.open)showDlg(bd)
 findOL(b.t,b.a).then(mm=>{const el=$('#bmeta');if(el&&bd.open&&bd.dataset.id===id)el.innerHTML=ratingHTML(mm)}).catch(()=>{});;lazy(bd);if(focusNote)$('#newnote',bd).focus()}
bd.addEventListener('input',e=>{const t=e.target;if(t.id==='notesq'){const b=bk(bd.dataset.id);NS.q=t.value;refreshNotes(b);const q=$('#notesq');if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length)}}else if(t.id==='newnote'||t.id==='editnote'){t.style.height='auto';t.style.height=Math.min(240,t.scrollHeight)+'px'}});
bd.addEventListener('keydown',e=>{const t=e.target,b=bk(bd.dataset.id);if(!b)return;if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){if(t.id==='newnote'){e.preventDefault();addNoteFrom(b)}else if(t.id==='editnote'){e.preventDefault();const ok=$('[data-act=noteeditok]');if(ok)ok.click()}}else if((e.key==='Enter'||e.key===' ')&&t.dataset&&t.dataset.act==='noteedit'){e.preventDefault();t.click()}});
bd.addEventListener('input',e=>{if(e.target.type==='range'){const o=$('output',e.target.closest('label'));const f=e.target.dataset.f,v=e.target.value;if(o)o.textContent=f==='pr'?v+'%':f==='pg'?v+' of '+bk(bd.dataset.id).pages:v+' of '+bk(bd.dataset.id).chapters.length}});
bd.addEventListener('change',e=>{const b=bk(bd.dataset.id),f=e.target.dataset.f;if(!b||!f)return;const v=e.target.value;
 if(f==='shelf'){setShelf(b,v);openBook(b.id)}
 else if(f==='method'){b.method=v;save();openBook(b.id)}
 else if(f==='started'){b.started=v||null;save()}
 else if(f==='fin'){b.fin=v||null;save()}
 else if(f==='cur'){setCh(b,v);save();setTimeout(()=>openBook(b.id),0)}
 else if(f==='pr'){b.pr=+v;if(b.pages)b.pg=Math.min(b.pages,Math.round(b.pr/100*b.pages));save()}
 else if(f==='pg'||f==='pgn'){setPg(b,v);save();setTimeout(()=>openBook(b.id),0)}
 else if(f==='pages'){const n=Math.round(+v);if(n>0){const old=b.pages;b.pages=n;b.pg=old&&b.pg!=null?Math.round(b.pg/old*n):Math.round((b.pr||0)*n/100);b.pagesMan=true;b.pagesEpub=false;save();setTimeout(()=>openBook(b.id),0)}}
 else if(f==='custom'){const n=e.target.dataset.name;b.custom=e.target.checked?[...new Set([...b.custom,n])]:b.custom.filter(x=>x!==n);save()}});
bd.addEventListener('close',()=>{render()});
dq.addEventListener('close',()=>{demoStop();render()});

/* ---------- generic small form dialog ---------- */
function openForm(title,fields,submit,cta='Save'){fm.classList.remove('authwide');
 fm.innerHTML=`<form class="fmbody"><h4 style="font:700 22px Space Grotesk,system-ui,sans-serif;margin:0 0 14px">${title}</h4>${fields}<div class="acts" style="margin-top:18px"><button class="btn pri" type="submit">${cta}</button><button class="btn" type="button" data-act="close-dlg">Cancel</button></div></form>`;
 $('form',fm).onsubmit=e=>{e.preventDefault();submit(new FormData(e.target));fm.close()};fm.showModal();const f=$('input,select,textarea',fm);if(f&&f.tagName!=='SELECT')f.focus();else{fm.setAttribute('tabindex','-1');try{fm.focus({preventScroll:true})}catch(e){}}}

/* ---------- DISCOVER ---------- */
let dm='';
function vDiscover(){const done=onShelf('finished').length;
 if(done<GOAL_UNLOCK)return `<div class="inner"><div class="pagehead"><div><h2>Suggestions unlock at ${GOAL_UNLOCK} books</h2><p>Log ${GOAL_UNLOCK-done} more finished books and Readers App will start suggesting what to read next. No ads, no buy buttons.</p></div></div>${meter(done,GOAL_UNLOCK)}<div class="btnrow"><button class="btn pri" data-go="shelf">Add books on My Shelf</button></div>${importCard(true)}</div>`;
 const ls=lanes(dm);
 return `<div class="inner"><div class="pagehead"><div><h2>Picked for you</h2><p>Some picks match your taste, and some are here to take you somewhere new. Nothing is sponsored.</p></div></div>${importCard()}
 <div class="chips" role="group" aria-label="Filter by mood"><button class="chip" aria-pressed="${!dm}" data-act="mood" data-m="">All moods</button>${MOODS.map(m=>`<button class="chip" aria-pressed="${dm===m}" data-act="mood" data-m="${m}">${m}</button>`).join('')}</div>
 ${ls.length?ls.map(l=>`<section class="lane lane-${l.k}"><div class="lanehd"><h3>${esc(l.title)}</h3><p>${esc(l.sub)}</p></div><div class="rcs">${l.items.map(x=>recCard(x)).join('')}</div></section>`).join(''):`<div class="card"><p style="margin:0">No more ${dm?esc(dm.toLowerCase())+' ':''}suggestions right now. Try another mood or finish a few more books.</p></div>`}</div>`}

/* ---------- CLUBS ---------- */
let cid=null,cch=null;
function vClubs(){
 const head=`<div class="pagehead clhd"><div><h2>Book clubs</h2></div>${CLS().length?`<div class="btnrow" style="margin:0">${cloud.user?'<button class="btn" data-act="joinclub" aria-label="Join with code"><span class="lg">Join with code</span><span class="sm">Join</span></button>':''}<button class="btn pri" data-act="newclub" aria-label="Start a club"><span class="lg">Start a club</span><span class="sm">+ Start</span></button></div>`:''}</div>${cloud.on&&!cloud.user?'<div class="card" style="margin-bottom:16px"><p style="margin:0 0 10px"><b>These are demo clubs.</b> Sign in to start real clubs and invite friends with a code.</p><button class="btn pri" data-act="signin">Sign in or sign up</button></div>':''}`;
 if(!CLS().length)return `<div class="inner">${head}${invitesCard()}${clubsEmpty()}</div>`;
 const cl=CLS().find(c=>c.id===cid)||CLS()[0];if(cid!==cl.id){cid=cl.id;cch=null}
 if(!cl.bookId)return vBetween(cl,head);
 const b=bk(cl.bookId);if(!b)return `<div class="inner">${head}${invitesCard()}<div class="card"><p>The book for this club is no longer in your library.</p><button class="btn danger" data-act="delclub" data-id="${cl.id}">Delete club</button></div></div>`;
 if(!b.chapters){b.chapters=genCh(12);b.cur=Math.round((b.pr||0)*12/100)}
 const n=b.chapters.length,me=nn(b.cur);if(cch==null)cch=Math.max(1,Math.min(me||1,n));
 const nxt=cl.sched.find(s=>me<s.upto),prev=nxt?(cl.sched[cl.sched.indexOf(nxt)-1]||{upto:0}).upto:0;
 const days=nxt?Math.ceil((new Date(nxt.due+'T23:59:59')-Date.now())/864e5):0;
 const mile=nxt?`Chapters ${prev+1} to ${nxt.upto} by ${fmtDate(nxt.due)}`:'You are caught up on every milestone';
 const sub=nxt?`${nxt.upto-me} chapter${nxt.upto-me===1?'':'s'} to go · ${days>0?days+' days left':'due now'}`:'Nice work.';
 const mem=[{n:'You',ch:me,me:1},...cl.members].sort((x,y)=>y.ch-x.ch);
 const posts=cl.posts.filter(p=>p.ch===cch&&(p.pk||null)===(cl.pickId||null)).sort((x,y)=>x.ts.localeCompare(y.ts)),locked=cch>me;
 return `<div class="inner">${head}${invitesCard()}${clubSwitch(cl)}
 <div class="grid club">
 <section class="card clpick"><div class="pickhd"><span class="pk-cv mob" ${cvAttrs(b)} style="background-color:${col(b)}"></span><div class="pk-t"><div class="lbl">Current pick</div><h3 class="ct">${esc(b.t)}</h3><p class="by" style="margin:0 0 14px">${esc(b.a)}</p></div><button type="button" class="pk-more mob" data-act="clmenu" aria-label="Club options" aria-haspopup="true" aria-expanded="false">\u22ef</button></div>
  <div class="pk-menu mob" role="menu">${cl.code?`<div class="pk-code">Invite code <b>${esc(cl.code)}</b></div><button type="button" role="menuitem" data-act="copycode" data-code="${esc(cl.code)}">Copy code</button><button type="button" role="menuitem" data-act="shareinv" data-code="${esc(cl.code)}" data-name="${esc(cl.name)}" data-book="${esc(b.t)}">Share invite</button>`:''}${(!cloud.user||cl.owner===(cloud.user&&cloud.user.id)||!cl.owner)?`<button type="button" role="menuitem" data-act="renclub" data-id="${esc(cl.id)}">Rename club</button>`:''}<button type="button" role="menuitem" class="dng" data-act="delclub" data-id="${cl.id}">Leave club</button></div>
  ${cl.code?`<p class="by dsk" style="margin:0 0 14px">Invite code <b class="code">${esc(cl.code)}</b> <button class="btn" data-act="copycode" data-code="${esc(cl.code)}">Copy</button> <button class="btn pri" data-act="shareinv" data-code="${esc(cl.code)}" data-name="${esc(cl.name)}" data-book="${esc(b.t)}">Share invite</button></p>`:''}
  <div class="chap">${esc(mile)}<small>${sub}</small></div>
  <div class="ticks" aria-hidden="true">${b.chapters.map((_,i)=>`<span class="${i<me?'done':i===me?'cur':''}"></span>`).join('')}</div>
  <p class="by" style="margin:6px 0 0">You are on chapter ${Math.min(me+1,n||1)} of ${n}</p>${nudgeLine(cl,me)}
  <div class="btnrow">${rdCan(b)?`<button class="btn pri" data-act="rdopen" data-id="${esc(b.id)}">Read it here</button>`:''}${me<n?`<button class="btn${rdCan(b)?'':' pri'}" data-act="clubnext" data-id="${esc(b.id)}">Finished chapter ${me+1}</button>`:`<button class="btn pri" data-act="finish" data-id="${esc(b.id)}">Mark book finished</button>${(!cloud.user||cl.owner===(cloud.user&&cloud.user.id)||!cl.owner)?`<button class="btn" data-act="finishpick" data-id="${esc(cl.id)}">Close the book for the club</button>`:''}`}${(!cloud.user||cl.owner===(cloud.user&&cloud.user.id)||!cl.owner)?`<button class="btn dsk" data-act="renclub" data-id="${esc(cl.id)}">Rename club</button>`:''}<button class="btn dsk" data-act="delclub" data-id="${cl.id}">Leave club</button></div></section>
 ${acc('members','Members',mem.length+' \u00b7 You on chapter '+Math.min(me+1,n||1),`<section class="card"><h3 class="ct">Members <small>${mem.length}</small></h3>${mem.map(m=>`<div class="mem"><span class="av${m.me?' me':''}">${esc(initials(m.n))}</span><span class="mn">${esc(m.n)}</span><span class="mp">Chapter ${Math.min(nn(m.ch)+1,n||1)}</span><span class="bar"><i style="width:${n?Math.min(100,nn(m.ch)/n*100):0}%"></i></span></div>`).join('')}</section>`,false)}</div>
 ${acc('events','Events',evPrev(cl),evSection(cl),!!(cl.events||[]).length)}
 ${acc('disc','Discussion','Chapter '+cch+' \u00b7 '+(locked?'locked':posts.length+' comment'+(posts.length===1?'':'s')),`<section class="card" style="margin-top:16px"><div class="pagehead" style="margin-bottom:10px"><h3 class="ct" style="margin:0">Discussion</h3><label class="chsel">Chapter <select data-act="chsel">${b.chapters.map((t,i)=>`<option value="${i+1}"${i+1===cch?' selected':''}>${i+1}${i+1>me?' (locked)':''}</option>`).join('')}</select></label></div>
 ${locked?`<div class="lock"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><div><b>Chapter ${cch} is locked</b><br><small>${cloud.user?'Finish chapter '+(me+1)+(cch>me+1?' through '+cch:'')+' to read the comments.':posts.length+' comment'+(posts.length===1?'':'s')+' waiting. Finish chapter '+(me+1)+(cch>me+1?' through '+cch:'')+' to read them.'}</small></div></div>`
 :`${posts.length?posts.map(p=>`<div class="post"><span class="av${(p.who==='You'||(cloud.user&&p.uid===cloud.user.id))?' me':''}">${esc(initials(p.who))}</span><div><b>${esc(p.who)}</b> <small>${ago(p.ts)}${p.ed?' · edited':''}</small><p>${esc(p.text)}</p>${cloud.user&&p.uid&&p.uid===cloud.user.id?`<small class="pact"><button type="button" class="lnk" data-act="epost" data-id="${esc(p.id)}">Edit</button> · <button type="button" class="lnk" data-act="dpost" data-id="${esc(p.id)}">Delete</button></small>`:''}${cloud.user&&p.uid&&p.uid!==cloud.user.id?`<small class="pact"><button type="button" class="lnk" data-act="rpost" data-id="${esc(p.id)}" data-who="${esc(p.who)}">Report</button> · <button type="button" class="lnk" data-act="bpost" data-uid="${esc(p.uid)}" data-who="${esc(p.who)}">Block</button></small>`:''}</div></div>`).join(''):'<p class="hint">No comments on this chapter yet. Start the conversation.</p>'}
 <form class="composer" data-form="post"><input name="text" required maxlength="400" placeholder="Add to the chapter ${cch} discussion" aria-label="Add a comment"><button class="btn pri" type="submit">Post</button></form>`}</section>`,false)}${acc('board','Boards',bdPrev(cl),bdSection(cl),false,BD.c===cl.id&&!!BD.b)}</div>`}
function accSt(){const o=store.get('readers.clacc',{});return o&&typeof o==='object'?o:{}}
function acc(k,t,prev,html,def,force){if(!html)return '';const o=accSt(),op=!!force||(o[k]!==undefined?!!o[k]:!!def);
 return `<div class="acc${op?' open':''}" data-k="${k}"><button type="button" class="acch" data-act="acc" data-k="${k}" aria-expanded="${op}"><span class="clacct"><b>${t}</b><small>${esc(prev)}</small></span><i class="clchv" aria-hidden="true">\u203a</i></button>${html}</div>`}
function evPrev(cl){const ev=(cl.events||[]).slice().sort((a,b)=>String(a.s).localeCompare(String(b.s)));if(!ev.length)return 'None yet';
 const now=Date.now()-36e5,e=ev.find(x=>new Date(x.s).getTime()>=now)||ev[ev.length-1],d=new Date(e.s);
 return d.toLocaleDateString(undefined,{weekday:'short'})+' '+d.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})+(ev.length>1?' \u00b7 +'+(ev.length-1)+' more':'')}
function bdPrev(cl){const n=(cl.boards||[]).filter(b=>!b.arch).length;return n+' board'+(n===1?'':'s')}
function clubSwitch(cl){const cs=CLS();if(cs.length<2)return '';
 const i=cs.findIndex(c=>c.id===cl.id);
 const card=c=>{const b=bk(c.bookId),n=b&&b.chapters?b.chapters.length:0,me=b?nn(b.cur):0,on=c.id===cl.id;
  const grp=c.members&&c.members.length?Math.round((c.members.reduce((a,m)=>a+nn(m.ch),0)+me)/(c.members.length+1)):me;
  return `<button type="button" class="cs-c${on?' on':''}" data-act="club" data-id="${esc(c.id)}" aria-current="${on}">
   <span class="cs-cv" ${b?cvAttrs(b):''} style="background-color:${b?col(b):'var(--line)'}"></span>
   <span class="cs-t"><b>${esc(c.name)}</b><small>${b?esc(b.t):'Choosing the next book'}${n?` \u00b7 group on ${Math.min(grp+1,n)} of ${n}`:''}</small></span></button>`};
 return `<div class="cswitch">
 <button type="button" class="cs-a" data-act="csnav" data-d="-1" aria-label="Previous club"${i<=0?' disabled':''}>\u2039</button>
 <div class="cs-r" id="csr" role="group" aria-label="Your clubs">${cs.map(card).join('')}</div>
 <button type="button" class="cs-a" data-act="csnav" data-d="1" aria-label="Next club"${i>=cs.length-1?' disabled':''}>\u203a</button>
 <div class="cs-d">${cs.map((c,k)=>`<button type="button" class="${k===i?'on':''}" data-act="club" data-id="${esc(c.id)}" aria-label="Show ${esc(c.name)}" aria-current="${k===i}"><i></i></button>`).join('')}</div>
 </div>`}
function csCenter(){const r=$('#csr');if(!r)return;const on=r.querySelector('.cs-c.on');if(!on)return;
 const rb=r.getBoundingClientRect(),ob=on.getBoundingClientRect();
 r.scrollLeft=Math.max(0,r.scrollLeft+(ob.left-rb.left)-(rb.width-ob.width)/2)}
function csNav(d){const cs=CLS(),i=cs.findIndex(c=>c.id===cid),j=i+d;
 if(j>=0&&j<cs.length){cid=cs[j].id;cch=null;render()}}
function nomRow(cl,n,own){return `<div class="nomr"><button type="button" class="nomt" data-act="peekbook" data-m="nom" data-c="${esc(cl.id)}" data-nid="${esc(n.id)}" data-mine="${n.mine?1:0}" data-t="${esc(n.title)}" data-a="${esc(n.author||'')}" data-pg="${n.pages||0}"><b>${esc(n.title)}</b><small>${esc(n.author||'')}${n.pages?' \u00b7 '+n.pages+' pages':''}${n.name?' \u00b7 put up by '+esc(n.name):''}</small></button>
 ${own?`<button class="btn pri" data-act="startpick" data-c="${esc(cl.id)}" data-t="${esc(n.title)}" data-a="${esc(n.author||'')}" data-pg="${n.pages||0}">Read this next</button>`:''}
 ${(own||n.mine)?`<button class="icb" data-act="unnom" data-id="${esc(n.id)}" aria-label="Remove ${esc(n.title)}">\u00d7</button>`:''}</div>`}
/* ---------- CLUB BOARDS ---------- */
let BD={c:null,b:null,t:null,posts:[],busy:false};
const bdTop=()=>{const x=$('#bdsec');if(x&&x.scrollIntoView)x.scrollIntoView({block:'start'})};
function bdLoad(){const id=BD.b;BD.busy=true;return db.boardPosts(id).then(r=>{if(BD.b!==id)return;BD.posts=r.map(p=>({id:p.id,uid:p.user_id,who:p.name||'Reader',parent:p.parent_id,title:p.title,body:p.body,ts:p.created_at,ed:p.edited_at}));BD.busy=false;render()}).catch(x=>{BD.busy=false;fail(x);render()})}
function bdPostHtml(p,own){const mine=cloud.user&&p.uid===cloud.user.id;
 return `<div class="post"><span class="av${mine?' me':''}">${esc(initials(p.who))}</span><div><b>${esc(p.who)}</b> <small>${ago(p.ts)}${p.ed?' · edited':''}</small><p class="evd" style="margin-top:2px">${esc(p.body)}</p><small class="pact">${mine?`<button type="button" class="lnk" data-act="bdedit" data-id="${esc(p.id)}">Edit</button> · <button type="button" class="lnk" data-act="bdpdel" data-id="${esc(p.id)}">Delete</button>`:`<button type="button" class="lnk" data-act="bdrep" data-id="${esc(p.id)}" data-who="${esc(p.who)}">Report</button> · <button type="button" class="lnk" data-act="bdblk" data-uid="${esc(p.uid)}" data-who="${esc(p.who)}">Block</button>${own?` · <button type="button" class="lnk" data-act="bdpdel" data-id="${esc(p.id)}">Remove</button>`:''}`}</small></div></div>`}
function bdSection(cl){if(!cloud.user)return '';const own=cl.owner===cloud.user.id,bs=cl.boards||[],live=bs.filter(b=>!b.arch),arch=own?bs.filter(b=>b.arch):[];
 if(!bs.length)return '';
 const on=BD.c===cl.id?live.find(b=>b.id===BD.b):null;let head='',body='',crumb='';
 if(on&&BD.t){const th=BD.posts.find(p=>p.id===BD.t&&!p.parent);
  if(!th)body=BD.busy?'<p class="hint" style="margin:0">Loading...</p>':`<p class="hint" style="margin:0">This thread is gone.</p><div class="btnrow"><button class="btn" data-act="bdback">Back to ${esc(on.name)}</button></div>`;
  else{const rs=BD.posts.filter(p=>p.parent===th.id);
   head=`<button class="btn pri mob" data-act="bdreply" data-id="${esc(th.id)}">Reply</button>`;crumb=`<button type="button" class="lnk" data-act="bdback">\u2039 ${esc(on.name)}</button>`;
   body=`<div class="btnrow dsk" style="margin:0 0 10px"><button class="btn" data-act="bdback">‹ ${esc(on.name)}</button></div><h4 style="margin:0 0 6px;font:700 18px Space Grotesk,system-ui,sans-serif;overflow-wrap:anywhere">${esc(th.title)}</h4>${bdPostHtml(th,own)}<div class="lbl" style="margin:12px 0 4px">${rs.length} repl${rs.length===1?'y':'ies'}</div>${rs.map(p=>bdPostHtml(p,own)).join('')}<div class="btnrow dsk"><button class="btn pri" data-act="bdreply" data-id="${esc(th.id)}">Reply</button></div>`}}
 else if(on){const ths=BD.posts.filter(p=>!p.parent).map(t=>{const rs=BD.posts.filter(p=>p.parent===t.id);return{t,n:rs.length,last:rs.length?rs[rs.length-1].ts:t.ts}}).sort((x,y)=>y.last.localeCompare(x.last));
  head=`<button class="btn pri" data-act="bdnew">+ New thread</button>`;crumb=`<button type="button" class="lnk" data-act="bdback">\u2039 Boards</button><span>/</span><b>${esc(on.name)}</b>`;
  body=`<div class="btnrow dsk" style="margin:0 0 10px"><button class="btn" data-act="bdback">‹ All boards</button></div><div class="lbl dsk">${esc(on.name)}</div>${BD.busy&&!ths.length?'<p class="hint" style="margin:6px 0 0">Loading...</p>':ths.length?ths.map(x=>`<button type="button" class="bdth" data-act="bdthread" data-id="${esc(x.t.id)}"><b>${esc(x.t.title)}</b><small>${esc(x.t.who)} · ${x.n} repl${x.n===1?'y':'ies'} · ${ago(x.last)}</small></button>`).join(''):'<p class="hint" style="margin:6px 0 0">No threads yet. Start the first one.</p>'}`}
 else{head=own?`<button class="btn" data-act="bdadd" data-c="${esc(cl.id)}">+ Add board</button>`:'';
  body=(live.length?live.map(b=>`<div class="bdrow"><button type="button" class="bdth" data-act="bdopen" data-c="${esc(cl.id)}" data-id="${esc(b.id)}"><b>${esc(b.name)}</b></button>${own?`<button class="btn dsk" data-act="bdren" data-id="${esc(b.id)}">Rename</button><button class="btn dsk" data-act="bdarch" data-id="${esc(b.id)}">Archive</button><button type="button" class="bdmore mob" data-act="bdmenu" aria-label="Options for ${esc(b.name)}" aria-haspopup="true">\u22ef</button><div class="bdmenu mob" role="menu"><button type="button" role="menuitem" data-act="bdren" data-id="${esc(b.id)}">Rename</button><button type="button" role="menuitem" data-act="bdarch" data-id="${esc(b.id)}">Archive</button></div>`:''}</div>`).join(''):'<p class="hint" style="margin:0">No boards right now.</p>')
   +(arch.length?`<details class="bdarchd"><summary>Archived boards (${arch.length})</summary><p class="hint" style="margin:0 0 6px">Members can't see these. Each is deleted for good 14 days after it was archived.</p>${arch.map(b=>{const left=Math.max(0,Math.ceil(14-(Date.now()-new Date(b.arch))/864e5));return `<div class="bdrow"><span class="bdn"><b>${esc(b.name)}</b><small>${left} day${left===1?'':'s'} left</small></span><button class="btn" data-act="bdres" data-id="${esc(b.id)}">Restore</button><button class="btn" data-act="bdkill" data-id="${esc(b.id)}">Delete now</button></div>`}).join('')}</details>`:'')}
 return `<section class="card" style="margin-top:16px" id="bdsec"><div class="pagehead${crumb?' bdhd':''}" style="margin-bottom:10px"><h3 class="ct" style="margin:0">Club boards</h3>${crumb?`<div class="bdcrumb mob">${crumb}</div>`:''}${head}</div>${body}</section>`}
function bdFind(id){for(const c of CLS()){const b=(c.boards||[]).find(x=>x.id===id);if(b)return{cl:c,b}}return null}
function bdCl(){return CLS().find(c=>c.id===BD.c)}
async function bdAfter(msg){await loadClubs();if(msg)toast(msg);render()}
/* ---------- CLUB EVENTS (club only) ---------- */
function evWhen(e){const a=new Date(e.s),o={weekday:'short',month:'short',day:'numeric'},t={hour:'numeric',minute:'2-digit'};
 let r=a.toLocaleDateString(undefined,o)+' at '+a.toLocaleTimeString(undefined,t);
 if(e.e){const b=new Date(e.e);r+=' to '+b.toLocaleTimeString(undefined,t)}return r}
function evCard(cl,e,own){const me=cloud.user.id,going=e.going.includes(me),where=[e.venue,e.city].filter(Boolean).join(', ');
 const tn=e.thumb?`<button type="button" class="evth" data-act="evfly" data-id="${esc(e.id)}" aria-label="See the flyer for ${esc(e.title)}"><img src="${esc(e.thumb)}" alt=""></button>`:`<div class="evth ph" aria-hidden="true"><b>${esc(new Date(e.s).toLocaleDateString(undefined,{month:'short'}))}</b><span>${new Date(e.s).getDate()}</span></div>`;
 return `<div class="evc">${tn}<div class="evb"><div class="evt"><b>${esc(e.title)}</b><span class="evtag">Club only</span></div>
  <p class="by" style="margin:2px 0 0">${esc(evWhen(e))}</p>
  ${where?`<p class="by" style="margin:2px 0 0">${esc(where)}</p>`:''}${e.address?`<p class="by" style="margin:2px 0 0">${esc(e.address)}</p>`:''}
  ${e.online&&e.link?`<p class="by" style="margin:2px 0 0"><a href="${esc(e.link)}" target="_blank" rel="noopener noreferrer">Join online</a></p>`:e.online?'<p class="by" style="margin:2px 0 0">Online event</p>':''}
  ${e.desc?`<p class="evd">${esc(e.desc)}</p>`:''}
  <div class="btnrow" style="margin-top:10px"><button class="btn${going?'':' pri'}" data-act="evgo" data-id="${esc(e.id)}" aria-pressed="${going}">${going?'You are going':'I am going'}${e.going.length?' \u00b7 '+e.going.length:''}</button><button class="btn" data-act="evcal" data-id="${esc(e.id)}">Add to calendar</button>${own?`<button class="btn" data-act="evshare" data-id="${esc(e.id)}">Share</button><button class="btn" data-act="evedit" data-c="${esc(cl.id)}" data-id="${esc(e.id)}">Edit</button><button class="btn" data-act="evdel" data-id="${esc(e.id)}">Delete</button>`:''}</div></div></div>`}
function evSection(cl){if(!cloud.user)return '';const own=cl.owner===cloud.user.id,ev=cl.events||[];
 if(!ev.length&&!own)return '';
 return `<section class="card" style="margin-top:16px"><div class="pagehead" style="margin-bottom:10px"><h3 class="ct" style="margin:0">Upcoming events</h3>${own?`<button class="btn" data-act="evadd" data-c="${esc(cl.id)}">+ Add event</button>`:''}</div>
 ${ev.length?ev.map(e=>evCard(cl,e,own)).join(''):'<p class="hint" style="margin:0">No events yet. Add a meetup, a watch party or a read along and your members can say they are going.</p>'}</section>`}
function evFind(id){for(const c of CLS()){const e=(c.events||[]).find(x=>x.id===id);if(e)return{cl:c,e}}return null}
function imgShrink(file,max,sq,limit){return new Promise((res,rej)=>{const im=new Image(),u=URL.createObjectURL(file);
 im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('That file could not be read as an image.'))};
 im.onload=()=>{URL.revokeObjectURL(u);const c=document.createElement('canvas'),x=c.getContext('2d');
  let w=im.width,h=im.height,sx=0,sy=0,sw=w,sh=h;
  if(sq){const m=Math.min(w,h);sx=(w-m)/2;sy=(h-m)/2;sw=sh=m;c.width=c.height=max}
  else{const k=Math.min(1,max/Math.max(w,h));c.width=Math.round(w*k);c.height=Math.round(h*k)}
  x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,sx,sy,sw,sh,0,0,c.width,c.height);
  let q=.8,d=c.toDataURL('image/jpeg',q);while(d.length>limit&&q>.3){q-=.1;d=c.toDataURL('image/jpeg',q)}
  d.length>limit?rej(new Error('That image is too large. Try a smaller one.')):res(d)};im.src=u})}
function evForm(cl,e){const p=n=>String(n).padStart(2,'0'),a=e?new Date(e.s):null,b=e&&e.e?new Date(e.e):null;
 const dv=a?`${a.getFullYear()}-${p(a.getMonth()+1)}-${p(a.getDate())}`:'',tv=a?`${p(a.getHours())}:${p(a.getMinutes())}`:'',ev2=b?`${p(b.getHours())}:${p(b.getMinutes())}`:'';
 openForm(e?'Edit event':'Add an event',`<div class="fld"><label>Title<input name="t" required maxlength="80" value="${esc(e?e.title:'')}" placeholder="December meetup"></label></div>
 <div class="fld"><label>Date<input name="d" type="date" required value="${dv}"></label></div>
 <div class="fld"><label>Starts<input name="st" type="time" required value="${tv}"></label></div>
 <div class="fld"><label>Ends (optional)<input name="et" type="time" value="${ev2}"></label></div>
 <div class="fld"><label>Venue<input name="v" maxlength="80" value="${esc(e?e.venue:'')}" placeholder="Corner Cafe"></label></div>
 <div class="fld"><label>Address<input name="ad" maxlength="200" value="${esc(e?e.address:'')}"></label></div>
 <div class="fld"><label>City<input name="ci" maxlength="80" value="${esc(e?e.city:'')}"></label></div>
 <div class="fld"><label><input name="on" type="checkbox"${e&&e.online?' checked':''}> This event is online</label></div>
 <div class="fld"><label>Link for online events<input name="ln" type="url" maxlength="300" value="${esc(e?e.link:'')}" placeholder="https://"></label></div>
 <div class="fld"><label>Description<textarea name="ds" maxlength="1000" rows="4">${esc(e?e.desc:'')}</textarea></label></div>
 <div class="fld"><label>Flyer (optional)<input name="fl" type="file" accept="image/*"></label></div>
 <p class="hint" style="margin:0">Only members of ${esc(cl.name)} can see this. Your flyer is shrunk to a small size automatically.</p>`,
 async f=>{try{
  const st=new Date(f.get('d')+'T'+f.get('st'));if(isNaN(st))throw new Error('Check the date and start time.');
  let en=null;if(f.get('et')){en=new Date(f.get('d')+'T'+f.get('et'));if(en<=st)en=new Date(en.getTime()+864e5)}
  const row={title:f.get('t').trim(),starts_at:st.toISOString(),ends_at:en?en.toISOString():null,venue:(f.get('v')||'').trim()||null,address:(f.get('ad')||'').trim()||null,city:(f.get('ci')||'').trim()||null,online:!!f.get('on'),link:(f.get('ln')||'').trim()||null,description:(f.get('ds')||'').trim()||null};
  const file=f.get('fl');let img=null;
  if(file&&file.size){row.thumb=await imgShrink(file,160,true,19000);img=await imgShrink(file,900,false,380000)}
  if(e)await db.editEvent(e.id,row,img);else await db.addEvent({...row,club_id:cl.id,owner:cloud.user.id},img);
  await loadClubs();toast(e?'Event updated':'Event added');render()}catch(x){fail(x)}},e?'Save':'Add event')}
async function evShare(id){const r=evFind(id);if(!r)return;const e=r.e,where=[e.venue,e.address,e.city].filter(Boolean).join(', ');
 const text=[e.title,evWhen(e),where,e.online&&e.link?'Online: '+e.link:'',e.desc,'','Hosted by '+r.cl.name+' on Readers App: https://www.readersbook.club'].filter((x,i)=>x||i===(e.desc?5:4)).join('\n').replace(/\n{3,}/g,'\n\n');
 let file=null;
 if(e.thumb){try{const img=await db.flyer(id);if(img){const b=await (await fetch(img)).blob();file=new File([b],'flyer.jpg',{type:'image/jpeg'})}}catch(x){}}
 try{
  if(navigator.share){const d={title:e.title,text};
   if(file&&navigator.canShare&&navigator.canShare({files:[file]}))d.files=[file];
   await navigator.share(d);track('event_shared');return}
 }catch(x){if(x&&x.name==='AbortError')return}
 try{await navigator.clipboard.writeText(text);track('event_shared');toast(file?'Text copied. Save the flyer from the event to add it to your post.':'Text copied. Paste it into your post.')}catch(x){openForm('Copy your event text',`<div class="fld"><label>Event text<textarea rows="8" readonly onfocus="this.select()">${esc(text)}</textarea></label></div>`,()=>{},'Done')}}
function evCal(e){const z=d=>new Date(d).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z',q=t=>String(t||'').replace(/\\/g,'\\\\').replace(/;/g,'\;').replace(/,/g,'\\,').replace(/\n/g,'\\n');
 const end=e.e||new Date(new Date(e.s).getTime()+72e5).toISOString(),loc=[e.venue,e.address,e.city].filter(Boolean).join(', ');
 const t=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Readers App//EN','BEGIN:VEVENT','UID:'+e.id+'@readersbook.club','DTSTAMP:'+z(Date.now()),'DTSTART:'+z(e.s),'DTEND:'+z(end),'SUMMARY:'+q(e.title),loc?'LOCATION:'+q(loc):'',e.desc||e.link?'DESCRIPTION:'+q([e.desc,e.link].filter(Boolean).join('\n')):'','END:VEVENT','END:VCALENDAR'].filter(Boolean).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/calendar'}));a.download='event.ics';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function vBetween(cl,head){
 const own=!cloud.user||cl.owner===(cloud.user&&cloud.user.id)||!cl.owner;
 const noms=(cl.noms||[]).map(n=>({...n,mine:!cloud.user||n.user_id===(cloud.user&&cloud.user.id)}));
 const past=cl.past||[];
 const have=new Set(noms.map(n=>n.title.toLowerCase()).concat(past.map(x=>(x.book_title||'').toLowerCase())));
 const want=onShelf('want').filter(x=>!have.has(x.t.toLowerCase())).slice(0,6);
 return `<div class="inner">${head}${invitesCard()}${clubSwitch(cl)}
 <section class="card"><div class="lbl">${esc(cl.name)}</div><h3 class="ct">Choosing what to read next</h3>
 <p class="hint" style="margin:0 0 16px">${noms.length?`${noms.length} book${noms.length===1?'':'s'} on the table.${own?' Pick one when the club has had its say.':' Your club owner starts the next one.'}`:'This club has no book right now. Put up something you would like to read together and the club can pick from the table.'}</p>
 ${noms.length?`<div class="noms">${noms.map(n=>nomRow(cl,n,own)).join('')}</div>`:''}
 <div class="btnrow"><button class="btn" data-act="nomfree" data-c="${esc(cl.id)}">Put up a book</button>${own?`<button class="btn" data-act="renclub" data-id="${esc(cl.id)}">Rename club</button>`:''}<button class="btn" data-act="delclub" data-id="${esc(cl.id)}">Leave club</button></div></section>
 ${evSection(cl)}
 ${bdSection(cl)}
 ${want.length?`<section class="card"><h3 class="ct">From your Want to Read</h3><p class="hint" style="margin:0 0 12px">Tap one to read about it first.</p>
  <div class="nomsug">${want.map(x=>`<button type="button" class="sug" data-act="peekbook" data-m="sug" data-c="${esc(cl.id)}" data-t="${esc(x.t)}" data-a="${esc(x.a)}" data-pg="${x.pages||0}"><span class="cv3" ${cvAttrs(x)} style="background-color:${col(x)}"></span><span class="alt"><b>${esc(x.t)}</b><small>${esc(x.a)}</small></span></button>`).join('')}</div></section>`:''}
 ${past.length?`<section class="card"><h3 class="ct">Read together before <small>${past.length}</small></h3>
  ${past.map((x,i)=>{const n=x.id&&i<3?cl.posts.filter(p=>p.pk===x.id).length:0;return `<div class="pastw"><button type="button" class="pastr" data-act="peekbook" data-m="past" data-t="${esc(x.book_title||'')}" data-a="${esc(x.book_author||'')}"><b>${esc(x.book_title)}</b><small>${esc(x.book_author||'')}${x.finished_at?' \u00b7 finished '+fmtDate(x.finished_at.slice(0,10)):''}</small></button>${n?`<button type="button" class="lnk pastc" data-act="pastposts" data-c="${esc(cl.id)}" data-pk="${esc(x.id)}">Read ${n} comment${n===1?'':'s'}</button>`:''}</div>`}).join('')}</section>`:''}
 </div>`}
function renameClub(id){const cl=CLS().find(c=>c.id===id);if(!cl)return;
 openForm('Rename this club',`<div class="fld"><label>Club name<input name="n" value="${esc(cl.name)}" maxlength="80" required></label></div><p class="hint" style="margin:0">Everyone in the club sees the new name.</p>`,async f=>{
  const n=(f.get('n')||'').trim();if(!n||n===cl.name)return;
  try{if(cloud.user){await db.renameClub(id,n);await loadClubs()}
   else{const c=S.clubs.find(x=>x.id===id);if(c){c.name=n;save()}}
   toast('Renamed to '+n);render()}catch(e){fail(e)}},'Rename')}
function clubFinish(id){const cl=CLS().find(c=>c.id===id);if(!cl)return;
 openForm('Close this book?',`<p style="margin:0">Everyone has reached the end of <b>${esc(cl.bt||'this book')}</b>. Closing it moves the club on to choosing what to read next. The discussion stays readable.</p>`,
  async()=>{try{if(cloud.user&&cl.owner){await db.finishPick(id);await loadClubs()}
   else{const c=S.clubs.find(x=>x.id===id);if(c){c.past=[...(c.past||[]),{book_title:c.bt||bk(c.bookId)?.t||'Untitled',book_author:c.ba||'',finished_at:new Date().toISOString()}];c.bookId=null;c.bt=null;c.posts=[];save()}}
   cch=null;toast('Book closed. Time to pick the next one.');render()}catch(e){fail(e)}},'Close the book')}
function nomFree(cid2){openForm('Put up a book',`<div class="fld"><label>Title<input name="t" required maxlength="200" placeholder="The Wager"></label></div><div class="fld"><label>Author<input name="a" maxlength="200" placeholder="David Grann"></label></div><div class="fld"><label>Pages<input name="pg" type="number" min="0" max="20000" placeholder="352"></label></div>`,
  async f=>{try{await addNom(cid2,f.get('t').trim(),(f.get('a')||'').trim(),+f.get('pg')||0)}catch(e){fail(e)}},'Put it up')}
async function addNom(cid2,t,a,pg){if(!t)return;
 if(cloud.user){await db.nominate(cid2,t,a,pg,S.profile.name||'Reader');await loadClubs()}
 else{const c=S.clubs.find(x=>x.id===cid2);if(c){c.noms=[...(c.noms||[]),{id:'n'+Date.now(),user_id:'me',name:S.profile.name||'Reader',title:t,author:a,pages:pg}];save()}}
 toast('Added '+t);render()}
async function dropNom(id){try{if(cloud.user){await db.unnominate(id);await loadClubs()}
 else{S.clubs.forEach(c=>{if(c.noms)c.noms=c.noms.filter(n=>n.id!==id)});save()}
 render()}catch(e){fail(e)}}
function startPick(el){const cid2=el.dataset.c,t=el.dataset.t,a=el.dataset.a,pg=+el.dataset.pg||0;
 openForm('Start '+t,`<p class="hint" style="margin:0 0 14px">How many chapters does it have? Each one gets its own thread, and everybody starts again at zero.</p><div class="fld"><label>Chapters<input name="n" type="number" min="2" max="200" value="12" required></label></div>`,
  async f=>{const n=Math.max(2,Math.min(200,+f.get('n')||12)),chs=genCh(n);
   try{if(cloud.user){await db.startPick(cid2,t,a,pg,chs);await loadClubs()}
    else{const c=S.clubs.find(x=>x.id===cid2);if(c){let bb=S.books.find(x=>x.id===key(t,a));if(!bb)bb=addBook({t,a,pages:pg},'reading');bb.chapters=chs;bb.cur=0;
     c.bookId=bb.id;c.bt=t;c.ba=a;c.noms=[];c.members=(c.members||[]).map(m=>({...m,ch:0}));save()}}
    cch=null;toast('Reading '+t+' next');render()}catch(e){fail(e)}},'Start reading it')}
function clubNext(id){const b=bk(id);if(b&&b.chapters&&b.cur<b.chapters.length){b.cur++;stkBump(b,{pg:b.pg||0,pr:b.pr||0,cur:b.cur-1});track('chapter_finished');save();toast('Chapter '+b.cur+' done. Chapter '+b.cur+' discussion unlocked.');cch=b.cur;render()}}
function newClub(){const opts=S.books.filter(b=>b.shelf==='reading'||b.shelf==='want');
 if(!opts.length)return toast('Add a book to your shelf first');
 openForm('Start a book club',`<div class="fld"><label>Club name<input name="name" required maxlength="40" placeholder="Sunday Page Turners"></label></div><div class="fld"><label>Book<select name="book">${opts.map(b=>`<option value="${esc(b.id)}">${esc(b.t)}</option>`).join('')}</select></label></div><div class="fld"><label>Chapters to discuss<input name="n" type="number" min="2" max="60" value="12"></label></div>`,
 fd=>{const b=bk(fd.get('book')),n=Math.max(2,Math.min(60,+fd.get('n')||12));
  if(!b.chapters){b.chapters=genCh(n);b.cur=Math.round((b.pr||0)*n/100)}
  const d=k=>new Date(Date.now()+k*864e5).toISOString().slice(0,10),N=b.chapters.length;
  const c={id:'c'+Date.now(),name:fd.get('name'),bookId:b.id,members:[],sched:[{upto:Math.ceil(N/2),due:d(14)},{upto:N,due:d(28)}],posts:[]};
  if(cloud.user){const row={name:fd.get('name').trim(),book_title:b.t,book_author:b.a,pages:b.pages||0,chapters:b.chapters,sched:c.sched};
   db.newClub(row,{name:S.profile.name,ch:b.cur||0}).then(async r=>{if(b.shelf==='want'){setShelf(b,'reading');b.fin=null;b.pr=0}await loadClubs();cid=r.id;cch=null;toast('Club created. Invite code '+r.code);render()}).catch(fail);return}
  S.clubs.push(c);if(b.shelf==='want')setShelf(b,'reading'),b.fin=null,b.pr=0;cid=c.id;cch=null;save();toast('Club created');render()},'Create club')}
function joinClub(){openForm('Join a club','<div class="fld"><label>Invite code<input name="code" required maxlength="12" autocapitalize="none" autocomplete="off" placeholder="a1b2c3"></label></div>',
 fd=>{db.join(fd.get('code').trim().toLowerCase(),S.profile.name).then(async r=>{await loadClubs();cid=r.id;cch=null;toast('Joined '+r.name);render()}).catch(fail)},'Join club')}

/* ---------- STATS (all derived from your shelves) ---------- */
function catStats(rated){const rows=[['rating','Overall'],...CATS].map(([k,l])=>{const v=all_(k);return v}).filter(Boolean);
 function all_(k){const l=S.books.filter(b=>metric(b,k));if(!l.length)return null;const nm=k==='rating'?'Overall':(CATS.find(c=>c[0]===k)||[0,k])[1];return{nm,avg:l.reduce((a,b)=>a+metric(b,k),0)/l.length,n:l.length}}
 const ch=rated.filter(b=>method(b)==='chili'),st=rated.filter(b=>method(b)!=='chili'),av=l=>l.length?(l.reduce((a,b)=>a+b.rating,0)/l.length).toFixed(1):'';
 if(!rows.length)return '';
 return `<section class="card" style="margin-top:16px"><h3 class="ct">Your rankings</h3><div class="dist">${rows.map(r=>`<div class="d wide"><span>${r.nm}</span><div class="bar"><i style="width:${r.avg/5*100}%;display:block;height:100%;background:var(--page-orange)"></i></div><span>${r.avg.toFixed(1)}</span></div>`).join('')}</div>${ch.length?`<p class="hint" style="margin:8px 0 0">Romance, in chili peppers: ${av(ch)} average across ${ch.length}. Everything else, in stars: ${av(st)||'none yet'}.</p>`:''}</section>`}
function vStats(){
 const fy=finYear(),all=onShelf('finished'),n=fy.length,goal=S.goal;
 const rated=all.filter(b=>b.rating!=null),avg=rated.length?(rated.reduce((a,b)=>a+b.rating,0)/rated.length).toFixed(1):'None yet';
 const months=Array(12).fill(0);fy.forEach(b=>months[+b.fin.slice(5,7)-1]++);const mx=Math.max(1,...months),cm=new Date().getMonth();
 const dist=[5,4,3,2,1].map(s=>({s,c:rated.filter(b=>Math.round(b.rating)===s).length})),dmx=Math.max(1,...dist.map(d=>d.c));
 const mood={};fy.forEach(b=>b.tags.filter(t=>MOODS.includes(t)).forEach(t=>mood[t]=(mood[t]||0)+1));
 const moods=Object.entries(mood).sort((a,b)=>b[1]-a[1]).slice(0,6);
 const pages=fy.reduce((a,b)=>a+(b.pages||0),0),withP=fy.filter(b=>b.pages),long=withP.slice().sort((a,b)=>b.pages-a.pages)[0];
 const doy=Math.floor((Date.now()-new Date(YEAR,0,0))/864e5),left=Math.max(0,goal-n),dl=Math.max(1,365-doy),proj=Math.round(n/doy*365);
 const ci=2*Math.PI*52,pct=Math.min(1,n/goal);
 const msg=left===0?'Goal reached. Nice work.':`${left} to go, about one book every ${(dl/left).toFixed(1)} days. At your current pace you will finish ${proj}.`;
 return `<div class="inner"><div class="pagehead"><div><h2>${n} books toward your goal of ${goal}</h2><p>${moods.length?`Most read mood this year: ${moods[0][0].toLowerCase()}. `:''}Average rating ${avg}.</p></div><div class="stepper" role="group" aria-label="Yearly goal"><button class="btn" data-act="goal" data-d="-1" aria-label="Lower goal">−</button><span>Goal ${goal}</span><button class="btn" data-act="goal" data-d="1" aria-label="Raise goal">+</button></div></div>
 <div class="grid"><section class="card ringcard"><svg viewBox="0 0 120 120" width="132" height="132" role="img" aria-label="${n} of ${goal} books"><circle cx="60" cy="60" r="52" fill="none" stroke="rgba(127,127,127,.25)" stroke-width="10"/><circle cx="60" cy="60" r="52" fill="none" stroke="var(--page-orange)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${pct*ci} ${ci}" transform="rotate(-90 60 60)"/><text x="60" y="66" text-anchor="middle" font-family="Space Grotesk,system-ui,sans-serif" font-size="26" font-weight="700" fill="currentColor">${Math.round(pct*100)}%</text></svg><p>${msg}</p></section>
 <section class="card"><div class="stat-grid"><div class="kpi"><b>${n}</b><small>Finished in ${YEAR}</small></div><div class="kpi"><b>${pages.toLocaleString()}</b><small>Pages read</small></div><div class="kpi"><b>${withP.length?Math.round(pages/withP.length):0}</b><small>Avg pages per book</small></div></div>${long?`<p class="hint" style="margin:0">Longest read: <b>${esc(long.t)}</b> (${long.pages} pages)</p>`:''}</section></div>
 <section class="card" style="margin-top:16px"><h3 class="ct">Books finished by month</h3><div class="mbars">${months.map((v,i)=>`<div class="mb"><span class="mv">${v||''}</span><i class="${i===cm?'cur':''}" style="height:${v/mx*100}%"></i><small>${'JFMAMJJASOND'[i]}</small></div>`).join('')}</div></section>
 ${catStats(rated)}<div class="grid" style="margin-top:16px"><section class="card"><h3 class="ct">How you rate</h3><div class="dist">${dist.map(d=>`<div class="d"><span>${d.s} ★</span><div class="bar"><i style="width:${d.c/dmx*100}%;display:block;height:100%;background:var(--page-orange)"></i></div><span>${d.c}</span></div>`).join('')}</div></section>
 <section class="card"><h3 class="ct">Moods you read</h3>${moods.length?`<div class="chips" style="margin:0">${moods.map(([m,c])=>`<span class="chip">${m} · ${c}</span>`).join('')}</div>`:'<p class="hint">Finish a few books to see your moods.</p>'}</section></div></div>`}

/* ---------- PROFILE ---------- */
function accountCard(){if(!cloud.on)return '';
 if(!cloud.user)return `<section class="card sec"><h3 class="ct">Account</h3><p class="hint" style="margin:0 0 10px">You are using demo data stored on this device. Create an account to save your shelves online and join real book clubs.</p><div class="btnrow" style="margin:0"><button class="btn pri" data-act="signup">Create account</button><button class="btn" data-act="signin">Sign in</button></div></section>`;
 return `<section class="card sec"><h3 class="ct">Account</h3><p class="hint" style="margin:0 0 10px">Signed in as ${esc(cloud.user.email)}. Your shelves, ratings, notes and clubs are saved to your account.${cloud.err?' <b>Sync problem: '+esc(cloud.err)+'</b>':''}</p><div class="btnrow" style="margin:0"><button class="btn" data-act="signout">Sign out</button><button class="btn" data-act="chpw">Change password</button><button class="btn" data-act="delacct">Delete account</button></div></section>
 <section class="card sec"><h3 class="ct">Send feedback</h3><div class="fld"><textarea id="fbtext" rows="3" maxlength="2000" placeholder="What is confusing, broken or missing?" aria-label="Feedback" style="width:100%;box-sizing:border-box"></textarea></div><p class="hint" style="margin:8px 0 0">This goes straight to Joe, the person building Readers App. Only Joe can read it. Other testers never see it.</p><button class="btn pri" data-act="sendfb" style="margin-top:10px">Send</button></section>`}

function blockedCard(){const bl=(cloud.user&&cloud.blocks)||[];if(!bl.length)return '';return `<section class="card sec"><h3 class="ct">Blocked readers</h3><p class="hint" style="margin:0 0 10px">You do not see their comments in clubs.</p>${bl.map(x=>`<div class="prow"><span>${esc(x.name||'Reader')}</span><button class="btn" data-act="unblock" data-uid="${esc(x.blocked)}">Unblock</button></div>`).join('')}</section>`}
function friendsCard(){if(!cloud.user)return '';const fr=cloud.friends||[],ok=fr.filter(f=>f.status==='accepted').length,inc=fr.filter(f=>f.status==='pending'&&f.incoming).length;
 return `<section class="card sec"><h3 class="ct">Friends</h3><p class="hint" style="margin:0 0 10px">${ok} friend${ok===1?'':'s'}${inc?', '+inc+' request'+(inc===1?'':'s')+' waiting':''}. Add friends to see the books they loved in Discover.</p><div class="btnrow" style="margin:0"><button class="btn pri" data-act="gofriends">Open Friends</button><button class="btn" data-act="invapp">Invite a friend</button></div></section>`}
function vProfile(){const p=S.profile,sh=[...Object.keys(SH),...S.custom.map(c=>'c:'+c)],nm=k=>k.startsWith('c:')?k.slice(2):SH[k];
 const vis=(v,f)=>['public','friends','private'].map(o=>`<option value="${o}"${v===o?' selected':''}>${o[0].toUpperCase()+o.slice(1)}</option>`).join('');
 return `<div class="mobonly" style="margin:0 0 14px"><button class="btn" data-go="stats" style="width:100%">See your reading stats</button></div><div class="profhead"><span class="av big">${esc(initials(p.name||'R'))}</span><div><h2 style="text-align:left;margin:0">${esc(p.name)}</h2><p style="margin:2px 0 0;text-align:left">Reading since ${p.since}. ${S.books.length} books in your library${p.imported?`, ${p.imported} imported from Goodreads`:''}.</p></div></div>
 ${helpRow()}${inboxCard()}${accountCard()}${blockedCard()}${topCard()}${friendsCard()}${challCard()}${notifCard()}${privCard()}<section class="card sec"><h3 class="ct">Profile</h3><div class="fld"><label>Display name<input data-p="name" value="${esc(p.name)}" maxlength="40"></label></div><div class="fld"><label>Profile visibility<select data-p="vis">${vis(p.vis)}</select></label></div></section>
 <section class="card sec"><h3 class="ct">Shelf privacy</h3>${sh.map(k=>`<div class="prow"><span>${esc(nm(k))}</span><select data-p="priv" data-k="${esc(k)}" aria-label="${esc(nm(k))} visibility">${vis(p.priv[k]||p.vis)}</select></div>`).join('')}</section>
 <section class="card sec"><h3 class="ct">Bring your books</h3><p class="hint" style="margin:0 0 10px">On the Goodreads website (not the app), open My Books, choose Import and export, then Export Library. Choose the CSV here. Books already in your library are skipped. <a href="#help/import-from-goodreads">Step by step help</a></p><div class="btnrow" style="margin:0"><label class="btn pri filebtn">Import Goodreads CSV<input type="file" accept=".csv,text/csv" data-import="csv" hidden></label></div></section>
 <section class="card sec"><h3 class="ct">Your data</h3><p class="hint" style="margin:0 0 10px">${cloud.on?'Your library is saved to your account. You can also export a backup any time.':'Everything is stored on this device. Export a backup any time.'}</p><div class="btnrow" style="margin:0"><button class="btn" data-act="export">Export backup</button><label class="btn filebtn">Restore backup<input type="file" accept=".json,application/json" data-import="json" hidden></label><button class="btn" data-act="clearcovers">Refresh covers</button>${cloud.on?'<button class="btn" data-act="sample">Add sample books</button>':'<button class="btn danger" data-act="reset">Reset demo data</button>'}</div></section>`}
function parseCSV(s){const rows=[];let r=[],f='',q=false;
 for(let i=0;i<s.length;i++){const c=s[i];
  if(q){if(c==='"'){if(s[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
  else if(c==='"')q=true;else if(c===','){r.push(f);f=''}
  else if(c==='\n'||c==='\r'){if(c==='\r'&&s[i+1]==='\n')i++;r.push(f);f='';if(r.length>1||r[0]!=='')rows.push(r);r=[]}else f+=c}
 if(f!==''||r.length){r.push(f);rows.push(r)}return rows}
function importGR(text){const rows=parseCSV(text);if(rows.length<2)return toast('That file has no rows');
 const h=rows[0].map(x=>x.trim().toLowerCase()),ix=n=>h.indexOf(n);
 const [it,ia,ir,is,ip,id,ib]=['title','author','my rating','exclusive shelf','number of pages','date read','bookshelves'].map(ix);
 if(it<0||ia<0)return toast('This does not look like a Goodreads export');
 let add=0,skip=0;
 rows.slice(1).forEach(r=>{const t=(r[it]||'').replace(/\s*\([^)]*#[^)]*\)\s*$/,'').trim(),a=(r[ia]||'').trim();if(!t)return;
  if(bk(key(t,a))){skip++;return}
  const sh={read:'finished','currently-reading':'reading','to-read':'want'}[(r[is]||'').trim()]||'want',d=(r[id]||'').replace(/\//g,'-').slice(0,10);
  const cust=(r[ib]||'').split(',').map(x=>x.trim()).filter(x=>x&&!['read','to-read','currently-reading'].includes(x));
  cust.forEach(n=>{if(!S.custom.includes(n))S.custom.push(n)});
  S.books.push(B(t,a,sh,{rating:+r[ir]||null,pages:+r[ip]||0,fin:sh==='finished'&&/^\d{4}-\d\d-\d\d$/.test(d)?d:null,custom:cust}));add++});
 S.profile.imported=(S.profile.imported||0)+add;save();toast('Imported '+nb(add)+(skip?' ('+skip+' already in your library)':''));render()}
let resetArm=0;

/* ---------- one delegated event layer for the whole app ---------- */
document.addEventListener('click',e=>{
 if(e.target.tagName==='DIALOG')return e.target.close();
 if(!e.target.closest('.search')){const r=$('#results');if(r)r.classList.remove('open')}
 const go_=e.target.closest('[data-go]');if(go_)return go(go_.dataset.go);
 const q=e.target.closest('[data-q]');if(q)return queueAct(q.dataset.q);
 const el=e.target.closest('[data-act]');if(!el)return;const a=el.dataset.act,id=el.dataset.id||(el.closest('#bd')?bd.dataset.id:undefined),b=id&&bk(id);
 if(a==='book')openBook(id);
 else if(a==='rdopen')rdOpen(id);
 else if(a==='rdrm'){rdDel(id).then(()=>{toast('Epub removed from this phone');openBook(id)})}
 else if(a==='note')openBook(id,true);
 else if(a==='close-dlg')el.closest('dialog').close();
 else if(a==='rate'&&b){const f=el.dataset.f,k=method(b);let v=+el.dataset.v;
  if(v&&k==='stars'&&e.detail>0){const r=el.getBoundingClientRect();if(e.clientX<r.left+r.width/2)v-=.5}
  const cur=f==='overall'?b.rating:b.cats[f];if(v===cur)v=0;
  if(f==='overall')b.rating=v||null;else if(v)b.cats[f]=v;else delete b.cats[f];save();
  const box=el.closest('.rater');if(box){const lab=$('.rlab span',box).textContent;box.outerHTML=raterBlock(b,f,lab)}}
 else if(a==='btab'&&b){BT.tab=el.dataset.t;bd.querySelectorAll('.btab').forEach(x=>{const on=x.dataset.t===BT.tab;x.classList.toggle('on',on);x.setAttribute('aria-selected',on)});bd.querySelectorAll('.bpanel').forEach(p=>{p.hidden=p.id!=='bp-'+BT.tab})}
 else if(a==='addnote'&&b){addNoteFrom(b)}
 else if(a==='noteedit'&&b){NS.edit=el.dataset.n;refreshNotes(b);const t=$('#editnote');if(t)t.focus()}
 else if(a==='noteeditx'&&b){NS.edit=null;refreshNotes(b)}
 else if(a==='noteeditok'&&b){const n=b.notes.find(x=>x.id===el.dataset.n),t=($('#editnote').value||'').trim();if(!t)return $('#editnote').focus();if(n){n.t=t;n.c=($('#editch').value||'').trim().slice(0,30);n.ed=new Date().toISOString();save()}NS.edit=null;refreshNotes(b);toast('Note saved')}
 else if(a==='notecopy'&&b){const n=b.notes.find(x=>x.id===el.dataset.n);if(n){const done=()=>toast('Note copied');try{navigator.clipboard.writeText(n.t).then(done,()=>toast('Could not copy'))}catch(x){toast('Could not copy')}}}
 else if(a==='notesort'&&b){NS.sort=NS.sort==='new'?'old':'new';store.set('readers.notesOld',NS.sort==='old'?'1':'');refreshNotes(b)}
 else if(a==='notefold'&&b){const k=b.id+el.dataset.k;NS.fold[k]=!NS.fold[k];refreshNotes(b)}
 else if(a==='delnote'&&b){const ni=b.notes.findIndex(n=>n.id===el.dataset.n),nn=b.notes[ni];b.notes=b.notes.filter(n=>n.id!==el.dataset.n);save();refreshNotes(b);
  if(nn)toast('Note deleted',()=>{const bb=bk(id);if(!bb)return;bb.notes.splice(Math.min(ni,bb.notes.length),0,nn);save();if(bd.open)refreshNotes(bb)})}
 else if(a==='scroll'){const t=el.closest('.rail').querySelector('.track');t.scrollBy({left:t.clientWidth*.8*(+el.dataset.d)})}
 else if(a==='track'){S.track=el.dataset.v==='pages'?'pages':'chapters';save();if(bd.open&&bd.dataset.id)openBook(bd.dataset.id);else render()}
 else if(a==='ringadd'&&b){const sp=ringSpec(b),n=+el.dataset.n||0,was=progress(b);if(sp.kind==='pg')setPg(b,(b.pg||0)+n);else setPct(b,was+n);save();
  if((progress(b)>=100)!==(was>=100))render();else{const rg=el.closest('.rrow').querySelector('.ring');if(rg)ringPaint(rg,b);toast(ringSpec(b).sub)}}
 else if(a==='setpg'&&b){const i=el.closest('.pgform').querySelector('input');setPg(b,i.value);save();toast('Saved page '+(b.pg||0));render()}
 else if(a==='nextch'&&b){if(b.cur<b.chapters.length){setCh(b,b.cur+1);save();toast('Now on chapter '+Math.min(b.cur+1,b.chapters.length));render()}}
 else if(a==='finish'&&b){setShelf(b,'finished');render();openBook(id);toast('Marked as finished. Add a rating.')}
 else if(a==='hd'){S.home.d=el.dataset.v;save();render()}
 else if(a==='shtab'){SHT.tab=el.dataset.t;render()}
 else if(a==='topsc'){TOPS.sc=el.dataset.s;render()}
 else if(a==='ftopsc'){TOPS.fsc=el.dataset.s;render()}
 else if(a==='topedit'){TOPS.edit=!TOPS.edit;render()}
 else if(a==='topmv'){topMove(el.dataset.id,+el.dataset.d);render()}
 else if(a==='topreset'){if(S.top)delete S.top[TOPS.sc];save();render()}
 else if(a==='topshare'){const sc=TOPS.sc;openForm('Share your Top 10',`<div class="fld"><label class="chk"><input type="radio" name="k" value="image" checked> Image card, for posting or messaging</label></div><div class="fld"><label class="chk"><input type="radio" name="k" value="text"> Text list</label></div><div class="fld"><label>Card style<select name="m"><option value="theme">Match my theme</option><option value="classic">Classic green</option></select></label></div>`,fd=>{topShare(sc,fd.get('k')||'image',fd.get('m')||'theme')},'Share')}
 else if(a==='imphide'){S.impHide=true;save();render();toast('Hidden. You can still import from Profile.')}
 else if(a==='hfilter'){HF.f=el.dataset.v;render()}
 else if(a==='htab'){HT.tab=el.dataset.t;render()}
 else if(a==='htg'){const k=el.dataset.k;if(k!=='now'){S.home.off[k]=!S.home.off[k];save();render()}}
 else if(a==='hmv'){const k=el.dataset.k,d=+el.dataset.d,o=hOrd(),i=o.indexOf(k),j=i+d;
  if(i>-1&&j>-1&&j<o.length){o.splice(j,0,o.splice(i,1)[0]);S.home.ord=o;save();render()}}
 else if(a==='hreset'){S.home={d:'compact',off:{},ord:[]};save();toast('Home reset');render()}
 else if(a==='goclub'){cid=el.dataset.id;cch=null;go('clubs')}
 else if(a==='openq'){QR=topPicks();qi=0;renderQ();dq.showModal()}
 else if(a==='remove'){const ob=bk(id),oi=S.books.indexOf(ob);S.books=S.books.filter(x=>x.id!==id);save();bd.close();toast('Removed '+(ob?ob.t:'book'),()=>{if(ob&&!bk(id)){S.books.splice(Math.min(oi,S.books.length),0,ob);save();render()}});render()}
 else if(a==='delshelf'){const n=el.dataset.k,c=S.books.filter(x=>x.custom.includes(n)).length;openForm('Delete shelf?',`<p style="margin:0">Delete <b>${esc(n)}</b>? ${c?'The '+(c===1?'1 book':c+' books')+' on it will stay in your library, they just will not be on this shelf.':'It has no books on it.'} This cannot be undone.</p>`,()=>{S.custom=S.custom.filter(x=>x!==n);S.books.forEach(x=>{x.custom=x.custom.filter(y=>y!==n)});delete S.fold[n];S.order=S.order.filter(x=>x!==n);if(S.profile.priv)delete S.profile.priv['c:'+n];save();render();toast('Deleted shelf '+n)},'Delete shelf')}
 else if(a==='newshelf')openForm('New shelf','<div class="fld"><label>Shelf name<input name="name" required maxlength="30" placeholder="Beach reads"></label></div>',fd=>{const n=fd.get('name').trim();if(n&&!S.custom.includes(n)&&!Object.values(SH).includes(n)){S.custom.push(n);save();refreshRails();toast('Created '+n)}},'Create shelf');
 else if(a==='sadd')searchAdd(el);
 else if(a==='qzopen')qzOpen();
 else if(a==='stkopen')stkOpen();
 else if(a==='stklog')stkLog(0,1);
 else if(a==='stkmo'){const n=new Date(STKV.y,STKV.m+(+el.dataset.d),1);STKV.y=n.getFullYear();STKV.m=n.getMonth();stkFill()}
 else if(a==='stkgoal'){S.streak.goal=+el.dataset.n;save();stkChip();stkFill()}
 else if(a==='stkgoalsel'){}
 else if(a==='stkshow'){S.streak.show=!S.streak.show;save();stkChip();stkFill();if(!S.streak.show)toast('Flame hidden. Find your streak in the account menu.')}
 else if(a==='stkmenu'){closeMenu();stkOpen()}
 else if(a==='qzadd')qzAdd(el);
 else if(a==='qztype')qzType();
 else if(a==='qzscan')qzScanStart();
 else if(a==='qzback')qzScanStop(true);
 else if(a==='qznext')qzNext();
 else if(a==='qztorch')qzTorch(el);
 else if(a==='qzshelf'){QZ.shelf=el.dataset.k;store.set('readers.qzShelf',QZ.shelf);$$('.qzchip').forEach(c=>c.setAttribute('aria-pressed',String(c.dataset.k===QZ.shelf)))}
 else if(a==='fold'){const k=el.dataset.k;S.fold[k]=!S.fold[k];save();refreshRails();const f=$('#rails .fold[data-k="'+k.replace(/"/g,'\\"')+'"]');if(f)f.focus();syncFoldAll()}
 else if(a==='reorder'){shelfEdit=!shelfEdit;refreshRails();syncFoldAll()}
 else if(a==='mv'){const k=el.dataset.k,d=+el.dataset.d,i=shelfKeys.indexOf(k),j=i+d;if(i<0||j<0||j>=shelfKeys.length)return;const a2=shelfKeys.slice();[a2[i],a2[j]]=[a2[j],a2[i]];S.order=a2;save();refreshRails();const nb2=$('#rails .mv[data-k="'+k.replace(/"/g,'\\"')+'"][data-d="'+d+'"]');if(nb2&&!nb2.disabled)nb2.focus()}
 else if(a==='resetorder'){S.order=[];save();refreshRails()}
 else if(a==='foldall'){const ks=$$('#rails .fold').map(x=>x.dataset.k),some=ks.some(k=>!S.fold[k]);ks.forEach(k=>{S.fold[k]=some});save();refreshRails();syncFoldAll()}
 else if(a==='sprev')searchPreview(+el.dataset.i);
 else if(a==='sadd2')searchAdd2(el);
 else if(a==='mood'){dm=el.dataset.m;render()}
 else if(a==='prev'){bookPreview(id)}
 else if(a==='recadd'){recAdd(el)}
 else if(a==='rec-want'){const c=CATID[id];addBook(c,'want');(c.tags||[]).forEach(t=>S.liked[t]=(S.liked[t]||0)+1);save();toast('Added '+c.t+' to Want to Read');render()}
 else if(a==='rec-no'){const c=CATID[id];S.dismissed.push(id);if(c)c.tags.forEach(t=>S.nope[t]=(S.nope[t]||0)+1);save();toast('Got it. You will see fewer picks like that.',()=>{S.dismissed=S.dismissed.filter(x=>x!==id);if(c)c.tags.forEach(t=>{S.nope[t]=Math.max(0,(S.nope[t]||0)-1)});save();render()});render()}
 else if(a==='copyf'){try{navigator.clipboard.writeText(cloud.fcode);toast('Friend code copied')}catch(x){toast('Code: '+cloud.fcode)}}
 else if(a==='sharef')shareFriend();
 else if(a==='invapp')inviteApp();
 else if(a==='copyinv')copyInvite();
 else if(a==='facc')db.respond(id,true).then(async()=>{await loadFriends();toast('You are now friends');render()}).catch(fail);
 else if(a==='fdec')db.respond(id,false).then(async()=>{await loadFriends();render()}).catch(fail);
 else if(a==='frem'){db.unfriend(id).then(async()=>{if(fid===id)fid=null;await loadFriends();render()}).catch(fail)}
 else if(a==='gofriends'){closeMenu();fid=null;go('friends')}
 else if(a==='gohelp'){closeMenu();helpTo('help')}
 else if(a==='themecustom'){if(S.themeCustom&&curTheme()!=='custom'){theme('custom');themeOpen=false;refreshMenu()}else{closeMenu();openThemePicker()}}
 else if(a==='tpbg'){tp.bg=el.dataset.c;tpDraw()}
 else if(a==='tpacc'){tp.acc=el.dataset.c;tpDraw()}
 else if(a==='tpsave'){S.themeCustom={bg:tp.bg,acc:tp.acc};save();theme('custom');fm.close();render();toast('Theme saved')}
 else if(a==='helpback'){const r=helpRoute();if(r.t==='home')go(helpFrom&&helpFrom!=='help'?helpFrom:'home');else if(r.t==='art'){const x=helpArt(r.slug);helpTo(x&&x.topic?'help/topic/'+x.topic:'help')}else helpTo('help')}
 else if(a==='helpstart'){const f=helpFirst();S.helpHide=true;save();helpTo('help/'+(f?f.slug:'start-here'))}
 else if(a==='helpno'){S.helpHide=true;save();render()}
 else if(a==='helpretry'){helpErr='';loadHelp(true);render()}
 else if(a==='helpyes'){const sl=el.dataset.slug;helpVote(sl,true);toast('Glad it helped');const w=$('#helpvote');if(w)w.innerHTML='<span class="hint">Thanks for letting us know.</span>'}
 else if(a==='helpnot'){const w=$('#helpvote');if(w)w.innerHTML=helpFbForm(el.dataset.slug,'What was missing or confusing?')}
 else if(a==='helpsend'){const ta=$('#helptxt');const t=ta?ta.value.trim():'';if(!t)return ta&&ta.focus();helpSend(el.dataset.ctx,t,ta)}
 else if(a==='helpask'){const w=$('#helpask');if(w)w.innerHTML=helpFbForm('ask','Tell Joe what you were looking for',el.dataset.pre||'')}
 else if(a==='fview'){fid=id;render();if(document.scrollingElement)document.scrollingElement.scrollTop=0}
 else if(a==='fback'){fid=null;render()}
 else if(a==='addcode')sendFriend(el.dataset.code)
 else if(a==='adduser')sendFriendProfile(el.dataset.uid)
 else if(a==='addm')db.reqUser(el.dataset.uid).then(async r=>{await loadFriends();toast(r.status==='accepted'?'You are now friends with '+r.name:'Request sent to '+r.name);render()}).catch(fail)
 else if(a==='recto')recommendDialog(null,fid)
 else if(a==='recfriend'){bd.close();recommendDialog(id)}
 else if(a==='hidecheck'){S.onbHide=true;save();render()}
 else if(a==='gocl'){closeNotif();cid=id;cch=null;go('clubs')}
 else if(a==='installapp')installApp()
 else if(a==='forgot')forgotPw()
 else if(a==='saveun'){const v=($('#unin').value||'').trim().replace(/^@/,'');if(v&&!/^[A-Za-z0-9_]{3,20}$/.test(v))return toast('Use 3 to 20 letters, numbers or underscores');
  const old=S.profile.username;S.profile.username=v;profSig='';syncProfile().then(()=>{save();toast(v?'Username saved':'Username removed')}).catch(x=>{S.profile.username=old;profSig='';toast(/duplicate|unique/i.test((x&&x.message)||'')?'That username is taken':((x&&x.message)||'Could not save'))})}
 else if(a==='club'){cid=id;cch=null;render()}
 else if(a==='csnav'){csNav(+el.dataset.d)}
 else if(a==='bdmenu'){const m=el.parentNode.querySelector('.bdmenu');document.querySelectorAll('.bdmenu.show').forEach(x=>{if(x!==m)x.classList.remove('show')});if(m)m.classList.toggle('show')}
 else if(a==='acc'){const w=el.closest('.acc'),k=el.dataset.k,o=accSt(),op=!w.classList.contains('open');w.classList.toggle('open',op);el.setAttribute('aria-expanded',op);o[k]=op;store.set('readers.clacc',o)}
 else if(a==='clmenu'){const m=el.parentNode.nextElementSibling;if(m&&m.classList.contains('pk-menu')){const s=m.classList.toggle('show');el.setAttribute('aria-expanded',s)}}
 else if(a==='chadd')chAdd()
 else if(a==='chaw'){if(bd._chre)bd._chre(el.dataset.v)}
 else if(a==='chmake')chMake(el.dataset.k,el.dataset.w)
 else if(a==='chopen')chOpen(el.dataset.id)
 else if(a==='chn')chStep(el.dataset.id,el.dataset.d)
 else if(a==='chwin'){chPut(el.dataset.id,c=>{c.win=el.dataset.v;c.n=CHD[c.win][c.kind]||c.n});chOpen(el.dataset.id);render()}
 else if(a==='chhome'){chPut(el.dataset.id,c=>{c.home=c.home===false});chOpen(el.dataset.id);render()}
 else if(a==='chren')chRen(el.dataset.id)
 else if(a==='chend')chEnd(el.dataset.id)
 else if(a==='gochall'){closeNotif();go('chall')}
 else if(a==='renclub')renameClub(el.dataset.id)
 else if(a==='peekbook')clubPeek(el)
 else if(a==='nomgo'){if(bd.open)bd.close();addNom(el.dataset.c,el.dataset.t,el.dataset.a||'',+el.dataset.pg||0)}
 else if(a==='finishpick')clubFinish(el.dataset.id)
 else if(a==='nomfree')nomFree(el.dataset.c)
 else if(a==='nomshelf'){const x=bk(el.dataset.id);if(x)addNom(el.dataset.c,x.t,x.a,x.pages||0)}
 else if(a==='unnom'){if(bd.open)bd.close();dropNom(el.dataset.id)}
 else if(a==='startpick'){if(bd.open)bd.close();startPick(el)}
 else if(a==='clubnext')clubNext(id);
 else if(a==='newclub')newClub();
 else if(a==='delclub'){if(cloud.user){const c=cloud.clubs.find(x=>x.id===id);if(c)db.leave(c).then(()=>{cloud.clubs=cloud.clubs.filter(x=>x.id!==id);cid=null;render();toast('You left the club')}).catch(fail);return}S.clubs=S.clubs.filter(c=>c.id!==id);cid=null;save();render()}
 else if(a==='joinclub')joinClub();
 else if(a==='copycode'){try{navigator.clipboard.writeText(el.dataset.code);toast('Code copied')}catch(x){toast('Code: '+el.dataset.code)}}
 else if(a==='shareinv')inviteDialog(el.dataset);
 else if(a==='shareinv-other')shareInvite({code:el.dataset.code,name:el.dataset.name,book:el.dataset.book});
 else if(a==='joininv')joinInvite(el.dataset.id,el.dataset.code);
 else if(a==='dropinv')dropInv(el.dataset.id);
 else if(a==='acct'){e.stopPropagation();closeNotif();acctMenu()}
 else if(a==='bell'){e.stopPropagation();bellMenu()}
 else if(a==='nview'){closeNotif();go('discover')}
 else if(a==='nset'){closeNotif();go('profile');setTimeout(()=>{const n=$('#notifset');if(n)n.scrollIntoView({block:'center'})},50)}
 else if(a==='theme'){theme(el.dataset.k);themeOpen=false;refreshMenu()}
 else if(a==='navstyle'){S.nav=S.nav==='classic'?'float':'classic';save();document.body.dataset.nav=S.nav;refreshMenu();toast(S.nav==='classic'?'Classic bottom bar':'Floating bottom bar')}
 else if(a==='themeopen'){themeOpen=!themeOpen;refreshMenu()}
 else if(a==='gopro'){closeMenu();go('profile')}
 else if(a==='gonotes'){closeMenu();go('notes')}
 else if(a==='howto')openDemo()
 else if(a==='demoplay')demoRestart()
 else if(a==='dmgo')demoGo(+el.dataset.i)
 else if(a==='dmnav')demoGo(demoSlide+(+el.dataset.d))
 else if(a==='close-demo'){demoStop();dq.close()}
 else if(a==='google'){e.preventDefault();const er=$('.autherr',fm),fail=x=>{if(er)er.textContent='Google sign in did not start. Please try again.'};
  if(nativeGoogle()){nativeGoogleSignIn().catch(fail)}
  else cloud.sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:WEBURL}}).then(({error})=>{if(error)throw error}).catch(fail)}
  else if(a==='signin'||a==='signup'){e.preventDefault();closeMenu();openAuth(a==='signup'?'up':'in')}
 else if(a==='epost'){const pid=el.dataset.id;let cur=null;for(const c of CLS()){const f=(c.posts||[]).find(x=>x.id===pid);if(f)cur=f}if(!cur)return;openForm('Edit your comment',`<div class="fld"><label>Comment<textarea name="t" rows="4" maxlength="2000" required>${esc(cur.text)}</textarea></label></div><p class="hint" style="margin:0">Edited comments show an "edited" label so the club knows. Keep it spoiler free for this chapter.</p>`,fd=>{const t=(fd.get('t')||'').trim();if(!t||t===cur.text)return;db.editPost(pid,t).then(ts=>{cur.text=t;cur.ed=ts||new Date().toISOString();render();toast('Comment updated')}).catch(()=>toast('Could not save the edit. Please try again.'))},'Save')}
  else if(a==='dpost'){const pid=el.dataset.id;openForm('Delete this comment?','<p style="margin:0">It is removed for everyone in the club. This cannot be undone.</p>',()=>{db.delPost(pid).then(()=>{for(const c of CLS())c.posts=(c.posts||[]).filter(x=>x.id!==pid);render();toast('Comment deleted')}).catch(()=>toast('Could not delete. Please try again.'))},'Delete')}
  else if(a==='pastposts'){const cl=CLS().find(c=>c.id===el.dataset.c);if(!cl)return;const pk=el.dataset.pk,pa=(cl.past||[]).find(x=>x.id===pk);const ps=cl.posts.filter(p=>p.pk===pk).sort((x,y)=>x.ch-y.ch||x.ts.localeCompare(y.ts));let last=-1;const body=ps.map(p=>{const hd=p.ch!==last?`<h4 style="margin:14px 0 4px">Chapter ${p.ch}</h4>`:'';last=p.ch;return hd+`<div class="post"><span class="av">${esc(initials(p.who))}</span><div><b>${esc(p.who)}</b> <small>${ago(p.ts)}${p.ed?' \u00b7 edited':''}</small><p>${esc(p.text)}</p></div></div>`}).join('');openForm(esc(pa?pa.book_title:'Past book')+', comments',`<div style="max-height:60vh;overflow:auto">${body||'<p class="hint">No comments.</p>'}</div>`,()=>{},'Done')}
  else if(a==='evadd'){const cl=CLS().find(c=>c.id===el.dataset.c);if(cl)evForm(cl,null)}
 else if(a==='evedit'){const r=evFind(el.dataset.id);if(r)evForm(r.cl,r.e)}
 else if(a==='evdel'){const id=el.dataset.id;openForm('Delete this event?','<p style="margin:0">Members will no longer see it. This cannot be undone.</p>',async()=>{try{await db.delEvent(id);await loadClubs();toast('Event deleted');render()}catch(x){fail(x)}},'Delete')}
 else if(a==='evgo'){const r=evFind(el.dataset.id);if(r){const on=!r.e.going.includes(cloud.user.id);r.e.going=on?[...r.e.going,cloud.user.id]:r.e.going.filter(u=>u!==cloud.user.id);render();db.rsvp(r.e.id,on).catch(x=>{fail(x);loadClubs().then(render)})}}
 else if(a==='evshare'){evShare(el.dataset.id)}
 else if(a==='bdopen'){BD={c:el.dataset.c,b:el.dataset.id,t:null,posts:[],busy:true};render();bdTop();bdLoad()}
 else if(a==='bdback'){if(BD.t){BD.t=null}else{BD={c:null,b:null,t:null,posts:[],busy:false}}render();bdTop()}
 else if(a==='bdthread'){BD.t=el.dataset.id;render();bdTop()}
 else if(a==='bdadd'){const cid=el.dataset.c;openForm('Add a board','<div class="fld"><label>Board name<input name="n" required maxlength="40" placeholder="Recommendations"></label></div>',async f=>{try{await db.addBoard(cid,f.get('n').trim());await bdAfter('Board added')}catch(x){fail(x)}},'Add board')}
 else if(a==='bdren'){const r=bdFind(el.dataset.id);if(r)openForm('Rename board',`<div class="fld"><label>Board name<input name="n" required maxlength="40" value="${esc(r.b.name)}"></label></div>`,async f=>{try{await db.renBoard(r.b.id,f.get('n').trim());await bdAfter('Renamed')}catch(x){fail(x)}},'Rename')}
 else if(a==='bdarch'){const r=bdFind(el.dataset.id);if(r)openForm('Archive this board?',`<p style="margin:0">Members will no longer see <b>${esc(r.b.name)}</b> or its threads. You can restore it for 14 days. After that it is deleted for good.</p>`,async()=>{try{await db.archBoard(r.b.id,true);if(BD.b===r.b.id)BD={c:null,b:null,t:null,posts:[],busy:false};await bdAfter('Board archived')}catch(x){fail(x)}},'Archive')}
 else if(a==='bdres'){db.archBoard(el.dataset.id,false).then(()=>bdAfter('Board restored')).catch(fail)}
 else if(a==='bdkill'){const r=bdFind(el.dataset.id);if(r)openForm('Delete this board now?',`<p style="margin:0">This deletes <b>${esc(r.b.name)}</b> and every thread and reply in it. This cannot be undone.</p>`,async()=>{try{await db.delBoard(r.b.id);await bdAfter('Board deleted')}catch(x){fail(x)}},'Delete now')}
 else if(a==='bdnew'){const cl=bdCl();if(cl)openForm('New thread','<div class="fld"><label>Title<input name="t" required maxlength="120"></label></div><div class="fld"><label>Your post<textarea name="b" required maxlength="2000" rows="5"></textarea></label></div>',async f=>{try{await db.addBPost({board_id:BD.b,club_id:cl.id,user_id:cloud.user.id,name:cl.myName||S.profile.name||'Reader',title:f.get('t').trim(),body:f.get('b').trim()});await bdLoad();toast('Thread posted')}catch(x){fail(x)}},'Post')}
 else if(a==='bdreply'){const cl=bdCl(),tid=el.dataset.id;if(cl)openForm('Reply','<div class="fld"><label>Your reply<textarea name="b" required maxlength="2000" rows="4"></textarea></label></div>',async f=>{try{await db.addBPost({board_id:BD.b,club_id:cl.id,user_id:cloud.user.id,name:cl.myName||S.profile.name||'Reader',parent_id:tid,body:f.get('b').trim()});await bdLoad();toast('Reply posted')}catch(x){fail(x)}},'Reply')}
 else if(a==='bdedit'){const p=BD.posts.find(x=>x.id===el.dataset.id);if(p)openForm(p.parent?'Edit your reply':'Edit your thread',(p.parent?'':`<div class="fld"><label>Title<input name="t" required maxlength="120" value="${esc(p.title||'')}"></label></div>`)+`<div class="fld"><label>Post<textarea name="b" required maxlength="2000" rows="5">${esc(p.body)}</textarea></label></div>`,async f=>{try{await db.editBPost(p.id,f.get('b').trim(),p.parent?null:f.get('t').trim());await bdLoad();toast('Saved')}catch(x){fail(x)}},'Save')}
 else if(a==='bdpdel'){const p=BD.posts.find(x=>x.id===el.dataset.id);if(p)openForm(p.parent?'Delete this reply?':'Delete this thread?',`<p style="margin:0">${p.parent?'The reply is':'The thread and all its replies are'} deleted for everyone in the club. This cannot be undone.</p>`,async()=>{try{await db.delBPost(p.id);if(!p.parent)BD.t=null;await bdLoad();toast('Deleted')}catch(x){fail(x)}},'Delete')}
 else if(a==='bdrep'){const pid=el.dataset.id;openForm('Report this post',`<div class="fld"><label>What is wrong with it?<select name="r"><option>Harassment or hate</option><option>Sexual content</option><option>Threats or violence</option><option>Spam</option><option>Private information</option><option>Other</option></select></label></div><div class="fld"><label>Anything else we should know? (optional)<textarea name="n" rows="2" maxlength="300"></textarea></label></div><p class="hint" style="margin:0">Only the person running Readers App sees reports. ${esc(el.dataset.who)} is not told who reported.</p>`,fd=>{db.reportB(pid,fd.get('r'),fd.get('n')).then(()=>toast('Thanks. Your report was sent.')).catch(x=>toast('Could not send the report. Please try again.'))},'Send report')}
 else if(a==='bdblk'){const u=el.dataset.uid,w=el.dataset.who;openForm('Block '+esc(w)+'?',`<p style="margin:0">You will no longer see ${esc(w)}'s posts or comments. You can unblock them any time in Profile.</p>`,()=>{db.block(u,w).then(async()=>{try{cloud.blocks=await db.blocks();await loadClubs()}catch(x){}await bdLoad();toast(w+' is blocked')}).catch(x=>toast('Could not block. Please try again.'))},'Block')}
 else if(a==='evcal'){const r=evFind(el.dataset.id);if(r)evCal(r.e)}
 else if(a==='evfly'){const id=el.dataset.id;fm.classList.remove('authwide');fm.innerHTML='<div class="fmbody"><p class="hint" style="margin:0">Loading flyer...</p></div>';fm.showModal();
  db.flyer(id).then(img=>{fm.innerHTML=`<div class="fmbody">${img?`<img class="evfull" src="${esc(img)}" alt="Event flyer">`:'<p>No flyer was added.</p>'}<div class="acts" style="margin-top:14px"><button class="btn" data-act="close-dlg">Close</button></div></div>`}).catch(x=>{fm.close();fail(x)})}
 else if(a==='rpost'){const pid=el.dataset.id;openForm('Report this comment',`<div class="fld"><label>What is wrong with it?<select name="r"><option>Harassment or hate</option><option>Sexual content</option><option>Threats or violence</option><option>Spam</option><option>Private information</option><option>Other</option></select></label></div><div class="fld"><label>Anything else we should know? (optional)<textarea name="n" rows="2" maxlength="300"></textarea></label></div><p class="hint" style="margin:0">Only the person running Readers App sees reports. ${esc(el.dataset.who)} is not told who reported.</p>`,fd=>{db.report(pid,fd.get('r'),fd.get('n')).then(()=>toast('Thanks. Your report was sent.')).catch(x=>toast('Could not send the report. Please try again.'))},'Send report')}
 else if(a==='bpost'){const u=el.dataset.uid,w=el.dataset.who;openForm('Block '+esc(w)+'?',`<p style="margin:0">You will no longer see ${esc(w)}'s comments, and they will be removed from your friends if you were friends. You can unblock them any time in Profile.</p>`,()=>{db.block(u,w).then(async()=>{try{cloud.blocks=await db.blocks();await loadClubs()}catch(x){}render();toast(w+' is blocked')}).catch(x=>toast('Could not block. Please try again.'))},'Block')}
 else if(a==='unblock'){db.unblock(el.dataset.uid).then(async()=>{try{cloud.blocks=await db.blocks();await loadClubs()}catch(x){}render();toast('Unblocked')}).catch(x=>toast('Could not unblock. Please try again.'))}
 else if(a==='inboxrm'){const pid=el.dataset.post;openForm('Remove this post?','<p style="margin:0">The comment is deleted for everyone in the club. This cannot be undone.</p>',()=>{db.rmPost(pid).then(()=>{const it=(cloud.inbox||[]).find(x=>x.page==='report:'+pid);if(it)inboxDone(it.id,true);toast('Post removed')}).catch(fail)},'Remove post')}
 else if(a==='chpw'){openChangePw()}
 else if(a==='delacct'){openForm('Delete your account?',`<p style="margin:0 0 10px">This permanently deletes your account and everything saved to it: shelves, ratings, notes, friends, club posts and your profile. It cannot be undone.</p><p style="margin:0 0 10px">Clubs you started pass to the longest standing member. If nobody else is in a club, it is deleted too.</p><div class="fld"><label>Type DELETE to confirm<input name="c" required pattern="DELETE" autocomplete="off" autocapitalize="characters" aria-label="Type DELETE to confirm"></label></div>`,()=>{clearTimeout(pushT);cloud.synced=false;db.deleteAccount().then(async()=>{try{await cloud.sb.auth.signOut()}catch(x){}onSession(null);toast('Your account has been deleted')}).catch(x=>{cloud.synced=true;toast('Could not delete your account. Please try again.')})},'Delete my account')}
 else if(a==='signout'){closeMenu();cloudFlush().finally(async()=>{try{await cloud.sb.auth.signOut()}catch(x){}onSession(null)})}
 else if(a==='goinbox'){go('inbox');loadInbox();loadUsage()}
 else if(a==='antoggle'){store.set('readers.noan',!store.get('readers.noan',false));render();toast(store.get('readers.noan',false)?'Usage counts are off':'Usage counts are on')}
 else if(a==='inboxrefresh'){loadInbox()}
 else if(a==='inboxall'){inboxAll=!inboxAll;render()}
 else if(a==='inboxdone'){inboxDone(el.dataset.fid,el.dataset.v==='1')}
 else if(a==='sendfb'){const ta=$('#fbtext');const t=ta.value.trim();if(!t)return ta.focus();db.feedback(t).then(()=>{ta.value='';toast('Thanks for the feedback')}).catch(fail)}
 else if(a==='goal'){S.goal=Math.max(1,Math.min(200,S.goal+(+el.dataset.d)));save();render()}
 else if(a==='export'){const u=URL.createObjectURL(new Blob([JSON.stringify(S,null,1)],{type:'application/json'})),l=document.createElement('a');l.href=u;l.download='readers-backup.json';l.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
 else if(a==='clearcovers'){Object.keys(covers).forEach(k=>{if(!covers[k])delete covers[k]});saveCovers();toast('Missing covers will be retried');render()}
 else if(a==='sample'){const add=seed().books.filter(x=>!bk(x.id));S.books.push(...add);normalize();save();toast(add.length?'Added '+add.length+' sample books':'Sample books are already in your library');render()}
 else if(a==='reload')location.reload();
 else if(a==='reset'){if(resetArm){S=seed();normalize();save();resetArm=0;toast('Demo data restored');render()}else{resetArm=1;el.textContent='Click again to confirm';setTimeout(()=>{resetArm=0;if(el.isConnected)el.textContent='Reset demo data'},3000)}}});
document.addEventListener('change',e=>{const t=e.target;
 if(t.dataset.p2==='notif'){S.notif[t.dataset.k]=t.checked;save();render();return}
 if(t.dataset.p2==='disc'){S.profile.discoverable=t.checked;save();toast(t.checked?'Others can now find you by name':'Name search is off');return}
 if(t.id==='sortby'){S.sort=t.value;save();refreshRails();return}
 if(t.dataset.act==='chsel'){cch=+t.value;render();return}
 if(t.dataset.p){const p=S.profile;if(t.dataset.p==='priv')p.priv[t.dataset.k]=t.value;else p[t.dataset.p]=t.value;save();if(t.dataset.p==='name'||t.dataset.p==='vis')render();return}
 if(t.dataset.import&&t.files&&t.files[0]){const f=t.files[0],rd=new FileReader();
  rd.onload=()=>{if(t.dataset.import==='csv')importGR(String(rd.result));
   else try{const j=JSON.parse(rd.result);if(!Array.isArray(j.books))throw 0;S=j;normalize();save();toast('Backup restored');render()}catch(x){toast('That backup could not be read')}};
  rd.readAsText(f)}});
document.addEventListener('submit',e=>{const ff=e.target.closest('[data-form="findf"]');if(ff){e.preventDefault();const q=new FormData(ff).get('q').trim();if(!q)return;fq=q;if(/^[a-f0-9]{8}$/i.test(q)){sendFriend(q);return}db.find(q).then(r=>{fres=r;render()}).catch(fail);return}
 const af=e.target.closest('[data-form="addfriend"]');if(af){e.preventDefault();const code=new FormData(af).get('code').trim();if(code)sendFriend(code);return}
 const f=e.target.closest('[data-form="post"]');if(!f)return;e.preventDefault();
 const cl=CLS().find(c=>c.id===cid),txt=new FormData(f).get('text').trim();if(!txt||!cl)return;
 if(cloud.user){db.post({club_id:cl.id,pick_id:cl.pickId||null,name:S.profile.name,ch:cch,text:txt}).then(r=>{cl.posts.push({id:r.id,pk:r.pick_id||null,ch:r.ch,who:r.name,uid:r.user_id,text:r.text,ts:r.created_at});render()}).catch(fail);return}
 cl.posts.push({id:'p'+Date.now(),ch:cch,who:'You',text:txt,ts:new Date().toISOString()});save();render()});

/* ---------- accounts, sync and live clubs ---------- */
const GOOGLE_ON=true;
const AW_TABS=[['M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z','Home'],['M4 4h4v16H4zM10 4h4v16h-4zM16.5 5.5l3.8-1 3 14.5-3.8 1z','My Shelf'],['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.5 8.5l-2 5-5 2 2-5z','Discover'],['M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.3 2.9-5.5 6.5-5.5s6.5 2.2 6.5 5.5M16 4.5a3.3 3.3 0 0 1 0 6.3M18 14.8c2.2.6 3.5 2.3 3.5 5.2','Clubs'],['M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 21c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5','Profile']];
const awTb=on=>`<div class="awtb" aria-hidden="true">${AW_TABS.map((t,i)=>`<span${i===on?' class="on"':''}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${t[0]}"/></svg>${t[1]}</span>`).join('')}</div>`;
const awSc=(on,body)=>`<div class="awsc"><div class="awhd">Readers App</div><div class="awbd">${body}</div>${awTb(on)}</div>`;
const AW_L=[
 awSc(3,`<div class="awh">Club discussion</div><div class="awt"><b>Maya</b> · Chapter 3</div><div class="awmsg">That ending twist!</div><div class="awlk">Unlocks at chapter 5</div><div class="awlk">Unlocks at chapter 8</div>`),
 awSc(3,`<div class="awh">Who is where</div><div class="awt">You · chapter 5</div><div class="awbar"><i style="width:42%;background:#e0603a"></i></div><div class="awt">Sam · chapter 3</div><div class="awbar"><i style="width:25%"></i></div><div class="awt">Priya · chapter 8</div><div class="awbar"><i style="width:67%"></i></div>`),
 awSc(3,`<div class="awh">Next book</div><div class="awbk"><i style="background:#3c4a63"></i><div class="awt">The Remains of the Day<br><span>3 votes</span></div></div><div class="awbk"><i style="background:#8a4b3c"></i><div class="awt">Piranesi<br><span>2 votes</span></div></div>`)];
const AW_R=[
 awSc(1,`<div class="awh">My shelf</div><div class="awcv"><i style="background:#3c4a63"></i><i style="background:#8a4b3c"></i><i style="background:#2d5b52"></i></div><div class="awt">Reading now</div><div class="awbar"><i style="width:42%;background:#e0603a"></i></div><div class="awt"><span>Chapter 5 of 12</span></div>`),
 awSc(0,`<div class="awh">Finish a chapter</div><div class="awt" style="margin-bottom:14px">Chapter 5 done? Tap once and your club moves forward.</div><div class="awgo">Finished chapter 5</div><div class="awlk">Chapter 6 unlocked</div>`),
 awSc(4,`<div class="awh">Your goal</div><div class="awring"></div><div class="awt" style="text-align:center">14 of 24 books</div>`)];
function authWrap(f){const wide=matchMedia('(min-width:960px) and (min-height:620px)').matches;fm.classList.toggle('authwide',wide);
 if(!wide)return f;
 return `<div class="aw"><div class="awph awl" aria-hidden="true">${AW_L.join('')}</div>${f}<div class="awph awr" aria-hidden="true">${AW_R.join('')}</div></div>`}
function openAuth(mode='in'){const up=mode==='up';
 const af=`<form class="fmbody" id="authf"><h4 style="font:700 22px Space Grotesk,system-ui,sans-serif;margin:0 0 6px">${up?'Create your account':'Sign in'}</h4><p class="hint" style="margin:0 0 12px">${up?'Your shelves, ratings and clubs are saved to your account.':'Welcome back.'}</p>${GOOGLE_ON?`<button type="button" class="btn gbtn" data-act="google"><svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg><span>Continue with Google</span></button><p class="author">or use your email</p>`:''}${up?'<div class="fld"><label>Display name<input name="name" required maxlength="40" autocomplete="nickname"></label></div>':''}<div class="fld"><label>Email<input name="email" type="email" required autocomplete="email"></label></div><div class="fld"><label>Password<input name="pw" type="password" required minlength="6" autocomplete="${up?'new-password':'current-password'}"></label></div>${up?'':'<p style="margin:-4px 0 10px"><button type="button" class="lnk" data-act="forgot">Forgot password?</button></p>'}<p class="autherr" role="alert" style="color:#c0392b;margin:0 0 8px;min-height:1em"></p><div class="acts"><button class="btn pri" type="submit">${up?'Create account':'Sign in'}</button><button class="btn" type="button" data-act="close-dlg">Cancel</button></div><p style="margin:14px 0 0;font-size:14px">${up?'Already have an account?':'New here?'} <a href="#" data-act="${up?'signin':'signup'}">${up?'Sign in':'Create an account'}</a></p></form>`;
 fm.innerHTML=authWrap(af);
 $('#authf',fm).onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),er=$('.autherr',fm),btn=$('button[type=submit]',fm);btn.disabled=true;er.textContent='';
  try{const r=await authSubmit(up?'up':'in',f.get('email').trim(),f.get('pw'),(f.get('name')||'').trim());
   if(r==='confirm'){er.style.color='inherit';er.textContent='Check your email to confirm your account, then sign in.';btn.disabled=false;return}
   fm.close()}catch(x){track('signin_failed');er.textContent=x.message||'Something went wrong';btn.disabled=false}};
 if(!fm.open)fm.showModal();const first=$('input',fm);if(first)first.focus()}
async function authSubmit(mode,email,pw,name){const a=cloud.sb.auth;
 if(mode==='up'){const{data,error}=await a.signUp({email,password:pw,options:{data:{name}}});if(error)throw error;track('signup','email');if(!data.session)return 'confirm'}
 else{const{error}=await a.signInWithPassword({email,password:pw});if(error)throw error}}
async function onSession(sess){
 if(!sess){cloud.user=null;cloud.clubs=[];cloud.friends=[];cloud.recs=[];cloud.fcode='';cloud.blocks=[];cloud.admin=false;cloud.inbox=[];profSig='';cloud.synced=false;S=cloud.on?blank():seed();normalize();store.set('readers.v1',S);cid=null;render();return}
 if(cloud.user&&cloud.user.id===sess.user.id)return;
 cloud.ready=true;cloud.user=sess.user;cloud.synced=false;
 try{const d=await db.getData(),md=sess.user.user_metadata||{};
  if(d&&Array.isArray(d.books))S=d;else {S=blank();S.profile.name=md.name||md.full_name||(sess.user.email||'Reader').split('@')[0]}
  S.clubs=[];normalize();store.set('readers.v1',S);
  if(!d)await db.putData(S);
  cloud.synced=true;try{await loadClubs()}catch(x){cloud.err=(x&&x.message)||'Could not load your clubs'}try{await syncProfile()}catch(x){}try{await loadFriends()}catch(x){}try{cloud.blocks=await db.blocks()}catch(x){}try{cloud.admin=await db.isAdmin();if(cloud.admin)await loadInbox(true)}catch(x){}cloudSoon();if(cloud.err)toast('Could not load your clubs: '+cloud.err)}
 catch(e){cloud.err=(e&&e.message)||'Could not load your account';toast('Could not load your account: '+cloud.err)}
 render();await runPendingJoin();await runPendingFriend()}
async function loadClubs(){if(!cloud.user)return;if(!cloud.purged){cloud.purged=1;try{await cloud.sb.rpc('purge_archived_boards')}catch(e){}}const rows=await db.clubs(),me=cloud.user.id;
 cloud.clubs=rows.map(r=>{const mine=(r.club_members||[]).find(m=>m.user_id===me);
  return{id:r.id,name:r.name,code:r.code,owner:r.owner,pickId:r.pick_id||null,past:(r.club_picks||[]).filter(x=>x.finished_at).sort((x,y)=>y.finished_at.localeCompare(x.finished_at)),noms:r.club_noms||[],bookId:r.book_title?key(r.book_title,r.book_author):null,bt:r.book_title,ba:r.book_author,pages:r.pages,chapters:r.chapters,sched:r.sched||[],myCh:mine?nn(mine.ch):0,myName:mine?mine.name:'',
   members:(r.club_members||[]).filter(m=>m.user_id!==me).map(m=>({n:m.name,ch:nn(m.ch),uid:m.user_id})),
   boards:(r.club_boards||[]).map(b=>({id:b.id,name:b.name,arch:b.archived_at||null})).sort((x,y)=>x.name.localeCompare(y.name)),
   events:(r.club_events||[]).map(e=>({id:e.id,title:e.title,s:e.starts_at,e:e.ends_at,venue:e.venue||'',address:e.address||'',city:e.city||'',online:!!e.online,link:e.link||'',desc:e.description||'',thumb:e.thumb||'',going:(e.event_rsvps||[]).map(x=>x.user_id)})).sort((x,y)=>x.s.localeCompare(y.s)),
   posts:(r.club_posts||[]).map(p=>({id:p.id,ch:p.ch,who:p.name,uid:p.user_id,text:p.text,ts:p.created_at,ed:p.edited_at||null,pk:p.pick_id||null}))}});
 cloud.clubs.forEach(c=>{if(!c.bookId||!c.bt)return;let b=bk(c.bookId);if(!b){b=addBook({t:c.bt,a:c.ba,pages:c.pages},'reading');b.cur=c.myCh;b.started=TODAY}
  if(b.shelf==='want')setShelf(b,'reading');
  const ch=Array.isArray(c.chapters)&&c.chapters.length?c.chapters:null;b.chapters=ch;b.cur=ch?Math.min(nn(b.cur),ch.length):nn(b.cur)})}
async function cloudFlush(){if(!cloud.user||!cloud.synced)return;
 try{await db.putData({...S,clubs:[]});try{await syncProfile()}catch(x){}let moved=false;
  for(const c of cloud.clubs){const b=bk(c.bookId);if(b&&(b.cur!==c.myCh||c.myName!==S.profile.name)){await db.progress(c.id,b.cur,S.profile.name);if(b.cur!==c.myCh)moved=true;c.myCh=b.cur;c.myName=S.profile.name}}
  cloud.err='';if(moved){await loadClubs();if(page==='clubs')render()}}
 catch(e){cloud.err=(e&&e.message)||'Sync failed'}}
const clubSig=()=>cloud.clubs.map(c=>c.id+':'+c.posts.length+':'+c.members.map(m=>m.n+m.ch).join(',')).join('|');
async function pollClubs(){if(!cloud.user||!cloud.synced||page!=='clubs'||document.hidden||$('dialog[open]'))return;
 const ae=document.activeElement;if(ae&&ae.closest&&ae.closest('.composer')&&ae.value)return;
 const before=clubSig();try{await loadClubs()}catch(e){return}if(clubSig()!==before)render()}
setInterval(pollClubs,15000);
if(cloud.on){cloud.sb.auth.getSession().then(({data})=>{cloud.ready=true;onSession(data.session)}).catch(()=>{cloud.ready=true;onSession(null)});
 cloud.sb.auth.onAuthStateChange((ev,sess)=>{if(ev==='SIGNED_IN'||ev==='SIGNED_OUT')setTimeout(()=>onSession(sess),0);if(ev==='PASSWORD_RECOVERY')setTimeout(openNewPw,500)})}


/* ---------- friends ---------- */
/* ---------- top 10 ---------- */
const TOPS={sc:'all',edit:false,fsc:'all'};
const topPool=sc=>S.books.filter(b=>b.shelf==='finished'&&b.rating!=null&&(sc==='all'||(b.fin&&b.fin.startsWith(sc))));
const topAuto=sc=>topPool(sc).sort((a,b)=>b.rating-a.rating||String(b.fin||'').localeCompare(a.fin||'')||a.t.localeCompare(b.t));
function topList(sc){const pool=topPool(sc),ids=new Set(pool.map(b=>b.id)),man=((S.top||{})[sc]||[]).filter(id=>ids.has(id)),seen=new Set(man);
 const rest=topAuto(sc).filter(b=>!seen.has(b.id)).map(b=>b.id);return man.concat(rest).slice(0,10).map(bk).filter(Boolean)}
const topYears=()=>{const ys=new Set();S.books.forEach(b=>{if(b.shelf==='finished'&&b.rating!=null&&b.fin&&/^\d{4}/.test(b.fin))ys.add(b.fin.slice(0,4))});return[...ys].sort().reverse().slice(0,3)};
function topMove(id,d){const sc=TOPS.sc,l=topList(sc).map(b=>b.id),i=l.indexOf(id),k=i+d;if(i<0||k<0||k>=l.length)return;l.splice(k,0,l.splice(i,1)[0]);S.top=S.top||{};S.top[sc]=l;save()}
function topText(sc){const l=topList(sc);return (sc==='all'?'My top books of all time':'My top books of '+sc)+' on Readers App\n'+l.map((b,i)=>(i+1)+'. '+b.t+' by '+b.a+' ('+b.rating+' of 5)').join('\n')+'\n'+WEBURL}
function topCard(){const ys=topYears(),sc=ys.includes(TOPS.sc)||TOPS.sc==='all'?TOPS.sc:'all',l=topList(sc);TOPS.sc=sc;
 const chips=['all'].concat(ys).map(s=>`<button type="button" class="chip${s===sc?' on':''}" data-act="topsc" data-s="${s}" aria-pressed="${s===sc}">${s==='all'?'All time':s}</button>`).join('');
 const custom=!!((S.top||{})[sc]||[]).length;
 const body=l.length?l.map((b,i)=>`<div class="trow"><span class="tn">${i+1}</span><span class="cv3" ${cvAttrs(b)} style="background-color:${col(b)}"></span><button type="button" class="tt" data-act="book" data-id="${esc(b.id)}"><b>${esc(b.t)}</b><small>${esc(b.a)}</small></button>${TOPS.edit?`<span class="tmv"><button type="button" class="btn sm" data-act="topmv" data-id="${esc(b.id)}" data-d="-1" aria-label="Move ${esc(b.t)} up"${i===0?' disabled':''}>Up</button><button type="button" class="btn sm" data-act="topmv" data-id="${esc(b.id)}" data-d="1" aria-label="Move ${esc(b.t)} down"${i===l.length-1?' disabled':''}>Down</button></span>`:`<span class="trt">${b.rating}</span>`}</div>`).join(''):'<p class="hint" style="margin:0">Finish and rate a few books and your favorites will show up here.</p>';
 return `<section class="card sec topc"><div class="tophd"><h3 class="ct" style="margin:0">Top 10</h3><span class="topchips">${chips}</span></div>${body}
 ${l.length?`<div class="btnrow" style="margin:12px 0 0"><button type="button" class="btn" data-act="topedit">${TOPS.edit?'Done':'Reorder'}</button>${TOPS.edit&&custom?'<button type="button" class="btn" data-act="topreset">Back to automatic</button>':''}${TOPS.edit?'':'<button type="button" class="btn pri" data-act="topshare">Share</button>'}</div>`:''}
 <p class="hint" style="margin:10px 0 0">Ranked by your rating, then by when you finished. ${sharedList().length?'Friends can see this list.':'Friends cannot see this, because your Finished shelf is private.'}</p></section>`}
function topPalette(mode){const g=(v,d)=>{try{const x=getComputedStyle(document.body).getPropertyValue(v).trim();return x||d}catch(e){return d}};
 if(mode==='classic')return{bg:'#0F6E56',tx:'#E1F5EE',sub:'#9FE1CB',line:'#5DCAA5',badge:'#0F6E56',badgeTx:'#E1F5EE',dark:true};
 const bg=g('--page-bg','#F5EFDC'),tx=g('--page-text','#2A241C'),sub=g('--page-sub','#6B6252'),ac=g('--page-green',g('--tab-on','#0F6E56'));
 const lum=h=>{const m=/^#?([0-9a-f]{6})$/i.exec(h.trim());if(!m)return .9;const n=parseInt(m[1],16),r=n>>16,gg=n>>8&255,b=n&255;return(.299*r+.587*gg+.114*b)/255};
 return{bg,tx,sub,line:sub,badge:tx,badgeTx:bg,dark:lum(bg)<.5}}
async function topImage(sc,mode){const l=topList(sc);if(!l.length)return null;const P=topPalette(mode);
 const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
 try{await document.fonts.load('700 40px "Space Grotesk"');await document.fonts.load('400 30px "DM Sans"')}catch(e){}
 const F1='"Space Grotesk",system-ui,sans-serif',F2='"DM Sans",system-ui,sans-serif';
 g.fillStyle=P.bg;g.fillRect(0,0,W,H);
 const load=src=>new Promise(r=>{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>r(im.naturalWidth>4?im:null);im.onerror=()=>r(null);im.src=src});
 const lg=await new Promise(r=>{const im=new Image();im.onload=()=>r(im);im.onerror=()=>r(null);im.src=P.dark?D:L});
 const imgs=await Promise.all(l.slice(0,3).map(async b=>{try{const u=b.img||await findCover(b.t,b.a);return u?await load(u):null}catch(e){return null}}));
 const first=(S.profile.name||'My').split(' ')[0],yr=sc==='all'?'of all time':'of '+sc,n=sc==='all'?S.books.filter(b=>b.shelf==='finished').length:S.books.filter(b=>b.shelf==='finished'&&b.fin&&b.fin.startsWith(sc)).length;
 const fit=(t,max,font)=>{g.font=font;if(g.measureText(t).width<=max)return t;while(t.length>3&&g.measureText(t+'...').width>max)t=t.slice(0,-1);return t.trim()+'...'};
 let x0=60;if(lg){const h=84,w=lg.naturalWidth/lg.naturalHeight*h;g.drawImage(lg,60,52,w,h);x0=60+w+24}
 g.fillStyle=P.tx;g.textBaseline='alphabetic';g.font='700 50px '+F1;g.fillText(fit((first==='My'?'My':first+"'s")+' top 10',W-x0-60,'700 50px '+F1),x0,98);
 g.fillStyle=P.sub;g.font='400 30px '+F2;g.fillText(yr+' · '+n+' book'+(n===1?'':'s')+' read',x0,138);
 const cw=300,ch=440,gap=(W-120-cw*3)/2;
 l.slice(0,3).forEach((b,i)=>{const x=60+i*(cw+gap),y=190;g.save();g.beginPath();g.roundRect(x,y,cw,ch,14);g.clip();
  if(imgs[i]){g.drawImage(imgs[i],x,y,cw,ch)}else{g.fillStyle=col(b);g.fillRect(x,y,cw,ch);g.fillStyle='rgba(255,255,255,.92)';g.font='700 34px '+F1;const words=b.t.split(' ');let line='',yy=y+120;words.forEach(w=>{const t=line?line+' '+w:w;if(g.measureText(t).width>cw-50&&line){g.fillText(line,x+25,yy);yy+=42;line=w}else line=t});g.fillText(line,x+25,yy)}
  g.restore();g.fillStyle=P.badge;g.beginPath();g.arc(x+34,190+34,28,0,7);g.fill();g.fillStyle=P.badgeTx;g.font='700 32px '+F1;g.textAlign='center';g.fillText(String(i+1),x+34,190+46);g.textAlign='left';
  g.fillStyle=P.tx;g.font='600 27px '+F2;g.fillText(fit(b.t,cw,'600 27px '+F2),x,y+ch+40)});
 g.strokeStyle=P.line;g.globalAlpha=.5;g.lineWidth=2;g.beginPath();g.moveTo(60,730);g.lineTo(W-60,730);g.stroke();g.globalAlpha=1;
 l.slice(3,10).forEach((b,i)=>{const y=790+i*70;g.fillStyle=P.sub;g.font='700 32px '+F1;g.textAlign='right';g.fillText(String(i+4),104,y);g.textAlign='left';
  g.fillStyle=P.tx;g.font='600 33px '+F2;const t=fit(b.t,520,'600 33px '+F2);g.font='600 33px '+F2;g.fillText(t,128,y);
  g.fillStyle=P.sub;g.font='400 27px '+F2;g.textAlign='right';g.fillText(fit(b.a,330,'400 27px '+F2),W-60,y);g.textAlign='left'});
 g.fillStyle=P.sub;g.font='600 30px '+F2;g.textAlign='right';g.fillText('Readers App · readersbook.club',W-60,H-52);g.textAlign='left';
 return new Promise(r=>cv.toBlob(r,'image/png'))}
async function topShare(sc,kind,mode){if(kind==='text'){const text=topText(sc);try{if(navigator.share)await navigator.share({title:'My top books',text});else if(navigator.clipboard){await navigator.clipboard.writeText(text);toast('Copied to share')}}catch(x){if(!x||x.name!=='AbortError')toast('Could not share')}return}
 toast('Making your card');let blob;try{blob=await topImage(sc,mode)}catch(x){blob=null}if(!blob)return toast('Could not make the card');
 const file=new File([blob],'my-top-10.png',{type:'image/png'});
 try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'My top books',text:'My top books on Readers App'});return}}catch(x){if(x&&x.name==='AbortError')return}
 const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='my-top-10.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('Card saved to your downloads')}
function friendTop(f){const sh=f.shared||[],has=sh.filter(x=>x.ta);if(!has.length)return '';
 const ys=[...new Set(sh.filter(x=>x.ty&&x.f).map(x=>x.f.slice(0,4)))].sort().reverse().slice(0,3),sc=ys.includes(TOPS.fsc)||TOPS.fsc==='all'?TOPS.fsc:'all';TOPS.fsc=sc;
 const l=(sc==='all'?has.filter(x=>x.ta).sort((a,b)=>a.ta-b.ta):sh.filter(x=>x.ty&&x.f&&x.f.startsWith(sc)).sort((a,b)=>a.ty-b.ty)).slice(0,10);
 const chips=['all'].concat(ys).map(s=>`<button type="button" class="chip${s===sc?' on':''}" data-act="ftopsc" data-s="${s}" aria-pressed="${s===sc}">${s==='all'?'All time':s}</button>`).join('');
 return `<section class="card sec topc"><div class="tophd"><h3 class="ct" style="margin:0">${esc(f.name)}'s Top 10</h3><span class="topchips">${chips}</span></div>${l.map((x,i)=>`<div class="trow"><span class="tn">${i+1}</span><span class="cv3" ${cvAttrs(x)} style="background-color:${col(x)}"></span><span class="tt"><b>${esc(x.t)}</b><small>${esc(x.a)}</small></span><span class="trt">${x.r}</span></div>`).join('')}</section>`}
function sharedList(){const p=S.profile,v=(p.priv&&p.priv.finished)||p.vis;if(v==='private')return[];
 const ta=new Map(topList('all').map((b,i)=>[b.id,i+1])),ty=new Map();topYears().forEach(y=>topList(y).forEach((b,i)=>ty.set(b.id,i+1)));
 return S.books.filter(b=>b.shelf==='finished'&&b.rating!=null).slice(0,500).map(b=>{const o={t:b.t,a:b.a,r:b.rating,tg:(b.tags||[]).slice(0,5),p:b.pages||0,f:b.fin||null};if(ta.has(b.id))o.ta=ta.get(b.id);if(ty.has(b.id)&&b.fin&&/^\d{4}/.test(b.fin))o.ty=ty.get(b.id);return o})}
let profSig='';
async function syncProfile(){if(!cloud.user)return;const shared=sharedList(),sig=JSON.stringify([S.profile.name,shared,!!S.profile.discoverable,S.profile.username||'']);if(sig===profSig&&cloud.fcode)return;
 await db.putProfile(S.profile.name||'Reader',shared,S.profile.discoverable,S.profile.username);profSig=sig;if(!cloud.fcode)cloud.fcode=(await db.myCode())||''}
async function loadFriends(){if(!cloud.user)return;try{cloud.friends=await db.friends()}catch(e){}try{cloud.recs=await db.recs()}catch(e){}try{cloud.invs=await db.invites()}catch(e){}}
function friendToast(r){return r.status==='accepted'?'You are now friends with '+r.name:r.status==='pending'?'Request sent to '+r.name:'Already connected with '+r.name}
async function sendFriendProfile(uid){try{const r=await db.reqProfile(uid);fq='';fres=[];await loadFriends();render();toast(friendToast(r))}catch(e){fail(e)}}
async function sendFriend(code){try{const r=await db.reqFriend(code);fq='';fres=[];await loadFriends();render();toast(r.status==='accepted'?'You are now friends with '+r.name:r.status==='pending'?'Request sent to '+r.name:'Already connected with '+r.name)}catch(e){fail(e)}}
let invName='',invTried='';
async function loadInviter(){const c=store.get('readers.friend','');if(!c||cloud.user||invName||invTried===c||!cloud.sb)return;invTried=c;
 try{const{data}=await cloud.sb.rpc('inviter_first_name',{p_code:c});if(data){invName=String(data).slice(0,30);render()}}catch(e){}}
const inviteLink=()=>cloud.fcode?WEBURL+'?friend='+encodeURIComponent(cloud.fcode):'';
const inviteText=()=>"Hi! I'm using Readers App to track my books and read with friends, with no spoilers. I'd love to have you on there. It's free, and you can join with this link:";
function inviteBanner(){return cloud.user?`<div class="hblk" style="order:-1"><div class="invban"><span>Read better together. <b>Invite a friend</b></span><button type="button" class="btn pri" data-act="invapp">Invite</button></div></div>`:''}
function inviteApp(){const link=inviteLink();if(!link){toast('Your invite link is still being set up. Try again in a moment.');return}
 fm.classList.remove('authwide');
 fm.innerHTML=`<div class="fmbody invsheet"><h4 style="font:700 22px Space Grotesk,system-ui,sans-serif;margin:0 0 6px">Invite a friend to Readers App</h4><p class="hint" style="margin:0 0 8px">When they join, you are connected as friends.</p><div class="invmsg">${esc(inviteText())}<a class="invlk" href="${esc(link)}" target="_blank" rel="noopener noreferrer">${esc(link.replace(/^https?:\/\//,''))}</a></div><div class="sharebox">${qrBox(link)}<p class="by" style="margin:0">Or let them scan this in person.<br>Friend code <b class="code">${esc(cloud.fcode)}</b></p></div><div class="acts" style="margin-top:14px"><button class="btn" type="button" data-act="copyinv">Copy link</button><button class="btn pri" type="button" data-act="sharef">Share\u2026</button><button class="btn" type="button" data-act="close-dlg">Close</button></div></div>`;
 fm.showModal();fm.setAttribute('tabindex','-1');try{fm.focus({preventScroll:true})}catch(e){}}
async function copyInvite(){const link=inviteLink();if(!link)return;try{await navigator.clipboard.writeText(inviteText()+' '+link);toast('Invite copied. Paste it into a text or email.')}catch(x){toast('Invite link: '+link)}}
async function shareFriend(){if(!cloud.fcode)return;const url=inviteLink(),text=inviteText();
 try{if(navigator.share){await navigator.share({title:'Add me on Readers App',text,url});return}}catch(x){if(x&&x.name==='AbortError')return}
 try{await navigator.clipboard.writeText(text+' '+url);toast('Friend link copied. Paste it into a text or email.')}catch(x){toast('Friend link: '+url)}}
(function(){try{const u=new URL(location.href),c=u.searchParams.get('friend');if(c){store.set('readers.friend',c.toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,12));u.searchParams.delete('friend');history.replaceState(null,'',u.pathname+u.search+u.hash)}}catch(e){}})();
async function runPendingFriend(){const code=store.get('readers.friend','');if(!code||!cloud.user||!cloud.synced)return;
 try{localStorage.removeItem('readers.friend')}catch(e){}
 try{const r=await db.reqFriend(code);await loadFriends();fid=null;go('friends');toast(r.status==='accepted'?'You are now friends with '+r.name:'Friend request sent to '+r.name)}catch(e){fail(e)}}
const frSig=()=>(cloud.friends||[]).map(f=>f.id+f.status+(f.shared||[]).length).join('|')+'#'+(cloud.recs||[]).length;
async function pollFriends(){if(!cloud.user||!cloud.synced||document.hidden||$('dialog[open]')||(page!=='profile'&&page!=='discover'&&page!=='friends'&&page!=='home'))return;
 const ae=document.activeElement;if(ae&&ae.tagName==='INPUT'&&ae.value)return;const b=frSig();await loadFriends();if(frSig()!==b)render()}
setInterval(pollFriends,20000);

/* ---------- Friends page, activity, checklist, nudges ---------- */
var fid=null,fq='',fres=[],deferredInstall=null;
function regCat(id,x){const c=CATID[id]||{id,t:x.t,a:x.a,tags:x.tg||x.tags||[],pages:x.p||x.pages||0};CATID[id]=c;return c}
function accepted(){return (cloud.friends||[]).filter(f=>f.status==='accepted')}
function friendBadge(){return (cloud.friends||[]).filter(f=>f.status==='pending'&&f.incoming).length}
function friendURL(){return WEBURL+'?friend='+encodeURIComponent(cloud.fcode)}
function standalone(){try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(e){return false}}
function qrBox(text){if(typeof qrcode==='undefined')return '';try{const q=qrcode(0,'M');q.addData(text);q.make();return `<div class="qrbox" role="img" aria-label="QR code for your friend link">${q.createSvgTag({cellSize:4,margin:0,scalable:true})}</div>`}catch(e){return ''}}
function frRow(av,name,sub,btns){return `<div class="frow"><span class="av">${esc(initials(av||'R'))}</span><span class="fn">${esc(name)}${sub?`<small class="fs">${esc(sub)}</small>`:''}</span>${btns}</div>`}
function vFriends(){
 if(!cloud.user)return `<div class="inner"><div class="card"><p style="margin:0">Sign in to find and connect with friends.</p></div></div>`;
 const fr=cloud.friends||[],inc=fr.filter(f=>f.status==='pending'&&f.incoming),out=fr.filter(f=>f.status==='pending'&&!f.incoming),ok=accepted();
 if(fid){const f=ok.find(x=>x.id===fid);if(f)return vFriend(f);fid=null}
 const known=new Set(fr.map(f=>f.other)),seenU=new Set(),sug=[];
 cloud.clubs.forEach(c=>c.members.forEach(m=>{if(m.uid&&!known.has(m.uid)&&!seenU.has(m.uid)){seenU.add(m.uid);sug.push({uid:m.uid,n:m.n,club:c.name})}}));
 const link=cloud.fcode?friendURL():'';
 return `<div class="inner" style="max-width:760px"><div class="pagehead"><div><h2>Friends</h2><p>Connect with friends to see what they loved, send each other books and compare taste.</p></div></div>
 ${inc.length?`<section class="card sec"><h3 class="ct">Requests <small>${inc.length}</small></h3>${inc.map(f=>frRow(f.name,f.name,'',`<span class="fbt"><button class="btn pri" data-act="facc" data-id="${esc(f.id)}">Accept</button><button class="btn" data-act="fdec" data-id="${esc(f.id)}">Decline</button></span>`)).join('')}</section>`:''}
 <section class="card sec"><h3 class="ct">Find a friend</h3><p class="hint" style="margin:0 0 10px">Search by name or @username, or paste a friend code.</p><form class="composer" data-form="findf"><input name="q" required maxlength="40" autocomplete="off" autocapitalize="none" placeholder="Name, @username or code" value="${esc(fq)}" aria-label="Find a friend"><button class="btn pri" type="submit">Search</button></form>
  ${fq&&!fres.length?`<p class="hint" style="margin:10px 0 0">No readers found for "${esc(fq)}". They may not have turned on name search yet. Share your link or ask for their code.</p>`:''}
  ${fres.map(r=>frRow(r.name,r.name,r.username?'@'+r.username:'',`<span class="fbt"><button class="btn pri" data-act="adduser" data-uid="${esc(r.user_id)}">Add</button></span>`)).join('')}</section>
 ${sug.length?`<section class="card sec"><h3 class="ct">People you may know</h3><p class="hint" style="margin:0 0 6px">From your book clubs.</p>${sug.map(s=>frRow(s.n,s.n,s.club,`<span class="fbt"><button class="btn" data-act="addm" data-uid="${esc(s.uid)}">Add</button></span>`)).join('')}</section>`:''}
 <section class="card sec"><h3 class="ct">Your friends <small>${ok.length}</small></h3>${ok.length?ok.map(f=>frRow(f.name,f.name,(f.shared||[]).length+' finished books shared',`<span class="fbt"><button class="btn" data-act="fview" data-id="${esc(f.id)}">View</button></span>`)).join(''):'<p class="hint" style="margin:0">No friends yet. Search above, add someone from your clubs, or share your link.</p>'}
  ${out.length?'<h4 class="fsub">Waiting for a reply</h4>'+out.map(f=>frRow(f.name,f.name,'',`<span class="fbt"><button class="btn" data-act="frem" data-id="${esc(f.id)}">Cancel</button></span>`)).join(''):''}</section>
 <section class="card sec"><h3 class="ct">Share your link</h3>${link?`<div class="sharebox">${qrBox(link)}<div><p class="by" style="margin:0 0 10px">Friend code <b class="code">${esc(cloud.fcode)}</b></p><div class="btnrow" style="margin:0"><button class="btn pri" data-act="sharef">Share link</button><button class="btn" data-act="copyf">Copy code</button></div><p class="hint" style="margin:10px 0 0">Friends can scan the code or open your link.</p></div></div>`:'<p class="hint" style="margin:0">Your friend code is being set up. Try again in a moment.</p>'}</section>
 <section class="card sec"><h3 class="ct">Privacy</h3><label style="display:flex;gap:10px;align-items:flex-start"><input type="checkbox" data-p2="disc"${S.profile.discoverable?' checked':''}> <span>Let people find me by name or username<br><small class="hint">Off by default. Friends only see finished books your Shelf privacy allows.</small></span></label>
  <div class="fld" style="margin-top:12px"><label>Username <small class="hint">optional, 3 to 20 letters, numbers or underscores</small><input id="unin" maxlength="20" autocapitalize="none" autocomplete="off" value="${esc(S.profile.username||'')}" placeholder="yourname"></label></div><button class="btn" data-act="saveun">Save username</button></section></div>`}
function vFriend(f){
 const mine=new Map(S.books.filter(b=>b.shelf==='finished'&&b.rating!=null).map(b=>[b.id,b.rating])),sh=f.shared||[];
 const both=sh.filter(x=>mine.has(key(x.t,x.a))),loved=both.filter(x=>x.r>=4&&mine.get(key(x.t,x.a))>=4).length;
 const match=both.length>=3?Math.round(100-both.reduce((a,x)=>a+Math.abs(x.r-mine.get(key(x.t,x.a))),0)/both.length/4*100):null;
 const have=new Set(S.books.map(b=>b.id).concat(S.dismissed));
 const tip=sh.filter(x=>x.r>=4&&!have.has(key(x.t,x.a))).sort((a,b)=>b.r-a.r).slice(0,6);
 return `<div class="inner" style="max-width:760px"><button class="lnk" data-act="fback" style="margin-bottom:10px">Back to Friends</button>
 <div class="profhead"><span class="av big">${esc(initials(f.name))}</span><div><h2 style="text-align:left;margin:0">${esc(f.name)}</h2><p style="margin:4px 0 0;text-align:left">${sh.length} finished book${sh.length===1?'':'s'} shared</p></div></div>
 ${friendTop(f)}<section class="card sec"><h3 class="ct">Taste match</h3>${match!==null?`<p class="match" style="margin:0"><b>${match}%</b> alike across the ${both.length} books you have both finished and rated. You both loved ${loved}.</p>`:`<p class="hint" style="margin:0">Finish and rate a few of the same books to see how alike your tastes are. You have ${both.length} in common so far.</p>`}
 <div class="btnrow"><button class="btn pri" data-act="recto">Recommend a book</button><button class="btn danger" data-act="frem" data-id="${esc(f.id)}">Remove friend</button></div></section>
 ${tip.length?`<section class="card sec"><h3 class="ct">Books ${esc(f.name)} loved</h3><p class="hint" style="margin:0 0 6px">Not on your shelves yet.</p>${tip.map(x=>{const id=key(x.t,x.a);regCat(id,x);return `<div class="frow"><span class="fn">${esc(x.t)}<small class="fs">${esc(x.a)} · rated ${x.r} of 5</small></span><span class="fbt"><button class="btn pri" data-act="rec-want" data-id="${esc(id)}">Want to Read</button></span></div>`}).join('')}</section>`:''}
 <section class="card sec"><h3 class="ct">Everything ${esc(f.name)} finished</h3>${sh.length?sh.slice().sort((a,b)=>b.r-a.r).slice(0,40).map(x=>`<div class="frow"><span class="fn">${esc(x.t)}<small class="fs">${esc(x.a)}</small></span><span class="fbt"><small>${x.r} of 5${mine.has(key(x.t,x.a))?' · you '+mine.get(key(x.t,x.a)):''}</small></span></div>`).join(''):'<p class="hint" style="margin:0">Nothing shared yet.</p>'}</section></div>`}
function recommendDialog(bid,fidd){const fr=accepted();if(!fr.length)return toast('Add a friend first');
 const books=S.books.filter(b=>b.shelf==='finished'||b.shelf==='reading');if(!books.length)return toast('Finish or start a book first');
 openForm('Recommend a book',`<div class="fld"><label>Friend<select name="f">${fr.map(f=>`<option value="${esc(f.id)}"${f.id===fidd?' selected':''}>${esc(f.name)}</option>`).join('')}</select></label></div><div class="fld"><label>Book<select name="b">${books.map(b=>`<option value="${esc(b.id)}"${b.id===bid?' selected':''}>${esc(b.t)}</option>`).join('')}</select></label></div><div class="fld"><label>Note <small class="hint">optional</small><textarea name="n" rows="2" maxlength="200" placeholder="Why you think they will love it" style="width:100%;box-sizing:border-box"></textarea></label></div>`,
  fd=>{const f=fr.find(x=>x.id===fd.get('f')),b=bk(fd.get('b'));if(!f||!b)return;db.sendRec({to_user:f.other,from_name:S.profile.name||'A friend',title:b.t,author:b.a,tags:(b.tags||[]).slice(0,5),pages:b.pages||0,note:(fd.get('n')||'').trim().slice(0,200)}).then(()=>toast('Sent to '+f.name)).catch(fail)},'Send')}
function actCard(){if(!cloud.user)return '';const have=new Set(S.books.map(b=>b.id).concat(S.dismissed)),items=[];
 accepted().forEach(f=>(f.shared||[]).forEach(x=>{if(!x.f)return;const d=new Date(x.f+'T12:00:00');if(isNaN(d)||Date.now()-d>30*864e5)return;items.push({f,x,d})}));
 items.sort((a,b)=>b.d-a.d);const top=items.slice(0,4);if(!top.length)return '';
 return `<section class="card sec act"><h3 class="ct">Friend activity</h3>${top.map(({f,x,d})=>{const id=key(x.t,x.a);regCat(id,x);const days=Math.round((Date.now()-d)/864e5);return `<div class="frow"><span class="fn"><span><b>${esc(f.name)}</b> finished <i>${esc(x.t)}</i> and rated it ${x.r} of 5</span><small class="fs">${days<=0?'today':days===1?'yesterday':days+' days ago'}</small></span>${have.has(id)?'':`<span class="fbt"><button class="btn" data-act="rec-want" data-id="${esc(id)}">Want to Read</button></span>`}</div>`}).join('')}</section>`}
function nudgeCard(){if(!cloud.user||!S.notif.club)return '';let worst=null;
 cloud.clubs.forEach(c=>{const b=bk(c.bookId),me=b?b.cur:c.myCh;c.members.forEach(m=>{const gap=m.ch-me;if(gap>0&&(!worst||gap>worst.gap))worst={gap,c,n:m.n}})});
 if(!worst)return '';
 return `<section class="card sec nudge"><div><b>${esc(worst.n)} is ${worst.gap} chapter${worst.gap===1?'':'s'} ahead of you</b><p class="hint" style="margin:2px 0 0;text-align:left">in ${esc(worst.c.name)}. Catch up to join the chapter discussions.</p></div><button class="btn pri" data-act="gocl" data-id="${esc(worst.c.id)}">Open club</button></section>`}
function nudgeLine(cl,me){if(!cl.members.length)return '';
 const b=bk(cl.bookId),n=b&&b.chapters?b.chapters.length:0;
 const all=cl.members.map(m=>nn(m.ch)).concat([nn(me)]).sort((x,y)=>x-y);
 const mid=all[Math.floor(all.length/2)],together=all[0]===all[all.length-1];
 const at=n?Math.min(mid+1,n):mid+1;
 return `<p class="by nudgeln" style="margin:4px 0 0">${together?'Everyone is on chapter '+at+'.':'The group is around chapter '+at+'.'}</p>`}
function checklist(){if(S.onbHide||!cloud.user)return '';
 const CK='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';
 const st=[[S.books.length>=3,'Add 3 books to your shelf','shelf','Open My Shelf'],[S.books.some(b=>b.rating!=null),'Rate a book you have read','shelf','Rate a book'],[CLS().length>0,'Join or start a book club','clubs','Open Clubs'],[accepted().length>0,'Connect with a friend','friends','Find friends']];
 const done=st.filter(x=>x[0]).length;if(done===st.length)return '';
 return `<section class="card sec check"><div class="pagehead" style="margin:0 0 8px"><h3 class="ct" style="margin:0">Getting started <small>${done} of ${st.length}</small></h3><button class="lnk" data-act="hidecheck">Hide</button></div><div class="bar" style="margin:0 0 10px"><i style="width:${done/st.length*100}%;background:var(--page-green);display:block;height:100%"></i></div>${st.map(([d,t,g,b])=>`<div class="frow ck${d?' done':''}"><span class="ckb" aria-hidden="true">${d?CK:''}</span><span class="fn">${esc(t)}</span>${d?'':`<span class="fbt"><button class="btn" data-go="${g}">${b}</button></span>`}</div>`).join('')}</section>`}
function forgotPw(){const f=$('#authf',fm),em=f&&f.elements.email.value.trim(),er=$('.autherr',fm);
 if(!em){er.style.color='#c0392b';er.textContent='Enter your email above, then tap Forgot password.';return}
 cloud.sb.auth.resetPasswordForEmail(em,{redirectTo:WEBURL}).then(({error})=>{if(error)throw error;er.style.color='inherit';er.textContent='If that email has an account, a reset link is on its way.'}).catch(x=>{er.style.color='#c0392b';er.textContent=(x&&x.message)||'Could not send the email'})}
function openChangePw(){const prov=(cloud.user&&cloud.user.app_metadata&&cloud.user.app_metadata.providers)||[],hasPw=prov.includes('email')||!prov.length;
 fm.classList.remove('authwide');
 fm.innerHTML=`<form class="fmbody" id="cpf"><h4 style="font:700 22px Space Grotesk,system-ui,sans-serif;margin:0 0 6px">${hasPw?'Change your password':'Set a password'}</h4><p class="hint" style="margin:0 0 12px">${hasPw?'Enter your current password, then choose a new one.':'You signed in with Google. You can add a password so you can also sign in with your email.'}</p>
 ${hasPw?'<div class="fld"><label>Current password<input name="cur" type="password" required autocomplete="current-password"></label></div>':''}
 <div class="fld"><label>New password<input name="pw" type="password" required minlength="6" autocomplete="new-password"></label></div>
 <div class="fld"><label>New password again<input name="pw2" type="password" required minlength="6" autocomplete="new-password"></label></div>
 <p class="autherr" role="alert" style="color:#c0392b;margin:0 0 8px;min-height:1em"></p><div class="acts"><button class="btn pri" type="submit">Save password</button><button class="btn" type="button" data-act="close-dlg">Cancel</button></div></form>`;
 $('#cpf',fm).onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),er=$('.autherr',fm),btn=$('button[type=submit]',fm);er.textContent='';
  try{if(f.get('pw')!==f.get('pw2'))throw new Error('The two new passwords do not match.');
   if(hasPw){if(f.get('pw')===f.get('cur'))throw new Error('Choose a password that is different from your current one.');
    btn.disabled=true;const{error:ce}=await cloud.sb.auth.signInWithPassword({email:cloud.user.email,password:f.get('cur')});if(ce)throw new Error('Your current password is not right.')}
   btn.disabled=true;const{error}=await cloud.sb.auth.updateUser({password:f.get('pw')});if(error)throw error;fm.close();toast('Password updated')}
  catch(x){er.textContent=(x&&x.message)||'Could not update password';btn.disabled=false}};
 if(!fm.open)fm.showModal();const i=$('input',fm);if(i)i.focus()}
function openNewPw(){fm.innerHTML=`<form class="fmbody" id="npf"><h4 style="font:700 22px Space Grotesk,system-ui,sans-serif;margin:0 0 6px">Set a new password</h4><p class="hint" style="margin:0 0 12px">Choose a new password for your account.</p><div class="fld"><label>New password<input name="pw" type="password" required minlength="6" autocomplete="new-password"></label></div><p class="autherr" role="alert" style="color:#c0392b;margin:0 0 8px;min-height:1em"></p><div class="acts"><button class="btn pri" type="submit">Save password</button></div></form>`;
 $('#npf',fm).onsubmit=async e=>{e.preventDefault();const er=$('.autherr',fm);try{const{error}=await cloud.sb.auth.updateUser({password:new FormData(e.target).get('pw')});if(error)throw error;fm.close();toast('Password updated')}catch(x){er.textContent=(x&&x.message)||'Could not update password'}};if(!fm.open)fm.showModal()}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e});
function installApp(){closeMenu();if(deferredInstall){deferredInstall.prompt();deferredInstall=null;return}
 fm.innerHTML=`<form method="dialog" class="fmbody"><h4 style="font:700 22px Space Grotesk,system-ui,sans-serif;margin:0 0 10px">Install Readers App</h4><p style="margin:0 0 8px"><b>iPhone or iPad:</b> tap the Share button in Safari, then Add to Home Screen.</p><p style="margin:0 0 14px"><b>Android:</b> open your browser menu and choose Install app or Add to Home screen.</p><div class="acts"><button class="btn pri">Got it</button></div></form>`;fm.showModal()}
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{})});

/* ---------- release notes ---------- */
 const RELEASES=[
 {id:'2026-12-27c',date:'December 27, 2026',title:'Reading streak',items:[
  ['New','A small flame beside the help button counts your reading days in a row. It lights up when you read. Tap it for your calendar, longest streak and daily goal.'],
  ['New','One missed day a week will not break your streak. You can hide the flame any time from the streak sheet.']]},
 {id:'2026-12-27b',date:'December 27, 2026',title:'Scan a barcode',items:[
  ['New','In the quick add sheet, tap Scan a barcode, point your camera at the barcode on the back of a book, and tap Add. Keep scanning to add a whole shelf.'],
  ['Note','The camera is only used to read the barcode on your phone. Nothing is recorded or uploaded.']]},
 {id:'2026-12-27',date:'December 27, 2026',title:'Quick add',items:[
  ['New','On phones, a plus button now floats next to the bottom bar on every screen. Tap it to search by title, author or ISBN, pick a shelf, and add books without leaving the page you are on.'],
  ['New','Can\u2019t find a book? Add it yourself from the same sheet with a title, author and page count.']]},
 {id:'2026-12-24',date:'December 24, 2026',title:'A very merry update',items:[
  ['New','Floating bottom bar: on phones the bar now floats above the page as a rounded pill. The tab you are on grows into a colored capsule with its name.'],
  ['New','Prefer the old look? Open the account menu and tap Bottom bar to switch between Floating and Classic.']]},
  {id:'2026-12-23',date:'December 23, 2026',title:'Your Top 10',items:[
  ['New','A Top 10 on your Profile, ranked by your ratings. Switch between all time and each year, reorder it with the Up and Down buttons, and share it.'],
  ['New','Friends can see your Top 10 on your friend page, as long as your Finished shelf is shared.']]},
  {id:'2026-12-22b',date:'December 22, 2026',title:'Update progress from Home',items:[
  ['New','Each book you are reading on Home now has a progress ring. Drag it to update your page without opening the book.']]},
 {id:'2026-12-22',date:'December 22, 2026',title:'Invite a friend to Readers App',items:[
  ['New','Invite someone to Readers App with a welcome note and link. Tap Invite on the Community tab of Home, or Invite a friend in Profile. Share it, copy it, or let them scan the QR code. When they join, you are connected as friends.'],
  ['Improved','If you follow a friend invite, the welcome screen now says who invited you and that you will be connected once you join.',['help/add-a-friend','How to add a friend']],
 ]},
 {id:'2026-12-21',date:'December 21, 2026',title:'Quicker ratings on your phone',items:[
  ['Fixed','On phones, the stars or chili peppers in the Rating tab were stacked in one tall column. They now sit in one row, with big targets you can tap quickly. Tap the same one again to clear it.'],
  ['Improved','The book screen on phones now shows a small cover next to the title instead of a big one, so Rating, Status and Notes fit with less scrolling. The Rank the details rows are one line each.'],
 ]},
 {id:'2026-12-18d',date:'December 18, 2026',title:'Clubs with less scrolling',items:[
  ['Improved','The Clubs screen on phones and tablets is much shorter. Your current book and progress stay on top, and Members, Events, Discussion and Boards are rows you tap to open. Readers App remembers which ones you leave open.'],
  ['Improved','Invite code, Share invite, Rename club and Leave club now live in the ⋯ button on the club card. Join and Start a club are smaller so they fit on one line.'],
  ['Improved','Club boards are more compact on phones and tablets. Rename and Archive moved into a ⋯ button on each board, archived boards fold away, and the board and thread screens use small buttons with a simple Boards / General trail at the top.'],
 ]},
 {id:'2026-12-18c',date:'December 18, 2026',title:'Reading progress, faster and in sync',items:[
  ['Improved','In the built in reader, your percent and page now update right away when you jump ahead, and the book card follows within a moment.'],
  ['Improved','Readers App now remembers a book\'s page count after the first time you open it, so big books show their pages and percent right away the next time instead of counting again.'],
  ['Fixed','If you changed a book\'s progress on the book screen, the percent on your Home and My Shelf cards could stay at the old number. Now the card, the book screen and the reader all show the same progress.'],
 ]},
 {id:'2026-12-18b',date:'December 18, 2026',title:'A tidier My Shelf header',items:[
  ['Improved','On the mobile version of Readers App, on phones and tablets, the top of My Shelf is much shorter. New shelf sits next to the title, and Sort, Collapse all and Reorder fit on one line, so your books start higher on the screen.'],
 ]},
 {id:'2026-12-18',date:'December 18, 2026',title:'Reading on a computer, made easier',items:[
  ['Improved','The built in epub reader now works with a keyboard and mouse. Use the arrow keys, Page Up and Page Down, Space, or the mouse wheel to turn pages, and click the sides of the page or the new arrow buttons.',['help/read-in-readers','Reading inside Readers App']],
  ['Improved','On big screens the page is a comfortable width, and the chapter and text panels no longer stretch across the whole window.'],
  ['Fixed','The arrow keys now work as soon as the reader opens, selecting text with the mouse no longer turns the page, and clicking the left side of a later page now goes back instead of forward.'],
 ]},
 {id:'2026-12-16',date:'December 16, 2026',title:'Settle into the Book nook',items:[
  ['New','A new theme called Book nook. Warm lamplight, a glowing window, plants and a cozy chair greet you at the top of Home, with a steaming mug and a gentle window glow.'],
  ['Fixed','On the web version of Readers App, the Today, Discover and Community tabs now end exactly where your book cards end, so Home lines up.'],
  ['New','Prefer a still scene? If your phone is set to reduce motion, the Book nook stays calm and does not animate.',['help/change-your-theme','How to change your theme']],
 ]},
 {id:'2026-12-15',date:'December 15, 2026',title:'Web menus stay on top',items:[
  ['Fixed','On the web version of Readers App, the tabs on Home and My Shelf could cover part of the profile menu when it was open. The profile and notifications menus now always sit in front.'],
 ]},
 {id:'2026-12-14e',date:'December 14, 2026',title:'Calmer pop-ups',items:[
  ['Fixed','Book previews, report forms and the recommend a book form no longer open a list of choices on their own, which could happen on iPhone and iPad.'],
 ]},
 {id:'2026-12-14d',date:'December 14, 2026',title:'Calmer book screen',items:[
  ['Fixed','Opening a book no longer puts the cursor on the Shelf menu, so a list of shelves, including Want to Read, should not pop up on its own.'],
 ]},
 {id:'2026-12-14c',date:'December 14, 2026',title:'My Shelf gets an Import tab',items:[
  ['New','My Shelf now has two tabs: My Shelf, which works just as before, and Import, with the Goodreads steps and the import button together in one place.',['help/import-from-goodreads','How to import from Goodreads']],
 ]},
 {id:'2026-12-14b',date:'December 14, 2026',title:'Bring your Goodreads books',items:[
  ['New','My Shelf and Picked for you now have a Coming from Goodreads card. Import your CSV right there, or open the step by step help to get the file. You can hide the card once you are done.',['help/import-from-goodreads','How to import from Goodreads']],
 ]},
 {id:'2026-12-14',date:'December 14, 2026',title:'Club or solo, at a glance',items:[
  ['New','Everything you are reading now sits in one list on Home. Club books have a blue stripe and a note like "2 chapters behind the club". Books you read on your own are gray. Use All, Clubs and Solo to filter.',['help/use-the-home-screen','How the Home screen works']],
 ]},
 {id:'2026-12-13c',date:'December 13, 2026',title:'Home sweet tabs',items:[
  ['New','Home now has three tabs: Today for your reading and goal, Discover for picks and challenges, and Community for clubs, invites and friends. A dot on Community means you have an invite waiting.',['help/use-the-home-screen','How the Home screen works']],
  ['Improved','Customize Home still works. Reorder or hide anything, and every tab stays put even if you hide what is in it.'],
 ]},
 {id:'2026-12-13b',date:'December 13, 2026',title:'A tidier book screen',items:[
  ['New','The book screen now has tabs: Status, Notes, and Details. Finished books also get a Rating tab. Your progress, ratings and notes are all still there, just easier to find.',['help/use-the-book-screen','How the book screen works']],
 ]},
 {id:'2026-12-13',date:'December 13, 2026',title:'Easier book notes',items:[
  ['New','Notes are now easier to use. Tap a note to edit it, or use the Copy and Delete buttons on each note.',['help/use-book-notes','How to use book notes']],
  ['New','New notes get a chapter or page tag filled in from your reading progress, and notes are grouped by chapter. You can change or clear the tag.'],
  ['New','Search your notes once you have five or more, and switch between newest first and oldest first. Press Ctrl or Cmd with Enter to add a note quickly.'],
 ]},
 {id:'2026-12-10',date:'December 10, 2026',title:'Better book search',items:[
  ['New','You can now change your password in Profile. Choose Change password under Account.',['help/change-or-reset-your-password','How to change or reset your password']],
  ['New','Readers App now keeps anonymous usage counts, like how many clubs are made. They never include your name, email, books or anything you write. You can turn them off any time in Profile, under Usage counts.'],
  ['Improved','Searching for a book now looks in more places, so you find more books, with more covers and page counts filled in. If one source is slow, the others still answer.'],
 ]},
 {id:'2026-12-09',date:'December 9, 2026',title:'Club boards',items:[
  ['New','Every club now has boards, a place to talk about anything, not just the current book. Members start threads and reply. Club owners can add, rename and archive boards.',['help/club-boards','How club boards work']],
  ['New','Archiving a board hides it from members. The owner can restore it for 14 days, then it is deleted for good.',['help/club-boards','Archive or delete a board']],
 ]},
 {id:'2026-12-08',date:'December 8, 2026',title:'Club events',items:[
  ['New','Club owners can now add events: a meetup, a watch party or a read along, with a date, place, description and an optional flyer. Members see them under Upcoming events and can tap I am going or add the event to their calendar. Owners can also tap Share to post an event to Facebook or any other app.',['help/add-a-club-event','How club events work']],
 ]},
 {id:'2026-12-03',date:'December 3, 2026',title:'Delete your account, and snow',items:[
  ['New','You can now edit or delete your own club comments. Edited comments show an "edited" label so the club can tell.',['help/edit-or-delete-a-comment','How to edit or delete a comment']],
  ['New','The club discussion now shows only the book you are reading now, so a new book starts fresh. Read comments from the last three finished books under Read together before.',['help/edit-or-delete-a-comment','Read past discussions']],
  ['New','You can now report a comment or block a reader from any club discussion. Blocked readers are listed in Profile, where you can unblock them.',['help/report-or-block','How reporting and blocking work']],
  ['New','You can now delete your account yourself. Go to Profile, then Delete account. Everything saved to it is removed.',['help/delete-your-account','How to delete your account']],
  ['New','The Christmas theme now has falling snow and a Santa hat on the logo.',['help/change-your-theme','See all the themes']]]},
 {id:'2026-12-01',date:'December 1, 2026',title:'Read inside Readers App (test)',items:[
  ['New','Testing: read an epub right inside Readers App. Your book file stays on your phone, and finishing a chapter updates your shelf and your club.',['help/read-in-readers','Read the tester guide']]]},
 {id:'2026-11-30e',date:'November 30, 2026',title:'Feedback',items:[
  ['Improved','The feedback boxes now say where your message goes. It is sent straight to Joe, who builds Readers App, and no one else can read it.']]},
 {id:'2026-11-30d',date:'November 30, 2026',title:'Themes',items:[
  ['New','Cotton paper, a new theme: a warm cream page with a fine paper grain. Find it in the account menu under Theme.'],
  ['New','Make your own theme. Pick any background and any accent color. Words, buttons and progress bars are checked automatically, and if a pick would be hard to read, Readers App changes the color a little and tells you.'],
  ['New','Your own theme is saved to your account, so it comes back when you sign in somewhere else.']]},
 {id:'2026-11-30c',date:'November 30, 2026',title:'Help Center',items:[
  ['New','A Help Center is now built in. Tap the ? at the top of any page, or open Help Center on your Profile, to find guides on every part of Readers App.'],
  ['New','Search understands the way people actually say things. Searching for add a friend finds the invite guide.'],
  ['New','Every guide has its own link, so you can send a friend straight to the one they need.'],
  ['New','Each guide ends with Did this help. Tell us when one is missing or confusing and we will fix it.']]},
 {id:'2026-11-30b',date:'November 30, 2026',title:'Challenges',items:[
  ['New','Set yourself a target for a week, a month or a year. Finish a number of books, clear books off Want to Read, read across different genres, or count pages so long books get their due.'],
  ['New','Your reading goal is now one of your challenges. Nothing moved and nothing changed on Home, it simply appears in the list alongside anything else you set.'],
  ['New','Change the number or the window on any challenge whenever you like, rename it, or end it. Nothing counts down, nothing turns red, and a window that ends short just tells you what you read.'],
  ['New','Challenges show on Home once you set one, and you can move or hide the block from Customize Home like everything else.'],
  ['Fixed','Books finished in the evening were being dated as the next day, because the date was worked out in UTC rather than your own time zone. On 31 December that pushed a book into the wrong year and out of your reading goal.']]},
 {id:'2026-11-30',date:'November 30, 2026',title:'Clubs between books, and a closer look at any book',items:[
  ['New','Tap any book your club is considering to see what it is about before you commit. Description, rating, page count and places to find it, then put it on the table or start it from the same panel.'],
  ['New','Books your club has already read together open the same way, so you can look one up later.'],
  ['New','Whoever started a club can rename it. Everyone in the club sees the new name.'],
  ['Improved','A club with no book now says so in plain words wherever it appears, instead of showing a blank line under the club name.']]},
 {id:'2026-11-29c',date:'November 29, 2026',title:'Fixed: My Shelf would not open',items:[
  ['Fixed','If one of your clubs had finished its book, opening My Shelf could leave you looking at the Home page instead. Clubs between books were adding an empty, untitled book to your shelf, which stopped the page from building. The empty book is removed automatically next time you open Readers App.'],
  ['Fixed','If a page ever fails to open now, Readers App says so and offers a reload, instead of quietly leaving the previous page on screen.']]},
 {id:'2026-11-29b',date:'November 29, 2026',title:'Clubs keep going after the book',items:[
  ['New','A club no longer ends with its book. When everyone has reached the end, whoever started the club can close the book, and the club moves on to choosing what to read next.'],
  ['New','Put books on the table for your club, tap one from your own Want to Read shelf, or add any book by hand. Everyone in the club sees what has been suggested and who suggested it.'],
  ['New','Each club keeps a Read together before list, so the books you have been through as a group stay with the club.'],
  ['Improved','Starting a new book resets everyone to chapter zero and clears the table. The old discussion stays readable, because that book is finished and there is nothing left to spoil.']]},
 {id:'2026-11-29',date:'November 29, 2026',title:'See how it works',items:[
  ['New','The welcome page has a See how it works button. It opens three short animations you can swipe between, each explaining one thing: how a chapter stays shut until you reach it, tracking by chapter or by page, and seeing where the group is without anyone being ranked. Nothing plays until you ask for it.']]},
 {id:'2026-11-28d',date:'November 28, 2026',title:'Security tightening',items:[
  ['Fixed','Friend search no longer hands out friend codes. Adding someone you found in search now works only while they have chosen to be listed, and turning that off takes the ability away again.'],
  ['Improved','New club invite codes are longer, so a club cannot be stumbled into by guessing.'],
  ['Improved','Limits on names and comment length are now enforced on the server rather than just in the browser.']]},
 {id:'2026-11-28c',date:'November 28, 2026',title:'Ratings, and where to get the book',items:[
  ['New','A book now shows its Open Library rating and how many people want to read it. If a book has only a handful of ratings it says so instead of showing a number, because an average of nine people is not worth much.'],
  ['New','Every book has a Find this book row: your library first, then Bookshop.org, then Amazon. These are plain searches and Readers App earns nothing from them.'],
  ['Fixed','Covers and descriptions now come from Open Library first and only fall back to Google, which has been refusing requests. A failed lookup also no longer gets remembered as "this book has no cover".']]},
 {id:'2026-11-28b',date:'November 28, 2026',title:'Swipe between your clubs',items:[
  ['Improved','The row of club name buttons is gone. Your clubs are now cards you swipe through, one at a time, each showing the book and roughly where the group has got to.'],
  ['New','On a computer there are arrows either side, and the dots underneath jump straight to any club.'],
  ['Improved','The switcher stays the same height whether you are in two clubs or ten, so the club you opened starts higher up the page than it used to.'],
  ['Improved','A club now tells you where the group has got to rather than who is ahead of whom. Nobody gets called out for reading slowly.'],
  ['New','Home now shows which of your books are being read with a club. The current book carries the club name under the title, and your other books are grouped into With a club and On your own. Works in all three card sizes.']]},
 {id:'2026-11-28',date:'November 28, 2026',title:'A smaller Home you arrange yourself',items:[
  ['Improved','Cards on Home are a lot smaller. Your current book now takes about a third of the room it used to, so your goal, your picks and your clubs all fit on one screen.'],
  ['New','Profile has a Customize Home page. Choose Roomy, Compact or Lines for the card size, move each section up or down, and switch off anything you never look at. Your current book stays pinned to the top.'],
  ['New','Other books you are reading, and your clubs, now show as single tappable rows on Home.'],
  ['Improved','Recommendations sit in a swipeable row of covers. Tap one to read what it is about.'],
  ['Fixed','Home could come up blank if the page could not reach its script host, which also meant the app did not open offline. It now loads either way.']]},
 {id:'2026-11-27b',date:'November 27, 2026',title:'Know what a book is about',items:[
  ['New','Tap any cover on Discover to see what the book is about. You get the full cover, the page count, a short description and an Add to picker for any of your shelves. Thanks to the tester who asked for this one.'],
  ['Improved','The Clubs page now explains what a club is before you start one, and shows how chapter threads stay locked until you reach them.']]},
 {id:'2026-11-27',date:'November 27, 2026',title:'A fresh new look',items:[
  ['New','A new welcome page that explains what Readers App is for: tracking your reading and starting book clubs without spoilers.'],
  ['New','You can now delete a custom shelf you no longer need. Your books stay in your library.'],
  ['New','Track progress by chapters or by page. Switch any time in a book\'s details. Both keep your percentage up to date, and page numbers are the most exact.'],
  ['New','On computers, navigation is now a clean sidebar that matches the phone tab bar. The bookshelf is retired.'],
  ['New','Share a club invite straight to your friends. Pick everyone or just the ones you choose, and they can join from Home or Clubs in one tap.'],
  ['New','A notification bell shows friend requests, club invites, book recommendations and club activity in one place. Choose what you want to see in Profile, under Notifications.'],
  ['Improved','Book search results show the full title and author, and tapping a result opens a preview with a bigger cover and a description so you can be sure it is the right book.'],
  ['New','Shelves on My Shelf can be collapsed and expanded, and Readers App remembers how you left them, even on your other devices. Use Collapse all to keep just the shelf you care about open. Tap Reorder to move shelves up or down, or drag them on a computer, and Readers App remembers your order.'],
  ['New','Search for any book from any page, not just My Shelf. Results show up right where you are, and you can add a book without leaving the page.'],
  ['Improved','Softer cards, clearer buttons and easier to read text throughout.'],
  ['Improved','Home puts your current book first, with your checklist and friend activity beside it.']]},
 {id:'2026-11-26b',date:'November 26, 2026',title:'Easier friends and everyday polish',items:[
  ['New','A Friends page, found in your profile menu. Search by name or @username, add people from your book clubs, see friend requests, and share a QR code or link. Name search is off until you turn it on.'],
  ['New','Tap a friend to see their taste match, the books they loved that you have not read, and what they finished. You can send them a book with a note too.'],
  ['New','Friend activity on Home shows what your friends finished lately. Books sent to you appear at the top of Discover.'],
  ['New','Forgot password. Tap it on the sign in screen and we will email you a reset link.'],
  ['New','Install Readers App on your phone from the profile menu so it opens like an app from your home screen.'],
  ['New','A Getting started checklist on Home for new accounts, and club check ins that tell you when friends are ahead of you.'],
  ['Improved','Undo. Removed a book, a note, or a pick by mistake? Tap Undo in the message that appears.']]},
 {id:'2026-11-26',date:'November 26, 2026',title:'Friends, themes and smarter picks',items:[
  ['New','Friends. Open your profile menu or the Friends card on Profile to share your friend code or link. When a friend accepts, the books they loved can show up in your Discover tab.'],
  ['New','Discover now has lanes: Because you loved, Stretch picks, Something different, and Friends loved these. Stretch picks take you to a new genre with a feel you already enjoy, and each pick explains why it is there.'],
  ['New','Not for me and Want to Read now teach Readers App your taste. Skip a genre twice and it stops showing up in your stretch lanes.'],
  ['New','Three more themes in your profile menu: Night reader (warm and dim, easy on tired eyes), Sepia paper, and Christmas.'],
  ['New','Club invite links. Tap Share invite on a club and your friend can join automatically after they sign up.'],
  ['Improved','The profile menu now holds your account, themes and sign out in one place. Signed out visitors can sign in from the same spot.'],
  ['Improved','Discover shows a locked card with a progress bar until you have finished 10 books, so you know what is coming.'],
  ['Improved','The built in book list grew from 30 to 69 books across more genres.'],
  ['Fixed','The recommendations button was hidden behind the bottom tab bar on phones.']]},
 {id:'2026-11-25',date:'November 25, 2026',title:'Accounts, real book clubs and mobile',items:[
  ['New','Create an account and your shelves, ratings and notes are saved online. Every new account starts fresh and empty.'],
  ['New','Real book clubs. Start a club, share the invite code, and friends join with it. Discussion is chapter by chapter, and chapters you have not reached stay locked so nobody gets spoilers.'],
  ['New','A phone friendly layout with a bottom tab bar. Your reading stats are under Profile on phones.'],
  ['Improved','Signed out visitors see a short welcome screen instead of anyone else\'s books.']]},
 {id:'2026-11-24',date:'Earlier',title:'Ratings and notes',items:[
  ['New','Romance books are rated with chili peppers. Every other genre uses stars.'],
  ['New','Choose how you rank a book: overall, or by plot, characters, world building or ending. Sort your shelf by any of them and see a Top ranked row.'],
  ['New','Hover over any cover to see when you started and finished the book. On phones the dates show under the cover.'],
  ['New','Add as many notes to a book as you like. They stay in the order you wrote them, and you can remove any note.']]}];
const seenRel=()=>store.get('readers.seen','');
const hasNew=()=>seenRel()!==RELEASES[0].id;
function relWeeks(){const out=[],M=['January','February','March','April','May','June','July','August','September','October','November','December'];
 RELEASES.forEach(r=>{const m=/^(\d{4})-(\d\d)-(\d\d)/.exec(r.id);let key=r.id,label=r.date;
  if(m){const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3]));d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));key=d.toISOString().slice(0,10);label=M[d.getUTCMonth()]+' '+d.getUTCDate()+', '+d.getUTCFullYear()}
  let g=out.find(x=>x.key===key);if(!g)out.push(g={key,label,rels:[]});g.rels.push(r)});return out}
function vNotes(){store.set('readers.seen',RELEASES[0].id);document.body.dataset.new='';
 const TAG={New:'tg-new',Improved:'tg-imp',Fixed:'tg-fix'};
 return `<div class="inner" style="max-width:760px"><div class="pagehead"><div><h2>Release notes</h2><p>What is new in Readers App. Read at your own pace, newest first.</p></div></div>
 ${relWeeks().map((g,i)=>`<details class="rel"${i<2?' open':''}><summary><span class="rd">Week of ${esc(g.label)}</span><span class="rt">App improvements</span><span class="rcount">${g.rels.length} update${g.rels.length===1?'':'s'}</span>${i===0?'<span class="rnew">Latest</span>':''}</summary>${g.rels.map(r=>`<div class="relsub"><h4><span class="rd">${esc(r.date)}</span> ${esc(r.title)}</h4><ul>${r.items.map(([t,x,l])=>`<li><span class="tag ${TAG[t]||''}">${esc(t)}</span><span>${esc(x)}${l?` <a class="rlink" href="#${esc(l[0])}">${esc(l[1])}</a>`:''}</span></li>`).join('')}</ul></div>`).join('')}</details>`).join('')}
 <p class="hint" style="margin-top:18px">Something confusing or missing? Tell us in the feedback box on your <button class="lnk" data-go="profile">profile page</button>.</p></div>`}

/* ---------- invites, auto join and the account button ---------- */
const inviteURL=c=>WEBURL+'?join='+encodeURIComponent(c);

function inviteDialog(d){const fr=accepted();if(!fr.length)return shareInvite(d);
 const inClub=new Set(((cloud.clubs.find(c=>c.code===d.code)||{}).members||[]).map(m=>m.uid));
 const list=fr.filter(f=>!inClub.has(f.other));
 openForm('Share club invite',`<p class="hint" style="margin:0 0 10px">Invite friends to <b>${esc(d.name)}</b>. They will see it on their Home and Clubs pages.</p>`+(list.length?`<label class="chip chk" style="margin-bottom:8px"><input type="checkbox" onchange="this.form.querySelectorAll('[name=f]').forEach(c=>c.checked=this.checked)"> Select all friends</label><div class="fld">${list.map(f=>`<label class="pick"><input type="checkbox" name="f" value="${esc(f.id)}"><span>${esc(f.name)}</span></label>`).join('')}</div>`:'<p class="hint">All your friends are already in this club.</p>')+`<p style="margin:12px 0 0"><button type="button" class="lnk" data-act="shareinv-other" data-code="${esc(d.code)}" data-name="${esc(d.name)}" data-book="${esc(d.book)}">Share a link another way</button></p>`,
  fd=>{const ids=fd.getAll('f'),pick=list.filter(f=>ids.includes(f.id));if(!pick.length){toast('Pick at least one friend');return}
   db.sendInvites(pick.map(f=>({from_user:cloud.user.id,to_user:f.other,from_name:S.profile.name||'A friend',club_name:d.name,book_title:d.book||'',code:d.code}))).then(()=>toast(pick.length===1?'Invite sent to '+pick[0].name:'Invite sent to '+pick.length+' friends')).catch(fail)},'Send invite')}
async function joinInvite(id,code){try{const r=await db.join(code,S.profile.name);await db.dropInvite(id).catch(()=>{});cloud.invs=cloud.invs.filter(i=>i.id!==id);await loadClubs();cid=r.id;cch=null;page='clubs';$$('.book').forEach(x=>x.classList.toggle('active',x.dataset.p==='clubs'));render();toast('You joined '+r.name)}catch(e){fail(e)}}
async function dropInv(id){try{await db.dropInvite(id);cloud.invs=cloud.invs.filter(i=>i.id!==id);render()}catch(e){fail(e)}}
function clubsEmpty(){
 const books=S.books.filter(b=>b.shelf==='reading'||b.shelf==='want').length;
 const friends=cloud.user?(cloud.friends||[]).filter(f=>f.status==='accepted').length:0;
 const demo=['Chapter 1','Chapter 2','Chapter 3','Chapter 4','Chapter 5','Chapter 6','Chapter 7','Chapter 8'];
 const strip=`<div class="ticks ex" aria-hidden="true">${demo.map((_,i)=>`<span class="${i<3?'done':i===3?'cur':''}"></span>`).join('')}</div>`;
 const lock=`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>`;
 return `<section class="card empt">
 <h3 class="ct">Read a book with someone</h3>
 <p class="lead">A club is one book and a few people. Each chapter gets its own thread, and a thread stays shut until you have read that far. Nobody can spoil anything, and nobody has to keep pace.</p>
 <div class="demo">
  <div class="dl">What it looks like</div>
  ${strip}
  <div class="drow"><b>Chapter 4</b><span>open to you</span></div>
  <div class="drow mut">${lock}<b>Chapter 5</b><span>opens when you get there</span></div>
 </div>
 ${books?`<div class="btnrow"><button class="btn pri" data-act="newclub">Start a club</button>${cloud.user?'<button class="btn" data-act="joinclub">Join with a code</button>':''}</div>`
  :`<p class="hint" style="margin:0 0 12px">You need a book on your shelf first. Pick one you want to read.</p><div class="btnrow"><button class="btn pri" data-go="shelf">Open My Shelf</button>${cloud.user?'<button class="btn" data-act="joinclub">Join with a code</button>':''}</div>`}
 ${!cloud.user?'<p class="hint" style="margin:12px 0 0">Sign in to read with other people. On your own, a club still tracks your chapters.</p>'
  :friends?`<p class="hint" style="margin:12px 0 0">You can share the invite straight to your ${friends===1?'friend':friends+' friends'} once it exists.</p>`
  :'<p class="hint" style="margin:12px 0 0">Starting one gives you a code to send to anybody. They do not need an account to be asked.</p>'}
 </section>`}
function invitesCard(){if(!cloud.user||!S.notif.invites)return '';const mine=new Set(cloud.clubs.map(c=>c.code)),list=(cloud.invs||[]).filter(i=>!mine.has(i.code));if(!list.length)return '';
 return `<section class="card sec"><h3 class="ct">Club invites</h3>${list.map(i=>`<div class="frow"><span class="fn"><span><b>${esc(i.from_name)}</b> invited you to <b>${esc(i.club_name)}</b>${i.book_title?` to read <i>${esc(i.book_title)}</i>`:''}</span></span><span class="fbt"><button class="btn pri" data-act="joininv" data-id="${esc(i.id)}" data-code="${esc(i.code)}">Join</button><button class="btn" data-act="dropinv" data-id="${esc(i.id)}">Dismiss</button></span></div>`).join('')}</section>`}
async function shareInvite(d){const url=inviteURL(d.code),text='Join my book club "'+d.name+'" for '+d.book+' on Readers App. Tap the link to join (code '+d.code+'):';
 try{if(navigator.share){await navigator.share({title:'Join my book club on Readers App',text,url});return}}catch(x){if(x&&x.name==='AbortError')return}
 try{await navigator.clipboard.writeText(text+' '+url);toast('Invite message copied. Paste it into a text or email.')}catch(x){toast('Invite link: '+url)}}
(function(){try{const u=new URL(location.href),c=u.searchParams.get('join');if(c){store.set('readers.join',c.toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,12));u.searchParams.delete('join');history.replaceState(null,'',u.pathname+u.search+u.hash)}}catch(e){}})();
async function runPendingJoin(){const code=store.get('readers.join','');if(!code||!cloud.user||!cloud.synced)return;
 try{localStorage.removeItem('readers.join')}catch(e){}
 try{const r=await db.join(code,S.profile.name);await loadClubs();cid=r.id;cch=null;page='clubs';$$('.book').forEach(x=>x.classList.toggle('active',x.dataset.p==='clubs'));render();toast('You joined '+r.name)}catch(e){fail(e)}}
let themeOpen=false;
function closeMenu(){themeOpen=false;const m=$('#acctmenu');if(m)m.remove()}
const THEMES=[
 {k:'light',n:'Light',d:'Warm paper and green',t:'light',s:'',sw:['#F4EEDD','#0F6E56']},
 {k:'dark',n:'Dark',d:'Deep green, high contrast',t:'dark',s:'',sw:['#10201B','#A6E3CF']},
 {k:'night',n:'Night reader',d:'Warm and dim, easy on tired eyes',t:'dark',s:'night',sw:['#1B1612','#E0B070']},
 {k:'sepia',n:'Sepia paper',d:'Soft tan, like an old paperback',t:'light',s:'sepia',sw:['#EBDCBC','#5E6B3C']},
 {k:'cotton',n:'Cotton paper',d:'Cream stock with a fine grain',t:'light',s:'cotton',sw:['#F5EFE1','#2F5D46']},
 {k:'nook',n:'Book nook',d:'Window light, plants and a cozy chair',t:'dark',s:'nook',sw:['#2B1B12','#FFB454']},
 {k:'christmas',n:'Christmas',d:'Evergreen, red and gold',t:'dark',s:'christmas',sw:['#0F2A1F','#B3262E']}];
const curTheme=()=>document.body.dataset.tk||'light';
function menuHTML(){const cur=curTheme(),u=cloud.user;
 const top=u?`<div class="am-who"><b>${esc(S.profile.name||'Reader')}</b><small>${esc(u.email||'')}</small></div><button class="am-i" role="menuitem" data-act="gopro">Profile and settings</button><button class="am-i am-r" role="menuitem" data-act="gofriends">Friends${friendBadge()?'<span class="rnew">'+friendBadge()+'</span>':''}</button>`
  :cloud.on?`<button class="am-i am-b" role="menuitem" data-act="signin">Sign in</button><button class="am-i" role="menuitem" data-act="signup">Create account</button>`:'';
 const cu0=S.themeCustom,ct=cur==='custom'&&cu0?{n:'Your theme',sw:[cu0.bg,cu0.acc]}:(THEMES.find(x=>x.k===cur)||THEMES[0]),CHV=`<svg class="chv" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>`;
 const th=`<button class="am-i am-t am-th" role="menuitem" aria-expanded="${themeOpen}" data-act="themeopen"><span class="sw" style="background:linear-gradient(135deg,${ct.sw[0]} 50%,${ct.sw[1]} 50%)"></span><span class="tn"><b>Theme</b><small>${ct.n}</small></span>${CHV}</button>`+(!themeOpen?'':THEMES.map(x=>`<button class="am-i am-t" role="menuitemradio" aria-checked="${x.k===cur}" data-act="theme" data-k="${x.k}"><span class="sw" style="background:linear-gradient(135deg,${x.sw[0]} 50%,${x.sw[1]} 50%)"></span><span class="tn"><b>${x.n}</b><small>${x.d}</small></span>${x.k===cur?'<svg class="ck" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>':''}</button>`).join('')+customRow(cur));
 const hlp='<button class="am-i" role="menuitem" data-act="gohelp">Help Center</button>';
 const rel=`<button class="am-i am-r" role="menuitem" data-act="gonotes">Release notes${hasNew()?'<span class="rnew">New</span>':''}</button>`;
 const inst=standalone()?'':'<button class="am-i" role="menuitem" data-act="installapp">Install app</button>';
 const sk=`<button class="am-i am-t" role="menuitem" data-act="stkmenu"><span class="tn"><b>Reading streak</b><small>${(()=>{const c=stkCalc().cur;return c?c+(c===1?' day':' days'):'Start your streak'})()}</small></span></button>`;
 const nv=`<button class="am-i am-t" role="menuitem" data-act="navstyle"><span class="tn"><b>Bottom bar</b><small>${S.nav==='classic'?'Classic':'Floating'} · tap to switch</small></span></button>`;
 return top+hlp+rel+inst+'<div class="am-sep"></div>'+th+sk+nv+(u?'<div class="am-sep"></div><button class="am-i" role="menuitem" data-act="signout">Sign out</button>':'')}
function acctMenu(){if($('#acctmenu'))return closeMenu();
 const m=document.createElement('div');m.id='acctmenu';m.setAttribute('role','menu');m.innerHTML=menuHTML();$('header').appendChild(m)}
function refreshMenu(){const m=$('#acctmenu');if(m)m.innerHTML=menuHTML()}
document.addEventListener('click',e=>{document.querySelectorAll('.bdmenu.show').forEach(m=>{if(!e.target.closest('.bdmore')||m.parentNode!==e.target.closest('.bdrow'))m.classList.remove('show')});if(e.target.closest('.pk-menu [data-act]')||!e.target.closest('.pk-more,.pk-menu'))document.querySelectorAll('.pk-menu.show').forEach(m=>{m.classList.remove('show');const b=m.previousElementSibling&&m.previousElementSibling.querySelector('.pk-more');if(b)b.setAttribute('aria-expanded','false')});const ids=e.composedPath().map(n=>n.id);if(!ids.includes('acctmenu')&&!ids.includes('acct'))closeMenu();if(!ids.includes('notifmenu')&&!ids.includes('bell'))closeNotif()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
document.addEventListener('change',e=>{const t=e.target;if(t&&t.matches&&t.matches('select[data-act=stkgoalsel]')){S.streak.goal=+t.value;save();stkChip();stkFill()}});
function renderAcct(){let tools=$('#tools');
 if(!tools){tools=document.createElement('div');tools.id='tools';tg.parentNode.insertBefore(tools,tg);tg.remove()}
 let b=$('#acct');if(!b){b=document.createElement('button');b.id='acct';b.dataset.act='acct';tools.appendChild(b)}
 let hb=$('#helpb');if(!hb){hb=document.createElement('button');hb.id='helpb';hb.dataset.act='gohelp';hb.type='button';hb.setAttribute('aria-label','Help Center');hb.textContent='?';tools.insertBefore(hb,b)}
 let sk=$('#stkb');if(!sk){sk=document.createElement('button');sk.id='stkb';sk.type='button';sk.dataset.act='stkopen';tools.insertBefore(sk,hb)}stkChip();
 let bl=$('#bell');if(!bl){bl=document.createElement('button');bl.id='bell';bl.dataset.act='bell';bl.setAttribute('aria-label','Notifications');bl.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 17h12l-1.5-2V10a4.5 4.5 0 0 0-9 0v5z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg><i class="bn"></i>';tools.insertBefore(bl,b)}
 bl.hidden=!(cloud.user&&cloud.ready);{const n=notifCount();const bi=bl.querySelector('.bn');bi.textContent=n>9?'9+':n;bi.hidden=!n}
 if(cloud.on&&!cloud.ready){b.hidden=true;return}b.hidden=false;
 const CH='<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
 if(cloud.user){b.className='acct in';b.innerHTML='<span>'+esc(initials(S.profile.name||cloud.user.email||'R'))+'</span>';b.setAttribute('aria-label','Account and theme menu')}
 else if(cloud.on){b.className='acct out';b.innerHTML='Sign in '+CH;b.setAttribute('aria-label','Sign in and theme menu')}
 else{b.className='acct in anon';b.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/></svg>';b.setAttribute('aria-label','Theme menu')}}


/* ---------- help center ---------- */
let helpD=store.get('readers.help',null),helpErr='',helpQ='',helpLoading=false,helpAt=0;
const helpArt=sl=>helpD&&helpD.articles.find(a=>a.slug===sl);
const helpIn=t=>helpD.articles.filter(a=>a.topic===t).sort((a,b)=>a.order-b.order||String(a.title).localeCompare(String(b.title)));
const helpFirst=()=>{if(!helpD)return null;return helpIn('getting-started')[0]||helpD.articles[0]||null};
function helpRoute(){let h=[];try{h=decodeURIComponent((location.hash||'').replace(/^#help\/?/,'')).split('/').filter(Boolean)}catch(e){}
 if(h[0]==='topic'&&h[1])return{t:'topic',id:h[1]};if(h[0])return{t:'art',slug:h[0]};return{t:'home'}}
function helpTo(h){if(location.hash==='#'+h)go('help');else location.hash=h}
addEventListener('hashchange',()=>{if(/^#help/.test(location.hash)){if(page!=='help')go('help');else{render();if(document.scrollingElement)document.scrollingElement.scrollTop=0}}else if(page==='help')go(helpFrom&&helpFrom!=='help'?helpFrom:'home')});
function loadHelp(){if(helpLoading||typeof fetch!=='function'){helpAt=helpAt||Date.now();return}helpLoading=true;
 fetch('help/index.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(j=>{if(!j||!Array.isArray(j.articles)||!Array.isArray(j.topics))throw new Error('bad index');helpD=j;helpErr='';store.set('readers.help',j)}).catch(()=>{if(!helpD)helpErr='Help could not load'}).finally(()=>{helpLoading=false;helpAt=Date.now();if(page==='help')render()})}
/* tiny markdown: headings, lists, bold, italic, code, links, images, callouts, video */
const helpImg=(a,u)=>{let src;if(/^https?:\/\//i.test(u))src=u;else if(/^[\w\-./]+$/.test(u)&&!u.includes('..'))src='help/'+u;else return '';return '<img class="hlpimg" loading="lazy" src="'+src+'" alt="'+a+'">'};
const helpLink=(a,u)=>{let h=u;if(/^help:/i.test(h))h='#help/'+h.slice(5);
 if(/^#help/.test(h))return '<a href="'+h+'">'+a+'</a>';
 if(/^(https?:\/\/|mailto:)/i.test(h))return '<a href="'+h+'" target="_blank" rel="noopener noreferrer">'+a+'</a>';
 return a};
function helpInline(t){let x=esc(t);
 x=x.replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g,'$1<i>$2</i>');
 x=x.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g,(m,a,u)=>helpImg(a,u)).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,(m,a,u)=>helpLink(a,u));return x}
function helpVideo(u){let m;const fr=src=>'<div class="hvid"><iframe src="'+src+'" title="Video" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer;encrypted-media;picture-in-picture" allowfullscreen></iframe></div>';
 if(m=u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{6,})/))return fr('https://www.youtube-nocookie.com/embed/'+m[1]);
 if(m=u.match(/vimeo\.com\/(\d+)/))return fr('https://player.vimeo.com/video/'+m[1]);
 if(/\.(mp4|webm)(\?.*)?$/i.test(u)&&(/^https?:\/\//i.test(u)||(/^[\w\-./]+$/.test(u)&&!u.includes('..'))))return '<div class="hvid"><video controls preload="metadata" src="'+esc(/^https?:/i.test(u)?u:'help/'+u)+'"></video></div>';
 return ''}
function helpMd(src){const L=String(src||'').replace(/\r/g,'').split('\n'),out=[];let i=0;
 const blk=l=>/^(#{1,3})\s|^\s*[-*]\s+|^\s*\d+[.)]\s+|^>|^video:\s|^!\[[^\]]*\]\([^)]+\)\s*$|^---+\s*$/.test(l);
 while(i<L.length){const ln=L[i];let m;
  if(!ln.trim()){i++;continue}
  if(m=ln.match(/^(#{1,3})\s+(.*)$/)){const lv=m[1].length>=3?4:3;out.push('<h'+lv+'>'+helpInline(m[2])+'</h'+lv+'>');i++;continue}
  if(m=ln.match(/^video:\s*(\S+)/i)){out.push(helpVideo(m[1]));i++;continue}
  if(/^!\[[^\]]*\]\([^)]+\)\s*$/.test(ln)){out.push('<figure style="margin:0">'+helpInline(ln.trim())+'</figure>');i++;continue}
  if(/^---+\s*$/.test(ln)){out.push('<hr>');i++;continue}
  if(/^>/.test(ln)){const q=[];while(i<L.length&&/^>/.test(L[i])){q.push(L[i].replace(/^>\s?/,''));i++}
   let t=q.join(' ').trim(),k='',mm=t.match(/^(Tip|Note|Warning):\s*/i);if(mm){k=mm[1].toLowerCase();t=t.slice(mm[0].length)}
   out.push('<div class="hcall '+(k==='warning'?'warn':k||'')+'">'+(k?'<b>'+k[0].toUpperCase()+k.slice(1)+':</b> ':'')+helpInline(t)+'</div>');continue}
  if(/^\s*[-*]\s+/.test(ln)||/^\s*\d+[.)]\s+/.test(ln)){const ol=/^\s*\d/.test(ln),it=[];
   while(i<L.length&&L[i].trim()&&(ol?/^\s*\d+[.)]\s+/.test(L[i]):/^\s*[-*]\s+/.test(L[i]))){it.push(L[i].replace(/^\s*(?:[-*]|\d+[.)])\s+/,''));i++;
    while(i<L.length&&/^\s{2,}\S/.test(L[i])&&!blk(L[i].trim())){it[it.length-1]+=' '+L[i].trim();i++}}
   out.push((ol?'<ol>':'<ul>')+it.map(x=>'<li>'+helpInline(x)+'</li>').join('')+(ol?'</ol>':'</ul>'));continue}
  const p=[];while(i<L.length&&L[i].trim()&&!blk(L[i])){p.push(L[i].trim());i++}
  if(!p.length){p.push(ln.trim());i++}
  out.push('<p>'+helpInline(p.join(' '))+'</p>')}
 return out.join('')}
/* search: forgiving about plurals, word endings, small typos and the other ways people say a thing */
const HSTOP=new Set('a an the how do does did i my me to can could of in on for is it its and or with what why when where which would should am are be this that there we you your our'.split(' '));
const hst=w=>{const r=w.replace(/(ing|ed|es|s|e)$/,'');return r.length>=3?r:w};
const htok=s=>String(s||'').toLowerCase().replace(/[^a-z0-9\s]/g,' ').split(/\s+/).filter(w=>w&&!HSTOP.has(w)).map(hst);
const hnear=(a,b)=>{if(a===b)return true;if(a.length<5||b.length<5||Math.abs(a.length-b.length)>1)return false;let i=0,j=0,d=0;
 while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++d>1)return false;if(a.length>b.length)i++;else if(a.length<b.length)j++;else{i++;j++}}
 return d+(a.length-i)+(b.length-j)<=1};
const hidx=new WeakMap();
function helpIdx(a){let x=hidx.get(a);if(!x){x={t:htok(a.title),k:htok(a.keywords),s:htok(a.summary),b:new Set(htok(a.body)),kp:String(a.keywords||'').toLowerCase(),tp:String(a.title||'').toLowerCase()};hidx.set(a,x)}return x}
function helpFind(q){const qt=htok(q);if(!qt.length||!helpD)return[];const ph=String(q).toLowerCase().replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim(),res=[];
 helpD.articles.forEach(a=>{const x=helpIdx(a);let sc=0,hit=0;
  qt.forEach(t=>{let b=0;if(x.t.includes(t))b=10;else if(x.k.includes(t))b=8;else if(x.t.some(w=>hnear(w,t)))b=6;else if(x.k.some(w=>hnear(w,t)))b=5;else if(x.s.includes(t))b=4;else if(x.b.has(t))b=1;if(b){hit++;sc+=b}});
  if(!hit)return;if(ph.length>3&&(x.kp.includes(ph)||x.tp.includes(ph)))sc+=12;sc+=hit/qt.length*5;res.push([sc,a])});
 res.sort((p,q)=>q[0]-p[0]||p[1].order-q[1].order);const top=res.length?res[0][0]:0;
 return res.filter(r=>top<3||r[0]>=Math.max(3,top*.35)).slice(0,8).map(r=>r[1])}
/* screens */
const helpMins=a=>Math.max(1,Math.round(String(a.body||'').split(/\s+/).length/200));
const helpBack=l=>'<button type="button" class="lnk hback" data-act="helpback">‹ '+esc(l)+'</button>';
const helpItem=a=>'<a class="hitem" href="#help/'+encodeURIComponent(a.slug)+'"><span><b>'+esc(a.title)+'</b>'+(a.summary?'<small>'+esc(a.summary)+'</small>':'')+'</span><span class="hch" aria-hidden="true">›</span></a>';
function helpFbForm(ctx,ph,pre){return '<div class="fld"><textarea id="helptxt" rows="3" maxlength="1000" placeholder="'+esc(ph)+'" aria-label="'+esc(ph)+'" style="width:100%;box-sizing:border-box">'+esc(pre||'')+'</textarea></div><p class="hint" style="margin:0 0 8px">This goes straight to Joe, who builds Readers App. Only Joe can read it.</p><button class="btn pri" data-act="helpsend" data-ctx="'+esc(ctx)+'">Send</button>'}
function helpSend(ctx,t,ta){if(!cloud.user)return toast('Sign in to send feedback');
 const tag=ctx==='ask'?'[help ask] ':'[help no] '+ctx+': ';
 db.feedback(tag+t).then(()=>{toast('Thanks. Joe will see this.');const w=$('#helpvote')||$('#helpask');if(w)w.innerHTML='<span class="hint">Thanks, that was sent.</span>'}).catch(fail)}
function helpVote(sl,y){if(cloud.user&&cloud.sb)db.feedback('[help yes] '+sl).catch(()=>{})}
function helpHomeBody(){const q=helpQ.trim();
 if(q){const r=helpFind(q);
  if(r.length)return '<div class="hlbl">'+r.length+' RESULT'+(r.length===1?'':'S')+'</div><div class="hlist">'+r.map(helpItem).join('')+'</div>';
  return '<div class="card" style="margin-top:14px"><b>We could not find “'+esc(q)+'”.</b><p class="hint" style="margin:6px 0 10px">Try different words, or tell Joe what you were looking for so a guide can be written.</p><div id="helpask"><button class="btn pri" data-act="helpask" data-pre="'+esc('I searched Help for “'+q+'” and could not find it.')+'">Tell Joe</button></div></div>'}
 const pop=helpD.articles.filter(a=>a.popular).sort((a,b)=>a.order-b.order).slice(0,4),tp=helpD.topics.filter(t=>helpD.articles.some(a=>a.topic===t.id));
 return (pop.length?'<div class="hlbl">POPULAR</div><div class="hlist">'+pop.map(helpItem).join('')+'</div>':'')+(tp.length?'<div class="hlbl">BROWSE BY TOPIC</div><div class="htopics">'+tp.map(t=>{const n=helpD.articles.filter(a=>a.topic===t.id).length;return '<a class="htopic" href="#help/topic/'+encodeURIComponent(t.id)+'"><b>'+esc(t.title)+'</b><small>'+n+' article'+(n===1?'':'s')+'</small></a>'}).join('')+'</div>':'')}
function vHelp(){if(!helpAt||Date.now()-helpAt>300000)loadHelp();
 const sh=x=>'<div class="inner help">'+x+'</div>';
 if(!helpD)return sh(helpBack('Back')+'<h2>Help Center</h2>'+(helpErr?'<div class="card"><b>'+esc(helpErr)+'.</b><p class="hint" style="margin:6px 0 10px">Check your connection and try again.</p><button class="btn pri" data-act="helpretry">Try again</button></div>':'<p class="hint">Loading help…</p>'));
 const r=helpRoute();let note='';
 if(r.t==='art'){const a=helpArt(r.slug);
  if(a){const tp=helpD.topics.find(t=>t.id===a.topic),rel=helpIn(a.topic).filter(x=>x.slug!==a.slug).slice(0,3);
   return sh(helpBack(tp?tp.title:'Help Center')+'<h2>'+esc(a.title)+'</h2><div class="hint" style="margin:-6px 0 14px">'+(tp?esc(tp.title)+' · ':'')+helpMins(a)+' min read</div><div class="hbody">'+helpMd(a.body)+'</div>'
    +'<div class="hvote" id="helpvote"><b>Did this help?</b><button class="btn" data-act="helpyes" data-slug="'+esc(a.slug)+'">Yes</button><button class="btn" data-act="helpnot" data-slug="'+esc(a.slug)+'">Not really</button></div>'
    +(rel.length?'<div class="hlbl">MORE IN '+esc((tp?tp.title:'THIS TOPIC').toUpperCase())+'</div><div class="hlist">'+rel.map(helpItem).join('')+'</div>':''))}
  note='<div class="card" style="margin-bottom:12px"><b>We could not find that guide.</b><p class="hint" style="margin:4px 0 0">It may have been renamed. Try searching.</p></div>'}
 if(r.t==='topic'){const t=helpD.topics.find(x=>x.id===r.id),l=t?helpIn(t.id):[];
  if(t)return sh(helpBack('Help Center')+'<h2>'+esc(t.title)+'</h2>'+(t.blurb?'<p class="hint" style="margin:-4px 0 14px">'+esc(t.blurb)+'</p>':'')+(l.length?'<div class="hlist">'+l.map(helpItem).join('')+'</div>':'<p class="hint">No guides here yet.</p>')+'<div id="helpask" class="hint" style="margin-top:18px">Cannot find it? <button type="button" class="lnk" data-act="helpask" data-pre="">Tell Joe</button></div>');
  note='<div class="card" style="margin-bottom:12px"><b>We could not find that topic.</b></div>'}
 return sh(helpBack('Back')+'<h2>How can we help?</h2>'+note+'<input id="hq" class="hsearch" type="search" placeholder="Search help, like “add a friend”" value="'+esc(helpQ)+'" autocomplete="off" aria-label="Search help"><div id="hbody">'+helpHomeBody()+'</div>')}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='hq'){helpQ=e.target.value;const b=$('#hbody');if(b)b.innerHTML=helpHomeBody()}});
function helpCard(){if(S.helpHide)return '';if(!helpD&&!helpAt)loadHelp();return '<section class="helpcard helpbar"><span class="hbt"><b>New here?</b> Take the quick tour</span><button type="button" class="hbo" data-act="helpstart">Open</button><button type="button" class="hbx" data-act="helpno" aria-label="Dismiss the tour">\u00d7</button></section>'}
const helpRow=()=>'<section class="card sec"><h3 class="ct">Help Center</h3><p class="hint" style="margin:0 0 10px">Guides for every part of Readers App.</p><button class="btn pri" data-act="gohelp">Open Help Center</button></section>';

/* ---------- feedback inbox (admin only, enforced by the database) ---------- */
let inboxAll=false,inboxBusy=false;
async function loadInbox(quiet){if(!cloud.user||!cloud.admin)return;inboxBusy=true;if(!quiet&&page==='inbox')render();
 try{cloud.inbox=await db.inbox()}catch(e){if(!quiet)fail(e)}inboxBusy=false;if(page==='inbox'||page==='profile')render()}
async function inboxDone(id,v){const it=(cloud.inbox||[]).find(x=>x.id===id);if(it)it.done=v;render();
 try{await db.inboxDone(id,v)}catch(e){if(it)it.done=!v;render();fail(e)}}
const inboxCard=()=>{if(!cloud.admin)return '';const n=(cloud.inbox||[]).filter(x=>!x.done).length;
 return '<section class="card sec"><h3 class="ct">Feedback inbox</h3><p class="hint" style="margin:0 0 10px">'+(n?n+' open message'+(n===1?'':'s')+' from testers. Only you can see this.':'No open messages. Only you can see this.')+'</p><button class="btn pri" data-act="goinbox">Open inbox</button></section>'};
function inboxTag(t){if(/^\[report\]\s*/.test(t))return{lab:'Report',txt:t.replace(/^\[report\]\s*/,'')};const m=/^\[help (ask|no|yes)\]\s*/.exec(t);if(!m)return{lab:'Feedback box',txt:t};
 const lab=m[1]==='ask'?'Help Center question':m[1]==='no'?'Guide did not help':'Guide helped';return{lab,txt:t.slice(m[0].length)}}
/* ---------- usage dashboard (admin only) ---------- */
async function loadUsage(){if(!cloud.user||!cloud.admin)return;
 try{const[r,t]=await Promise.all([cloud.sb.rpc('admin_usage',{p_days:14}),cloud.sb.rpc('admin_totals')]);cloud.usage={rows:r.data||[],tot:t.data||null}}catch(e){}
 if(page==='inbox')render()}
function usageCard(){if(!cloud.admin)return '';const U=cloud.usage;
 if(!U)return '<section class="card" style="margin-top:16px"><h3 class="ct">Usage</h3><p class="hint" style="margin:0">Loading...</p></section>';
 const dstr=n=>new Date(Date.now()-n*864e5).toISOString().slice(0,10),a0=dstr(6),b0=dstr(13);
 const sum=(f,lo,hi)=>U.rows.filter(r=>f(r)&&r.day>=lo&&(!hi||r.day<hi)).reduce((t,r)=>t+Number(r.n),0);
 const pair=f=>[sum(f,a0),sum(f,b0,a0)];
 const L=[['signup','New accounts'],['club_created','Clubs created'],['club_joined','Clubs joined'],['book_added','Books added from search'],['chapter_finished','Chapters finished'],['book_finished','Books finished'],['comment_posted','Comments and replies'],['thread_posted','Board threads'],['event_created','Events created'],['event_shared','Events shared'],['book_search','Book searches'],['app_installed','App installs']];
 const row=(l,p)=>`<tr><td>${esc(l)}</td><td>${p[0]}</td><td>${p[1]}</td></tr>`;
 const hcOk=pair(r=>r.name==='book_search'&&r.detail==='hc_ok'),hcMs=pair(r=>r.name==='book_search'&&r.detail==='hc_miss');
 const pct=hcOk[0]+hcMs[0]?Math.round(hcOk[0]/(hcOk[0]+hcMs[0])*100)+'%':'none yet';
 const prob=[['search_error','Search source errors'],['signin_failed','Sign in failed'],['save_failed','Something went wrong messages']];
 const days=[];for(let i=13;i>=0;i--)days.push(dstr(i));
 const per=days.map(d=>U.rows.filter(r=>r.day===d).reduce((t,r)=>t+Number(r.n),0)),mx=Math.max(1,...per);
 const T=U.tot;
 return `<section class="card" style="margin-top:16px"><h3 class="ct">Usage</h3><p class="hint" style="margin:0 0 10px">Anonymous counts only. Last 7 days against the 7 before. Only you can see this.</p>
 ${T?`<p class="by" style="margin:0 0 10px">All time: ${T.accounts} accounts, ${T.clubs} clubs, ${T.comments} comments, ${T.threads} board threads, ${T.events} events.</p>`:''}
 <table class="ustat"><thead><tr><th></th><th>7 days</th><th>Before</th></tr></thead><tbody>${L.map(([k,l])=>row(l,pair(r=>r.name===k))).join('')}</tbody></table>
 <p class="by" style="margin:10px 0 0">Hardcover answered ${pct} of signed in searches.</p>
 <div class="lbl" style="margin:14px 0 4px">Problems</div><table class="ustat"><tbody>${prob.map(([k,l])=>row(l,pair(r=>r.name===k))).join('')}</tbody></table>
 <div class="lbl" style="margin:14px 0 4px">Daily activity, last 14 days</div><div class="ubars" aria-hidden="true">${per.map((n,i)=>`<i style="height:${Math.max(4,Math.round(n/mx*100))}%" title="${days[i]}: ${n}"></i>`).join('')}</div></section>`}
function vInbox(){
 if(!cloud.admin)return '<div class="inner"><div class="card"><p style="margin:0">This page is not available.</p></div></div>';
 const all=cloud.inbox||[],open=all.filter(x=>!x.done),list=inboxAll?all:open;
 const when=d=>new Date(d).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
 return '<div class="inner"><div class="pagehead"><div><h2>Feedback inbox</h2><p>'+(open.length?open.length+' open':'All caught up')+(all.length>open.length?' · '+(all.length-open.length)+' done':'')+'. Only you can see this page.</p></div><div class="btnrow" style="margin:0"><button class="btn" data-act="inboxrefresh">'+(inboxBusy?'Loading':'Refresh')+'</button><button class="btn" data-act="inboxall" aria-pressed="'+inboxAll+'">'+(inboxAll?'Hide done':'Show done')+'</button></div></div>'
 +(list.length?list.map(x=>{const t=inboxTag(x.text||'');return '<section class="card fbi'+(x.done?' dn':'')+'"><div class="fbh"><b>'+esc(x.name||'Unknown')+'</b><span class="fbt2">'+esc(t.lab)+'</span><small>'+esc(x.page||'')+' · '+esc(when(x.created_at))+'</small></div><p class="fbx">'+esc(t.txt)+'</p>'+((x.page||'').indexOf('report:')===0&&!x.done?'<button class="btn" data-act="inboxrm" data-post="'+esc(x.page.slice(7))+'">Remove post</button> ':'')+'<button class="btn" data-act="inboxdone" data-fid="'+esc(x.id)+'" data-v="'+(x.done?0:1)+'">'+(x.done?'Reopen':'Mark done')+'</button></section>'}).join(''):'<div class="card"><p style="margin:0">'+(all.length?'Nothing open. Tap Show done to see earlier messages.':'No feedback yet. Messages from testers will show up here.')+'</p></div>')
 +usageCard()+'<p style="margin:14px 0 0"><button class="lnk" data-go="profile">Back to Profile</button></p></div>'}

/* ---------- notifications ---------- */
function notifItems(){const n=S.notif,out=[];
 if(n.chall)chAll().filter(chMet).forEach(c=>{const w=chWin(c.win),k='ch:'+c.id+':'+w.key;
  out.push({k,t:'chall',unseen:!S.nseen.includes(k),html:`You met <b>${esc(chTitle(c))}</b> for ${esc(w.lbl.toLowerCase())}`,acts:`<button class="btn" data-act="gochall">See challenges</button>`})});
 if(!cloud.user)return out;
 if(n.friends)(cloud.friends||[]).filter(f=>f.status==='pending'&&f.incoming).forEach(f=>out.push({k:'f'+f.id,t:'friend',unseen:1,html:`<b>${esc(f.name)}</b> wants to connect`,acts:`<button class="btn pri" data-act="facc" data-id="${esc(f.id)}">Accept</button><button class="btn" data-act="fdec" data-id="${esc(f.id)}">Decline</button>`}));
 if(n.invites){const mine=new Set((cloud.clubs||[]).map(c=>c.code));(cloud.invs||[]).filter(i=>!mine.has(i.code)).forEach(i=>out.push({k:'i'+i.id,t:'invite',unseen:1,html:`<b>${esc(i.from_name)}</b> invited you to <b>${esc(i.club_name)}</b>`,acts:`<button class="btn pri" data-act="joininv" data-id="${esc(i.id)}" data-code="${esc(i.code)}">Join</button><button class="btn" data-act="dropinv" data-id="${esc(i.id)}">Dismiss</button>`}))}
 if(n.recs)(cloud.recs||[]).slice(0,5).forEach(r=>out.push({k:'r'+r.id,t:'rec',unseen:!S.nseen.includes(r.id),html:`<b>${esc(r.from_name)}</b> recommended <i>${esc(r.title)}</i>`,acts:`<button class="btn" data-act="nview">See in Discover</button>`}));
 if(n.club){let w=null;(cloud.clubs||[]).forEach(c=>{const b=bk(c.bookId),me=b?b.cur:c.myCh;c.members.forEach(m=>{const g=m.ch-me;if(g>0&&(!w||g>w.g))w={g,c,n:m.n}})});if(w)out.push({k:'c'+w.c.id,t:'club',unseen:1,html:`<b>${esc(w.n)}</b> is ${w.g} chapter${w.g===1?'':'s'} ahead in <b>${esc(w.c.name)}</b>`,acts:`<button class="btn" data-act="gocl" data-id="${esc(w.c.id)}">Open club</button>`})}
 return out}
const notifCount=()=>notifItems().filter(i=>i.unseen).length;
function notifHTML(){const it=notifItems();return `<div class="am-lbl">Notifications</div>`+(it.length?it.map(i=>`<div class="nrow${i.unseen?' un':''}"><div class="nt">${i.html}</div><div class="na">${i.acts}</div></div>`).join(''):'<p class="hint" style="padding:6px 10px 12px">You are all caught up.</p>')+`<div class="am-sep"></div><button class="am-i" data-act="nset">Notification settings</button>`}
function closeNotif(){const m=$('#notifmenu');if(m)m.remove()}
function bellMenu(){if($('#notifmenu'))return closeNotif();closeMenu();
 const m=document.createElement('div');m.id='notifmenu';m.setAttribute('role','dialog');m.setAttribute('aria-label','Notifications');m.innerHTML=notifHTML();$('header').appendChild(m);
 const ids=notifItems().map(i=>i.k).filter(x=>x&&!S.nseen.includes(x));if(ids.length){S.nseen=S.nseen.concat(ids).slice(-200);save()}}
function refreshNotif(){const m=$('#notifmenu');if(m)m.innerHTML=notifHTML()}
function challCard(){const l=chList(),met=chAll().filter(chMet).length;
 return `<section class="card sec"><h3 class="ct">Challenges</h3><p class="hint" style="margin:0 0 10px">${l.length?l.length+' running'+(met?', '+met+' met right now':'')+'.':'Set yourself a weekly, monthly or yearly target. Your reading goal is already one.'}</p><button class="btn pri" data-go="chall">Open Challenges</button></section>`}
function privCard(){if(!cloud.on)return '';const off=store.get('readers.noan',false);
 return `<section class="card sec"><h3 class="ct">Usage counts</h3><p class="hint" style="margin:0 0 10px">Readers App counts things like how many clubs are made or searches are run, so the app can improve. A count never includes your name, email, books or comments. Right now this is <b>${off?'off':'on'}</b>.</p><button class="btn" data-act="antoggle">${off?'Turn on':'Turn off'}</button></section>`}
function notifCard(){if(!cloud.user)return '';const N=S.notif,row=(k,l,d)=>`<label class="pick"><input type="checkbox" data-p2="notif" data-k="${k}"${N[k]?' checked':''}><span>${l}<small class="hint" style="display:block;font-weight:400">${d}</small></span></label>`;
 return `<section class="card sec"><h3 class="ct">Home layout</h3><p class="hint" style="margin:0 0 10px">Choose the card size and what Home shows first.</p><button class="btn" data-go="custom">Customize Home</button></section><section class="card sec" id="notifset"><h3 class="ct">Notifications</h3><p class="hint" style="margin:0 0 6px">Choose what shows in the bell and on your Home page. Turning one off only hides it.</p>${row('friends','Friend requests','When someone wants to connect.')}${row('invites','Club invites','When a friend invites you to a club.')}${row('recs','Book recommendations','When a friend sends you a book.')}${row('chall','Challenges met','When you reach one of your targets.')}${row('club','Club activity','When friends are ahead of you in a club.')}</section>`}


/* ---------- CHALLENGES ----------
   Targets the reader sets for a week, a month or a year. Progress is never
   stored: it is recomputed from finish dates, pages and tags on every render,
   so correcting a finish date silently corrects the history too. The yearly
   reading goal is one of these, synthesised from S.goal, so nothing migrates
   and the goal bar on Home keeps working exactly as it did. */
const CHW=[['week','Week'],['month','Month'],['year','Year']];
/* off 0 is the window we are in, -1 the one before it. Weeks start Monday. */
function chWin(w,off){off=off||0;const d=new Date(TODAY+'T12:00:00');
 if(w==='week'){const a=new Date(d);a.setDate(a.getDate()-((a.getDay()+6)%7)+off*7);const b=new Date(a);b.setDate(b.getDate()+6);
  return{a:iso(a),b:iso(b),lbl:off===0?'This week':'Week of '+fmtDate(iso(a)),key:'w'+iso(a)}}
 if(w==='month'){const a=new Date(d.getFullYear(),d.getMonth()+off,1),b=new Date(d.getFullYear(),d.getMonth()+off+1,0);
  return{a:iso(a),b:iso(b),lbl:a.toLocaleDateString(undefined,{month:'long'}),key:'m'+iso(a)}}
 const y=d.getFullYear()+off;return{a:y+'-01-01',b:y+'-12-31',lbl:String(y),key:'y'+y}}
/* Sensible starting target for each kind in each window. A month of four books
   is reasonable; a week of four is not, which is why these differ. */
const CHD={week:{books:1,want:1,genres:2,pages:300},month:{books:4,want:3,genres:3,pages:1200},year:{books:24,want:12,genres:6,pages:15000}};
const CHKIND=[['books','Finish books','Counts anything you mark finished.'],
 ['want','Clear off '+'Want to Read','Only books that were already waiting on your shelf.'],
 ['genres','Different genres','Uses the tags on the books you finish.'],
 ['pages','Read pages','Rewards the long books a plain count penalises.']];
const chTitle=c=>c.name?c.name:(c.kind==='books'?c.n+' book'+(c.n===1?'':'s')
 :c.kind==='want'?'Clear '+(c.n===1?'one':c.n)+' off '+SH.want
 :c.kind==='genres'?c.n+' different genre'+(c.n===1?'':'s')
 :num(c.n)+' pages');
function chHave(c,off){const w=chWin(c.win,off);
 const fin=S.books.filter(b=>b.shelf==='finished'&&b.fin&&b.fin>=w.a&&b.fin<=w.b);
 if(c.kind==='want')return fin.filter(b=>b.wasWant).length;
 if(c.kind==='pages')return fin.reduce((a,b)=>a+nn(b.pages),0);
 if(c.kind==='genres')return new Set(fin.flatMap(b=>(b.tags||[]).map(t=>String(t).toLowerCase()).filter(Boolean))).size;
 return fin.length}
const GOALCH=()=>({id:'goal',kind:'books',win:'year',n:Math.max(1,nn(S.goal)||24),goal:true});
const chList=()=>Array.isArray(S.ch)?S.ch:[];
const chAll=()=>[GOALCH()].concat(chList());
const chGet=id=>chAll().find(c=>c.id===id);
const chMet=c=>chHave(c)>=Math.max(1,nn(c.n));
const chSoFar=(c,h)=>c.kind==='pages'?num(h)+' of '+num(c.n)+' so far':h+' of '+c.n+' so far';
function chBar(c){const need=Math.max(1,nn(c.n)),have=chHave(c);
 if(need<=6&&c.kind!=='pages')return '<span class="chpips">'+Array.from({length:need},(x,i)=>'<span'+(i<have?' class="on"':'')+'></span>').join('')+'</span>';
 return '<span class="chbar"><i style="width:'+Math.min(100,have/need*100)+'%"></i></span>'}
function chRow(c){const have=chHave(c),met=chMet(c),w=chWin(c.win);
 return `<button type="button" class="chr" data-act="chopen" data-id="${esc(c.id)}">
 <span class="chw">${esc(w.lbl.toUpperCase())}${c.goal?' · YOUR READING GOAL':''}</span>
 <span class="cht">${esc(chTitle(c))}</span>${chBar(c)}
 <span class="chs${met?' met':''}">${met?'Met':esc(chSoFar(c,have))}</span></button>`}
/* Home block. Empty until the reader adds one, so nobody's Home changes on
   upgrade. */
function challStrip(){const l=chList().filter(c=>c.home!==false);if(!l.length)return '';
 return `<section class="chblk"><div class="chh"><b>CHALLENGES</b><button class="lnk" data-go="chall">See all</button></div>${l.slice(0,2).map(chRow).join('')}</section>`}
function vChall(){const all=chAll();
 return `<div class="inner" style="max-width:760px">
 <div class="pagehead"><div><h2>Challenges</h2><p>Small targets you set yourself. Change one whenever, drop it with no fuss.</p></div></div>
 <div class="chlist">${all.map(chRow).join('')}</div>
 <div class="btnrow"><button class="btn pri" data-act="chadd">Add a challenge</button>${chList().length?'<button class="btn" data-go="home">Back to Home</button>':''}</div>
 <p class="hint" style="margin:18px 0 0">Nothing here counts down or turns red. A window that ends short just says what you read.</p></div>`}
function chAdd(){let w='month';
 const body=()=>`<div class="dq2"><h4 style="font:700 22px Space Grotesk,system-ui,sans-serif;margin:0 0 4px">Add a challenge</h4>
 <p class="hint" style="margin:0 0 14px">Pick one, then change the number or the window whenever you like.</p>
 <div class="seg" role="group" aria-label="How long">${CHW.map(([k,l])=>`<button type="button" class="${w===k?'on':''}" data-act="chaw" data-v="${k}" aria-pressed="${w===k}">${l}</button>`).join('')}</div>
 <div class="noms" style="margin-top:14px">${CHKIND.map(([k,l,d])=>`<div class="nomr"><span class="nomt" style="cursor:default"><b>${esc(l==='Finish books'&&CHD[w][k]===1?'Finish a book':l)}</b><small>${esc(d)}</small></span>
  <button class="btn pri" data-act="chmake" data-k="${k}" data-w="${w}">Add ${k==='pages'?num(CHD[w][k]):CHD[w][k]}</button></div>`).join('')}</div>
 <div class="acts" style="margin-top:16px"><button class="btn" data-act="close-dlg">Back</button></div></div>`;
 bd.dataset.id='';bd.innerHTML=body();if(!bd.open)showDlg(bd);
 bd.dataset.chw=w;bd._chre=v=>{w=v;bd.innerHTML=body();bd.dataset.chw=w}}
function chMake(k,w){const n=CHD[w]&&CHD[w][k]?CHD[w][k]:1;
 S.ch=chList().concat([{id:'c'+Date.now().toString(36),kind:k,win:w,n,home:true,name:''}]);
 save();if(bd.open)bd.close();toast('Challenge added');page='chall';render()}
function chOpen(id){const c=chGet(id);if(!c)return;
 const have=chHave(c),met=chMet(c),w=chWin(c.win),step=c.kind==='pages'?100:1;
 const past=[1,2,3].map(i=>({w:chWin(c.win,-i),h:chHave(c,-i)}));
 bd.dataset.id='';
 bd.innerHTML=`<div class="dq2"><span class="chw">${esc(w.lbl.toUpperCase())}${c.goal?' · YOUR READING GOAL':''}</span>
 <h4 style="font:700 22px Space Grotesk,system-ui,sans-serif;margin:6px 0 14px">${esc(chTitle(c))}</h4>
 <div class="chbig"><b>${c.kind==='pages'?num(have):have}</b><span>of ${c.kind==='pages'?num(c.n):c.n} ${met?'· met':''}</span></div>
 ${chBar(c)}
 <div class="chset">
  <div class="chsr"><span>How many</span><span class="stp"><button type="button" data-act="chn" data-id="${esc(c.id)}" data-d="-${step}" aria-label="Fewer">−</button><b>${c.kind==='pages'?num(c.n):c.n}</b><button type="button" data-act="chn" data-id="${esc(c.id)}" data-d="${step}" aria-label="More">+</button></span></div>
  ${c.goal?'':`<div class="chsr"><span>How long</span><span class="seg sm" role="group" aria-label="How long">${CHW.map(([k,l])=>`<button type="button" class="${c.win===k?'on':''}" data-act="chwin" data-id="${esc(c.id)}" data-v="${k}" aria-pressed="${c.win===k}">${l}</button>`).join('')}</span></div>
  <div class="chsr"><span>Show on Home</span><button type="button" class="tgl${c.home!==false?' on':''}" data-act="chhome" data-id="${esc(c.id)}" role="switch" aria-checked="${c.home!==false}" aria-label="Show on Home"><i></i></button></div>`}
 </div>
 <div class="chrec"><b>Your record</b>${past.map(x=>`<div class="chrr"><span>${esc(x.w.lbl)}</span>${x.h>=c.n?'<em class="met">Met</em>':`<em>${c.kind==='pages'?num(x.h):x.h} read</em>`}</div>`).join('')}</div>
 <div class="acts" style="margin-top:16px">${c.goal?'':`<button class="btn" data-act="chren" data-id="${esc(c.id)}">Rename</button><button class="btn" data-act="chend" data-id="${esc(c.id)}">End it</button>`}<button class="btn" data-act="close-dlg">Back</button></div></div>`;
 if(!bd.open)showDlg(bd)}
function chPut(id,f){if(id==='goal'){const g=GOALCH();f(g);S.goal=Math.max(1,nn(g.n));save();return}
 const c=chList().find(x=>x.id===id);if(!c)return;f(c);save()}
function chStep(id,d){chPut(id,c=>{const lo=c.kind==='pages'?100:1,hi=c.kind==='pages'?100000:365;
 c.n=Math.max(lo,Math.min(hi,nn(c.n)+nn(d)))});chOpen(id);render()}
function chEnd(id){const c=chGet(id);if(!c||c.goal)return;
 openForm('End this challenge?',`<p style="margin:0">${esc(chTitle(c))} stops here. The books you read still count everywhere else.</p>`,
  ()=>{S.ch=chList().filter(x=>x.id!==id);save();if(bd.open)bd.close();toast('Challenge ended');render()},'End it')}
function chRen(id){const c=chGet(id);if(!c)return;
 openForm('Name this challenge',`<div class="fld"><label>Name<input name="n" value="${esc(chTitle(c))}" maxlength="60"></label></div><p class="hint" style="margin:0">Leave it empty to go back to the standard name.</p>`,
  f=>{chPut(id,x=>{x.name=(f.get('n')||'').trim()});chOpen(id);render()},'Save')}

/* ---------- theme ---------- */
/* custom theme: the person picks a background and an accent, the app does the rest */
const cHex=h=>{h=String(h).replace('#','');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
const cToHex=a=>'#'+a.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
const cLum=h=>{const[r,g,b]=cHex(h).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b};
const cCr=(a,b)=>{const x=cLum(a),y=cLum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const cMix=(a,b,t)=>{const p=cHex(a),q=cHex(b);return cToHex(p.map((v,i)=>v+(q[i]-v)*t))};
const cHsl=([r,g,b])=>{r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b);let h=0,s=0,l=(M+m)/2;if(M!==m){const d=M-m;s=l>.5?d/(2-M-m):d/(M+m);h=M===r?(g-b)/d+(g<b?6:0):M===g?(b-r)/d+2:(r-g)/d+4;h*=60}return[h,s,l]};
const cFromHsl=([h,s,l])=>{const f=n=>{const k=(n+h/30)%12,a=s*Math.min(l,1-l);return l-a*Math.max(-1,Math.min(k-3,9-k,1))};return cToHex([f(0)*255,f(8)*255,f(4)*255])};
const C_INK='#1E1B16',C_PAP='#F6F0E2';
function themeBuild(bg0,acc0){
 let bg=bg0,[bh,bs,bl]=cHsl(cHex(bg)),n=0,bgMoved=false;
 const best=b=>Math.max(cCr(b,C_INK),cCr(b,C_PAP)),dir=cLum(bg)>=.19?1:-1;
 while(best(bg)<7&&n<60){bl=Math.max(0,Math.min(1,bl+dir*.02));bg=cFromHsl([bh,bs,bl]);n++;bgMoved=true}
 const dark=cLum(bg)<.19,text=cCr(bg,C_INK)>=cCr(bg,C_PAP)?C_INK:C_PAP;
 let sub=cMix(text,bg,.35);if(cCr(sub,bg)<4.5)sub=cMix(text,bg,.2);if(cCr(sub,bg)<4.5)sub=text;
 const surf=cMix(bg,text,dark?.08:.045);
 let [h,s,l]=cHsl(cHex(acc0)),a=acc0,m=0,accMoved=false;const step=dark?.02:-.02;
 while((cCr(a,bg)<4.5||cCr(a,surf)<4.5)&&m<70){l=Math.max(0,Math.min(1,l+step));a=cFromHsl([h,s,l]);m++;accMoved=true}
 let lab=cCr(a,'#FFFFFF')>=cCr(a,C_INK)?'#FFFFFF':C_INK,k=0,labMoved=false;
 while(cCr(a,lab)<4.5&&k<70){l=Math.max(0,Math.min(1,l+(lab==='#FFFFFF'?-.02:.02)));a=cFromHsl([h,s,l]);k++;labMoved=true;lab=cCr(a,'#FFFFFF')>=cCr(a,C_INK)?'#FFFFFF':C_INK}
 return{bg,text,sub,surf,acc:a,lab,dark,bgMoved,accMoved:accMoved||labMoved}}

const CUSTV=['--page-bg','--page-text','--page-sub','--page-green','--page-mint','--page-orange','--tab-on','--surf','--on-acc','--page-shelf'];
let custKey='';
function applyCustom(){const c=S.themeCustom;if(!c)return;const k=c.bg+c.acc,st=document.body.style;if(k===custKey&&st.getPropertyValue('--page-bg'))return;custKey=k;
 const r=themeBuild(c.bg,c.acc),V={'--page-bg':r.bg,'--page-text':r.text,'--page-sub':r.sub,'--page-green':r.acc,'--page-mint':r.acc,'--page-orange':r.acc,'--tab-on':r.acc,'--surf':r.surf,'--on-acc':r.lab,'--page-shelf':'linear-gradient('+cMix(r.bg,r.text,.18)+','+cMix(r.bg,r.text,.32)+')'};
 Object.keys(V).forEach(v=>st.setProperty(v,V[v]));document.body.dataset.theme=r.dark?'dark':'light';logo.src=r.dark?D:L}
function clearCustom(){CUSTV.forEach(v=>document.body.style.removeProperty(v));custKey=''}
function xmasFx(){
 if(!document.querySelector('.lgw')){const w=document.createElement('span');w.className='lgw';logo.parentNode.insertBefore(w,logo);w.appendChild(logo);
  w.insertAdjacentHTML('beforeend','<svg class="hat" viewBox="0 0 100 70" aria-hidden="true"><path d="M8 52C14 22 40 6 74 10c-10 8-8 22 6 34 4 4 8 8 12 14-26 8-58 8-84-6z" fill="#C8202B"/><path d="M52 14c10-2 22 2 28 12 4 6 6 12 6 20-10-4-20-10-26-18-4-6-8-10-8-14z" fill="#A5171F"/><circle cx="78" cy="10" r="9" fill="#fff"/><path d="M2 50c8 10 56 18 92 6l-4-14C60 52 24 46 6 36z" fill="#fff"/></svg>')}
 let f=document.getElementById('snow');const on=document.body.dataset.skin==='christmas';
 if(!on){if(f)f.remove();return}
 if(f)return;f=document.createElement('div');f.id='snow';f.setAttribute('aria-hidden','true');
 let h='';for(let i=0;i<36;i++){const sz=3+Math.random()*5;h+=`<i style="left:${(Math.random()*100).toFixed(1)}%;width:${sz.toFixed(1)}px;height:${sz.toFixed(1)}px;opacity:${(.4+Math.random()*.5).toFixed(2)};animation-duration:${(9+Math.random()*10).toFixed(1)}s,${(3+Math.random()*3).toFixed(1)}s;animation-delay:-${(Math.random()*18).toFixed(1)}s,-${(Math.random()*5).toFixed(1)}s"></i>`}
 f.innerHTML=h;document.body.appendChild(f)}
function theme(k){if(k==='custom'&&!S.themeCustom)k='light';const T=THEMES.find(x=>x.k===k)||THEMES[0];
 if(k==='custom'){document.body.dataset.skin='custom';document.body.dataset.tk='custom';applyCustom()}
 else{clearCustom();document.body.dataset.theme=T.t;document.body.dataset.skin=T.s;document.body.dataset.tk=T.k;logo.src=T.t==='dark'?D:L}
 xmasFx();try{if(typeof page!=='undefined'&&page==='home'&&typeof render==='function')render()}catch(e){}
 store.set('readers.theme',k==='custom'?'custom':T.k)}
function customRow(cur){const cu=S.themeCustom,on=cur==='custom';
 return `<button class="am-i am-t" role="menuitemradio" aria-checked="${on}" data-act="themecustom"><span class="sw" style="background:${cu?`linear-gradient(135deg,${cu.bg} 50%,${cu.acc} 50%)`:'conic-gradient(#E4572E,#F2C14E,#2A9D8F,#2A5FA8,#E4572E)'}"></span><span class="tn"><b>${cu?'Your theme':'Make your own'}</b><small>${on?'Tap to change it':cu?'Your saved colors':'Pick a background and an accent'}</small></span>${on?'<svg class="ck" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>':''}</button>`}
const TBG=['#F4EEDD','#FFFFFF','#EBDCBC','#FFF8B8','#1B1612','#0F2A1F','#2A2F6B','#000000'],TAC=['#0F6E56','#B3262E','#2A5FA8','#C2185B','#E0B070','#FFE98A','#7B4AA8','#111111'];
let tp={bg:'#F4EEDD',acc:'#0F6E56'};
const tpSw=(arr,act,cur)=>arr.map(c=>`<button type="button" class="tpsw" data-act="${act}" data-c="${c}" aria-label="${c}" aria-pressed="${c.toLowerCase()===cur.toLowerCase()}"><i style="background:${c}"></i></button>`).join('');
function openThemePicker(){const c=S.themeCustom;tp={bg:c?c.bg:'#F4EEDD',acc:c?c.acc:'#0F6E56'};
 fm.innerHTML=`<div class="fmbody tpb"><h4 style="font:700 22px Space Grotesk,system-ui,sans-serif;margin:0 0 12px">Make your own theme</h4><div id="tpv"></div><div class="tph">BACKGROUND</div><div class="tprow">${tpSw(TBG,'tpbg',tp.bg)}<label class="tpany">Any<input type="color" data-tp="bg" value="${tp.bg}" aria-label="Pick any background color"></label></div><div class="tph">ACCENT</div><div class="tprow">${tpSw(TAC,'tpacc',tp.acc)}<label class="tpany">Any<input type="color" data-tp="acc" value="${tp.acc}" aria-label="Pick any accent color"></label></div><div id="tpc"></div><div class="acts" style="margin-top:16px"><button class="btn pri" type="button" data-act="tpsave">Save theme</button><button class="btn" type="button" data-act="close-dlg">Cancel</button></div></div>`;
 tpDraw();fm.showModal()}
function tpDraw(){const r=themeBuild(tp.bg,tp.acc);
 $('#tpv',fm).innerHTML=`<div class="tpprev" style="background:${r.bg};border-color:${cMix(r.bg,r.text,.25)}"><div class="tpl" style="color:${r.sub}">CURRENTLY READING</div><div class="tpcard" style="background:${r.surf}"><b style="color:${r.text}">Piranesi</b><span style="color:${r.sub}">Susanna Clarke, chapter 7 of 12</span><i class="tpbar"><u style="background:${r.acc}"></u></i><em class="tpbtn" style="background:${r.acc};color:${r.lab}">Finished chapter</em></div></div>`;
 const row=(t,f)=>`<div class="tpck"><span>${t}</span><b class="${f?'fx':'ok'}">${f?'Fixed for you':'Good'}</b></div>`;
 $('#tpc',fm).innerHTML=`<div class="tph">IS IT EASY TO READ?</div><p class="hint" style="margin:0 0 4px">We check three things so your theme never ends up hard to read.</p>${row('Words on the page',r.bgMoved)}${row('Buttons and progress bars',r.accMoved)}${row('Words inside buttons',r.accMoved)}`
  +(r.bgMoved||r.accMoved?`<div class="tpnote">${r.bgMoved?'We changed your background color a little so the words on it are easy to read. ':''}${r.accMoved?'We changed your accent color a little. Your pick was too close to the background, so buttons would have been hard to see.':''}</div>`:'');
 fm.querySelectorAll('[data-act=tpbg]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c.toLowerCase()===tp.bg.toLowerCase()));
 fm.querySelectorAll('[data-act=tpacc]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c.toLowerCase()===tp.acc.toLowerCase()));
 fm.querySelectorAll('[data-tp]').forEach(i=>{if(document.activeElement!==i)i.value=tp[i.dataset.tp]})}
document.addEventListener('input',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.tp&&/^#[0-9a-f]{6}$/i.test(t.value)){tp[t.dataset.tp]=t.value;tpDraw()}});

theme(store.get('readers.theme',matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));

/* ---------- first paint: the cloud path renders from onSession, every other path renders here ---------- */
/* Without this the page stays blank whenever window.supabase never arrives: offline, a blocked CDN, or an ad blocker. */
if(!cloud.on)render();
rdLoad();
setTimeout(()=>{if(!main.innerHTML)render()},3000);
