// d2/towers_engine.js — НОВЫЙ ДВИЖОК ШАРА (towers_engine_1, 22.12): общий для сцен «Башен»; сцены его не копируют.
// Перенос notes/towers_1/eng.js + film.js скриптом notes/towers_engine_1/port.mjs: рисунок и числа движения — как у автора; изменены только шрифт заголовка и вынос faceQ.
// Включается строкой в задании ролика; старые ролики — на d2/ball_rig.js. Кадр зависит только от t.
//   тело: body(t) → { cx, z, s, tilt, tp, r, n } → pin(b) → b.P(u, v) — точка единичного круга на экране (вытяжка / присед с сохранением площади, грушевидность tp, прижим к полу G);
//   всё, что на шаре (флаг, лицо, наряд), рисуется только через b.P — гнётся вместе с телом. Лица — числа F, морф за 0,075 с. Пружины отставания (шляпа, усы) — sim() заранее, 240 шагов/с.
//   scene(def) → { id, draw(c, t), end, cam(t), rep(t) }; film(c, t, L) — склейка рывком камеры; record(c, t, L) — лента TL (рисование в неё не пишет, данные — из тех же функций).
window.TOW=(()=>{
const W=1080,H=1920,G=1590,INK='#15131c';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,k)=>a+(b-a)*k;
const inv=(t,a,b)=>clamp((t-a)/(b-a)),eo=k=>1-(1-k)**3,ei=k=>k*k*k,eio=k=>k<.5?4*k*k*k:1-(-2*k+2)**3/2,back=k=>1+2.2*(k-1)**3+1.2*(k-1)**2;
const key=(t,ks)=>{if(t<=ks[0][0])return ks[0][1];for(let i=1;i<ks.length;i++)if(t<=ks[i][0]){const k=inv(t,ks[i-1][0],ks[i][0]);return lerp(ks[i-1][1],ks[i][1],(ks[i][2]||eio)(k));}return ks[ks.length-1][1];};
const lin=k=>k;
const rnd=s=>{const x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
// копия холста-картинки на обычном (не видеокарта) холсте, точка в точку: картинка с видеокарты меняет сглаживание краёв у всего, что нарисовано после неё, и кадр начинает зависеть от порядка героев
const cpu=k=>{const z=mkc(k.width,k.height);z.getContext('2d',{willReadFrequently:true}).putImageData(k.getContext('2d').getImageData(0,0,k.width,k.height),0,0);return z;};
// ---------- ОБЩИЙ ДВИЖОК ШАРА ----------
// ГЕРОЙ — объект h = { flag, seq, gaze, body, blink, must, SIM … }; он лежит на теле: b.h. Общего «текущего героя» нет, порядок рисования картинку не меняет (towers_engine_2, 22.12)
const R0=222,F_=0;
const mixp=(p,q,k)=>[lerp(p[0],q[0],k),lerp(p[1],q[1],k)];
function pin(b){const {r,s,n,tp}=b,m=[n[1],-n[0]],ct=Math.cos(b.tilt),st=Math.sin(b.tilt),w=1/Math.max(.55,s);
  const raw=(u,v,T0)=>{const C=T0===0?1:ct,S=T0===0?0:st;const a=u*C-v*S,d=u*S+v*C;let p=a*n[0]+d*n[1],q=a*m[0]+d*m[1];q*=w*(1+tp*p);p*=s;return[(q*m[0]+p*n[0])*r,(q*m[1]+p*n[1])*r];};
  let my=-1e9;for(let i=0;i<64;i++){const a=i/64*2*Math.PI;my=Math.max(my,raw(Math.cos(a),Math.sin(a))[1]);}
  b.cy=G-b.z-my;b.low=my;b.P=(u,v,T0)=>{const p=raw(u,v,T0);return[p[0]+b.cx,p[1]+b.cy];};}
const simAt=(t,q)=>{const h=q.h||q;if(!h.SIM)sim(h);return h.SIM[Math.max(0,Math.min(h.SIM.length-1,Math.round(t*240)))];};   // q — тело b или герой h; пружины считаются сами при первом обращении
function sim(h){const SIM=h.SIM=[],body=h.body,off=h.world||(h.pos?t=>{const p=h.pos(t),z=p.r/R0;return[p.x/z,p.y/z];}:null);const dt=1/240;let hx=0,hy=0,vx=0,vy=0,mx=0,my=0,wx=0,wy=0,p0,v0=[0,0],E=null,ew=[0,0];   // E — точка, за которой глаза догоняют центр тела
  for(let i=0;i<=h.end*240+4;i++){const b=body(i*dt),p=b.P(0,-1),m=b.P(0,0);if(off){const o=off(i*dt);for(const q of[p,m]){q[0]+=o[0];q[1]+=o[1];}}if(!E)E=[...m];for(const j of[0,1]){ew[j]+=(1444*(m[j]-E[j])-38*ew[j])*dt;E[j]+=ew[j]*dt;}if(!p0)p0=p;const v=[(p[0]-p0[0])/dt,(p[1]-p0[1])/dt];const ax=clamp((v[0]-v0[0])/dt,-60000,60000),ay=clamp((v[1]-v0[1])/dt,-60000,60000);
    vx+=(-420*hx-15*vx-ax*.34)*dt;vy+=(-520*hy-17*vy-ay*.30)*dt;hx+=vx*dt;hy+=vy*dt;hx=clamp(hx,-90,90);hy=clamp(hy,-95,80);
    wx+=(-900*mx-20*wx-ax*.12)*dt;wy+=(-900*my-20*wy-ay*.14)*dt;mx+=wx*dt;my+=wy*dt;mx=clamp(mx,-26,26);my=clamp(my,-34,34);
    SIM.push([hx,hy,mx,my,E[0]-m[0],E[1]-m[1]]);p0=p;v0=v;}}
// ---------- лица: числа, морфятся ----------
// глаз: x,y,w,h, верх. веко (0 открыт…1 закрыт), наклон века, нижн. веко, зрачок x,y,r ; бровь: 3 точки (dx,dy), толщина
const F={
 proud:{L:[-.33,-.16,.205,.225,.46,-.10,.16,.42,-.10,.078],R:[.27,-.20,.215,.245,.38,.10,.12,.44,-.16,.082],bL:[-.22,-.20,0,-.29,.21,-.215,.052],bR:[-.21,-.33,.03,-.46,.23,-.33,.056],
   m:{x:.10,y:.44,w:.31,up:[-.015,.035,.052,.035,-.05,-.13],lo:[-.012,.055,.11,.125,.055,-.125],teeth:.55,tongue:0},blush:.35},
 joy:{L:[-.33,-.15,.21,.20,0,0,0,0,0,0],R:[.29,-.18,.225,.215,0,0,0,0,0,0],arc:1,bL:[-.21,-.26,-.02,-.37,.20,-.29,.052],bR:[-.20,-.30,.02,-.42,.23,-.31,.054],
   m:{x:.02,y:.36,w:.44,up:[-.09,-.01,.03,.03,-.01,-.11],lo:[-.07,.20,.35,.37,.24,-.09],teeth:.32,tongue:1},blush:.7},
 look:{L:[-.30,-.20,.225,.275,0,0,0,.42,-.52,.052],R:[.31,-.25,.255,.325,0,0,0,.42,-.55,.048],bL:[-.20,-.30,0,-.39,.19,-.33,.045],bR:[-.21,-.37,.02,-.475,.23,-.38,.047],
   m:{x:.10,y:.43,w:.125,up:[0,-.075,-.105,-.105,-.07,0],lo:[0,.09,.14,.145,.10,0],teeth:0,tongue:0},blush:0},
 strain:{L:[-.33,-.15,.21,.19,0,0,0,0,0,0],R:[.30,-.19,.235,.235,.44,.34,.26,.10,-.10,.062],sq:1,bL:[-.23,-.25,.02,-.20,.24,-.03,.075],bR:[-.23,-.05,0,-.23,.25,-.31,.078],
   m:{x:0,y:.40,w:.47,up:[.04,-.13,-.085,-.125,-.09,.02],lo:[.06,.155,.115,.165,.13,.05],teeth:2,tongue:0},blush:1},
 horror:{L:[-.34,-.20,.265,.325,0,0,0,.16,-.12,.036],R:[.31,-.29,.315,.405,0,0,0,.05,-.16,.030],bL:[-.25,-.33,.03,-.445,.22,-.40,.05],bR:[-.22,-.485,-.02,-.56,.28,-.44,.052],
   m:{x:.0,y:.40,w:.41,up:[-.02,-.155,-.12,-.17,-.13,.02],lo:[.05,.31,.35,.33,.35,.09],teeth:.30,tongue:1},blush:0,dread:1}};
const mix=(a,b,k)=>a.map((x,i)=>lerp(x,b[i],k));
const sp=f=>f.eL||f.eR||f.ex||f.tint||f.nobrow;
function face0(t,CTX){const seq=CTX.seq;let i=0;while(i+1<seq.length&&t>=seq[i+1][0])i++;
  const cur=F[seq[i][1]];if(i===0)return{...cur,name:cur.key||seq[0][1],blink:CTX.blink&&t>CTX.blink&&t<CTX.blink+.1?Math.sin(Math.PI*inv(t,CTX.blink,CTX.blink+.1)):0};
  const prev=F[seq[i-1][1]],k=inv(t,seq[i][0],seq[i][0]+(seq[i][2]||.075)),e=k<1?back(k):1;if(k>=1)return{...cur,name:cur.key||seq[i][1],blink:0,age:t-seq[i][0]};
  return{L:mix(prev.L,cur.L,e),R:mix(prev.R,cur.R,e),bL:mix(prev.bL,cur.bL,e),bR:mix(prev.bR,cur.bR,e),m:{x:lerp(prev.m.x,cur.m.x,e),y:lerp(prev.m.y,cur.m.y,e),w:lerp(prev.m.w,cur.m.w,e),up:mix(prev.m.up,cur.m.up,e),lo:mix(prev.m.lo,cur.m.lo,e),teeth:k>.4?cur.m.teeth:prev.m.teeth,tongue:k>.4?cur.m.tongue:prev.m.tongue},
    ...(sp(prev)||sp(cur)?{sk:Math.abs(1-2*k)**.7,eL:k<.5?prev.eL:cur.eL,eR:k<.5?prev.eR:cur.eR,nobrow:k<.5?prev.nobrow:cur.nobrow,ex:k<.5?prev.ex:cur.ex,tint:k<.5?prev.tint:cur.tint,xk:Math.abs(1-2*k)}:{}),arc:k>.4?cur.arc:prev.arc,sq:k>.4?cur.sq:prev.sq,blush:lerp(prev.blush,cur.blush,k),dread:cur.dread?k:0,name:cur.key||seq[i][1],blink:k<.4?k*2:0,age:0};}
// лицо героя h в момент t: лицо последовательности + моргание от имени героя + рот по громкости
function face(t,q){const h=q.h||q;let f=face0(t,h);if(h.blinkAuto){const k=blinkAt(t,h);if(k>f.blink)f={...f,blink:k};}if(h.saccade){const[x,y]=saccadeAt(t,h),e=q=>q[9]>0?[...q.slice(0,7),clamp(q[7]+x,-.62,.62),clamp(q[8]+y,-.62,.62),q[9]]:q;f={...f,L:e(f.L),R:e(f.R)};}if(h.talk){const v=h.talk(t);if(v>=0)f={...f,m:talkMouth(f.m,clamp(v))};}return f;}
// ---------- СВЕТЛАЯ КАЙМА (maps_probe_1, 22.12): брови, закрытые глаза и рот на тёмном. Толщина каймы — по цвету флага и одежды ПОД этой точкой черты: на светлом она уходит под саму линию
// HALO — идёт проход каймы: { k(u, v) → 0…1 }; в нём brush рисует не черту, а кайму под ней. Включено у героев TOW.hero (clear: false — выключить); сцены Италии / Англии / Египта — без неё
let HALO=null;const HALO_W=7.5,HALO_C='#fdfbf4',INK_L=.0078,ch=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;};
// карта цветов тела: флаг + одежда без наклона и сжатия, 96×96, один раз на героя
function under(h){if(h.UND)return h.UND;const S=96,z=(S/2-3)/R0,k=mkc(S,S),c=k.getContext('2d',{willReadFrequently:true}),b={cx:0,z:0,s:1,tilt:0,tp:0,r:R0,n:[0,1]};pin(b);b.h=h;c.translate(S/2,S/2);c.scale(z,z);c.translate(0,-b.cy);h.flag(c,b,0);if(h.skin)h.skin(c,b,0);const d=c.getImageData(0,0,S,S).data;
  return h.UND=(u,v)=>{const x=clamp(S/2+u*R0*z-.5,0,S-1.001),y=clamp(S/2+v*R0*z-.5,0,S-1.001),i=Math.floor(x),j=Math.floor(y),a=x-i,e=y-j,q=[0,0,0];for(const[X,Y,w]of[[i,j,(1-a)*(1-e)],[i+1,j,a*(1-e)],[i,j+1,(1-a)*e],[i+1,j+1,a*e]])for(let n=0;n<3;n++)q[n]+=w*d[(Y*S+X)*4+n];return q;};}
// 1 — под точкой темно (черта сливается: контраст с чернилами до 2,1), 0 — светло (от 3,3)
function haloAt(h,f){const U=under(h),m=f.tint&&/rgba?\(([^)]+)\)/.exec(f.tint),T=m&&m[1].split(',').map(Number),A=T?(T[3]==null?1:T[3])*(f.xk==null?1:f.xk):0;return(u,v)=>{let q=U(u,v);if(T)q=q.map((x,i)=>lerp(x,T[i],A));const L=.2126*ch(q[0])+.7152*ch(q[1])+.0722*ch(q[2]);return 1-inv((L+.05)/(INK_L+.05),2.1,3.3);};}
// кайма под чертой: те же точки и толщины, что у brush, плюс HALO_W × темнота; m — общая сила
function haloLine(c,p,w,m=1,tA=.25,tB=.25){const n=p.length,N=[],R=4;for(let i=0;i<n;i++){const k=i/(n-1),W=w/2*Math.min(1,.28+k/tA*.72,.28+(1-k)/tB*.72);N.push([p[i][0],p[i][1],W,HALO(p[i].u,p[i].v)]);}const Z=[];for(let i=0;i<n-1;i++)for(let j=0;j<R;j++){const a=N[i],d=N[i+1],k=j/R;Z.push([0,1,2].map(q=>lerp(a[q],d[q],k)).concat(HALO(lerp(p[i].u,p[i+1].u,k),lerp(p[i].v,p[i+1].v,k))));}Z.push(N[n-1]);
  c.strokeStyle=HALO_C;c.lineCap='round';for(let i=0;i<Z.length-1;i++){const a=Z[i],d=Z[i+1],k=(a[3]+d[3])/2*m;if(k<.08)continue;c.lineWidth=a[2]+d[2]+2*HALO_W*k;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(d[0],d[1]);c.stroke();}}
// кисть переменной толщины по точкам экрана
function brush(c,p,w,col=INK,tA=.25,tB=.25){if(HALO){if(col===INK)haloLine(c,p,w,clamp(w/14,.35,1),tA,tB);return;}const n=p.length,A=[],B=[];for(let i=0;i<n;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,k=i/(n-1);const ww=w/2*Math.min(1,.28+k/tA*.72,.28+(1-k)/tB*.72);A.push([p[i][0]-dy/l*ww,p[i][1]+dx/l*ww]);B.push([p[i][0]+dy/l*ww,p[i][1]-dx/l*ww]);}
  c.fillStyle=col;c.beginPath();A.forEach(q=>c.lineTo(...q));c.arc(...p[n-1],w*.14,0,7);B.reverse().forEach(q=>c.lineTo(...q));c.fill();}
const cat=(v,x)=>{const n=v.length-1,f=clamp(x)*n,i=Math.min(n-1,Math.floor(f)),k=f-i,a=v[Math.max(0,i-1)],b=v[i],d=v[i+1],e=v[Math.min(n,i+2)];return .5*(2*b+(d-a)*k+(2*a-5*b+4*d-e)*k*k+(3*b-a-3*d+e)*k*k*k);};
const path=(c,p,cl=true)=>{c.beginPath();p.forEach(q=>c.lineTo(q[0],q[1]));if(cl)c.closePath();};
// точка лица (u, v) → экран: сдвиг взгляда + деформация тела
function faceQ(b,t){const h=b.h,[gx,gy]=h.gaze(t),fs=h.fs||1,fy=h.fy||0,tn=h.turn?h.turn(t):null;return{gx,gy,Q:(u,v)=>{if(fs!==1||fy){u*=fs;v=v*fs+fy;}let x=u*(1-.22*gx*Math.sign(u*gx)*Math.abs(u)*2)+gx,y=v+gy;if(tn&&(tn[0]||tn[1]))[x,y]=onSphere(x,y,tn[0],tn[1]);const p=b.P(x,y);p.u=x;p.v=y;return p;}};}
function drawFace(c,b,t,V){const h=b.h,f=face(t,h),{gx,Q}=faceQ(b,t),EL=h.eyeLag?(S=>{const x=(S[4]||0)*h.eyeLag/b.r,y=(S[5]||0)*h.eyeLag/b.r,C=Math.cos(b.tilt),Z=Math.sin(b.tilt),l=q=>.14*Math.tanh(q/.14);return[l(x*C+y*Z),l(y*C-x*Z)];})(simAt(t,h)):null,bo=Math.floor(t*12),J=(i)=>(rnd(bo*13+i)-.5)*.011;
  const lw=9.5,k=b.r;
  // румянец / ужас
  if(h.turn){c.save();path(c,outline(b));c.clip();}
  if(f.blush>0)for(const[x,y]of[[-.56,.13],[.55,.09]]){const p=Q(x,y);const g=c.createRadialGradient(...p,4,...p,k*.23);g.addColorStop(0,`rgba(255,70,80,${.55*f.blush})`);g.addColorStop(1,'rgba(255,70,80,0)');c.fillStyle=g;c.beginPath();c.arc(...p,k*.23,0,7);c.fill();}
  if(h.turn)c.restore();
  if(f.dread){c.save();c.globalAlpha=f.dread*.5;const p=b.P(0,-1.02),q=b.P(0,.05),g=c.createLinearGradient(...p,...q);g.addColorStop(0,'#3b4bc8');g.addColorStop(1,'rgba(80,110,230,0)');c.fillStyle=g;const o=[];for(let i=0;i<60;i++){const a=i/60*2*Math.PI;o.push(b.P(Math.cos(a),Math.sin(a)));}path(c,o);c.fill();c.restore();
    c.globalAlpha=f.dread*.75;for(let i=0;i<6;i++){const x=.42+i*.075,l=.30-.035*Math.abs(i-2)+J(i)*4;brush(c,[Q(x,-.62+i*.035),Q(x+.004,-.62+l*.5+i*.035),Q(x,-.62+l+i*.035)],5,'#2b2f86');}c.globalAlpha=1;}
  const rest=()=>{   // черты лица: у героев первым проходом — кайма под ними
  // глаза
  const eye=(e,sq,id)=>{let[ex,ey,w,h,lid,sl,low,px,py,pr]=e;lid=Math.max(lid,f.blink*.96);if(EL){ex+=EL[0];ey+=EL[1];}
    {const sp=id===1?f.eL:f.eR,q=f.sk==null?1:f.sk;if(sp){if(HALO&&!['happy','sleep','squeeze','x'].includes(sp))return;if(q>.03&&FX.special)FX.special(c,q<1?(u,v)=>Q(u,ey+(v-ey)*q):Q,sp,ex,ey,w,h,t,k*(b.h.fs||1));return;}if(q<1)h*=Math.max(.06,q);}
    if(f.arc){const p=[];for(let i=0;i<=14;i++){const a=Math.PI+Math.PI*i/14;p.push(Q(ex+Math.cos(a)*w+J(id),ey+.06+Math.sin(a)*h*1.05));}brush(c,p,19,INK,.3,.3);brush(c,[Q(ex-w*1.04,ey+.09),Q(ex-w*1.26,ey+.03)],9);return;}
    if(sq){const s=id===1?1:-1;brush(c,[Q(ex-w*.95*s,ey-.12+J(1)),Q(ex-w*.1*s,ey-.03),Q(ex+w*.95*s,ey+.035)],19,INK,.4,.12);brush(c,[Q(ex+w*.95*s,ey+.035),Q(ex+w*.1*s,ey+.085),Q(ex-w*.8*s,ey+.16+J(2))],18,INK,.12,.4);
      brush(c,[Q(ex-w*1.15*s,ey+.0),Q(ex-w*1.42*s,ey-.02)],8);brush(c,[Q(ex-w*1.1*s,ey+.08),Q(ex-w*1.36*s,ey+.11)],8);return;}
    const p=[];for(let i=0;i<48;i++){const a=i/48*2*Math.PI;let x=Math.cos(a)*w*(1+.05*Math.sin(a*2+id)),y=Math.sin(a)*h;y=Math.max(y,-h+2*h*lid+sl*x*2);y=Math.min(y,h-2*h*low*(1-(x/w)**2*.35));p.push(Q(ex+x+J(id*3),ey+y+J(id*5)));}
    if(HALO){const z=inv(lid,.6,.92);if(z>0){const q=[];for(let i=0;i<=10;i++){const x=lerp(-w*1.06,w*1.06,i/10);q.push(Q(ex+x,ey+Math.max(-h+2*h*lid+sl*x*2,-h*Math.sqrt(Math.max(0,1-(x/w/1.07)**2)))));}haloLine(c,q,17,z);}return;}   // открытый глаз читается своим белком
    path(c,p);c.fillStyle='#fff';c.fill();c.save();c.clip();
    // мягкая тень века
    {const a=Q(ex,ey-h),d=Q(ex,ey+h),g=c.createLinearGradient(...a,...d);g.addColorStop(0,'rgba(90,110,170,.55)');g.addColorStop(clamp(lid+.28),'rgba(90,110,170,0)');c.fillStyle=g;c.fill();}
    if(pr>0){const sh=f.name==='horror'?.012:0,q=[];for(let i=0;i<20;i++){const a=i/20*2*Math.PI;q.push(Q(ex+px*w+Math.cos(a)*pr+sh*Math.sin(t*90+id),ey+py*h+Math.sin(a)*pr*1.12+sh*Math.cos(t*83+id)));}path(c,q);c.fillStyle='#17121c';c.fill();
      const hl=Q(ex+px*w-pr*.35,ey+py*h-pr*.4);c.fillStyle='#fff';c.beginPath();c.arc(...hl,k*pr*.32,0,7);c.fill();}
    if(f.name==='horror'){c.strokeStyle='rgba(225,50,60,.75)';c.lineWidth=3;for(let i=0;i<5;i++){const a=2.2+i*.62+id,x0=Math.cos(a)*w,y0=Math.sin(a)*h;c.beginPath();c.moveTo(...Q(ex+x0,ey+y0));c.lineTo(...Q(ex+x0*.78+.012,ey+y0*.78));c.lineTo(...Q(ex+x0*.62-.01,ey+y0*.66));c.stroke();}}
    c.restore();c.strokeStyle=INK;c.lineWidth=lw;c.lineJoin='round';path(c,p);c.stroke();
    if(lid>.1){const q=[];for(let i=0;i<=10;i++){const x=lerp(-w*1.06,w*1.06,i/10),yy=-h+2*h*lid+sl*x*2,arc=-h*Math.sqrt(Math.max(0,1-(x/w/1.07)**2));q.push(Q(ex+x,ey+Math.max(yy,arc)));}brush(c,q,17);}
  };
  eye(f.L,f.sq,1);eye(f.R,0,2);
  const brow=(e,br,id)=>{const p=[];for(let i=0;i<=10;i++){const u=i/10,a=(1-u)**2,b1=2*u*(1-u),d=u*u;p.push(Q(e[0]+a*br[0]+b1*br[2]+d*br[4]+J(id),e[1]+a*br[1]+b1*(br[3]*1.12)+d*br[5]));}brush(c,p,br[6]*k*1.55,INK,.35,.35);};
  if(!f.nobrow){brow(f.L,f.bL,7);brow(f.R,f.bR,8);}
  // рот
  const m=f.m,U=[],D=[],N=26,tr=f.name==='strain'?.012*Math.sin(t*110):f.name==='horror'?.010*Math.sin(t*70):0;for(let i=0;i<=N;i++){const x=i/N,X=m.x+(x*2-1)*m.w;U.push(Q(X,m.y+cat(m.up,x)+tr*Math.sin(x*9)));D.push(Q(X,m.y+cat(m.lo,x)+tr*Math.cos(x*8)));}
  const mp=[...U,...[...D].reverse()],smirk=()=>{if(f.m.smirk||f.name==='proud'){brush(c,[Q(m.x+m.w-.03,m.y-.185),Q(m.x+m.w+.045,m.y-.125),Q(m.x+m.w+.035,m.y-.05)],10);}};if(HALO){haloLine(c,[...mp,mp[0]],lw,1,1e-9,1e-9);smirk();return;}
  path(c,mp);c.fillStyle='#4a0f1a';c.fill();c.save();c.clip();
  if(m.tongue){const q=[];const X=m.x+.03,Y=m.y+cat(m.lo,.5)+.03;for(let i=0;i<30;i++){const a=i/30*2*Math.PI;q.push(Q(X+Math.cos(a)*m.w*.62,Y+Math.sin(a)*.20));}path(c,q);c.fillStyle='#f0596c';c.fill();c.strokeStyle='#b32f47';c.lineWidth=5;c.stroke();brush(c,[Q(X,Y-.17),Q(X+.01,Y-.02)],6,'#b32f47');}
  if(m.teeth){c.fillStyle='#fff';if(m.teeth===2){path(c,mp);c.fill();}else{const h=.115*(m.teeth/.32>1.6?1.3:1),q=[...U,...U.map((_,i)=>{const x=1-i/N,X=m.x+(x*2-1)*m.w;return Q(X,m.y+cat(m.up,x)+h*(1-.25*Math.abs(x*2-1)));})];path(c,q);c.fill();c.strokeStyle='rgba(60,20,40,.35)';c.lineWidth=4;c.stroke();}
    if(m.teeth===2){c.strokeStyle='#8d8fa8';c.lineWidth=5;c.beginPath();for(let i=0;i<=N;i++){const x=i/N,X=m.x+(x*2-1)*m.w;c.lineTo(...Q(X,m.y+(cat(m.up,x)+cat(m.lo,x))/2+.008*Math.sin(i*1.7)));}c.stroke();}}
  c.restore();c.strokeStyle=INK;c.lineWidth=lw;path(c,mp);c.stroke();
  smirk();
  // усы (отстают)
  if(b.h.must)b.h.must(c,b,t,f,Q,m,gx);
  if(f.ex&&FX.extras){const E=b.h.deferTop?f.ex.filter(x=>!TOPX.includes(x)):f.ex;if(E.length)dim(c,f.xk,()=>FX.extras(c,b,t,{...f,ex:E},Q,k*(b.h.fs||1)));}
  };
  if(h.clear){HALO=haloAt(h,f);try{rest();}finally{HALO=null;}}rest();
}
function mustI(c,b,t,f,Q,m,gx){const S=simAt(t,b),mu=(u,v)=>{const p=Q(u,v),q=Math.min(1,Math.abs(u-gx*.2)*2.2);return[p[0]+S[2]*q,p[1]+S[3]*q];};
  const tw=f.name==='horror'?-.10:f.name==='strain'?.05:f.name==='joy'?-.06:0;
  for(const s of[-1,1]){const x0=.02,y0=m.y+Math.min(cat(m.up,.5),cat(m.up,.4))-.115;const pt=[[0,0],[.10,-.045],[.24,-.02],[.36,.035+tw*.3],[.47,-.01+tw],[.50,-.10+tw],[.45,-.13+tw],[.44,-.085+tw],[.40,-.02+tw*.9],[.33,.095+tw*.3],[.19,.095],[.07,.05]].map(([a,d])=>mu(x0+s*a,y0+d));
    c.fillStyle='#2a1712';c.strokeStyle=INK;c.lineWidth=6;c.beginPath();const n=pt.length;for(let i=0;i<n;i++){const a=pt[i],d=pt[(i+1)%n],mid=[(a[0]+d[0])/2,(a[1]+d[1])/2];i?c.quadraticCurveTo(...a,...mid):c.moveTo(...mid);}{const a=pt[0],d=pt[1];c.quadraticCurveTo(...a,(a[0]+d[0])/2,(a[1]+d[1])/2);}c.closePath();c.fill();c.stroke();
    brush(c,[mu(x0+s*.10,y0-.005),mu(x0+s*.22,y0+.015),mu(x0+s*.32,y0+.045)],6,'#7a4a38');}
}
function outline(b){const o=[];for(let i=0;i<96;i++){const a=i/96*2*Math.PI;o.push(b.P(Math.cos(a),Math.sin(a)));}return o;}
function drawBall(c,b,t,V){const o=outline(b);c.lineJoin='round';
  c.save();path(c,o);c.clip();
  b.h.flag(c,b,t);if(b.h.skin)b.h.skin(c,b,t);{const f=face(t,b.h);if(f.tint){c.save();c.globalAlpha=f.xk==null?1:f.xk;path(c,o);c.fillStyle=f.tint;c.fill();c.restore();}}
  // тень-полумесяц: неподвижна, тело крутится под ней
  const cres=(x,y,r,col)=>{const q=[];for(let i=0;i<60;i++){const a=i/60*2*Math.PI;q.push(b.P(Math.cos(a)*1.3,Math.sin(a)*1.3,0));}const z=[];for(let i=59;i>=0;i--){const a=i/60*2*Math.PI;z.push(b.P(x+Math.cos(a)*r,y+Math.sin(a)*r,0));}c.beginPath();q.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();z.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle=col;c.fill('evenodd');};
  if(V==='A'){cres(-.16,-.18,1.02,'rgba(40,20,90,.20)');cres(-.09,-.11,1.02,'rgba(40,20,90,.20)');const p=b.P(-.42,-.52,0),g=c.createRadialGradient(...p,6,...p,b.r*.62);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(.35,'rgba(255,255,255,.25)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(p[0]-b.r,p[1]-b.r,2*b.r,2*b.r);}
  else cres(-.085,-.085,1.005,'rgba(40,20,90,.17)');
  c.restore();
  drawFace(c,b,t,V);
  if(V==='A'){const q=[];for(let i=0;i<=12;i++){const a=Math.PI*(1.17+.17*i/12);q.push(b.P(Math.cos(a)*.88,Math.sin(a)*.88,0));}brush(c,q,17,'rgba(255,255,255,.9)');}
  else{const q=[];for(let i=0;i<=20;i++){const a=Math.PI*(1.12+.5*i/20);q.push(b.P(Math.cos(a)*.955,Math.sin(a)*.955,0));}brush(c,q,8,'rgba(255,250,215,.95)');}
  c.strokeStyle=INK;c.lineWidth=11;path(c,o);c.stroke();}
function glove(c,p,pose,a,flip,s=1){c.save();c.translate(...p);c.rotate(a);c.scale(flip*s,s);let seg=[],P=[27,29];
  if(pose==='palm')seg=[[[-17,-6],[-31,-50]],[[-6,-10],[-11,-68]],[[7,-10],[12,-68]],[[18,-4],[34,-50]],[[-18,16],[-50,8]]];
  else if(pose==='open')seg=[[[-17,-2],[-49,-46]],[[-6,-8],[-17,-70]],[[9,-8],[19,-70]],[[20,2],[53,-40]],[[-20,16],[-58,12]]];
  else if(pose==='cup')seg=[[[17,-14],[34,-52]]];
  const dr=(w,col)=>{c.strokeStyle=col;c.fillStyle=col;c.lineCap='round';c.lineWidth=w;for(const[x,y]of seg){c.beginPath();c.moveTo(...x);c.lineTo(...y);c.stroke();}c.beginPath();c.ellipse(0,4,P[0]+(w-22)/2,P[1]+(w-22)/2,0,0,7);c.fill();};
  if(pose==='fist'||pose==='cup')P=[32,29];
  dr(39,INK);dr(23,'#fff');
  if(pose==='fist'||pose==='cup'){c.strokeStyle=INK;c.lineWidth=5.5;c.lineCap='round';for(const x of[-13,0,13]){c.beginPath();c.moveTo(x-1,-25);c.quadraticCurveTo(x+2,-14,x,-4);c.stroke();}
    c.lineWidth=30;c.beginPath();c.moveTo(-26,13);c.quadraticCurveTo(-8,19,8,12);c.stroke();c.strokeStyle='#fff';c.lineWidth=18;c.beginPath();c.moveTo(-26,13);c.quadraticCurveTo(-8,19,8,12);c.stroke();}
  else{c.fillStyle='rgba(110,125,185,.28)';c.beginPath();c.ellipse(9,14,16,14,0,0,7);c.fill();}
  // манжета
  c.restore();}
function arm(c,a,p,bend){const m=[(a[0]+p[0])/2,(a[1]+p[1])/2],dx=p[0]-a[0],dy=p[1]-a[1],l=Math.hypot(dx,dy)||1,q=[m[0]-dy/l*bend,m[1]+dx/l*bend];for(const[w,col]of[[33,INK],[17,'#fff']]){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(...a);c.quadraticCurveTo(...q,...p);c.stroke();}}
function cloud(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);
  const b=[[-150,10,58],[-85,-32,74],[0,-62,92],[90,-28,76],[158,12,54],[40,12,70],[-60,14,66]];
  c.fillStyle='#cfe9fb';c.beginPath();for(const[a,d,r]of b){c.moveTo(a+r,d+12);c.arc(a,d+12,r,0,7);}c.fill();
  c.fillStyle='#fff';c.beginPath();for(const[a,d,r]of b){c.moveTo(a+r*.96,d-4);c.arc(a,d-4,r*.94,0,7);}c.fill();
  c.restore();}
function cypress(c,x,y,h,w){c.fillStyle='#1f5a3a';c.strokeStyle='#123524';c.lineWidth=5;c.beginPath();c.moveTo(x,y-h);
  c.bezierCurveTo(x+w*.9,y-h*.55,x+w,y-h*.15,x+w*.35,y);c.lineTo(x-w*.35,y);c.bezierCurveTo(x-w,y-h*.15,x-w*.9,y-h*.55,x,y-h);c.fill();c.stroke();
  c.save();c.clip();c.fillStyle='#358653';c.beginPath();c.ellipse(x-w*.42,y-h*.38,w*.42,h*.46,.06,0,7);c.fill();
  c.strokeStyle='rgba(18,53,36,.45)';c.lineWidth=4;for(let i=0;i<6;i++){const yy=y-h*(.12+i*.14);c.beginPath();c.moveTo(x-w*.2,yy);c.quadraticCurveTo(x+w*.15,yy-18,x+w*.4,yy-4);c.stroke();}c.restore();}
function house(c,x,y,w,h,col,roof){c.lineWidth=5;c.strokeStyle='#5a3a35';c.fillStyle=col;c.fillRect(x,y-h,w,h);
  c.fillStyle='rgba(90,50,60,.16)';c.fillRect(x+w*.62,y-h,w*.38,h);c.strokeRect(x,y-h,w,h);
  c.fillStyle=roof;c.beginPath();c.moveTo(x-14,y-h);c.lineTo(x+w*.18,y-h-44);c.lineTo(x+w*.82,y-h-44);c.lineTo(x+w+14,y-h);c.closePath();c.fill();c.stroke();
  c.strokeStyle='rgba(110,40,25,.5)';c.lineWidth=3;for(let i=1;i<7;i++){c.beginPath();c.moveTo(x+w*(.18+.64*i/7),y-h-43);c.lineTo(x-14+(w+28)*i/7,y-h-2);c.stroke();}
  for(let j=0;j<Math.floor(h/72);j++)for(let i=0;i<Math.floor(w/54);i++){const a=x+20+i*54,b=y-h+22+j*72;c.fillStyle='#35506b';c.fillRect(a,b,22,34);c.fillStyle='#4b8a62';c.fillRect(a-9,b,8,34);c.fillRect(a+23,b,8,34);}}
function dust(c,d,x0,n=16){if(!(d>0&&d<.6))return;const k=d/.6;for(let i=0;i<n;i++){const s=i%2?1:-1,u=rnd(i+3),x=x0+s*(210+eo(k)*(130+240*u)),y=G-8-eo(k)*70*rnd(i+40)*(1-k*.4),r=(20+34*rnd(i+7))*(1-k*.75);c.globalAlpha=(1-k)*.95;c.fillStyle='#fff3da';c.strokeStyle='#a98262';c.lineWidth=5;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.stroke();}c.globalAlpha=1;}
function speed(c,l,b){if(!(l>.02&&l<.22))return;const k=l/.2;c.globalAlpha=clamp(1-k)*.9;for(let i=0;i<7;i++){const x=b.cx+(i-3)*54,y0=b.cy+b.low*.7+30,y1=Math.min(G-6,y0+120+150*rnd(i));brush(c,[[x,y0],[x,(y0+y1)/2],[x,y1]],17,'#fff',.5,.5);}c.globalAlpha=1;}
function drop(c,x,y,r,a,al,f='#63d0ff',o='#125d9c'){c.save();c.translate(x,y);c.rotate(a);c.globalAlpha=al;c.fillStyle=f;c.strokeStyle=o;c.lineWidth=4.5;c.beginPath();c.moveTo(0,-r*1.9);c.bezierCurveTo(r*1.2,-r*.2,r,r,0,r);c.bezierCurveTo(-r,r,-r*1.2,-r*.2,0,-r*1.9);c.fill();c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(-r*.3,r*.2,r*.25,0,7);c.fill();c.restore();}
function shadow(c,b){const o=outline(b),xs=o.map(p=>p[0]),hw=(Math.max(...xs)-Math.min(...xs))/2,mx=(Math.max(...xs)+Math.min(...xs))/2,k=1-clamp(b.z/900)*.75;c.fillStyle=`rgba(60,30,80,${.42*k})`;c.beginPath();c.ellipse(mx,G+4,hw*.98*k,30*k,0,0,7);c.fill();}
function title(c,a,b,m){c.save();c.textAlign='center';c.lineJoin='round';const put=(s,y,sz,f)=>{c.font=`900 ${sz}px "Arial Black"`;c.lineWidth=sz*.24;c.strokeStyle=INK;c.strokeText(s,540,y+5);c.strokeText(s,540,y);c.fillStyle=f;c.fillText(s,540,y);};put(a,236,a.length>9?84:104,'#fff');put(b,306,46,'#ffe14d');c.restore();}
const shake=(t,L)=>{let x=0,y=0;for(const[t0,a]of L){const d=t-t0;if(d>0&&d<.35){y+=a*Math.exp(-d*11)*Math.cos(d*70);x+=a*.35*Math.exp(-d*11)*Math.sin(d*58);}}return[x,y];};

Object.assign(F,{
 sip:{L:[-.33,-.17,.20,.22,.60,-.06,.10,.30,.10,.07],R:[.29,-.20,.215,.245,.44,.08,.10,.10,.12,.078],bL:[-.21,-.20,0,-.28,.21,-.20,.05],bR:[-.21,-.40,.02,-.52,.22,-.37,.052],
   m:{x:.12,y:.36,w:.11,up:[.0,-.03,-.05,-.05,-.03,0],lo:[.0,.03,.045,.045,.03,0],teeth:0,tongue:0},blush:.5},
 shock:{L:[-.34,-.17,.265,.335,0,0,0,.02,0,.04],R:[.32,-.22,.30,.39,0,0,0,0,0,.036],bL:[-.23,-.35,.02,-.47,.22,-.38,.05],bR:[-.22,-.43,0,-.54,.25,-.42,.052],
   m:{x:.02,y:.42,w:.30,up:[0,-.12,-.16,-.16,-.12,0],lo:[0,.22,.30,.30,.22,0],teeth:.32,tongue:1},blush:0},
 wet:{L:[-.33,-.12,.215,.225,.52,.07,.20,.30,.02,.078],R:[.30,-.14,.225,.235,.50,-.09,.18,.30,.02,.078],bL:[-.24,-.17,0,-.17,.24,-.03,.075],bR:[-.24,-.05,0,-.20,.25,-.21,.075],
   m:{x:.03,y:.40,w:.27,up:[.075,.015,-.03,-.035,.005,.08],lo:[.085,.035,-.005,-.01,.028,.09],teeth:0,tongue:0},blush:.6}});
const quad=(c,b,p,col,n=10)=>{const q=[];for(let k=0;k<4;k++){const a=p[k],d=p[(k+1)%4];for(let i=0;i<n;i++)q.push(b.P(lerp(a[0],d[0],i/n),lerp(a[1],d[1],i/n)));}path(c,q);c.fillStyle=col;c.fill();};
function sky(c,sun=[130,330]){let g=c.createLinearGradient(0,0,0,1300);g.addColorStop(0,'#1379e0');g.addColorStop(.45,'#3fb2f6');g.addColorStop(1,'#c9f0ff');c.fillStyle=g;c.fillRect(-120,-120,W+240,H+240);
  g=c.createRadialGradient(...sun,10,...sun,620);g.addColorStop(0,'rgba(255,252,225,1)');g.addColorStop(.16,'rgba(255,232,150,.55)');g.addColorStop(1,'rgba(255,210,120,0)');c.globalCompositeOperation='screen';c.fillStyle=g;c.fillRect(-120,-120,W+240,1500);c.globalCompositeOperation='source-over';}
function lawn(c){let g=c.createLinearGradient(0,1430,0,1560);g.addColorStop(0,'#7ed957');g.addColorStop(1,'#45b549');c.fillStyle=g;c.fillRect(-130,1432,W+260,160);c.strokeStyle='#2f8a3c';c.lineWidth=6;c.beginPath();c.moveTo(-130,1434);c.lineTo(W+130,1434);c.stroke();
  for(let i=0;i<90;i++){const x=-120+rnd(i)*(W+240),y=1452+rnd(i+200)*70;c.strokeStyle=i%2?'#35993f':'#a5ee74';c.lineWidth=4;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+3,y-10,x+9,y-15);c.stroke();}}
function paving(c,a='#f3dfbd',b='#d3b088',l='#8d6b50',hi='#fff3da',jo='rgba(125,90,68,.55)',lt='rgba(255,246,222,.55)',dk='rgba(160,112,84,.22)'){let g=c.createLinearGradient(0,1540,0,1920);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(-130,1540,W+260,520);c.fillStyle=hi;c.fillRect(-130,1540,W+260,14);c.strokeStyle=l;c.lineWidth=6;c.beginPath();c.moveTo(-130,1538);c.lineTo(W+130,1538);c.stroke();
  let y=1554,row=0,h=34;while(y<2060){for(let i=-8;i<16;i++){const p=yy=>540+(i*150+(row%2)*75-540)*(.75+(yy-1554)/900),A=p(y),B=p(y+h),d=150*(.75+(y-1554)/900),e=150*(.75+(y+h-1554)/900),k=rnd(i*7+row*31);c.fillStyle=k>.72?lt:k<.25?dk:'rgba(0,0,0,0)';c.beginPath();c.moveTo(A,y);c.lineTo(A+d,y);c.lineTo(B+e,y+h);c.lineTo(B,y+h);c.fill();c.strokeStyle=jo;c.lineWidth=4;c.beginPath();c.moveTo(A,y);c.lineTo(B,y+h);c.stroke();}c.beginPath();c.moveTo(-130,y);c.lineTo(W+130,y);c.stroke();y+=h;h*=1.22;row++;}}
function tree(c,x,y,s,a='#3f9e4d',b='#6cc65f',o='#1d5a34'){c.save();c.translate(x,y);c.scale(s,s);c.lineWidth=5;c.strokeStyle='#4d2f22';c.fillStyle='#8b5a3c';c.fillRect(-11,-70,22,70);c.strokeRect(-11,-70,22,70);const L=[[-52,-100,44],[0,-140,56],[52,-104,46],[0,-88,50]];c.fillStyle=o;for(const[u,v,r]of L){c.beginPath();c.arc(u,v,r+5,0,7);c.fill();}c.fillStyle=a;for(const[u,v,r]of L){c.beginPath();c.arc(u,v,r,0,7);c.fill();}c.fillStyle=b;for(const[u,v,r]of L.slice(0,3)){c.beginPath();c.arc(u-r*.28,v-r*.28,r*.55,0,7);c.fill();}c.restore();}

// склейка сцен рывком камеры вправо, со смазом
function film(c,t,L,w=.30){let a=0,i=0;for(;i<L.length-1&&t>=a+L[i].end-w/2;i++)a+=L[i].end-w;
  // a — начало сцены i на общей шкале; сцены перекрываются на w
  const lt=t-a;const prev=i>0?L[i-1]:null;const S=L[i];
  const tr=lt<w&&prev?{A:prev,ta:prev.end-w+lt,B:S,tb:lt,k:lt/w}:lt>S.end-w&&i<L.length-1?{A:S,ta:lt,B:L[i+1],tb:lt-(S.end-w),k:(lt-S.end+w)/w}:null;
  c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
  if(!tr){S.draw(c,lt);return;}
  if(!film.a){film.a=mkc(W,H);film.b=mkc(W,H);}const x=film.a.getContext('2d'),y=film.b.getContext('2d');for(const q of[x,y]){q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;}
  tr.A.draw(x,Math.min(tr.ta,tr.A.end));tr.B.draw(y,tr.tb);
  const N=9,ez=k=>eio(clamp(k));for(let n=0;n<N;n++){const o=Math.round(W*ez(tr.k+(n/(N-1)-.5)*(1/30)/w));c.globalAlpha=1/(n+1);c.drawImage(film.a,-o,0);c.drawImage(film.b,W-o,0);}c.globalAlpha=1;}
const filmLen=(L,w=.30)=>L.reduce((q,s)=>q+s.end,0)-w*(L.length-1);

// ---------- ЛЕНТА ----------
const bounds=p=>{const x=p.map(q=>q[0]),y=p.map(q=>q[1]);return[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)];};
// рамка лица по самим чертам (глаза, брови, рот) в деформированном теле
function faceBox(b,t){const f=face(t,b.h),{Q}=faceQ(b,t),p=[];for(const e of[f.L,f.R])for(const u of[-1,0,1])for(const v of[-1,1])p.push(Q(e[0]+u*e[2],e[1]+v*e[3]));
  for(const[e,br]of[[f.L,f.bL],[f.R,f.bR]])for(const k of[0,2,4])p.push(Q(e[0]+br[k],e[1]+br[k+1]));for(let i=0;i<=8;i++){const x=i/8,X=f.m.x+(x*2-1)*f.m.w;p.push(Q(X,f.m.y+cat(f.m.up,x)),Q(X,f.m.y+cat(f.m.lo,x)));}return bounds(p);}
// какая сцена и где на экране в момент t (та же раскладка, что в film): [{ S, i, lt, ox }]; k — доля рывка
function placeAt(t,L,w=.30){let a=0,i=0;for(;i<L.length-1&&t>=a+L[i].end-w/2;i++)a+=L[i].end-w;const lt=t-a,S=L[i];
  if(lt<w&&i>0){const k=lt/w,o=Math.round(W*eio(clamp(k)));return{k,at:[{S:L[i-1],i:i-1,lt:L[i-1].end-w+lt,ox:-o},{S,i,lt,ox:W-o}]};}
  if(lt>S.end-w&&i<L.length-1){const k=(lt-S.end+w)/w,o=Math.round(W*eio(clamp(k)));return{k,at:[{S,i,lt,ox:-o},{S:L[i+1],i:i+1,lt:lt-(S.end-w),ox:W-o}]};}
  return{k:0,at:[{S,i,lt,ox:0}]};}
const starts=(L,w=.30)=>{let a=0;return L.map(s=>{const q=a;a+=s.end-w;return q;});};
let last=[];   // шары кадра с точной рамкой лица — для TL.take ниже
function record(c,t,L){const TL=window.TL;last=[];if(!TL)return;const{k,at}=placeAt(t,L);let cx=0,cy=0,cw=0;
  c.save();TL.ground('land',[[-1e5,-1e5],[1e5,-1e5],[1e5,1e5],[-1e5,1e5]]);
  at.forEach((q,j)=>{const{S,lt,ox}=q,m=S.cam(lt),[px,py]=S.pivot,X=x=>(x-px)*m.z+px+m.sx+ox,Y=y=>(y-py)*m.z+py+m.sy,wt=at.length>1?(j?k:1-k):1;
    // центр экрана и ширина кадра в мире (сцены стоят подряд, шаг W)
    cx+=wt*(q.i*W+(W/2-px-m.sx)/m.z+px);cy+=wt*((H/2-py-m.sy)/m.z+py);cw+=wt*W/m.z;if(at.length>1&&j===0)cx-=0;
    const r=S.rep(lt);   // предметы-опоры — раньше шаров: в сцене они позади
    for(const e of r.objs||[]){TL.obj(c,e.id,X(e.x),Y(e.y),e.r*m.z);if(e.place)TL.place(c,e.id,{x:(q.i*W+e.x)/R0,d:0,h:e.place[0]/R0,R:e.place[1]/R0});}
    for(const h of r.balls){const o=bounds(outline(h.b)),f=faceBox(h.b,lt),bx=[X(o[0]),Y(o[1]),X(o[2]),Y(o[3])],R=Math.sqrt((bx[2]-bx[0])*(bx[3]-bx[1]))/2,fc=face(lt,h.b.h),g=h.b.h.gaze(lt);
      c.setTransform(1,0,0,1,(bx[0]+bx[2])/2,(bx[1]+bx[3])/2);TL.ball(c,{id:h.id,r:R,face:true,key:[h.b.s,h.b.tilt,h.b.tp,...g,...fc.L,...fc.m.lo].map(v=>(+v).toFixed(4)).join(','),mouth:fc.name,eyes:fc.name});
      last.push({id:h.id,face:[X(f[0]),Y(f[1]),X(f[2]),Y(f[3])].map(Math.round)});
      c.setTransform(1,0,0,1,0,0);TL.box(c,'body:'+h.id,...bx);TL.place(c,h.id,{x:(q.i*W+h.b.cx)/R0,d:0,h:(h.b.z+(h.base||0))/R0,R:1});}
    c.setTransform(1,0,0,1,0,0);for(const e of r.boxes||[])TL.box(c,e.id,X(e.box[0]),Y(e.box[1]),X(e.box[2]),Y(e.box[3]));
    for(const e of r.texts||[])if(at.length===1||wt>.02)TL.text(c,e.s,e.box[0]+ox,e.box[1],e.box[2]+ox,e.box[3]);});
  if(at.length>1){const o=W*eio(clamp(k));cx=at[0].i*W+W/2+o;}   // рывок: камера едет от сцены к сцене
  TL.cam(Math.max(1,W/cw),{x:cx,y:cy,w:cw});c.restore();}
// TL.ball пишет рамку лица от круга; здесь она заменяется точной (деформированной)
if(window.TL){const take=TL.take;TL.take=()=>{const f=take();if(f)for(const b of f.balls){const q=last.find(l=>l.id===b.id);if(q)b.face=q.face;}return f;};}
// паспорт ленты: действия со видом движения (kind «тело» | «смысл»), must_see, окна рывков; времена сцены → общая шкала
function meta(L,o={}){const st=starts(L),end=filmLen(L),w=.30,acts=[],ms=[],cut=(a,b)=>[Math.max(0,a),Math.min(end,b)];
  L.forEach((S,i)=>{for(const[a,b,name,kind,type]of S.acts)acts.push({start:st[i]+a,end:Math.min(end,st[i]+b),name:S.id+': '+name,kind,...(type==='простое'?{simple:true}:type==='главное'?{main:true}:{})});for(const m of S.must){const[a,b]=cut(st[i]+m.from,st[i]+m.to);ms.push({id:m.id,from:a,to:b,...(m.kind?{kind:m.kind}:{})});}});
  return{end,wide:false,cuts:[],scenes:st.slice(1).map(s=>s+w/2),actions:acts,effects:st.slice(1).map((s,i)=>({start:s,end:s+w,name:'whip_'+L[i].id+'_'+L[i+1].id})),firstEvent:0,mustSee:ms,music:'none',title:{present:true,required:true},...o};}
// ---------- картинка флага, натянутая сеткой через b.P (флаги с гербом) ----------
// img — холст флага (квадрат −1…1 по u и v); N×N клеток по два треугольника; размер холста ≥ 2R × вытяжка, поэтому без мыла
// нахлёст клеток 1,2 px экрана: у маленького шара (герой с pos) он не уменьшается вместе с шаром — иначе видны швы
function meshImage(c,b,img,N=18,u0=-1.08,u1=1.08){const ov=b.h&&b.h.pos?1.2/Math.min(1,Math.hypot(c.getTransform().a,c.getTransform().b)):1.2,S=img.width,q=S/N,P=[];for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)P.push(b.P(lerp(u0,u1,i/N),lerp(u0,u1,j/N)));
  const tri=(A,B,C,a,d,e)=>{const x1=d[0]-a[0],y1=d[1]-a[1],x2=e[0]-a[0],y2=e[1]-a[1],D=x1*y2-x2*y1;const X1=B[0]-A[0],Y1=B[1]-A[1],X2=C[0]-A[0],Y2=C[1]-A[1];
    const m0=(X1*y2-X2*y1)/D,m2=(X2*x1-X1*x2)/D,m1=(Y1*y2-Y2*y1)/D,m3=(Y2*x1-Y1*x2)/D,gx=(A[0]+B[0]+C[0])/3,gy=(A[1]+B[1]+C[1])/3,g=p=>{const x=p[0]-gx,y=p[1]-gy,l=Math.hypot(x,y)||1;return[p[0]+x/l*ov,p[1]+y/l*ov];};
    c.save();c.beginPath();c.moveTo(...g(A));c.lineTo(...g(B));c.lineTo(...g(C));c.closePath();c.clip();c.transform(m0,m1,m2,m3,A[0]-m0*a[0]-m2*a[1],A[1]-m1*a[0]-m3*a[1]);c.drawImage(img,0,0);c.restore();};
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*(N+1)+i,a=[i*q,j*q],d=[(i+1)*q,j*q],e=[i*q,(j+1)*q],f=[(i+1)*q,(j+1)*q];tri(P[k],P[k+1],P[k+N+1],a,d,e);tri(P[k+1],P[k+N+2],P[k+N+1],d,f,e);}}
// ---------- НЕСКОЛЬКО ГЕРОЕВ (towers_engine_2, 22.12) ----------
// FX — рисунок особых глаз и значков; кладёт d2/towers_faces.js. TOPX — значки, которые рисуются поверх наряда
// dim — рисовать fn с общей прозрачностью m, даже если внутри ставят globalAlpha сами
const GA=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,'globalAlpha');
function dim(c,m,fn){c.save();if(m==null||m>=1){fn();c.restore();return;}if(m>.02){Object.defineProperty(c,'globalAlpha',{configurable:true,get(){return GA.get.call(c)/m;},set(v){GA.set.call(c,v*m);}});GA.set.call(c,m);try{fn();}finally{delete c.globalAlpha;}}c.restore();}
const FX={special:null,extras:null},TOPX=['shiver','steam','zzz','hearts','quest','excl','note'];
// случайность — от ИМЕНИ героя, не от порядка: seedOf('UA') всегда одно и то же
const seedOf=id=>{let h=2166136261;for(const ch of String(id)){h^=ch.codePointAt(0);h=Math.imul(h,16777619);}return(h>>>0)%99991/97;};
// моргание: каждые 1,9–4,1 с, 0,13 с; 0 открыт … 1 закрыт
function blinkAt(t,h){const s=seedOf(h.id);let a=.5+1.6*rnd(s),i=0;while(a+.13<t){i++;a+=1.9+2.2*rnd(s+i*3.7);}const u=t-a;return u<0||u>.13?0:Math.sin(Math.PI*u/.13);}
// МЕЛКИЕ СКАЧКИ ВЗГЛЯДА (maps_probe_1, 22.12): раз в 0,6–1,5 с зрачки прыгают в новую точку за 0,05 с и стоят; ритм и точки — от имени героя → [dx, dy] в долях глаза. Сами включены у спокойных (без motion), saccade: true / false — вручную
function saccadeAt(t,h){const s=seedOf(h.id)+77.7,P=i=>i<0||rnd(s+i*5.3)<.3?[0,0]:[(rnd(s+i*2.9)-.5)*.64,(rnd(s+i*8.1)-.5)*.34];let a=.15+.6*rnd(s),i=-1;while(a<=t){i++;a+=.6+.9*rnd(s+i*4.1+1);}const b=i<0?0:a-(.6+.9*rnd(s+i*4.1+1)),k=i<0?0:eo(inv(t,b,b+.05)),p=P(i-1),q=P(i);return[lerp(p[0],q[0],k),lerp(p[1],q[1],k)];}
// рот по громкости v 0…1: 0 — сомкнут, 1 — открыт широко; место и ширина — от рта текущего лица
const TK0={up:[-.014,0,.008,.008,0,-.014],lo:[-.008,.014,.022,.022,.014,-.008]},TK1={up:[-.01,-.055,-.07,-.07,-.055,-.01],lo:[.01,.20,.285,.285,.20,.01]};
function talkMouth(m,v){const q=Math.pow(v,.8),W1=clamp(m.w,.16,.30);return{x:m.x,y:lerp(m.y,.36,.5),w:W1*(1-.22*q),up:mix(TK0.up,TK1.up,q),lo:mix(TK0.lo,TK1.lo,q),teeth:q>.25?.28:0,tongue:q>.35?1:0};}
// поворот головы: точка лица (x, y) на сфере, yaw вправо +, pitch вниз + (радианы, до ±0,9)
function onSphere(x,y,yaw,pitch){const r2=x*x+y*y,k=r2>.96?Math.sqrt(.96/r2):1;x*=k;y*=k;let z=Math.sqrt(1-x*x-y*y);const X=x*Math.cos(yaw)+z*Math.sin(yaw);z=z*Math.cos(yaw)-x*Math.sin(yaw);const Y=y*Math.cos(pitch)+z*Math.sin(pitch);z=z*Math.cos(pitch)-y*Math.sin(pitch);if(z<.05){const l=Math.hypot(X,Y)||1;return[X/l*.985,Y/l*.985];}return[X,Y];}
// качение без скольжения: наклон тела за путь dx (в единицах, где радиус R0)
const roll=(dx,r=R0)=>dx/r;
// тряска головой: u — секунд от начала → [yaw, pitch] для turn
const shakeHead=(u,o={})=>{const d=o.dur||.7,a=o.amp||.55;return u<0||u>d?[0,0]:[a*Math.sin(2*Math.PI*(o.hz||4.5)*u)*Math.pow(1-u/d,.7),0];};
// «СПОКОЙНЫЙ» режим неглавного: сжатие 1,15 … 0,9, свой плавающий темп (0,95–1,8 с) от имени
function calm(id,o={}){const s=seedOf(id)+1246.7,P=o.period||.95+.85*rnd(s+1),ph=rnd(s+2),P2=2.1+2.3*rnd(s+5),p2=rnd(s+6),D=1+.8*rnd(s+7),A=o.amp==null?1:o.amp,w=.02+.03*rnd(s+3);
  const f=t=>{const th=2*Math.PI*(t/P+ph)+D*Math.sin(2*Math.PI*(t/P2+p2)),q=Math.sin(th);return{s:1+A*(q>0?.15*q:.10*q),tilt:w*Math.sin(th/2+ph*4),tp:.03*A*q,z:0,cx:0};};return f;}
// clear — кайма черт на тёмном и бледный герб под лицом (по умолчанию включено)
// world(t) → [x, y] в единицах R0 — путь героя БЕЗ камеры (карта, наезд): по нему считаются пружины; нет — берётся pos. seq: третье число — за сколько секунд сменить лицо (0,03 = 2 кадра)
// герой: { id, flag(c,b,t), outfit: [наряды], seq: [[с, лицо]], gaze(t), motion(t) → { s, tilt, tp, z, cx }, pos(t) → { x, y (земля), r }, talk(t), turn(t) → [yaw, pitch], blink, blinkAuto, eyeLag, hands(c,b,t,слой), splat: { t0, gather: [a, b], cols }, end }
function hero(o){const h={end:8,blink:0,blinkAuto:true,eyeLag:1,clear:true,saccade:!o.motion,gaze:()=>[0,0],seq:[[0,'Спокоен']],outfit:[],...o};h.motion=o.motion||calm(h.id);h.pos=o.pos||(()=>({x:W/2,y:G,r:R0}));if(h.outfit.length)h.deferTop=true;
  h.body=t=>{const m=h.motion(t),b={cx:m.cx||0,z:m.z||0,s:m.s==null?1:m.s,tilt:m.tilt||0,tp:m.tp||0,r:R0,n:m.n||[0,1]};pin(b);b.h=h;return b;};
  h.skin=(c,b,t)=>{for(const q of h.outfit)if(q.skin)q.skin(c,b,t);};h.must=(...a)=>{for(const q of h.outfit)if(q.must)q.must(...a);};
  h.draw=(c,t,V='A')=>drawHero(c,h,t,V);return h;}
// рисует героя на его месте и в его размере: линии, лицо и наряд уменьшаются вместе с шаром
function drawHero(c,h,t,V='A'){const p=h.pos(t),z=p.r/R0;c.save();c.translate(p.x,p.y);c.scale(z,z);c.translate(0,-G);const u=h.splat?t-h.splat.t0:-1;
  if(u>=0&&u<h.splat.gather[1]){splat(c,h,t,u);c.restore();return;}
  const b=h.body(t);if(h.shadow!==false)shadow(c,b);for(const q of h.outfit)if(q.back)q.back(c,b,t);if(h.hands)h.hands(c,b,t,'back');drawBall(c,b,t,V);for(const q of h.outfit)if(q.front)q.front(c,b,t);
  if(h.deferTop&&FX.extras){const f=face(t,h);if(f.ex){const E=f.ex.filter(x=>TOPX.includes(x));if(E.length)dim(c,f.xk,()=>FX.extras(c,b,t,{...f,ex:E},faceQ(b,t).Q,b.r*(h.fs||1)));}}
  if(h.hands)h.hands(c,b,t,'front');c.restore();}
// ---------- «ЛЕПЁШКА» и сбор обратно (счёт — d2/ball_rig.js RIG.splat): u 0–0,06 разлетается в рваное пятно и капли, дальше лежит и дрожит глазами, gather — капли сползаются, пятно поднимается
function splatShape(h,u){const[g0,g1]=h.splat.gather,r=R0,kg=eio(inv(u,g0,g1)),ks=eo(inv(u,0,.06)),rx=lerp(lerp(r,2.15*r,ks),1.25*r,kg),ry=lerp(lerp(r,.42*r,ks),.8*r,kg),cy=G-ry,ro=(1-kg)*ks;
  const K=a=>1+ro*(.1*Math.sin(3*a+1.3)+.07*Math.sin(5*a+4.1)+.05*Math.sin(9*a+.7)+.2*Math.max(0,Math.cos(7*a+2))**8+.26*Math.max(0,Math.cos(4*a+.4))**12),P=[];for(let i=0;i<72;i++){const a=i/72*2*Math.PI,k=K(a);P.push([Math.cos(a)*rx*k,cy+Math.sin(a)*ry*k]);}return{rx,ry,cy,kg,ks,P};}
function splat(c,h,t,u){const{rx,ry,cy,kg,ks,P}=splatShape(h,u),r=R0,cols=h.splat.cols||['#fff'],s=seedOf(h.id);
  c.fillStyle='rgba(60,30,80,.38)';c.beginPath();c.ellipse(0,G+4,rx*1.04,ry*.32,0,0,7);c.fill();
  for(let i=0;i<14;i++){const a=rnd(s+i*5.1)*6.2832,d=1.25+1.1*rnd(s+i*2.3),z=(.05+.09*rnd(s+i*7.7))*r,f=eo(inv(u,0,.14))*(1-kg);if(f<.03)continue;const x=Math.cos(a)*rx*lerp(.3,d,f),y=Math.min(G+30,cy+Math.sin(a)*ry*lerp(.3,d*1.1,f)-(u<.14?.9*r*Math.sin(Math.PI*u/.14)*rnd(s+i*3.3):0));c.fillStyle=cols[i%cols.length];c.strokeStyle=INK;c.lineWidth=6;c.beginPath();c.ellipse(x,y,z*1.3*(1-.5*kg),z*(1-.5*kg),0,0,7);c.fill();c.stroke();}
  const b={r,s:ry/r,tilt:0,cx:0,cy,h,P:(x,y)=>[x*rx*1.12,cy+y*ry*1.12]};c.save();path(c,P);c.clip();h.flag(c,b,t);const g=c.createLinearGradient(0,cy-ry,0,cy+ry);g.addColorStop(0,'rgba(255,255,255,.22)');g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(40,20,90,.38)');c.fillStyle=g;c.fillRect(-3*rx,cy-2*ry,6*rx,4*ry);c.restore();c.strokeStyle=INK;c.lineWidth=11;c.lineJoin='round';path(c,P);c.stroke();
  if(u>.05){const q=eo(inv(u,.05,.14)),j=Math.floor(t*30);for(const e of[-1,1]){const x=e*.4*r*lerp(1.15,1,kg)+(rnd(j*7+s+e)-.5)*8,y=cy-ry*.55-.18*r*q+(rnd(j*5+s+e*3)-.5)*8;c.save();c.translate(x,y);c.scale(q,q);c.beginPath();c.ellipse(0,0,.29*r,.35*r,0,0,7);c.fillStyle='#fff';c.fill();c.strokeStyle=INK;c.lineWidth=9.5;c.stroke();c.fillStyle='#17121c';c.beginPath();c.arc((rnd(j*3+s+e)-.5)*16,(rnd(j*11+s+e)-.5)*16,.045*r,0,7);c.fill();c.restore();}}}
// рамка пятна для ленты
const splatBody=(h,t)=>bounds(splatShape(h,t-h.splat.t0).P);
// после сбора: хлопок в шар, маленький подскок, голова стряхивает → { s, z, tilt, yaw }
function unsplat(u){if(u<0)return{s:.8,z:0,tilt:0,yaw:0};const s=u<.05?lerp(.8,1.22,eo(u/.05)):u<.25?1+.22*(1-inv(u,.05,.25))**2:u<.3?1-.12*Math.sin(Math.PI*inv(u,.25,.3)):1,k=inv(u,.03,.25);return{s,z:u>.03&&u<.25?.45*R0*4*k*(1-k):0,tilt:u>.3?.12*Math.sin(31.4*(u-.3))*Math.exp(-(u-.3)/.22):0,yaw:shakeHead(u-.3,{amp:.6,dur:.6})[0]};}
// ---------- лента для нескольких героев: L = { cam(t) → { x, y, z } (точка мира в центре экрана, масштаб), heroes: [в порядке рисования], main(t) → id, objs, boxes } ----------
// L.map — герои на чужой карте: место сразу в экранных px, камеру, землю и опору пишет карта; L.add — дописать героев к уже записанным в этом кадре
function recordHeroes(c,t,L){const TL=window.TL;if(!L.add)last=[];if(!TL)return;const m=L.map?{x:W/2,y:H/2,z:1}:L.cam(t),X=x=>(x-m.x)*m.z+W/2,Y=y=>(y-m.y)*m.z+H/2;c.save();const q0=L.ks||1;c.setTransform(q0,0,0,q0,0,0);if(!L.map)TL.ground('land',[[-1e5,-1e5],[1e5,-1e5],[1e5,1e5],[-1e5,1e5]]);
  for(const e of(L.objs?L.objs(t):[]))TL.obj(c,e.id,X(e.x),Y(e.y),e.r*m.z);
  for(const h of L.heroes){const p=h.pos(t),z=p.r/R0,wx=x=>X(p.x+x*z),wy=y=>Y(p.y+(y-G)*z),flat=h.splat&&t>=h.splat.t0&&t<h.splat.t0+h.splat.gather[1],b=h.body(t),o=flat?splatBody(h,t):bounds(outline(b)),fb=flat?[-.7*R0,o[1]-.2*R0,.7*R0,o[1]+.5*R0]:faceBox(b,t),bx=[wx(o[0]),wy(o[1]),wx(o[2]),wy(o[3])],R=Math.sqrt((bx[2]-bx[0])*(bx[3]-bx[1]))/2,f=face(t,h),g=h.gaze(t);
    c.setTransform(q0,0,0,q0,q0*(bx[0]+bx[2])/2,q0*(bx[1]+bx[3])/2);TL.ball(c,{id:h.id,r:R,face:true,key:[b.s,b.tilt,b.tp,...g,...f.L,...f.m.lo].map(v=>(+v).toFixed(4)).join(','),mouth:f.name,eyes:f.name});last.push({id:h.id,face:[wx(fb[0]),wy(fb[1]),wx(fb[2]),wy(fb[3])].map(Math.round)});
    c.setTransform(q0,0,0,q0,0,0);TL.box(c,'body:'+h.id,...bx);if(!L.map)TL.place(c,h.id,{x:(p.x+b.cx*z)/p.r,d:(p.y-G)/p.r,h:b.z/R0,R:1});}
  for(const e of(L.boxes?L.boxes(t):[]))TL.box(c,e.id,X(e.box[0]),Y(e.box[1]),X(e.box[2]),Y(e.box[3]));if(!L.map)TL.cam(Math.max(1,m.z),{x:m.x,y:m.y,w:W/m.z});c.restore();}
return{W,clamp,inv,key,lin,rnd,mkc,cpu,R0,mixp,pin,simAt,F,mix,face,brush,cat,path,faceQ,drawFace,mustI,outline,drawBall,glove,arm,cloud,cypress,house,dust,speed,drop,shadow,title,shake,quad,sky,lawn,paving,tree,H,G,INK,lerp,eo,ei,eio,back,sim,hero,calm,seedOf,blinkAt,saccadeAt,talkMouth,onSphere,roll,shakeHead,splat,unsplat,splatBody,drawHero,recordHeroes,FX,TOPX,face0,film,filmLen,starts,placeAt,record,meta,faceBox,bounds,meshImage};})();
