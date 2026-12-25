// Parashurama Avatar • The Son Who Brought His Mother Back. Leather puppets in a morning ashram.
// Shot times are written as word times in the voice take; r() shifts them by the lead-in and the added breaths.
const r=x=>x+LEAD+BREATHS.reduce((n,[c,g])=>n+(x>c-.03?g:0),0)
const u=(a,b,t=T)=>e(r(a),r(b),t), g8=(a,b,d=.6)=>gate(r(a),r(b),d)
const KY=(k,g=1296)=>g-398*k, SY=(k,g=1296)=>g-575*k     // neck height for a kneeling / standing figure on the ground line
// ---------- the ashram courtyard ----------
function yard(t,o={}){
 L(0,()=>{sky(o.dusk?[[0,'#f3cf9a'],[.35,'#fbe3bd'],[.6,'#fff1d8']]:[[0,'#f8dfb2'],[.3,'#fdebcb'],[.55,'#fff6e3']]);glow(o.sx??820,o.sy??430,560,.5,'255,236,170');sunDisc(o.sx??820,o.sy??430,62,.9)})
 L(.12,()=>{for(let i=0;i<4;i++)cloud(((i*430+t*8)%1800)-300,300+i*95,.7+.25*(i%2),'rgba(255,255,250,.7)')})
 L(.3,()=>{hills(960,'#dccaa0',90,.005,3,-1400,2600);hills(1010,'#c3c08a',50,.008,1,-1400,2600);if(!o.calm)birds(t,430,4,'#7a4a2a',.8)})
 L(.55,()=>{palm(1010,1090,.95,t,1);banyan(-10,1100,1.05,t);palm(150,1080,.7,t,2)})
 L(.8,()=>{if(o.hut!==0)ashram(o.hx??560,1120,1.02);tulsi(o.tx??925,1135,.9,t)})
 L(1,()=>{rect(-2000,1108,5000,3000,lg(1108,1900,[[0,'#ecca98'],[.35,'#dfb27a'],[1,'#c98f58']]));path('M-2000 1108 H3000',null,'#a8703c',4)
  for(let i=0;i<40;i++)el(-700+rnd(i)*2500,1130+rnd(i+40)*640,14+26*rnd(i+8),3+3*rnd(i+2),'rgba(140,84,40,.2)',null)
  if(o.rang!==0)rangoli(o.rx??540,1322,.86)
  o.fn&&o.fn()})
 if(o.petals!==0)petalsFall(t,o.petals??9,.8)
}
// ---------- 1 · the question ----------
const LIE={q:RENUKA,x:700,y:962,k:1,lean:-pi/2,pose:'stand',noshadow:1}
function mat1(){path('M120 1150 L1190 1150 L1290 1392 L20 1392Z','#c03a2b',ink,4);path('M150 1168 L1176 1168 L1262 1374 L62 1374Z',null,gold,7);for(let i=0;i<13;i++)petals(130+i*90,1384,.42,8,jade)}
function s1a(t){let op=e(.75,1.75,t),o={...LIE,open:op,noblink:op<1,lx:.5*e(1.6,2.2,t),ly:-.2,brow:-.08,smile:.15,arms:[{p:[60,300]},{p:[74,300],back:1}]}
 setCam(t,[[0,400,1185,1.95],[2.6,385,1165,2.15]])
 yard(t,{rang:0,fn:()=>{mat1();fig(o);glow(360,1130,300,.3*op,'255,246,210')}})}
const MA={q:RENUKA,x:372,k:1,pose:'kneel',ph:.4}, PU={q:PARASHU,x:664,k:1,face:-1,pose:'kneel',ph:2.2}
MA.y=PU.y=KY(1)
function s1b(t){setCam(t,[[r(1.8),690,850,2.15],[r(5.1),655,835,2.45]])
 yard(t,{fn:()=>{fig({...PU,x:680,open:.72+.1*sin(t*2),wet:.8,tears:e(r(1.9),r(2.6),t),brow:-.34,smile:-.75,lx:.1,ly:.6,tilt:.1+.02*sin(t*3.1),y:PU.y+3*sin(t*3.1),arms:[{p:[74,300]},{p:[96,304],back:1}]})}})}
function pair(t,o){ // the bookend two-shot: her hand on his cheek
 let hu=o.hand??1,P={...PU,...o.p},M={...MA,...o.m},ck=headPt(P,30,62),rest=wp(M,120,306)
 let w=[lerp(rest[0],ck[0],hu),lerp(rest[1],ck[1],hu)]
 M.arms=o.mArms||[{w,hand:lerp(.6,-1.2,hu)},{p:[96,312],back:1}]
 if(o.order=='pFront'){fig(M);fig(P)}else{fig(P);fig(M)}}
function s1c(t){let h=e(r(5.5),r(6.7),t)
 setCam(t,[[r(4.9),535,985,1.16],[r(8.6),530,960,1.34]])
 yard(t,{fn:()=>pair(t,{hand:h,m:{lean:.05*h,tilt:.02+.05*sin(t*1.4)*h,brow:-.26,smile:-.15,lx:.5,open:1},p:{lean:.05,open:.75,wet:.8,tears:1,brow:-.32,smile:-.6,ly:.4*(1-h),lx:.3*h,tilt:.09-.07*h}})})}
function s1d(t){let a=e(r(8.7),r(9.6),t)
 setCam(t,[[r(8.4),640,850,2],[r(12.5),625,850,2.5]])
 yard(t,{fn:()=>pair(t,{hand:1-.0*a,m:{brow:-.26,lx:.5,lean:.05},p:{lean:.05,open:.78-.36*a,wet:1,tears:1,brow:-.36,smile:-.55-.3*a,ly:.9*a,lx:.3-.9*a,tilt:.02+.16*a}})})}
// ---------- 2 · the river ----------
const POT={x:118,y:196,s:.42}
function river(t,o){
 L(0,()=>{sky([[0,'#f9dcae'],[.3,'#fde9c8'],[.55,'#fff4de']]);glow(730,450,620,.55,'255,232,160');sunDisc(730,450,78,.95)})
 L(.12,()=>{for(let i=0;i<4;i++)cloud(((i*430+t*10)%1800)-300,320+i*85,.75+.25*(i%2),'rgba(255,255,250,.75)')})
 L(.3,()=>{hills(840,'#d5cba4',110,.004,2,-1400,2600);hills(880,'#b3bd86',60,.008,5,-1400,2600);birds(t,420,5,'#7a4a2a',.8)})
 L(.5,()=>{for(let i=0;i<5;i++)palm(-60+i*290,905,.42+.1*(i%2),t,i)})
 L(.75,()=>{riverWater(890,t,'#a9d9d2','#3f97a2');for(let i=0;i<26;i++){let x=560+(rnd(i)-.5)*(120+i*20),y=910+i*12;el(x+10*sin(t*1.7+i),y,30+i*2,2.6,'rgba(255,240,190,.75)',null)}
  o.mid&&o.mid()
  for(let i=0;i<6;i++){lily(140+i*190+30*rnd(i),1070+60*rnd(i+4),.6,i);if(i%2)lotus(150+i*190+30*rnd(i),1066+60*rnd(i+4),.62,t)}})
 L(1,()=>{path('M-900 1240 Q-200 1180 300 1226 Q800 1270 2000 1204 L2000 2700 L-900 2700Z',lg(1200,1800,[[0,'#e8c793'],[1,'#c79660']]),ink,4)
  D(`M-900 ${1232+4*sin(t)} Q-200 ${1172+4*sin(t)} 300 ${1218+4*sin(t)} Q800 ${1262+4*sin(t)} 2000 ${1196+4*sin(t)}`,null,'rgba(255,255,248,.8)',7)
  o.fn&&o.fn()})
 petalsFall(t,o.petals??10,.8,['#f29bb0','#fff2bd','#f7ac23'])}
function gandharva(t,x,y,k){let wl=y+300*k+18,z=k/.5
 glow(x,y,330*z,.55,'255,238,170')
 c.save();c.beginPath();c.rect(-3000,-3000,7000,3000+wl);c.clip()
 puppet2(APSA[0],x-250*z,y+30,k*.86,1,t,0);puppet2(APSA[1],x+250*z,y+30,k*.86,-1,t,1.7)
 let old=P;P={skin:'#f2bd78',r:'#7b3f8c',j:'#13726a',hair:'#321a22',who:'-'};at(x,0,-1,0,1);king(0,y+4*sin(t*1.6),k,0,.35+.3*sin(t*1.8),.05*sin(t*1.8));pop();P=old
 for(let i=0;i<11;i++){let q=i/10;lotus(x+(-62+124*q)*z*.62,y+(34+118*sin(q*pi))*z*.5+4*sin(t*1.6),.3*z,t+i)}
 c.restore()
 for(let m of [-250,0,250])for(let i=0;i<4;i++){let v=(t*.35+i/4+m)%1;v=v<0?v+1:v;A(.8*(1-v),()=>el(x+m*z,wl+4,(56+120*v)*z,(8+17*v)*z,null,'#fffdf0',4))}
 for(let i=0;i<20;i++){let v=(t*.7+rnd(i))%1,q=i%2?-1:1;dot(x+q*(150+70*rnd(i+3)+40*v)*z,wl-(150*Math.sin(v*pi)*(.5+.5*rnd(i+6)))*z,3+3*rnd(i+1),'#f4fffb','#7dbdbb')}}
function puppet2(q,x,y,k,f,t,ph){let a=sin(t*2.2+ph);fig({q,x,y:y+6*sin(t*1.6+ph),k,face:f,ph,noshadow:1,smile:.9,tilt:.08*a,arms:[{p:[150,30+60*a],hand:-.7},{p:[170,-10-50*a],hand:-.9,back:1}]})}
function s2a(t){let w=e(r(12.2),r(15.7),t),x=-60+430*w,mv=t<r(15.4)
 setCam(t,[[r(12),470,960,1.0],[r(16),500,960,1.12]])
 river(t,{fn:()=>{reeds(860,1290,8,.8,t);fig({q:RENUKA,x,y:SY(.88,1330)+(mv?6*Math.abs(sin(t*6.4)):0),k:.88,walk:mv,smile:.35,ph:.4,lx:.3,pot:POT,arms:[{p:[172,214],hand:.5},{p:[70,240],back:1}]});reeds(20,1420,7,1,t)}})}
function s2b(t){setCam(t,[[r(15.5),560,930,1.08],[r(18.2),600,850,1.42]])
 river(t,{mid:()=>gandharva(t,650,800,.5),fn:()=>{fig({q:RENUKA,x:190,y:SY(.95,1420),k:.95,ph:.4,lx:.9,ly:-.1,open:1,brow:-.1,pot:POT,arms:[{p:[172,214],hand:.5},{p:[70,240],back:1}]});reeds(900,1390,8,.9,t)}})}
function s2c(t){let h=e(r(17.9),r(19),t),d=.05*sin(t*1.1)
 setCam(t,[[r(17.8),470,850,1.85],[r(20.5),500,900,2.05]])
 river(t,{petals:20,fn:()=>{glow(690,760,420,.5*h,'255,214,220')
  for(let i=0;i<8;i++){let a=t*.35+i*pi/4;A(.85*h,()=>lotus(740+150*cos(a),720+110*sin(a),.55+.15*sin(a),t+i))}
  fig({q:RENUKA,x:420,y:870,k:1,ph:.4,lx:.9,open:.86,brow:-.16,smile:.4*h,tilt:-.05+d,noshadow:1,pot:{x:150,y:190,s:.62},arms:[{p:[208,150],hand:.9},{p:[80,240],back:1}]})
  for(let i=0;i<9;i++){let v=(t*1.1+i/9)%1,s=i%2?1:-1;A(h,()=>el(570+s*(64+26*v),1012+190*v*v,7,15,'#bfe6e0','#5fa7ab',2))}
  A(h,()=>el(570,1014,72,13,'#c9ece6','#5fa7ab',3))}})}
function s2d(t){let l=1-.93*e(r(20.3),r(22.3),t)
 setCam(t,[[r(20.1),540,1090,1.35],[r(22.5),540,1080,1.62]])
 yard(t,{sx:560,sy:640-200*e(r(20.1),r(22.4),t),hut:0,rang:0,petals:4,fn:()=>{vedi(540,1290,1.05,t,l,.35+.65*(1-l));ghada(250,1262,.3);diya(820,1290,1,t,0);diya(905,1300,.8,t,1)}})}
// ---------- 3 · the order ----------
function s3a(t){let z=e(r(23.4),r(25),t)
 setCam(t,[[r(22.1),540,960,1.04],[r(23.3),540,960,1.08],[r(24.8),760,760,1.95],[r(26),775,750,2.1]])
 yard(t,{fn:()=>{ghada(420,1282,.3);fig({q:RENUKA,x:265,y:SY(.85),k:.85,ph:.4,brow:-.3,smile:-.4,ly:.7,open:.75,tilt:.12,arms:NAMASTE})
  fig({q:JAMA,x:800,y:SY(.87),k:.87,face:-1,ph:1.5,brow:.05+.3*z,open:1-.28*z,lx:.6,tilt:-.03,arms:[{p:[30,320]},{p:[120,210],back:1,hand:-.2}]})}})}
function s3b(t){let a=e(r(25.6),r(27),t),sh=.012*sin(t*23)*a
 setCam(t,[[r(25.5),760,900,1.25],[r(28),770,790,1.75]])
 yard(t,{calm:1,petals:3,sx:300,fn:()=>{let J={q:JAMA,x:780,y:SY(.87),k:.87,face:-1,ph:1.5,noblink:1,brow:.42*a,open:.95,lx:.7,tilt:-.05+sh,lean:.03*a,arms:[{p:[235,40],hand:.1},{p:[40,316],back:1}]}
  J.arms[0].p=[lerp(60,240,a),lerp(300,30,a)]
  ghost({...J,x:860,y:SY(1.25+.35*a,1190),k:1.25+.35*a},'#8a2f1c',.34*a);glow(780,560,460,.3*a,'240,110,50');fig(J)}})}
function s3c(t){let a=e(r(28.5),r(29.3),t)
 setCam(t,[[r(27.7),300,730,2],[r(29.8),300,740,2.35]])
 yard(t,{petals:3,calm:1,fn:()=>{fig({q:RENUKA,x:265,y:SY(.85),k:.85,ph:.4,noblink:1,brow:-.38,smile:-.7,open:1-.95*a,wet:.7,tears:a,tilt:.04+.1*a,arms:NAMASTE})}})}
function s3d(t){setCam(t,[[r(29.5),500,940,1.12],[r(32),520,940,1.0]])
 yard(t,{fn:()=>{BROS.forEach((q,i)=>{let b=e(r(30+i*.5),r(30.8+i*.5),t),mv=b>0&&b<1;fig({q,x:640-i*200-(70+20*i)*b,y:SY(.8,1290-i*8),k:.8-.02*i,ph:i*1.3,walk:mv,brow:-.32,smile:-.55,open:.9,ly:.5*b,tilt:.05+.1*b+.05*sin(t*7+i)*(b>0&&b<.99?1:0),arms:[{p:[lerp(60,130,b),lerp(310,130,b)],hand:-1.2*b+1.3*(1-b)},{p:[lerp(76,150,b),lerp(310,120,b)],back:1,hand:-1.2*b+1.3*(1-b)}]})})
  fig({q:JAMA,x:960,y:SY(.87),k:.87,face:-1,ph:1.5,brow:.42,lx:.6,arms:[{p:[240,30],hand:.1},{p:[40,316],back:1}]})}})}
function s3e(t){setCam(t,[[r(31.8),540,960,1.08],[r(34),540,900,1.28]])
 yard(t,{fn:()=>{fig({q:PARASHU,x:300,y:SY(.82),k:.82,ph:2.2,brow:-.22,smile:-.3,lx:.5,ly:-.2,tilt:-.04,arms:REST});fig({q:JAMA,x:790,y:SY(.87),k:.87,face:-1,ph:1.5,noblink:1,brow:.42,lx:.6,tilt:.02,arms:[{p:[238,60+6*sin(t*9)],hand:.15},{p:[40,316],back:1}]})}})}
function s3f(t){ // his mother, his brothers, his own face
 setCam(t,[[r(33.6),190,800,1.85],[r(34.7),210,790,1.9],[r(35.5),1010,820,1.5],[r(36),1040,820,1.5],[r(36.5),1040,820,1.62],[r(37),1040,820,1.65]])
 yard(t,{hx:560,tx:640,petals:4,fn:()=>{fig({q:RENUKA,x:190,y:SY(.85),k:.85,ph:.4,brow:-.36,smile:-.45,wet:.7,tears:1,open:.8,tilt:.08,arms:NAMASTE})
  BROS.forEach((q,i)=>fig({q,x:840+i*190,y:SY(.8,1290-i*6),k:.8,ph:i*1.3,brow:-.34,smile:-.5,face:-1,ly:.3,tilt:.05,arms:NAMASTE}))}})}
// ---------- 4 · one moment ----------
function s4a(t){let a=e(r(37),r(38.6),t)
 setCam(t,[[r(36.6),560,930,1.1],[r(40.6),620,840,1.36]])
 yard(t,{calm:1,sx:250,fn:()=>{let J={q:JAMA,x:760,y:SY(.9),k:.9,face:-1,ph:1.5,open:1-.95*a,noblink:1,brow:.12,tilt:-.02,arms:[{p:[158,34],hand:-1.35},{p:[90,220],back:1,hand:-.1}]},[hx,hy]=headPt(J,-10,-110)
  halo(hx,hy,235,t,a);fig(J);let [px,py]=wp(J,180,-20);glow(px,py,190,.8*a,'255,226,120')
  for(let i=0;i<14;i++){let v=(t*.3+rnd(i))%1;A(a*(1-v),()=>dot(px-40+80*rnd(i+3)+20*sin(t*2+i),py-240*v,4+3*rnd(i),'#ffe27a','#e08a1e'))}
  fig({q:PARASHU,x:290,y:KY(.86),k:.86,pose:'kneel',ph:2.2,brow:-.24,smile:-.35,lx:.5,ly:-.6,tilt:-.14,arms:NAMASTE})}})}
function s4b(t){let a=e(r(40.7),r(41.8),t)
 setCam(t,[[r(40.2),330,800,2.05],[r(42.4),325,800,2.5]])
 yard(t,{calm:1,petals:4,fn:()=>{fig({q:PARASHU,x:290,y:KY(.9),k:.9,pose:'kneel',ph:2.2,noblink:1,brow:-.4,smile:-.6,open:1-a,wet:1,tears:a,tilt:-.08+.2*a,arms:NAMASTE})}})}
function tipPot(t,k){ // k 0 upright … 1 on its side; the water follows
 let b=k<1?k*k:1
 puddle(690,1290,.92,o_w,t)
 at(300,1296,1,1.52*b);ghada(100*b*0,-224*.66,.66);pop()}
let o_w=0
function s4c(t){let k=unit((t-r(42.3))/.75),fall=e(r(42.85),r(45),t);o_w=fall
 setCam(t,[[r(42),420,1090,1.5],[r(43.4),520,1110,1.3],[r(45.8)+.8,560,1040,1.06]])
 yard(t,{calm:1,rang:0,petals:7*1,fn:()=>{tipPot(t,k)
  if(k>=.8)A(e(r(42.9),r(43.15),t)*(1-e(r(44.3),r(45.3),t)),()=>{let w=4*sin(t*8);
   D(`M496 1196 Q${566+w} 1192 ${640+w} 1262 Q660 1300 600 1306 Q540 1300 496 1284Z`,lg(1190,1306,[[0,'#e6f7f2'],[1,'#9fd0cb']]),'#4d8f95',3)
   for(let i=0;i<4;i++)D(`M504 ${1214+i*18} Q${556+w} ${1212+i*17} ${612-i*10+w} ${1268+i*8}`,null,'rgba(255,255,248,.85)',4)
   for(let i=0;i<8;i++){let v=(t*1.5+i/8)%1;el(610+60*rnd(i)+50*v,1262-46*sin(v*pi),5,6,'#e6f7f2','#5fa7ab',1.5)}})}})}
// ---------- 5 · the boon ----------
function s5a(t){let a=e(r(46),r(47.4),t)
 setCam(t,[[r(45.75),560,960,1.06],[r(49.8),610,890,1.32]])
 yard(t,{rang:0,fn:()=>{o_w=1;puddle(420,1290,.9,1,t)
  let J={q:JAMA,x:790,y:SY(.88),k:.88,face:-1,ph:1.5,brow:.2*(1-a)-.12*a,smile:.9*a,open:.95,lx:.5,ly:.4,tilt:.08*a,arms:[{p:[lerp(60,168,a),lerp(300,40,a)],hand:lerp(1.2,-1.2,a)},{p:[50,316],back:1}]},[hx,hy]=headPt(J,-10,-110)
  halo(hx,hy,205,t,.55*a);fig(J)
  fig({q:PARASHU,x:300,y:KY(.88),k:.88,pose:'kneel',ph:2.2,brow:-.36,smile:-.5,wet:.9,tears:1,open:.75,lx:.4,ly:-.4*a,tilt:.1-.2*a,arms:[{p:[80,300]},{p:[100,304],back:1}]})}})}
function medal(cx,cy,R,a,fn){if(a<=0)return;A(a,()=>{at(cx,cy,.9+.1*a);c.save();let p=new Path2D;p.arc(0,0,R,0,2*pi);c.clip(p);rect(-R,-R,2*R,2*R,lg(-R,R,[[0,'#fff6e0'],[1,'#f7dca6']]));fn();c.restore();el(0,0,R,R,null,ink,16);el(0,0,R,R,null,gold,10);for(let i=0;i<18;i++)petals(R*cos(i*pi/9),R*sin(i*pi/9),.48,8,i%2?jade:red);pop()})}
function family(t){c.scale(.9,.9);glow(0,-20,330,.5,'255,236,170')
 BROS.forEach((q,i)=>fig({q,x:-150+i*150-(i==1?0:0),y:40-(i==1?26:0),k:.42,face:i==2?-1:1,ph:i*1.3,smile:.9,tilt:.04*sin(t*1.5+i),noshadow:1}))
 fig({q:RENUKA,x:-10,y:104,k:.56,ph:.4,smile:.9,noshadow:1,tilt:.03*sin(t*1.3)})}
const PRAY={q:PARASHU,x:390,y:KY(.95),k:.95,pose:'kneel',ph:2.2}
function s5b(t){let m=e(r(50.6),r(51.7),t)
 setCam(t,[[r(49.3),440,900,1.4],[r(51.3),505,850,1.18],[r(53.8),510,850,1.2]])
 yard(t,{rang:0,petals:12,fn:()=>{puddle(540,1310,1.0,1,t);A(m,()=>el(540,1310,440,96,null,`rgba(255,238,160,${.5+.4*sin(t*3)})`,9))
  fig({...PRAY,x:350,brow:-.36,smile:-.1,wet:.9,tears:.9,open:.9,lx:.5,ly:-.6,tilt:-.14,arms:NAMASTE});medal(690,655,190,m,()=>family(t))}})}
function s5c(t){let d=e(r(53.9),r(55.4),t),b=e(r(55.2),r(56.2),t)
 setCam(t,[[r(53.4),510,850,1.2],[r(55),510,850,1.22],[r(57.2),400,900,1.9]])
 yard(t,{rang:0,petals:8,fn:()=>{puddle(540,1310,1.0,1,t)
  medal(690,655,190,1-d,()=>family(t))
  if(d>0&&d<1)for(let i=0;i<46;i++){let q=rnd(i)*2*pi,R=190*Math.sqrt(rnd(i+60)),v=d;A((1-v)*Math.min(1,v*5),()=>{at(690+R*cos(q)+(60+150*rnd(i+2))*v,655+R*sin(q)-(120+200*rnd(i+5))*v,1.1,i+3*v);path('M0 -14 Q14 0 0 16 Q-14 0 0 -14Z',['#e2563b','#f7ac23','#f29bb0'][i%3],ink,1.4);pop()})}
  let o={...PRAY,x:350,noblink:b>.2,brow:-.42,smile:-.8,wet:1,tears:1,open:.85-.85*b,ly:.6*b,lx:.3,tilt:-.1+.36*b,lean:.1*b+.008*sin(t*8)*b}
  let fc=headPt(o,58,-70);o.arms=[{w:[lerp(wp(o,112,128)[0],fc[0]+6,b),lerp(wp(o,112,128)[1],fc[1]+42,b)],hand:lerp(-1.15,-1.75,b)},{w:[lerp(wp(o,116,124)[0],fc[0]+24,b),lerp(wp(o,116,124)[1],fc[1]+46,b)],hand:lerp(-1.15,-1.7,b),back:1}]
  fig(o)}})}
// ---------- 6 · as if from sleep ----------
function s6a(t){let w=1-e(r(56.9),r(58.3),t),k=1-e(r(57.7),r(58.7),t);o_w=w
 setCam(t,[[r(56.7),540,1080,1.12],[r(59.3),430,1090,1.45]])
 yard(t,{rang:0,petals:14,fn:()=>{tipPot(t,k);A(e(r(58),r(58.7),t),()=>glow(330,1130,320,.6,'255,238,160'))
  for(let i=0;i<10;i++){let v=1-(t*.8+i/10)%1;A(w*(1-w)*4,()=>dot(380+260*v,1230-70*sin(v*pi),6,'#d8f0ea','#5fa7ab'))}}})}
function s6b(t){setCam(t,[[r(58.8),560,980,1.1],[r(61.4),540,950,1.0]])
 yard(t,{petals:12,fn:()=>{BROS.forEach((q,i)=>{let a=e(r(59+i*.25),r(59.9+i*.25),t),s=gate(r(59.7+i*.25),r(61.6+i*.2),.5);fig({q,x:210+i*320-(i==1?20:0),y:KY(.8,1290-(i==1?70:0)),k:.8,face:i==2?-1:1,pose:'kneel',ph:i*1.3,noblink:a<1,open:a,smile:.9*a,brow:-.06,lean:-.32*(1-a),tilt:.25*(1-a)-.12*s,arms:[{p:[lerp(70,96,s),lerp(300,-150,s)],hand:lerp(.8,-1.5,s),bend:s>.5?1:1},{p:[lerp(90,150,s),lerp(300,-120,s)],back:1,hand:lerp(.8,-1.2,s)}]})})
  butterfly(560+120*sin(t*.8),640+50*sin(t*1.7),1,t,'#e2563b');butterfly(300+90*cos(t*.9),720+40*sin(t*1.3),.8,t+2,'#f29bb0')}})}
function s6c(t){let l=e(r(61.4),r(62.2),t)
 setCam(t,[[r(60.9),400,850,1.8],[r(63.1),420,835,2.05]])
 yard(t,{petals:12,fn:()=>{fig({...MA,x:380,smile:.95,brow:-.1,open:.95,lx:.9*l,ly:-.3*l,tilt:-.1*l,arms:[{p:[80,304]},{p:[100,306],back:1}]});butterfly(600+40*sin(t*1.1),730+30*sin(t*2),1.1,t,'#f7ac23')}})}
function s6d(t){setCam(t,[[r(62.7),540,940,1.0],[r(65.4),610,900,1.38]])
 yard(t,{petals:8,fn:()=>{A(.9,()=>{BROS.forEach((q,i)=>fig({q,x:[95,225,480][i],y:SY(.56,1215),k:.56,face:i==2?-1:1,ph:i*1.3,smile:.95,tilt:.08*sin(t*3+i),arms:[{p:[120+14*sin(t*3+i),190],hand:-.3},{p:[60,316],back:1}]}));fig({q:RENUKA,x:350,y:SY(.62,1232),k:.62,ph:.4,smile:.95,tilt:.03*sin(t*2),arms:[{p:[130,180],hand:-.3},{p:[60,316],back:1}]})})
  rect(-900,-600,1500,2600,lg(0,0,[[0,'rgba(255,240,208,.42)'],[.75,'rgba(255,240,208,.36)'],[1,'rgba(255,240,208,0)']],-900,600))
  fig({q:PARASHU,x:800,y:KY(1.02,1330),k:1.02,pose:'kneel',ph:2.2,brow:-.4,smile:-.7,wet:1,tears:1,open:.72,ly:.6,lx:.1,tilt:.12+.01*sin(t*3),arms:[{p:[84,300]},{p:[104,304],back:1}]})}})}
// ---------- 7 · the answer ----------
function s7a(t){let h=e(r(65.7),r(66.9),t)
 setCam(t,[[r(65),535,985,1.16],[r(69.1),530,950,1.36]])
 yard(t,{petals:10,fn:()=>pair(t,{hand:h,m:{lean:.05*h,tilt:.02+.05*sin(t*1.4)*h,brow:-.26,smile:.05,lx:.5},p:{lean:.05,open:.75,wet:.9,tears:1,brow:-.34,smile:-.6,ly:.5*(1-h),lx:.3*h,tilt:.1-.08*h}})})}
function s7b(t){let w=gate(r(69.3),r(71),.6),s=e(r(70.5),r(71.6),t),o={...PU,lean:.05,brow:-.34+.16*s,smile:-.6+1.35*s,wet:1-.4*s,tears:1-e(r(69.8),r(70.4),t),lx:.4,tilt:.06-.08*s,open:.8-.55*w}
 setCam(t,[[r(68.8),630,840,2],[r(71.9),610,830,2.25]])
 let fc=headPt(o,44,-66);o.arms=[{p:[96,312],back:1},{w:[lerp(wp(o,90,300)[0],fc[0]-10+16*sin(t*6)*w,w),lerp(wp(o,90,300)[1],fc[1]+34,w)],hand:lerp(.8,-1.5,w)}]
 yard(t,{petals:10,fn:()=>{fig({...MA,lean:.02,brow:-.2,smile:.1,lx:.5,arms:[{p:[90,306]},{p:[100,308],back:1}]});fig(o)}})}
const E0=75.05,E1=76.3 // the embrace, in take time
function s7c(t){let h=e(r(71.5),r(72.3),t),E=e(r(E0),r(E1),t),f=e(r(E1)+.1,r(E1)+1.3,t),cl=e(r(E1)+1.5,r(E1)+2.3,t)
 setCam(t,[[r(71.4),530,930,1.42],[r(72.9),530,930,1.46],[r(74.8),530,930,1.5],[r(E1)+.2,500,800,1.45],[DUR,500,735,1.72]])
 let Pp={...PU,x:lerp(PU.x,560,E),y:PU.y-212*E,rise:212*E,lean:.05+.03*E,noblink:cl>0,brow:lerp(-.16,-.42,f),smile:lerp(.8,-.35,f),wet:.6+.4*f,tears:e(r(E1)+1.9,r(E1)+2.6,t),lx:.4*(1-E)+.1,ly:.6*f,open:lerp(.92,.7,f)*(1-cl),tilt:.2*E}
 let Mm={...MA,x:lerp(MA.x,372,E),lean:.05+.33*E,brow:-.16,smile:.1+.85*e(r(74),r(74.9),t),open:1-.97*E,noblink:E>.3,lx:.5,tilt:.02+.14*E}
 yard(t,{petals:10,fn:()=>{
  // she tucks her face against his chest; he looks out over her head
  let ck=headPt(Pp,30,62),bk=wp(Pp,-70,214),hold=[lerp(ck[0],bk[0],E),lerp(ck[1],bk[1],E)]
  let p0=wp(Pp,90,300),mb=wp(Mm,-118,-6),w=[lerp(lerp(p0[0],ck[0]-6,h),mb[0],E),lerp(lerp(p0[1],ck[1]+34,h),mb[1],E)]
  let m0=mat(Mm);c.save();c.transform(m0.a,m0.b,m0.c,m0.d,m0.e,m0.f);armX(Mm,{p:[lerp(96,190,E),lerp(312,120,E)],back:1});c.restore() // her far arm goes behind him
  fig({...Pp,arms:[{p:[lerp(96,150,E),lerp(312,230,E)],back:1}]});fig({...Mm,arms:[{w:hold,hand:lerp(-1.2,-.2,E)}]})
  let m=mat(Pp);c.save();c.transform(m.a,m.b,m.c,m.d,m.e,m.f);armX(Pp,{w,hand:lerp(-1.1,.75,E)});c.restore()}})}
// ---------- sequencing: every shot dissolves softly into the next ----------
const SC=[[0,s1a],[r(1.95),s1b],[r(5.05),s1c],[r(8.5),s1d],[r(12.36),s2a],[r(15.75),s2b],[r(18),s2c],[r(20.35),s2d],[r(22.28),s3a],[r(25.65),s3b],[r(27.85),s3c],[r(29.65),s3d],[r(31.97),s3e],[r(33.8),s3f],[r(36.78),s4a],[r(40.38),s4b],[r(42.13),s4c],[r(45.8),s5a],[r(49.5),s5b],[r(53.65),s5c],[r(57),s6a],[r(59.05),s6b],[r(61.15),s6c],[r(62.93),s6d],[r(65.25),s7a],[r(69),s7b],[r(71.6),s7c]]
const FADE=.36
let buf=document.createElement('canvas'),bc=buf.getContext('2d',{alpha:false})
function stage(t){
 let i=Math.max(0,SC.findLastIndex(s=>t>=s[0]));c.save();SC[i][1](t);c.restore()
 let n=SC[i+1]
 if(n&&t>n[0]-FADE){
  if(buf.width!=cv.width){buf.width=cv.width;buf.height=cv.height}
  let main=c,tr=main.getTransform();c=bc;c.setTransform(tr);c.lineJoin=c.lineCap='round';c.save();n[1](t);c.restore();c=main
  c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=e(n[0]-FADE,n[0]);c.drawImage(buf,0,0);c.restore()}
}
let fabric=document.createElement('canvas');fabric.width=W;fabric.height=H
{let g=fabric.getContext('2d'),im=g.createImageData(W,H),seed=5
for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 let k=4*(i+j*W);seed=seed*16807%2147483647
 im.data.set([70,30,8,seed%28+4*sin(i*1.45+.5*sin(.03*j))+5*sin(j*1.9+.3*sin(i*.07))+3*sin(j*.03)*sin(i*.024)],k)}
g.putImageData(im,0,0)}
const HEADS=[[0,'WHY IS HE CRYING?'],[r(12.36),'EARLIER'],[r(22.28),'THE ORDER'],[r(36.78),'HE OBEYED'],[r(45.8),'THE BOON'],[r(57),'AS IF FROM SLEEP'],[r(62.93),'HE REMEMBERED']]
function lettering(){
 let i=HEADS.findLastIndex(h=>T>=h[0]),[t0,label]=HEADS[i],hold=i==6?2.1:3.6
 c.textAlign='center';c.textBaseline='middle'
 at(540,385);c.globalAlpha=e(t0+hold+.7,t0+hold)*(i?e(t0+.2,t0+.6):1)
 c.font='700 49px Jost';let w=c.measureText(label).width/2+49
 rect(-w,-43,2*w,86,red);rect(-w,-39,2*w,3,gold);rect(-w,35,2*w,3,gold)
 petals(-w,0,1.08);petals(w,0,1.08);c.fillStyle=light;c.fillText(label,0,2);pop()
 let card=cues.find(a=>T>=a.start&&T<a.end);if(!card)return
 at(522,1433+7*(1-e(card.start,card.start+.22)));c.globalAlpha=Math.min(e(card.start-.02,card.start+.12),e(card.end+.01,card.end-.18))
 c.font='700 52px Jost'
 let lines=[[]],bold=false
 for(let word of card.text.split(' ')){
  let b=word.includes('**')&&!bold||bold,n=(word.match(/\*\*/g)||[]).length
  if(n==1)bold=!bold
  let str=word.replaceAll('**',''),width=c.measureText(str+' ').width
  if(lines.at(-1).reduce((n,v)=>n+v.width,0)+width>790)lines.push([])
  lines.at(-1).push({str,width,b})}
 let h=lines.length*32+23,p=new Path2D();p.roundRect(-443,-h,886,h*2,23);paint(p,black,gold,6)
 for(let x of [-409,409])petals(x,0,.68)
 lines.forEach((line,j)=>{let x=-(line.reduce((n,v)=>n+v.width,0)-c.measureText(' ').width)/2;c.textAlign='left'
  for(let v of line){c.fillStyle=v.b?'#ffbf42':'#fff6de';c.fillText(v.str,x,2+63*(j-(lines.length-1)/2));x+=v.width}})
 pop()}
window.render=t=>{
 T=t;c.setTransform(cv.width/W,0,0,cv.height/H,0,0);c.lineJoin=c.lineCap='round'
 stage(t);c.drawImage(fabric,0,0,W,H)
 let v=c.createRadialGradient(540,960,700,540,960,1250);v.addColorStop(0,'rgba(60,24,6,0)');v.addColorStop(1,'rgba(60,24,6,.2)');rect(0,0,W,H,v)
 rect(0,0,W,H,'rgba(250,236,206,'+(.75*e(DUR-.7,DUR))+')')
 lettering()}
window.DUR=DUR;window.FPS=60;window.EV=[]
document.fonts.load('700 52px Jost').then(()=>{render(0);window.READY=true})
