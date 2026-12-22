// d2/towers_italy.js — «Башни», сцена Италия: Пизанская башня; движок d2/towers_engine.js, флаг d2/towers_flags.js. Перенос notes/towers_1/italy.js (notes/towers_engine_1/port.mjs): рисунок и числа — авторские.
window.TOW_ITALY=(()=>{
const{W,clamp,inv,key,lin,rnd,mkc,R0,mixp,pin,simAt:simH,F,brush,mustI,drawBall,glove,arm,cloud,cypress,house,dust,speed,shadow,title,shake,H,G,INK,lerp,eo,ei,eio}=TOW,simAt=t=>simH(t,ctx);
// ---------- время ----------
const T={sq0:.66,sq1:.85,go:.88,land:1.46,rec:1.74,hit:2.02,give:2.62,end:3.4};
const AP=470;                                   // высота прыжка
const PIV=[712,G-34];                           // левый нижний угол башни
const CX=432;
let BG,TW;
function buildBG(){BG=mkc(W+240,H+240);const c=BG.getContext('2d');c.translate(120,120);
  let g=c.createLinearGradient(0,0,0,1300);g.addColorStop(0,'#1379e0');g.addColorStop(.45,'#3fb2f6');g.addColorStop(1,'#c9f0ff');c.fillStyle=g;c.fillRect(-120,-120,W+240,H+240);
  g=c.createRadialGradient(130,330,10,130,330,620);g.addColorStop(0,'rgba(255,252,225,1)');g.addColorStop(.16,'rgba(255,232,150,.55)');g.addColorStop(1,'rgba(255,210,120,0)');c.globalCompositeOperation='screen';c.fillStyle=g;c.fillRect(-120,-120,W+240,1500);c.globalCompositeOperation='source-over';
  // холмы
  const hill=(y,a,col,li,s)=>{c.fillStyle=col;c.beginPath();c.moveTo(-130,1500);for(let x=-130;x<=W+130;x+=10)c.lineTo(x,y-a*(Math.sin(x*.0042+s)+.45*Math.sin(x*.0105+s*2.3)));c.lineTo(W+130,1500);c.closePath();c.fill();
    c.save();c.clip();c.fillStyle=li;c.beginPath();for(let x=-130;x<=W+130;x+=10)c.lineTo(x,y+34-a*(Math.sin((x+70)*.0042+s)+.45*Math.sin((x+70)*.0105+s*2.3)));c.lineTo(W+130,1500);c.lineTo(-130,1500);c.closePath();c.fill();c.restore();};
  hill(1165,92,'#8fc7e8','#7db8dd',1.1);hill(1255,70,'#8ccf9a','#74bd86',3.4);hill(1330,46,'#a9d66b','#8fc556',5.2);
  c.strokeStyle='rgba(70,130,50,.35)';c.lineWidth=5;for(let i=0;i<9;i++){c.beginPath();c.moveTo(-40+i*36,1390);c.quadraticCurveTo(40+i*30,1345,120+i*22,1316);c.stroke();}
  // собор вдали
  c.save();c.translate(170,1420);c.lineWidth=5;c.strokeStyle='#6d7690';c.fillStyle='#f2efe6';c.fillRect(-120,-130,250,130);c.strokeRect(-120,-130,250,130);
  c.fillStyle='#d8dbe2';c.fillRect(40,-130,90,130);c.fillStyle='#b9683f';c.beginPath();c.moveTo(-132,-130);c.lineTo(-90,-168);c.lineTo(100,-168);c.lineTo(142,-130);c.closePath();c.fill();c.stroke();
  c.fillStyle='#f2efe6';c.fillRect(-38,-205,84,40);c.strokeRect(-38,-205,84,40);c.fillStyle='#8fa9bf';c.beginPath();c.moveTo(-46,-205);c.bezierCurveTo(-44,-290,52,-290,54,-205);c.closePath();c.fill();c.stroke();
  c.beginPath();c.moveTo(4,-268);c.lineTo(4,-300);c.moveTo(-8,-290);c.lineTo(16,-290);c.stroke();
  c.fillStyle='#8a90a5';for(let i=0;i<6;i++){c.beginPath();c.arc(-98+i*40,-62,13,Math.PI,0);c.lineTo(-85+i*40,-14);c.lineTo(-111+i*40,-14);c.fill();}c.restore();
  house(c,850,1432,170,150,'#f6cf8e','#d4653c');house(c,985,1440,180,215,'#f2a98a','#c95536');house(c,-125,1436,130,178,'#f9e0a8','#cf6038');
  for(const[x,h,w]of[[385,215,34],[440,280,40],[498,190,32],[822,235,36],[1050,170,30],[30,230,36]])cypress(c,x,1452,h,w);
  // лужайка
  g=c.createLinearGradient(0,1430,0,1560);g.addColorStop(0,'#7ed957');g.addColorStop(1,'#45b549');c.fillStyle=g;c.fillRect(-130,1432,W+260,160);
  c.strokeStyle='#2f8a3c';c.lineWidth=6;c.beginPath();c.moveTo(-130,1434);c.lineTo(W+130,1434);c.stroke();
  for(let i=0;i<90;i++){const x=-120+rnd(i)*(W+240),y=1452+rnd(i+200)*70;c.strokeStyle=i%2?'#35993f':'#a5ee74';c.lineWidth=4;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+3,y-10,x+9,y-15);c.stroke();}
  for(let i=0;i<26;i++){const x=-110+rnd(i+50)*(W+220),y=1455+rnd(i+90)*62;c.fillStyle=['#fff','#ffe14d','#ff7d86'][i%3];for(let k=0;k<5;k++){c.beginPath();c.arc(x+6*Math.cos(k*1.26),y+6*Math.sin(k*1.26),4.6,0,7);c.fill();}c.fillStyle='#ffb300';c.beginPath();c.arc(x,y,3.6,0,7);c.fill();}
  // мостовая
  g=c.createLinearGradient(0,1540,0,1920);g.addColorStop(0,'#f3dfbd');g.addColorStop(1,'#d3b088');c.fillStyle=g;c.fillRect(-130,1540,W+260,520);
  c.fillStyle='#fff3da';c.fillRect(-130,1540,W+260,14);c.strokeStyle='#8d6b50';c.lineWidth=6;c.beginPath();c.moveTo(-130,1538);c.lineTo(W+130,1538);c.stroke();
  let y=1554,row=0,h=34;while(y<2060){for(let i=-8;i<16;i++){const p=(yy)=>540+(i*150+(row%2)*75-540)*(.75+(yy-1554)/900);const a=p(y),b=p(y+h),d=150*(.75+(y-1554)/900),e=150*(.75+(y+h-1554)/900);
      const k=rnd(i*7+row*31);c.fillStyle=k>.72?'rgba(255,246,222,.55)':k<.25?'rgba(160,112,84,.22)':'rgba(0,0,0,0)';c.beginPath();c.moveTo(a,y);c.lineTo(a+d,y);c.lineTo(b+e,y+h);c.lineTo(b,y+h);c.fill();
      c.strokeStyle='rgba(125,90,68,.55)';c.lineWidth=4;c.beginPath();c.moveTo(a,y);c.lineTo(b,y+h);c.stroke();}
    c.beginPath();c.moveTo(-130,y);c.lineTo(W+130,y);c.stroke();y+=h;h*=1.22;row++;}
}
// ---------- башня (локально: низ-лево = 0,0; вверх −y; ширина 2R) ----------
const TR=152,TH=1130;
function buildTW(){const S=1.5;TW=mkc((TR*2+120)*S,(TH+160)*S);const c=TW.getContext('2d');c.scale(S,S);c.translate(60+TR,TH+100);
  const L='#27365c',lw=6;c.lineJoin='round';c.lineCap='round';
  const slab=(y,R,h,b)=>{c.fillStyle='#fffdf4';c.strokeStyle=L;c.lineWidth=lw;c.beginPath();c.moveTo(-R,y);c.quadraticCurveTo(0,y-b,R,y);c.lineTo(R,y+h);c.quadraticCurveTo(0,y+h-b,-R,y+h);c.closePath();c.fill();
    c.save();c.clip();const g=c.createLinearGradient(-R,0,R,0);g.addColorStop(0,'rgba(255,233,180,.55)');g.addColorStop(.35,'rgba(255,255,255,0)');g.addColorStop(.62,'rgba(120,140,190,.18)');g.addColorStop(1,'rgba(70,90,150,.6)');c.fillStyle=g;c.fillRect(-R,y-b,2*R,h+b);
    c.strokeStyle='rgba(39,54,92,.35)';c.lineWidth=3;c.beginPath();c.moveTo(-R,y+h*.5);c.quadraticCurveTo(0,y+h*.5-b,R,y+h*.5);c.stroke();c.restore();c.stroke();};
  const floor=(y0,h,R,n,b,blind)=>{ // y0 — низ этажа
    const top=y0-h;c.save();c.beginPath();c.rect(-R+8,top-b,2*R-16,h+b);c.clip();
    let g=c.createLinearGradient(-R,0,R,0);if(blind){g.addColorStop(0,'#fff6e0');g.addColorStop(.5,'#eceaf0');g.addColorStop(1,'#8c9ac4');}else{g.addColorStop(0,'#8b8fae');g.addColorStop(.45,'#5a6690');g.addColorStop(1,'#2e3a66');}c.fillStyle=g;c.fillRect(-R,top-b,2*R,h+b);
    if(!blind){c.fillStyle='rgba(255,214,150,.28)';c.fillRect(-R*.62,top-b,R*.5,h+b);c.fillStyle='rgba(20,26,58,.45)';c.beginPath();c.moveTo(-R,top-b);c.lineTo(R,top-b);c.lineTo(R,top+20);c.quadraticCurveTo(0,top+20-b,-R,top+20);c.fill();}
    // арки и колонны по цилиндру
    const xs=[];for(let i=0;i<=n;i++){const a=-Math.PI/2+Math.PI*i/n;xs.push(R*.955*Math.sin(a));}
    const yb=x=>-b*(1-(x/R)**2);
    for(let i=0;i<n;i++){const x0=xs[i],x1=xs[i+1],m=(x0+x1)/2,w=(x1-x0)/2,ys=top+h*.40+yb(m),sh=clamp((m/R+1)/2);
      if(blind&&w>8){c.fillStyle=sh>.6?'#7382b0':'#aab0c8';c.beginPath();c.moveTo(m-w*.62,y0+yb(m));c.lineTo(m-w*.62,ys);c.ellipse(m,ys,w*.62,Math.min(w,34)*.9,0,Math.PI,0);c.lineTo(m+w*.62,y0+yb(m));c.fill();c.strokeStyle=L;c.lineWidth=3.5;c.stroke();
        if(i===Math.floor(n/2)){c.fillStyle='#6b3f2b';c.beginPath();c.moveTo(m-w*.5,y0+yb(m));c.lineTo(m-w*.5,ys+22);c.ellipse(m,ys+22,w*.5,24,0,Math.PI,0);c.lineTo(m+w*.5,y0+yb(m));c.fill();c.stroke();c.beginPath();c.moveTo(m,ys);c.lineTo(m,y0+yb(m));c.stroke();}}
      if(!blind){ // свод: светлая полоса над аркой
        const col=sh<.35?'#fffaf0':sh<.62?'#eef0f6':sh<.85?'#bcc7e2':'#8f9ecb';c.fillStyle=col;c.strokeStyle=L;c.lineWidth=3.5;c.beginPath();c.moveTo(x0,top-b);c.lineTo(x1,top-b);c.lineTo(x1,ys);c.ellipse(m,ys,w,Math.min(w*1.05,h*.28),0,0,Math.PI,true);c.closePath();c.fill();
        c.beginPath();c.ellipse(m,ys,w,Math.min(w*1.05,h*.28),0,Math.PI,0);c.stroke();}}
    for(let i=0;i<=n;i++){const x=xs[i],sh=clamp((x/R+1)/2),cw=Math.max(4,11*Math.sqrt(Math.max(.05,1-(x/R)**2))),ys=top+h*.40+yb(x),y1=y0+yb(x);
      c.fillStyle=sh<.35?'#fffdf6':sh<.62?'#f1f3f9':sh<.85?'#c3cde6':'#97a5d0';c.strokeStyle=L;c.lineWidth=3.5;c.beginPath();c.rect(x-cw/2,ys,cw,y1-ys);c.fill();c.stroke();
      c.beginPath();c.rect(x-cw*.85,ys-5,cw*1.7,9);c.fill();c.stroke();}
    c.restore();
    c.strokeStyle=L;c.lineWidth=lw;c.beginPath();c.moveTo(-R+7,y0);c.lineTo(-R+7,top);c.moveTo(R-7,y0);c.lineTo(R-7,top);c.stroke();};
  slab(-26,TR+14,26,8);floor(-26,196,TR,9,10,true);let y=-222;slab(y-20,TR+9,20,12);y-=20;
  for(let i=0;i<6;i++){floor(y,100,TR-4-i*1.5,11,12+i*1.6,false);y-=100;slab(y-17,TR+7-i*1.5,17,14+i*1.6);y-=17;}
  // звонница
  const RB=TR*.72;floor(y-4,96,RB,5,20,true);
  c.save();c.translate(-RB*.02,y-46);c.fillStyle='#e6a92e';c.strokeStyle='#5b3a12';c.lineWidth=4;c.beginPath();c.moveTo(-16,16);c.quadraticCurveTo(-13,-20,0,-22);c.quadraticCurveTo(13,-20,16,16);c.closePath();c.fill();c.stroke();c.beginPath();c.arc(0,20,5,0,7);c.fill();c.stroke();c.restore();
  slab(y-118,RB+9,18,22);
  c.strokeStyle=L;c.lineWidth=5;c.beginPath();c.moveTo(0,y-140);c.lineTo(0,y-206);c.stroke();
  TW.top=y-206;TW.S=S;
}
function flagOnTop(c,t,yT,wv){const h=40,w=78;const cols=['#0a9b4a','#ffffff','#e02b3c'];const f=u=>8*Math.sin(u*5-t*16)*u+wv*u*u*30;
  c.lineWidth=4;c.strokeStyle='#27365c';for(let k=0;k<3;k++){c.fillStyle=cols[k];c.beginPath();for(let i=0;i<=6;i++){const u=(k+i/6)/3;c.lineTo(u*w,yT+f(u));}for(let i=6;i>=0;i--){const u=(k+i/6)/3;c.lineTo(u*w,yT+h+f(u));}c.fill();}
  c.beginPath();for(let i=0;i<=12;i++)c.lineTo(i/12*w,yT+f(i/12));for(let i=12;i>=0;i--)c.lineTo(i/12*w,yT+h+f(i/12));c.closePath();c.stroke();}
const theta=t=>{ // наклон башни, градусы влево
  const base=4.2;if(t<T.land)return base;
  if(t<T.hit){const a=t-T.land;const wob=-3.1*Math.exp(-a*5)*Math.sin(a*19);return base+wob+ (t>1.70?(9.0-base)*ei(inv(t,1.70,T.hit)):0);}
  const hold=key(t,[[T.hit,9],[T.hit+.07,15.5,eo],[T.hit+.16,14],[T.give-.06,16.4,lin],[T.give+.17,25,eio],[T.give+.27,23.6],[T.end,25.6,eo]]);
  return hold+(t>T.hit+.12?.32*Math.sin(t*95):0);};
function body(t){let z=0,s=1,ax=0,tilt=0,tp=0,cx=CX;
  const F=T.land-T.go;
  if(t<T.go){ // подскок-входа, поза, присед
    s=key(t,[[0,.86],[.10,1.13,eo],[.24,.985],[.34,1.0],[T.sq0,1.0],[T.sq1,.70,eio],[T.go,.68,lin]]);
    z=t<.2?34*Math.sin(Math.PI*inv(t,.02,.2)):0;
    tilt=key(t,[[0,-3],[.2,-6,eo],[T.sq0,-9,lin],[T.sq1,2],[T.go,3,lin]]);tp=key(t,[[T.sq0,0],[T.sq1,.16]]);
  }else if(t<T.land){const k=(t-T.go)/F,a=t-T.go;z=AP*4*k*(1-k)*(1);
    s=key(a,[[0,.68],[.042,1.0,lin],[.075,1.46,lin],[.12,1.42],[.27,1.0],[.33,.965],[.40,1.04],[F-.03,1.38,ei],[F,1.36,lin]]);
    tp=key(a,[[0,.16],[.05,-.12],[.14,.12],[.29,0],[F,-.13]]);
    tilt=key(a,[[0,3],[.10,0],[.29,-10],[F,2]]);cx=CX-10*Math.sin(Math.PI*k);
  }else if(t<T.hit){const a=t-T.land;
    s=key(a,[[0,1.36],[.034,.62,lin],[.09,.575,eo],[.20,1.12,eio],[.29,.975],[.36,1.0]]);tp=key(a,[[0,-.1],[.034,.26],[.10,.24],[.22,-.03],[.3,0]]);
    tilt=key(a,[[0,2],[.2,-2],[.30,5,eo],[T.hit-T.land,9]]);
    z=a>.2&&a<.36?22*Math.sin(Math.PI*inv(a,.2,.36)):0;
  }else{tilt=key(t,[[T.hit,9],[T.hit+.1,-7,eo],[T.give,-5],[T.give+.2,4],[T.end,6,eo]]);}
  const b={cx,z,s,ax,tilt:tilt*Math.PI/180,tp,press:0,r:R0};
  if(t>=T.hit-.02){const th=theta(t)*Math.PI/180,nn=[-Math.cos(th),Math.sin(th)];
    b.s=key(t,[[T.hit-.02,1],[T.hit+.05,.80,eo],[T.hit+.15,.90],[T.give-.06,.84,lin],[T.give+.13,.63,eio],[T.give+.24,.72],[T.end,.675,eo]])+(t>T.hit+.15?.006*Math.sin(t*95):0);
    const nx=key(t,[[T.hit,.5],[T.give,.5],[T.give+.2,.30]]),l=Math.hypot(nx,1);b.n=[-nx/l,1/l];b.press=1-b.s;
    pin(b);let m=1e9;for(let i=0;i<96;i++){const a=i/96*2*Math.PI,p=b.P(Math.cos(a),Math.sin(a));m=Math.min(m,(p[0]-PIV[0])*nn[0]+(p[1]-PIV[1])*nn[1]);}
    const want=PIV[0]===0?0:m/ -nn[0];const x=b.cx-( -want)*1;b.cx=Math.min(CX+10,b.cx+m/(-nn[0])*-1*-1);}
  if(!b.n)b.n=[0,1];pin(b);b.h=ctx;return b;}
function gaze(t){return [key(t,[[0,.03],[.3,.10],[T.sq0,.10],[T.sq1,.02],[T.go+.3,-.02],[T.land,0],[T.land+.12,0],[T.land+.26,.17,eo],[T.hit,.17],[T.hit+.08,.02,eo],[T.give,.0],[T.give+.12,-.02],[T.end,-.02]]),
  key(t,[[0,0],[T.sq0,-.03],[T.sq1,.08],[T.go+.08,-.10],[T.go+.3,-.02],[T.land-.05,.05],[T.land+.05,.06],[T.land+.26,-.11,eo],[T.hit,-.12],[T.hit+.08,.06,eo],[T.give,.06],[T.give+.12,.15],[T.end,.16]])];}
function drawHat(c,b,t){const S=simAt(t),X=.10;const top=v=>-Math.sqrt(1-Math.min(1,(v)**2));
  const L=X-.44,Rr=X+.44,P=(u,v)=>b.P(u,v);const a=P(L,top(L)+.02),d=P(Rr,top(Rr)+.02),m=P(X,-1.0);
  let up=[m[0]-b.P(X,-.2)[0],m[1]-b.P(X,-.2)[1]];const ul=Math.hypot(...up);up=[up[0]/ul,up[1]/ul];const rt=[-up[1],up[0]],hw=Math.min(R0*.50,Math.hypot(d[0]-a[0],d[1]-a[1])/2),sq=clamp(.12+.88*b.s,.52,1.28);
  const base=[(a[0]+d[0])/2,(a[1]+d[1])/2],bh=74*sq;const at=(x,y,l=0)=>[base[0]+rt[0]*x+up[0]*y+S[0]*l,base[1]+rt[1]*x+up[1]*y+S[1]*l];
  const lobes=[[-.92,1.42,.50],[-.42,1.86,.56],[.20,1.98,.58],[.78,1.72,.54],[1.02,1.28,.42],[0,1.35,.72]].map(([x,y,r],i)=>{const p=at(x*hw*.98*(1+(1-sq)*.45),bh+(y-.62)*hw*sq,.55+.45*(y-1.2)+.12*Math.sin(i*2));return[p[0],p[1],r*hw];});
  c.fillStyle=INK;for(const[x,y,r]of lobes){c.beginPath();c.arc(x,y,r+8,0,7);c.fill();}
  c.fillStyle='#fff';for(const[x,y,r]of lobes){c.beginPath();c.arc(x,y,r,0,7);c.fill();}
  c.save();c.beginPath();for(const[x,y,r]of lobes){c.moveTo(x+r,y);c.arc(x,y,r,0,7);}c.clip();c.fillStyle='rgba(120,135,195,.30)';c.beginPath();for(const[x,y,r]of lobes.slice(2,5)){const X=x+r*.5,Y=y+r*.42;c.moveTo(X+r*.7,Y);c.arc(X,Y,r*.7,0,7);}c.fill();c.restore();
  // складки и лента
  for(const x of[-.42,-.08,.30,.62])brush(c,[at(x*hw,bh+2),at(x*hw*1.12,bh+hw*.34*sq,.3),at(x*hw*1.3,bh+hw*.66*sq,.6)],7,'#8089b0');
  c.beginPath();const q0=at(-hw*1.0,-20),q1=at(-hw*1.02,bh),q2=at(hw*1.02,bh),q3=at(hw*1.0,-20),cu=at(0,bh+20),cd=at(0,30);c.moveTo(...q0);c.lineTo(...q1);c.quadraticCurveTo(...cu,...q2);c.lineTo(...q3);c.quadraticCurveTo(...cd,...q0);c.closePath();c.fillStyle='#fff';c.fill();c.save();c.clip();
  const band=()=>{c.beginPath();c.moveTo(...q0);c.lineTo(...q1);c.quadraticCurveTo(...cu,...q2);c.lineTo(...q3);c.quadraticCurveTo(...cd,...q0);c.closePath();};const g=c.createLinearGradient(...at(-hw,0),...at(hw,0));g.addColorStop(.45,'rgba(110,125,190,0)');g.addColorStop(1,'rgba(110,125,190,.55)');c.fillStyle=g;c.fill();
  for(const x of[-.55,-.2,.15,.5,.8]){brush(c,[at(x*hw,bh-6),at(x*hw,16)],5,'#c4c9de');}c.restore();band();c.strokeStyle=INK;c.lineWidth=9;c.lineJoin='round';c.stroke();}
function hands(t,b){const th=theta(t)*Math.PI/180,face=(h)=>[PIV[0]-Math.sin(th)*h,PIV[1]-Math.cos(th)*h];
  const sR=b.P(.93,.22),sL=b.P(-.93,.24);let Rr,L,pR='palm',pL='rest',aR=0,aL=0;
  const restL=[sL[0]-46,sL[1]+66],airR=[b.P(.9,-.55)[0]+118,b.P(.9,-.55)[1]-70],airL=[b.P(-.9,-.5)[0]-108,b.P(-.9,-.5)[1]-62];
  const pat=t<.34?-34*Math.sin(Math.PI*inv(t,.12,.34)):0,tow=face(300);const lean=[tow[0]-14+pat,tow[1]];
  const kUp=inv(t,T.sq0+.02,T.go+.06),kDn=inv(t,T.land-.08,T.land+.05),kH=inv(t,T.land+.22,T.hit);
  const down=(s)=>s>0?[b.P(1,.35)[0]+52,Math.min(G-30,b.P(1,.35)[1]+50)]:[b.P(-1,.35)[0]-52,Math.min(G-30,b.P(-1,.35)[1]+50)];
  const mixp=(p,q,k)=>[lerp(p[0],q[0],k),lerp(p[1],q[1],k)];
  if(t<T.land-.08){const swing=t>T.sq0&&t<T.go?eio(inv(t,T.sq0,T.sq1)):0;Rr=mixp(mixp(lean,down(1),swing),airR,eo(inv(t,T.go-.02,T.go+.10)));L=mixp(mixp(restL,down(-1),swing),airL,eo(inv(t,T.go-.02,T.go+.10)));pR=t<T.sq0+.05?'palm':'open';pL=t<T.sq0?'fist':'open';aR=t<T.sq0?0:.5;aL=-.5;}
  else if(t<T.land+.22){Rr=mixp(airR,down(1),eo(kDn));L=mixp(airL,down(-1),eo(kDn));pR=pL='open';aR=lerp(.5,1.9,kDn);aL=-aR;}
  else{const c1=face(lerp(330,300,inv(t,T.hit,T.end))),c2=face(lerp(520,470,inv(t,T.hit,T.end)));c1[0]-=10;c2[0]-=10;const e=eo(kH);const cR=t<T.hit?mixp(down(1),c1,e):c1;const L0=t<T.hit?mixp(down(-1),c2,e):c2;Rr=cR;L=L0;pR=pL='palm';aR=-th;aL=-th;
    // контакт выше шара: правая — у верхнего края тела, левая — ещё выше
    const top=b.P(.55,-.85);const h1=clamp((PIV[1]-top[1])/Math.cos(th),220,560);if(t>=T.hit){Rr=face(h1+60);L=face(h1+215);}else{Rr=mixp(down(1),face(h1+60),e);L=mixp(down(-1),face(h1+215),e);}Rr=[Rr[0]-20,Rr[1]];L=[L[0]-20,L[1]];if(t<T.hit){const q=Math.sin(Math.PI*e);L=[L[0]-250*q,L[1]-150*q];}}
  return{R:Rr,L,sR:t>T.land+.22?b.P(.62,-.62):sR,sL:t>T.land+.22?b.P(-.10+.0,-.93):sL,pR,pL,aR,aL};}
function debris(c,t){
  // крошка с башни
  for(let i=0;i<13;i++){const t0=[1.52,1.58,1.66,1.74,2.04,2.06,2.10,2.30,2.66,2.68,2.72,2.80,2.95][i],a=t-t0;if(a<0||a>.95)continue;const th=theta(t0)*Math.PI/180,h=380+560*rnd(i+5),x=PIV[0]+40+190*rnd(i+9)-Math.sin(th)*h-60*a,y=PIV[1]-Math.cos(th)*h+1500*a*a;if(y>G)continue;const s=9+13*rnd(i+60);c.save();c.translate(x,y);c.rotate(a*9+i);c.fillStyle=i%3?'#f3efe2':'#c2cbe4';c.strokeStyle='#27365c';c.lineWidth=5;c.beginPath();c.moveTo(-s,-s*.6);c.lineTo(s*.5,-s);c.lineTo(s,s*.5);c.lineTo(-s*.4,s);c.closePath();c.fill();c.stroke();c.restore();}
}
function fx(c,t,b){
  dust(c,t-T.land,CX);speed(c,t-T.go,b);
  const d=t-T.land;if(d>0&&d<.6){for(let i=0;i<9;i++){const u=rnd(i+11)-.5,x=CX+u*(420+900*d),y=G-(520+500*rnd(i+21))*d*1.4+1900*d*d;if(y<G+20){c.fillStyle='#d2a77c';c.strokeStyle=INK;c.lineWidth=5;c.save();c.translate(x,y);c.rotate(d*14*(u>0?1:-1));c.beginPath();c.moveTo(-13,-8);c.lineTo(6,-13);c.lineTo(14,5);c.lineTo(-5,12);c.closePath();c.fill();c.stroke();c.restore();}}}
  // пот
  if(t>T.hit+.08)for(let i=0;i<12;i++){const t0=T.hit+.1+i*.095,a=t-t0;if(a<0||a>.42)continue;const s=i%2?1:-1,p=b.P(s*(.55+.3*rnd(i)),-.62),x=p[0]+s*(60+230*a*(1+rnd(i+2))),y=p[1]-330*a+1300*a*a,r=13+8*rnd(i+8);c.save();c.translate(x,y);c.rotate(Math.atan2(-330+2600*a,s*300)+Math.PI/2);c.globalAlpha=clamp((.42-a)*8);c.fillStyle='#63d0ff';c.strokeStyle='#125d9c';c.lineWidth=4.5;c.beginPath();c.moveTo(0,-r*1.9);c.bezierCurveTo(r*1.2,-r*.2,r,r,0,r);c.bezierCurveTo(-r,r,-r*1.2,-r*.2,0,-r*1.9);c.fill();c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(-r*.3,r*.2,r*.25,0,7);c.fill();c.restore();}
  const im=t-T.hit;if(im>0&&im<.16){const th=theta(t)*Math.PI/180,p=[PIV[0]-Math.sin(th)*330,PIV[1]-Math.cos(th)*330];c.save();c.translate(...p);const k=im/.16;c.globalAlpha=1-k*k;for(let i=0;i<10;i++){const a=i/10*6.283+.2;brush(c,[[Math.cos(a)*(50+90*k),Math.sin(a)*(50+90*k)],[Math.cos(a)*(100+130*k),Math.sin(a)*(100+130*k)]],15,i%2?'#fff':'#ffd93b');}c.restore();}
}

const flag=TOWFLAGS.IT;
const ctx={T,end:T.end,blink:.40,seq:[[0,'proud'],[T.sq1-.04,'joy'],[T.land+.115,'look'],[T.hit+.03,'strain'],[T.give+.02,'horror']],gaze,body,flag,must:mustI};
const cam=t=>{const[sx,sy]=shake(t,[[T.land,24],[T.hit,15],[T.give+.1,13]]);return{sx,sy,z:key(t,[[0,1.0],[T.sq1,1.035,lin],[T.go+.29,1.0],[T.land,1.02],[T.hit,1.04],[T.give,1.06,lin],[T.end,1.09]])};};
// лента: те же функции, что и рисунок
const rep=t=>{const b=body(t),th=theta(t)*Math.PI/180,p=(x,y)=>[PIV[0]+(x+TR+14)*Math.cos(th)+y*Math.sin(th),PIV[1]-(x+TR+14)*Math.sin(th)+y*Math.cos(th)];
  const q=[p(-TR,0),p(TR,0),p(-TR,TW?TW.top:-1100),p(TR,TW?TW.top:-1100)],x=q.map(a=>a[0]),y=q.map(a=>a[1]);return{balls:[{id:'IT',b}],boxes:[{id:'tower_pisa',box:[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)]}],texts:TX};};
const TX=[{s:'ITALY',box:[330,160,750,245]},{s:'LEANING TOWER OF PISA',box:[210,268,870,316]}];
const acts=[[0,T.sq0,'важная поза у башни','смысл','простое'],[T.sq0,T.go,'присед','тело'],[T.go,T.land,'прыжок','тело'],[T.land,T.land+.30,'шлепок и отскок','тело'],[T.land+.30,T.hit,'башня качнулась','смысл; часть главного: башня валится'],[T.land+.30,T.hit,'тянется к ней','смысл; часть главного: башня валится'],[T.hit,T.give,'держит башню','смысл; часть главного: башня валится'],[T.give,T.end,'башня валится','смысл','главное'],[T.give,T.end,'ужас','смысл','простое']];
const must=[{id:'IT',from:0,to:T.end},{id:'tower_pisa',from:T.hit,to:T.end}];
function draw(c,t,V='A'){if(!BG){buildBG();buildTW();}const b=body(t),{sx,sy,z}=cam(t);
  c.save();c.translate(sx,sy);c.translate(330,1330);c.scale(z,z);c.translate(-330,-1330);c.drawImage(BG,-120,-120);cloud(c,820+t*9,470,.86);cloud(c,190+t*13,690,.62);cloud(c,1010+t*7,860,.5);
  const th=theta(t)*Math.PI/180;c.fillStyle='rgba(70,40,90,.28)';c.beginPath();c.ellipse(PIV[0]+TR+30,G-22,TR+70+th*150,26,0,0,7);c.fill();shadow(c,b);
  c.save();c.translate(...PIV);c.rotate(-th);c.translate(TR+14,0);c.drawImage(TW,-(60+TR),-(TH+100),TW.width/TW.S,TW.height/TW.S);const vth=(theta(t+.02)-theta(t-.02))/.04;flagOnTop(c,t,TW.top,clamp(vth/60,-1,1));c.restore();
  debris(c,t);const hd=hands(t,b),late=t>T.land+.22;arm(c,hd.sL,hd.L,late?-26:t<T.sq0?-22:20);if(late)arm(c,hd.sR,hd.R,24);
  drawBall(c,b,t,V);drawHat(c,b,t);if(!late)arm(c,hd.sR,hd.R,-20);glove(c,hd.L,hd.pL,hd.aL,late?1:-1,1.12);glove(c,hd.R,hd.pR,hd.aR,1,1.12);
  fx(c,t,b);c.restore();title(c,'ITALY','LEANING TOWER OF PISA');}
return{id:'IT',draw,end:T.end,cam,pivot:[330,1330],rep,acts,must,T};})();
