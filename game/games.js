// ===== 놀이 다섯 가지 =====
// 사람마다 자기 쪽(p.x0~p.x1)에서만 논다. LV가 난이도 차이: 동생 쪽은 크고 느리고 함정이 없다.
const LV={big:{size:1,slow:1,rate:1,trap:true,win:.34,still:.4,grace:.9},small:{size:1.42,slow:1.6,rate:.62,trap:false,win:.7,still:.7,grace:1.4}};
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const inX=(p,f)=>p.x0+(p.x1-p.x0)*f; // 내 자리 안 가로 위치
// 손이 닿는 자리: a,b는 0~1. 아이가 움직인 범위 안에 과녁을 놓는다 (너무 좁아지지 않게 최소 크기를 둔다)
const grow=(r,min,lo,hi)=>{let[a,b]=r;const m=Math.max(0,min-(b-a))/2;a-=m;b+=m;if(a<lo){b+=lo-a;a=lo}if(b>hi){a-=b-hi;b=hi}return[Math.max(lo,a),Math.min(hi,b)]};
const reach=p=>{const w=p.x1-p.x0,b=Mo.box(p.i,G.ps.length===1),e=w*.15;return{x:grow(b?b.X:[p.x0,p.x1],G.ps.length>1?w*.7:w*.5,p.x0+e,p.x1-e),y:grow(b?b.Y:[H*.24,H*.72],H*.36,H*.22,H*.76)}};
const sx=(p,a)=>{const r=reach(p).x;return r[0]+(r[1]-r[0])*a},sy=(p,b)=>{const r=reach(p).y;return r[0]+(r[1]-r[0])*b};
const unit=()=>Math.min(W/2/8,H/9); // 그림 크기 기준
// 얼음 땡: 춤출 때 움직인 양(pk)을 기준으로 멈췄는지 본다 → 멀리 있거나 작은 아이도 공평
// 더 바빠지는 정도 0~1
const heat=()=>Math.min(1,G.t/G.def.dur);

const GAMES=[
{id:'fruit',name:'과일 싹둑',sub:'손을 휘둘러 잘라요',dur:49,how:'날아오는 과일을 손으로 휙휙 잘라요!',trap:'매운 고추는 자르면 안 돼요',bpm:124,
  init(){G.o=[];G.cut=[];G.big=null;G.ju=0;G.full=G.ps.length>1?15:9;G.sh=0;for(const p of G.ps)p.next=.3},
  step(dt){
    if(G.sh>0){G.sh-=dt;G.ju=Math.max(0,G.full*G.sh/5)}else if(G.ju>=G.full&&G.t<32){G.sh=5;Snd.s('win');Snd.say('과일 샤워!');pop(W/2,H*.4,'과일 샤워!')}
    for(const p of G.ps){p.next-=dt*(G.sh>0?2.4:1);if(p.next<=0&&G.t<36){const L=p.L;p.next=(1.15-heat()*.5)/L.rate;const trap=L.trap&&G.sh<=0&&G.t>8&&Math.random()<.17,gold=!trap&&Math.random()<.1;
        const T=2.3*L.slow*(1-heat()*.15),top=sy(p,rnd(-.08,.45)),h=H*1.1-top,v=4*h/T,x=sx(p,rnd(0,1));
        G.o.push({p,k:trap?'chili':gold?'gold':pick(Object.keys(Art.F)),x,y:H*1.1,vx:(sx(p,rnd(.1,.9))-x)/T,vy:-v,g:2*v/T,r:unit()*.95*L.size,rot:rnd(-1,1),vr:rnd(-1.5,1.5),b:now()});if(!trap)G.max+=gold?3:1}}
    for(const o of G.o){o.x+=o.vx*dt;o.y+=o.vy*dt;o.vy+=o.g*dt;o.rot+=o.vr*dt;
      if(o.y<H*.74&&Mo.hit(o.x,o.y,o.r*(o.k==='chili'?.7:1),now())){o.dead=1;
        if(o.k==='chili'){miss(o.p,o.x,o.y,'앗, 매워!');burst(o.x,o.y,'#ff5a1f',16);o.p.score=Math.max(0,o.p.score-1)}
        else{if(G.sh<=0)G.ju++;good(o.p,o.x,o.y,o.k==='gold'?3:1,'cut');if(o.k==='gold')burst(o.x,o.y,'#ffd23f',24);else{burst(o.x,o.y,Art.F[o.k].in,12);for(const s of[-1,1])G.cut.push({k:o.k,s,x:o.x,y:o.y,vx:o.vx+s*190,vy:-220,r:o.r,rot:o.rot,vr:s*3})}}}
      else if(o.y>H*1.2)o.dead=1}
    G.o=G.o.filter(o=>!o.dead);for(const o of G.cut){o.x+=o.vx*dt;o.y+=o.vy*dt;o.vy+=1100*dt;o.rot+=o.vr*dt}G.cut=G.cut.filter(o=>o.y<H*1.2);
    // 마지막: 힘을 합쳐 왕수박
    if(G.t>36.5&&!G.big){G.big={hp:8,max:8,t:0,x:W/2,y:-200,s:0};G.max+=5*G.ps.length;Snd.say(G.ps.length>1?'왕수박이다! 번갈아 잘라!':'왕수박이다!')}
    const b=G.big;if(b&&!b.done){b.t+=dt;b.sh=Math.max(0,(b.sh||0)-dt);const two=G.ps.length>1,q=G.ps[two?b.s:0],tx=two?inX(q,.5):sx(q,b.s),ty=Math.max(H*.4,sy(q,.35));b.x+=(tx-b.x)*Math.min(1,dt*6);b.y+=(ty-b.y)*Math.min(1,dt*4);b.a=(b.a||0)+(tx-b.x)*dt*.006;
      if(b.t>1&&Math.abs(tx-b.x)<70&&Mo.hit(b.x,b.y,unit()*1.9,now())){b.hp--;b.sh=.2;b.s=1-b.s;Snd.s('cut',8-b.hp);burst(b.x,b.y,'#ff5d6c',16)}
      if(b.hp<=0){b.done=1;G.t=Math.max(G.t,46.8);Snd.s('win');for(let i=0;i<5;i++)burst(b.x+rnd(-200,200),b.y+rnd(-120,120),pick(['#ff5d6c','#3fa35b','#ffd23f']),22);for(const p of G.ps)good(p,inX(p,.5),H*.4,5,'');for(const s of[-1,1])G.cut.push({k:'melon',s,x:b.x,y:b.y,vx:s*260,vy:-320,r:unit()*2.6,rot:0,vr:s})}}},
  draw(c){if(G.t<37)Art.cup(c,W/2,H*.8,unit()*1.25,Math.min(1,G.ju/G.full),G.sh>0);for(const o of G.cut)Art.fruit(c,o.k,o.x,o.y,o.r,o.rot,o.s);
    for(const o of G.o){if(o.k==='chili')Art.chili(c,o.x,o.y,o.r,o.rot*.3);else if(o.k==='gold')Art.star(c,o.x,o.y,o.r*1.1,'#ffd23f',o.rot*.4,true);else Art.fruit(c,o.k,o.x,o.y,o.r,o.rot*.5)}
    const b=G.big;if(b&&!b.done){const R=unit()*2,W2=b.x;Art.fruit(c,'melon',W2+(b.sh?rnd(-9,9):0),b.y,R*(b.sh?1.08:1),b.a||0);const w=R*2;c.fillStyle=INK;c.beginPath();c.roundRect(W2-w/2-6,b.y+R+10,w+12,34,17);c.fill();c.fillStyle='#ff5d6c';c.beginPath();c.roundRect(W2-w/2,b.y+R+16,Math.max(20,w*b.hp/b.max),22,11);c.fill()}}},

{id:'mole',name:'두더지 콩콩',sub:'쏙 나오면 콩!',dur:48,how:'두더지가 쏙 나오면 손으로 콩!',trap:'뾰족뾰족 고슴도치는 콩 하면 안 돼요',bpm:118,
  init(){G.boss=null;for(const p of G.ps){const big=p.who==='small';p.h=(big?[[0,.1],[1,.1],[.5,1]]:[[0,.2],[.5,0],[1,.2],[0,1],[1,1]]).map(([a,b])=>({x:sx(p,a),y:sy(p,b),r:unit()*1.05*(big?1.35:1),up:0,st:0,t:0}));p.next=.3}},
  step(dt){for(const p of G.ps){const L=p.L;p.next-=dt;if(p.next<=0&&G.t<36){p.next=(1.15-heat()*.5)/L.rate;const f=p.h.filter(h=>!h.st&&h!==p.lastH);if(f.length){const h=pick(f);p.lastH=h;h.st=1;h.t=0;h.hit=0;h.hog=L.trap&&G.t>8&&Math.random()<.2;h.hat=pick(['#f2557d','#16a3b1',null]);h.sp=!h.hog&&G.t>5&&Math.random()<.24?(L.trap?'helm':'crown'):'';h.hp=h.sp==='helm'?2:1;h.stay=(1.9-heat()*.7)*L.slow;if(!h.hog)G.max+=h.sp==='helm'?2:h.sp?3:1}}
      for(const h of p.h){if(!h.st)continue;h.t+=dt;if(h.st===1){h.up=Math.min(1,h.up+dt*5);if(h.up>=.8&&h.upT==null)h.upT=now();
          if(h.up>=.8&&Mo.hit(h.x,h.y-h.r*.25,h.r*(h.hog?.65:.95),now(),h.upT)){if(h.hp>1){h.hp--;h.upT=now()+260;h.t=Math.min(h.t,h.stay-1);Snd.s('bonk',5);burst(h.x,h.y-h.r,'#ffd23f',6);pop(h.x,h.y-h.r,'땡!','#fff');continue}h.hit=1;h.st=2;h.t=0;if(h.hog){miss(p,h.x,h.y-h.r,'앗, 따가워!');p.score=Math.max(0,p.score-1)}else{good(p,h.x,h.y-h.r,h.sp==='helm'?2:h.sp?3:1,'bonk');burst(h.x,h.y-h.r*.5,'#ffd23f',12);if(h.sp==='crown')for(const k of['#f2557d','#16a3b1','#ffd23f'])burst(h.x+rnd(-90,90),h.y-h.r*rnd(1,2.4),k,14)}}
          else if(h.t>h.stay){h.st=2;h.t=.5}}
        else if(h.t>.45){h.up-=dt*5;if(h.up<=0){h.up=0;h.st=0;h.upT=null}}}}
    if(G.t>37&&!G.boss){G.boss=mkBoss(16,2.5);Snd.say(G.ps.length>1?'대왕 두더지다! 둘이 같이 콩콩콩!':'대왕 두더지다!')}if(G.boss)stepBoss(G.boss,dt,'bonk')},
  draw(c){for(const p of G.ps)for(const h of p.h){Art.hole(c,h.x,h.y,h.r);if(h.up>0){c.save();c.beginPath();c.rect(h.x-h.r*2,h.y-h.r*3,h.r*4,h.r*4.15);c.clip();const y=h.y+(1-h.up)*h.r*2.3-(h.hit?-h.r*.25:h.r*.15);h.hog?Art.hog(c,h.x,y,h.r):(Art.mole(c,h.x,y,h.r,h.hit,h.sp?null:h.hat),h.sp&&Art[h.sp](c,h.x,y-h.r*.72,h.r,h.hp));c.restore()}Art.hole(c,h.x,h.y,h.r,true)}const b=G.boss;if(b&&!b.done){const y=b.y+(1-Math.min(1,b.t*1.6))*H*.5;Art.hole(c,b.x,y,b.R);Art.mole(c,b.x+b.jx,y,b.R,b.sh>0);Art.crown(c,b.x+b.jx,y-b.R*.72,b.R);Art.hole(c,b.x,y,b.R,true);barBoss(c,b)}}},

{id:'keep',name:'슈퍼 골키퍼',sub:'온몸으로 막아요',dur:50,how:'공이 커지면 손을 뻗어 막아요!',trap:'동그라미가 꽉 차는 순간이에요',bpm:128,
  init(){G.o=[];G.fb=null;for(const p of G.ps)p.next=.4},
  step(dt){for(const p of G.ps){const L=p.L;p.next-=dt;if(p.next<=0&&G.t<40){p.next=(1.75-heat()*.75)/L.rate;const n=L.trap&&G.t>18&&Math.random()<.25?2:1,a=Math.random()<.5;for(let i=0;i<n;i++){G.o.push({p,x:sx(p,n>1?i:rnd(0,1)),y:sy(p,rnd(0,1)),z:0,T:(1.75-heat()*.45)*L.slow,r:unit()*1.25*L.size,gold:Math.random()<.12,rot:0});const o=G.o[G.o.length-1];if(!L.trap&&Math.random()<.35){o.beach=1;o.r*=1.15;o.T*=1.2;o.gold=false}G.max+=o.gold||o.beach?2:1}}}
    for(const o of G.o){o.z+=dt/o.T;o.rot+=dt*5;if(o.sv){o.sv+=dt;o.sx+=o.svx*dt;o.sy+=o.svy*dt;o.svy+=1500*dt;if(o.sv>1.2)o.dead=1;continue}
      const late=(o.z-1)*o.T,w=o.p.L.win;if(late>-w*.8&&late<w&&Mo.hit(o.x,o.y,o.r,now())){const e=Math.min(1,o.z);o.sv=.001;o.sx=o.x;o.sy=o.y;o.svx=(o.x-W/2)*1.2+rnd(-200,200);o.svy=-650;good(o.p,o.x,o.y,o.gold||o.beach?2:1,'save');burst(o.x,o.y,'#fff',14);if(o.beach)for(const k of['#f2557d','#16a3b1','#ffd23f','#58b368'])burst(o.x,o.y,k,10)}
      else if(late>=w){o.dead=1;pop(o.x,o.y,'슝!','#fff');o.p.combo=0}}
    if(G.t>42.5&&!G.fb){G.fb={t:0,h:[-9,-9]};G.max+=5*G.ps.length;Snd.say(G.ps.length>1?'불꽃 공이다! 가운데로 모여서 막아!':'불꽃 공이다! 막아!')}
    const b=G.fb;if(b?.done){b.done+=dt;if(b.done>3)G.t=99}if(b&&!b.done){b.t+=dt;const R=unit()*2.3,y=H*.48;if(b.t>2.6)G.ps.forEach((p,i)=>{const two=G.ps.length>1;if(Mo.hit(W/2+(two?(i?1:-1)*R*.6:0),y,R*(two?.8:1),now()))b.h[i]=b.t});
      if(b.t>2.9&&G.ps.every((p,i)=>b.t-b.h[i]<1.1)){b.done=1;Snd.s('win');for(const p of G.ps)good(p,inX(p,.5),H*.4,5,'save','슈퍼 세이브!');for(const k of['#ff7a2e','#ffd23f','#fff'])burst(W/2,y,k,40)}else if(b.t>6){b.done=1;pop(W/2,y,'아깝다!','#fff');for(const p of G.ps)good(p,inX(p,.5),H*.4,1,'')}}
    G.o=G.o.filter(o=>!o.dead)},
  draw(c){c.save();c.globalAlpha=.5;c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();const s=unit()*1.1;for(let x=s;x<W;x+=s){c.moveTo(x,0);c.lineTo(x,H)}for(let y=s;y<H;y+=s){c.moveTo(0,y);c.lineTo(W,y)}c.stroke();c.restore();c.strokeStyle=INK;c.lineWidth=26;c.strokeRect(6,6,W-12,H+40);c.strokeStyle='#fff';c.lineWidth=15;c.strokeRect(6,6,W-12,H+40);
    for(const o of G.o){if(o.sv){(o.beach?Art.beach:Art.ball)(c,o.sx,o.sy,o.r*.9,o.rot,o.p.col);continue}const e=Math.min(1,o.z)**1.7;c.strokeStyle=INK;c.lineWidth=12;c.beginPath();c.arc(o.x,o.y,o.r,0,TAU);c.stroke();c.strokeStyle=o.z>.85?'#ffd23f':'#fff';c.lineWidth=7;c.stroke();
      const cx=W/2,cy=H*.42;(o.beach?Art.beach:Art.ball)(c,cx+(o.x-cx)*e,cy+(o.y-cy)*e-Math.sin(e*Math.PI)*H*.06,Math.max(6,o.r*e),o.rot,o.gold?'#f5a800':o.p.col)}
    const b=G.fb;if(b&&!b.done){const e=Math.min(1,b.t/2.9)**1.5,R=unit()*2.3;c.strokeStyle=INK;c.lineWidth=14;c.beginPath();c.arc(W/2,H*.48,R,0,TAU);c.stroke();c.strokeStyle='#ffd23f';c.lineWidth=8;c.stroke();Art.fire(c,W/2,H*.48-R*e*.35,R*e*1.25,G.t);Art.ball(c,W/2,H*.48,R*e*.92,G.t*5,'#ff7a2e')}}},

{id:'ice',name:'얼음 땡!',sub:'춤추다가 멈춰요',dur:56,how:'음악이 나오면 신나게 춤춰요!',trap:'곰이 돌아보면 얼음! 움직이지 마요',bpm:132,
  init(){G.ph='dance';G.pt=0;G.len=6;G.rd=0;G.fk=0;for(const p of G.ps){p.fz=0;p.en=0;p.ok=true;p.froz=0}},
  step(dt){G.pt+=dt;
    if(G.fk>0){G.fk-=dt;if(G.fk<=0)Snd.gain(.5)}
    if(G.ph==='dance'&&!G.fd&&G.rd>0&&G.pt>G.len*.45&&G.len>3.5){G.fd=1;if(Math.random()<.5){G.fk=1.3;Snd.gain(.06);Snd.s('achoo');Snd.say('에취!')}}
    if(G.ph==='dance')for(const p of G.ps)if(p.fz){p.fz+=dt;const q=G.ps.length>1?G.ps[1-p.i]:p,R=unit()*1.3;if(p.fz>.9&&Mo.hit(W/2+(G.ps.length>1?(q.i?1:-1)*R*.55:0),H*.7,R*.9,now())||p.fz>6){if(p.fz<=6&&q!==p)good(q,inX(q,.5),H*.6,1,'star','구했다!');p.fz=0;Snd.s('ice');burst(inX(p,.5),H*.5,'#bdeeff',40);pop(inX(p,.5),H*.5,'땡!')}}
    if(G.ph==='dance'){for(const p of G.ps){if(p.fz)continue;const m=Mo.move(p.i,G.ps.length===1);p.mv=(p.mv||0)+(m-(p.mv||0))*Math.min(1,dt*6);p.pk=Math.max((p.pk||.02)*(1-dt*.06),p.mv);p.en+=dt*Math.min(1,p.mv/(p.pk*(p.L.trap?.8:.5)))*(p.mv>.004?1:0)/1.6;if(p.en>=1){p.en=0;good(p,inX(p,rnd(.25,.75)),H*rnd(.45,.65),1,'star');burst(inX(p,.5),H*.55,p.col,10)}}G.max+=dt*.55*G.ps.length;
      if(G.pt>G.len){G.ph='ice';G.pt=0;G.rd++;Snd.gain(0);Snd.s('ice');Snd.say('얼음!');for(const p of G.ps){p.ok=true;p.bad=0}G.max+=3*G.ps.length}}
    else{for(const p of G.ps){if(G.pt>p.L.grace&&p.ok){const m=Mo.move(p.i,G.ps.length===1);p.bad=m>Math.max(.006,p.pk*p.L.still)?p.bad+dt:Math.max(0,p.bad-dt*.5);if(p.bad>(p.L.trap?.16:.3)){p.ok=false;miss(p,inX(p,.5),H*.5,'움직였다!')}}}
      if(G.pt>3.6){for(const p of G.ps)if(p.ok){good(p,inX(p,.5),H*.5,3,'star');burst(inX(p,.5),H*.5,'#9fe4ff',26)}G.ph='dance';G.pt=0;G.fd=0;for(const p of G.ps)if(!p.ok)p.fz=.001;G.len=rnd(4.2,7);if(G.t<50){Snd.gain(.5);Snd.say('땡!')}else G.t=99}}},
  draw(c){const ice=G.ph==='ice',u=unit();if(ice)for(const p of G.ps){c.fillStyle=p.ok?'rgba(150,222,255,.34)':'rgba(255,120,120,.25)';c.fillRect(p.x0,0,p.x1-p.x0,H);if(p.ok){c.strokeStyle='#e8f9ff';c.lineWidth=16;c.strokeRect(p.x0+8,8,p.x1-p.x0-16,H-16)}}
    const s=u*1.45,y=H*.3+(ice?0:Math.abs(Math.sin(G.t*6.9))*-14);Art.bear(c,W/2,y,s,ice||G.fk>0);if(G.fk>0)Art.text(c,'코 간지러워!',W/2+s*.2,y-s*1.05,u*.6,'#fff');if(!ice)for(const p of G.ps)if(p.fz){Art.ice(c,inX(p,.5),H*.5,Math.min((p.x1-p.x0)*.42,H*.42))}if(!ice&&G.ps.some(p=>p.fz)){const R=u*1.15;c.fillStyle='#ffd23f';c.strokeStyle=INK;c.lineWidth=8;c.beginPath();c.arc(W/2,H*.7,R*(1+.06*Math.sin(G.t*9)),0,TAU);c.fill();c.stroke();Art.text(c,'땡!',W/2,H*.7,u*.9)}
    if(!G.ps.some(p=>p.fz)||ice)Art.text(c,ice?'얼음!':'춤춰요!',W/2,y+s*1.55,u*1.15,ice?'#bdeeff':'#ffd23f');
    if(!ice)for(const p of G.ps){const w=(p.x1-p.x0)*.5,x=inX(p,.5)-w/2,yy=H*.82;c.fillStyle=INK;c.beginPath();c.roundRect(x-6,yy-6,w+12,42,21);c.fill();c.fillStyle=p.col;c.beginPath();c.roundRect(x,yy,Math.max(30,w*p.en),30,15);c.fill()}}},

{id:'beat',name:'별 리듬',sub:'박자에 맞춰 톡톡',dur:47,how:'동그라미가 별에 딱 맞을 때 톡!',trap:'가운데 큰 별은 둘이 같이 쳐요',bpm:112,
  init(){const b=60/112;G.o=[];G.q=[];for(const p of G.ps){const L=p.L,pos=L.trap?[[0,.1],[1,.1],[0,.95],[1,.95]]:[[.02,.4],[.98,.4]];let last=-1;
      for(let k=8;k<80;k+=L.trap?(k<40?2:[1,1,2][k%3]):4){if(k%16>=12)continue;let n;do n=Math.floor(Math.random()*pos.length);while(n===last);last=n;G.q.push({p,at:k*b,x:sx(p,pos[n][0]),y:sy(p,pos[n][1]),r:unit()*1.05*L.size,i:k})}}
    G.con=0;for(const k of[14,30,46,62,78])G.q.push({p:null,at:k*b,x:W/2,y:H*.46,r:unit()*2,i:k});G.q.sort((a,b)=>a.at-b.at);G.max+=G.q.reduce((s,q)=>s+(q.p?2:3*G.ps.length),0)},
  step(dt){const k=Snd.clock();G.b=k!=null&&k>=0?k:(G.b||0)+dt;const lead=o=>o.p?.L.trap?1.25:1.9;
    while(G.q.length&&G.q[0].at-2<G.b)G.o.push(G.q.shift());
    for(const o of G.o){if(o.h){o.h+=dt;if(o.h>.35)o.dead=1;continue}const d=G.b-o.at,w=o.p?o.p.L.win:.6;
      if(d>-w*.75&&d<w&&Mo.hit(o.x,o.y,o.r,now())){o.h=.001;const perf=Math.abs(d-.08)<w*.5;if(o.p?.who==='small')Snd.s('drum',o.i/4);else Snd.s('star',[0,2,4,7,5,3,1,6][o.i%8]);if(!o.p){G.con++;if(G.con===5){Snd.say('토끼 별자리 완성!')}}burst(o.x,o.y,'#ffd23f',o.p?12:40);for(const p of o.p?[o.p]:G.ps)good(p,o.p?o.x:inX(p,.5),o.y,o.p?(perf?2:1):3,'',o.p?(perf?'딱!':'좋아!'):'하이파이브!')}
      else if(d>=w){o.dead=1;if(o.p)o.p.combo=0}}
    G.o=G.o.filter(o=>!o.dead)},
  draw(c){constel(c,G.con);for(const o of G.o){const L=o.p?.L.trap?1.25:1.9,d=o.at-G.b;if(d>L)continue;const q=Math.max(0,d/L),col=o.p?(o.p.who==='big'?'#ff8fab':'#5fd0d9'):'#ffd23f';
      if(o.h){c.globalAlpha=1-o.h/.35;Art.star(c,o.x,o.y,o.r*(1+o.h*2),'#fff');c.globalAlpha=1;continue}
      const R=o.r*(1.12+q*1.7);c.strokeStyle=INK;c.lineWidth=14;c.beginPath();c.arc(o.x,o.y,R,0,TAU);c.stroke();c.strokeStyle=q<.16?'#ffd23f':'#fff';c.lineWidth=8;c.stroke();Art.star(c,o.x,o.y,o.r*(.8+.2*(1-q)),col,0,true);if(!o.p)Art.text(c,G.ps.length>1?'둘이 같이!':'큰 별!',o.x,o.y+o.r*1.35,unit()*.75)}}}
];

// 둘이 함께 하는 큰 과녁: 사람마다 자기 몫(hp)이 있어서 둘 다 해야 끝난다
function mkBoss(n,k=2.4,y=.5){G.max+=5*G.ps.length;return{hp:G.ps.map(p=>p.L.trap?n:Math.ceil(n*.5)),max:G.ps.map(p=>p.L.trap?n:Math.ceil(n*.5)),cd:[0,0],t:0,x:W/2,y:H*y,R:unit()*k,sh:0,jx:0,done:0}}
function stepBoss(b,dt,snd,word){b.t+=dt;if(b.done){b.done+=dt;if(b.done>2.2)G.t=99;return}b.sh=Math.max(0,b.sh-dt);b.jx=b.sh>0?rnd(-9,9):0;if(b.t<1)return;const two=G.ps.length>1;
  G.ps.forEach((p,i)=>{b.cd[i]-=dt;if(b.hp[i]>0&&b.cd[i]<=0&&Mo.hit(b.x+(two?(i?1:-1)*b.R*.65:0),b.y,b.R*(two?.8:1),now())){b.hp[i]--;b.cd[i]=.13;b.sh=.12;p.hop=1;Snd.s(snd,Math.floor((1-b.hp[i]/b.max[i])*7));burst(b.x+(two?(i?1:-1)*b.R*.5:0)+rnd(-40,40),b.y+rnd(-60,60),p.col,5)}});
  if(b.hp.every(h=>h<=0)){b.done=.001;Snd.s('win');for(const p of G.ps)good(p,inX(p,.5),H*.4,5,'',word);for(const k of['#f2557d','#16a3b1','#ffd23f'])burst(b.x,b.y,k,34)}}
function barBoss(c,b){const w=b.R*.95,y=b.y+b.R*1.42,two=G.ps.length>1;G.ps.forEach((p,i)=>{const x=two?b.x+(i?10:-w-10):b.x-w/2;c.fillStyle=INK;c.beginPath();c.roundRect(x-5,y-5,w+10,32,16);c.fill();if(b.hp[i]>0){c.fillStyle=p.col;c.beginPath();c.roundRect(x,y,Math.max(22,w*b.hp[i]/b.max[i]),22,11);c.fill()}else Art.star(c,x+w/2,y+10,20)})}
// 별 리듬 배경의 토끼 별자리: 큰 별을 맞힐 때마다 두 줄씩 이어진다
function constel(c,n){const P=[[-30,-10],[-44,-90],[-22,-96],[-8,-26],[10,-26],[26,-96],[46,-88],[32,-10],[36,34],[0,56],[-36,34]],u=unit()/46,X=W/2,Y=H*.3;c.save();c.globalAlpha=.85;c.strokeStyle='#fff';c.lineWidth=4;c.beginPath();P.forEach((p,i)=>{if(!i||i>n*2.2)return;const a=P[i-1];c.moveTo(X+a[0]*u,Y+a[1]*u);c.lineTo(X+p[0]*u,Y+p[1]*u)});if(n>=5){c.moveTo(X+P[10][0]*u,Y+P[10][1]*u);c.lineTo(X+P[0][0]*u,Y+P[0][1]*u)}c.stroke();P.forEach((p,i)=>Art.star(c,X+p[0]*u,Y+p[1]*u,i<=n*2.2&&n?13:7,i<=n*2.2&&n?'#ffd23f':'#fff'));c.restore()}
