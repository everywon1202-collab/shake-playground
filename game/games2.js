// ===== 새 놀이 다섯 가지 =====
// 몸 위치로 조종: 지금 움직이는 곳의 가운데가 왼쪽인지 오른쪽인지 본다 (몸을 옮겨도, 그쪽 손만 흔들어도 된다)
const aim0=p=>{const r=reach(p).x,w=p.x1-p.x0;p.c0=(r[0]+r[1])/2;p.hw=Math.max(w*.17,Math.min(w*.3,(r[1]-r[0])*.34));p.pos=0;p.to=0};
const follow=(p,dt)=>{const m=Mo.cen(p.i,G.ps.length===1,now());if(m!=null)p.to=Math.max(-1,Math.min(1,(m-p.c0)/p.hw));const o=p.pos;p.pos+=(p.to-p.pos)*Math.min(1,dt*6);p.vx=(p.pos-o)/Math.max(dt,.001)};
// 움직인 양 0~1 (그 아이가 가장 크게 움직였을 때를 1로)
const power=(p,dt)=>{const m=Mo.move(p.i,G.ps.length===1);p.mv=(p.mv||0)+(m-(p.mv||0))*Math.min(1,dt*6);p.pk=Math.max((p.pk||.02)*(1-dt*.06),p.mv);return p.mv>.004?Math.min(1,p.mv/(p.pk*(p.L.trap?.75:.5))):0};
const clipTo=(c,p,f)=>{c.save();c.beginPath();c.rect(p.x0,0,p.x1-p.x0,H);c.clip();f();c.restore()};

GAMES.push(
{id:'car',name:'부릉부릉 운전',sub:'몸으로 차를 몰아요',dur:50,how:'가고 싶은 쪽으로 몸을 옮기거나 손을 흔들어요!',trap:'별은 모으고 고깔은 피해요',bpm:136,
  init(){G.o=[];G.d=0;G.tun=0;for(const p of G.ps){aim0(p);p.air=0;p.slow=0;p.fs=0;p.next=1;p.spin=0;p.boost=0;p.fin=0}},
  step(dt){const sp=p=>(p.L.trap?.68+heat()*.3:.46+heat()*.1)*(p.boost>0?1.5:1)*(p.slow>0?.5:1);
    const tun=G.t>20&&G.t<28.5;if(tun&&!G.tun){G.tun=1;G.max+=8*G.ps.length;Snd.say(G.ps.length>1?'무지개 터널! 둘이 같이 팔을 흔들어!':'무지개 터널! 팔을 흔들어!')}G.inT=tun&&G.t>21;
    if(G.inT){const pw=G.ps.map(p=>power(p,dt)),all=pw.every(v=>v>.28);for(const p of G.ps){p.air+=((all?1:0)-p.air)*Math.min(1,dt*3);if(p.air>.6){p.fs-=dt;if(p.fs<=0){p.fs=.75;good(p,inX(p,rnd(.3,.7)),H*.45,1,'star');burst(inX(p,rnd(.2,.8)),H*rnd(.25,.5),pick(['#ffd23f','#ff8fab','#5fd0d9','#fff']),8)}}}}else for(const p of G.ps)p.air=Math.max(0,p.air-dt*1.5);
    for(const p of G.ps){p.slow=Math.max(0,p.slow-dt);follow(p,dt);p.spin=Math.max(0,p.spin-dt);p.boost=Math.max(0,p.boost-dt);p.d=(p.d||0)+sp(p)*dt;p.next-=dt;
      if(p.next<=0&&G.t<44&&!(G.t>18.5&&G.t<27.5)){p.next=(1-heat()*.35)/(p.L.trap?1:.75);const u=pick([-.75,0,.75].filter(x=>x!==p.lu));p.lu=u;const k=p.L.trap&&G.t>6&&Math.random()<.34?'cone':Math.random()<.16?'pud':Math.random()<.12?'boost':'star';G.o.push({p,u,z:1,k});if(k!=='cone'&&!(k==='pud'&&p.L.trap))G.max+=k==='boost'?2:1;if(k==='cone'&&Math.random()<.6){G.o.push({p,u:pick([-.75,0,.75].filter(x=>x!==u)),z:1,k:'star'});G.max++}}
      if(G.t>45&&!p.fin){p.fin=1;G.o.push({p,u:0,z:1,k:'goal'});G.max+=3}}
    for(const o of G.o){const p=o.p;o.z-=sp(p)*dt;if(!o.got&&o.z<=.03){o.got=1;const q=Math.abs(o.u-p.pos),y=H*.8,x=road(p,o.u,.95).x;
        if(o.k==='goal'){good(p,x,H*.6,3,'star','도착!');burst(x,H*.6,'#ffd23f',34)}
        else if(o.k==='pud'){if(q<(p.L.trap?.32:.6)){Snd.s('splash');burst(x,y,'#8fd9ff',30);if(p.L.trap){p.slow=.9;pop(x,y-60,'첨벙!','#bfeaff')}else{p.rb=1.4;good(p,x,y-60,1,'','첨벙!')}}}
        else if(o.k==='cone'){if(q<.32){miss(p,x,y,'콩!');p.spin=.8;p.score=Math.max(0,p.score-1)}}
        else if(q<(p.L.trap?.42:.72)){o.z=-9;good(p,x,y-60,o.k==='boost'?2:1,'star',o.k==='boost'?'슝!':'');if(o.k==='boost')p.boost=2;burst(x,y,'#ffd23f',10)}else p.combo=0}}
    G.o=G.o.filter(o=>o.z>-.06)},
  draw(c){for(const p of G.ps)clipTo(c,p,()=>{const w=p.x1-p.x0,hz=H*.4;
      c.fillStyle='#6fc763';c.beginPath();c.moveTo(p.x0,H);c.lineTo(p.x0,hz+16);c.quadraticCurveTo(p.x0+w*.25,hz-22,p.x0+w/2,hz);c.quadraticCurveTo(p.x0+w*.75,hz+22,p.x1,hz-8);c.lineTo(p.x1,H);c.fill();
      const N=14;for(let i=N;i>0;i--){const ph=(p.d*N)%1,z1=Math.max(0,(i-ph)/N),z2=Math.max(0,(i-1-ph)/N),odd=(i+Math.floor(p.d*N))%2,quad=(a,b,f)=>{const A=road(p,a,1,z1),B=road(p,b,1,z1),C=road(p,b,1,z2),D=road(p,a,1,z2);c.fillStyle=f;c.beginPath();c.moveTo(A.x,A.y);c.lineTo(B.x,B.y);c.lineTo(C.x,C.y+1);c.lineTo(D.x,D.y+1);c.fill()};
        quad(-1.45,1.45,odd?'#fff':'#f2557d');quad(-1.3,1.3,odd?'#756b80':'#7d7389');if(odd)for(const u of[-.4,.4])quad(u-.03,u+.03,'#fff')}
      // 길가의 나무: 휙휙 지나가서 빠르기가 느껴진다
      for(let k=Math.floor(p.d*5)+6;k>=p.d*5-.2;k--){const z=k/5-p.d;if(z>1)continue;const q=road(p,(k%2?1:-1)*1.95,1,z),r=unit()*1.3*q.s;c.lineWidth=5*q.s+1;c.strokeStyle=INK;c.fillStyle='#9a6644';c.beginPath();c.rect(q.x-r*.16,q.y-r*.7,r*.32,r*.7);c.fill();c.stroke();c.fillStyle=k%3?'#3f9a52':'#ff9fb0';c.beginPath();c.arc(q.x,q.y-r*1.25,r*.72,0,TAU);c.fill();c.stroke()}
      for(const o of G.o.filter(o=>o.p===p).sort((a,b)=>b.z-a.z)){const q=road(p,o.u,1,Math.max(-.05,o.z)),r=unit()*(p.L.trap?.75:1)*q.s;
        if(o.k==='goal'){const a=road(p,-1.3,1,Math.max(-.05,o.z)),b=road(p,1.3,1,Math.max(-.05,o.z)),h=H*.34*q.s;c.strokeStyle=INK;c.lineWidth=14*q.s+3;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(a.x,a.y-h);c.moveTo(b.x,b.y);c.lineTo(b.x,b.y-h);c.stroke();const n=10,k=(b.x-a.x)/n;for(let i=0;i<n;i++)for(let j=0;j<2;j++){c.fillStyle=(i+j)%2?'#fff':INK;c.fillRect(a.x+i*k,a.y-h-j*k,k+1,k+1)}}
        else if(o.k==='pud'){c.fillStyle='#63bdf0';c.strokeStyle=INK;c.lineWidth=5*q.s+1;c.beginPath();c.ellipse(q.x,q.y-r*.1,r*1.15,r*.36,0,0,TAU);c.fill();c.stroke();Art.el(c,q.x-r*.3,q.y-r*.18,r*.3,r*.08,'#fff',false)}
        else if(o.k==='cone')Art.cone(c,q.x,q.y-r*.8,r);else if(o.k==='boost'){c.fillStyle='#ffd23f';c.strokeStyle=INK;c.lineWidth=5*q.s+1;c.beginPath();const k=r*.9;c.moveTo(q.x,q.y-k*1.9);c.lineTo(q.x+k,q.y-k*.9);c.lineTo(q.x+k*.45,q.y-k*.9);c.lineTo(q.x+k*.45,q.y);c.lineTo(q.x-k*.45,q.y);c.lineTo(q.x-k*.45,q.y-k*.9);c.lineTo(q.x-k,q.y-k*.9);c.closePath();c.fill();c.stroke()}
        else Art.star(c,q.x,q.y-r*1.2,r*.95,'#ffd23f',Math.sin(G.t*4+o.u)*.15,true)}
      if(G.inT||G.t>20&&G.t<21)for(let k=0;k<5;k++){const z=1-((p.d*1.6+k/5)%1),q=road(p,0,1,z);Art.rainbow(c,q.x,q.y,Math.min(w*.3,H*.42)*1.5*q.s)}
      if(p.rb>0){p.rb-=1/60;Art.rainbow(c,p.x0+w/2,H*.72,w*.3)}if(G.inT&&p.air<.4)Art.text(c,'둘이 같이 흔들어!'.slice(G.ps.length>1?0:5),p.x0+w/2,H*.3,unit()*.62)
      const q=road(p,p.pos,1,.05);Art.car(c,p.who,q.x,H*.83-p.air*H*.24+(p.air>.2?Math.sin(G.t*5)*8:0)+(p.boost?rnd(-3,3):0),unit()*1.15,p.spin?Math.sin(p.spin*16)*.35:Math.max(-.16,Math.min(.16,p.vx*.05)));
      if(p.boost)for(let i=0;i<7;i++){c.fillStyle='#ffffffaa';c.fillRect(rnd(p.x0,p.x1),rnd(hz,H),5,70)}})}},

{id:'rocket',name:'달나라 로켓',sub:'제자리에서 뛰어요',dur:38,how:'제자리에서 달리고 팔을 마구 흔들어요!',trap:'많이 움직일수록 로켓이 높이 올라가요',bpm:144,
  init(){for(const p of G.ps){p.alt=0;p.pw=0;p.mk=0;p.uf=0;p.un=0}G.max=17*G.ps.length;G.all=0},
  step(dt){for(const p of G.ps){p.pw=power(p,dt);
      if(!p.uf&&p.un<2&&p.alt>[.28,.62][p.un]){p.un++;p.uf=.001;p.us=p.un%2;Snd.say('유에프오다! 손을 흔들어 줘!')}
      if(p.uf){p.uf+=dt;const[x,y]=ufoAt(p);if(p.uf>.7&&Mo.hit(x,y,unit()*1.15,now())){p.uf=0;p.alt=Math.min(.999,p.alt+.09);good(p,x,y,1,'win','슈웅!');burst(x,y,'#9df0a0',24)}else if(p.uf>5)p.uf=0}
      if(p.alt>=1&&G.ps.length>1){const q=G.ps[1-p.i];if(q.alt<1&&p.pw>.25){q.alt=Math.min(1,q.alt+dt*.03*p.pw);q.push=.3;if(Math.random()<dt*22){const y=rocketY(q)+90;parts.push({x:inX(p,.5),y:H*.35,vx:(inX(q,.5)-inX(p,.5))*1.4,vy:(y-H*.35)*1.4-200,r:11,col:pick(['#ff7a2e','#ffd23f']),t:.7})}}}p.push=Math.max(0,(p.push||0)-dt);
      if(p.alt<1){p.alt=Math.min(1,p.alt+p.pw*dt/(p.L.trap?21:18));while(p.mk<Math.floor(p.alt*10+1e-6)){p.mk++;good(p,inX(p,.5),rocketY(p)-90,1,'star')}if(p.alt>=1){good(p,inX(p,.5),H*.4,5,'win','달 도착!');for(let i=0;i<3;i++)burst(inX(p,rnd(.3,.7)),H*rnd(.2,.4),pick(['#ffd23f','#f2557d','#16a3b1']),22)}}else if(p.pw>.5&&Math.random()<dt*3)burst(inX(p,rnd(.1,.9)),H*rnd(.2,.6),pick(['#ffd23f','#fff','#ff8fab']),12)}
    if(G.ps.every(p=>p.alt>=1)){G.all+=dt;if(G.all>3.5)G.t=99}},
  draw(c){for(const p of G.ps)clipTo(c,p,()=>{const x=inX(p,.5),w=p.x1-p.x0;c.fillStyle=`rgba(${p.alt>.35?'34,22,74':'70,150,215'},${.28+p.alt*.38})`;c.fillRect(p.x0,0,w,H);
      for(let i=0;i<16;i++){const q=((i*.381+p.alt*3.2*(1+i%3*.4))%1),X=p.x0+((i*.618)%1)*w;c.globalAlpha=Math.min(1,.25+p.alt*1.4);c.fillStyle='#fff';c.beginPath();c.arc(X,q*H,3+i%3*2,0,TAU);c.fill()}c.globalAlpha=1;
      Art.moon(c,x,H*.25,unit()*.95);c.strokeStyle='#ffffff88';c.lineWidth=5;c.setLineDash([4,16]);c.beginPath();c.moveTo(x,H*.36);c.lineTo(x,H*.9);c.stroke();c.setLineDash([]);
      const y=rocketY(p);Art.rocket(c,p.who,x+(p.alt>=1?w*.2:0),y,unit()*1.05,p.alt>=1?0:p.pw,G.t);if(p.uf){const[X,Y]=ufoAt(p);Art.ufo(c,X,Y,unit()*.95)}if(p.push>0)Art.text(c,'연료 받는 중!',x,H*.9,unit()*.55);if(p.alt>=1&&G.ps.length>1&&G.ps[1-p.i].alt<1)Art.text(c,'흔들어서 밀어 줘!',x,H*.55,unit()*.6);if(p.alt<1&&!p.uf&&G.t>2&&p.pw<.35)Art.text(c,'더 신나게!',x,H*.55,unit()*.7)})}},

{id:'wipe',name:'거품 닦기',sub:'쓱쓱 닦아 찾아요',dur:45,how:'손으로 거품을 쓱쓱 닦아요!',trap:'거품 뒤에 누가 숨었을까요?',bpm:120,
  init(){for(const p of G.ps){p.n=0;p.oc=null;p.on=9;foam(p)}},
  step(dt){const t=now(),{gw,gh}=Mo;for(const p of G.ps){if(p.done){p.done+=dt;if(p.done>1.7&&G.t<41)foam(p);continue}wipeFun(p,dt);const R=p.L.trap?1:2;
      for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){if(t-Mo.last[y*gw+x]>130)continue;for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const X=x+i,Y=y+j;if(X<0||Y<0||X>=gw||Y>=gh)continue;const k=Y*gw+X;if(p.fm[k]>0)p.fm[k]=Math.max(0,p.fm[k]-dt*(p.L.trap?2.6:3.2)/(1+Math.abs(i)+Math.abs(j)))}}
      let s=0;for(let i=0;i<p.fm.length;i++)s+=p.fm[i]>.4?1:0;const q=1-s/p.tot;p.cl=q;const need=p.L.trap?.9:.84;while(p.mk<Math.min(5,Math.floor(q/need*5))){p.mk++;good(p,inX(p,.5),H*.3,1,'save','뽀득!')}
      if(q>=need){p.done=.001;p.fm.fill(0);p.n++;good(p,inX(p,.5),H*.4,3,'win','찾았다!');burst(inX(p,.5),H*.5,'#fff',34)}}
    G.max+=dt*.55*G.ps.length},
  draw(c){for(const p of G.ps){const r=p.rc,x=(r.x[0]+r.x[1])/2,y=(r.y[0]+r.y[1])/2,R=Math.min(r.x[1]-r.x[0],r.y[1]-r.y[0])*.42,k=p.hid,jump=p.done?Math.abs(Math.sin(p.done*7))*24:0;
      ({big:()=>Art.pal(c,'big',x,y-jump,R*.9,1),small:()=>Art.pal(c,'small',x,y-jump,R*.9,1),bear:()=>Art.bear(c,x,y-R*.15-jump,R*.85,true),mole:()=>Art.mole(c,x,y-jump,R*.85,false,'#f2557d'),star:()=>Art.star(c,x,y-jump,R,'#ffd23f',0,true),melon:()=>Art.fruit(c,'melon',x,y-jump,R),moon:()=>Art.moon(c,x,y-jump,R),poop:()=>Art.poop(c,x,y-jump,R)})[k]();
      const{gw,gh}=Mo,d=p.im.data;for(let i=0;i<gw*gh;i++){const v=p.fm[i],s=p.sh[i];d[i*4]=s?255:214;d[i*4+1]=s?255:240;d[i*4+2]=s?255:252;d[i*4+3]=Math.min(1,v*1.25)*250}p.fx.putImageData(p.im,0,0);c.imageSmoothingEnabled=true;c.drawImage(p.fc,0,0,W,H);
      c.strokeStyle='#7cc4de';c.lineWidth=4;for(const b of p.bb)if(p.fm[b.k]>.45){c.fillStyle='#ffffffcc';c.beginPath();c.arc(b.x,b.y,b.r,0,TAU);c.fill();c.stroke()}for(const b of p.rbs)if(!b.off)Art.bubble(c,b.x,b.y,b.r*(1+.05*Math.sin(G.t*5+b.x)));if(p.oc)Art.octo(c,p.oc.x,p.oc.y,unit()*.85)}}},

{id:'poop',name:'똥 피하기',sub:'요리조리 피해요',dur:45,how:'몸을 왼쪽 오른쪽으로 옮겨 똥을 피해요!',trap:'사탕과 별은 받아먹어요',bpm:126,
  init(){G.o=[];G.umb=0;G.un=9;for(const p of G.ps){aim0(p);p.next=.5;p.sq=0}},
  step(dt){G.umb=Math.max(0,G.umb-dt);G.un-=dt;if(G.un<=0&&G.t<38){G.un=14;const p=pick(G.ps);G.o.push({p,u:rnd(-.8,.8),y:-.08,v:.24,um:1,rot:0})}for(const p of G.ps){follow(p,dt);p.sq=Math.max(0,p.sq-dt);const L=p.L;p.next-=dt;if(p.next<=0&&G.t<42){p.next=(1.05-heat()*.45)/L.rate;const bad=Math.random()<(L.trap?.5:.3);const u=bad?Math.max(-1,Math.min(1,p.pos+rnd(-.25,.25))):rnd(-1,1);G.o.push({p,u,y:-.08,v:(L.trap?.36+heat()*.2:.25),bad,gold:!bad&&Math.random()<.15,rot:rnd(-1,1),col:pick(['#ff8fab','#5fd0d9','#ffb13d','#a98be0'])});const o=G.o[G.o.length-1];if(!bad&&!o.gold&&Math.random()<.09)o.gp=1;if(!bad)G.max+=o.gp?5:1}}
    for(const o of G.o){const p=o.p;o.y+=o.v*dt;if(o.bad&&G.umb>0&&!o.ok&&o.y>.5){o.ok=1;o.v=-.7;Snd.s('bonk',2)}if(o.ok&&o.v<0&&o.y<-.1)o.dead=1;if(!o.ok&&o.y>.72){const q=Math.abs(o.u-p.pos),big=!p.L.trap;
        if(o.bad){if(q<.27&&o.y<.86){o.ok=o.dead=1;p.sq=big?3:1.2;if(big){p.combo=0;Snd.s('bonk');pop(px(p,o.u),H*.66,'뿌직!','#d9a066')}else{miss(p,px(p,o.u),H*.66,'뿌직!');p.score=Math.max(0,p.score-1)}burst(px(p,o.u),H*.74,'#a8703f',18)}else if(o.y>.88)o.ok=1}
        else if(o.um){if(q<.5&&o.y<.9){o.dead=o.ok=1;G.umb=5;Snd.s('win');Snd.say('우산이다!');pop(W/2,H*.5,'우산!')}}
        else if(o.gp){if(q<(big?.62:.38)&&o.y<.9){o.dead=o.ok=1;good(p,px(p,o.u),H*.66,5,'win','황금똥!');burst(px(p,o.u),H*.7,'#ffd23f',36)}}
        else if(q<(big?.62:.38)&&o.y<.9){o.dead=o.ok=1;good(p,px(p,o.u),H*.66,o.gold?2:1,'star','냠!');burst(px(p,o.u),H*.72,o.col,9)}}
      if(o.y>1.1)o.dead=1}G.o=G.o.filter(o=>!o.dead)},
  draw(c){const u=unit();c.fillStyle='#6fc763';c.strokeStyle=INK;c.lineWidth=6;c.beginPath();c.roundRect(-20,H*.915,W+40,H*.2,20);c.fill();c.stroke();
    for(const o of G.o){const p=o.p,x=px(p,o.u),y=o.y*H,r=u*(p.L.trap?.62:.82);o.um?Art.umb(c,x,y,r*1.3):o.gp?(Art.poop(c,x,y,r*1.15,Math.sin(y/60)*.15,'#ffc928'),Art.star(c,x+r*.9,y-r,r*.28,'#fff',G.t*3)):o.bad?Art.poop(c,x,y,r*1.1,Math.sin(y/60)*.15):o.gold?Art.star(c,x,y,r,'#ffd23f',0,true):Art.candy(c,x,y,r,o.rot+y/300,o.col)}
    if(G.umb>0&&(G.umb>1||Math.sin(G.umb*20)>0))Art.umb(c,W/2,H*.6,Math.min(W*.46,H*.9)*(G.ps.length>1?1:.6),true);
    for(const p of G.ps){const x=px(p,p.pos);Art.pal(c,p.who,x,H*.84,u*.95,.35+p.hop*.6,p.hop*16,!p.sq);if(p.sq)Art.poop(c,x,H*.84-u*(p.who==='big'?1.35:.95),u*.42)}}},

{id:'memo',name:'반짝 기억',sub:'빛난 순서를 외워요',dur:70,how:'반짝인 과일을 순서대로 짚어요!',trap:'손을 대고 살살 흔들면 짚어져요',bpm:0,
  init(){G.rl=null;for(const p of G.ps){const L=p.L,P=L.trap?[[0,.05],[1,.05],[0,1],[1,1]]:[[0,.55],[1,.55]];p.pad=P.map(([a,b],i)=>({x:sx(p,a),y:sy(p,b),r:unit()*(L.trap?.95:1.08),k:['melon','orange','straw','peach'][i],q:0,on:0}));p.len=L.trap?2:1;newSeq(p)}},
  step(dt){if(G.ps.length>1&&G.t>50){relay(dt);return}for(const p of G.ps){for(const a of p.pad)a.on=Math.max(0,a.on-dt*2);p.st+=dt;const slow=p.L.trap?.62:.95;
      if(p.ph==='show'){const i=Math.floor((p.st-.7)/slow);if(i>p.si&&i<p.seq.length){p.si=i;const a=p.seq[i];p.pad[a].on=1;Snd.s('star',[0,2,4,7][a])}if(p.st>.9+slow*p.seq.length){p.ph='do';p.st=0;p.i2=0;p.lock=.35}}
      else if(p.ph==='do'){p.lock-=dt;if(p.lock<=0){p.pad.forEach((a,i)=>{const h=Mo.hit(a.x,a.y,a.r*.85,now());a.q=Math.max(0,a.q+(h?dt/(p.L.trap?.42:.34):-dt*2.2));if(a.q>=1&&p.lock<=0){for(const b of p.pad)b.q=0;p.lock=.5;p.st=0;
            if(i===p.seq[p.i2]){a.on=1;Snd.s('star',[0,2,4,7][i]);p.i2++;if(p.i2>=p.seq.length){const n=p.seq.length;good(p,inX(p,.5),H*.42,n,'','+'+n+' 딩동댕!');burst(inX(p,.5),H*.45,p.col,24);p.streak=(p.streak||0)+1;if(p.L.trap)p.len=Math.min(6,p.len+1);else if(p.streak%3===0)p.len=Math.min(3,p.len+1);p.ph='ok';p.st=0}}
            else if(p.L.trap){miss(p,a.x,a.y,'다시 봐요');p.len=Math.max(2,p.len-1);p.ph='ok';p.st=0}}})}
        if(p.st>9){p.ph='show';p.st=0;p.si=-1}}
      else if(p.st>1)newSeq(p)}G.max+=dt*.24*G.ps.length},
  draw(c){for(const p of G.ps){for(const a of p.pad){c.fillStyle=a.on?'#ffd23f':p.ph==='do'?'#ffffffcc':'#ffffff77';c.strokeStyle=INK;c.lineWidth=7;c.beginPath();c.arc(a.x,a.y,a.r*(1.12+a.on*.18),0,TAU);c.fill();c.stroke();if(a.q>0){c.strokeStyle=p.col;c.lineWidth=14;c.beginPath();c.arc(a.x,a.y,a.r*1.12,-Math.PI/2,-Math.PI/2+TAU*Math.min(1,a.q));c.stroke()}Art.fruit(c,a.k,a.x,a.y,a.r*(.7+a.on*.2))}
      if(G.rl){const r=G.rl,n=r.seq[r.i];if(r.ph==='do'&&n&&n[0]===p.i&&r.st>3.5)fly(c,p.pad[n[1]]);if(p.i===0){Art.text(c,r.ph==='do'?'번갈아 짚어요!':r.ph==='ok'?'해냈다!':'이어서 외우기! 잘 봐요',W/2,H*.17,unit()*.72,'#ffd23f');r.seq.forEach((s,i)=>{c.fillStyle=i<r.i||r.ph==='show'?G.ps[s[0]].col:'#fff';c.strokeStyle=INK;c.lineWidth=4;c.beginPath();c.arc(W/2+(i-(r.seq.length-1)/2)*40,H*.245,13,0,TAU);c.fill();c.stroke()})}continue}
      if(p.ph==='do'&&p.st>3.5)fly(c,p.pad[p.seq[p.i2]]);
      Art.text(c,p.ph==='show'?'잘 봐요':p.ph==='do'?'따라 해요!':'',inX(p,.5),H*.17,unit()*.72,p.ph==='do'?'#ffd23f':'#fff');if(p.ph!=='ok')for(let i=0;i<p.seq.length;i++){c.fillStyle=p.ph==='do'&&i<p.i2?p.col:'#fff';c.strokeStyle=INK;c.lineWidth=4;c.beginPath();c.arc(inX(p,.5)+(i-(p.seq.length-1)/2)*34,H*.245,11,0,TAU);c.fill();c.stroke()}}}}
);
// 길 위의 자리: u는 가로(-1~1), z는 멀리(1)~코앞(0)
function road(p,u,_,z=0){const s=1/(1+Math.max(-.05,z)*7),s0=1/8,q=(s-s0)/(1-s0),w=p.x1-p.x0,hz=H*.4,bend=Math.sin(p.d*.9)*w*.16;return{x:p.x0+w/2+bend*(1-q)**2+u*Math.min(w*.3,H*.42)*s,y:hz+(H*.9-hz)*q,s}}
const rocketY=p=>H*(.84-.5*p.alt),px=(p,u)=>p.x0+(p.x1-p.x0)*(.5+u*.37);
function newSeq(p){let l=-1;p.seq=Array.from({length:p.len},()=>{let a;do a=Math.floor(Math.random()*p.pad.length);while(a===l&&p.pad.length>2);return l=a});p.ph='show';p.st=0;p.si=-1;p.i2=0}
function foam(p){const{gw,gh}=Mo,r=reach(p),k=gw/W;p.rc=r;p.done=0;p.mk=0;p.cl=0;p.tot=0;p.fm=new Float32Array(gw*gh);p.sh=p.fm.map(()=>Math.random()<.6?1:0);p.hid=pick(['big','small','bear','mole','star','melon','moon','poop'].filter(h=>h!==p.hid));
  const cx=(r.x[0]+r.x[1])/2*k,cy=(r.y[0]+r.y[1])/2*k,rx=(r.x[1]-r.x[0])*.53*k,ry=(r.y[1]-r.y[0])*.56*k;for(let y=0;y<gh;y++)for(let x=0;x<gw;x++)if(Math.abs((x-cx)/rx)**3+Math.abs((y-cy)/ry)**3<1){p.fm[y*gw+x]=1;p.tot++}
  p.ar=p.fm.map(v=>v>0?1:0);p.oc=null;p.rbs=[.25,.75].map(a=>({x:r.x[0]+(r.x[1]-r.x[0])*a,y:r.y[0]+(r.y[1]-r.y[0])*rnd(.25,.75),r:unit()*.62}));
  p.bb=Array.from({length:26},()=>{const a=rnd(0,TAU),q=Math.sqrt(Math.random())*.95,x=cx+Math.cos(a)*q*rx,y=cy+Math.sin(a)*q*ry;return{x:x/k,y:y/k,r:rnd(12,34),k:Math.round(y)*gw+Math.round(x)}}).filter(b=>p.fm[b.k]);
  if(!p.fc){p.fc=document.createElement('canvas');p.fx=p.fc.getContext('2d')}if(p.fc.width!==gw||p.fc.height!==gh){p.fc.width=gw;p.fc.height=gh}p.im=p.fx.createImageData(gw,gh)}
const ufoAt=p=>[sx(p,p.us?1:0),sy(p,.35)+Math.sin(G.t*3)*12];
function wipeFun(p,dt){const t=now(),{gw,gh}=Mo,k=gw/W;
  for(const b of p.rbs)if(!b.off&&Mo.hit(b.x,b.y,b.r,t)){b.off=1;Snd.s('win');pop(b.x,b.y,'펑!');for(const q of['#ff8fab','#ffd23f','#9df0a0','#8fd9ff'])burst(b.x,b.y,q,8);const X=b.x*k,Y=b.y*k,R=p.L.trap?7:6;for(let j=0;j<gh;j++)for(let i=0;i<gw;i++)if((i-X)**2+(j-Y)**2<R*R)p.fm[j*gw+i]=0}
  if(!p.L.trap)return;p.on-=dt;if(!p.oc&&p.on<=0){p.on=11;p.oc={t:0,d:Math.random()<.5?1:-1}}
  const o=p.oc;if(o){o.t+=dt;const r=p.rc,f=o.t/5;o.x=r.x[0]+(r.x[1]-r.x[0])*(o.d>0?f:1-f);o.y=(r.y[0]+r.y[1])/2+Math.sin(o.t*2.4)*(r.y[1]-r.y[0])*.3;
    if(o.t>.6&&Mo.hit(o.x,o.y,unit()*.8,t)){p.oc=null;good(p,o.x,o.y,1,'bonk','저리 가!');burst(o.x,o.y,'#a98be0',16);return}if(f>=1){p.oc=null;return}
    const X=o.x*k,Y=o.y*k;for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const a=Math.round(Y+j)*gw+Math.round(X+i);if(i*i+j*j<10&&p.ar[a])p.fm[a]=1}}}
function fly(c,a){const t=G.t*3,x=a.x+Math.cos(t)*a.r*1.35,y=a.y+Math.sin(t*1.3)*a.r*1.1;c.fillStyle='rgba(255,240,120,.35)';c.beginPath();c.arc(x,y,34,0,TAU);c.fill();Art.star(c,x,y,15,'#fff27a',t)}
function relay(dt){let r=G.rl;if(!r){r=G.rl={ph:'show',st:-.6,i:0,si:-1,seq:[0,1,0,1].map(i=>[i,Math.floor(Math.random()*G.ps[i].pad.length)])};G.max+=10;Snd.say('이어서 외우기! 둘이 번갈아 짚어요!');for(const p of G.ps){p.ph='rl';for(const a of p.pad)a.q=0}}
  for(const p of G.ps)for(const a of p.pad)a.on=Math.max(0,a.on-dt*2);r.st+=dt;
  if(r.ph==='show'){const i=Math.floor((r.st-1.2)/.85);if(i>r.si&&i<4&&i>=0){r.si=i;const[p,a]=r.seq[i];G.ps[p].pad[a].on=1;Snd.s('star',[0,2,4,7][a])}if(r.st>1.4+.85*4){r.ph='do';r.st=0;r.lk=.3}for(const p of G.ps)p.ph=r.ph}
  else if(r.ph==='do'){const[p,a]=r.seq[r.i],P=G.ps[p],A=P.pad[a];r.lk-=dt;for(const q of G.ps)q.ph=q===P?'do':'rl';const h=Mo.hit(A.x,A.y,A.r*.85,now());A.q=r.lk>0?0:Math.max(0,A.q+(h?dt/.36:-dt*2));if(A.q>=1){A.q=0;A.on=1;r.lk=.3;r.st=0;r.i++;Snd.s('star',[0,2,4,7][a]);burst(A.x,A.y,P.col,16);if(r.i>=4){r.ph='ok';for(const q of G.ps){q.ph='ok';good(q,inX(q,.5),H*.45,5,'win','둘이 해냈다!')}}}}
  else if(r.st>2)G.t=99}
