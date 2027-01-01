// ===== 진행 =====
const APP=!!window.AndroidApp; // 안드로이드 앱 안에서 도는 중
const $=i=>document.getElementById(i),now=()=>performance.now();
const cv=$('cv'),c=cv.getContext('2d'),v=$('v');
let W=1280,H=720,stream=null,mode='home',who='two',swap=false,touch=false,raf=0,prevT=0,G=null,cur=0,checked=false,mt=0,btns=[],camGen=0;
// 화면에 보이는 이름: 앱이나 페이지가 알려 준다
const NAMES=(()=>{try{return window.AndroidApp?.names?JSON.parse(AndroidApp.names()):window.NAMES||{}}catch{return{}}})();
const INFO={big:{name:NAMES.big||'누나',col:'#f2557d',rgb:[255,120,160]},small:{name:NAMES.small||'동생',col:'#16a3b1',rgb:[70,225,235]}};
const store={get(k,d){try{return JSON.parse(localStorage.getItem('shake-'+k))??d}catch{return d}},set(k,x){try{localStorage.setItem('shake-'+k,JSON.stringify(x))}catch{}}};
who=store.get('who','two');if(!['two','big','small'].includes(who))who='two';swap=store.get('swap',false);Mo.sens=store.get('sens',1);
let parts=[],pops=[];
// 스티커: 별 3개마다 하나씩 열린다
const ST=[c=>Art.pal(c,'big',0,8,38,1),c=>Art.fruit(c,'melon',0,0,38),c=>Art.pal(c,'small',0,4,40,1),c=>Art.car(c,'big',0,14,38),c=>Art.dino(c,0,0,42),c=>Art.octo(c,0,0,40),c=>Art.rocket(c,'big',0,-4,36,.5),c=>Art.bear(c,0,-8,38,true),c=>Art.cookie(c,0,0,36),c=>Art.cat(c,-6,0,42),c=>Art.ufo(c,0,8,40),c=>Art.fish(c,0,0,38),c=>Art.hog(c,0,-4,34),c=>Art.scoop(c,0,-14,34,'딸기',1),c=>Art.bird(c,'small',0,0,40,.6),c=>Art.moon(c,0,0,38),c=>Art.turtle(c,4,0,40),c=>Art.balloon(c,0,-12,34,'rainbow'),c=>Art.dog(c,0,0,40),c=>Art.mole(c,0,-2,36,false,'#f2557d'),c=>Art.cake(c,0,6,34),c=>Art.bee(c,0,6,40),c=>Art.poop(c,0,0,36,0,'#ffc928'),c=>Art.chest(c,0,6,36,true)];
const gotN=()=>Math.min(ST.length,Math.floor(store.get('stars',0)/3));
// 가장 크게 움직인 순간 한 장 (저장하지 않고 결과 화면에만 보여 준다)
const shot=document.createElement('canvas');shot.width=640;shot.height=360;
function snap(){const x=shot.getContext('2d'),s=Math.max(640/v.videoWidth,360/v.videoHeight),w=v.videoWidth*s,h=v.videoHeight*s;x.save();x.translate(640,0);x.scale(-1,1);x.drawImage(v,(640-w)/2,(360-h)/2,w,h);x.restore();G.shot=1}
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function burst(x,y,col,n){if(calm)n=Math.ceil(n/3);for(let i=0;i<n&&parts.length<260;i++){const a=rnd(0,TAU),s=rnd(80,520);parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-160,r:rnd(5,14),col,t:rnd(.4,.9)})}}
function pop(x,y,s,col='#ffd23f'){pops.push({x:Math.min(W-90,Math.max(90,x)),y:Math.max(H*.2,y),s,col,t:0})}
function good(p,x,y,n,snd,word){p.score+=n;p.combo++;p.hop=1;if(snd)Snd.s(snd,p.combo-1);pop(x,y,word||(p.combo%5===0?p.combo+'번 연속!':'+'+n))}
function miss(p,x,y,s){p.combo=0;Snd.s('oops');pop(x,y,s,'#ff9c9c')}

function fit(){const w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight,r=Math.min(devicePixelRatio||1,1.5);cv.width=Math.round(w*r);cv.height=Math.round(h*r);const s=720/Math.min(w,h),oW=W,oH=H;W=w*s;H=h*s;Mo.size(W,H);scale=cv.width/W;if(G&&(Math.abs(W-oW)>2||Math.abs(H-oH)>2)&&(mode==='play'||mode==='how'||mode==='five'))begin(cur)}
let scale=1;addEventListener('resize',()=>{if(mode==='home')hero();else fit()});

async function camera(){const g=++camGen;if(stream?.getVideoTracks()[0]?.readyState==='live'){await v.play().catch(()=>{});return}
  if(!navigator.mediaDevices?.getUserMedia)throw Object.assign(Error(),{name:'NoCamera'});
  const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30}}});
  if(g!==camGen){s.getTracks().forEach(t=>t.stop());return}stream=s;v.srcObject=s;await v.play()}
function camOff(){camGen++;stream?.getTracks().forEach(t=>t.stop());stream=null;v.srcObject=null}

async function open(i){cur=i;Snd.init();Snd.s('ui');$('home').hidden=true;$('play').hidden=false;$('msg').hidden=true;mode='wait';v.hidden=touch;fit();loop();
  if(!APP)try{document.documentElement.requestFullscreen?.().catch(()=>{})}catch{}try{navigator.wakeLock?.request('screen').catch(()=>{})}catch{}
  if(!touch)try{await camera()}catch(e){if(mode!=='wait')return;$('msgT').textContent=e.name==='NotAllowedError'?APP?'카메라를 쓸 수 없어요. 카메라를 허용해 주세요. 물어보는 창이 안 나오면 태블릿 설정의 앱 권한에서 카메라를 켜 주세요.':'카메라를 쓸 수 없어요. 카메라를 허용해 주세요. 클로드 앱 안에서는 카메라가 안 켜지니, 크롬에서 열어 주세요.':e.name==='NotFoundError'||e.name==='NoCamera'?'이 기기에서 카메라를 찾지 못했어요.':'카메라를 켜지 못했어요. 다른 앱이 카메라를 쓰고 있으면 닫고 다시 해 주세요.';$('msg').hidden=false;bar();return}
  if(mode!=='wait')return;checked||touch?begin(cur):check()}
function players(){const a=who==='two'?(swap?['small','big']:['big','small']):[who];return a.map((w,i)=>({who:w,i,x0:W/a.length*i,x1:W/a.length*(i+1),L:LV[w],...INFO[w],score:0,combo:0,hop:0,wave:0}))}
function check(){mode='check';mt=0;G={ps:players(),t:0};Mo.clear();Snd.say(who==='two'?'둘이 나란히 서서 손을 흔들어 보세요!':'손을 흔들어 보세요!');bar()}
function begin(i){cur=i;const def=GAMES[i];G={def,t:0,max:0,ps:players(),sm:0,sT:0};parts=[];pops=[];def.init();mode='how';mt=0;Snd.stop();Snd.say(def.how);bar()}
function finish(){Snd.stop();mode='end';mt=0;G.sum=G.ps.reduce((s,p)=>s+p.score,0);const q=G.sum/Math.max(1,G.max);G.stars=q>.58?3:q>.28?2:1;const k=G.def.id+'-'+who,b=store.get(k,0);G.best=G.sum>b;G.rec=Math.max(b,G.sum);store.set(k,G.rec);const g0=gotN();store.set('stars',store.get('stars',0)+G.stars);G.newS=gotN()>g0?gotN()-1:-1;if(G.def.art){const x=shot.getContext('2d');x.save();x.setTransform(640/W,0,0,360/H,0,0);G.def.art(x);x.restore();G.shot=2}G.e0=G.shot?2.6:0;if(G.shot)Snd.s('tick');Snd.s('win');setTimeout(()=>{if(mode==='end')Snd.say(G.stars===3?'우와, 최고예요!':'참 잘했어요!')},700);
  const r=unit()*1.25;const by=s=>Math.min(H*.6,sy(G.ps.length>1?G.ps[s]:G.ps[0],.3));btns=[{x:W*.15,y:by(0),r,s:'한 번 더',col:'#ff8fab',q:0,f:()=>begin(cur)},{x:W*.85,y:by(1),r,s:'다음 놀이',col:'#5fd0d9',q:0,f:()=>begin((cur+1)%GAMES.length)}];bar()}
function home(){mode='home';cancelAnimationFrame(raf);Snd.stop();try{speechSynthesis.cancel()}catch{}camOff();$('play').hidden=true;$('home').hidden=false;if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});ui();hero();try{window.AndroidApp?.atHome?.()}catch{}}
function bar(){$('bSwap').hidden=mode!=='check'||who!=='two';$('bSens').hidden=$('bSkip').hidden=mode!=='check';$('bSens').textContent='알아보기: '+({'0.7':'살짝만 움직여도',1:'보통','1.5':'크게 움직일 때만'}[Mo.sens])}

function loop(){cancelAnimationFrame(raf);prevT=now();const f=()=>{raf=requestAnimationFrame(f);const t=now(),dt=Math.min(.06,(t-prevT)/1000);prevT=t;if(mode==='home')return;if(!touch&&stream)Mo.see(v,t);step(dt);draw()};f()}
function step(dt){mt+=dt;
  for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=900*dt;p.t-=dt}parts=parts.filter(p=>p.t>0);for(const p of pops)p.t+=dt;pops=pops.filter(p=>p.t<.95);
  if(G?.ps)for(const p of G.ps)p.hop=Math.max(0,p.hop-dt*2.6);
  if(mode==='check'){for(const p of G.ps){if(p.wave<1&&mt>1){p.wave=Mo.hit(inX(p,.5),H*.5,(p.x1-p.x0)*.3,now())||Mo.move(p.i,who!=='two')>.012?Math.min(1,p.wave+dt/1.1):Math.max(0,p.wave-dt*.15);if(p.wave>=1){Snd.s('star',p.i*3);burst(inX(p,.5),H*.5,p.col,30)}}}
    if(G.ps.every(p=>p.wave>=1)){G.t+=dt;if(G.t>1.1){checked=true;begin(cur)}}}
  else if(mode==='how'){if(mt>4){mode='five';mt=0;G.f=[-9,-9];Snd.say(G.ps.length>1?'둘이 같이 하이파이브!':'하이파이브!')}}
  else if(mode==='five'){const two=G.ps.length>1,R=unit()*1.7;G.ps.forEach((p,i)=>{if(mt>.5&&(Mo.hit(W/2+(two?(i?1:-1)*R*.65:0),H*.5,R*.85,now())||touch&&Mo.hit(W/2,H*.5,R,now())))G.f[i]=mt});if(G.ps.every((p,i)=>mt-G.f[i]<1.3)||mt>8){if(mt<=8){Snd.s('clap');burst(W/2,H*.5,'#ffd23f',50);pop(W/2,H*.4,'짝!')}start()}}
  else if(mode==='play'){G.t+=dt;G.def.step(dt);if(!touch&&stream&&v.videoWidth&&G.t>3&&!G.def.art){const m=Mo.amt[0]+Mo.amt[1];if(m>G.sm*1.12&&G.t-G.sT>.8){G.sm=m;G.sT=G.t;snap()}}if(G.t>=G.def.dur)finish()}
  else if(mode==='end'){const et=mt-G.e0;if(et<2.4&&Math.random()<dt*9)burst(rnd(0,W),rnd(0,H*.4),pick(['#f2557d','#16a3b1','#ffd23f','#fff']),9);
    if(et>2.8)for(const b of btns){b.q=Math.max(0,Mo.hit(b.x,b.y,b.r*.9,now())?b.q+dt/1.3:b.q-dt*.9);if(b.q>=1){Snd.s('ui');b.f();break}}}}
function start(){mode='play';mt=0;Mo.clear();Snd.say('시작!');Snd.s('go');Snd.play(G.def.bpm)}
function back(){ // 카메라 없이 할 때 배경
  c.fillStyle='#8fd9f2';c.fillRect(0,0,W,H);Art.cloud(c,W*.2,H*.2,70);Art.cloud(c,W*.72,H*.16,90);c.fillStyle='#7ccc6a';c.beginPath();c.ellipse(W*.25,H*1.05,W*.5,H*.3,0,0,TAU);c.fill();c.fillStyle='#62b95f';c.beginPath();c.ellipse(W*.8,H*1.08,W*.5,H*.3,0,0,TAU);c.fill()}
function panel(x,y,w,h,f='#fff8e3'){c.fillStyle=f;c.strokeStyle=INK;c.lineWidth=7;c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,34);c.fill();c.stroke()}
function tx(s,x,y,size,max,fill=INK,line=null){c.font=size+'px Jua,"Noto Sans KR",sans-serif';const m=c.measureText(s).width;Art.text(c,s,x,y,m>max?size*max/m:size,fill,line)}
function draw(){const t=now();c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,W,H);if(touch||!stream)back();if(!G||mode==='wait'){if(mode==='wait')tx('카메라를 켜고 있어요',W/2,H/2,44,W*.9,'#fff',INK);return}
  const two=G.ps.length>1,u=unit();Mo.paint(c,G.ps.map(p=>p.rgb),t);
  if(two&&mode!=='end'&&mode!=='how'){c.setLineDash([18,18]);c.strokeStyle='#ffffffcc';c.lineWidth=6;c.beginPath();c.moveTo(W/2,mode==='play'?H*.14:0);c.lineTo(W/2,H);c.stroke();c.setLineDash([])}
  if(mode==='check'){tx(two?'화면 속 내 자리에서 손을 흔들어요':'손을 흔들어요',W/2,H*.1,54,W*.94,'#fff',INK);for(const p of G.ps){const x=inX(p,.5),R=Math.min((p.x1-p.x0)*.27,H*.25);c.lineCap='round';for(const[col,lw,q]of[[INK,34,1],['#ffffff99',22,1],[p.col,22,p.wave]]){if(!q)continue;c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.arc(x,H*.5,R,-Math.PI/2,-Math.PI/2+TAU*q);c.stroke()}tx(p.wave>=1?'좋아!':p.name,x,H*.5,70,R*1.7,p.wave>=1?'#ffd23f':'#fff',INK);Art.pal(c,p.who,x+R*.95,H*.5+R*.8,54,p.wave>=1?1:.5+.5*Math.sin(t/160))}
    if(mt>9&&G.ps.some(p=>p.wave<.3))tx('잘 안 되면 불을 켜고 조금 앞으로 와요',W/2,H*.82,36,W*.9,'#fff',INK)}
  if(mode==='play'){c.save();G.def.draw(c);c.restore()}
  for(const p of parts){c.globalAlpha=Math.min(1,p.t*3);c.fillStyle=p.col;c.beginPath();c.arc(p.x,p.y,p.r,0,TAU);c.fill()}c.globalAlpha=1;
  for(const p of pops){const k=Math.min(1,p.t*7);c.globalAlpha=Math.min(1,(.95-p.t)*4);Art.text(c,p.s,p.x,p.y-p.t*70,u*.85*(.5+k*.5),p.col);c.globalAlpha=1}
  if(mode==='play'||mode==='five'){for(const p of G.ps){const right=p.i===1,x=right?W-58:58;Art.pal(c,p.who,x,74,46,p.hop,p.hop*12);Art.text(c,p.name+' '+p.score,right?x-52:x+52,64,42,'#fff',p.col,right?'right':'left')}
    if(mode==='play'){const w=W*.24,q=Math.max(0,1-G.t/G.def.dur);c.fillStyle=INK;c.beginPath();c.roundRect(W/2-w/2-6,24,w+12,34,17);c.fill();c.fillStyle=q<.2?'#ff5d6c':'#ffd23f';c.beginPath();c.roundRect(W/2-w/2,30,Math.max(22,w*q),22,11);c.fill()}
    else{const k=1+.05*Math.sin(mt*7);Art.palm(c,W/2,H*.5,u*1.75*k,G.f.every((f,i)=>i>=G.ps.length||mt-f<1.3)?'#ffd23f':G.f.some(f=>mt-f<1.3)?'#ffe9a0':'#fff');tx(two?'둘이 같이 손바닥을 짝!':'손바닥을 짝!',W/2,H*.83,50,W*.9,'#fff',INK)}}
  if(mode==='how'){const w=Math.min(W*.9,860);panel(W/2,H*.5,w,H*.74>560?560:H*.74);c.save();c.translate(W/2-170,H*.5-225);Art.card(c,G.def.id,340,220);c.restore();tx(G.def.name,W/2,H*.5+38,70,w*.9);tx(G.def.how,W/2,H*.5+116,42,w*.92);tx(G.ps.length>1||G.def.id!=='beat'?G.def.trap.replace('누나',INFO.big.name).replace('동생',INFO.small.name):'큰 별은 점수가 더 많아요',W/2,H*.5+176,34,w*.92,'#a3264a')}
  if(mode==='end'&&mt<G.e0){const k=Math.min(1,mt*4),pw=Math.min(W*.62,H*.95);c.fillStyle='rgba(61,42,74,.55)';c.fillRect(0,0,W,H);c.save();c.translate(W/2,H*.47);c.rotate(-.05);c.scale(1.5-.5*k,1.5-.5*k);c.fillStyle='#fff';c.strokeStyle=INK;c.lineWidth=6;c.beginPath();c.roundRect(-pw/2-20,-pw*.28-20,pw+40,pw*.5625+110,14);c.fill();c.stroke();c.drawImage(shot,-pw/2,-pw*.28,pw,pw*.5625);tx(G.shot===2?'우리가 그린 그림!':'최고의 순간!',0,pw*.283+44,50,pw);c.restore();if(mt<.25){c.fillStyle=`rgba(255,255,255,${1-mt*4})`;c.fillRect(0,0,W,H)}}
  if(mode==='end'&&mt>=G.e0){const et=mt-G.e0,w=Math.min(W*.46,620);panel(W/2,H*.46,w,430);for(let i=0;i<3;i++){const on=i<G.stars,k=Math.min(1,Math.max(0,(et-.3-i*.35)*4));Art.star(c,W/2+(i-1)*w*.27,H*.46-120-(i===1?18:0),58*(on?k:1)||1,on?'#ffd23f':'#e5d9c0',0,on)}
    tx(two?'둘이 합쳐 '+G.sum+'점!':G.sum+'점!',W/2,H*.46-14,64,w*.9);tx(G.best?'새 기록이에요!':'최고 기록 '+G.rec+'점',W/2,H*.46+42,32,w*.9,'#a3264a');
    G.ps.forEach((p,i)=>{const x=W/2+(two?(i-.5)*w*.48:0);Art.pal(c,p.who,x-50,H*.46+134,64,1,calm?0:Math.abs(Math.sin(t/190+i))*16);tx(p.score+'점',x+50,H*.46+138,42,100,p.col)});
    for(const b of btns){c.globalAlpha=et>2.8?1:.6;c.fillStyle='#fff';c.strokeStyle=INK;c.lineWidth=8;c.beginPath();c.arc(b.x,b.y,b.r,0,TAU);c.fill();c.save();c.clip();c.fillStyle=b.col;c.fillRect(b.x-b.r,b.y+b.r-2*b.r*b.q,2*b.r,2*b.r);c.restore();c.stroke();tx(b.s,b.x,b.y,44,b.r*1.75);c.globalAlpha=1}
    if(G.newS>=0){const y=H*.845;panel(W/2,y-4,560,100,'#ffd23f');c.save();c.translate(W/2-200,y-4);c.scale(.85,.85);ST[G.newS](c);c.restore();tx('새 스티커가 열렸어요!',W/2+50,y-4,38,400)}else tx('동그라미에 손을 대고 흔들면 골라져요',W/2,H*.83,36,W*.9,'#fff',INK)}}

// 손가락(또는 마우스)도 움직임으로 친다
let down=false;const poke=e=>{const r=cv.getBoundingClientRect();Mo.poke((e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height,46,now())};
cv.addEventListener('pointerdown',e=>{down=true;poke(e);if(mode==='end'&&mt>G.e0+.8){const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height,b=btns.find(b=>Math.hypot(b.x-x,b.y-y)<b.r);if(b){Snd.s('ui');b.f()}}});
cv.addEventListener('pointermove',e=>{if(down||e.pointerType==='touch')poke(e)});for(const k of['pointerup','pointercancel'])addEventListener(k,()=>down=false);

function ui(){document.querySelectorAll('[data-w]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.w===who))}
function hero(){const k=$('hc'),r=Math.min(devicePixelRatio||1,2),w=k.clientWidth,h=k.clientHeight;if(!w)return;k.width=w*r;k.height=h*r;const x=k.getContext('2d');x.setTransform(r,0,0,r,0,0);Art.scene(x,w,h,heroT);
  {const b=$('bc'),n=gotN(),W=b.clientWidth,k=W>700?12:6,z=W/k;b.style.height=z*Math.ceil(ST.length/k)+'px';b.width=W*r;b.height=z*Math.ceil(ST.length/k)*r;const q=b.getContext('2d');q.scale(r,r);ST.forEach((f,i)=>{q.save();q.translate((i%k+.5)*z,(Math.floor(i/k)+.5)*z);q.scale(z/112,z/112);q.fillStyle=i<n?'#ffe9a0':'#eadfc6';q.beginPath();q.arc(0,0,50,0,TAU);q.fill();if(i<n){q.scale(.86,.86);f(q)}else Art.text(q,'?',0,2,44,'#c9b894',null);q.restore()});const s=store.get('stars',0);$('bookT').textContent=n>=ST.length?'스티커를 모두 모았어요!':`지금까지 별 ${s}개, 스티커 ${n}개를 모았어요. 별 ${3-s%3}개를 더 모으면 새 스티커가 열려요.`}
  document.querySelectorAll('#cards canvas').forEach((e,i)=>{const w=e.clientWidth,h=e.clientHeight;e.width=w*r;e.height=h*r;const x=e.getContext('2d');x.setTransform(r,0,0,r,0,0);Art.card(x,GAMES[i].id,w,h)})}
let heroT=.4;setInterval(()=>{if(mode!=='home'||document.hidden||calm)return;heroT+=.05;const k=$('hc'),r=Math.min(devicePixelRatio||1,2);if(k.width)Art.scene(k.getContext('2d'),k.width/r,k.height/r,heroT)},50);
$('cards').innerHTML='<h2>몸 놀이</h2>'+GAMES.map((g,i)=>(g.grp&&!GAMES[i-1].grp?'<h2>보드게임</h2>':'')+`<button data-g="${i}"><canvas aria-hidden="true"></canvas><b>${g.name}</b><span>${g.sub}</span></button>`).join('');
document.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>open(+b.dataset.g));
document.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{who=b.dataset.w;checked=false;store.set('who',who);Snd.init();Snd.s('ui');ui()});
$('bHome').onclick=$('mHome').onclick=home;$('bSkip').onclick=()=>{checked=true;begin(cur)};
$('bSwap').onclick=()=>{swap=!swap;store.set('swap',swap);check()};
$('bSens').onclick=()=>{const a=[.7,1,1.5];Mo.sens=a[(a.indexOf(Mo.sens)+1)%3];store.set('sens',Mo.sens);bar()};
$('mRetry').onclick=()=>open(cur);$('mTouch').onclick=()=>{touch=true;open(cur)};
document.addEventListener('visibilitychange',()=>{if(mode==='home')return;if(document.hidden){Snd.stop();if(mode==='play'||mode==='five')begin(cur)}else if(!touch)camera().catch(()=>{})});
window.goBack=()=>mode==='home'?false:(home(),true); // 태블릿 뒤로 가기 단추
document.querySelectorAll('[data-w]').forEach(b=>{const i=INFO[b.dataset.w];if(i)b.textContent=i.name+' 혼자'});
ui();hero();try{window.AndroidApp?.ready?.()}catch{}
document.fonts?.ready.then(()=>hero());
