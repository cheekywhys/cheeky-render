// angry_scenes.js — ролик angry_1 «Никогда не делай так с…», помощник «Шортсы», 22.12.2026. Движок towers без правок.
const ANGRY=(()=>{const{W,H,G,INK,clamp,inv,key,lin,rnd,mkc,lerp,eo,ei,eio,brush,mixp,drop}=TOW,A=ANGART,{FL,R,man,T:TT,Hs,idle,run,base}=MEN,S=ANGBG.S;
const BT=.57277,b=n=>n*BT,LOOP=b(32),D=332,X=i=>i*S;
//     сцена i: go — жертва побежала мстить; arr — добежала до соседа
const GO=[4.75,9.95,14.9,19.95,24.35,30.55].map(b),AR=[5.65,10.85,15.8,20.85,25.25,32.6].map(b);
const K={arr:b(.6),drop:b(1.75),plop:b(2.1),shock:b(2.25),rage:b(3.05),
 nose:b(5.95),grab:b(6.7),toss:b(7.15),inb:b(7.55),lid:b(7.75),fs:b(7.6),faint:b(8.05),flat:b(8.5),up:b(9.35),
 cup:b(11.25),put:b(11.75),shut:b(12),ding:b(13),mono:b(13.15),
 grain:b(16.05),jpride:b(16.25),tip:b(16.55),bean:b(17.75),dark:b(18.2),
 icein:b(21.75),de1:b(21.95),de2:b(22.6),burst:b(23.3),
 mu0:b(26.05),mu1:b(26.95),still:b(27),drp:b(28),moose:b(28.1),pine:b(29.7)};
const DV=[332,332,384,332,332,332];
const X0=(i,t)=>{const k=inv(t,GO[i],AR[i]);return t<GO[i]?X(i)+DV[i]:lerp(X(i)+DV[i]+(i===5?44:0),X(i+1)-DV[(i+1)%6],k<.12?k*k*4.2:k);};
// общие движения
const pop=(t,a,z=70)=>{const u=t-a;return u<0||u>.55?{s:1,z:0}:{s:key(u,[[0,1],[.05,.74,lin],[.14,1.26],[.30,.92],[.42,1.04],[.55,1]]),z:u>.06?z*4*inv(u,.06,.32)*(1-inv(u,.06,.32)):0};};
const mul=(q,p)=>({...q,s:q.s*p.s,hs:q.hs*(1+(p.s-1)*.7),z:(q.z||0)+p.z});
const shake=(q,t,a)=>({...q,x:q.x+a*Math.sin(t*97),ht:q.ht+.03*Math.sin(t*83)});
const who=(i,o)=>man({...o,pose:t=>{const x=X0(i,t);if(t>=GO[i]&&t<AR[i])return run(t,{x});const q=t<GO[i]?o.vic(t,x):o.avg(t,x);return{...q,x:q.x==null||q.x===0?x:q.x};}});
const rest=(g,s,t,k=0)=>[g.h.x+s*R*(.74+k*.06*Math.sin(t*9)),g.hip[1]-6+5*Math.sin(t*9+s)];
const swing=(g,s,t)=>[g.h.x+s*R*.55+80*Math.sin(t*30+(s>0?0:3.14)),g.hip[1]-70-34*Math.cos(t*30+s)];
const fists=(g,s,t)=>({side:s,to:[g.h.x+s*R*1.02+4*Math.sin(t*90+s),g.hip[1]-34+4*Math.cos(t*80)],pose:'fist',bend:s*-34});
const running=(i,t)=>t>=GO[i]&&t<AR[i];
const mouth=(g,u=0,v=.46)=>g.b.P(u,v);
const seek=(a,p,k)=>mixp(a,p,eio(clamp(k)));
const st3=(q,v)=>(c,h)=>q.forEach((col,i)=>{const a=i?-1.12+.72*i+.04*(i-1.5):-1.15,p=v?[[a,-1.15],[1.15,-1.15],[1.15,1.15],[a,1.15]]:[[-1.15,a],[1.15,a],[1.15,1.15],[-1.15,1.15]];TOW.quad(c,h,p,col,14);});
const fFR=st3(['#2a50b8','#fdfdfb','#e2293f'],1),fDE=st3(['#2b2730','#dc2436','#ffc933'],0);
const PZ=[0,1470],TY=1500;
// ---------- ИТАЛИЯ: повар ----------
const cheeseAt=(t)=>{const f=mFR.at(Math.min(t,K.grab)),h=[f.h.x-236,1420+6*Math.sin(t*8)];if(t<K.grab)return[...h,1,-.08+.08*Math.sin(t*6)];if(t<K.toss){const k=eio(inv(t,K.grab,K.toss));return[lerp(h[0],X(1)-40,k),lerp(h[1],1130,k),1,-.1-.3*k];}const k=inv(t,K.toss,K.inb);return[lerp(X(1)-40,X(1)+4,k),lerp(1130,1500,k*k)-110*Math.sin(Math.PI*k)*.6,1-.18*k,-.4-5*k];};
const mIT=who(0,{id:'IT',flag:TOWFLAGS.IT,hat:[TOWOUT.chef()],pants:'#2c3560',shoe:'#1d1a26',sleeve:'#fdfdfb',torso:TT.chef,
 seq:[[-9,'Влюблён'],[b(1.25),'Гордый'],[K.shock-.1,'Шок',.04],[K.rage,'Ярость',.05],[AR[0]-.05,'Подозрение'],[K.nose,'Фу'],[K.toss+.1,'Злодейский план']],
 gaze:t=>[key(t,[[b(1.2),-.02],[b(1.5),-.12],[K.shock-.1,-.12],[K.rage,-.10],[AR[0],.10],[K.inb,.08]]),key(t,[[0,0],[K.drop,0],[K.shock-.08,.13],[K.rage,.02],[K.toss,-.05],[K.inb,.10]])],
 vic:(t,x)=>{let q=idle(t,1.6);if(t<b(1.25))q.ht+=-.07;q=mul(q,pop(t,K.shock-.06,90));if(t>K.rage){const u=t-K.rage;q=shake(mul({...q,x},pop(t,K.rage,50)),t,3+4*clamp(u*2));q.s*=1+.07*clamp(u*2);q.hs*=1+.10*clamp(u*2);}return q;},
 avg:(t,x)=>{let q=mul(idle(t,1.3),pop(t,AR[0]-.06,20));q.lean=key(t,[[K.nose,0],[K.nose+.12,-.16],[K.grab-.18,-.10],[K.grab,.22],[K.toss,-.05],[K.inb,.06]]);return q;},
 arms:(t,g)=>{if(running(0,t))return[-1,1].map(s=>({side:s,to:swing(g,s,t),pose:'fist'}));
  if(t<GO[0]){const m=mouth(g,-.05,.62),o=[g.h.x-R*.98,m[1]-112],w=t-b(.55);if(t<K.shock-.05){const k=w<0?0:eo(inv(w,0,.18));const p=t>b(1.35)?seek(o,rest(g,-1,t),(t-b(1.35))/.2):mixp(m,o,k);return[{side:-1,to:p,pose:w<0?'pinch':t<b(1.35)?'open':'mitt',a:w<0?-.55:t<b(1.35)?-2.0:null,bend:34},{side:1,to:[g.h.x+R*.62,g.hip[1]-50],pose:'fist',bend:-44}];}
   if(t<K.rage)return[-1,1].map(s=>({side:s,to:[g.b.P(s*.93,.34)[0],g.b.P(s*.93,.34)[1]],pose:'open',a:-1.57+s*.3,bend:s*-20}));return[-1,1].map(s=>fists(g,s,t));}
  const n=mouth(g,-.06,.27),c=cheeseAt(t),nose={side:-1,to:t<K.nose?swing(g,-1,t):n,pose:'pinch',a:-.12,bend:40};
  const a0=[g.h.x+R*.8,g.hip[1]-70],h=t<K.nose?a0:t<K.grab?seek(a0,[c[0]-150,c[1]+34],(t-K.nose-.1)/(K.grab-K.nose-.1)):t<K.toss?[c[0]-110,c[1]+90]:seek([X(1)-150,1220],rest(g,1,t),(t-K.toss)/.3);
  const ta=t<K.nose?.4:t<K.grab?1.2:t<K.toss+.05?.95:.7;return[nose,{side:1,to:h,pose:'fist',ax:ta-1.57,under:(c2,p)=>A.tongs(c2,p[0],p[1],t<K.nose?.4:t<K.grab?1.2:t<K.toss+.05?.95:.7,t<K.grab-.04?1:t<K.toss?.25:1,1.0)}];},
 after:(c,g,t)=>{const u=t-b(.55);if(t<GO[0]&&u>0&&u<.7)for(let i=0;i<5;i++){const a=-1.75-i*.36,v=u*(300+50*i),m=mouth(g,-.2,.3),x=m[0]+Math.cos(a)*v,y=m[1]+Math.sin(a)*v,z=(21+6*(i%3))*Math.sin(Math.PI*clamp(u/.7+.1));c.beginPath();for(let k=0;k<30;k++){const w=k/30*6.283;c.lineTo(x+z*Math.sin(w)**3,y-z*.0625*(13*Math.cos(w)-5*Math.cos(2*w)-2*Math.cos(3*w)-Math.cos(4*w)));}c.closePath();c.fillStyle='#ff4a6b';c.fill();c.strokeStyle=INK;c.lineWidth=5;c.stroke();}}});
// ---------- ФРАНЦИЯ ----------
const mFR=who(1,{id:'FR',flag:fFR,hat:[Hs.beret(),Hs.thin()],pants:'#26315f',shoe:'#15131c',sleeve:'#fdfdfb',torso:TT.striped,
 seq:[[0,'Влюблён'],[K.grab,'Удивлён'],[K.fs,'Ужас',.04],[K.faint,'Рыдает'],[K.flat,'В отключке',.04],[K.up,'Ярость',.05],[AR[1]-.05,'Хитрый прищур'],[K.shut,'Злодейский план'],[K.ding+.1,'Хохот до слёз']],
 gaze:t=>[key(t,[[K.grab-.1,-.10],[K.toss,-.10],[K.up,-.08],[AR[1],.11]]),key(t,[[0,.05],[K.grab,-.02],[K.inb,.12],[K.faint,0],[AR[1],.06]])],
 vic:(t,x)=>{let q=idle(t,1.5);if(t<K.grab){q.ht=-.10+.05*Math.sin(t*5);q.lean=-.05;}q=mul(q,pop(t,K.fs,80));if(t>K.faint&&t<K.up+.2){const k=ei(inv(t,K.faint+.16,K.flat)),u=eo(inv(t,K.up,K.up+.2)),bo=t>K.flat?.05*Math.exp(-(t-K.flat)*7)*Math.sin((t-K.flat)*30):0;q.rot=key(t,[[K.faint,0],[K.faint+.16,-.14]])*(1-k)+1.36*k-bo;q.rot*=1-u;q.x=x+90*k*(1-u);q.lean=.12*k*(1-u);}
   if(t>K.up)q=shake(mul({...q,x:q.x||x},pop(t,K.up+.05,60)),t,5);return q;},
 avg:(t,x)=>{const q=mul(idle(t,1.5),pop(t,AR[1]-.06,20));q.lean=key(t,[[AR[1],0],[K.cup,.16],[K.put,.12],[K.shut+.2,0]]);if(t>K.ding){q.z=26*Math.abs(Math.sin(t*15));}return q;},
 arms:(t,g)=>{if(running(1,t))return[-1,1].map(s=>({side:s,to:swing(g,s,t),pose:'fist'}));
  if(t<GO[1]){if(t<K.grab+.02){const c=cheeseAt(t);return[{side:1,to:[c[0]+66,c[1]+64],pose:'open',a:-1.9,back:false,bend:30},{side:-1,to:[c[0]-40,c[1]+72],pose:'open',a:-1.2}];}
   if(t<K.fs)return[-1,1].map(s=>({side:s,to:seek([g.h.x-90+s*50,1380],[g.h.x-R*.8+s*30,1330],(t-K.grab)/.2),pose:'open',a:-1.9}));
   if(t<K.faint)return[-1,1].map(s=>({side:s,to:g.b.P(s*.93,.34),pose:'open',a:-1.57+s*.3,bend:s*-20}));
   if(t<K.up)return[{side:-1,to:seek(g.b.P(-.93,.34),g.b.P(-.12,-.52),(t-K.faint)/.12),pose:'open',a:-.2,bend:50},{side:1,to:[g.h.x+R*1.0,g.hip[1]-90],pose:'open',a:.2}];return[-1,1].map(s=>fists(g,s,t));}
  const c=cupAt(t),lk=t>K.put&&t<K.shut+.12;const h=t<K.put+.02?seek(rest(g,1,t),[c[0]-64,c[1]+2],(t-K.cup+.26)/.24):lk?[X(2)-150+90*inv(t,K.put,K.shut),1400]:t<K.ding?[X(2)+70,1415+6*Math.sin(t*20)]:[g.h.x+R*.55,g.hip[1]-6+22*Math.sin(t*28)];
  return[{side:1,to:h,pose:t>K.shut&&t<K.ding?'point':'mitt',bend:-20},{side:-1,to:t>K.ding?[g.h.x-R*.4,g.hip[1]-60]:rest(g,-1,t),pose:'mitt'}];}});
const cupAt=t=>{const a=[X(2)+128,1336+5*Math.sin(t*4)],m=[X(2)-34,1452];if(t<K.cup)return[...a,1];const k=eio(inv(t,K.cup,K.put));return[lerp(a[0],m[0],k),lerp(a[1],m[1],k)-120*Math.sin(Math.PI*k),lerp(1,.8,k)];};
// ---------- АНГЛИЯ ----------
const twitch=t=>t>K.mono+.25?Math.max(0,Math.sin(t*34))*(Math.sin(t*7.7)>-.2?1:0):0;
const mGB=who(2,{id:'GB',flag:TOWFLAGS.GB,hat:[TOWOUT.bowler({monocle:false,lift:t=>key(t,[[K.ding,0],[K.ding+.1,90,eo],[K.ding+.4,0,ei]])})],pants:'#3a4468',shoe:'#15131c',sleeve:'#26304f',torso:TT.tails,
 seq:[[0,'Гордый'],[K.cup+.15,'Недоумение'],[K.shut,'Шок',.04],[K.mono,'Нервная улыбка',.05]],
 gaze:t=>[key(t,[[b(10),-.06],[K.cup,-.11],[AR[2]-.1,-.11],[AR[2],.10]]),key(t,[[K.cup,.03],[K.shut,.06],[K.mono+.2,.0],[AR[2],.05],[K.tip,.08]])],
 vic:(t,x)=>{let q=mul(idle(t,1.2),pop(t,K.shut,60));q=mul(q,pop(t,K.ding,110));if(t>K.mono+.2){q=shake({...q,x},t,1+3*twitch(t));q.ht+=.09*twitch(t);}return q;},
 avg:(t,x)=>{const q=mul(idle(t,1.0),pop(t,AR[2]-.06,20));q.lean=key(t,[[K.tip-.1,0],[K.tip+.15,.16],[K.bean,.16],[K.bean+.3,0]]);q.ht+=.07*twitch(t);return q;},
 arms:(t,g)=>{const cn=canAt(t);if(running(2,t))return[{side:-1,to:swing(g,-1,t),pose:'fist'},{side:1,to:[g.h.x+R*.8,g.hip[1]-90],pose:'fist',ax:1.67,a:0,under:(c,p)=>A.can(c,p[0]+34,p[1]-6,.1)}];
  if(t<GO[2]){const hold=[g.h.x-R*.2,g.hip[1]+66];if(t<K.shut)return[{side:-1,to:seek([X(2)+134,1410+5*Math.sin(t*4)],[g.h.x-R*.9,1340],(t-K.cup-.02)/.2),pose:'open',a:-1.6},{side:1,to:rest(g,1,t),pose:'fist'}];if(t<K.mono)return[-1,1].map(s=>({side:s,to:g.b.P(s*.93,.34),pose:'open',a:-1.57+s*.3,bend:s*-20}));return[{side:1,to:[hold[0]+56,hold[1]],pose:'fist',bend:-36},{side:-1,to:[hold[0]+4+3*Math.sin(t*90),hold[1]],pose:'fist',bend:36}];}
  return[{side:-1,to:rest(g,-1,t),pose:'mitt'},{side:1,to:[cn[0]-40*Math.cos(cn[2])-0,cn[1]+20],pose:'fist',ax:cn[2]+1.57,a:cn[2]*.4,under:c=>A.can(c,cn[0],cn[1],cn[2])}];},
 after:(c,g,t)=>{const u=t-K.mono,p=g.b.P(.29,-.15),q=t<K.mono?p:[p[0]+210*u,p[1]-420*u+1500*u*u];if(t<K.shut||u<.8){if(u<.8)A.monocle(c,q[0],q[1],R*.31,u>0?u*9:0,u>-.12);}}});
const canAt=t=>{const h=[X(3)-D+R*.8,1396],p=[X(3)-104,1262],k=eio(inv(t,K.tip-.16,K.tip+.14)),q=eio(inv(t,K.bean+.05,K.bean+.35)),m=k*(1-q);return[lerp(h[0],p[0],m),lerp(h[1],p[1],m)+(m>.9?9*Math.sin(t*40):0),lerp(.1,2.25,m)];};
// ---------- ЯПОНИЯ ----------
const mJP=who(3,{id:'JP',flag:TOWFLAGS.img('JP'),hat:[COLDHACHI()],pants:'#1d2c5e',shoe:'#c98f56',sock:'#fff',sleeve:'#ffffff',torso:TT.kimono,
 seq:[[0,'Прицелился'],[K.jpride,'Гордый'],[K.tip+.1,'Удивлён'],[K.tip+.55,'Спокоен'],[K.dark,'Подозрение'],[K.dark+.35,'Злость'],[AR[3]-.05,'Хитрый прищур'],[K.icein+.05,'Злодейский план']],
 gaze:t=>[key(t,[[0,-.10],[K.jpride,-.04],[K.tip,-.10],[K.dark,-.09],[AR[3],.11]]),key(t,[[0,.10],[K.grain,.10],[K.jpride,0],[K.tip+.1,.09],[K.dark,.0],[AR[3],.0],[K.icein,.06]])],
 vic:(t,x)=>{let q=idle(t,t>K.tip&&t<K.dark?.5:1.3);if(t<K.jpride)q.lean=-.14;q=mul(q,pop(t,K.jpride,40));q=mul(q,pop(t,K.tip+.12,60));if(t>K.dark)q=shake({...q,x},t,2);return q;},
 avg:(t,x)=>{const q=mul(idle(t,1.2),pop(t,AR[3]-.06,20));q.lean=key(t,[[AR[3],0],[K.icein-.2,.14],[K.icein+.2,0]]);if(t>K.de2)q.lean=-.08;return q;},
 arms:(t,g)=>{if(running(3,t))return[{side:-1,to:swing(g,-1,t),pose:'fist'},{side:1,to:[g.h.x+R*.8,g.hip[1]-90],pose:'fist',under:(c,p)=>{A.tongs(c,p[0],p[1],.3,.3);A.ice(c,p[0]+40,p[1]-140,.8,.2);}}];
  if(t<GO[3]){if(t<K.jpride){const k=inv(t,K.grain-.25,K.grain),p=[X(3)+176,1330+40*k];return[{side:-1,to:p,pose:'pinch',a:-2.4,bend:26,under:(c,z)=>{A.sticks(c,z[0],z[1],-1.9-.25*k,t<K.grain?.2:1);const e=[z[0]-128,z[1]+42+16*k];if(t<K.grain+.03)A.el(c,e[0],e[1],13,8,'#fff',5,.3);}},{side:1,to:rest(g,1,t),pose:'fist'}];}
   if(t<K.dark)return[-1,1].map(s=>({side:s,to:t<K.tip+.1?[g.h.x+s*R*.95,g.hip[1]-70]:rest(g,s,t),pose:t<K.tip+.1?'open':'mitt',a:t<K.tip+.1?-1.57+s*.9:null}));
   const k=eo(inv(t,K.dark+.25,K.dark+.5));return[{side:-1,to:[g.h.x-R*.8,g.hip[1]-40-150*k],pose:'fist',bend:30,under:(c,p)=>{if(k>0){c.save();c.translate(p[0],p[1]-20);c.scale(1.35,1.2);A.katana(c,0,0,-.42-.08*Math.sin(t*3),275*k);c.restore();};}},fists(g,1,t)];}
  const i=[X(4)+32,1165],k=eio(inv(t,AR[3],K.icein-.12)),q=eio(inv(t,K.icein+.12,K.icein+.4)),p=t<K.icein+.12?seek([g.h.x+R*.8,g.hip[1]-90],[i[0]-120,i[1]-6],k):seek([i[0]-120,i[1]-6],rest(g,1,t),q);
  return[{side:-1,to:rest(g,-1,t),pose:'mitt'},{side:1,to:p,pose:'fist',bend:-26,under:(c,z)=>{const a=.3+.85*(t<K.icein+.12?k:1-q);if(t<K.icein-.08)A.ice(c,z[0]+Math.sin(a)*136,z[1]-Math.cos(a)*136,.9,.2+a);A.tongs(c,z[0],z[1],a,t<K.icein-.1?.35:1);}}];}});
function COLDHACHI(){return{name:'повязка',front:(c,b,t)=>{const P=(u,v)=>b.P(u,v);const p=[],q=[];for(let i=0;i<=14;i++){const a=-1.0+2*i/14;p.push(P(a*.86,-.52-.10*(1-a*a)));q.unshift(P(a*.76,-.70-.12*(1-a*a)));}TOW.path(c,[...p,...q]);c.fillStyle='#fff';c.fill();c.strokeStyle=INK;c.lineWidth=8;c.stroke();const m=P(0,-.72);A.el(c,m[0],m[1]+2,19,17,'#d8263c');for(const s of[0,1]){const e=P(.88,-.56);brush(c,[e,[e[0]+50+8*Math.sin(t*9),e[1]-14+s*30],[e[0]+88+12*Math.sin(t*9+1),e[1]+6+s*44]],26,INK);brush(c,[e,[e[0]+48+8*Math.sin(t*9),e[1]-14+s*30],[e[0]+82+12*Math.sin(t*9+1),e[1]+5+s*44]],15,'#fff');}}};}
// ---------- ГЕРМАНИЯ ----------
const mugAt=(t,g)=>[X(4)+54,1376+(t<K.icein?7*Math.sin(t*9):0)];
const mDE=who(4,{id:'DE',flag:fDE,hat:[Hs.tirol(),Hs.must('#b5651d')],pants:'#8a5630',shoe:'#5c3018',sock:'#fff',sleeve:'#fdfdfb',torso:TT.leder,
 seq:[[0,'Радость'],[K.icein-.35,'Недоумение'],[K.icein,'Шок',.04],[K.de2,'Ярость',.06],[AR[4]-.05,'Злодейский план'],[K.mu1,'Хитрый прищур'],[K.drp+.03,'Ужас дрожит_',.04]].map(q=>q[1]==='Ужас дрожит_'?[q[0],'Ужас',.04]:q),
 gaze:t=>[key(t,[[0,-.04],[K.icein-.4,-.10],[K.de2,-.12],[AR[4],.10],[K.drp,.12]]),key(t,[[0,0],[K.icein-.3,.02],[K.icein,.10],[K.de2,.0],[AR[4],.03],[K.mu0,.08],[K.drp,-.02]])],
 vic:(t,x)=>{let q=idle(t,1.8);q=mul(q,pop(t,K.icein,70));if(t>K.de2){q=shake(mul({...q,x},pop(t,K.burst,60)),t,5);q.s*=1.06;q.hs*=1.10;}return q;},
 avg:(t,x)=>{let q=mul(idle(t,1.4),pop(t,AR[4]-.06,20));q.lean=key(t,[[K.mu0-.2,0],[K.mu0,.16],[K.mu1,.16],[K.mu1+.2,0],[K.drp,0],[K.drp+.15,-.24]]);if(t>K.drp){q=shake(mul({...q,x:x-60*eo(inv(t,K.drp,K.drp+.3))},pop(t,K.drp,110)),t,4);}return q;},
 arms:(t,g)=>{if(running(4,t))return[{side:-1,to:swing(g,-1,t),pose:'fist'},{side:1,to:[g.h.x+R*.85,g.hip[1]-90],pose:'fist',under:(c,p)=>A.mustard(c,p[0],p[1]-20,.15)}];
  if(t<GO[4]){const m=mugAt(t);if(t<K.burst)return[{side:1,to:[g.h.x+R*.9,g.hip[1]-60+(t<K.icein?26*Math.sin(t*9):0)],pose:t<K.icein?'open':'fist',a:t<K.icein?-1:null},{side:-1,to:[m[0]+132,m[1]+4],pose:'fist',a:-1.57,bend:10,under:c=>{const u=t-K.icein,ic=u>-.08?[-6+4*Math.sin(t*8),-215+100*ei(clamp((u+.08)/.16))-26*eo(clamp((u-.08)/.3)),.3+.12*Math.sin(t*7)]:null;A.mug(c,m[0]+(t>K.de2?3*Math.sin(t*95):0),m[1],1.08,-.04,{crack:inv(t,K.de2,K.burst),ice:ic},t);}}];return[-1,1].map(s=>fists(g,s,t));}
  const p0=[g.h.x+R*.85,g.hip[1]-90],p1=[X(5)-96+150*inv(t,K.mu0,K.mu1),1180+5*Math.sin(t*50)],k=eio(inv(t,AR[4]+.05,K.mu0-.05)),q=eio(inv(t,K.mu1+.05,K.mu1+.3));if(t>K.drp)return[-1,1].map(s=>({side:s,to:g.b.P(s*.90,.36),pose:'open',a:-1.57+s*.3,bend:s*-20}));
  const p=t<K.mu1+.05?seek(p0,p1,k):seek(p1,p0,q),a=.15+2.7*(t<K.mu1+.05?k:1-q);return[{side:-1,to:rest(g,-1,t),pose:'fist'},{side:1,to:p,pose:'fist',bend:-26,under:c=>A.mustard(c,p[0]+18*Math.sin(a),p[1]-20*Math.cos(a),a,t>K.mu0&&t<K.mu1?1:0)}];}});
// ---------- КАНАДА ----------
const pineAt=(t,g)=>{const p=[X(6)-96,1210],h=[g.h.x+R*.98,g.hip[1]-150];return t<K.arrL?h:seek(h,[X(6)-0,1180],(t-K.arrL)/(K.dropL-K.arrL));};K.arrL=LOOP+K.arr;K.dropL=LOOP+K.drop;K.plopL=LOOP+K.plop;
const mCA=who(5,{id:'CA',flag:TOWFLAGS.img('CA'),hat:[Hs.stetson()],pants:'#1d2347',shoe:'#5c3018',sleeve:'#d81f30',glove:'#fff',torso:TT.mountie,end:26,
 seq:[[0,'Влюблён'],[b(25.6),'Радость'],[K.mu0+.1,'Удивлён'],[K.mu1-.05,'Нервная улыбка'],[K.drp,'Ярость',.04],[LOOP+b(.35),'Радость'],[K.dropL,'Гордый'],[K.plopL+.1,'Восторг'],[LOOP+K.rage+.1,'Удивлён']],
 gaze:t=>[key(t,[[0,-.08],[K.drp-.05,-.08],[K.drp,-.06],[GO[5],.10],[LOOP+b(5),.10]]),key(t,[[0,.09],[b(25.5),.0],[K.mu0,.09],[K.mu1,.02],[K.drp,-.02],[LOOP,0],[K.dropL,.08],[K.plopL+.2,0]])],
 vic:(t,x)=>{let q=idle(t,t>K.still&&t<K.drp?.35:1.5);q=mul(q,pop(t,K.mu0+.08,50));if(t>K.drp){const u=t-K.drp;q=shake(mul({...q,x:x+44*eo(clamp(u*4))},pop(t,K.drp,120)),t,7);q.s*=1+.10*eo(clamp(u*4));q.hs*=1+.16*eo(clamp(u*4));}return q;},
 avg:(t,x)=>{const u=t-LOOP;let q=mul(idle(u,1.8),pop(t,K.arrL,20));q.lean=key(t,[[K.arrL,0],[K.dropL,.18],[K.plopL+.2,0]]);if(t>K.plopL+.1&&u<K.rage+.1)q.z=30*Math.abs(Math.sin(u*13));if(u>K.rage)q.lean=-.12*eo(inv(u,K.rage,K.rage+.2));return q;},
 arms:(t,g)=>{const u=t-LOOP;if(t<GO[5]){if(t<K.mu0-.05){const j=[X(5)+104,1222+4*Math.sin(t*9)],k=t>b(25.75)?eio(inv(t,b(25.75),K.mu0-.1)):0,p=seek([j[0]+40,j[1]],[g.h.x-R*.8,1390],k);return[{side:1,to:rest(g,1,t),pose:'fist'},{side:-1,to:p,pose:'fist',bend:22,under:c=>A.jug(c,p[0]-10,p[1],-2.0*(1-k),.95)}];}
   if(t<K.mu1)return[-1,1].map(s=>({side:s,to:[g.b.P(s*.93,.34)[0],g.b.P(s*.93,.34)[1]],pose:'open',a:-1.57+s*.3,bend:s*-20}));if(t<K.drp)return[{side:1,to:[g.h.x+34,g.hip[1]+66],pose:'fist',bend:-36},{side:-1,to:[g.h.x-20,g.hip[1]+66],pose:'fist',bend:36}];
   if(t<K.pine)return[-1,1].map(s=>({side:s,to:[g.h.x+s*R*1.22+5*Math.sin(t*90),g.hip[1]-230+5*Math.cos(t*80)],pose:'fist',bend:s*40}));const k=eo(inv(t,K.pine,K.pine+.22));return[fists(g,-1,t),{side:1,to:[g.h.x+R*1.05,lerp(g.hip[1]-40,g.hip[1]-170,k)],pose:'fist',bend:-40,under:(c,p)=>A.ananas(c,p[0],p[1]-70,1.0*k,.15)}];}
  if(t<K.arrL)return[{side:-1,to:swing(g,-1,t),pose:'fist'},{side:1,to:pineAt(t,g),pose:'fist',bend:-36,under:(c,p)=>A.ananas(c,p[0],p[1]-70,1,.15)}];
  if(t<K.dropL)return[{side:-1,to:rest(g,-1,u),pose:'mitt'},{side:1,to:pineAt(t,g),pose:'fist',bend:-26,under:(c,p)=>A.ananas(c,p[0]+8,p[1]-20,1,.15*(1-inv(t,K.arrL,K.dropL)))}];
  if(u<K.rage+.1)return[-1,1].map(s=>({side:s,to:[g.h.x+s*R*1.1,g.hip[1]-190+20*Math.sin(u*26+s)],pose:'open',a:-1.57+s*.5}));return[-1,1].map(s=>({side:s,to:rest(g,s,u),pose:'mitt'}));},
 after:(c,g,t)=>{if(t>K.drp&&t<LOOP-.05)for(const[u,v]of[[-.31,-.12],[.31,-.12]]){const p=TOW.faceQ(g.b,t).Q(u,v),r=(60+14*Math.sin(t*40))*(1-inv(t,b(30.7),b(31.8)))+1;const G2=c.createRadialGradient(...p,4,...p,r*1.8);G2.addColorStop(0,'rgba(255,240,120,.95)');G2.addColorStop(.3,'rgba(255,120,20,.65)');G2.addColorStop(1,'rgba(255,40,0,0)');c.fillStyle=G2;c.beginPath();c.arc(...p,r*1.8,0,7);c.fill();}}});
const MM=[mIT,mFR,mGB,mJP,mDE,mCA];
// ---------- камера ----------
const CZ=.90,CY=1130,CAM=[[0,0,CZ],[K.plop,0,.95],[K.shock+.12,70,1.06],[GO[0]-.05,95,1.12],[AR[0]+.02,X(1),.92],[K.grab,X(1),.97],[K.inb,X(1),1.0],[K.faint+.1,X(1)+110,1.0],[K.flat,X(1)+290,.90],[K.up,X(1)+280,.92],[GO[1],X(1)+120,1.0],[AR[1]+.02,X(2)+20,.92],[K.shut,X(2)+42,.97],[K.ding,X(2)+58,.99],[K.mono+.3,X(2)+140,1.10],[GO[2]-.02,X(2)+175,1.20],[AR[2]+.02,X(3),.92],[K.tip,X(3),.97],[K.bean,X(3)+10,1.0],[K.dark+.1,X(3)+40,1.02],[K.dark+.6,X(3)+70,.93],[GO[3]-.02,X(3)+85,1.0],[AR[3]+.02,X(4),.92],[K.icein,X(4),1.0],[K.de2,X(4)+60,1.08],[K.burst,X(4)+80,1.14],[GO[4],X(4)+60,1.04],[AR[4]+.02,X(5),.92],[K.mu1,X(5),.99],[K.drp-.03,X(5)+60,1.12],[K.drp+.16,X(5)+20,.90],[K.pine,X(5)+50,.95],[b(30.9),X(5)+80,.95],[LOOP,X(6),CZ]];
function cam(t){let i=0;while(i+1<CAM.length&&t>CAM[i+1][0])i++;const a=CAM[i],d=CAM[Math.min(CAM.length-1,i+1)],k=d===a?0:eio(inv(t,a[0],d[0])),z=lerp(a[2],d[2],k);return{x:28+lerp(a[1],d[1],k),y:CY+(z-.9)*190,z};}
const HIT=[[K.plop,20],[K.rage,14],[K.lid,14],[K.flat,24],[K.ding,18],[K.dark+.1,12],[K.icein,10],[K.burst,30],[K.drp,42],[K.drp+BT,20],[K.drp+2*BT,16]];
const shk=t=>{let x=0,y=0;for(const[t0,a]of HIT){const d=t-t0;if(d>0&&d<.4){y+=a*Math.exp(-d*10)*Math.cos(d*70);x+=a*.5*Math.exp(-d*10)*Math.sin(d*58);}}return[x,y];};
const splash=(c,x,y,u,n,v0,cols,sd=0)=>{if(u<0||u>.75)return;for(let i=0;i<n;i++){const a=-Math.PI*(.06+.88*rnd(i+sd)),v=v0*(.5+.7*rnd(i+sd+30));drop(c,x+Math.cos(a)*v*u,y+Math.sin(a)*v*u+1500*u*u,10+10*rnd(i+3),a+1.57,clamp(2.6-u*3.6),cols[i%cols.length],INK);}};
// ---------- живой огонь поверх готового фона ----------
const tong=(c,x,y,w,h,t,sd,col)=>{const n=16,L=[],Q=[];for(let i=0;i<=n;i++){const u=i/n,k=w*Math.pow(1-u,.75)*(.35+1.9*u*(1-u)+.55*(1-u)),dx=h*.16*u*Math.sin(u*5.2-t*8.5+sd)+h*.07*u*Math.sin(u*11-t*15+sd*2);L.push([x+dx-k,y-h*u]);Q.unshift([x+dx+k,y-h*u]);}c.fillStyle=col;TOW.path(c,[...L,...Q]);c.fill();};
function fire(c,x,y,w,h,t,clip){c.save();c.beginPath();clip(c);c.clip();const fl=.86+.09*Math.sin(t*13)+.05*Math.sin(t*23+1),G=c.createRadialGradient(x,y-h*.3,4,x,y-h*.3,h*1.7);G.addColorStop(0,`rgba(255,140,40,${.55*fl})`);G.addColorStop(1,'rgba(255,60,0,0)');c.globalCompositeOperation='lighter';c.fillStyle=G;c.fillRect(x-h*2,y-h*2.2,h*4,h*3);c.globalCompositeOperation='source-over';
  for(const[k,wk,hk,col,bl]of[[0,1,1,'rgba(255,74,10,.80)',5],[1,.72,.78,'rgba(255,140,22,.92)',3],[2,.44,.54,'rgba(255,214,84,.95)',2],[3,.22,.30,'rgba(255,250,214,.95)',2]]){c.filter=`blur(${bl}px)`;for(let i=0;i<5;i++){const q=(i-2)/2,H=h*hk*(1-.42*q*q)*(.86+.20*Math.sin(t*(7+i*1.7)+i*2.1+k)),W2=w*.30*wk;tong(c,x+q*w*.72,y,W2,H,t,i*1.9+k*.4,col);}}c.filter='none';
  c.globalCompositeOperation='lighter';for(let i=0;i<14;i++){const u=(t*(.7+.5*rnd(i))+rnd(i+9))%1;c.fillStyle=`rgba(255,${150+80*rnd(i)|0},60,${.9*(1-u)})`;c.beginPath();c.arc(x+(rnd(i+3)-.5)*w*1.7+16*Math.sin(u*9+i),y-u*h*1.35,2.6*(1-u)+1,0,7);c.fill();}c.restore();}
const warm=(c,x,y,r,t,a)=>{const G=c.createRadialGradient(x,y,10,x,y,r);G.addColorStop(0,`rgba(255,130,40,${a*(.8+.13*Math.sin(t*12)+.07*Math.sin(t*21))})`);G.addColorStop(1,'rgba(255,90,10,0)');c.save();c.globalCompositeOperation='lighter';c.fillStyle=G;c.fillRect(x-r,y-r,2*r,2*r);c.restore();};
// ---------- сцены ----------
function sceneBack(c,i,t){const o=X(i)-700;if(i===0){fire(c,o+700,1212,120,190,t,k=>{k.arc(o+700,1157,180,Math.PI,0);k.lineTo(o+880,1238);k.lineTo(o+520,1238);k.closePath();});warm(c,o+700,1200,420,t,.20);}if(i===5){fire(c,o+1228,1452,72,150,t,k=>k.rect(o+1120,1236,216,240));warm(c,o+1228,1440,330,t,.22);}
  if(i===3){const k=eio(inv(t,K.dark,K.dark+.45))*(1-eio(inv(t,GO[3]+.1,AR[3])));if(k>0){c.fillStyle=`rgba(14,4,30,${.74*k})`;c.fillRect(X(3)-700,-200,S,2700);A.ronin(c,X(3)+230,1170,k,t);}}
  if(i===5&&t>K.drp){const k=eo(inv(t,K.drp,K.drp+.2));c.fillStyle=`rgba(120,4,4,${.62*k*(1-inv(t,b(31),LOOP))})`;c.fillRect(X(5)-700,-200,S,2700);c.save();c.beginPath();c.rect(X(5)-700,-300,S,1856);c.clip();A.moose(c,X(5)-52,1365,TOW.back(inv(t,K.moose,K.moose+.28)),t,t>K.moose+.16&&(t<b(30.4)));c.restore();}}
function sceneProps(c,i,t){const x=X(i),k=t;
  if(i===0){A.table(c,x,TY,'#fff','#8a5630',['#fff','#e2293f']);A.pizza(c,x,TY-24,140,t-K.plop,t);if(t<K.plop)A.steam(c,x,TY-60,t);else{A.ananas(c,x,TY-84,1,.06*Math.exp(-(t-K.plop)*5)*Math.sin((t-K.plop)*34));}}
  if(i===1&&t>K.inb-9){const b0=A.bin(c,x,FL-6,0,t);if(t>=K.toss&&t<K.inb+.05){const q=cheeseAt(Math.min(t,K.inb));A.cheese(c,q[0],q[1],q[2],q[3],t);}b0.front();}
  if(i===2){A.table(c,x,TY,'#f7ead0','#6b3b22',['#fff','#8fb7e8']);const door=t<K.cup-.1?1:1-eio(inv(t,K.put,K.shut)),on=t>K.shut&&t<K.ding,m=0;c.save();c.translate(x,TY-8);c.scale(1.28,1.28);c.translate(-x,-TY+8);const mw=A.micro(c,x,TY-8,door,on,t,t>K.ding?1:0);const q=cupAt(t),in_=t>=K.put-.02;if(in_)A.cup(c,q[0]+(on?8*Math.sin(t*6):0),q[1]-14,.72,0,t);mw.front();c.restore();
    const u=t-K.ding;if(u>0&&u<.7){for(let j=0;j<9;j++){const a=-Math.PI*(j+.5)/9,r0=170+u*260,r1=r0+70*(1-u);A.ln(c,[[x+Math.cos(a)*r0,1390+Math.sin(a)*r0],[x+Math.cos(a)*r1,1390+Math.sin(a)*r1]],20*(1-u));A.ln(c,[[x+Math.cos(a)*r0,1390+Math.sin(a)*r0],[x+Math.cos(a)*r1,1390+Math.sin(a)*r1]],10*(1-u),'#ffe03a');}}}
  if(i===3){A.table(c,x,TY,'#8a5630','#3a1c12');A.sushi(c,x,TY-34,3,inv(t,K.tip+.18,K.bean),t);}
  if(i===5){A.table(c,x,TY,'#f3dcb8','#6b3b22',['#d8202f','#7a1018']);A.cakes(c,x,TY-14,(t-b(24.4))/.8,inv(t,K.mu0,K.mu1),t);}}
function sceneFront(c,i,t){const x=X(i);
  if(i===0){if(t>=K.drop&&t<K.plop){const k=inv(t,K.drop,K.plop);A.ananas(c,x+8,lerp(1160,TY-84,k*k),1,0);}splash(c,x,TY-50,t-K.plop,16,760,['#d8301f','#ffd65a','#e8412c']);}
  if(i===1){if(t<K.toss){const q=cheeseAt(t);A.cheese(c,q[0],q[1],q[2],q[3],t);}}
  if(i===2&&t<K.put-.02){const q=cupAt(t);A.cup(c,q[0],q[1]-10,q[2]*.86,1,t);}
  if(i===3){const u=t;if(u>K.tip+.08&&u<K.bean+.05){const cn=canAt(u),a=[cn[0]+Math.sin(cn[2])*76,cn[1]-Math.cos(cn[2])*76],e=[x-10,TY-70];const p=[];for(let j=0;j<=8;j++){const q=j/8;p.push([lerp(a[0],e[0],Math.sqrt(q))+5*Math.sin(j*2+u*40),lerp(a[1],e[1],q)]);}A.ln(c,p,62);A.ln(c,p,45,'#e0531f');for(let j=0;j<7;j++){const q=(j/7+u*3)%1,n=Math.floor(q*8),z=p[n];A.el(c,z[0]+10*Math.sin(j*4),z[1]+q*8,16,10,j%2?'#d98a4e':'#c8703a',5,j);}}splash(c,x-20,TY-80,(t-K.tip-.3),10,520,['#e0531f','#d98a4e']);}
  if(i===4){splash(c,x+82,1250,t-K.icein,14,620,['#ffc933','#fffdf4'],5);const u=t-K.burst;splash(c,x+88,1360,u,34,1150,['#ffc933','#fffdf4','#e8860f'],9);if(u>0&&u<.8)for(let j=0;j<12;j++){const a=-Math.PI*(.04+.92*j/11),v=900*(.6+.6*rnd(j)),X1=x+88+Math.cos(a)*v*u,Y1=1360+Math.sin(a)*v*u+1500*u*u;A.at(c,X1,Y1,u*14*(j%2?1:-1),1-u*.5,()=>{ANGBG.poly(c,[[-26,-18],[22,-28],[30,14],[-10,28]],'#d8efff',7);});}}
  if(i===5){if(t>b(24.4)&&t<b(25.85)){const y0=1262+4*Math.sin(t*9),q=[[X(5)+50,y0],[X(5)+36,y0+18],[X(5)+32,TY-168]];A.ln(c,q,27);A.ln(c,q,15,'#9c3d08');}
    if(t>K.mu0&&t<K.mu1){const q=X(5)-96+150*inv(t,K.mu0,K.mu1)+46;A.ln(c,[[q,1318],[q,TY-165]],24);A.ln(c,[[q,1318],[q,TY-165]],13,'#e8b800');}
    const u=t-K.drp;if(u>0&&u<1.3)A.wedge(c,X(5)+100,1130,clamp((1.3-u)*3)*.9,t,'rgba(255,210,40,.92)',30);}
  if(i===0&&t>K.shock-.1&&t<K.rage)A.wedge(c,60,1130,.85*clamp((K.rage-t)*7),t);
  if(i===2&&t>K.shut&&t<K.shut+.5)A.wedge(c,X(2)+80,1130,.85*clamp((K.shut+.5-t)*7),t);}
const near=(m,i,w=0)=>Math.abs(X(i)-m.x)<540/m.z+700+w;
function world(c,t){const m=cam(t),[sx,sy]=shk(t),bg=ANGBG.build();c.save();c.translate(W/2+sx,H/2+sy);c.scale(m.z,m.z);c.translate(-m.x,-m.y);
  for(let i=-1;i<8;i++){if(!near(m,i))continue;const q=(i+6)%6,ti=i<0?t+LOOP:i>5?t-LOOP:t,off=(i-q)*S;c.save();c.translate(off,0);c.drawImage(bg[q],X(q)-700,-200);sceneBack(c,q,ti);c.restore();}
  for(let i=-1;i<8;i++){if(!near(m,i))continue;const q=(i+6)%6,ti=i<0?t+LOOP:i>5?t-LOOP:t,off=(i-q)*S;c.save();c.translate(off,0);sceneProps(c,q,ti);c.restore();}
  // люди: виновник (сосед слева) и хозяин
  const people=[];for(let j=0;j<6;j++)for(const w of[-1,0,1]){const tt=t+w*LOOP,o=-w*6*S,lo=j===5?AR[4]-3:j===0?-3:GO[j-1]-1,hi=j===5?LOOP+AR[0]:AR[j+1>5?5:j+1]+.05;if(tt<lo||tt>hi)continue;const x=X0(j,tt)+o;if(Math.abs(x-m.x)>540/m.z+420)continue;people.push([j,tt,o]);}
  for(const[j,tt,o]of people.sort((a,b)=>b[0]-a[0])){c.save();c.translate(o,0);if(running(j,tt)){const x=X0(j,tt);for(let k=0;k<4;k++){const u=(tt*3+k/4)%1;A.el(c,x-110-u*170,FL-14-u*40,30*(1-u)+8,24*(1-u)+6,`rgba(255,245,225,${.85*(1-u)})`);}}MM[j].draw(c,tt);c.restore();}
  for(let i=-1;i<8;i++){if(!near(m,i))continue;const q=(i+6)%6,ti=i<0?t+LOOP:i>5?t-LOOP:t,off=(i-q)*S;c.save();c.translate(off,0);sceneFront(c,q,ti);c.restore();}
  c.restore();}
// ---------- надписи ----------
const NM=[['ITALY','#7dff9a'],['FRANCE','#8fc4ff'],['UNITED KINGDOM','#ffb3bd'],['JAPAN','#fff'],['GERMANY','#ffd23e'],['CANADA','#ff8a8f'],['ITALY','#7dff9a']],NT=[-1,...AR.slice(0,5).map(v=>v-.22),LOOP-.30];
function hud(c,t){let i=0;while(i<6&&t>=NT[i+1])i++;const u=t-NT[i],k=i?key(u,[[0,.5],[.10,1.16,eo],[.20,1]]):1;c.save();c.textAlign='center';c.lineJoin='round';const put=(s,y,sz,f,z)=>{c.save();c.translate(540,y);c.scale(z,z);c.font=`900 ${sz}px "Arial Black"`;c.lineWidth=sz*.26;c.strokeStyle=INK;c.strokeText(s,0,5);c.strokeText(s,0,0);c.fillStyle=f;c.fillText(s,0,0);c.restore();};put('NEVER DO THIS TO',236,68,'#fff',1);put(NM[i][0],366,NM[i][0].length>10?88:124,NM[i][1],k);c.restore();}
let m1;function draw(c,t){if(!m1){m1=mkc(W,H);ANGBG.build();}const v=Math.abs(cam(Math.min(LOOP,t+.008)).x-cam(Math.max(0,t-.008)).x)*cam(t).z,N=v>26?Math.min(6,Math.ceil(v/14)):1;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
  if(N===1)world(c,t);else{const x=m1.getContext('2d');for(let i=0;i<N;i++){x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;world(x,clamp(t+(i/(N-1)-.5)*.010,0,LOOP));c.globalAlpha=1/(i+1);c.drawImage(m1,0,0);}c.globalAlpha=1;}
  c.setTransform(1,0,0,1,0,0);for(const[a,q]of[[K.drp,'255,240,180'],[K.burst,'255,255,255'],[K.ding,'255,240,150']]){const u=t-a;if(u>=0&&u<.12){c.fillStyle=`rgba(${q},${.6*(1-u/.12)})`;c.fillRect(0,0,W,H);}}hud(c,t);}
return{draw,LOOP,cam,K,GO,AR,b,MM,X0};})();
