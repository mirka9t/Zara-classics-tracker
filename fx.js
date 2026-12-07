/* Visual and sound effects: starry skies with falling stars, celebration bursts, ambient sounds. */
const FX=(()=>{
const RM=matchMedia('(prefers-reduced-motion: reduce)');
let calm=false;
const skies=[];
function Sky(cv,o){
 const ctx=cv.getContext('2d'),S={cv,o,stars:[],shoot:[],dust:[],mode:o.mode||'night',vis:true,t0:performance.now(),next:0,last:0};
 const dpr=()=>Math.min(2,window.devicePixelRatio||1);
 function size(){const r=cv.getBoundingClientRect(),d=dpr();S.w=Math.max(1,r.width);S.h=Math.max(1,r.height);cv.width=S.w*d|0;cv.height=S.h*d|0;ctx.setTransform(d,0,0,d,0,0);
  const want=Math.round(S.w*S.h/(o.density||5200));
  while(S.stars.length<want)S.stars.push({x:Math.random(),y:Math.random()*(o.band||1),r:Math.random()<.08?1.6+Math.random():.4+Math.random()*1.1,p:Math.random()*6.3,s:.6+Math.random()*1.8,c:Math.random()<.2?'200,215,255':Math.random()<.3?'255,230,180':'255,255,255'});
  S.stars.length=want;
  const dn=o.dust?Math.round(S.w*S.h/60000)+8:0;
  while(S.dust.length<dn)S.dust.push(mote(true));S.dust.length=dn;
  draw(performance.now())}
 function mote(init){return{x:Math.random(),y:init?Math.random():(S.mode==='day'?1.05:-.05),r:.6+Math.random()*2.2,v:.004+Math.random()*.012,ph:Math.random()*6.3,a:.15+Math.random()*.45}}
 function spawn(big){if(!(S.w>1&&S.h>1))return;
  const fromLeft=Math.random()<.5,ang=(fromLeft?1:-1)*(.35+Math.random()*.35);
  S.shoot.push({x:fromLeft?Math.random()*S.w*.6:S.w*.4+Math.random()*S.w*.6,y:Math.random()*S.h*(big?.5:.35),vx:Math.sin(ang)*(big?.9:.7),vy:Math.cos(ang)*(big?.9:.7),len:(big?160:90)+Math.random()*90,life:0,max:big?1100:900+Math.random()*500,w:big?2.2:1.4})}
 function draw(now){
  const t=(now-S.t0)/1000,day=S.mode==='day';
  ctx.clearRect(0,0,S.w,S.h);
  if(!day||o.alwaysNight){for(const s of S.stars){const a=calm?.7:.35+.65*Math.abs(Math.sin(t*s.s*.6+s.p));
   ctx.fillStyle='rgba('+s.c+','+(a*(o.dim||1)).toFixed(3)+')';ctx.beginPath();ctx.arc(s.x*S.w,s.y*S.h,s.r,0,6.283);ctx.fill();
   if(s.r>1.6&&a>.8){ctx.fillStyle='rgba('+s.c+','+((a-.8)*1.2*(o.dim||1)).toFixed(3)+')';ctx.fillRect(s.x*S.w-s.r*3,s.y*S.h-.4,s.r*6,.8);ctx.fillRect(s.x*S.w-.4,s.y*S.h-s.r*3,.8,s.r*6)}}}
  for(const m of S.dust){const x=m.x*S.w+Math.sin(t*.5+m.ph)*14,y=m.y*S.h;
   const g=ctx.createRadialGradient(x,y,0,x,y,m.r*3);g.addColorStop(0,day?'rgba(214,160,70,'+m.a+')':'rgba(240,198,116,'+(m.a*.9)+')');g.addColorStop(1,'rgba(240,198,116,0)');
   ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,m.r*3,0,6.283);ctx.fill()}
  for(const s of S.shoot){const k=s.life/s.max,fade=k<.15?k/.15:1-(k-.15)/.85,hx=s.x+s.vx*s.life,hy=s.y+s.vy*s.life,n=Math.hypot(s.vx,s.vy),tx=hx-s.vx/n*s.len,ty=hy-s.vy/n*s.len;
   const g=ctx.createLinearGradient(hx,hy,tx,ty);const col=day?'181,112,28':'255,244,214';g.addColorStop(0,'rgba('+col+','+(.95*fade)+')');g.addColorStop(.3,'rgba('+(day?col:'240,198,116')+','+(.45*fade)+')');g.addColorStop(1,'rgba('+col+',0)');
   ctx.strokeStyle=g;ctx.lineWidth=s.w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(tx,ty);ctx.stroke();
   ctx.fillStyle='rgba(255,255,255,'+fade+')';ctx.beginPath();ctx.arc(hx,hy,s.w*1.1,0,6.283);ctx.fill()}}
 function step(now){
  const dt=Math.min(64,now-(S.last||now));S.last=now;
  if(!calm){
   if(o.shoot&&now>S.next&&(!(S.mode==='day')||o.alwaysNight)){spawn(false);S.next=now+o.shoot[0]+Math.random()*o.shoot[1]}
   for(const s of S.shoot)s.life+=dt;S.shoot=S.shoot.filter(s=>s.life<s.max);
   for(const m of S.dust){m.y+=(S.mode==='day'?-1:1)*m.v*dt/1000*(o.dustSpeed||1);if(m.y<-.06||m.y>1.06)Object.assign(m,mote(false))}}
  draw(now)}
 S.size=size;S.step=step;S.spawn=spawn;S.setMode=m=>{S.mode=m;draw(performance.now())};
 S.shower=n=>{if(calm)return;for(let i=0;i<n;i++)setTimeout(()=>spawn(true),i*140)};
 if('IntersectionObserver' in window){const io=new IntersectionObserver(e=>{S.vis=e[0].isIntersecting});io.observe(cv)}
 size();new ResizeObserver(size).observe(cv);
 skies.push(S);return S}
let raf=0,lastF=0;
function loop(now){raf=requestAnimationFrame(loop);if(document.hidden)return;if(now-lastF<30)return;lastF=now;for(const s of skies)if(s.vis&&s.cv.offsetParent!==null||s.vis&&s.o.fixed)s.step(now)}
function start(){if(!raf)raf=requestAnimationFrame(loop)}
function setCalm(c){calm=c||RM.matches;document.documentElement.classList.toggle('calm',calm);skies.forEach(s=>{s.shoot=[];s.step(performance.now())})}
RM.addEventListener?.('change',()=>setCalm(calm));

/* celebration burst of stars and paper from an element */
function burst(el,n=34){
 if(!el)return;el.animate?.([{transform:'scale(1)'},{transform:'scale(1.15) rotate(-4deg)'},{transform:'scale(1)'}],{duration:550,easing:'ease-out'});
 if(calm)return;const r=el.getBoundingClientRect(),b=document.createElement('div');b.className='cf';
 b.style.transform='translate('+(r.left+r.width/2)+'px,'+(r.top+r.height/3)+'px)';
 const cols=['#f0c674','#ffdf9e','#ff8a3d','#79d6a6','#9ec5ff','#ffffff','#f7a95a'];
 for(let i=0;i<n;i++){const p=document.createElement('i');if(i%3!==2)p.className='st';else p.style.borderRadius='2px';
  p.style.cssText+=';--x:'+(Math.random()*300-150)+'px;--y:'+(-70-Math.random()*170)+'px;background:'+cols[i%cols.length]+';animation-delay:'+(Math.random()*120|0)+'ms';b.appendChild(p)}
 document.body.appendChild(b);setTimeout(()=>b.remove(),1900)}

/* ambient sound, generated live: no audio files */
const Amb=(()=>{let ac=null,nodes=[],timer=0,kind='off';
 function noise(type){const len=ac.sampleRate*3,buf=ac.createBuffer(1,len,ac.sampleRate),d=buf.getChannelData(0);let last=0;
  for(let i=0;i<len;i++){const w=Math.random()*2-1;if(type==='brown'){last=(last+.02*w)/1.02;d[i]=last*3.5}else d[i]=w}
  const s=ac.createBufferSource();s.buffer=buf;s.loop=true;return s}
 function chain(src,...fx){let n=src;for(const f of fx){n.connect(f);n=f}n.connect(ac.destination);src.start();nodes.push(src,...fx)}
 function filt(type,f,q){const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;if(q)b.Q.value=q;return b}
 function gain(v){const g=ac.createGain();g.gain.value=v;return g}
 function lfo(target,rate,depth){const o=ac.createOscillator(),g=gain(depth);o.frequency.value=rate;o.connect(g);g.connect(target);o.start();nodes.push(o,g)}
 function stop(){clearTimeout(timer);nodes.forEach(n=>{try{n.stop?.()}catch(e){}try{n.disconnect()}catch(e){}});nodes=[];kind='off'}
 function play(k){stop();kind=k;if(k==='off')return true;
  try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume?.()}catch(e){return false}
  if(k==='rain'){const g=gain(.07);chain(noise('white'),filt('highpass',500),filt('lowpass',3200),g);lfo(g.gain,.13,.02);
   const g2=gain(.22);chain(noise('brown'),filt('lowpass',900),g2);
   const drip=()=>{if(kind!=='rain')return;const o=ac.createOscillator(),e=gain(0),t=ac.currentTime;o.frequency.value=1800+Math.random()*2200;o.connect(e);e.connect(ac.destination);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.02+Math.random()*.03,t+.004);e.gain.exponentialRampToValueAtTime(.0001,t+.06);o.start(t);o.stop(t+.08);timer=setTimeout(drip,40+Math.random()*260)};drip()}
  if(k==='fire'){const g=gain(.5);chain(noise('brown'),filt('lowpass',420),g);lfo(g.gain,.4,.12);
   const crack=()=>{if(kind!=='fire')return;const s=noise('white'),hp=filt('bandpass',1500+Math.random()*3000,2),e=gain(0),t=ac.currentTime,v=.06+Math.random()*.22;
    s.connect(hp);hp.connect(e);e.connect(ac.destination);e.gain.setValueAtTime(v,t);e.gain.exponentialRampToValueAtTime(.0001,t+.01+Math.random()*.04);s.start(t);s.stop(t+.08);
    timer=setTimeout(crack,Math.random()<.2?20+Math.random()*60:120+Math.random()*700)};crack()}
  if(k==='wind'){const bp=filt('bandpass',380,.8),g=gain(.55);chain(noise('brown'),bp,g);lfo(bp.frequency,.07,180);lfo(g.gain,.11,.25)}
  return true}
 return{play,stop,get kind(){return kind}}})();

return{Sky,start,setCalm,burst,Amb,get calm(){return calm}}})();
