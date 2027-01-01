// ===== 소리 =====  파일 없이 바로 만들어 낸다
const Snd={ac:null,
  init(){try{if(!Snd.ac){const A=Snd.ac=new(window.AudioContext||window.webkitAudioContext)();Snd.out=A.createGain();Snd.out.gain.value=.55;Snd.out.connect(A.destination);Snd.mus=A.createGain();Snd.mus.gain.value=.5;Snd.mus.connect(Snd.out);
    const b=Snd.nb=A.createBuffer(1,A.sampleRate*.4,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}Snd.ac.resume?.()?.catch?.(()=>{})}catch{}},
  n(f,d=.15,type='triangle',v=.3,at=0,to=0,bus){const A=Snd.ac;if(!A)return;const t=Math.max(A.currentTime,at||A.currentTime),o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(bus||Snd.out);o.start(t);o.stop(t+d+.02)},
  z(d=.1,v=.2,f=3000,at=0,bus){const A=Snd.ac;if(!A)return;const t=Math.max(A.currentTime,at||0),s=A.createBufferSource(),q=A.createBiquadFilter(),g=A.createGain();s.buffer=Snd.nb;q.type='bandpass';q.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(q).connect(g).connect(bus||Snd.out);s.start(t);s.stop(t+d)},
  s(k,i=0){const now=Snd.ac?.currentTime||0,N=Snd.n,P=[523,587,659,784,880,1047,1175,1319];
    if(k==='cut'){Snd.z(.13,.5,4200);N(P[i%8],.18,'triangle',.3)}
    if(k==='bonk'){N(240,.16,'square',.16,0,90);N(P[i%8],.16,'triangle',.25,now+.04)}
    if(k==='save'){N(170,.2,'sine',.6,0,70);N(P[i%8],.2,'triangle',.28,now+.03)}
    if(k==='star'){N(P[i%8]*1,.35,'triangle',.32);N(P[i%8]*2,.3,'sine',.14)}
    if(k==='oops'){N(330,.3,'sawtooth',.12,0,150)}
    if(k==='tick')N(660,.12,'square',.13);if(k==='go')[784,1047,1319].forEach((f,j)=>N(f,.25,'triangle',.3,now+j*.07));
    if(k==='win')[523,659,784,1047,784,1047,1319].forEach((f,j)=>N(f,.28,'triangle',.3,now+j*.12));
    if(k==='clap'){Snd.z(.12,1,1600);Snd.z(.2,.6,2600,now+.01);[784,1047,1568].forEach((f,j)=>N(f,.3,'triangle',.25,now+.08+j*.05))}
    if(k==='drum'){if(i%2)Snd.z(.16,.55,6500);else N(190,.22,'sine',.8,0,60)}if(k==='splash')Snd.z(.35,.7,900);if(k==='achoo'){Snd.z(.3,.6,2400);N(500,.2,'square',.1,0,180)}
    if(k==='ui')N(700,.1,'triangle',.25,0,1000);if(k==='ice')[1568,1319,1047].forEach((f,j)=>N(f,.4,'sine',.25,now+j*.06))},
  say(s){if(window.AndroidApp){AndroidApp.say(s);return}try{const q=speechSynthesis;q.cancel();const u=new SpeechSynthesisUtterance(s);u.lang='ko-KR';u.rate=1.05;u.pitch=1.25;const v=q.getVoices().find(v=>/^ko/i.test(v.lang));if(v)u.voice=v;q.speak(u)}catch{}},
  // 음악: 16분음표마다 미리 예약
  play(bpm=116){Snd.stop();if(!bpm)return;const A=Snd.ac;if(!A)return;const sp=60/bpm/4;Snd.t0=A.currentTime+.12;let i=0;const C=[[261.6,329.6,392],[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7]],L=[0,-1,2,-1,1,-1,2,0,-1,2,-1,1,2,-1,1,-1];
    Snd.gain(.5);Snd.tm=setInterval(()=>{const behind=Math.floor((A.currentTime-Snd.t0)/sp);if(behind>i)i=behind;while(Snd.t0+i*sp<A.currentTime+.25){const t=Snd.t0+i*sp,b=i%16,c=C[Math.floor(i/16)%4],m=Snd.mus;
      if(b%4===0)Snd.n(130,.12,'sine',.7,t,45,m);if(b%8===4)Snd.z(.12,.35,1800,t,m);if(b%2===0)Snd.z(.04,.12,8000,t,m);
      if([0,3,6,8,11,14].includes(b))Snd.n(c[0]/2,.16,'triangle',.4,t,0,m);if(L[b]>=0)Snd.n(c[L[b]]*2,.14,'square',.07,t,0,m);i++}},60)},
  gain(v){if(Snd.ac)Snd.mus.gain.setTargetAtTime(v,Snd.ac.currentTime,.03)},
  stop(){clearInterval(Snd.tm);Snd.tm=0;if(Snd.ac)Snd.gain(0)},
  clock(){return Snd.tm&&Snd.ac?.state==='running'?Snd.ac.currentTime-Snd.t0:null}
};
