// ===== 그림 더하기 (운전·로켓·닦기·똥 피하기·기억) =====
Object.assign(Art,{
  // 뒤에서 본 자동차와 운전하는 짝꿍
  car(c,who,x,y,r,tilt=0){const col=who==='big'?'#f2557d':'#16a3b1',J=who==='big',skin=J?'#fff':'#a9b4dd';Art.at(c,x,y,r/100,tilt,()=>{c.lineWidth=7;Art.el(c,0,62,112,16,'rgba(40,20,50,.3)',false);
    for(const s of[-1,1]){c.beginPath();c.roundRect(s*78-20,18,40,48,12);c.fillStyle='#4a4256';c.fill();c.stroke()}
    if(J)for(const s of[-1,1])Art.el(c,s*16,-112,10,30,skin,true,s*.16);else for(const s of[-1,1])Art.el(c,s*28,-96,10,10,skin);Art.el(c,0,-64,42,36,skin);Art.el(c,0,-52,J?8:13,7,J?'#ffb3c5':'#c9d0ee',false);
    Art.path(c,'M-66-20L-50-52Q0-62 50-52L66-20Z','#d8f3ff');c.beginPath();c.roundRect(-92,-24,184,68,26);c.fillStyle=col;c.fill();c.stroke();
    for(const s of[-1,1])Art.el(c,s*66,6,15,12,'#ff4040');c.beginPath();c.roundRect(-30,0,60,26,8);c.fillStyle='#fff';c.fill();c.stroke();Art.star(c,0,13,9);c.beginPath();c.roundRect(-84,34,168,14,7);c.fillStyle='#fff';c.fill();c.stroke()})},
  cone(c,x,y,r){Art.at(c,x,y,r/50,0,()=>{Art.path(c,'M-10-50H10L30 34H-30Z','#ff7a2e');Art.path(c,'M-19-14H19L24 8H-24Z','#fff');c.beginPath();c.roundRect(-44,30,88,16,6);c.fillStyle='#ff7a2e';c.fill();c.stroke()})},
  poop(c,x,y,r,rot=0,col='#a8703f'){Art.at(c,x,y,r/50,rot,()=>{Art.path(c,'M-46 44C-64 30-50 8-34 8C-46-8-32-22-18-20C-22-36-4-38 4-56C22-44 24-30 16-20C34-22 46-6 34 8C52 8 62 32 46 44Z',col);c.lineWidth=4;c.beginPath();c.moveTo(-30,9);c.quadraticCurveTo(0,18,26,8);c.moveTo(-14,-20);c.quadraticCurveTo(4,-14,14,-21);c.stroke();for(const s of[-1,1]){Art.el(c,s*14,20,9,10,'#fff');Art.el(c,s*14,22,4,5,INK,false)}Art.smile(c,0,30,9,true)})},
  candy(c,x,y,r,rot=0,col='#ff8fab'){Art.at(c,x,y,r/50,rot,()=>{for(const s of[-1,1])Art.path(c,`M${s*26} 0L${s*56}-24Q${s*48} 0 ${s*56} 24Z`,'#fff');Art.el(c,0,0,32,32,col);c.strokeStyle='#fff';c.lineWidth=7;c.beginPath();c.arc(0,0,16,0,4.4);c.stroke()})},
  rocket(c,who,x,y,r,pw=0,t=0){const J=who==='big',col=J?'#f2557d':'#16a3b1';Art.at(c,x,y,r/100,Math.sin(t*30)*.02*pw,()=>{c.lineWidth=7;if(pw>.05){const f=40+90*pw+Math.sin(t*40)*10;Art.path(c,`M-34 74Q-30 ${74+f*.6} 0 ${74+f}Q30 ${74+f*.6} 34 74Z`,'#ff7a2e');Art.path(c,`M-17 74Q-14 ${74+f*.35} 0 ${74+f*.6}Q14 ${74+f*.35} 17 74Z`,'#ffd23f',false)}
    for(const s of[-1,1])Art.path(c,`M${s*40} 20Q${s*84} 44 ${s*74} 92L${s*34} 70Z`,col);Art.path(c,'M0-124Q56-70 50 20L38 78H-38L-50 20Q-56-70 0-124Z','#fff');Art.path(c,'M0-124Q34-94 44-58H-44Q-34-94 0-124Z',col);Art.el(c,0,-6,35,35,'#bfeaff');c.save();c.beginPath();c.arc(0,-6,32,0,TAU);c.clip();
    const k=J?'#fff':'#a9b4dd';Art.el(c,0,4,25,22,k);if(J)for(const s of[-1,1])Art.el(c,s*11,-22,6,14,k);Art.eyes(c,0,0,10,4);Art.smile(c,0,7,6,true);c.restore();Art.el(c,0,-6,35,35,null)})},
  moon(c,x,y,r){Art.at(c,x,y,r/50,0,()=>{Art.el(c,0,0,48,48,'#ffe9a0');for(const[a,b,q]of[[-26,-18,8],[24,24,9],[28,-20,5]])Art.el(c,a,b,q,q,'#f0cf6c',false);Art.eyes(c,0,-2,14,5);Art.smile(c,0,8,9,true)})}
});
const card0=Art.card;
Art.card=(c,id,w,h)=>{if(!['car','rocket','wipe','poop','memo'].includes(id))return card0(c,id,w,h);const s=Math.min(w/250,h/200);c.save();c.translate(w/2,h/2);c.scale(s,s);
  if(id==='car'){Art.path(c,'M-26-78H26L118 88H-118Z','#756b80');c.strokeStyle='#fff';c.lineWidth=7;c.beginPath();for(const[a,b]of[[-70,-52],[-30,0]]){c.moveTo(0,a);c.lineTo(0,b)}c.stroke();Art.car(c,'big',0,34,62);Art.star(c,-58,-34,18);Art.cone(c,74,-10,24)}
  if(id==='rocket'){Art.moon(c,74,-52,36);Art.rocket(c,'small',-18,-4,66,.7,.3);Art.star(c,-88,-50,14);Art.star(c,66,50,12)}
  if(id==='wipe'){Art.pal(c,'big',-6,-2,70,1);c.fillStyle='#fff';c.strokeStyle='#8ecbe0';c.lineWidth=4;for(const[x,y,r]of[[-88,62,34],[-46,78,28],[0,82,30],[50,76,32],[92,56,34],[104,8,24],[-106,16,24]]){c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.stroke()}for(const[x,y,r]of[[84,-50,14],[-84,-42,18],[104,-74,8]]){c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()}}
  if(id==='poop'){Art.poop(c,-62,-34,40,-.2);Art.candy(c,72,-44,32,.5);Art.pal(c,'small',18,40,56,1)}
  if(id==='memo'){[['melon',-60,-44],['orange',60,-44],['straw',-60,46],['peach',60,46]].forEach(([k,x,y],i)=>{if(!i){c.fillStyle='#ffd23f';c.beginPath();c.arc(x,y,50,0,TAU);c.fill();c.strokeStyle=INK;c.lineWidth=4;c.stroke()}Art.fruit(c,k,x,y,i?30:38)})}
  c.restore()};
