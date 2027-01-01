// ===== 그림 =====  모두 (c, x, y, r) : c=캔버스, r=대략의 반지름
const INK='#3d2a4a',TAU=Math.PI*2;
const Art={
  at(c,x,y,s,rot,f){c.save();c.translate(x,y);if(rot)c.rotate(rot);c.scale(s,s);c.lineWidth=5;c.lineJoin=c.lineCap='round';c.strokeStyle=INK;f();c.restore()},
  el(c,x,y,rx,ry,fill,line=true,rot=0){c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(line)c.stroke()},
  path(c,d,fill,line=true){const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}if(line)c.stroke(p)},
  eyes(c,x,y,g,r=6,shut){for(const s of[-1,1]){if(shut){c.beginPath();c.arc(x+s*g,y,r,.15*Math.PI,.85*Math.PI);c.stroke()}else{Art.el(c,x+s*g,y,r,r*1.15,INK,false);Art.el(c,x+s*g+r*.3,y-r*.4,r*.35,r*.35,'#fff',false)}}},
  smile(c,x,y,r,open){c.beginPath();c.arc(x,y,r,.1*Math.PI,.9*Math.PI);if(open){c.closePath();c.fillStyle='#d9405f';c.fill()}c.stroke()},
  text(c,s,x,y,size,fill='#fff',line=INK,align='center'){c.font=size+'px Jua,"Apple SD Gothic Neo","Noto Sans KR",sans-serif';c.textAlign=align;c.textBaseline='middle';c.lineJoin='round';if(line){c.lineWidth=size*.24;c.strokeStyle=line;c.strokeText(s,x,y)}c.fillStyle=fill;c.fillText(s,x,y)},
  star(c,x,y,r,fill='#ffd23f',rot=0,face){Art.at(c,x,y,r/50,rot,()=>{c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?27:52;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.closePath();c.lineWidth=6;c.fillStyle=fill;c.stroke();c.fill();if(face){c.lineWidth=4;Art.eyes(c,0,-2,11,4.5);Art.smile(c,0,5,7)}})},
  // 과일: half가 -1/1이면 잘린 반쪽
  fruit(c,k,x,y,r,rot=0,half=0){const F=Art.F[k];Art.at(c,x,y,r/50,rot,()=>{
    if(half){c.save();c.beginPath();c.rect(half<0?-80:0,-90,80,180);c.clip();c.translate(0,0);Art.el(c,0,0,47,47,F.skin);Art.el(c,0,0,37,37,F.in,false);
      c.fillStyle=F.seed;for(let i=0;i<8;i++){const a=i*TAU/8+.2;c.beginPath();c.ellipse(Math.cos(a)*22,Math.sin(a)*22,3,5.5,a+Math.PI/2,0,TAU);c.fill()}c.restore();c.beginPath();c.moveTo(0,-47);c.lineTo(0,47);c.stroke();return}
    if(k==='straw'){Art.path(c,'M0 50C-32 34-48 4-40-18C-32-36 32-36 40-18C48 4 32 34 0 50Z',F.skin);c.fillStyle='#ffe48a';for(const[a,b]of[[-20,-4],[0,4],[20,-4],[-12,20],[12,20],[0,34]]){c.beginPath();c.ellipse(a,b,2.6,4,0,0,TAU);c.fill()}Art.path(c,'M0-26L-28-36L-12-40L0-54L12-40L28-36Z','#4fa84f')}
    else{Art.el(c,0,0,47,47,F.skin);
      if(k==='melon')for(const d of['M-30-34Q-16 0-30 34','M-8-46Q4 0-8 46','M16-43Q34 0 16 43']){c.lineWidth=8;c.strokeStyle='#1f6b39';c.stroke(new Path2D(d))}
      c.lineWidth=5;c.strokeStyle=INK;if(k!=='melon'){Art.path(c,'M0-44Q2-56 10-60');Art.path(c,'M4-48Q20-66 34-52Q20-40 4-48Z','#5cb85c')}}
    Art.el(c,-20,-20,8,13,'#ffffff88',false,.6);Art.eyes(c,0,4,15,5);Art.smile(c,0,11,8,true)})},
  F:{melon:{skin:'#3fa35b',in:'#ff5d6c',seed:'#3d2a4a'},orange:{skin:'#ff9a2e',in:'#ffc46b',seed:'#fff0c9'},apple:{skin:'#e8414f',in:'#fff3cf',seed:'#7a4a2b'},peach:{skin:'#ff9fb0',in:'#ffe0c2',seed:'#d97b66'},straw:{skin:'#f2455f',in:'#ff9db0',seed:'#fff'}},
  chili(c,x,y,r,rot=0){Art.at(c,x,y,r/50,rot,()=>{Art.path(c,'M-26-30C-34 6-10 44 34 52C18 30 26-4 24-30Z','#d61f2c');Art.path(c,'M-30-30Q0-50 28-30Q0-20-30-30Z','#4fa84f');Art.path(c,'M0-40Q0-56 14-58');Art.eyes(c,0,-4,11,5);c.beginPath();c.moveTo(-18,-16);c.lineTo(-6,-11);c.moveTo(18,-16);c.lineTo(6,-11);c.moveTo(-6,14);c.quadraticCurveTo(0,8,7,14);c.stroke()})},
  mole(c,x,y,r,hit,hat){Art.at(c,x,y,r/50,0,()=>{Art.path(c,'M-42 60V0C-42-58 42-58 42 0V60Z','#9a6644');Art.el(c,0,14,28,22,'#f3cfa4');Art.el(c,0,2,9,7,'#f2557d');Art.eyes(c,0,-14,17,6,hit);Art.smile(c,0,12,9,true);for(const s of[-1,1]){Art.el(c,s*36,38,11,9,'#f3cfa4')}
    if(hat){Art.path(c,'M-30-36Q0-52 30-36L24-62Q0-74-24-62Z',hat);Art.path(c,'M-42-34Q0-54 42-34',null)}if(hit)for(const s of[-1,0,1])Art.star(c,s*30,-66+Math.abs(s)*10,11)})},
  hog(c,x,y,r){Art.at(c,x,y,r/50,0,()=>{c.beginPath();for(let i=0;i<=22;i++){const a=Math.PI+i*Math.PI/22,q=i%2?64:46;c.lineTo(Math.cos(a)*q,Math.sin(a)*q+4)}c.lineTo(46,60);c.lineTo(-46,60);c.closePath();c.fillStyle='#5b4a78';c.fill();c.stroke();Art.el(c,0,14,32,32,'#ffe2bd');Art.eyes(c,0,6,13,5);Art.el(c,0,17,6,5,INK,false);Art.smile(c,0,22,7)})},
  hole(c,x,y,r,front){Art.at(c,x,y,r/50,0,()=>{if(!front)Art.el(c,0,48,62,19,'#3d2a4a');else{Art.path(c,'M-66 46Q-62 74-30 72Q0 84 30 72Q62 74 66 46Q40 66 0 66Q-40 66-66 46Z','#62bd57')}})},
  ball(c,x,y,r,rot=0,col='#f2557d'){Art.at(c,x,y,r/50,rot,()=>{Art.el(c,0,0,48,48,'#fff');c.save();c.beginPath();c.arc(0,0,48,0,TAU);c.clip();c.beginPath();for(let i=0;i<5;i++){const a=i*TAU/5;c.lineTo(Math.cos(a)*18,Math.sin(a)*18)}c.closePath();c.fillStyle=col;c.fill();c.stroke();for(let i=0;i<5;i++){const a=i*TAU/5;c.beginPath();c.moveTo(Math.cos(a)*18,Math.sin(a)*18);c.lineTo(Math.cos(a)*36,Math.sin(a)*36);c.stroke();Art.el(c,Math.cos(a)*50,Math.sin(a)*50,16,16,col)}c.restore();Art.el(c,0,0,48,48,null)})},
  // 누나 짝꿍 토끼, 동생 짝꿍 하마. arm: 0 내림 ~ 1 번쩍
  pal(c,who,x,y,r,arm=.5,hop=0,happy=1){Art.at(c,x,y-hop,r/100,0,()=>{const J=who==='big',skin=J?'#fff':'#a9b4dd',cloth=J?'#f2557d':'#16a3b1';c.lineWidth=6;
    for(const s of[-1,1]){Art.el(c,s*20,92,17,11,skin);c.save();c.translate(s*32,42);c.rotate(-s*(.35+arm*2.2));Art.el(c,0,24,11,27,skin);c.restore()}
    Art.path(c,'M-32 34Q-44 88-26 90H26Q44 88 32 34Z',cloth);Art.star(c,0,64,12,'#ffd23f');
    if(J){for(const s of[-1,1]){Art.el(c,s*22,-72,14,40,skin,true,s*.16);Art.el(c,s*22,-70,6,26,'#ffb3c5',false,s*.16)}Art.el(c,0,0,54,46,skin);Art.eyes(c,0,-4,22,8);Art.el(c,0,8,5,4,'#f2557d',false);Art.smile(c,0,13,10,happy);for(const s of[-1,1])Art.el(c,s*36,12,9,6,'#ffb3c5',false)}
    else{for(const s of[-1,1])Art.el(c,s*34,-42,12,12,skin);Art.el(c,0,-8,48,42,skin);Art.eyes(c,0,-20,20,8);Art.el(c,0,18,52,28,'#c9d0ee');for(const s of[-1,1])Art.el(c,s*16,8,5,4,INK,false);Art.smile(c,0,20,14,happy);for(const s of[-1,1])Art.el(c,s*38,-4,8,6,'#ff9fb0',false)}})},
  bear(c,x,y,r,look){Art.at(c,x,y,r/100,0,()=>{c.lineWidth=6;for(const s of[-1,1]){Art.el(c,s*48,-52,22,22,'#c98548');if(look)Art.el(c,s*48,-52,11,11,'#f6cf9c',false)}Art.path(c,'M-60 30Q-78 110-50 112H50Q78 110 60 30Z','#7d5bd0');Art.el(c,0,0,72,62,'#c98548');
    if(look){for(const s of[-1,1]){Art.el(c,s*28,-10,17,19,'#fff');Art.el(c,s*28,-8,8,9,INK,false)}Art.el(c,0,24,26,19,'#f6cf9c');Art.el(c,0,16,9,7,INK,false);c.beginPath();c.moveTo(-8,31);c.lineTo(8,31);c.stroke()}
    else{Art.el(c,0,92,13,11,'#c98548');c.beginPath();c.moveTo(-14,-30);c.quadraticCurveTo(0,-40,14,-30);c.stroke()}})},
  cloud(c,x,y,r){c.fillStyle='#fff';c.beginPath();for(const[a,b,q]of[[-.9,.15,.45],[-.3,-.2,.6],[.4,-.1,.55],[.95,.2,.4]]){c.moveTo(x+a*r+q*r,y+b*r);c.arc(x+a*r,y+b*r,q*r,0,TAU)}c.fill()},
  card(c,id,w,h,t=0){const s=Math.min(w/250,h/200);c.save();c.translate(w/2,h/2);c.scale(s,s);
    if(id==='fruit'){Art.fruit(c,'melon',-24,6,58,-.5,-1);Art.fruit(c,'melon',14,-4,58,-.3,1);c.strokeStyle='#fff';c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(-40,86);c.quadraticCurveTo(0,0,52,-84);c.stroke();c.strokeStyle=INK;c.lineWidth=3;c.stroke();Art.fruit(c,'straw',84,48,32,.3);Art.fruit(c,'orange',-88,-48,28,-.2)}
    if(id==='mole'){for(const[x,y,q,hat]of[[-62,-6,44,'#16a3b1'],[58,22,54,'#f2557d']]){Art.hole(c,x,y,q);Art.mole(c,x,y,q,false,hat);Art.hole(c,x,y,q,true)}}
    if(id==='keep'){c.strokeStyle='#fff';c.lineWidth=7;c.strokeRect(-104,-74,208,150);c.lineWidth=2;c.beginPath();for(let i=-4;i<5;i++){c.moveTo(i*23,-74);c.lineTo(i*23,76)}for(let i=-3;i<4;i++){c.moveTo(-104,i*22);c.lineTo(104,i*22)}c.strokeStyle='#8a7c94';c.stroke();c.strokeStyle=INK;c.lineWidth=5;c.strokeRect(-108,-78,216,158);Art.pal(c,'small',-28,12,58,1);Art.ball(c,62,-28,36,.4)}
    if(id==='ice'){Art.bear(c,0,-6,74,true);for(const[x,y]of[[-100,-40],[100,-46],[-98,50],[98,50]]){c.strokeStyle='#3aa7d8';c.lineWidth=6;c.lineCap='round';c.beginPath();for(let i=0;i<3;i++){const a=i*Math.PI/3;c.moveTo(x-Math.cos(a)*18,y-Math.sin(a)*18);c.lineTo(x+Math.cos(a)*18,y+Math.sin(a)*18)}c.stroke()}}
    if(id==='beat'){for(const[x,y,r,f]of[[-66,-28,40,'#ff8fab'],[64,-36,36,'#5fd0d9'],[0,34,50,'#ffd23f']]){c.strokeStyle=INK;c.lineWidth=4;c.setLineDash([10,9]);c.beginPath();c.arc(x,y,r*1.22,0,TAU);c.stroke();c.setLineDash([]);Art.star(c,x,y,r,f,0,true)}}
    c.restore()},
  scene(c,w,h,t){ // 첫 화면 놀이터
    c.fillStyle='#ffd23f';c.fillRect(0,0,w,h);const u=Math.min(w/9,h/4.4);
    c.fillStyle='#ffe483';for(let i=0;i<14;i++){const a=i*TAU/14+t*.05;c.beginPath();c.moveTo(w/2,h*1.05);c.lineTo(w/2+Math.cos(a)*w,h*1.05+Math.sin(a)*w);c.lineTo(w/2+Math.cos(a+.2)*w,h*1.05+Math.sin(a+.2)*w);c.fill()}
    Art.cloud(c,w*.1,h*.24,u*.55);Art.cloud(c,w*.9,h*.2,u*.6);
    c.fillStyle='#7ccc6a';c.beginPath();c.moveTo(0,h);c.lineTo(0,h*.82);c.quadraticCurveTo(w*.25,h*.66,w*.5,h*.8);c.quadraticCurveTo(w*.76,h*.92,w,h*.76);c.lineTo(w,h);c.fill();c.fillStyle='#58b368';c.beginPath();c.ellipse(w/2,h*1.06,w*.75,h*.17,0,0,TAU);c.fill();
    const hop=i=>Math.abs(Math.sin(t*3+i))*u*.28;
    Art.pal(c,'big',w/2-u*1.25,h-u*1.25,u*1.05,.9,hop(0));Art.pal(c,'small',w/2+u*1.25,h-u*1.12,u*.9,1,hop(1.4));
    const k=Math.min(1,w/900),b=(i,a)=>Math.sin(t*2+i)*a;
    Art.fruit(c,'melon',w/2-w*.27,h*.55+b(0,8),u*.6,-.3+b(0,.1));Art.ball(c,w/2+w*.27,h*.53+b(2,8),u*.56,t);Art.star(c,w/2,h*.56+b(1,8),u*.42,'#fff',b(1,.15),true);
    if(w>700){Art.fruit(c,'straw',w*.1,h*.64+b(3,8),u*.46,.3);Art.mole(c,w*.9,h*.79,u*.5,false,'#16a3b1');Art.hole(c,w*.9,h*.79,u*.5,true)}}
};
