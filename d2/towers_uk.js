// d2/towers_uk.js — «Башни», сцена Англия: Биг-Бен; движок d2/towers_engine.js, флаг d2/towers_flags.js. Перенос notes/towers_1/uk.js (notes/towers_engine_1/port.mjs): рисунок и числа — авторские.
window.TOW_UK=(()=>{
const{W,clamp,inv,key,lin,rnd,mkc,R0,mixp,pin,simAt:simH,brush,path,drawBall,glove,arm,cloud,dust,speed,drop,shadow,title,shake,sky,lawn,paving,tree,H,G,INK,lerp,eo,ei,eio}=TOW,simAt=t=>simH(t,ctx);
const T={bong:.62,sq1:.71,go:.74,land:1.28,cup:1.50,end:2.45},AP=390,CX=400,F0=T.land-T.go,TX=818;
let BG,TW;
// ---- фон: Лондон
function build(){BG=mkc(W+240,H+240);const c=BG.getContext('2d');c.translate(120,120);sky(c);
  // дальний силуэт
  c.fillStyle='#9ccbe8';let x=-130;for(let i=0;i<16;i++){const w=60+60*rnd(i+4),h=90+170*rnd(i+31);c.fillRect(x,1440-h,w,h);if(i%3===0){c.beginPath();c.moveTo(x,1440-h);c.lineTo(x+w/2,1440-h-70);c.lineTo(x+w,1440-h);c.fill();}x+=w;}
  // парламент
  c.save();c.translate(-60,1436);c.lineWidth=5;c.strokeStyle='#7a5636';c.fillStyle='#e9c98c';c.fillRect(-70,-150,330,150);c.strokeRect(-70,-150,330,150);c.fillStyle='rgba(120,70,60,.18)';c.fillRect(150,-150,110,150);
  for(let i=0;i<9;i++){const X=-62+i*37;c.fillStyle='#e9c98c';c.beginPath();c.moveTo(X-6,-150);c.lineTo(X,-196);c.lineTo(X+6,-150);c.fill();c.stroke();c.fillStyle='#5b6d8c';for(const Y of[-128,-68]){c.beginPath();c.arc(X+16,Y+12,8,Math.PI,0);c.lineTo(X+24,Y+44);c.lineTo(X+8,Y+44);c.closePath();c.fill();}}
  c.fillStyle='#e9c98c';c.fillRect(20,-255,84,105);c.strokeRect(20,-255,84,105);for(const X of[20,104]){c.beginPath();c.moveTo(X-9,-255);c.lineTo(X,-305);c.lineTo(X+9,-255);c.closePath();c.fill();c.stroke();}c.fillStyle='#5b6d8c';for(let i=0;i<3;i++)c.fillRect(33+i*22,-232,12,58);c.restore();
  // кирпичные дома
  const br=(X,w,h,col,ro)=>{c.save();c.translate(X,1436);c.lineWidth=5;c.strokeStyle='#4a2430';c.fillStyle=col;c.fillRect(0,-h,w,h);c.fillStyle='rgba(70,20,50,.18)';c.fillRect(w*.66,-h,w*.34,h);c.strokeRect(0,-h,w,h);c.fillStyle=ro;c.beginPath();c.moveTo(-10,-h);c.lineTo(w*.5,-h-66);c.lineTo(w+10,-h);c.closePath();c.fill();c.stroke();c.fillStyle='#b4553f';c.fillRect(w*.72,-h-74,20,44);c.strokeRect(w*.72,-h-74,20,44);
    for(let j=0;j<Math.floor(h/68);j++)for(let i=0;i<2;i++){const a=w*(.16+i*.42),y=-h+20+j*66;c.fillStyle='#fff';c.fillRect(a-4,y-4,w*.26+8,44);c.fillStyle='#4d6f96';c.fillRect(a,y,w*.26,36);c.strokeStyle='#fff';c.lineWidth=4;c.beginPath();c.moveTo(a+w*.13,y);c.lineTo(a+w*.13,y+36);c.moveTo(a,y+18);c.lineTo(a+w*.26,y+18);c.stroke();c.strokeStyle='#4a2430';c.lineWidth=5;}c.restore();};
  br(560,96,190,'#c9614a','#59607c');br(980,110,230,'#c9614a','#59607c');br(1086,120,180,'#d98a5c','#4e5672');br(300,100,150,'#d98a5c','#4e5672');
  tree(c,470,1440,.95);tree(c,250,1440,.8,'#4aa856','#7fd36c');lawn(c);
  // телефонная будка
  c.save();c.translate(98,1532);c.lineWidth=6;c.strokeStyle='#5a0d18';c.fillStyle='#dc2434';c.fillRect(-46,-220,92,220);c.strokeRect(-46,-220,92,220);c.beginPath();c.moveTo(-50,-220);c.quadraticCurveTo(0,-256,50,-220);c.closePath();c.fill();c.stroke();c.fillStyle='#fff';c.fillRect(-36,-212,72,18);c.fillStyle='#bfe6f7';for(let j=0;j<5;j++)for(let i=0;i<3;i++)c.fillRect(-34+i*24,-184+j*32,18,25);c.fillStyle='rgba(80,0,40,.22)';c.fillRect(16,-220,30,220);c.restore();
  paving(c,'#e3e2ec','#b2b0c8','#6a6884','#f8f7ff','rgba(90,88,125,.5)','rgba(255,255,255,.5)','rgba(95,90,135,.2)');}
function bus(c,t){const x=1150-t*270,y=1500;c.save();c.translate(x,y+2*Math.sin(t*30));c.lineWidth=6;c.strokeStyle='#5a0d18';c.fillStyle='#e02a3a';c.beginPath();c.roundRect(-170,-176,340,160,18);c.fill();c.stroke();c.fillStyle='rgba(90,0,40,.22)';c.fillRect(-167,-44,334,26);c.fillStyle='#fff';c.fillRect(-168,-104,336,9);c.fillStyle='#bfe6f7';for(let i=0;i<6;i++){c.fillRect(-152+i*52,-160,42,40);c.strokeStyle='#7c1322';c.lineWidth=4;c.strokeRect(-152+i*52,-160,42,40);if(i!==5){c.fillRect(-152+i*52,-86,42,36);c.strokeRect(-152+i*52,-86,42,36);}}
  for(const X of[-100,104]){c.fillStyle='#26222f';c.beginPath();c.arc(X,-14,27,0,7);c.fill();c.fillStyle='#c9cbd8';c.beginPath();c.arc(X,-14,12,0,7);c.fill();c.strokeStyle='#26222f';c.lineWidth=4;c.beginPath();c.moveTo(X-11*Math.cos(t*9),-14+11*Math.sin(t*9));c.lineTo(X+11*Math.cos(t*9),-14-11*Math.sin(t*9));c.stroke();}c.restore();}
// ---- Биг-Бен: низ-центр 0,0
function buildTW(){const S=1.5;TW=mkc(420*S,1420*S);TW.S=S;const c=TW.getContext('2d');c.scale(S,S);c.translate(210,1390);const O='#4c3044';c.lineJoin='round';c.lineCap='round';
  const stone=(x,y,w,h,k=1)=>{const g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#fff0c4');g.addColorStop(.3,'#f3d08a');g.addColorStop(.66,'#e2b06a');g.addColorStop(1,'#a97755');c.fillStyle=g;c.strokeStyle=O;c.lineWidth=6*k;c.beginPath();c.rect(x,y,w,h);c.fill();c.stroke();};
  const pin=(x,y,w,h,col='#f3d08a')=>{c.fillStyle=col;c.strokeStyle=O;c.lineWidth=4.5;c.beginPath();c.moveTo(x-w,y);c.lineTo(x,y-h);c.lineTo(x+w,y);c.closePath();c.fill();c.stroke();c.fillStyle='#ffd53d';c.beginPath();c.arc(x,y-h,5.5,0,7);c.fill();c.stroke();};
  stone(-136,-46,272,46);stone(-126,-70,252,24);stone(-110,-700,220,630);
  // членение ствола: рёбра, ряды узких окон, пояса
  for(let i=0;i<6;i++){const x=-88+i*31;const y1=-690;for(let j=0;j<5;j++){const y=-168-j*120;c.fillStyle=i<2?'#7d6a86':i<4?'#5f5479':'#4b4470';c.strokeStyle=O;c.lineWidth=3.2;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-70);c.quadraticCurveTo(x+10.5,y-92,x+21,y-70);c.lineTo(x+21,y);c.closePath();c.fill();c.stroke();c.fillStyle='rgba(255,230,170,.55)';c.fillRect(x+3,y-66,4,60);}
    c.strokeStyle='rgba(76,48,68,.55)';c.lineWidth=3;c.beginPath();c.moveTo(x-5,-74);c.lineTo(x-5,-692);c.stroke();}
  for(let j=0;j<5;j++){const y=-152-j*120;c.fillStyle='#fff0c4';c.strokeStyle=O;c.lineWidth=4;c.beginPath();c.rect(-114,y,228,13);c.fill();c.stroke();}
  c.fillStyle='#6b3b2e';c.beginPath();c.moveTo(-24,-46);c.lineTo(-24,-104);c.quadraticCurveTo(0,-142,24,-104);c.lineTo(24,-46);c.closePath();c.fill();c.lineWidth=5;c.stroke();c.beginPath();c.moveTo(0,-128);c.lineTo(0,-46);c.stroke();
  for(const x of[-112,112]){const g=x<0?'#fff0c4':'#b98459';c.fillStyle=g;c.strokeStyle=O;c.lineWidth=5;c.beginPath();c.rect(x-12,-712,24,642);c.fill();c.stroke();}
  // ярус часов
  stone(-134,-724,268,24);stone(-126,-960,252,236);c.fillStyle='#caa04a';for(const[x,y]of[[-100,-932],[100,-932],[-100,-752],[100,-752]]){c.beginPath();c.arc(x,y,17,0,7);c.fill();c.lineWidth=4;c.strokeStyle=O;c.stroke();c.fillStyle='#fff0c4';c.beginPath();c.arc(x,y,7,0,7);c.fill();c.fillStyle='#caa04a';}
  c.fillStyle='#e8b52e';c.beginPath();c.arc(0,-842,108,0,7);c.fill();c.lineWidth=6;c.stroke();c.fillStyle='#fffdf2';c.beginPath();c.arc(0,-842,93,0,7);c.fill();c.lineWidth=5;c.stroke();
  c.strokeStyle='#27365c';for(let i=0;i<60;i++){const a=i*Math.PI/30,l=i%5?6:17;c.lineWidth=i%5?2.5:8;c.beginPath();c.moveTo(Math.sin(a)*84,-842-Math.cos(a)*84);c.lineTo(Math.sin(a)*(84-l),-842-Math.cos(a)*(84-l));c.stroke();}
  c.lineWidth=2.5;c.strokeStyle='rgba(39,54,92,.4)';c.beginPath();c.arc(0,-842,58,0,7);c.stroke();c.beginPath();c.arc(0,-842,30,0,7);c.stroke();
  stone(-140,-984,280,24);
  // звонница и крыша
  stone(-112,-1050,224,66);for(let i=0;i<7;i++){const x=-98+i*28.4;c.fillStyle='#493c66';c.strokeStyle=O;c.lineWidth=3.5;c.beginPath();c.moveTo(x,-990);c.lineTo(x,-1026);c.quadraticCurveTo(x+11,-1046,x+22,-1026);c.lineTo(x+22,-990);c.closePath();c.fill();c.stroke();}
  for(const x of[-128,128])pin(x,-984,13,92);stone(-120,-1064,240,14);
  const roof=(y,h,a,b)=>{const g=c.createLinearGradient(-a,0,a,0);g.addColorStop(0,'#8fb3a4');g.addColorStop(.4,'#5f8a80');g.addColorStop(1,'#304e58');c.fillStyle=g;c.strokeStyle=O;c.lineWidth=6;c.beginPath();c.moveTo(-a,y);c.quadraticCurveTo(-b*1.15,y-h*.5,-b,y-h);c.lineTo(b,y-h);c.quadraticCurveTo(b*1.15,y-h*.5,a,y);c.closePath();c.fill();c.stroke();};
  roof(-1064,128,112,48);c.strokeStyle='#e8b52e';c.lineWidth=4;for(const k of[-.6,-.2,.2,.6]){c.beginPath();c.moveTo(k*108,-1068);c.quadraticCurveTo(k*58,-1128,k*46,-1188);c.stroke();}
  for(const x of[-52,52]){c.fillStyle='#e8c37a';c.strokeStyle=O;c.lineWidth=4;c.beginPath();c.moveTo(x-13,-1080);c.lineTo(x-13,-1104);c.lineTo(x,-1126);c.lineTo(x+13,-1104);c.lineTo(x+13,-1080);c.closePath();c.fill();c.stroke();}
  stone(-54,-1204,108,14);stone(-42,-1240,84,36);for(let i=0;i<4;i++){c.fillStyle='#ffd76a';c.fillRect(-34+i*18.5,-1234,11,26);}roof(-1240,96,48,5);c.strokeStyle='#e8b52e';c.lineWidth=7;c.beginPath();c.moveTo(0,-1332);c.lineTo(0,-1372);c.stroke();c.fillStyle='#ffd53d';c.strokeStyle=O;c.lineWidth=4;c.beginPath();c.arc(0,-1346,9,0,7);c.fill();c.stroke();}
// ---- тело
function body(t){let z=0,s=1,tilt=0,tp=0,cx=CX;
  if(t<T.go){s=key(t,[[0,.90],[.09,1.09,eo],[.2,.985],[.3,1],[T.bong,1],[T.bong+.03,.90,lin],[T.sq1,.60,eo],[T.go,.60]]);z=t<.17?22*Math.sin(Math.PI*inv(t,.01,.17)):0;tilt=key(t,[[0,4],[.2,8],[T.bong,12,lin],[T.sq1,0]]);tp=key(t,[[T.bong,0],[T.sq1,.18]]);}
  else if(t<T.land){const k=(t-T.go)/F0,a=t-T.go;z=AP*4*k*(1-k);s=key(a,[[0,.60],[.034,1.0,lin],[.066,1.52,lin],[.13,1.46],[.26,1.02],[.31,.98],[.40,1.05],[F0,1.36,ei]]);tp=key(a,[[0,.18],[.05,-.12],[.14,.10],[.3,0],[F0,-.12]]);tilt=key(a,[[0,0],[.27,8],[F0,-2]]);}
  else{const a=t-T.land,q=t-T.cup;s=key(a,[[0,1.36],[.034,.64,lin],[.08,.60,eo],[.18,1.10,eio],[.25,.98],[.31,1]]);tp=key(a,[[0,-.1],[.034,.24],[.09,.22],[.2,0]]);
    if(q>0)s*=key(q,[[0,1],[.035,.84,eo],[.12,1.05],[.19,1.0]]);if(q>.35)s*=1+.012*Math.sin((q-.35)*5);tilt=key(a,[[0,-2],[.25,-3],[.45,3],[T.end-T.land,8,lin]]);}
  const b={cx,z,s,tilt:tilt*Math.PI/180,tp,r:R0,n:[0,1]};pin(b);b.h=ctx;return b;}
const gaze=t=>[key(t,[[0,.05],[T.bong,.07],[T.sq1,0],[T.cup,0],[T.cup+.1,-.02],[2.05,-.02],[2.2,.10],[T.end,.11]]),key(t,[[0,.02],[T.bong,.03],[T.sq1,0],[T.go+.08,-.08],[T.land,.04],[T.land+.2,0],[T.cup,-.03],[T.cup+.06,.06],[T.end,.03]])];
// чай стекает по лбу, монокль
function wetTop(c,b,t){const a=t-T.cup;if(a<=0)return;const D=[[-.80,.42],[-.56,.75],[-.24,.36],[.06,.55],[.36,.38],[.60,.95],[.84,.5]];const q=[b.P(-1.05,-1.1)];const e=eo(clamp(a/.16)),dr=clamp((a-.1)/.9);
  for(let i=0;i<D.length;i++){const[x,l]=D[i],w=.075,y0=-.60+.12*Math.abs(x)*1.4,y1=y0+l*(.35*e+.65*eo(dr));if(i===0)q.push(b.P(-1.05,y0));q.push(b.P(x-w*1.6,y0-.02),b.P(x-w,y0+.05));for(let k=0;k<=8;k++){const A=Math.PI*(1-k/8);q.push(b.P(x+Math.cos(A)*w,y1-w+Math.sin(A)*w*1.4));}q.push(b.P(x+w,y0+.05),b.P(x+w*1.6,y0-.02));}
  q.push(b.P(1.05,-.4),b.P(1.05,-1.1));path(c,q);c.fillStyle='#a5602b';c.fill();c.strokeStyle='#5c2f14';c.lineWidth=5;c.stroke();for(let i=0;i<D.length;i++){const[x,l]=D[i],y0=-.60+.12*Math.abs(x)*1.4,y1=y0+l*(.35*e+.65*eo(dr));brush(c,[b.P(x-.03,y0),b.P(x-.03,(y0+y1)/2),b.P(x-.03,y1-.08)],7,'#e0a263');}}
function monocle(c,b,t,f,Q){const S=simAt(t),on=t<T.bong+.04;const e=f.R,ctr=Q(e[0],e[1]),anc=b.P(.93,.10);let p,r=b.r*.285;
  if(on)p=ctr;else{const k=eo(inv(t,T.bong+.04,T.bong+.3)),w=t-T.bong;p=mixp(ctr,[anc[0]+26+S[0]*.5+34*Math.sin(w*9)*Math.exp(-w*1.3),anc[1]+130+S[1]*.6],k);r*=lerp(1,.62,k);}
  c.strokeStyle=INK;c.lineWidth=7;c.beginPath();c.moveTo(...anc);c.quadraticCurveTo((anc[0]+p[0])/2+26,(anc[1]+p[1])/2+50,p[0]+r*.8,p[1]+r*.4);c.stroke();c.strokeStyle='#f0bf32';c.lineWidth=3.5;c.stroke();
  c.save();c.translate(...p);if(on)c.scale(1,clamp(b.s,.6,1.4));c.strokeStyle=INK;c.lineWidth=17;c.beginPath();c.ellipse(0,0,r,r*1.02,0,0,7);c.stroke();c.strokeStyle='#f0bf32';c.lineWidth=9;c.stroke();c.fillStyle='rgba(190,230,255,.22)';c.fill();c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=7;c.beginPath();c.arc(0,0,r*.72,3.6,4.5);c.stroke();c.restore();}
// ---- котелок
const hatLift=t=>t<T.go+.05?0:t<T.land?key(t,[[T.go+.05,0],[T.go+.3,70,eo],[T.land,120,ei]]):key(t,[[T.land,120],[T.land+.15,0,ei],[T.land+.2,16,eo],[T.land+.26,0]]);
function hatAt(b,t){const S=simAt(t),X=.02,m=b.P(X,-1),i=b.P(X,-.2);let up=[m[0]-i[0],m[1]-i[1]];const ul=Math.hypot(...up);up=[up[0]/ul,up[1]/ul];const rt=[-up[1],up[0]],sq=clamp(.25+.75*b.s,.6,1.2),lf=hatLift(t),w=148*clamp(.6+.4/b.s,.85,1.18);
  const base=b.P(X,-.90);const r=t>T.land?key(t,[[T.land,0],[T.land+.15,-.10],[T.end,-.12]]):0,C=Math.cos(r),Z=Math.sin(r);return{at:(x,y,l=0)=>{const a=x*C-y*Z,d=x*Z+y*C;return[base[0]+rt[0]*a+up[0]*(d+lf)+S[0]*l*.35,base[1]+rt[1]*a+up[1]*(d+lf)+S[1]*l*.35];},sq,w,ang:Math.atan2(rt[1],rt[0])+r};}
function hat(c,b,t){const{at,sq,w}=hatAt(b,t),h=165*sq,pt=(L)=>{c.beginPath();L.forEach((q,i)=>i?c.bezierCurveTo(...q[0],...q[1],...q[2]):c.moveTo(...q));};
  // тулья
  const dome=()=>pt([at(-w*.80,6),[at(-w*.92,h*.78,.7),at(-w*.52,h*1.12,1),at(0,h*1.12,1)],[at(w*.52,h*1.12,1),at(w*.92,h*.78,.7),at(w*.80,6)]]);
  dome();c.closePath();c.fillStyle='#2b2a3a';c.fill();c.save();c.clip();c.fillStyle='rgba(255,255,255,.10)';pt([at(-w*.75,h*.1),[at(-w*.8,h*.8),at(-w*.3,h*1.1),at(w*.05,h*1.0)],[at(-w*.3,h*.9),at(-w*.45,h*.5),at(-w*.4,h*.1)]]);c.fill();brush(c,[at(-w*.52,h*.40),at(-w*.46,h*.72),at(-w*.24,h*.95)],15,'rgba(255,255,255,.75)');
  pt([at(-w,2),[at(-w*.4,-20),at(w*.4,-20),at(w,2)],[at(w,40),at(w,40),at(w,46)],[at(w*.4,26),at(-w*.4,26),at(-w,46)]]);c.fillStyle='#b3202f';c.fill();c.restore();dome();c.strokeStyle=INK;c.lineWidth=10;c.stroke();
  // поля
  pt([at(-w*1.18,22),[at(-w*.7,-34),at(w*.7,-34),at(w*1.18,22)],[at(w*1.28,40),at(w*1.02,30),at(w*.84,10)],[at(w*.45,-12),at(-w*.45,-12),at(-w*.84,10)],[at(-w*1.02,30),at(-w*1.28,40),at(-w*1.18,22)]]);c.closePath();c.fillStyle='#37364a';c.fill();c.lineJoin='round';c.stroke();}
// ---- чашка
function cup(c,x,y,a,s,full,t){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.lineWidth=8;c.lineJoin='round';c.strokeStyle=INK;c.beginPath();c.arc(56,-2,22,-1.5,1.7);c.lineWidth=24;c.stroke();c.strokeStyle='#fff';c.lineWidth=9;c.stroke();c.strokeStyle=INK;c.lineWidth=8;
  c.fillStyle='#fff';c.beginPath();c.moveTo(-58,-38);c.bezierCurveTo(-56,30,-30,46,0,46);c.bezierCurveTo(30,46,56,30,58,-38);c.closePath();c.fill();c.save();c.clip();c.fillStyle='rgba(110,125,190,.25)';c.fillRect(20,-40,60,100);c.strokeStyle='#d8203a';c.lineWidth=9;c.beginPath();c.moveTo(-60,-14);c.quadraticCurveTo(0,4,60,-14);c.stroke();c.fillStyle='#1c3f94';for(const X of[-28,0,28]){c.beginPath();c.arc(X,16,5.5,0,7);c.fill();}c.restore();c.stroke();
  c.beginPath();c.ellipse(0,-38,58,15,0,0,7);c.fillStyle=full?'#a5602b':'#d6d9e8';c.fill();c.stroke();c.beginPath();c.rect(-20,44,40,10);c.fillStyle='#fff';c.fill();c.stroke();c.restore();}
function mouthPos(b){return b.P(.16,.44);}
function hands(t,b){const down=s=>[b.P(s,.35)[0]+52*s,Math.min(G-30,b.P(s,.35)[1]+46)],air=s=>[b.P(.9*s,-.5)[0]+112*s,b.P(.9*s,-.5)[1]-66];
  const m=mouthPos(b),h0=[m[0]+92,m[1]+30],saucer=[b.P(-.55,.62)[0],b.P(-.55,.62)[1]+20];let R,L,pR='cup',pL='palm',aR=0,aL=.3;
  const k=eo(inv(t,T.bong+.05,T.go+.06));
  if(t<T.land-.06){R=mixp(h0,air(1),k);L=mixp([b.P(-.93,.3)[0]-34,b.P(-.93,.3)[1]+54],air(-1),k);pR=t<T.bong+.06?'cup':'open';pL=t<T.bong+.06?'fist':'open';aR=k*.4;aL=t<T.bong+.06?0:-.4;}
  else{const q=eo(inv(t,T.land-.06,T.land+.06)),e=eio(inv(t,T.cup+.25,T.cup+.5)),hip=s=>[b.P(s,.30)[0]+30*s,b.P(s,.30)[1]+40];R=mixp(mixp(air(1),down(1),q),hip(1),e);L=mixp(mixp(air(-1),down(-1),q),hip(-1),e);pR=pL=t>T.cup+.36?'fist':'open';aR=pR==='fist'?0:lerp(.4,1.8,q);aL=pL==='fist'?0:-lerp(.4,1.8,q);}
  return{R,L,pR,pL,aR,aL,sR:b.P(.93,.22),sL:b.P(-.93,.22)};}
function cupState(t,b){const t0=T.bong+.07;if(t<t0){const m=mouthPos(b);return{x:m[0]+4,y:m[1]+16+3*Math.sin(t*9),a:-.42-.12*inv(t,.1,.5),full:1,held:1};}
  const b0=body(t0),m=mouthPos(b0),H=hatAt(body(T.cup),T.cup),e=H.at(6,165*H.sq+66,0);if(t<T.cup){const k=inv(t,t0,T.cup),x=lerp(m[0],e[0],k)+215*Math.sin(Math.PI*Math.pow(k,.55)),y=lerp(m[1],e[1],k)-(790)*4*k*(1-k);return{x,y,a:-.5+k*(Math.PI*3+.5-.12),full:k<.2};}
  const h=hatAt(b,t),p=h.at(6,165*h.sq+26,1);return{x:p[0],y:p[1],a:Math.PI+h.ang+.06*Math.sin((t-T.cup)*30)*Math.exp(-(t-T.cup)*6),full:0,on:1};}
function fx(c,t,b){dust(c,t-T.land,CX);speed(c,t-T.go,b);
  // звон: кольца от звонницы и «удар»
  for(let i=0;i<4;i++){const a=t-T.bong-i*.10;if(a<0||a>.5)continue;const k=a/.5;c.strokeStyle=`rgba(255,226,92,${(1-k)*.95})`;c.lineWidth=20*(1-k)+5;c.beginPath();c.arc(TX,G-34-900,60+430*eo(k),0,7);c.stroke();c.strokeStyle=`rgba(255,255,255,${(1-k)*.8})`;c.lineWidth=5;c.stroke();}
  // чай в полёте и брызги
  const t0=T.bong+.07;for(let i=0;i<13;i++){const a=t-t0-i*.010,l=.72;if(a<0||a>l)continue;const k=a/l,b0=mouthPos(body(t0)),x=b0[0]+(rnd(i)-.5)*300*k+200*Math.sin(Math.PI*Math.pow(k,.6)),y=b0[1]-(560+330*rnd(i+5))*4*k*(1-k)-150*k,v=-(700)*4*(1-2*k);drop(c,x,y,13+12*rnd(i+3),v<0?0:Math.PI,1,'#a5602b','#5c2f14');}
  const s=t-T.cup;if(s>0&&s<.42){const H=hatAt(b,t).at(0,60);for(let i=0;i<16;i++){const a=(i/15-.5)*2.7,v=620+430*rnd(i+9),x=H[0]+Math.sin(a)*v*s*1.1,y=H[1]-Math.cos(a)*v*s*.85+1500*s*s;drop(c,x,y,(12+10*rnd(i+2))*(1-s*1.2),Math.atan2(Math.sin(a),-(Math.cos(a)*.85*v-3000*s)/-v)+0,clamp((.42-s)*8),'#a5602b','#5c2f14');}}
  // капли с котелка
  if(t>T.cup+.3)for(let i=0;i<5;i++){const a=(t-T.cup-.3-i*.17);if(a<0||a>.5)continue;const h=hatAt(b,t).at((i%2?1:-1)*158,6);drop(c,h[0],h[1]+1300*a*a,11,0,1,'#a5602b','#5c2f14');}
  // пар от злости
  if(t>T.cup+.42)for(const s of[-1,1])for(let i=0;i<4;i++){const a=((t-T.cup-.42)*1.9+i/4)%1,p=b.P(s*.98,-.12);if((t-T.cup-.42)*1.9<i/4*0)continue;c.globalAlpha=Math.min(1,(1-a)*1.6);c.fillStyle='#fff';c.strokeStyle='#7a80a6';c.lineWidth=4;c.beginPath();c.arc(p[0]+s*(26+95*a),p[1]-46*a,16+30*a,0,7);c.fill();c.stroke();c.globalAlpha=1;}}
const flag=TOWFLAGS.GB;
const ctx={T,end:T.end,blink:.30,seq:[[0,'sip'],[T.bong+.01,'shock'],[T.cup+.09,'wet']],gaze,body,flag:(c,b,t)=>{flag(c,b);wetTop(c,b,t);},must:(c,b,t,f,Q)=>monocle(c,b,t,f,Q)};
const cam=t=>{const[sx,sy]=shake(t,[[T.bong,17],[T.land,22],[T.cup,9]]);return{sx,sy,z:key(t,[[0,1.0],[T.bong,1.03,lin],[T.go+.27,1.0],[T.land,1.03],[T.cup+.25,1.05],[T.end,1.11,lin]])};};
// лента: те же функции, что и рисунок
const rep=t=>{const b=body(t),u=cupState(t,b);return{balls:[{id:'GB',b}],boxes:[{id:'tower_bigben',box:[TX-126,G-30-1372*.885,TX+126,G-30]},{id:'cup',box:[u.x-68,u.y-62,u.x+68,u.y+62]}],texts:TT};};
const TT=[{s:'UNITED KINGDOM',box:[130,160,950,245]},{s:'BIG BEN',box:[430,268,650,316]}];
const acts=[[0,T.bong,'пьёт чай','смысл','простое'],[T.bong,T.go,'удар колокола','смысл; часть главного: чашка упала на котелок'],[T.bong,T.go,'присед','тело'],[T.go,T.land,'прыжок','тело'],[T.go,T.land,'чай улетел','смысл; часть главного: чашка упала на котелок'],[T.land,T.cup,'шлепок и отскок','тело; часть главного: чашка упала на котелок'],[T.cup,T.cup+.31,'чашка упала на котелок','смысл','главное'],[T.cup+.31,T.end,'мокрый','смысл','простое'],[T.cup+.31,T.end,'злится','смысл','простое']];
const must=[{id:'GB',from:0,to:T.end},{id:'cup',from:0,to:T.end}];
function draw(c,t,V='A'){if(!BG){build();buildTW();}const b=body(t),{sx,sy,z}=cam(t);
  c.save();c.translate(sx,sy);c.translate(380,1330);c.scale(z,z);c.translate(-380,-1330);c.drawImage(BG,-120,-120);cloud(c,560+t*9,560,.7);cloud(c,140+t*13,740,.6);cloud(c,1060+t*7,800,.6);bus(c,t);
  c.fillStyle='rgba(70,40,90,.28)';c.beginPath();c.ellipse(TX+40,G-22,190,24,0,0,7);c.fill();shadow(c,b);
  // башня дрожит от удара
  const q=t-T.bong,wb=q>0?Math.exp(-q*5)*Math.sin(q*48):0;c.save();c.translate(TX,G-30);c.rotate(wb*.012);c.scale(.885*(1+wb*.035),.885*(1-wb*.03));c.drawImage(TW,-210,-1390,TW.width/TW.S,TW.height/TW.S);
  c.strokeStyle='#1d2748';c.lineCap='round';for(const[l,w,a]of[[50,13,t<T.bong?-.10+.1*inv(t,0,T.bong):0],[74,8,t<T.bong?-.35+.35*inv(t,0,T.bong):0]]){c.lineWidth=w;c.beginPath();c.moveTo(-Math.sin(a)*12,-842+Math.cos(a)*12);c.lineTo(Math.sin(a)*l,-842-Math.cos(a)*l);c.stroke();}c.fillStyle='#e8b52e';c.beginPath();c.arc(0,-842,9,0,7);c.fill();c.restore();
  const hd=hands(t,b),cu=cupState(t,b);arm(c,hd.sL,hd.L,-20);drawBall(c,b,t,V);hat(c,b,t);if(cu.on)cup(c,cu.x,cu.y,cu.a,1.05,0,t);
  if(cu.held)cup(c,cu.x,cu.y,cu.a,1.12,1,t);arm(c,hd.sR,hd.R,-24);glove(c,hd.L,hd.pL,hd.aL,-1,1.12);glove(c,hd.R,hd.pR,hd.aR,1,1.12);
  if(!cu.held&&!cu.on)cup(c,cu.x,cu.y,cu.a,1.12,cu.full,t);
  if(cu.held)for(let i=0;i<3;i++){const p=[];for(let k=0;k<=8;k++)p.push([cu.x-24+i*26+10*Math.sin(k*.9+t*6+i),cu.y-62-k*11]);c.globalAlpha=.75;brush(c,p,9,'#fff');c.globalAlpha=1;}
  fx(c,t,b);c.restore();title(c,'UNITED KINGDOM','BIG BEN');}
return{id:'GB',draw,end:T.end,cam,pivot:[380,1330],rep,acts,must,T};})();
