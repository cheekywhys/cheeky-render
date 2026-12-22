// d2/towers_flags.js — флаги на шаре нового движка (d2/towers_engine.js): рисуются через b.P и гнутся вместе с телом. Сцены флагов не рисуют.
//   IT, GB — как были в сценах автора (notes/towers_1). Флаги с гербом — img(id): картинка из общей библиотеки FUA.FLAG (tools/arena/lib), натянутая сеткой TOW.meshImage.
window.TOWFLAGS=(()=>{const{lerp,path,quad}=TOW;
const IT=(()=>{const flag=(c,b)=>{const st=['#12a150','#fbfbf6','#ea2f3f'];for(let k=0;k<3;k++){const a=-1.05+k*.70,e=a+.71,q=[];for(let i=0;i<=16;i++)q.push(b.P(a,-1.05+2.1*i/16));for(let i=16;i>=0;i--)q.push(b.P(e,-1.05+2.1*i/16));path(c,q);c.fillStyle=st[k];c.fill();}};return flag;})();
const GB=(()=>{const flag=(c,b)=>{const q=(p,col)=>quad(c,b,p,col),L=1.15,m=.72,l=Math.hypot(1,m),n=[-m/l,1/l];q([[-L,-L],[L,-L],[L,L],[-L,L]],'#1c3f94');
  for(const s of[1,-1]){const N=[n[0]*s,n[1]],D=(w,o,col)=>q([[-L+N[0]*(w+o),-L*m*s+N[1]*(w+o)],[L+N[0]*(w+o),L*m*s+N[1]*(w+o)],[L+N[0]*(-w+o),L*m*s+N[1]*(-w+o)],[-L+N[0]*(-w+o),-L*m*s+N[1]*(-w+o)]],col);D(.155,0,'#fff');D(.055,0,'#d8203a');}
  q([[-L,-.20],[L,-.20],[L,.20],[-L,.20]],'#fff');q([[-.20,-L],[.20,-L],[.20,L],[-.20,L]],'#fff');q([[-L,-.12],[L,-.12],[L,.12],[-L,.12]],'#d8203a');q([[-.12,-L],[.12,-L],[.12,L],[-.12,L]],'#d8203a');};return flag;})();
// картинка: квадрат S×S = тело −1,08…1,08; флаг целиком по высоте шара, по ширине — середина (герб в центре); ratio — ширина флага к высоте
// em = { k, a }: герб мельче (k) и бледнее (a) — для флагов из горизонтальных полос: чистые полосы берутся с края флага, герб — всё, что от них отличается
const cache={};const src=(id,S,ratio,em)=>cache[id+S+'|'+ratio+JSON.stringify(em||0)]||=(()=>{const k=document.createElement('canvas');k.width=k.height=S;const c=k.getContext('2d'),h=S,w=h*ratio;FUA.FLAG[id](c,(S-w)/2,0,w,h);if(!em)return k;
  const a=c.getImageData(0,0,S,S),d=a.data,o=document.createElement('canvas');o.width=o.height=S;const g=o.getContext('2d'),m=g.createImageData(S,S),q=m.data;
  for(let y=0;y<S;y++){const e=(y*S+2)*4;for(let x=0;x<S;x++){const i=(y*S+x)*4,D=Math.max(Math.abs(d[i]-d[e]),Math.abs(d[i+1]-d[e+1]),Math.abs(d[i+2]-d[e+2]));q[i]=d[i];q[i+1]=d[i+1];q[i+2]=d[i+2];q[i+3]=Math.min(255,D*4);d[i]=d[e];d[i+1]=d[e+1];d[i+2]=d[e+2];}}
  g.putImageData(m,0,0);c.putImageData(a,0,0);c.globalAlpha=em.a;c.imageSmoothingQuality='high';c.drawImage(o,S*(1-em.k)/2,S*(1-em.k)/2,S*em.k,S*em.k);return k;})();
// герои-объекты (TOW.hero, есть pos) берут копию на обычном холсте — кадр не зависит от порядка героев; сцены Италии / Англии / Египта — прежнюю картинку, точка в точку
//   картинка под размер шара на экране (275 / 550 / 1100): большая, сжатая в 8 раз, даёт рваный край герба
// ГЕРБ ПОД ЛИЦОМ (maps_probe_1, 22.12): рисунок флага (то, что отличается от чистых полос) под лицом слабее вдвое, вне лица — как был. Полосы ищутся сами: по левому краю, правому или верхнему — чей вариант объясняет больше картинки.
// Герою с em (герб уже бледнее, Египет) — не применяется; TOW.hero({ clear: false }) — прежняя картинка
const FADE=.5;function calmCrest(k){const S=k.width,c=k.getContext('2d'),a=c.getImageData(0,0,S,S),d=a.data,M=[(x,y)=>(y*S+2)*4,(x,y)=>(y*S+S-3)*4,(x,y)=>(2*S+x)*4],D=(i,e)=>Math.max(Math.abs(d[i]-d[e]),Math.abs(d[i+1]-d[e+1]),Math.abs(d[i+2]-d[e+2]));
  const g=Math.max(1,S>>6),part=M.map(f=>{let n=0,q=0;for(let y=0;y<S;y+=g)for(let x=0;x<S;x+=g){if((x/S-.5)**2+(y/S-.5)**2>.21)continue;n++;if(D((y*S+x)*4,f(x,y))>40)q++;}return q/n;}),j=part.indexOf(Math.min(...part));if(part[j]>.55||part[j]<.002)return k;
  const E=new Uint8ClampedArray(d),f=M[j];for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=(x/S-.5)*2.16,v=(y/S-.5)*2.16,r=Math.hypot(u/.72,(v-.06)/.66),w=r<=.8?1:r>=1.1?0:(1.1-r)/.3;if(!w)continue;const i=(y*S+x)*4,e=f(x,y),z=FADE*w*w*(3-2*w)*Math.min(1,D(i,e)/40);if(z)for(let n=0;n<3;n++)d[i+n]=E[i+n]+(E[e+n]-E[i+n])*z;}
  c.putImageData(a,0,0);return k;}
const flat={};const img=(id,ratio=1.5,em=null,S=1100)=>{const key='|'+id+ratio+JSON.stringify(em||0);return(c,b)=>{if(!(b.h&&b.h.pos)){TOW.meshImage(c,b,src(id,S,ratio,em));return;}const m=c.getTransform(),need=2.6*b.r*Math.hypot(m.a,m.b),Z=need<=275?275:need<=550?550:S,q=b.h.clear&&!em;TOW.meshImage(c,b,flat[Z+key+(q?'~':'')]||=q?calmCrest(TOW.cpu(src(id,Z,ratio,em))):TOW.cpu(src(id,Z,ratio,em)));};};
// ПОЛОСАТЫЙ ФЛАГ БЕЗ ГЕРБА кодом: полосы и цвета снимаются с картинки общей библиотеки и рисуются через b.P (в 5–6 раз быстрее картинки). Есть рисунок — вернёт img(id)
const bars=(id,ratio=1.5)=>{let B=null;const pic=img(id,ratio),get=()=>{const S=550,d=src(id,S,ratio).getContext('2d').getImageData(0,0,S,S).data,px=(x,y)=>(y*S+x)*4,far=(i,e)=>Math.max(Math.abs(d[i]-d[e]),Math.abs(d[i+1]-d[e+1]),Math.abs(d[i+2]-d[e+2]))>24;
  for(const v of[0,1]){let n=0;for(let a=5;a<S;a+=11)for(let e=5;e<S;e+=11)if(far(v?px(a,e):px(e,a),v?px(a,2):px(2,a)))n++;if(n>12)continue;const R=[];let s=0;for(let i=1;i<=S;i++)if(i===S||far(v?px(i,2):px(2,i),v?px(i-1,2):px(2,i-1))){if(i-s>8){const m=px(v?(i+s)>>1:2,v?2:(i+s)>>1);R.push([s/S,i/S,`rgb(${d[m]},${d[m+1]},${d[m+2]})`]);}s=i;}return{v,R};}return{pic:1};};
  return(c,b,t)=>{B||=get();if(B.pic)return pic(c,b,t);const L=B.R.length;B.R.forEach(([a,e,col],i)=>{const x=i?-1.08+2.16*(a+B.R[i-1][1])/2:-1.1,y=1.1;quad(c,b,B.v?[[x,-1.1],[y,-1.1],[y,1.1],[x,1.1]]:[[-1.1,x],[1.1,x],[1.1,y],[-1.1,y]],col,16);});};};
return{IT,GB,img,bars};})();
