// ===== 움직임 알아보기 =====
// 사람 모양을 찾지 않는다. 카메라 그림을 작은 칸으로 나누고, 조금 전과 달라진 칸을 "움직인 칸"으로 본다.
// 칸 좌표는 화면과 같다(거울처럼 뒤집고, 화면에 꽉 차게 잘린 그대로).
const Mo={gw:80,gh:45,last:null,cur:null,ref:null,refT:0,amt:[0,0],sens:1,live:false,frames:0,pulse:[0,0],
  cv:document.createElement('canvas'),glow:document.createElement('canvas'),
  size(w,h){Mo.gw=Math.round(w>=h?84:84*w/h);Mo.gh=Math.round(Mo.gw*h/w);Mo.cv.width=Mo.glow.width=Mo.gw;Mo.cv.height=Mo.glow.height=Mo.gh;Mo.x=Mo.cv.getContext('2d',{willReadFrequently:true});Mo.g=Mo.glow.getContext('2d');Mo.last=new Float64Array(Mo.gw*Mo.gh).fill(-1e9);Mo.ref=null;Mo.hx=new Float32Array(Mo.gw);Mo.hy=[new Float32Array(Mo.gh),new Float32Array(Mo.gh)];Mo.img=Mo.g.createImageData(Mo.gw,Mo.gh);Mo.W=w;Mo.H=h},
  clear(){Mo.last?.fill(-1e9);Mo.amt=[0,0]},
  see(v,t){ // 카메라 그림 한 장
    if(v.readyState<2||!v.videoWidth||t-Mo.refT<45)return;
    const{gw,gh,x}=Mo,s=Math.max(gw/v.videoWidth,gh/v.videoHeight),w=v.videoWidth*s,h=v.videoHeight*s;
    x.save();x.translate(gw,0);x.scale(-1,1);x.imageSmoothingQuality='medium';x.drawImage(v,(gw-w)/2,(gh-h)/2,w,h);x.restore();
    const d=x.getImageData(0,0,gw,gh).data,n=gw*gh,g=new Float32Array(n);for(let i=0;i<n;i++)g[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11;
    Mo.feed(g,t)},
  feed(g,t){const{gw,gh}=Mo,n=gw*gh,r=Mo.ref,gap=t-Mo.refT;Mo.ref=g;Mo.refT=t;Mo.frames++;if(!r||gap>500)return;
    // 카메라가 스스로 밝기를 바꾸면 전체가 함께 변하므로 그만큼 뺀다
    let m=0;for(let i=0;i<n;i++)m+=g[i]-r[i];m/=n;
    const a=new Float32Array(n);let q=0,k=0;for(let i=0;i<n;i++){a[i]=Math.abs(g[i]-r[i]-m);if(a[i]<12){q+=a[i];k++}}
    const th=Math.max(9,7+q/Math.max(1,k)*3.2)*Mo.sens,hot=new Uint8Array(n);let c=0;for(let i=0;i<n;i++)if(a[i]>th){hot[i]=1;c++}
    if(c>n*.62){Mo.amt=[0,0];return} // 태블릿이 흔들렸거나 불이 켜진 것
    for(const h of[Mo.hx,...Mo.hy])for(let i=0;i<h.length;i++)h[i]*=.994;
    const s=[0,0];for(let y=1;y<gh-1;y++)for(let x=1;x<gw-1;x++){const i=y*gw+x;if(!hot[i])continue;if(hot[i-1]+hot[i+1]+hot[i-gw]+hot[i+gw]<2)continue;Mo.last[i]=t;const k=x*2<gw?0:1;s[k]++;Mo.hx[x]++;Mo.hy[k][y]++}
    Mo.amt=s.map(v=>v/(n/2))},
  poke(x,y,r,t){const k=Mo.gw/Mo.W,X=x*k,Y=y*k,R=r*k;let c=0;for(let j=Math.max(0,Math.floor(Y-R));j<=Math.min(Mo.gh-1,Y+R);j++)for(let i=Math.max(0,Math.floor(X-R));i<=Math.min(Mo.gw-1,X+R);i++)if(Math.hypot(i-X,j-Y)<=R){Mo.last[j*Mo.gw+i]=t;c++}Mo.pulse[X*2<Mo.gw?0:1]=t},
  // 동그라미 안에서 움직임이 있었나 (since 뒤의 움직임만)
  hit(x,y,r,t,since=-1e9){const k=Mo.gw/Mo.W,X=x*k,Y=y*k,R=Math.max(1.6,r*k),f=Math.max(t-170,since);let c=0,n=0;for(let j=Math.max(0,Math.ceil(Y-R));j<=Math.min(Mo.gh-1,Y+R);j++)for(let i=Math.max(0,Math.ceil(X-R));i<=Math.min(Mo.gw-1,X+R);i++)if((i-X)**2+(j-Y)**2<=R*R){n++;if(Mo.last[j*Mo.gw+i]>f)c++}return c>=Math.max(2,Math.min(6,n*.16))},
  // 손이 닿는 범위: 그동안 움직인 칸들의 가운데 88%. 움직임이 적으면 null
  box(side,all){const mid=Mo.gw>>1,q=(a,lo,hi)=>{let s=0;for(let i=lo;i<hi;i++)s+=a[i];if(s<120)return null;let c=0,A=lo,B=hi;for(let i=lo;i<hi;i++){const o=c;c+=a[i];if(o<s*.06&&c>=s*.06)A=i;if(o<s*.94&&c>=s*.94)B=i+1}return[A*Mo.W/Mo.gw,B*Mo.W/Mo.gw]};
    const y=all?Mo.hy[0].map((v,i)=>v+Mo.hy[1][i]):Mo.hy[side],X=q(Mo.hx,all||!side?0:mid,all||side?Mo.gw:mid),Y=q(y,0,Mo.gh);return X&&Y?{X,Y}:null},
  // 지금 움직이는 칸들의 가로 가운데 (없으면 null)
  cen(side,all,t){const{gw,gh}=Mo,m=gw>>1,a=all||!side?0:m,b=all||side?gw:m;let s=0,n=0;for(let y=0;y<gh;y++)for(let x=a;x<b;x++)if(t-Mo.last[y*gw+x]<170){s+=x;n++}return n>=5?(s/n+.5)*Mo.W/gw:null},
  move(side,all){const t=performance.now(),p=s=>t-Mo.pulse[s]<150?.12:0,v=[Math.max(Mo.amt[0],p(0)),Math.max(Mo.amt[1],p(1))];return all?(v[0]+v[1])/2:v[side]},
  paint(c,cols,t){const d=Mo.img.data,{gw,gh}=Mo;for(let i=0;i<gw*gh;i++){const a=1-(t-Mo.last[i])/320,C=cols[cols.length>1&&(i%gw)*2>=gw?1:0];d[i*4]=C[0];d[i*4+1]=C[1];d[i*4+2]=C[2];d[i*4+3]=a>0?a*165:0}Mo.g.putImageData(Mo.img,0,0);c.imageSmoothingEnabled=true;c.drawImage(Mo.glow,0,0,Mo.W,Mo.H)}
};
