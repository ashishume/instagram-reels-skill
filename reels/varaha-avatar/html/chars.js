// Varaha reel: the characters and props that are new to this film. Every figure is built from drawn curves
// and jointed parts (no stand-in circles or boxes), in the leather-puppet look of lib.js.
function catmull(pts){let p=new Path2D;p.moveTo(...pts[0])
 for(let i=0;i<pts.length-1;i++){let a=pts[i-1]||pts[i],b=pts[i],d=pts[i+1],e2=pts[i+2]||d
  p.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e2[0]-b[0])/6,d[1]-(e2[1]-b[1])/6,d[0],d[1])}return p}
function puppet(Q,x,y,k,o={}){let piv=y+560*k,f=o.face||1
 c.save();if(f<0){c.translate(x,0);c.scale(-1,1);c.translate(-x,0)}
 c.translate(x,piv);c.rotate(o.lean||0);c.translate(-x,-piv)
 let old=P;P=Q;king(x,y,k,o.pray||0,o.offer||0,o.tilt||0);P=old;c.restore()}
// where a puppet's hand is, after lean and facing. x0,a,b as in armAB; default is the front arm
function handAt(x,y,k,o={},arm){let [a,b]=arm?arm.slice(1):armAng(o.pray||0,o.offer||0,false),x0=arm?arm[0]:-58
 let hx=x+k*(x0+152*cos(a)+185*cos(b)),hy=y+k*(85+152*sin(a)+185*sin(b)),piv=y+560*k,l=o.lean||0
 let dx=hx-x,dy=hy-piv,rx=x+dx*cos(l)-dy*sin(l),ry=piv+dx*sin(l)+dy*cos(l)
 return [(o.face||1)<0?2*x-rx:rx,ry,(o.face||1)<0?pi-(b+l):b+l]}
function rays(wy,t,a){A(a,()=>{for(let i=0;i<7;i++){let x=80+i*160+40*sin(t*.3+i);poly([[x-30,wy],[x+30,wy],[x+140+60*sin(i),wy+1500],[x-10,wy+1500]],'rgba(255,248,214,.2)',null)}})}
function bubbles(x0,y0,w,h,t,n=18){for(let i=0;i<n;i++){let v=(t*.12*(1+rnd(i))+rnd(i+30))%1;el(x0+rnd(i)*w+12*sin(t*2+i),y0+h*(1-v),4+5*rnd(i+5),4+5*rnd(i+5),'rgba(255,255,250,.5)','rgba(90,150,140,.55)',1.5)}}
function tree(x,y,s){at(x,y,s);path('M-4 2 L-4 -16 L4 -16 L4 2Z','#6b3a1c',null);path('M0 -74 L-26 -10 L26 -10Z','#3f8a4a',ink,2);path('M0 -96 L-18 -50 L18 -50Z','#5fa455',ink,2);pop()}

// ---------------- Varaha: the boar ----------------
const BO={body:'#66779a',dark:'#4a5777',light:'#93a3c0',crest:'#2c3550',snout:'#3a4460'}
const SPINE=[[-400,-356],[-330,-404],[-240,-424],[-140,-438],[-40,-462],[60,-492],[150,-516],[230,-512],[290,-474]]
// head in its own frame: neck pivot at 0,0, facing right. jaw 0..1 opens the mouth
function boarHead(jaw=0,ear=0,crown=false){
 at(-20,-118,1,-.28+ear);path('M-6 4 Q-40 -86 6 -136 Q44 -84 32 4Z',BO.dark,ink,3);path('M8 -14 Q2 -76 10 -112',null,'#a9b4cc',5);pop()
 at(26,66,1,.34*jaw);path('M-12 -8 C60 18 150 32 222 28 Q238 42 222 58 C140 72 58 62 -8 34Z',BO.dark,ink,3)
 if(jaw>.04)path('M30 8 C96 24 160 30 212 30',null,'#7a2a2a',8*jaw);pop()
 path('M-64 -96 C-4 -150 108 -124 190 -52 L250 -2 Q284 28 272 78 L254 96 C180 106 90 98 18 80 C-44 64 -86 10 -64 -96Z',lg(-130,100,[[0,BO.light],[.5,BO.body],[1,BO.dark]]),ink,4)
 path('M70 -86 Q170 -36 242 18',null,'rgba(255,255,255,.22)',7)
 for(let i=0;i<3;i++)path(`M${150+i*24} ${-26+i*14} q9 15 0 30`,null,BO.dark,3)
 el(270,46,14,33,BO.snout,ink,3,-.15);el(267,34,4,8,ink,null);el(272,60,4,8,ink,null)
 path('M198 66 C246 60 264 4 238 -46 C252 6 232 46 184 52Z','#fffaf0',ink,3);path('M206 56 C232 46 244 18 238 -10',null,'#e9e0c8',3)
 eye(108,-60,.78,1,.4);path('M76 -84 Q110 -102 142 -80',null,ink,5)
 path('M150 -64 Q156 -40 148 -24 Q140 -40 146 -64',null,'#fffaf0',5);path('M148 -58 L148 -34',null,'#c9302c',4)
 path('M-4 -132 Q50 -150 104 -118 L108 -100 Q54 -126 2 -112Z',gold,ink,2.5);for(let i=0;i<5;i++)dot(10+i*22,-124-6*sin(i*.7),4,i%2?red:jade,null);petals(54,-134,.5)
 if(crown){path('M-50 -120 Q-30 -200 0 -250 Q20 -290 26 -320 Q40 -286 54 -250 Q80 -190 96 -118Z',gold,ink,3)
  for(let i=0;i<3;i++){at(22,-262+40*i,(.32+.16*i),0,.7);path('M-100 12 Q0 -60 100 12 L100 30 Q0 -14 -100 30Z',i%2?jade:red,ink,2);pop()}
  at(26,-306,.55);path('M0 -59 Q43 -12 0 4 Q-43 -12 0 -59Z',red,ink,2);dot(0,-22,10,gold);pop();petals(18,-160,.9)}
}
function hoofLeg(hx,hy,a,b,far,back){at(hx,hy,1,a)
 let col=far?BO.dark:BO.body
 path(back?'M-66 -76 Q-78 36 -24 90 L22 90 Q56 26 54 -76Z':'M-40 -50 Q-48 40 -20 90 L20 90 Q38 34 36 -50Z',col,ink,4)
 if(!far)path(back?'M-44 -10 Q-48 46 -16 80':'M-22 0 Q-26 46 -10 80',null,'rgba(255,255,255,.16)',6)
 at(0,84,1,b);path('M-20 -6 Q-21 40 -15 78 L15 78 Q20 40 20 -6Z',col,ink,3.5)
 el(0,48,20,8,gold,ink,2);path('M-20 74 L-25 106 L-2 104 L2 92 L7 104 L27 106 L18 74Z',BO.crest,ink,3);pop();pop()}
// a full boar standing on y, facing right (f=-1 faces left). o: walk 0..1, ph gait phase, jaw, nod, ear, glow
function boar(x,y,k,o={}){let w=o.walk||0,ph=o.ph??T*6,bob=-10*w*Math.abs(sin(ph)),f=o.f||1
 at(x,y+bob*k,k*f,0,k);c.rotate(f*(o.r||0))
 if(o.glow)glow(60,-280,700,o.glow)
 let sw=(p,s)=>.38*w*sin(p)*s,kn=(p,s)=>w*.62*Math.max(0,sin(p+1.3))*s
 hoofLeg(196,-198,sw(ph+pi,1)-.02,kn(ph+pi,1),true,false);hoofLeg(-322,-212,sw(ph,1),-kn(ph,1),true,true)
 hoofLeg(140,-194,sw(ph,1),kn(ph,1),false,false);hoofLeg(-372,-206,sw(ph+pi,1),-kn(ph+pi,1),false,true)
 at(-418,-330,1,.22*sin(T*3.3)+.1);let tl='M0 0 C-44 -6 -64 34 -42 52 C-26 64 -52 84 -66 72';path(tl,null,ink,12);path(tl,null,BO.dark,7);at(-66,72,1,.3*sin(T*4));path('M0 0 Q-24 10 -30 30 Q-6 26 6 6Z',BO.crest,ink,2);pop();pop()
 // bristles along the spine
 for(let i=0;i<SPINE.length-1;i++){let [a1,b1]=SPINE[i],[a2,b2]=SPINE[i+1],l=Math.hypot(a2-a1,b2-b1),dx=(a2-a1)/l,dy=(b2-b1)/l
  for(let j=0;j<3;j++){let u=j/3,px=a1+(a2-a1)*u,py=b1+(b2-b1)*u,h=(30+20*((i*3+j)%2))*(1+.06*sin(T*2+i+j))
   poly([[px-17*dx,py-17*dy],[px+h*dy-12*dx,py-h*dx-12*dy],[px+17*dx,py+17*dy]],BO.crest,ink,2.5)}}
 const body='M-410 -262 C-472 -342 -414 -432 -282 -428 C-150 -428 -8 -472 112 -508 C214 -532 304 -470 324 -380 L332 -250 C302 -178 222 -170 160 -176 C60 -160 -60 -166 -150 -180 C-262 -186 -362 -192 -410 -262Z'
 path(body,lg(-520,-170,[[0,BO.light],[.45,BO.body],[1,BO.dark]]),ink,5)
 c.save();c.clip(paths.get(body))
 path('M-420 -232 C-300 -214 -100 -206 40 -214 C160 -222 260 -230 340 -260 L340 -160 L-420 -160Z','rgba(255,255,255,.14)',null)
 for(let j=0;j<4;j++)for(let i=0;i<12;i++){let px=-360+i*58+(j%2)*29,py=-400+j*46+(i>7?-(i-7)*16:0);dot(px,py,3.2,'rgba(230,236,250,.55)',null)}
 path('M-300 -330 C-200 -360 -60 -380 60 -420',null,'rgba(255,255,255,.18)',10)
 c.restore()
 path('M90 -380 Q150 -300 140 -190',null,BO.dark,4);path('M-300 -400 Q-420 -330 -360 -200',null,BO.dark,4)
 // forest garland around the neck
 let G=[[224,-500],[214,-430],[228,-350],[262,-280],[306,-236],[348,-226]]
 paint(catmull(G),null,'#2e6a3a',7)
 for(let i=0;i<14;i++){let u=i/13,s=Math.min(G.length-1.001,u*(G.length-1)),q=Math.floor(s),r=s-q,px=G[q][0]+(G[q+1][0]-G[q][0])*r,py=G[q][1]+(G[q+1][1]-G[q][1])*r
  at(px,py,1,i*1.1);path('M0 0 Q12 -22 0 -40 Q-12 -22 0 0Z',i%2?'#3f8a4a':'#5fa455',ink,1.5);pop();if(i%3==1)petals(px+6,py,.36,8,i%2?red:'#f29bb0')}
 at(306,-372,1,(o.nod||0)+.025*sin(T*1.2));boarHead(o.jaw||0,o.ear||0);pop()
 pop()}
function boarSnout(x,y,k,f=1){return [x+f*k*(306+270),y+k*(-372+46)]}

// ---------------- Brahma ----------------
const BR={skin:'#e58f4c',skin2:'#c97038',beard:'#fbf6ea',robe:'#f4b63a',cloth:'#c9302c'}
function seg(len,w0,w1,col){path(`M0 ${-w0} Q${len*.5} ${-w0*1.12} ${len} ${-w1} L${len} ${w1} Q${len*.5} ${w0*1.12} 0 ${w0}Z`,col,ink,3)}
function palm(col=BR.skin){path('M-6 -18 Q16 -26 34 -21 L66 -23 Q74 -17 64 -12 L44 -10 L70 -6 Q77 0 68 4 L44 4 L66 10 Q71 17 61 19 L38 17 Q20 26 -6 18Z',col,ink,2.5);path('M30 -2 Q38 -12 34 -20',null,'rgba(120,50,20,.35)',2)}
function limb(x,y,a,b,L1,L2,col,hand){at(x,y,1,a);seg(L1,27,21,col);el(L1*.56,0,8,27,gold,ink,2);at(L1,0,1,b-a);el(0,0,22,22,col,null);seg(L2,21,16,col)
 for(let q of [L2*.7,L2*.8])el(q,0,6,18,q>L2*.75?red:gold,ink,1.5);at(L2,0,1,0);hand&&hand();pop();pop();pop()}
const BARMS={bless:[-100,-342,1.95,-1.74],pot:[-92,-356,-2.45,-1.62],palm:[100,-342,1.2,2.96],veda:[92,-356,-.7,-1.55]}
function brahmaPalm(x,y,k){let [x0,y0,a,b]=BARMS.palm;return [x+k*(x0+150*cos(a)+136*cos(b)+30*cos(b)),y+k*(y0+150*sin(a)+136*sin(b)+30*sin(b)-16)]}
function kamandalu(){at(40,0,1,1.6);path('M-30 -40 Q-50 10 -26 40 L26 40 Q50 10 30 -40Z','#c98a2a',ink,3);path('M-30 -40 Q0 -70 30 -40',null,ink,6);path('M26 -10 Q60 -20 66 -54',null,'#c98a2a',8);pop()}
function vedas(){at(30,0,1,1.57);path('M-56 -16 L56 -16 Q64 0 56 16 L-56 16 Q-64 0 -56 -16Z','#f1d9a0',ink,3);for(let i=-2;i<=2;i++)path(`M${i*20} -16 L${i*20} 16`,null,'rgba(120,70,20,.4)',2);path('M-6 -18 L-6 18 M6 -18 L6 18',null,red,4);pop()}
function frontFace(o){let mo=role=='Brahma'?mouth:0,sh=o.shut||0
 path('M-64 -470 C-68 -540 -38 -574 0 -574 C38 -574 68 -540 64 -470 L58 -420 C46 -386 22 -372 0 -370 C-22 -372 -46 -386 -58 -420Z',BR.skin,ink,4)
 for(let s of [-1,1]){el(s*66,-478,12,26,BR.skin,ink,3);at(s*68,-456,1,.25*sin(T*2.3+s));el(0,16,9,15,gold,ink,2);dot(0,32,5,light,ink);pop()}
 let bl=(1-.95*Math.pow(Math.max(0,cos(1.31*T+.7)),180))*(1-sh)
 for(let s of [-1,1]){at(s*27,-494,1,0,Math.max(.05,bl));path('M-21 0 Q0 -14 21 0 Q0 11 -21 0Z',light,ink,2.5);dot(s*-2+(o.gaze||0)*6,0,7,black);dot(s*-2+(o.gaze||0)*6-2,-3,2.2,'#fffade');pop()
  if(sh>.5)path(`M${s*27-21} -494 Q${s*27} -486 ${s*27+21} -494`,null,ink,3.5)
  path(`M${s*8} -514 Q${s*28} ${-528-(o.brow||0)*8} ${s*50} -514`,null,'#e8e2d6',5)}
 path('M0 -500 L-8 -452 Q0 -444 8 -452',null,BR.skin2,3)
 path('M-7 -544 Q-9 -520 0 -510 Q9 -520 7 -544',null,'#fffaf0',4);path('M0 -540 L0 -516',null,red,3)
 path('M-60 -452 C-76 -380 -58 -298 0 -258 C58 -298 76 -380 60 -452 C48 -424 30 -414 0 -416 C-30 -414 -48 -424 -60 -452Z',BR.beard,ink,3)
 for(let i=-2;i<=2;i++)path(`M${i*18} -410 Q${i*22+6*sin(T+i)} -350 ${i*12} ${-290+Math.abs(i)*12}`,null,'rgba(150,130,110,.45)',2.5)
 el(0,-428,11,2+9*mo,'#7a2a24',ink,2)
 path('M-40 -436 Q-16 -452 0 -440 Q16 -452 40 -436 Q50 -428 54 -440 Q34 -420 0 -432 Q-34 -420 -54 -440 Q-50 -428 -40 -436Z',BR.beard,ink,2)
 path('M-66 -520 Q-60 -566 0 -570 Q60 -566 66 -520 L60 -540 Q0 -556 -60 -540Z','#e8e2d6',ink,2)
 path('M-60 -550 L-52 -650 Q0 -712 52 -650 L60 -550Z',gold,ink,3)
 for(let i=0;i<3;i++){let yy=-570-i*36,w=58-i*9;path(`M${-w} ${yy} Q0 ${yy-22} ${w} ${yy} L${w} ${yy-12} Q0 ${yy-34} ${-w} ${yy-12}Z`,i%2?jade:red,ink,2);for(let q=-3;q<=3;q++)dot(q*w/3.5,yy-10-(9-q*q)*1.2,3.5,light,null)}
 at(0,-690,.8);path('M0 -59 Q43 -12 0 4 Q-43 -12 0 -59Z',red,ink,2);dot(0,-22,9,gold);pop()
 path('M-64 -552 Q0 -574 64 -552 L64 -536 Q0 -558 -64 -536Z',red,ink,2);for(let i=0;i<9;i++)dot(-56+i*14,-552-sin(i*pi/8)*10,4,gold,null)}
// four-headed Brahma seated (origin: centre of the seat). o: shut, look, gaze, bless, brow, lean
function brahma(x,y,k,o={}){at(x,y,k,o.lean||0)
 A(.9,()=>{at(0,-480,1,T*.04);for(let i=0;i<24;i++){c.rotate(pi/12);path('M-16 -186 Q0 -232 16 -186Z',gold,null)}pop();el(0,-480,190,190,'rgba(255,214,120,.55)',gold,6);el(0,-480,150,150,null,'rgba(201,48,44,.5)',4)})
 let tk=role=='Brahma'?.12*sin(T*3.1):0
 limb(...BARMS.pot.slice(0,2),BARMS.pot[2],BARMS.pot[3]+tk*.3,150,136,BR.skin2,()=>{palm(BR.skin2);kamandalu()})
 limb(...BARMS.veda.slice(0,2),BARMS.veda[2],BARMS.veda[3]-tk*.3,150,136,BR.skin2,()=>{palm(BR.skin2);vedas()})
 // side heads, then the fourth (only its crown shows behind)
 let SQ={skin:BR.skin2,r:red,j:jade,hair:'#ece6da',who:'-',style:'crown',beard:'long',shut:o.shut||0}
 for(let s of [-1,1]){let old=P;P=SQ;at(s*112,-450,.58*s,(o.look||0)*.2*s,.58);head();pop();P=old}
 // body
 path('M-252 -8 C-262 -82 -160 -112 -60 -98 L60 -98 C160 -112 262 -82 252 -8 C170 26 -170 26 -252 -8Z',BR.robe,ink,5)
 path('M-244 -20 C-160 6 160 6 244 -20',null,red,10);trim(-200,-4,21,20,4)
 for(let s of [-1,1]){path(`M${s*40} -60 Q${s*110} -96 ${s*170} -70 Q${s*130} -50 ${s*40} -60Z`,BR.skin,ink,3);path(`M${s*150} -76 Q${s*140} -64 ${s*150} -58`,null,'#c9302c',4)}
 path('M-120 -98 C-134 -222 -122 -330 -86 -374 L86 -374 C122 -330 134 -222 120 -98Z',lg(-374,-98,[[0,BR.skin],[1,BR.skin2]]),ink,4)
 path('M-92 -370 Q-40 -260 70 -100 L110 -104 Q20 -250 -60 -374Z',BR.cloth,ink,3);path('M-82 -360 Q-20 -240 84 -110',null,gold,4)
 path('M-60 -370 Q-10 -250 100 -140',null,'#fffaf0',3)
 for(let j=0;j<2;j++)for(let i=0;i<13;i++)dot(-60+i*10,-352+j*20+sin(i*pi/12)*(40+j*14),5,j?gold:'#8a4a22',ink)
 limb(...BARMS.bless.slice(0,2),BARMS.bless[2]+tk*.4,BARMS.bless[3]+tk+(o.bless||0)*.2,150,136,BR.skin,()=>palm())
 limb(...BARMS.palm.slice(0,2),BARMS.palm[2],BARMS.palm[3],150,136,BR.skin,()=>{at(30,-6,1,0,-1);palm();pop()})
 at(0,0,1,role=='Brahma'?.02*sin(T*3.4):0);frontFace(o);pop()
 pop()}
// a big lotus. part: 'back' petals behind the sitter, 'front' petals before
function bigLotus(x,y,k,part,t=T){at(x,y,k)
 const pet='M0 0 Q-62 -120 0 -270 Q62 -120 0 0Z'
 if(part=='back'){path('M-20 60 Q-30 400 10 900 L40 900 Q10 400 20 60Z','#3f8a4a',ink,3)
  el(0,60,380,70,'#3f8a4a',ink,4);el(0,52,340,52,'#5fa455',null)
  for(let i=0;i<11;i++){let r=-1.45+i*.29;at(0,20,1,r,.95);path(pet,lg(-270,0,[[0,'#fbd3dc'],[1,'#e8708c']]),ink,3);path('M0 -20 Q-6 -140 0 -240',null,'rgba(255,255,255,.5)',3);pop()}}
 else for(let i=0;i<9;i++){let r=-1.3+i*.325;at(0,64,.85,r,.62);path(pet,lg(-270,0,[[0,'#ffe3ea'],[1,'#ef7f9a']]),ink,3);path('M0 -20 Q-6 -140 0 -240',null,'rgba(255,255,255,.55)',3);pop()}
 pop()}

// ---------------- Bhudevi and the land ----------------
const BHU={skin:'#f0a060',r:'#c9302c',j:'#2f8a4a',hair:'#2a1a14',who:'-',style:'fem'}
function devi(x,y,k,o={}){let old=P;P=Object.assign({},BHU,{fear:o.fear});at(x,y,k)
 let pr=o.pray||0
 at(0,-312,.48);armAB(-20,...armAng(pr,0,true));pop()
 path('M-104 0 C-116 -44 -92 -98 -44 -112 L34 -112 C64 -100 74 -74 124 -66 C176 -58 186 -14 164 0 C90 12 -40 12 -104 0Z','#2f8a4a',ink,4)
 for(let i=0;i<5;i++)path(`M${-60+i*36} -100 Q${-56+i*36} -50 ${-64+i*36} 4`,null,'rgba(20,70,40,.45)',3)
 path('M-98 -4 C-30 10 100 10 160 -4',null,gold,9);trim(-88,6,14,18,3.5);path('M124 -66 Q150 -40 156 -4',null,'rgba(20,70,40,.45)',3)
 path('M-44 -110 C-58 -150 -62 -204 -48 -238 Q-32 -264 0 -268 L28 -266 Q50 -252 52 -222 C56 -182 46 -142 40 -110Z',BHU.skin,ink,3)
 path('M-50 -232 Q0 -216 50 -232 L50 -196 Q0 -184 -54 -198Z',red,ink,2)
 path('M32 -266 Q-8 -200 -62 -114 L-32 -108 Q8 -190 54 -252Z','#3fa060',ink,2);path('M-58 -118 L-34 -112',null,gold,5)
 for(let i=0;i<9;i++)dot(-26+i*6.5,-244+sin(i*pi/8)*16,3.6,gold,ink)
 at(6,-302,.6);head();pop()
 at(0,-312,.48);let [fa,fb]=armAng(pr,o.offer||0,false);armAB(-40,fa,fb)
 if(o.lotus)lotus(-40+152*cos(fa)+185*cos(fb),75+152*sin(fa)+185*sin(fb),1.8,T);pop()
 pop();P=old}
function landDisc(x,y,k,t,o={}){at(x,y,k)
 path('M-300 0 Q-298 46 -250 70 Q0 132 250 70 Q298 46 300 0Z','#a8683a',ink,4)
 for(let j=1;j<4;j++)path(`M${-296+j*8} ${j*14} Q0 ${60+j*22} ${296-j*8} ${j*14}`,null,'rgba(70,35,15,.35)',3)
 for(let i=0;i<8;i++)path(`M${-220+i*60} ${80+10*sin(i)} q6 ${14+8*rnd(i)} -2 ${26+8*rnd(i)}`,null,'#7a4a26',4)
 let top=new Path2D;top.ellipse(0,0,300,80,0,0,2*pi);paint(top,lg(-80,80,[[0,'#bfe08a'],[1,'#7fb85a']]),ink,4)
 c.save();c.clip(top)
 for(let [a,b,r] of [[-150,24,60],[120,30,70],[30,-30,50]])el(a,b,r,r*.3,'rgba(240,210,110,.55)',null)
 let rv=catmull([[-320,40],[-170,8],[-60,40],[60,10],[180,30],[320,-10]]);paint(rv,null,ink,16);paint(rv,null,'#6cc4d4',11);paint(rv,null,'#cfeff5',3)
 c.restore()
 let items=[[-210,-6,'m',1],[-150,-30,'m',.8],[200,-14,'m',.9],[-70,-50,'t',1],[-40,-44,'t',.8],[60,-48,'t',.9],[96,-36,'t',1],[150,-40,'t',.8],[-120,20,'t',.9],[230,24,'t',.8],[20,46,'h',1]]
 items.sort((p,q)=>p[1]-q[1])
 for(let [a,b,ty,s] of items){if(ty=='m'){path(`M${a-60*s} ${b} L${a-8*s} ${b-86*s} L${a+6*s} ${b-70*s} L${a+16*s} ${b-80*s} L${a+64*s} ${b}Z`,'#a48a68',ink,3);path(`M${a-26*s} ${b-48*s} L${a-8*s} ${b-86*s} L${a+6*s} ${b-70*s} L${a+16*s} ${b-80*s} L${a+34*s} ${b-50*s} Q${a+4*s} ${b-60*s} ${a-26*s} ${b-48*s}Z`,'#fffaf0',ink,2)}
  else if(ty=='t')tree(a,b,s*.9);else{at(a,b,s*.5);path('M-62 0 L-62 -60 L62 -60 L62 0Z','#d9a066',ink,3);path('M-80 -56 L0 -120 L80 -56Z','#8a5a2b',ink,3);path('M-14 0 L-14 -34 L14 -34 L14 0Z','#4a2416',null);pop()}}
 if(o.ring)A(o.ring,()=>{el(0,0,300+120*(1-o.ring),80+32*(1-o.ring),null,'rgba(255,236,140,.9)',8)})
 pop()}

// ---------------- props, animals, places ----------------
function gada(x,y,k,r,col=gold){at(x,y,k,r)
 path('M-10 -40 L-10 300 L10 300 L10 -40Z','#7a4a26',ink,3);for(let q of [-30,40,280])path(`M-16 ${q} L16 ${q} L16 ${q+14} L-16 ${q+14}Z`,col,ink,2)
 at(0,-40,1);path('M-60 0 C-90 -60 -56 -130 0 -150 C56 -130 90 -60 60 0 C40 16 -40 16 -60 0Z',lg(-150,0,[[0,'#fff0a8'],[.5,col],[1,'#b8761c']]),ink,4)
 for(let j=0;j<3;j++)path(`M${-70+j*4} ${-30-j*40} Q0 ${-46-j*40} ${70-j*4} ${-30-j*40}`,null,j==1?red:'#b8761c',6)
 path('M-10 -146 L0 -186 L10 -146Z',col,ink,2);pop();pop()}
function veena(x,y,k,r){at(x,y,k,r);path('M-200 0 L200 0',null,'#7a4a26',12);path('M-200 -6 L200 -6',null,'#c98a4a',4)
 el(-200,14,44,40,'#b5532a',ink,3);el(150,14,34,30,'#b5532a',ink,3);for(let i=0;i<4;i++)path(`M-190 ${-10-i*3} L200 ${-10-i*3}`,null,'rgba(255,240,200,.7)',1.2)
 path('M200 -4 Q236 -30 226 -60',null,'#7a4a26',8);pop()}
function swan(x,y,k,t,flap=1){at(x,y,k)
 path('M-150 6 Q-200 -30 -190 -70 Q-160 -30 -120 -20Z','#f3ede0',ink,3)
 path('M-140 0 C-130 -60 -30 -76 60 -54 C118 -40 140 10 104 36 C40 60 -90 50 -140 0Z','#fffdf6',ink,4)
 let nk='M70 -48 C118 -100 58 -160 100 -206';path(nk,null,ink,34);path(nk,null,'#fffdf6',26)
 path('M84 -120 Q96 -126 104 -116',null,gold,6);dot(94,-118,5,red,null)
 el(108,-212,26,20,'#fffdf6',ink,3);path('M128 -218 L172 -204 L128 -198Z','#f08a2a',ink,2);dot(116,-216,4,ink);path('M96 -230 Q104 -250 120 -244',null,red,4)
 at(-40,-30,1,.18-.42*flap*Math.max(0,sin(t*2.6)),.7);path('M0 0 C20 -110 120 -150 190 -120 C130 -100 80 -60 40 0Z','#f6f1e4',ink,3)
 for(let i=0;i<5;i++)path(`M${30+i*28} ${-20-i*18} Q${60+i*26} ${-50-i*16} ${100+i*18} ${-60-i*12}`,null,'rgba(120,110,90,.4)',2.5);pop()
 path('M-80 40 Q0 64 80 44',null,gold,6);trim(-70,46,8,20,4);pop()}
function makara(x,y,k,f=1){at(x,y,k*f,0,k)
 path('M0 0 C30 -40 90 -44 120 -16 C140 4 160 -20 176 -40 C196 -64 228 -46 214 -20 C204 -4 190 -22 196 -30 C180 0 150 30 110 34 C70 38 30 30 0 0Z',jade,ink,3)
 path('M40 0 C70 -10 100 -6 116 10',null,gold,5);dot(96,-22,7,light,ink);dot(98,-22,3.5,ink);for(let i=0;i<5;i++)path(`M${10+i*16} ${12} q6 8 12 0`,null,'#0f5a54',2)
 path('M0 -6 Q-30 -40 -10 -70 Q0 -40 20 -20Z',gold,ink,2);pop()}
function makaraThrone(x,y,k,front){at(x,y,k)
 if(!front){path('M-210 0 L-210 -520 Q0 -640 210 -520 L210 0Z',lg(-600,0,[[0,'#1f8a84'],[1,'#13726a']]),ink,5);path('M-180 -20 L-180 -500 Q0 -600 180 -500 L180 -20Z',null,gold,7)
  for(let i=0;i<11;i++)petals(-150+i*30,-520-18*sin(i*pi/10),.5,8,i%2?red:gold);makara(-206,-480,1.1,-1);makara(206,-480,1.1,1)}
 else{path('M-250 -160 L250 -160 L250 0 L-250 0Z','#c98a2a',ink,5);path('M-250 -160 L250 -160',null,gold,10);trim(-230,-120,24,20,5)
  for(let i=-2;i<=2;i++)petals(i*96,-70,.9,10,i%2?jade:red);makara(-240,-170,.9,-1);makara(240,-170,.9,1)}
 pop()}
function fishS(x,y,s,t,col='#f2a65a',ph=0){at(x,y,s);let w=sin(t*7+ph)
 path('M-60 0 C-40 -30 30 -34 60 0 C30 34 -40 30 -60 0Z',col,ink,2.5)
 at(-56,0,1,.35*w);path('M0 0 L-40 -26 Q-30 0 -40 26Z',col,ink,2.5);pop();path('M-10 -26 Q10 -44 30 -24',null,ink,2.5)
 dot(34,-6,6,light,ink);dot(36,-6,2.5,ink);path('M0 -18 Q8 0 0 18',null,'rgba(120,40,20,.4)',2.5);pop()}
function coralPillar(x,y,h,t,ph=0){at(x,y)
 path(`M-46 0 L-40 ${-h} L40 ${-h} L46 0Z`,lg(-h,0,[[0,'#f6c7b0'],[1,'#e09a84']]),ink,4)
 for(let i=1;i<6;i++){let yy=-h*i/6;path(`M-48 ${yy} Q0 ${yy+14} 48 ${yy}`,null,gold,6)}
 for(let s of [-1,1]){let p=catmull([[s*30,-h],[s*60,-h-60],[s*50+10*sin(t+ph),-h-130],[s*80,-h-190]]);paint(p,null,ink,22);paint(p,null,'#ef8f78',15)
  let q=catmull([[s*56,-h-70],[s*110,-h-100+6*sin(t*1.3+ph)],[s*120,-h-150]]);paint(q,null,ink,16);paint(q,null,'#ef8f78',10)}
 path(`M-70 ${-h} L70 ${-h} L56 ${-h+30} L-56 ${-h+30}Z`,gold,ink,3);pop()}
function shellLamp(x,y,s,t,i){at(x,y,s);glow(0,-30,160,.55+.1*sin(t*3+i))
 path('M-50 0 Q-60 -60 0 -80 Q60 -60 50 0Z','#fbe6d0',ink,3);for(let j=-2;j<=2;j++)path(`M0 0 L${j*20} -72`,null,'rgba(180,120,90,.6)',2.5)
 at(0,-84,1+.08*sin(t*13+i),0,1+.1*sin(t*11+i));path('M0 0 Q-12 -20 0 -46 Q12 -20 0 0Z','#ffd24a','#ff8a1e',2);pop();pop()}
function banner(x,y,len,t,i){at(x,y,1,.05*sin(t*1.1+i));path(`M-60 0 L60 0 L60 ${len} L0 ${len+40} L-60 ${len}Z`,red,ink,3);path(`M-48 10 L48 10 L48 ${len-6} L0 ${len+26} L-48 ${len-6}Z`,null,gold,4);makara(-40,len*.45,.4,1);pop()}
function cloudP(x,y,s,col='#fffaf0',a=1){A(a,()=>{at(x,y,s);const P2=[[-120,10,60],[-60,-28,70],[10,-44,82],[86,-22,68],[140,12,50],[0,20,90]]
 for(let [u,v,r] of P2)el(u,v,r,r*.78,null,ink,7);for(let [u,v,r] of P2)el(u,v,r,r*.78,col,null)
 for(let [u,v,r] of P2.slice(0,5))path(`M${u-r*.4} ${v+r*.2} Q${u} ${v-r*.25} ${u+r*.4} ${v+r*.1}`,null,'rgba(200,170,140,.5)',3);pop()})}
function aqua(y,j,t,s=0,depth=200){const a=(14+j*8)*(1+s),w=300+j*70
 at(-w*2+(t*(26+j*11)%(w*2)),y)
 let p=new Path2D;p.moveTo(0,0)
 for(let i=0;i<8;i++)p.bezierCurveTo((i+.38)*w,(i%2?1:-1)*a*1.6,(i+.62)*w,(i%2?1:-1)*a*1.6,(i+1)*w,0)
 let q=new Path2D(p);q.lineTo(w*8,depth);q.lineTo(0,depth);q.closePath()
 paint(q,['#d9f1ec','#bfe5de','#a6d9d1'][j],null)
 paint(p,null,'#f6fffc',6);c.translate(0,16);paint(p,null,'#79bdb5',2.5)
 for(let i=0;i<14;i++)el(i*158,60+14*sin(i*5),40,3,'rgba(110,180,170,.45)',null)
 pop()}
function foam(x,y,r,a){if(a<=0)return;A(a,()=>{for(let i=0;i<18;i++){let th=i/18*2*pi;el(x+r*cos(th),y+r*.28*sin(th),26+8*rnd(i),12,'#fffdf7','rgba(110,180,170,.6)',2)}})}
function splash(x,y,s,u){if(u<=0||u>=1)return;A(1-u,()=>{for(let i=0;i<16;i++){let th=-pi*(.1+.8*rnd(i)),v=(260+200*rnd(i+4))*u,g=420*u*u
 el(x+cos(th)*v*s,y+(sin(th)*v+g)*s,(10+8*rnd(i+9))*s,(16+8*rnd(i+9))*s,'#fffdf7','rgba(110,180,170,.7)',2)}})}
function medallion(cx,cy,r,a,fn){if(a<=0)return;A(a,()=>{at(cx,cy,.85+.15*a);c.save();let p=new Path2D;p.arc(0,0,r,0,2*pi);c.clip(p);rect(-r,-r,2*r,2*r,lg(-r,r,[[0,'#fff3d8'],[1,'#f2dcb0']]));fn();c.restore()
 el(0,0,r,r,null,ink,16);el(0,0,r,r,null,gold,10);for(let i=0;i<16;i++)petals(r*cos(i*pi/8),r*sin(i*pi/8),.5,8,i%2?jade:red);pop()})}
