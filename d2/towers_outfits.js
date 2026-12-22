// d2/towers_outfits.js — НАРЯДЫ движка towers (towers_engine_2, 22.12). Собран из исходного кода сцен скриптом notes/towers_engine_2/port2.mjs: рисунок дословно, привязки ко времени сцен заменены параметрами.
//   герою: outfit: [TOWOUT.chef()] — можно несколько подряд (шарф раньше шапки). Наряд = { back (за шаром), skin (на теле под лицом), must (с лицом), front (поверх) }; гнётся через b.P, отстаёт по пружинам героя.
//   Параметры-функции времени: lift(t) подъём котелка, px; turn(t) наклон котелка; fall — секунда, когда слетел монокль; slip(t) 0…1 платок сползает; snow(t) 0…1 снег; up(t) 0…1 очки на лоб.
//   Подключать ПОСЛЕ d2/towers_engine.js.
window.TOWOUT=(()=>{const{R0,G,INK,clamp,lerp,inv,eo,key,rnd,mixp,simAt,brush,path,cat,faceQ,face,mustI}=TOW,zero=()=>0,at=(f,d=zero)=>typeof f==='function'?f:f==null?d:()=>f;
const blob=(c,p,fill,lw,ok=INK)=>{const n=p.length;c.beginPath();for(let i=0;i<n;i++){const a=p[i],d=p[(i+1)%n],m=[(a[0]+d[0])/2,(a[1]+d[1])/2];i?c.quadraticCurveTo(...a,...m):c.moveTo(...m);}{const a=p[0],d=p[1];c.quadraticCurveTo(...a,(a[0]+d[0])/2,(a[1]+d[1])/2);}c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(lw){c.strokeStyle=ok;c.lineWidth=lw;c.lineJoin='round';c.stroke();}};
function part(c,p,fill,lw,sh=.18){blob(c,p,fill,0);if(sh){c.save();blob(c,p,null,0);c.clip();const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),w=x1-x0;c.fillStyle=`rgba(35,15,80,${sh})`;c.beginPath();c.moveTo(x0+w*.72,y0-9);c.quadraticCurveTo(x0+w*.6,(y0+y1)/2,x0+w*.74,y1+9);c.lineTo(x1+20,y1+9);c.lineTo(x1+20,y0-9);c.fill();c.restore();}blob(c,p,null,lw);}
function fur(c,top,bot,k,seed,n,K){const p=[],q=[];for(let i=0;i<=n;i++){const u=i/n,a=top(u),d=bot(u);const l=Math.hypot(a[0]-d[0],a[1]-d[1])||1,ux=(a[0]-d[0])/l,uy=(a[1]-d[1])/l,j=(i%2?.075:-.03)*k+rnd(i+seed)*.02*k;p.push([a[0]+ux*j,a[1]+uy*j]);q.push([d[0]-ux*j,d[1]-uy*j]);}const all=[...p,...q.reverse()];blob(c,all,K.fur,k*.045);
  for(let i=1;i<n;i+=1){const u=(i+rnd(i+seed*3)*.6)/n,a=top(u),d=bot(u),m=.3+.4*rnd(i*3+seed);const x=lerp(a[0],d[0],m),y=lerp(a[1],d[1],m);brush(c,[[x-k*.03,y-k*.05],[x,y],[x-k*.01,y+k*.05]],k*.022,K.hair);}}
function snowOn(c,f,u0,u1,h,k,seed,ice=1){const n=11,a=[],d=[];for(let i=0;i<=n;i++){const u=lerp(u0,u1,i/n),e=Math.sin(Math.PI*i/n),p=f(u,0),q=f(u,1);const nx=q[0]-p[0],ny=q[1]-p[1];a.push([p[0]+nx*h*(.35+.65*e+.18*rnd(i+seed)),p[1]+ny*h*(.35+.65*e+.18*rnd(i+seed))]);}
  for(let i=n;i>=0;i--){const u=lerp(u0,u1,i/n),p=f(u,0),e=Math.sin(Math.PI*i/n);d.push([p[0],p[1]+k*(.05+.05*rnd(i*5+seed))*e]);}
  c.lineJoin='round';const ic=[];if(ice)for(let i=1;i<n;i++)if(rnd(i*11+seed)>.38){const p=f(lerp(u0,u1,i/n),0),l=k*(.12+.24*rnd(i*7+seed)),w=k*(.035+.02*rnd(i+seed*2));ic.push([p,l,w]);}
  for(const[p,l,w]of ic){c.beginPath();c.moveTo(p[0]-w,p[1]);c.lineTo(p[0]+w*.1,p[1]+l);c.lineTo(p[0]+w,p[1]);c.closePath();c.strokeStyle='#27407f';c.lineWidth=k*.04;c.stroke();c.fillStyle='#d5f1ff';c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(p[0]-w*.6,p[1]);c.lineTo(p[0],p[1]+l*.7);c.lineTo(p[0]-w*.05,p[1]);c.fill();}
  blob(c,[...a,...d],'#fff',k*.04,'#27407f');c.save();c.clip();c.fillStyle='rgba(120,175,240,.38)';const m=d.map(p=>[p[0],p[1]+k*.02]),z=d.map(p=>[p[0],p[1]-k*.06]).reverse();path(c,[...m,...z]);c.fill();c.restore();}
// ---------- повар ----------
function chefHat(c,b,t){const S=simAt(t,b),X=.10;const top=v=>-Math.sqrt(1-Math.min(1,(v)**2));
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
// ---------- котелок и монокль ----------
function monocleM(c,b,t,f,Q,fall){const S=simAt(t,b),on=t<fall;const e=f.R,ctr=Q(e[0],e[1]),anc=b.P(.93,.10);let p,r=b.r*.285;
  if(on)p=ctr;else{const k=eo(inv(t,fall,fall+.26)),w=t-fall+.04;p=mixp(ctr,[anc[0]+26+S[0]*.5+34*Math.sin(w*9)*Math.exp(-w*1.3),anc[1]+130+S[1]*.6],k);r*=lerp(1,.62,k);}
  c.strokeStyle=INK;c.lineWidth=7;c.beginPath();c.moveTo(...anc);c.quadraticCurveTo((anc[0]+p[0])/2+26,(anc[1]+p[1])/2+50,p[0]+r*.8,p[1]+r*.4);c.stroke();c.strokeStyle='#f0bf32';c.lineWidth=3.5;c.stroke();
  c.save();c.translate(...p);if(on)c.scale(1,clamp(b.s,.6,1.4));c.strokeStyle=INK;c.lineWidth=17;c.beginPath();c.ellipse(0,0,r,r*1.02,0,0,7);c.stroke();c.strokeStyle='#f0bf32';c.lineWidth=9;c.stroke();c.fillStyle='rgba(190,230,255,.22)';c.fill();c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=7;c.beginPath();c.arc(0,0,r*.72,3.6,4.5);c.stroke();c.restore();}
function hatAt(b,t,o){const S=simAt(t,b),X=.02,m=b.P(X,-1),i=b.P(X,-.2);let up=[m[0]-i[0],m[1]-i[1]];const ul=Math.hypot(...up);up=[up[0]/ul,up[1]/ul];const rt=[-up[1],up[0]],sq=clamp(.25+.75*b.s,.6,1.2),lf=o.lift(t),w=148*clamp(.6+.4/b.s,.85,1.18);
  const base=b.P(X,-.90);const r=o.turn(t),C=Math.cos(r),Z=Math.sin(r);return{at:(x,y,l=0)=>{const a=x*C-y*Z,d=x*Z+y*C;return[base[0]+rt[0]*a+up[0]*(d+lf)+S[0]*l*.35,base[1]+rt[1]*a+up[1]*(d+lf)+S[1]*l*.35];},sq,w,ang:Math.atan2(rt[1],rt[0])+r};}
function bowlerHat(c,b,t,o){const{at,sq,w}=hatAt(b,t,o),h=165*sq,pt=(L)=>{c.beginPath();L.forEach((q,i)=>i?c.bezierCurveTo(...q[0],...q[1],...q[2]):c.moveTo(...q));};
  // тулья
  const dome=()=>pt([at(-w*.80,6),[at(-w*.92,h*.78,.7),at(-w*.52,h*1.12,1),at(0,h*1.12,1)],[at(w*.52,h*1.12,1),at(w*.92,h*.78,.7),at(w*.80,6)]]);
  dome();c.closePath();c.fillStyle='#2b2a3a';c.fill();c.save();c.clip();c.fillStyle='rgba(255,255,255,.10)';pt([at(-w*.75,h*.1),[at(-w*.8,h*.8),at(-w*.3,h*1.1),at(w*.05,h*1.0)],[at(-w*.3,h*.9),at(-w*.45,h*.5),at(-w*.4,h*.1)]]);c.fill();brush(c,[at(-w*.52,h*.40),at(-w*.46,h*.72),at(-w*.24,h*.95)],15,'rgba(255,255,255,.75)');
  pt([at(-w,2),[at(-w*.4,-20),at(w*.4,-20),at(w,2)],[at(w,40),at(w,40),at(w,46)],[at(w*.4,26),at(-w*.4,26),at(-w,46)]]);c.fillStyle='#b3202f';c.fill();c.restore();dome();c.strokeStyle=INK;c.lineWidth=10;c.stroke();
  // поля
  pt([at(-w*1.18,22),[at(-w*.7,-34),at(w*.7,-34),at(w*1.18,22)],[at(w*1.28,40),at(w*1.02,30),at(w*.84,10)],[at(w*.45,-12),at(-w*.45,-12),at(-w*.84,10)],[at(-w*1.02,30),at(-w*1.28,40),at(-w*1.18,22)]]);c.closePath();c.fillStyle='#37364a';c.fill();c.lineJoin='round';c.stroke();}
// ---------- фараон ----------
const smooth=(p,cl=true,n=6)=>{const o=[],N=p.length,at=i=>cl?p[(i+N)%N]:p[clamp(i,0,N-1)];for(let i=0;i<(cl?N:N-1);i++)for(let j=0;j<n;j++){const k=j/n,a=at(i-1),b=at(i),d=at(i+1),e=at(i+2);o.push([0,1].map(q=>.5*(2*b[q]+(d[q]-a[q])*k+(2*a[q]-5*b[q]+4*d[q]-e[q])*k*k+(3*b[q]-a[q]-3*d[q]+e[q])*k*k*k)));}if(!cl)o.push(p[N-1]);return o;};
const GOLD='#ffc933',GOLD2='#e0952a',BLUE='#2450c4',BLUE2='#173689';
function clothAt(b,t,o){const S=simAt(t,b),k=o.slip(t),a=-.40*k,dy=.20*k,C=Math.cos(a),Z=Math.sin(a);return(u,v,w=0)=>{const p=b.P(u*C-v*Z,u*Z+v*C+dy*clamp((v+1.12)/.42)*(v>-.2?clamp(1-(v+.2)*.8,.35,1):1));return[p[0]+S[0]*w*.85,p[1]+S[1]*w*.7];};}
function clothBack(c,b,t,o_){const N=clothAt(b,t,o_);for(const s of[-1,1]){const o=smooth([[0,-1.13],[.42,-1.13],[.86,-.93],[1.17,-.50],[1.34,.02,.3],[1.40,.44,.7],[1.12,.60,.8],[.80,.42,.4],[.4,-.2],[0,-.4]].map(([u,v,w])=>N(s*u,v,w||0)));
    path(c,o);c.fillStyle=s<0?GOLD:GOLD2;c.fill();c.save();c.clip();for(let i=0;i<9;i++){const v=-1.0+i*.205,q=[];for(let j=0;j<=8;j++){const u=j/8*1.6;q.push(N(s*u,v+.10*u*u-.02,clamp((v+.4)*.8)));}for(let j=8;j>=0;j--){const u=j/8*1.6;q.push(N(s*u,v+.10+.10*u*u-.02,clamp((v+.4)*.8)));}path(c,q);c.fillStyle=s<0?BLUE:BLUE2;c.fill();}
    c.fillStyle='rgba(40,20,90,.20)';path(c,[N(s*.7,-1.2),N(s*1.02,-.5),N(s*1.08,.7,.8),N(s*.5,.7,.6),N(s*.3,-.6)]);c.fill();c.restore();path(c,o);c.strokeStyle=INK;c.lineWidth=11;c.lineJoin='round';c.stroke();}}
function clothFront(c,b,t,o_){const N=clothAt(b,t,o_),ed=u=>-.665+.29*u*u;   // нижняя кромка на лбу
  // концы на груди
  for(const s of[-1,1]){const I=[[.84,-.46],[.80,-.16,.1],[.79,.16,.4],[.755,.46,.8]],O=[[1.06,-.44],[1.10,-.12,.1],[1.15,.20,.45],[1.13,.52,.9]],pt=L=>L.map(([u,v,w])=>N(s*u,v,w||0)),A=smooth(pt(I),false),B=smooth(pt(O),false),o=[...A,...[...B].reverse()];
    path(c,o);c.fillStyle=GOLD;c.fill();c.save();c.clip();const n=A.length-1;for(let i=0;i<6;i++){const k0=(i+.12)/6,k1=(i+.60)/6,g=(L,k)=>{const f=k*n,j=Math.min(n-1,Math.floor(f));return mixp(L[j],L[j+1],f-j);};path(c,[g(A,k0),g(B,k0),g(B,k1),g(A,k1)]);c.fillStyle=s<0?BLUE:BLUE2;c.fill();}if(s>0){c.fillStyle='rgba(40,20,90,.18)';path(c,o);c.fill();}c.restore();path(c,o);c.strokeStyle=INK;c.lineWidth=9.5;c.lineJoin='round';c.stroke();}
  // шапка: полосы сходятся к макушке
  const top=[],bot=[];for(let i=0;i<=24;i++){const a=Math.PI*(1.135+.73*i/24);top.push(N(1.075*Math.cos(a),1.075*Math.sin(a)));}for(let i=0;i<=16;i++){const u=lerp(-1.0,1.0,i/16);bot.push(N(u,ed(u)));}const o=[...top,...[...bot].reverse()];
  path(c,o);c.fillStyle=GOLD;c.fill();c.save();c.clip();for(let i=-4;i<=4;i++){const u=i*.245,q=[];for(const[k,e]of[[-1,0],[-1,1],[1,1],[1,0]]){const U=u+k*.058;q.push(N(e?U*.42:U*1.02,e?-1.2:ed(U)+.03));}path(c,[q[0],N((u-.058)*.86,-.95),q[1],q[2],N((u+.058)*.86,-.95),q[3]]);c.fillStyle=BLUE;c.fill();}
  {const g=N(-.42,-.88);c.fillStyle='rgba(255,255,255,.42)';c.beginPath();c.ellipse(...g,b.r*.20,b.r*.075,-.55+b.tilt,0,7);c.fill();const q=[];for(let i=0;i<=10;i++)q.push(N(lerp(.45,1.1,i/10),-1.2+.05*i));path(c,[...q,N(1.1,-.3),N(.72,-.45),N(.62,-.8)]);c.fillStyle='rgba(40,20,90,.20)';c.fill();}c.restore();path(c,o);c.strokeStyle=INK;c.lineWidth=11;c.lineJoin='round';c.stroke();
  // золотой обруч
  const A=[],B=[];for(let i=0;i<=16;i++){const u=lerp(-1.0,1.0,i/16);A.push(N(u*1.02,ed(u)-.075));B.push(N(u*1.02,ed(u)+.045));}const h=[...A,...B.reverse()];path(c,h);c.fillStyle='#ffd84f';c.fill();c.save();c.clip();for(let i=0;i<9;i++){const u=lerp(-.86,.86,i/8);if(Math.abs(u)<.1)continue;const p=N(u,ed(u)-.015);c.fillStyle=i%2?'#e2392f':'#2fb3a5';c.beginPath();c.arc(...p,b.r*.030,0,7);c.fill();}c.restore();path(c,h);c.strokeStyle=INK;c.lineWidth=8;c.stroke();
  // змея-урей
  const p=N(0,ed(0)-.01),e=N(0,ed(0)-.4),l=Math.hypot(e[0]-p[0],e[1]-p[1])||1,up=[(e[0]-p[0])/l,(e[1]-p[1])/l],rt=[-up[1],up[0]],S=simAt(t,b),K=b.r/222*clamp(.45+.55*b.s,.75,1.2),q=(x,y)=>{const w=y/110;return[p[0]+(rt[0]*x+up[0]*y)*K+S[0]*w*w*.35,p[1]+(rt[1]*x+up[1]*y)*K+S[1]*w*w*.25];};
  const hood=smooth([[-10,0],[-31,26],[-44,66],[-36,104],[-17,126],[17,126],[36,104],[44,66],[31,26],[10,0],[0,-8]].map(a=>q(...a)));path(c,hood);c.fillStyle='#ffd23e';c.fill();c.strokeStyle=INK;c.lineWidth=9;c.stroke();const bl=smooth([[0,8],[-17,38],[-21,72],[-12,104],[12,104],[21,72],[17,38]].map(a=>q(...a)));path(c,bl);c.fillStyle='#2fb3a5';c.fill();c.lineWidth=4.5;c.stroke();for(const y of[32,52,72,91])brush(c,[q(-17,y),q(0,y-6),q(17,y)],6.5,y%40===32?'#e2392f':'#ffe27a');
  const hd=smooth([[-15,112],[-25,134],[-20,156],[0,168],[20,156],[25,134],[15,112],[0,106]].map(a=>q(...a)));path(c,hd);c.fillStyle='#ffdf63';c.fill();c.strokeStyle=INK;c.lineWidth=8;c.stroke();for(const s of[-1,1]){c.fillStyle='#fff';c.beginPath();c.ellipse(...q(s*11,146),7*K,8*K,0,0,7);c.fill();c.lineWidth=3;c.stroke();c.fillStyle='#17121c';c.beginPath();c.arc(...q(s*9,145),3.4*K,0,7);c.fill();brush(c,[q(s*3,154),q(s*20,161)],6,INK);}if(t%.5<.24){brush(c,[q(0,124),q(1,106),q(-8,94)],6,'#e2392f');brush(c,[q(1,106),q(10,95)],6,'#e2392f');}}
function beardShape(c,P,K){const L=[],Rr=[],n=10;for(let i=0;i<=n;i++){const k=i/n,w=(30+13*k-(k>.84?22*(k-.84)/.16:0));L.push(P(-w,k));Rr.push(P(w,k));}const o=[...L,P(0,1.07),...[...Rr].reverse()];path(c,o);c.fillStyle='#ffc62e';c.fill();c.save();c.clip();for(let i=0;i<5;i++){const k=.12+i*.175;path(c,[P(-52,k),P(0,k+.06),P(52,k),P(52,k+.062),P(0,k+.122),P(-52,k+.062)]);c.fillStyle='#2450c4';c.fill();}path(c,[P(12,-.1),P(50,-.1),P(50,1.2),P(14,1.2)]);c.fillStyle='rgba(120,50,40,.22)';c.fill();c.restore();path(c,o);c.strokeStyle=INK;c.lineWidth=9*K;c.lineJoin='round';c.stroke();brush(c,[P(-15,.04),P(-19,.4),P(-20,.8)],6*K,'rgba(255,255,255,.75)');}
function beardAt(b,t){const{Q}=faceQ(b,t),S=simAt(t,b),m=.04,a=Q(m,.565),d=b.P(m,1.15),l=Math.hypot(d[0]-a[0],d[1]-a[1])||1,dn=[(d[0]-a[0])/l,(d[1]-a[1])/l],rt=[dn[1],-dn[0]],K=b.r/222,L=122*K*clamp(.4+.6*b.s,.62,1.18),x=1/clamp(b.s,.8,1.25);return{a,P:(u,k)=>[a[0]+rt[0]*u*K*x+dn[0]*k*L+S[0]*k*k*.75+30*K*k*k*k,a[1]+rt[1]*u*K*x+dn[1]*k*L+S[1]*k*k*.45],K};}
function beard(c,b,t,o_){const{P,K}=beardAt(b,t),N=clothAt(b,t,o_);for(const s of[-1,1]){const p=[P(s*20,.06),b.P(s*.52,.50),N(s*.84,.10,.3)];brush(c,smooth(p,false),13,INK,.2,.2);brush(c,smooth(p,false),6,GOLD,.2,.2);}beardShape(c,P,K);}
function mouthHalo(c,b,t){const f=face(t,b),{Q}=faceQ(b,t),m=f.m,U=[],D=[];for(let i=0;i<=16;i++){const x=i/16,X=m.x+(x*2-1)*m.w;U.push(Q(X,m.y+cat(m.up,x)));D.push(Q(X,m.y+cat(m.lo,x)));}path(c,[...U,...D.reverse()]);c.fillStyle=c.strokeStyle='#fdfbf4';c.lineJoin='round';c.lineWidth=46*b.r/222;c.stroke();c.fill();c.globalAlpha=1;}
// ---------- чуб, усы, вышиванка ----------
const mustU=(c,b,t,f,Q,m)=>{const S=simAt(t,b),y0=m.y+Math.min(cat(m.up,.5),cat(m.up,.4))-.10;for(const s of[-1,1]){const q=(u,v,l)=>{const p=Q(.02+s*u,y0+v);return[p[0]+S[2]*l*1.3,p[1]+S[3]*l*1.3];};blob(c,[q(.0,-.05,0),q(.16,-.075,.1),q(.34,-.01,.3),q(.47,.14,.6),q(.52,.36,1),q(.46,.50,1.2),q(.41,.36,1),q(.33,.18,.6),q(.18,.075,.2),q(.02,.05,0)],'#4a2c1c',7);brush(c,[q(.10,-.02,0),q(.28,.03,.3),q(.42,.20,.7)],6,'#9a6a48');}};
function chub(c,b,t){const S=simAt(t,b),k=b.r,w=t*9,o=b.P(.06,-.97);const at=(q,d)=>{const x=o[0]+k*(.10+.95*q)+S[0]*q*1.5,y=o[1]-k*.52*Math.sin(Math.min(1,q*1.5)*1.57)+k*.62*q*q+S[1]*q*1.2+k*.10*Math.sin(w-q*5)*q;return[x,y+d*k];};const A=[],Z=[];for(let i=0;i<=10;i++){const q=i/10,h=.135*Math.sin(Math.PI*Math.min(1,.18+q*.86))+.01;A.push(at(q,-h));Z.push(at(q,h));}
  c.fillStyle='rgba(20,15,40,.25)';const e=[];for(let i=0;i<20;i++){const a=i/20*6.283;e.push(b.P(.05+.22*Math.cos(a),-.93+.10*Math.sin(a)));}path(c,e);c.fill();blob(c,[...A,...Z.reverse()],'#3a2418',9);for(const d of[-.05,.03]){const L=[];for(let i=1;i<=9;i++)L.push(at(i/10,d));brush(c,L,7,'#8a5a3c');}}
function vyshyvanka(c,b){  const v0=.60,v1=.92,row=(v,u)=>b.P(u,v-.20*u*u);const p=[];for(let i=0;i<=20;i++)p.push(row(v0,-1.1+i*.11));for(let i=20;i>=0;i--)p.push(row(1.3,-1.1+i*.11));path(c,p);c.fillStyle='#fffdf6';c.fill();
  for(const v of[v0+.025,v1]){const L=[];for(let i=0;i<=20;i++)L.push(row(v,-1.1+i*.11));brush(c,L,b.r*.045,'#d3122a',.01,.01);}
  for(let i=0;i<13;i++){const u=-.96+i*.16,m=(v0+v1)/2+.01,z=.066;path(c,[row(m-z*1.5,u),row(m,u+z),row(m+z*1.5,u),row(m,u-z)]);c.fillStyle=i%2?'#1c1a24':'#d3122a';c.fill();path(c,[row(m-z*.6,u),row(m,u+z*.4),row(m+z*.6,u),row(m,u-z*.4)]);c.fillStyle='#fffdf6';c.fill();}}
// ---------- малайский убор ----------
function teng(c,b,t){const S=simAt(t,b),k=b.r,P=(u,v)=>{const p=b.P(u,v),l=Math.max(0,-v-.7);return[p[0]+S[0]*l*1.1,p[1]+S[1]*l*.9];},G1='#ffc933';const pt=(p,f)=>part(c,p.map(q=>P(...q)),f,k*.045,.2);
  pt([[-.2,-1.05],[.02,-1.62],[.34,-1.98],[.60,-1.86],[.56,-1.50],[.72,-1.22],[.60,-.95]],'#e0a020');pt([[-.62,-.92],[-.72,-1.24],[-.36,-1.50],[.10,-1.52],[.52,-1.34],[.72,-1.02],[.60,-.80]],G1);pt([[-.92,-.60],[-.98,-.88],[-.55,-1.12],[0,-1.20],[.55,-1.12],[.98,-.88],[.92,-.60],[.45,-.78],[-.45,-.78]],'#c8202e');
  for(let i=0;i<7;i++){const u=-.72+i*.24,v=-.88-.16*(1-u*u),z=.055;path(c,[P(u,v-z*1.3),P(u+z,v),P(u,v+z*1.3),P(u-z,v)]);c.fillStyle='#ffd84f';c.fill();}
  brush(c,[P(-.40,-1.10),P(-.08,-1.34),P(.30,-1.42)],k*.035,'#b87812');brush(c,[P(.18,-1.55),P(.34,-1.72),P(.46,-1.86)],k*.03,'#a86a10');
  const q=P(-.10,-1.02);c.fillStyle='#2fc7a0';c.strokeStyle=INK;c.lineWidth=k*.028;c.beginPath();c.arc(q[0],q[1],k*.075,0,7);c.fill();c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(q[0]-k*.02,q[1]-k*.025,k*.02,0,7);c.fill();}
// ---------- ушанка ----------
function ears(c,b,t,K){const S=simAt(t,b),k=b.r;
  // уши — под шапкой, качаются
  for(const s of[-1,1]){const A=b.P(s*.78,-.62),Bp=b.P(s*1.06,-.40),sw=[S[0]*.55-s*Math.max(0,S[1])*.35,S[1]*.45];const e=[Bp[0]+s*k*.30+sw[0],Bp[1]+k*.60+sw[1]];const i0=b.P(s*.74,-.20);
    blob(c,[A,[Bp[0]+s*k*.14,Bp[1]-k*.06],[e[0]+s*k*.15,e[1]-k*.20],[e[0]+s*k*.05,e[1]+k*.04],[e[0]-s*k*.17,e[1]-k*.02],[i0[0]+s*k*.10,i0[1]+k*.12]],K.ear,k*.05);
    blob(c,[[A[0]+s*k*.08,A[1]+k*.12],[Bp[0]+s*k*.05,Bp[1]+k*.06],[e[0]+s*k*.05,e[1]-k*.18],[e[0]-s*k*.02,e[1]-k*.07],[e[0]-s*k*.12,e[1]-k*.12],[i0[0]+s*k*.09,i0[1]+k*.10]],K.fur,k*.028);
    for(let i=0;i<4;i++){const q=i/4;brush(c,[[lerp(Bp[0],e[0],q)-s*k*.03,lerp(Bp[1],e[1],q)+k*.03],[lerp(Bp[0],e[0],q)-s*k*.01,lerp(Bp[1],e[1],q)+k*.09]],k*.022,K.hair);}
    c.strokeStyle=INK;c.lineWidth=k*.05;c.beginPath();c.moveTo(e[0]-s*k*.05,e[1]);const kx=e[0]-s*k*.05+S[0]*.3,ky=e[1]+k*.20+S[1]*.2;c.quadraticCurveTo(e[0]-s*k*.09,e[1]+k*.1,kx,ky);c.stroke();c.strokeStyle=K.ear;c.lineWidth=k*.022;c.stroke();c.fillStyle=K.fur;c.strokeStyle=INK;c.lineWidth=k*.028;c.beginPath();c.arc(kx,ky+k*.03,k*.05,0,7);c.fill();c.stroke();}
}
function hatU(c,b,t,K,SNV){const S=simAt(t,b),k=b.r,lag=(v,p)=>{const l=Math.max(0,-v-.55);return[p[0]+S[0]*l*.9,p[1]+S[1]*l*.8];};const P=(u,v)=>lag(v,b.P(u,v));
  // тулья
  const top=[[-.84,-.66],[-.94,-1.10],[-.66,-1.46],[-.22,-1.56],[.26,-1.55],[.70,-1.42],[.95,-1.06],[.84,-.66]].map(([u,v])=>P(u,v));
  blob(c,top,K.top,k*.05);
  c.save();blob(c,top,null,0);c.clip();c.fillStyle='rgba(40,10,50,.22)';path(c,[P(.45,-.5),P(1.1,-.5),P(1.1,-1.7),P(.25,-1.7)]);c.fill();c.restore();
  // меховой отворот
  const lo=u=>{const x=-.90+1.80*u;return b.P(x,-.60+.18*x*x);},hi=u=>{const x=-.93+1.86*u;return P(x,-.98+.22*x*x);};fur(c,hi,lo,k,3,21,K);
  // значок
  {const p=[],q=b.P(0,-.79),a=b.P(.1,-.79),w=Math.hypot(a[0]-q[0],a[1]-q[1])*10,h=Math.abs(b.P(0,-.89)[1]-q[1])*10;c.beginPath();c.ellipse(q[0],q[1],w*.135,h*.135,0,0,7);c.fillStyle='#ffd23e';c.fill();c.strokeStyle=INK;c.lineWidth=k*.035;c.stroke();c.save();c.beginPath();c.ellipse(q[0],q[1],w*.10,h*.10,0,0,7);c.clip();K.badge.forEach((k2,n)=>{c.fillStyle=k2;c.fillRect(q[0]-w*.12,q[1]-h*.10+n*h*.067,w*.24,h*.07);});c.restore();}
  const sn=SNV;if(sn>.05){snowOn(c,(u,v)=>v?P(u*1.05,-1.95+.42*u*u):P(u*.98,-1.44+.46*u*u),-.80,.62*sn+.02,.62*sn,k,5,sn>.5?1:0);if(sn>.5){snowOn(c,(u,v)=>v?P(u,-1.12+.2*u*u):P(u,-.88+.22*u*u),.30,.92,.7,k,21);snowOn(c,(u,v)=>v?P(u,-1.10+.2*u*u):P(u,-.90+.22*u*u),-.92,-.62,.55,k,31);}}
}
const LEAF=[[0,-1],[.17,-.68],[.36,-.78],[.29,-.33],[.52,-.56],[.60,-.42],[.88,-.47],[.77,-.18],[.92,-.08],[.50,.24],[.54,.42],[.09,.36],[.11,.86],[-.11,.86],[-.09,.36],[-.54,.42],[-.50,.24],[-.92,-.08],[-.77,-.18],[-.88,-.47],[-.60,-.42],[-.52,-.56],[-.29,-.33],[-.36,-.78],[-.17,-.68]];
const plaid=(c,pt,k,a0=-1,a1=1)=>{c.save();c.clip();c.fillStyle='rgba(28,14,24,.50)';for(let i=0;i<7;i++){const u=-1.05+i*.35;path(c,[pt(u,-.1),pt(u+.17,-.1),pt(u+.17,1.2),pt(u,1.2)]);c.fill();}for(let j=0;j<4;j++){const v=.02+j*.32,q=[];for(let i=0;i<=8;i++)q.push(pt(-1.1+i*.275,v));for(let i=8;i>=0;i--)q.push(pt(-1.1+i*.275,v+.155));path(c,q);c.fill();}c.strokeStyle='rgba(255,225,120,.55)';c.lineWidth=k*.012;for(let i=0;i<7;i++){const u=-.79+i*.35;c.beginPath();c.moveTo(...pt(u,-.1));c.lineTo(...pt(u,1.2));c.stroke();}c.restore();};
function hatR(c,b,t,K,sn){const S=simAt(t,b),k=b.r,lag=(v,p)=>{const l=Math.max(0,-v-.55);return[p[0]+S[0]*l*.9,p[1]+S[1]*l*.8];};const P=(u,v)=>lag(v,b.P(u,v));
  // тулья
  const top=[[-.84,-.66],[-.94,-1.10],[-.66,-1.46],[-.22,-1.56],[.26,-1.55],[.70,-1.42],[.95,-1.06],[.84,-.66]].map(([u,v])=>P(u,v));
  blob(c,top,K.top,k*.05);c.save();blob(c,top,null,0);plaid(c,(u,v)=>P(u*.96,-.62-.95*v),k);c.restore();
  c.save();blob(c,top,null,0);c.clip();c.fillStyle='rgba(40,10,50,.22)';path(c,[P(.45,-.5),P(1.1,-.5),P(1.1,-1.7),P(.25,-1.7)]);c.fill();c.restore();
  // меховой отворот
  const lo=u=>{const x=-.90+1.80*u;return b.P(x,-.60+.18*x*x);},hi=u=>{const x=-.93+1.86*u;return P(x,-.98+.22*x*x);};fur(c,hi,lo,k,3,21,K);
  // значок
  {const p=[],q=b.P(0,-.79),a=b.P(.1,-.79),w=Math.hypot(a[0]-q[0],a[1]-q[1])*10,h=Math.abs(b.P(0,-.89)[1]-q[1])*10;c.beginPath();c.ellipse(q[0],q[1],w*.135,h*.135,0,0,7);c.fillStyle='#ffd23e';c.fill();c.strokeStyle=INK;c.lineWidth=k*.035;c.stroke();path(c,LEAF.map(([x,y])=>[q[0]+x*w*.10,q[1]+y*h*.10]));c.fillStyle='#d9222f';c.fill();}
  if(sn>.05){snowOn(c,(u,v)=>v?P(u*1.05,-1.95+.42*u*u):P(u*.98,-1.44+.46*u*u),-.80,.62*sn+.02,.62*sn,k,5,sn>.5?1:0);if(sn>.5){snowOn(c,(u,v)=>v?P(u,-1.12+.2*u*u):P(u,-.88+.22*u*u),.30,.92,.7,k,21);snowOn(c,(u,v)=>v?P(u,-1.10+.2*u*u):P(u,-.90+.22*u*u),-.92,-.62,.55,k,31);}}
}
const BROWN={top:'#6d5e54',ear:'#5d5048',fur:'#cbb59c',hair:'#8d7762',badge:['#fff','#2450c4','#d8203a']},RED={top:'#d9222f',ear:'#c91f2d',fur:'#fff6e6',hair:'#d9bf98'};
// ---------- шарф ----------
function scarfW(c,b,t,sn){const S=simAt(t,b),k=b.r,up=u=>b.P(u*.885,.70-.215*u*u),lo=u=>b.P(u*.68,1.07-.30*u*u);
  // концы слева
  const A=b.P(-.60,.80);for(const[dx,l,w,s]of[[-.20,.60,.15,1.0],[.02,.74,.16,.75]]){const e=[A[0]+dx*k+S[0]*.8*s-k*.12,Math.min(A[1]+l*k*.62+S[1]*.55*s,G+k*.05)],n=[A[0]+dx*k*.4,A[1]-k*.06];const p=[[n[0]-w*k,n[1]],[n[0]+w*k,n[1]],[e[0]+w*k*1.1,e[1]],[e[0]-w*k*1.1,e[1]]];path(c,p);c.fillStyle='#1f7a4c';c.fill();c.save();c.clip();c.fillStyle='#fff';for(const q of[.55,.78]){path(c,[mixp(p[0],p[3],q),mixp(p[1],p[2],q),mixp(p[1],p[2],q+.10),mixp(p[0],p[3],q+.10)]);c.fill();}c.restore();c.strokeStyle=INK;c.lineWidth=k*.045;c.lineJoin='round';path(c,p);c.stroke();
    for(let i=0;i<5;i++){const q=mixp(p[3],p[2],(i+.5)/5);brush(c,[q,[q[0]+S[0]*.1,q[1]+k*.06],[q[0]+S[0]*.2,q[1]+k*.12]],k*.05,INK,.5,.1);brush(c,[q,[q[0]+S[0]*.1,q[1]+k*.05],[q[0]+S[0]*.2,q[1]+k*.10]],k*.026,'#2f9a63',.5,.1);}}
  const p=[];for(let i=0;i<=20;i++)p.push(up(-1.04+2.08*i/20));for(let i=20;i>=0;i--)p.push(lo(-1.04+2.08*i/20));path(c,p);c.fillStyle='#1f7a4c';c.fill();c.save();c.clip();
  for(let r=0;r<4;r++)for(let i=0;i<30;i++){const u=-1.03+i*.071,m=.12+r*.25,a=mixp(up(u),lo(u),m),d=mixp(up(u+.035),lo(u+.035),m+.12),e=mixp(up(u+.07),lo(u+.07),m);c.strokeStyle='rgba(6,50,30,.55)';c.lineWidth=k*.014;c.beginPath();c.moveTo(...a);c.lineTo(...d);c.lineTo(...e);c.stroke();}
  c.fillStyle='#fff';for(const m of[.40]){const q=[];for(let i=0;i<=20;i++)q.push(mixp(up(-1.04+2.08*i/20),lo(-1.04+2.08*i/20),m));for(let i=20;i>=0;i--)q.push(mixp(up(-1.04+2.08*i/20),lo(-1.04+2.08*i/20),m+.17));path(c,q);c.fill();}
  c.fillStyle='rgba(5,30,40,.25)';const z=[];for(let i=0;i<=10;i++)z.push(up(.35+.075*i));for(let i=10;i>=0;i--)z.push(lo(.35+.075*i));path(c,z);c.fill();c.restore();c.strokeStyle=INK;c.lineWidth=k*.05;path(c,p);c.stroke();
  // узел
  const N=b.P(-.60,.74);c.save();c.translate(...N);c.rotate(-.35);c.beginPath();c.roundRect(-k*.15,-k*.17,k*.30,k*.36,k*.09);c.fillStyle='#2f9a63';c.fill();c.strokeStyle=INK;c.lineWidth=k*.045;c.stroke();c.strokeStyle='rgba(6,50,30,.6)';c.lineWidth=k*.018;for(const x of[-.06,.02]){c.beginPath();c.moveTo(x*k,-k*.13);c.quadraticCurveTo((x+.04)*k,0,x*k,k*.14);c.stroke();}c.restore();
  if(sn>.5){snowOn(c,(u,v)=>v?b.P(u*.885,.48-.215*u*u):b.P(u*.885,.72-.215*u*u),-.98,-.76,.5,k,41);snowOn(c,(u,v)=>v?b.P(u*.885,.48-.215*u*u):b.P(u*.885,.72-.215*u*u),.50,.96,.55,k,47);}
}
// ---------- гутра, очки, каска ----------
function ghutraAt(c,b,t,sty){const S=simAt(t,b),k=b.r,P=(u,v,l=0)=>{const p=b.P(u,v);return[p[0]+S[0]*l,p[1]+S[1]*l*.8];},red=sty==='red';
  return{back(){for(const s of[-1,1])blob(c,[P(0,-1.1),P(s*.6,-1.10),P(s*1.12,-.72),P(s*1.34,-.10,.5),P(s*1.42,.42,.9),P(s*1.12,.56,1),P(s*.86,.2,.5),P(s*.6,-.5)],red?'#f3d9d6':'#e6e4f2',k*.045);},
  front(){const o=[P(-1.10,-.30,.2),P(-1.08,-.80),P(-.62,-1.18),P(0,-1.28),P(.62,-1.18),P(1.08,-.80),P(1.10,-.30,.2),P(.92,-.40),P(.62,-.62),P(0,-.70),P(-.62,-.62),P(-.92,-.40)];blob(c,o,'#fff',0);c.save();blob(c,o,null,0);c.clip();if(red){c.strokeStyle='#d3203a';c.lineWidth=k*.028;for(let i=-9;i<=9;i++){c.beginPath();for(let v=-1.35;v<=-.2;v+=.1)c.lineTo(...P(i*.13+(v+.8)*.5,v));c.stroke();c.beginPath();for(let v=-1.35;v<=-.2;v+=.1)c.lineTo(...P(i*.13-(v+.8)*.5,v));c.stroke();}}else{for(const u of[-.7,-.35,.4,.75])brush(c,[P(u,-1.2),P(u*1.1,-.9),P(u*1.18,-.55)],k*.035,'#c9c6e0');}
    path(c,[P(.45,-1.4),P(1.3,-1.4),P(1.3,-.1),P(.72,-.3)]);c.fillStyle='rgba(50,30,100,.16)';c.fill();c.restore();blob(c,o,null,k*.045);
    const band=v=>{const L=[];for(let i=0;i<=12;i++){const u=-1+i/6;L.push(P(u*.93,v+.30*u*u-.02));}return L;};for(const v of[-1.04,-.94]){brush(c,band(v),k*.115,INK,.02,.02);brush(c,band(v),k*.05,'#4a4658',.02,.02);}}};}
function shadesAt(c,b,t,up){const{Q}=faceQ(b,t),y=-.17-.46*up,f=(u,v)=>{const p=Q(u,v+y);return p;};c.lineJoin='round';for(const s of[-1,1]){const p=[[.06,-.16],[.30,-.19],[.58,-.15],[.57,.06],[.42,.20],[.20,.19],[.07,.04]].map(([u,v])=>f(s*u+.0,v));blob(c,p,'#17131f',10,'#ffc21a');c.save();blob(c,p,null,0);c.clip();path(c,[f(s*.30-.10,-.3),f(s*.30+.02,-.3),f(s*.30-.12,.3),f(s*.30-.24,.3)]);c.fillStyle='rgba(255,255,255,.42)';c.fill();c.restore();}brush(c,[f(-.10,-.09),f(0,-.12),f(.10,-.09)],15,'#ffc21a',.01,.01);}
// dy — на сколько каска ниже исходной: в сцене она сидела поверх гутры, на голой голове 0,17
function helmetAt(c,b,t,dy){const k=b.r;const P=(u,v)=>b.P(u,v+dy);part(c,[P(-.78,-1.02),P(-.76,-1.40),P(-.40,-1.72),P(.0,-1.80),P(.40,-1.72),P(.76,-1.40),P(.78,-1.02),P(0,-1.12)],'#ffd21f',k*.045);for(const u of[-.24,.0,.24])brush(c,[P(u*1.2,-1.14),P(u*1.1,-1.45),P(u*.8,-1.74)],k*.05,'#c98a08');part(c,[P(-1.0,-.98),P(-.80,-1.12),P(0,-1.22),P(.80,-1.12),P(1.0,-.98),P(.5,-1.03),P(0,-1.06),P(-.5,-1.03)],'#ffb80f',k*.04);}
// ---------- ПЕРЕХОДНИК СТАРЫХ НАРЯДОВ (maps_probe_1, 22.12): d2/outfits.js и такие же функции f(c, r, b) рисуют в осях шара радиуса 1; здесь эти оси берутся из b.P в месте крепления v0,
//   поэтому наряд наклоняется, вытягивается и сжимается вместе с телом. Без грушевидности (tp = 0) — точно, с ней — точно у крепления. Шляпы ещё отстают по пружинам героя (как родные шапки движка)
function oldLayer(c,b,t,L,v0,lag){if(!L.length)return;const p=b.P(0,v0),x=b.P(1,v0),X=b.P(-1,v0),y=b.P(0,v0+.3),Y=b.P(0,v0-.3),S=lag?simAt(t,b):[0,0],r=b.r,A=[(x[0]-X[0])/2,(x[1]-X[1])/2],D=[(y[0]-Y[0])/.6,(y[1]-Y[1])/.6],q={id:b.h.id,T:t,t,r,rot:b.tilt-S[0]*.004,sx:1,sy:1,twirl:b.h.twirl?b.h.twirl(t):0,mouth:null};
  c.save();c.transform(A[0]/r,A[1]/r,D[0]/r,D[1]/r,p[0]-D[0]*v0+S[0]*.18,p[1]-D[1]*v0+S[1]*.18);for(const f of L)f(c,r,q);c.restore();}
const old=(k,o={})=>{const low=new Set(window.OUTFIT?[OUTFIT.lib.atBow,OUTFIT.lib.uaTie]:[]),hats=(k.over||[]).filter(f=>!low.has(f)),ties=(k.over||[]).filter(f=>low.has(f));return{name:o.name||'старый наряд',back:(c,b,t)=>oldLayer(c,b,t,k.under||[],.8),skin:(k.inside||[]).length?(c,b,t)=>oldLayer(c,b,t,k.inside,.6):null,front:(c,b,t)=>{oldLayer(c,b,t,ties,.62);oldLayer(c,b,t,hats,-.85,1);}};};
return{
  // old({ under, inside, over }) — любые функции старого вида; kit('RO') — готовый наряд danube_1 из d2/outfits.js (его подключает страница)
  old,kit:id=>old(OUTFIT.kit(id),{name:'наряд danube_1 '+id}),
  chef:(o={})=>({name:'повар',front:chefHat,must:o.must===false?null:mustI}),
  bowler:(o={})=>{const q={lift:at(o.lift),turn:at(o.turn)},f=o.fall==null?1e9:o.fall;return{name:'котелок с моноклем',front:(c,b,t)=>bowlerHat(c,b,t,q),must:o.monocle===false?null:(c,b,t,f_,Q)=>monocleM(c,b,t,f_,Q,f),at:(b,t)=>hatAt(b,t,q)};},
  pharaoh:(o={})=>{const q={slip:at(o.slip)};return{name:'фараон',back:(c,b,t)=>clothBack(c,b,t,q),skin:o.halo===false?null:mouthHalo,front:(c,b,t)=>{clothFront(c,b,t,q);if(at(o.beard,()=>1)(t))beard(c,b,t,q);}};},
  cossack:(o={})=>({name:'чуб, усы, вышиванка',back:chub,skin:o.shirt===false?null:vyshyvanka,must:o.must===false?null:mustU}),
  malay:(o={})=>{const s=at(o.snow);return{name:'малайский убор',front:(c,b,t)=>{teng(c,b,t);if(s(t)>.5){const k=b.r;snowOn(c,(u,v)=>v?b.P(u,-1.62+.42*u*u):b.P(u,-1.16+.42*u*u),-.78,.70,.9,k,5);snowOn(c,(u,v)=>v?b.P(u,-.92+.25*u*u):b.P(u,-.70+.25*u*u),-.95,-.45,.6,k,21);}}};},
  ushanka:(o={})=>{const s=at(o.snow),K={...BROWN,...o.colors};return{name:'ушанка бурая',back:(c,b,t)=>ears(c,b,t,K),front:(c,b,t)=>hatU(c,b,t,K,s(t))};},
  ushankaRed:(o={})=>{const s=at(o.snow),K={...RED,...o.colors};return{name:'ушанка красная в клетку',back:(c,b,t)=>ears(c,b,t,K),front:(c,b,t)=>hatR(c,b,t,K,s(t))};},
  scarf:(o={})=>{const s=at(o.snow,()=>1);return{name:'зимний шарф',front:(c,b,t)=>scarfW(c,b,t,s(t))};},
  ghutra:(o={})=>{const y=o.red?'red':'white';return{name:o.red?'гутра красная':'гутра белая',back:(c,b,t)=>ghutraAt(c,b,t,y).back(),front:(c,b,t)=>ghutraAt(c,b,t,y).front()};},
  shades:(o={})=>{const u=at(o.up);return{name:'очки',front:(c,b,t)=>shadesAt(c,b,t,u(t))};},
  helmet:(o={})=>({name:'каска',front:(c,b,t)=>helmetAt(c,b,t,o.over?0:.17)}),
  mouthHalo};})();
