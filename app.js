/* My Classics Journey: app logic. Saved data stays in this browser (localStorage). */
{
const $=id=>document.getElementById(id);
const KEY='classics-tracker-v1',LKEY='classics-log-v1',CKEY='classics-cfg-v1';
const RN=['I','II','III','IV','V','VI','VII'],LAB=['To read','Reading','Finished'];
const LV=[[0,'Curious Newcomer'],[3,'Page Turner'],[8,'Bookworm'],[15,'Literary Explorer'],[25,'Scholar of the Canon'],[40,'Keeper of the Canon']];
const load=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v&&typeof v==='object'?v:d}catch(e){return d}};
let S=load(KEY,{}),L=load(LKEY,{days:{}}),C=load(CKEY,{});
if(!L.days||typeof L.days!=='object')L.days={};
C=Object.assign({goal:20,shield:false,calm:false,ach:{},best:0},C);
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));localStorage.setItem(LKEY,JSON.stringify(L));localStorage.setItem(CKEY,JSON.stringify(C))}catch(e){}};

/* books: ids are stage-book positions, matching earlier saves */
const B=[];ST.forEach((s,si)=>s.b.forEach((b,bi)=>B.push(Object.assign(b,{id:si+'-'+bi,si,bi,h:s.h+(bi*9)%36}))));
const byId=Object.fromEntries(B.map(b=>[b.id,b])),N=B.length,TOTAL=B.reduce((a,b)=>a+b.p,0);
const get=id=>S[id]||(S[id]={s:0,r:0,n:'',d:'',st:''});
const hrs=p=>Math.max(1,Math.round(p/40)),num=n=>Math.round(n).toLocaleString();
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* dates: local calendar days as YYYY-MM-DD */
const pad=n=>String(n).padStart(2,'0');
const dk=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pd=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const isK=k=>/^\d{4}-\d\d-\d\d$/.test(k||'');
const fmt=(k,o={day:'numeric',month:'short',year:'numeric'})=>isK(k)?pd(k).toLocaleDateString(undefined,o):k;
const dayN=k=>{const[y,m,d]=k.split('-').map(Number);return Math.round(Date.UTC(y,m-1,d)/864e5)};
const day=(k=dk())=>L.days[k]||(L.days[k]={});
const dOf=k=>L.days[k]||{};
const readOn=k=>{const d=L.days[k];return!!(d&&(d.p>0||d.m>0||d.c))};
function streak(){let d=new Date(),n=0;if(!readOn(dk(d)))d=addD(d,-1);while(readOn(dk(d))){n++;d=addD(d,-1)}return n}
function bestStreak(){const ks=Object.keys(L.days).filter(k=>isK(k)&&readOn(k)).sort();let b=0,c=0,prev=null;
 for(const k of ks){const n=dayN(k);c=prev!==null&&n-prev===1?c+1:1;prev=n;if(c>b)b=c}C.best=Math.max(b,C.best||0);return C.best}
function pace(){const ks=Object.keys(L.days).filter(k=>isK(k)&&dOf(k).p>0).sort();if(!ks.length)return 0;
 const span=Math.min(30,dayN(dk())-dayN(ks[0])+1),from=dayN(dk())-span+1;let p=0;for(const k of ks)if(dayN(k)>=from)p+=dOf(k).p;return p/span}
const pagesRead=()=>B.reduce((a,b)=>{const d=get(b.id);return a+(d.s===2?b.p:d.s===1?Math.min(d.p||0,b.p):0)},0);

/* ---------- toasts and dialogs ---------- */
const flameSvg='<svg class="i fi" viewBox="0 0 24 24"><use href="#i-flame"/></svg>';
function toast(title,sub,icon,action){
 const t=document.createElement('div');t.className='toast';
 t.innerHTML='<span class="ic">'+(icon==='flame'?flameSvg:esc(icon||'✦'))+'</span><div style="flex:1"><b></b><span class="tsub"></span></div>';
 t.querySelector('b').textContent=title;t.querySelector('.tsub').textContent=sub||'';
 if(action){const b=document.createElement('button');b.className='btn';b.style.cssText='pointer-events:auto;min-height:38px;background:#f0c674;color:#1a1408;border-color:#f0c674';b.textContent=action[0];b.onclick=()=>{action[1]();t.remove()};t.appendChild(b)}
 const box=$('toasts');box.appendChild(t);while(box.children.length>3)box.firstChild.remove();
 setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.remove(),400)},action?7000:4200)}
const dlg=$('dlg');
function dialog(html,bind){$('dlc').innerHTML=html;$('dlc').querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>dlg.close());bind&&bind($('dlc'));
 if(dlg.showModal){if(!dlg.open)dlg.showModal()}else dlg.setAttribute('open','')}
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});

/* ---------- build the page ---------- */
$('sub').textContent=N+' books, '+ST.length+' stages, '+num(TOTAL)+' pages. Read them, rate them, argue with them.';
$('rof').textContent=N;$('libn').textContent=N+' books · '+num(TOTAL)+' pages';
function cov(b,cs){const w=b.t.replace(/^The /,''),m=Math.max(...w.split(' ').map(x=>x.length)),f=m>11?.8:m>8?.95:1.15;
 return '<div class="cover" style="--h:'+b.h+(cs?';--cs:'+cs+'px':'')+'"><span class="ca">'+esc(b.a.split(' ').pop())+'</span><span class="ctt" style="font-size:'+f+'em">'+esc(w)+'</span><i class="orn"></i><span class="ck">✓</span></div>'}
function lk(b){const k=b.k,e=encodeURIComponent;
 if(/^\d+$/.test(k))return['https://www.gutenberg.org/ebooks/'+k,'Read free on Project Gutenberg'];
 if(k[0]==='s')return['https://www.gutenberg.org/ebooks/search/?query='+e(k.slice(2)),'Find a free copy on Project Gutenberg'];
 return['https://openlibrary.org/search?q='+e(b.t+' '+b.a)+'&has_fulltext=true','Borrow free on Open Library']}
const shelf=$('shelf'),list=$('list'),fl=$('filters');let filter=-1,q='',capDef='';
const sh=p=>Math.round(30+76*Math.sqrt(Math.max(0,p-80)/1382));
const revealIO='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');revealIO.unobserve(e.target)}}),{rootMargin:'0px 0px -40px'}):null;
ST.forEach((s,si)=>{
 const sec=document.createElement('section');sec.className='stage';sec.id='stage'+si;
 sec.innerHTML='<h3><button class="sb" aria-expanded="true"><span class="num">'+RN[si]+'</span><span class="sx"><b>'+esc(s.n)+'</b><small>'+esc(s.t)+'</small></span></button><span class="sr"><span id="pg'+si+'"></span><span class="mbar"><i id="pm'+si+'"></i></span></span></h3><div class="books"></div>';
 sec.querySelector('.sb').onclick=e=>{const c=sec.classList.toggle('c');e.currentTarget.setAttribute('aria-expanded',!c)};
 const wrap=sec.querySelector('.books');
 s.b.forEach(b=>{const id=b.id;
  const sp=document.createElement('button');sp.className='sp s0'+(b.bi===0&&si?' g':'');sp.id='sx'+id;
  sp.style.cssText='--c:'+b.h+';--ph:'+sh(b.p)+'px;--k:'+B.indexOf(b);sp.setAttribute('aria-label',b.t);
  sp.onmouseenter=sp.onfocus=()=>$('cap').textContent=b.t+', '+b.a+' · '+num(b.p)+' pages';sp.onmouseleave=sp.onblur=()=>$('cap').textContent=capDef;sp.onclick=()=>openBook(id);shelf.appendChild(sp);
  const el=document.createElement('article');el.className='book';el.id='b'+id;el.dataset.q=(b.t+' '+b.a+' '+b.c).toLowerCase();
  el.innerHTML=cov(b)+'<div class="info"><div class="t">'+esc(b.t)+'</div><div class="a">'+esc(b.a)+'</div><div class="chips"><span>'+esc(b.y)+'</span><span>'+num(b.p)+' pages</span><span>about '+hrs(b.p)+' h</span></div></div>'+
   '<p class="hook">'+esc(b.o)+'</p><div class="bpg"><span class="pgt"></span><div class="mbar"><i></i></div></div>'+
   '<div class="st" role="group" aria-label="Reading status">'+LAB.map((l,i)=>'<button data-s="'+i+'">'+l+'</button>').join('')+'</div>'+
   '<button class="op"><svg class="i"><use href="#i-book"/></svg>Read the whole story, spoilers included</button>';
  el.querySelector('.cover').onclick=el.querySelector('.info').onclick=el.querySelector('.op').onclick=()=>openBook(id);
  el.querySelectorAll('.st button').forEach(x=>x.onclick=()=>setStatus(id,+x.dataset.s));
  wrap.appendChild(el);if(revealIO&&!FX.calm)revealIO.observe(el);else el.classList.add('in')});
 list.appendChild(sec)});

function paint(id){const d=get(id),b=byId[id],el=$('b'+id),x=$('sx'+id);
 for(const n of [el,x]){n.classList.remove('s0','s1','s2');n.classList.add('s'+d.s)}
 el.querySelectorAll('.st button').forEach(x=>x.classList.toggle('on',+x.dataset.s===d.s));
 const pg=el.querySelector('.bpg');pg.classList.toggle('hide',d.s===0);
 const p=d.s===2?b.p:Math.min(d.p||0,b.p);
 pg.querySelector('.pgt').textContent=d.s===2?'Finished'+(d.d?' '+fmt(d.d):'')+(d.r?' · '+'★'.repeat(d.r):''):'Page '+num(p)+' of '+num(b.p)+' · '+Math.round(p/b.p*100)+'%';
 pg.querySelector('i').style.width=(p/b.p*100)+'%';
 el.classList.toggle('hide',(filter>=0&&d.s!==filter)||(q&&!el.dataset.q.includes(q)))}
const paintAll=()=>B.forEach(b=>paint(b.id));

/* ---------- hero, stats, progress ---------- */
const WORM=['Every page counts. Even the boring whaling chapters.','Ten pages tonight? I will keep your place.','Psst. Dostoevsky is better with tea.','I have eaten through three Brontës this week. Your turn.','Crumbs on page 214. Not me. Definitely not me.','Short book, big feelings: try White Nights.','A streak is just a lot of single days. Today counts.','I believe in you. Also in footnotes.'];
let wi=0;$('worm').onclick=()=>{$('cap').textContent='Bookworm: '+WORM[wi++%WORM.length];FX.burst($('worm'),12)};
let qi=dayN(dk())%QUOTES.length;
function quote(){const[t,a]=QUOTES[qi%QUOTES.length],el=$('qn');el.querySelector('p').textContent='“'+t+'”';el.querySelector('cite').textContent=a}
$('qn').onclick=()=>{qi=(qi+1+Math.floor(Math.random()*(QUOTES.length-1)))%QUOTES.length;const el=$('qn');el.animate?.([{opacity:1},{opacity:0}],{duration:200}).finished.then(()=>{quote();el.animate([{opacity:0},{opacity:1}],{duration:300})})||quote()};
quote();
const level=n=>{let li=0;LV.forEach((l,i)=>{if(n>=l[0])li=i});return li};
function stats(){
 const c=[0,0,0],rd=[];let fin=0,rs=0,rc=0;
 B.forEach(b=>{const d=get(b.id);c[d.s]++;if(d.s===2){fin+=b.p;if(d.r){rs+=d.r;rc++}}if(d.s===1)rd.push(b.t)});
 ST.forEach((s,si)=>{const f=s.b.filter(b=>get(b.id).s===2).length;$('pg'+si).textContent=f===s.b.length?'★ Complete':f+' of '+s.b.length;$('pm'+si).style.width=f/s.b.length*100+'%'});
 $('rn').textContent=c[2];const li=level(c[2]),nx=LV[li+1];
 $('lvl').innerHTML='<b>'+LV[li][1]+'</b>'+(nx?', '+(nx[0]-c[2])+' more to reach '+nx[1]:', you have reached the top');
 const pr=pagesRead(),pct=pr/TOTAL*100,ps=pct<1&&pct>0?pct.toFixed(1):Math.round(pct);
 $('pf').style.width=pct+'%';$('worm').style.left='max(30px, '+pct+'%)';$('ptr').setAttribute('aria-valuenow',Math.round(pct));
 $('pct').textContent=ps+'%';$('pgs').textContent=num(pr)+' of '+num(TOTAL)+' pages';
 $('bf').style.width=pct+'%';$('bn').textContent=ps+'%';
 $('stats').innerHTML='<span>'+c[1]+' reading</span><span>'+c[0]+' to read</span><span>'+num(fin)+' pages finished</span><span>about '+num((TOTAL-pr)/40)+' h left</span>'+(rc?'<span>★ '+(rs/rc).toFixed(1)+' average</span>':'');
 capDef=rd.length?'Reading now: '+rd.join(', '):'Tap any spine to open that book. Taller spines are longer books.';$('cap').textContent=capDef;
 [...fl.children].forEach((x,i)=>x.textContent=(i?LAB[i-1]:'All')+' '+(i?c[i-1]:N));
 const secs=[...list.children];secs.forEach(sec=>sec.classList.toggle('hide',!sec.querySelector('.book:not(.hide)')));
 $('empty').hidden=!secs.every(s=>s.classList.contains('hide'))}

/* ---------- today: streak, goal, now reading ---------- */
function dash(){
 const t=dk(),s=streak(),done=readOn(t),best=bestStreak(),td=dOf(t);
 $('sn').textContent=s;$('sl').textContent=s===1?'day in a row':'days in a row';$('bs').textContent=s;
 $('flame').classList.toggle('on',s>0);$('flame').classList.toggle('off',s===0);
 $('best').textContent=best?'Best: '+best:'';
 const mon=addD(new Date(),-((new Date().getDay()+6)%7));let w='';
 for(let i=0;i<7;i++){const d=addD(mon,i),k=dk(d),fut=k>t;w+='<div class="wd'+(readOn(k)?' y':'')+(k===t?' t':'')+(fut?' fut':'')+'" title="'+d.toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'short'})+'"><i>'+(readOn(k)?flameSvg:'')+'</i>'+d.toLocaleDateString(undefined,{weekday:'narrow'})+'</div>'}
 $('week').innerHTML=w;
 const ck=$('chk');ck.classList.toggle('done',done);ck.querySelector('span').textContent=done?'You read today':'I read today';
 $('smsg').textContent=done?(s>1?'Lovely. Come back tomorrow to make it '+(s+1)+'.':'The first flame is lit. Come back tomorrow for day 2.'):s>0?'Read today to keep your '+s+'-day streak alive.':'Read a page today to light the first flame.';
 const p=td.p||0,g=Math.max(1,C.goal);$('gp').textContent=num(p);$('gg').textContent='of '+g+' pages';
 $('rfg').style.strokeDashoffset=314.16*(1-Math.min(1,p/g));
 const m=td.m||0,pc=pace();
 $('gt').innerHTML=(p>=g?'<b>Goal reached.</b> Everything now is a bonus.':'<b>'+(g-p)+' pages</b> to today’s goal.')+'<br>'+(m?num(m)+' minutes read today.':'No timed session yet today.')+(pc?'<br>Your pace: <b>'+(pc<10?pc.toFixed(1):Math.round(pc))+'</b> pages a day.':'');
 const rd=B.filter(b=>get(b.id).s===1);
 $('now').innerHTML=rd.length?rd.map(b=>{const d=get(b.id),pp=Math.min(d.p||0,b.p),pc2=Math.round(pp/b.p*100);
  return '<div class="nr" data-id="'+b.id+'">'+cov(b,4.4)+'<div><div class="tt" data-open>'+esc(b.t)+'</div><div class="mt">Page '+num(pp)+' of '+num(b.p)+' · '+pc2+'%</div><div class="mbar"><i style="width:'+pc2+'%"></i></div><div class="qa"><button data-add="5">+5</button><button data-add="10">+10</button><button data-add="25">+25</button><button data-open>Set page</button></div></div></div>'}).join('')
  :'<p class="empty">Nothing on the go. Press Reading on any book, or pick one below.</p>'}
$('now').onclick=e=>{const r=e.target.closest('.nr');if(!r)return;const id=r.dataset.id;
 if(e.target.closest('[data-add]')){const n=+e.target.closest('[data-add]').dataset.add;setPage(id,(get(id).p||0)+n);FX.burst(e.target.closest('button'),10)}
 else if(e.target.closest('[data-open]')||e.target.closest('.cover'))openBook(id)};
$('chk').onclick=()=>{const t=dk(),d=dOf(t);
 if(readOn(t)){if(d.c&&!d.p&&!d.m){track(()=>{delete day().c});toast('Check-in undone','Tap again when you have read today.','↺')}else toast('Already counted','You logged pages or a session today, so today is safe.','flame');return}
 track(()=>{day().c=1});FX.burst($('flame'),20)};
$('gset').onclick=()=>settings();

/* every change to reading goes through track(): it saves, redraws and celebrates */
function track(fn){
 const t=dk(),before=readOn(t),fin0=B.filter(b=>get(b.id).s===2).length,goal0=dOf(t).g;
 fn();
 const after=readOn(t),s=streak();
 if(!before&&after){toast(s===1?'Streak started':'Day '+s+' in a row',s===1?'Come back tomorrow to keep it going.':'Your streak is alive. Keep the flame burning.','flame');$('flame').classList.remove('bump');void $('flame').offsetWidth;$('flame').classList.add('bump')}
 const td=dOf(t);if(td.p>=C.goal&&!goal0&&td.p>0){day().g=1;toast('Daily goal reached',td.p+' pages today. The bookworm is proud.','◎');FX.burst(document.querySelector('.ring'),26)}
 const fin1=B.filter(b=>get(b.id).s===2).length;
 if(level(fin1)>level(fin0))setTimeout(()=>toast('New title: '+LV[level(fin1)][1],'You have finished '+fin1+' books.','♛'),900);
 bestStreak();save();refresh()}
function refresh(){paintAll();stats();dash();sugg();heat();trophies();if(cur)renderSheet(cur,true)}

function setStatus(id,v){const d=get(id),b=byId[id],was=d.s;if(v===was)return;
 track(()=>{const t=dk();d.s=v;
  if(v>=1&&!d.st)d.st=t;
  if(v===0){d.st='';d.d='';d.p=0}
  if(v===2){if(!d.d)d.d=t;d.pp=d.p||0;const rem=b.p-(d.p||0);if(was===1&&(d.p||0)>0&&rem>0)day().p=(day().p||0)+rem;d.p=b.p;day().c=1}
  if(v===1){d.d='';if(was===2)d.p=Math.min(d.pp||0,b.p);d.p=d.p||0}});
 if(v===2&&was!==2){const card=cur===id?document.querySelector('#panel .cover'):$('b'+id).querySelector('.cover');FX.burst(card,40);sky.shower(7);hsky.shower(5);
  toast('Finished: '+b.t,'Rate it and jot down a thought while it is fresh.','✓');
  const st=ST[b.si];if(st.b.every(x=>get(x.id).s===2))setTimeout(()=>{toast('Stage complete: '+st.n,'Every book in stage '+RN[b.si]+' is on your shelf.','★');sky.shower(14)},1200)}}
function setPage(id,p){const d=get(id),b=byId[id];p=Math.max(0,Math.min(b.p,Math.round(+p||0)));const delta=p-(d.p||0);if(!delta)return;
 track(()=>{d.p=p;if(delta>0)day().p=(day().p||0)+delta;if(d.s===0&&p>0){d.s=1;d.st=d.st||dk()}});
 if(p===b.p&&d.s!==2)toast('Last page!','Mark '+b.t+' as finished?','✓',['Finished',()=>setStatus(id,2)])}

/* ---------- suggestions ---------- */
function sugg(){
 const all=B.map(b=>({b,s:get(b.id).s})),used=new Set(),out=[],tr=all.filter(x=>x.s===0),rd=all.filter(x=>x.s===1);
 const add=(lab,x,why)=>{if(x&&!used.has(x.b.id)){used.add(x.b.id);out.push([lab,x,why])}};
 add('Keep going',rd[0],'You have already started this one. Finishing beats starting.');
 if(tr[0])add('Next on your path',tr[0],'Next in line in “'+ST[tr[0].b.si].n+'”.');
 const srt=f=>[...tr].sort(f).find(x=>!used.has(x.b.id));
 const a=srt((x,y)=>x.b.p-y.b.p);if(a)add('Quick win',a,'Shortest book left, about '+hrs(a.b.p)+' hours.');
 const z=srt((x,y)=>y.b.p-x.b.p);if(z)add('Epic challenge',z,'Your longest unread book. Take it on once you have momentum.');
 $('sg').innerHTML=out.length?'':'<p class="empty">You have finished every book on the list. Re-read your favourite, then build your next shelf.</p>';
 out.forEach(([lab,x,why])=>{const t=document.createElement('button');t.className='tile';
  t.innerHTML=cov(x.b,5.4)+'<div><small>'+lab+'</small><b>'+esc(x.b.t)+'</b><span>'+esc(why)+'</span></div>';
  t.onclick=()=>openBook(x.b.id);$('sg').appendChild(t)})}

/* ---------- reading log ---------- */
function lvlOf(d){if(!d)return 0;const p=d.p||0,m=d.m||0;let l=d.c?1:0;
 if(p>0||m>0)l=Math.max(1,p>=50||m>=90?4:p>=25||m>=45?3:p>=10||m>=20?2:1);return l}
function heat(){
 const box=$('hm'),wpx=box.parentElement.clientWidth||600,W=Math.max(12,Math.min(53,Math.floor((wpx+3)/17)));
 const today=new Date(),t=dk(today),mon=addD(today,-((today.getDay()+6)%7)),start=addD(mon,-(W-1)*7);
 let h='';for(let i=0;i<W*7;i++){const d=addD(start,i),k=dk(d),x=L.days[k];
  h+='<i class="'+(k>t?'fu':'l'+lvlOf(x))+(k===t?' td':'')+'" title="'+d.toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'})+': '+(x&&readOn(k)?[(x.p?x.p+' pages':''),(x.m?x.m+' min':''),(!x.p&&!x.m?'checked in':'')].filter(Boolean).join(', '):'no reading')+'"></i>'}
 box.style.gridTemplateColumns='repeat('+W+',1fr)';box.innerHTML=h;
 $('hmm').innerHTML='<span>'+start.toLocaleDateString(undefined,{month:'short',year:'numeric'})+'</span><span>'+W+' weeks</span><span>Today</span>';
 const ks=Object.keys(L.days).filter(k=>isK(k)&&readOn(k)),pg=ks.reduce((a,k)=>a+(dOf(k).p||0),0),mn=ks.reduce((a,k)=>a+(dOf(k).m||0),0),pc=pace(),left=TOTAL-pagesRead();
 const yr=String(today.getFullYear()),fy=B.filter(b=>{const d=get(b.id);return d.s===2&&isK(d.d)&&d.d.startsWith(yr)}).length;
 let proj='Log some pages, from a book card or a reading session, and I will estimate when you reach the end of the journey.';
 if(left<=0)proj='Journey complete. Every page of the canon is behind you.';
 else if(pc>0){const end=addD(today,Math.ceil(left/pc));proj='At your recent pace of <b>'+(pc<10?pc.toFixed(1):Math.round(pc))+' pages a day</b>, you would finish the remaining '+num(left)+' pages around <b>'+end.toLocaleDateString(undefined,{month:'long',year:'numeric'})+'</b>. At your goal of '+C.goal+' a day: '+addD(today,Math.ceil(left/Math.max(1,C.goal))).toLocaleDateString(undefined,{month:'long',year:'numeric'})+'.'}
 $('ls').innerHTML='<div><b>'+ks.length+'</b><span>days with reading</span></div><div><b>'+bestStreak()+'</b><span>best streak</span></div><div><b>'+num(pg)+'</b><span>pages logged</span></div><div><b>'+(mn>=60?Math.floor(mn/60)+'h '+mn%60+'m':mn+'m')+'</b><span>in reading sessions</span></div><div><b>'+fy+'</b><span>finished in '+yr+'</span></div><div><b>'+num((left)/40)+' h</b><span>of reading left</span></div><p>'+proj+'</p>'}
if('ResizeObserver' in window){let lw=0;new ResizeObserver(e=>{const w=Math.round(e[0].contentRect.width);if(w!==lw){lw=w;heat()}}).observe($('hm').parentElement)}

/* ---------- trophies ---------- */
const TR=[
['first','✦','First light','Finish your first book',x=>x.fin>=1],['five','❦','Five on the shelf','Finish 5 books',x=>x.fin>=5],
['worm','∞','Certified bookworm','Finish 10 books',x=>x.fin>=10],['half','◐','Halfway home','Finish 20 books',x=>x.fin>=20],
['all','♛','Keeper of the Canon','Finish all '+N+' books',x=>x.fin>=N],['stage','Ⅰ','Stage cleared','Complete a whole stage',x=>x.stages>=1],
['spark','✧','Spark','Read 3 days in a row',x=>x.best>=3],['week','☼','Week of wonder','Keep a 7-day streak',x=>x.best>=7],
['moon','☾','Full moon','Keep a 30-day streak',x=>x.best>=30],['cent','✺','Hundred nights','Keep a 100-day streak',x=>x.best>=100],
['k1','¶','A thousand pages','Finish 1,000 pages of books',x=>x.pages>=1000],['k5','§','Five thousand pages','Finish 5,000 pages of books',x=>x.pages>=5000],
['door','▣','Doorstopper','Finish a book over 1,000 pages',x=>x.door],['fyodor','✷','Russian soul','Finish all five Dostoevsky books',x=>x.dost],
['leo','❧','Tolstoyan','Finish all three Tolstoy books',x=>x.tol],['bard','♜','Bard’s apprentice','Finish Macbeth and Hamlet',x=>x.bard],
['critic','✎','The critic','Write a review for 5 books',x=>x.rev>=5],['owl','✶','Night owl','Finish a reading session after 10 pm',x=>x.owl],
['mara','⧗','Marathon reader','Read for an hour in one session',x=>x.mara],['goal','◎','Goal getter','Hit your daily page goal on 7 days',x=>x.goals>=7]];
function tctx(){const f=B.filter(b=>get(b.id).s===2),all=a=>B.filter(b=>b.a.includes(a)).every(b=>get(b.id).s===2);
 return{fin:f.length,pages:f.reduce((a,b)=>a+b.p,0),stages:ST.filter(s=>s.b.every(b=>get(b.id).s===2)).length,best:bestStreak(),door:f.some(b=>b.p>1000),
  dost:all('Dostoevsky'),tol:all('Tolstoy'),bard:['Macbeth','Hamlet'].every(t=>f.some(b=>b.t===t)),rev:B.filter(b=>(get(b.id).n||'').trim().length>=20).length,
  owl:!!C.owl,mara:!!C.mara,goals:Object.keys(L.days).filter(k=>(dOf(k).p||0)>=C.goal).length}}
let trInit=!C.trInit;
function trophies(){const x=tctx();let got=0,html='';
 TR.forEach(([id,ic,name,desc,test])=>{const ok=test(x);
  if(ok&&!C.ach[id]){C.ach[id]=dk();if(!trInit)setTimeout(()=>{toast('Trophy: '+name,desc,ic);sky.shower(4)},600)}
  const has=!!C.ach[id];if(has)got++;
  html+='<div class="tro'+(has?' got':'')+'" title="'+(has?'Earned '+esc(fmt(C.ach[id])):'Locked')+'"><span class="ic">'+ic+'</span><div><b>'+esc(name)+'</b><span>'+esc(desc)+(has?' · '+esc(fmt(C.ach[id],{day:'numeric',month:'short'})):'')+'</span></div></div>'});
 if(trInit){trInit=false;C.trInit=1;save()}
 $('tr').innerHTML=html;$('tron').textContent=got+' of '+TR.length+' earned'}

/* ---------- the book sheet ---------- */
let cur=null;const panel=$('panel');
function renderSheet(id,keep){
 const b=byId[id],d=get(id),[u,ul]=lk(b),i=B.indexOf(b),pv=B[(i-1+N)%N],nx=B[(i+1)%N],st=ST[b.si];
 const p=d.s===2?b.p:Math.min(d.p||0,b.p),pc=pace(),left=b.p-p,top=keep?panel.scrollTop:0;
 let eta='About '+hrs(Math.max(1,left))+' h of reading left.';
 if(left>0){const r=pc||C.goal;eta+=' At '+(pc?'your pace':'your goal')+' of '+(r<10?r.toFixed(1):Math.round(r))+' pages a day, done around '+addD(new Date(),Math.ceil(left/Math.max(.5,r))).toLocaleDateString(undefined,{day:'numeric',month:'long'})+'.'}
 const hid=C.shield&&d.s===0&&!revealed.has(id);
 panel.innerHTML='<div class="ph"><button class="ib" data-close aria-label="Close"><svg class="i"><use href="#i-x"/></svg></button><span class="pt2">Stage '+RN[b.si]+' · '+esc(st.n)+'</span><button class="ib" data-fs aria-label="Full screen"><svg class="i"><use href="#i-full"/></svg></button></div>'+
 '<div class="pho"><div class="ptop"><div class="s'+d.s+'">'+cov(b,17)+'</div><div><h2 id="shT">'+esc(b.t)+'</h2><div class="a">'+esc(b.a)+'</div><div class="chips"><span>'+esc(b.y)+'</span><span>'+num(b.p)+' pages</span><span>about '+hrs(b.p)+' h</span></div><p class="hook" style="font-size:1rem">'+esc(b.o)+'</p>'+
 '<div class="st pst" role="group" aria-label="Reading status">'+LAB.map((l,k)=>'<button data-s="'+k+'" class="'+(k===d.s?'on':'')+'">'+l+'</button>').join('')+'</div></div></div>'+
 (d.s>=1?'<div class="ppg"><label>I’m on page <input type="number" id="pn" min="0" max="'+b.p+'" value="'+p+'" inputmode="numeric"> of '+num(b.p)+' <span style="margin-left:auto;font-weight:800;font-family:var(--disp)" id="ppc">'+Math.round(p/b.p*100)+'%</span></label><input type="range" id="pr" min="0" max="'+b.p+'" value="'+p+'" aria-label="Current page"><div class="mbar"><i style="width:'+(p/b.p*100)+'%"></i></div><p class="eta">'+(d.s===2?'Finished. Every page read.':eta)+'</p>'+(d.s===1?'<div class="qa"><button data-add="5">+5 pages</button><button data-add="10">+10</button><button data-add="25">+25</button><button data-add="50">+50</button></div>':'')+'</div>':'')+
 '<div class="pa"><a class="btn p" href="'+u+'" target="_blank" rel="noopener noreferrer"><svg class="i"><use href="#i-book"/></svg>'+ul+'</a><button class="btn" data-ses><svg class="i"><use href="#i-clock"/></svg>Reading session</button></div>'+
 '<section class="psec"><h3>The whole story <span class="tag">Spoilers</span></h3><div class="story'+(hid?' hid':'')+'">'+b.s.map(x=>'<p>'+esc(x)+'</p>').join('')+'<div class="rv"><button class="btn p" data-rv>Reveal the whole story</button></div></div></section>'+
 '<section class="psec facts"><div><b>Who’s who</b><p>'+esc(b.c)+'</p></div><div><b>What it is really about</b><p>'+esc(b.th)+'</p></div></section>'+
 '<section class="psec"><h3>Your journal</h3><div class="stars" role="group" aria-label="Rating">'+[1,2,3,4,5].map(n=>'<button data-r="'+n+'" aria-label="'+n+' stars" class="'+(n<=d.r?'on':'')+'">★</button>').join('')+'</div>'+
 '<label class="fld">A line I want to remember<input id="fq" maxlength="400" placeholder="Copy a sentence that stayed with you"></label><label class="fld">My review and thoughts<textarea id="fn" placeholder="What did you love, hate or argue with?"></textarea></label><div class="meta">'+[d.st?'Started '+esc(fmt(d.st)):'',d.d?'Finished '+esc(fmt(d.d)):''].filter(Boolean).join(' · ')+'</div></section>'+
 '<nav class="pnav"><button data-go="'+pv.id+'"><small>Previous</small><b>'+esc(pv.t)+'</b></button><button data-go="'+nx.id+'"><small>Next</small><b>'+esc(nx.t)+'</b></button></nav></div>';
 panel.querySelector('#fq').value=d.q||'';panel.querySelector('#fn').value=d.n||'';
 panel.querySelector('#fq').oninput=e=>{d.q=e.target.value;save()};
 panel.querySelector('#fn').oninput=e=>{d.n=e.target.value;save()};panel.querySelector('#fn').onchange=()=>trophies();
 const pn=panel.querySelector('#pn'),pr=panel.querySelector('#pr');
 if(pn){const live=v=>{const x=Math.max(0,Math.min(b.p,+v||0));panel.querySelector('#ppc').textContent=Math.round(x/b.p*100)+'%';panel.querySelector('.ppg .mbar i').style.width=(x/b.p*100)+'%'};
  pr.oninput=()=>{pn.value=pr.value;live(pr.value)};pr.onchange=()=>setPage(id,pr.value);
  pn.oninput=()=>{pr.value=pn.value;live(pn.value)};pn.onchange=()=>setPage(id,pn.value)}
 panel.scrollTop=top}
const revealed=new Set();
panel.onclick=e=>{const t=e.target.closest('button');if(!t||!cur)return;const id=cur;
 if(t.hasAttribute('data-close'))back();
 else if(t.hasAttribute('data-fs'))toggleFs();
 else if(t.dataset.s!==undefined)setStatus(id,+t.dataset.s);
 else if(t.dataset.r){const d=get(id),v=+t.dataset.r;d.r=d.r===v?0:v;save();paint(id);stats();renderSheet(id,true)}
 else if(t.dataset.add){setPage(id,(get(id).p||0)+ +t.dataset.add)}
 else if(t.dataset.go){history.replaceState({app:1},'','#book-'+t.dataset.go);route();panel.scrollTop=0}
 else if(t.hasAttribute('data-ses')){SS.id=id;go('session')}
 else if(t.hasAttribute('data-rv')){revealed.add(id);panel.querySelector('.story').classList.remove('hid')}};
$('sheet').querySelector('[data-close]').onclick=()=>back();

/* ---------- routing: #book-2-1 and #session, so the back button closes them ---------- */
function openBook(id){go('book-'+id)}
function go(h){if(location.hash==='#'+h)return route();history.pushState({app:1},'','#'+h);route()}
function back(){if(history.state&&history.state.app)history.back();else{history.replaceState(null,'',location.pathname+location.search);route()}}
function route(){const h=location.hash.slice(1),m=h.match(/^book-(\d+-\d+)$/);
 if(m&&byId[m[1]]){const was=cur;cur=m[1];renderSheet(cur);$('sheet').hidden=false;if(!was)setTimeout(()=>panel.querySelector('[data-close]')?.focus({preventScroll:true}),50)}
 else if(cur){cur=null;$('sheet').hidden=true}
 if(h==='session')showSession();else hideSession();
 document.body.classList.toggle('lock',!!cur||h==='session')}
window.addEventListener('popstate',route);window.addEventListener('hashchange',route);

/* ---------- reading session ---------- */
const SS={run:false,t0:0,acc:0,id:null,iv:0,open:false,fsMine:false,saved:false};
const ssky=FX.Sky($('ssky'),{density:2400,shoot:[1400,2600],dust:true,alwaysNight:true,dustSpeed:.6});
const el=()=>SS.acc+(SS.run?Date.now()-SS.t0:0);
function tick(){const s=Math.floor(el()/1000),h=Math.floor(s/3600),m=Math.floor(s/60)%60,x=s%60;$('tm').textContent=(h?h+':'+pad(m):pad(m))+':'+pad(x)}
function showSession(){if(SS.open)return;SS.open=true;SS.saved=false;
 const rd=B.filter(b=>get(b.id).s===1),rest=B.filter(b=>get(b.id).s!==1);
 if(!SS.id||!byId[SS.id])SS.id=(rd[0]||B.find(b=>get(b.id).s===0)||B[0]).id;
 const o=b=>'<option value="'+b.id+'"'+(b.id===SS.id?' selected':'')+'>'+esc(b.t)+' · '+esc(b.a)+'</option>';
 $('sbook').innerHTML=(rd.length?'<optgroup label="Reading now">'+rd.map(o).join('')+'</optgroup>':'')+'<optgroup label="'+(rd.length?'Everything else':'All books')+'">'+rest.map(o).join('')+'</optgroup>';
 $('session').hidden=false;$('sfin').classList.add('hide');$('sc').classList.remove('hide');tick();
 $('sh2').textContent='Phone face down. Just you and the book.';
 if(C.sesFs!==false&&canFs&&!fsEl()){try{const r=document.documentElement,p=(r.requestFullscreen||r.webkitRequestFullscreen).call(r);SS.fsMine=true;p?.catch?.(()=>{SS.fsMine=false})}catch(e){SS.fsMine=false}}
 setTimeout(()=>$('sgo').focus(),60)}
function hideSession(){if(!SS.open)return;SS.open=false;
 if(el()>=60000&&!SS.saved)saveSession(null,true);
 pause();SS.acc=0;tick();FX.Amb.stop();setAmb('off');$('session').hidden=true;
 if(SS.fsMine&&fsEl())(document.exitFullscreen||document.webkitExitFullscreen).call(document);SS.fsMine=false}
function pause(){if(SS.run){SS.acc+=Date.now()-SS.t0;SS.run=false;clearInterval(SS.iv)}$('tm').classList.remove('run');$('sgo').innerHTML='<svg class="i fi"><use href="#i-play"/></svg><span>'+(SS.acc?'Resume':'Start')+'</span>'}
let qt=0;
$('sgo').onclick=()=>{if(SS.run){pause();$('sh2').textContent='Paused. The stars will wait.';return}
 SS.id=$('sbook').value;const b=byId[SS.id];if(get(SS.id).s===0)setStatus(SS.id,1);
 SS.run=true;SS.t0=Date.now();SS.iv=setInterval(()=>{tick();if(++qt%90===0){const[q,a]=QUOTES[Math.random()*QUOTES.length|0];$('sh2').textContent='“'+q+'” · '+a.split(',')[0]}},500);
 $('tm').classList.add('run');$('sgo').innerHTML='<svg class="i fi"><use href="#i-pause"/></svg><span>Pause</span>';$('sh2').textContent='Reading '+b.t+'…';$('sfin').classList.add('hide')};
$('send').onclick=()=>{pause();if(el()<15000){toast('Too short to log','Read a little longer, then press Finish.','⧗');return}
 SS.id=$('sbook').value;$('spage').value=get(SS.id).p||0;$('spage').max=byId[SS.id].p;$('sfin').classList.remove('hide');$('sc').classList.add('hide');$('spage').focus();$('spage').select?.()};
$('ssave').onclick=()=>{saveSession(+$('spage').value,false);back()};
$('spage').onkeydown=e=>{if(e.key==='Enter')$('ssave').click()};
$('sclose').onclick=()=>back();
function saveSession(page,auto){const ms=el(),mins=Math.max(1,Math.round(ms/60000)),id=SS.id||$('sbook').value,h=new Date().getHours();SS.saved=true;
 track(()=>{day().m=(day().m||0)+mins;if(h>=22||h<4)C.owl=1;if(mins>=60)C.mara=1});
 if(page!==null&&!isNaN(page))setPage(id,page);
 SS.acc=0;SS.run=false;toast(auto?'Session saved':'Session logged',mins+' minute'+(mins>1?'s':'')+' with '+byId[id].t+'.','⧗')}
function setAmb(k){$('amb').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.a===k))}
$('amb').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.a;if(FX.Amb.play(k))setAmb(k);else toast('No sound here','This browser blocked audio.','♪')};
$('ses').onclick=()=>go('session');

/* ---------- library controls ---------- */
['All',...LAB].forEach((l,i)=>{const b=document.createElement('button');b.className='f'+(i===0?' on':'');
 b.onclick=()=>{filter=i-1;[...fl.children].forEach((x,j)=>x.classList.toggle('on',j===i));paintAll();stats()};fl.appendChild(b)});
$('q').oninput=e=>{q=e.target.value.trim().toLowerCase();if(q)[...list.children].forEach(x=>x.classList.remove('c'));paintAll();stats()};
$('sur').onclick=()=>{let p=B.filter(b=>get(b.id).s===0);if(!p.length)p=B.filter(b=>get(b.id).s===1);if(!p.length)p=B;const b=p[Math.random()*p.length|0];
 const c=$('b'+b.id);filter=-1;q='';$('q').value='';[...fl.children].forEach((x,j)=>x.classList.toggle('on',j===0));paintAll();stats();
 c.closest('.stage').classList.remove('c');c.classList.add('in');c.scrollIntoView({behavior:FX.calm?'auto':'smooth',block:'center'});c.classList.add('flash');setTimeout(()=>c.classList.remove('flash'),1800);FX.burst(c.querySelector('.cover'),14)};

/* ---------- theme, full screen, install ---------- */
const root=document.documentElement,mq=matchMedia('(prefers-color-scheme: dark)');
try{const t=localStorage.getItem('classics-theme');if(t)root.dataset.theme=t}catch(e){}
const isDark=()=>root.dataset.theme?root.dataset.theme==='dark':mq.matches;
const sky=FX.Sky($('sky'),{density:7000,shoot:[3500,6000],dust:true,fixed:true,dim:.8,dustSpeed:.8});
const hsky=FX.Sky($('hsky'),{density:2600,shoot:[2000,3500],alwaysNight:true,band:.9});
function themeFx(){const d=isDark();sky.setMode(d?'night':'day');document.querySelector('meta[name=theme-color]').content=d?'#0c1222':'#f4ecdd'}
mq.addEventListener?.('change',themeFx);
$('th').onclick=()=>{const n=isDark()?'light':'dark';root.dataset.theme=n;try{localStorage.setItem('classics-theme',n)}catch(e){}themeFx()};
const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
const canFs=!!(root.requestFullscreen||root.webkitRequestFullscreen);
function toggleFs(){if(!canFs){installHelp(true);return}
 if(fsEl())(document.exitFullscreen||document.webkitExitFullscreen).call(document);
 else{try{const p=(root.requestFullscreen||root.webkitRequestFullscreen).call(root,{navigationUI:'hide'});p?.catch?.(()=>toast('Full screen was blocked','Try the F key or your browser menu.','⛶'))}catch(e){}}}
function fsIcon(){const on=!!fsEl();document.querySelectorAll('#fs use,[data-fs] use').forEach(u=>u.setAttribute('href',on?'#i-exit':'#i-full'));$('fs').querySelector('.lab').textContent=on?'Exit full screen':'Full screen'}
document.addEventListener('fullscreenchange',fsIcon);document.addEventListener('webkitfullscreenchange',fsIcon);
$('fs').onclick=toggleFs;
const standalone=matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true;
let deferred=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;$('inst').hidden=false});
window.addEventListener('appinstalled',()=>{$('inst').hidden=true;toast('Installed','Open My Classics Journey from your home screen or dock.','✓')});
if(standalone){$('inst').hidden=true;navigator.storage?.persist?.()}
$('inst').onclick=async()=>{if(deferred){deferred.prompt();try{await deferred.userChoice}catch(e){}deferred=null}else installHelp()};
$('inst2').onclick=()=>installHelp();
function installHelp(fsOnly){const ua=navigator.userAgent,ios=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),and=/Android/.test(ua),file=location.protocol==='file:';
 const steps={ios:['iPhone or iPad','Open this page in Safari.','Tap the Share button (the square with an arrow).','Choose <b>Add to Home Screen</b>, then <b>Add</b>.','Open it from the new icon: it runs full screen, with no browser bars, and works offline.'],
  and:['Android','Open this page in Chrome.','Tap the <b>⋮</b> menu.','Choose <b>Install app</b> or <b>Add to Home screen</b>.','It opens full screen like any other app.'],
  pc:['Computer','In Chrome or Edge, click the install icon at the right end of the address bar, or open the menu and choose <b>Install</b> (Edge: Apps, then Install this site as an app).','In Safari on a Mac, choose <b>File, Add to Dock</b>.','Press <b>F</b> or the Full screen button at any time for a true full-screen view.']};
 const order=ios?['ios','and','pc']:and?['and','ios','pc']:['pc','ios','and'];
 dialog('<h3>'+(fsOnly?'Full screen on this device':'Put it on your phone')+'</h3>'+(fsOnly?'<p>This browser cannot switch a web page to full screen. Install it to your home screen instead: it then opens full screen, like an app.</p>':'<p>Install My Classics Journey as an app: its own icon, full screen, and it works offline. Your progress stays on each device; use Export and Import to move it.</p>')+
  (file?'<p style="background:var(--bg);padding:12px;border-radius:12px"><b>One step first:</b> this page is open as a file on this computer, and phones can only install pages from a web address. Put this folder online (GitHub Pages and Netlify are free), open that address on your phone, then follow the steps below.</p>':'')+
  order.map(k=>{const s=steps[k];return '<h4 style="margin:16px 0 4px;font:700 1rem var(--disp)">'+s[0]+'</h4><ol>'+s.slice(1).map(x=>'<li>'+x+'</li>').join('')+'</ol>'}).join('')+
  '<div class="row">'+(deferred?'<button class="btn p" id="dInst">Install now</button>':'')+'<button class="btn" data-x>Close</button></div>',c=>{const b=c.querySelector('#dInst');if(b)b.onclick=()=>{dlg.close();$('inst').click()}})}
if('serviceWorker' in navigator&&(location.protocol==='https:'||/^(localhost|127\.0\.0\.1)$/.test(location.hostname)))navigator.serviceWorker.register('sw.js').catch(()=>{});

/* ---------- settings, backup ---------- */
function settings(){let armed=false;
 dialog('<h3>Settings</h3><label class="sw">Daily page goal <input type="number" id="sg1" min="1" max="500" value="'+C.goal+'"></label>'+
  '<label class="sw"><span>Spoiler shield<br><small style="font-weight:400;color:var(--mute)">Blur the story of books you have not started until you tap.</small></span><input type="checkbox" id="sg2"'+(C.shield?' checked':'')+'></label>'+
  '<label class="sw"><span>Calm mode<br><small style="font-weight:400;color:var(--mute)">Stop falling stars and other motion.</small></span><input type="checkbox" id="sg3"'+(C.calm?' checked':'')+'></label>'+
  '<label class="sw"><span>Full screen for reading sessions</span><input type="checkbox" id="sg4"'+(C.sesFs!==false?' checked':'')+'></label>'+
  '<div class="row" style="justify-content:space-between"><button class="btn" id="sg5" style="color:#c0392b">Erase everything</button><button class="btn p" data-x>Done</button></div>',c=>{
  c.querySelector('#sg1').onchange=e=>{C.goal=Math.max(1,Math.min(500,Math.round(+e.target.value)||20));save();refresh()};
  c.querySelector('#sg2').onchange=e=>{C.shield=e.target.checked;document.body.classList.toggle('shield',C.shield);save()};
  c.querySelector('#sg3').onchange=e=>{C.calm=e.target.checked;FX.setCalm(C.calm);save()};
  c.querySelector('#sg4').onchange=e=>{C.sesFs=e.target.checked;save()};
  c.querySelector('#sg5').onclick=e=>{if(!armed){armed=true;e.target.textContent='Tap again to erase all progress';return}
   try{[KEY,LKEY,CKEY].forEach(k=>localStorage.removeItem(k))}catch(x){}location.reload()}})}
$('set').onclick=$('set2').onclick=()=>settings();
$('exp').onclick=()=>{const data={app:'classics-journey',v:2,exported:new Date().toISOString(),books:S,log:L,cfg:C};
 const u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='classics-journey-'+dk()+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);$('msg').textContent='Backup saved as '+a.download+'.'};
$('imp').onclick=()=>$('file').click();
$('file').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();
 r.onload=()=>{try{const o=JSON.parse(r.result);if(!o||typeof o!=='object')throw 0;
  if(o.books&&typeof o.books==='object'){S=o.books;L=o.log&&o.log.days?o.log:{days:{}};C=Object.assign(C,o.cfg||{})}else S=o;
  save();location.reload()}catch(x){$('msg').textContent='Could not read that file. Pick a backup exported from this page.'}};r.readAsText(f)};

/* ---------- keys, sticky bar, start ---------- */
document.addEventListener('keydown',e=>{const typing=/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
 if(e.key==='/'&&!typing){e.preventDefault();$('q').focus()}
 else if((e.key==='f'||e.key==='F')&&!typing&&!e.metaKey&&!e.ctrlKey){e.preventDefault();toggleFs()}
 else if(e.key==='Escape'&&!dlg.open&&(cur||SS.open)&&!fsEl()){back()}
 else if(cur&&!typing&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){const i=B.indexOf(byId[cur]),n=B[(i+(e.key==='ArrowRight'?1:-1)+N)%N];history.replaceState({app:1},'','#book-'+n.id);route();panel.scrollTop=0}});
if('IntersectionObserver' in window)new IntersectionObserver(e=>$('bar').classList.toggle('on',!e[0].isIntersecting),{threshold:0,rootMargin:'-80px 0px 0px'}).observe($('top'));
document.body.classList.toggle('shield',!!C.shield);
FX.setCalm(C.calm);themeFx();
paintAll();stats();dash();sugg();heat();trophies();fsIcon();route();FX.start();
document.addEventListener('visibilitychange',()=>{if(!document.hidden){dash();heat()}});
}
