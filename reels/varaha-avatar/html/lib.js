const cv=document.querySelector('canvas');let c=cv.getContext('2d',{alpha:false});const W=1080,H=1920,pi=Math.PI,{sin,cos}=Math
cv.width=innerWidth;cv.height=innerHeight
const ink='#491f1b',red='#b22b1c',gold='#f7ac23',jade='#13726a',light='#fff2bd',skin='#f09646',black='#321a22',blue='#224862'
let T=0,mouth=0,role=''
let P={skin:'#f09646',r:'#b22b1c',j:'#13726a',hair:'#321a22',who:''}
function unit(x){return Math.max(0,Math.min(1,x))}
function e(a,b,t=T){let x=unit((t-a)/(b-a));return x*x*(3-2*x)}
function gate(a,b,d=.7){return e(a,a+d)*e(b,b-d)}
function at(x,y,k=1,r=0,v=k){c.save();c.translate(x,y);c.rotate(r);c.scale(k,v)}
function pop(){c.restore()}
function paint(p,f,s=ink,w=4){if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}}
const paths=new Map()
function path(d,f,s,w){if(!paths.has(d))paths.set(d,new Path2D(d));paint(paths.get(d),f,s,w)}
function el(x,y,a,b,f,s=ink,w=3,r=0){let p=new Path2D;p.ellipse(x,y,a,b,r,0,2*pi);paint(p,f,s,w)}
function dot(x,y,r,f=light,s=null){el(x,y,r,r,f,s)}
function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function petals(x,y,k,n=10,f=red){
 at(x,y,k);for(let j=0;j<n;j++){c.rotate(2*pi/n);el(0,-19,6,13,f,ink,1.7);dot(0,-23,2.5)}
 dot(0,0,12,gold,ink);dot(0,0,6,jade);dot(-2,-2,2);pop()
}
function trim(x,y,n,step,r=3){for(let i=0;i<n;i++)dot(x+i*step,y,r)}
function eye(x,y,k,dir,phase,iris=black,shut=0){
 let b=(1-.95*Math.pow(Math.max(0,cos(1.67*T+phase)),180))*(1-shut)
 at(x,y,k,0,k*Math.max(.04,b))
 path('M-32 1 Q-3 -31 33 -3 Q5 25 -32 1Z',light,ink,3)
 dot(dir*6,-2,12,iris);dot(dir*6,-2,6,iris==black?iris:black);dot(dir*6-3,-6,3.6,'#fffade')
 pop()
 if(shut>.5)path(`M${x-32*k} ${y} Q${x} ${y+12*k} ${x+33*k} ${y-3*k}`,null,ink,4)
}
// profile head, facing right. P.style: crown | band | jata | shikha | fem ; P.beard: short | long ; P.mous, P.grin, P.fear, P.shut, P.iris
function head(){
 let s=P.style||'crown',mo=role==P.who?mouth:0
 if(s!='shikha'){path('M-91 -158 Q-132 -55 -94 33 Q-61 74 -105 107 Q-13 110 6 -28 L41 -150Z',P.hair)
  for(let i=0;i<6;i++)el(-85,i*22-75,22,19,P.hair,s=='fem'?gold:P.r,2)}
 path('M-62 -156 Q42 -181 64 -144 L74 -96 L106 -62 Q109 -55 76 -54 L82 -42 L74 -34 Q91 -3 53 0 L9 -5 L9 38 L-64 23Z',P.skin)
 if(s=='shikha'){path('M-64 -150 Q-10 -186 58 -150 Q0 -170 -64 -136Z','rgba(60,30,20,.25)',null)
  at(-56,-168,1,.1*sin(T*1.7));path('M8 0 Q-34 4 -44 48 Q-46 70 -30 80 Q-34 50 -14 24 Q0 14 14 10Z',P.hair,ink,2);dot(4,4,7,red,null);pop()}
 else{path('M-42 -159 Q-21 -100 -47 -67 L-77 -118Z',P.hair);path('M-8 -111 Q27 -143 64 -115 Q25 -122 -8 -100Z',P.hair)}
 if(s!='crown')path('M-70 -146 Q-66 -196 0 -194 Q54 -190 64 -146 Q10 -166 -64 -152Z',s=='shikha'?P.skin:P.hair,s=='shikha'?null:ink,3)
 eye(29,-90,1.08,1,1+(P.who||'').length,P.iris||black,P.shut||0)
 if(P.fear)path('M6 -124 Q30 -142 58 -126',null,P.hair,6);else path('M8 -118 Q34 -128 60 -116',null,P.hair,5)
 path('M42 -150 L52 -122 L61 -150',null,light,6);dot(52,-140,4,P.r)
 if(P.grin){path(`M44 -40 Q72 ${-14+10*mo} 98 -40 Q72 -30 44 -40Z`,light,ink,2.5)}
 else el(64,-32,18,3+9*mo,P.fear?'#7a2a24':P.r,ink,2)
 if(s!='fem')path('M77 -48 C31 -70 26 -25 -5 -55 Q-1 -12 46 -34 Q69 -45 83 -41Z',P.hair)
 if(P.mous){path('M70 -46 C92 -56 116 -50 122 -72 C128 -44 104 -30 74 -36Z',P.hair,ink,2);path('M40 -48 C20 -58 2 -50 -6 -70 C-12 -44 12 -34 38 -38Z',P.hair,ink,2)}
 if(P.beard=='short')path('M80 -38 Q92 10 54 36 Q20 46 -6 26 L2 4 Q44 0 80 -38Z',P.hair,ink,2)
 if(P.beard=='long'){path('M78 -42 Q100 30 62 110 Q30 166 -16 132 Q-34 72 -26 12 Q24 4 78 -42Z',P.hair,ink,2.5)
  for(let i=0;i<4;i++)path(`M${50-i*16} ${0+i*4} Q${58-i*16} ${60} ${34-i*14} ${110-i*6}`,null,'rgba(120,100,80,.45)',2.5)}
 el(-50,-66,19,26,P.skin);petals(-51,-55,.78)
 at(-54,-30,1,P.swing?.35*sin(T*3.3):0);el(0,18,17,27,gold);el(0,18,8,17,P.r);dot(0,48,7,light,ink);pop()
 if(s=='crown'){
 path('M-119 -152 Q-87 -222 -61 -267 Q-35 -303 -22 -341 Q-7 -302 17 -273 Q47 -238 74 -159Z',gold)
 for(let i=0;i<4;i++){
 let w=36+18*i;at(-22,-284+33*i,w/100,0,.78)
 path('M-100 12 Q0 -60 100 12 L100 30 Q0 -14 -100 30Z',i%2?P.j:P.r)
 for(let q=-4;q<5;q++)dot(q*21,-4+q*q*1.3,5);pop()}
 at(-22,-326,.72);path('M0 -59 Q43 -12 0 4 Q-43 -12 0 -59Z',P.r);dot(0,-22,10,gold);pop()
 path('M-114 -140 L-120 -196 Q-37 -160 63 -208 L72 -157 Q-13 -125 -114 -140Z',P.r)
 for(let i=0;i<12;i++)dot(-105+i*15,-154-i*i*.14,5,gold,ink)
 petals(-35,-178,1.23);petals(-104,-150,.68);petals(46,-189,.6)}
 if(s=='band'){path('M-30 -190 Q-60 -250 -10 -262 Q40 -258 24 -196Z',P.hair,ink,3);path('M-26 -206 Q0 -216 22 -206',null,gold,6)
  path('M-74 -150 Q-4 -186 68 -150 L68 -134 Q0 -168 -74 -132Z',gold,ink,2.5);dot(-4,-162,8,P.r,ink)}
 if(s=='jata'){path('M-58 -170 Q-74 -250 -24 -290 Q30 -300 44 -244 Q52 -200 38 -168Z',P.hair,ink,3)
  for(let i=0;i<4;i++)path(`M${-54+i*4} ${-196-i*22} Q-8 ${-210-i*22} ${40-i*3} ${-194-i*22}`,null,'rgba(120,100,80,.5)',3)
  path('M-62 -172 Q-8 -190 42 -172',null,'#7a3b1c',7);for(let i=0;i<7;i++)dot(-54+i*15,-178-sin(i*.5)*6,4.5,'#8a4a22',ink)}
 if(s=='fem'){path('M-112 -120 Q-150 -160 -112 -200 Q-60 -214 -54 -160 Q-60 -116 -112 -120Z',P.hair,ink,3)
  for(let i=0;i<5;i++)petals(-104+18*cos(i*1.3),-160+26*sin(i*1.3),.42,8,i%2?light:'#f29bb0')
  path('M-70 -150 Q-4 -182 64 -148 L62 -140 Q0 -170 -70 -140Z',gold,ink,2);for(let i=0;i<5;i++)dot(-46+i*24,-160-6*sin(i*.8),5,i%2?P.r:jade,null)}
}
function armAB(x0,a,b){
 at(x0,85,1,a)
 path('M-2 -33 Q-46 0 -3 32 L153 24 Q185 -5 152 -25Z',P.skin)
 path('M-12 -43 Q-58 1 -7 44 L89 34 L89 -34Z',P.j)
 for(let x of [61,80,135])el(x,0,8,x==135?28:38,gold)
 petals(3,0,1.15);trim(24,-17,4,9)
 at(152,0,1,b-a)
 path('M-4 -25 Q-34 -2 -6 24 L132 16 Q171 33 207 2 Q213 -10 201 -9 L163 -6 Q184 -26 170 -28 L132 -15Z',P.skin)
 path('M150 5 L192 1 M151 12 L178 10',null,ink,2)
 for(let x of [103,114,125])el(x,0,6,21,x==114?P.r:gold)
 petals(0,0,.7);pop();pop()
}
function armAng(pray,offer,back){return [.89-.43*offer-.26*pray+(back?-.085+.085*pray:0),-.41+.35*offer-1.02*pray]}
function arm(pray,offer,back){let [a,b]=armAng(pray,offer,back);armAB(back?(-22-27*pray):-58,a,b)}
function king(x,y,k,pray=0,offer=0,tilt=0){
 at(x,y,k)
 if(P.arms4){let o=P.arms4;armAB(-30,o[0],o[1]);armAB(-50,o[2],o[3])}
 arm(pray,P.offerB??offer,true)
 path('M-72 225 Q-130 318 -129 567 L-12 579 L10 368 L42 570 L149 555 L90 214Z',P.leg||gold)
 for(let i=-3;i<=3;i++) {at(i*19,260,1,-i*.053);path('M0 0 Q-15 116 0 276 L15 276Z',P.r,ink,2);pop()}
 path('M-94 266 Q-172 390 -158 511 Q-237 454 -181 214 L-134 39 L-52 23Z',P.r)
 path('M-64 4 Q-164 29 -103 150 L-79 251 L93 247 Q72 186 98 112 Q121 33 18 3Z',P.skin)
 path('M-99 57 Q-58 169 94 207 L95 252 Q-67 224 -124 101Z',P.r)
 path('M-104 87 Q-41 192 91 232',null,gold,7)
 for(let j=0;j<3;j++)for(let i=0;i<17;i++)dot(-71+i*9,38+j*17+sin(i*pi/16)*(42+j*12),6,j==1?(P.mala||gold):light,ink)
 petals(4,161,.8);path('M-91 237 Q0 254 101 237 L103 272 Q0 291 -93 268Z',P.j)
 trim(-79,259,12,15,5);petals(6,264,1)
 at(-12,0,1,tilt+(role==P.who?.035*sin(4*T):0));if(P.boar){at(-30,-40,.78);boarHead(role==P.who?mouth:0,0,true);pop()}else head();pop()
 arm(pray,offer,false);pop()
}
function fish(x,y,k,horn=0,r=0){
 at(x,y,k,r)
 at(160,0,1,.105*sin(T*2.3))
 path('M-24 0 Q58 -104 159 -118 Q105 -45 122 -3 Q111 41 159 117 Q44 94 -24 0Z',red)
 for(let i=-4;i<=4;i++){at(4,0,1,i*.158);path('M0 0 Q59 -9 118 0 Q63 12 0 0Z',gold,ink,1.6);pop()}pop()
 for(let side of [-1,1]){
 at(-88,side*84,1,0,side)
 path('M0 0 Q43 118 206 66 Q147 39 209 2Z',red)
 for(let i=0;i<9;i++)el(33+16*i,37+16*sin(i*.36),5,19,gold,ink,1.8,-.67);pop()}
 if(horn){at(-132,-88,horn);path('M-12 6 Q-89 -91 -19 -192 Q-42 -97 42 -13Z',gold);path('M-2 -14 Q-55 -86 -30 -154',null,light,8);pop()}
 const shape='M-209 -5 C-192 -144 12 -175 180 -32 L184 28 C-21 184 -176 123 -209 12Z'
 path(shape,horn?'#ffbc26':'#f8ce70')
 c.save();c.clip(paths.get(shape))
 for(let j=-4;j<=4;j++)for(let i=0;i<6;i++){
 at(-33+i*41+(j%2)*19,j*33,.85)
 path('M-20 -23 Q34 0 -20 23 Q-3 0 -20 -23Z',i%2?red:jade,ink,2);dot(0,0,4);pop()}
 pop()
 path('M-111 -112 C-33 -64 -27 63 -111 94 Q-17 57 -52 -79Z',red)
 for(let j=-5;j<=5;j++)dot(-51-j*j*1.45,j*16-8,4,light,ink)
 eye(-139,-27,1.52,-1,2.6)
 path('M-187 -56 Q-136 -100 -90 -47 Q-138 -78 -187 -56Z',ink)
 el(-192,11,22,4+11*(role=='Matsya'?mouth:0),red,ink)
 path('M-172 12 Q-151 14 -143 2',null,ink,3)
 at(-45,39,.97,.1*sin(T*2))
 path('M0 0 Q65 -9 129 74 Q48 92 0 0Z',jade)
 for(let i=0;i<4;i++){at(5,2,1,i*.12);path('M0 0 Q68 15 114 55',null,gold,3);pop()}
 petals(0,0,.64);pop();pop()
}
function boat(x,y,k,withKing=true){
 at(x,y,k,.028*sin(T*1.55))
 path('M-342 -72 L-342 -275 Q-208 -433 -62 -275 L-62 -70',null,ink,15)
 path('M-397 -251 Q-218 -499 -25 -250 Q-199 -286 -397 -251Z',red)
 for(let j=0;j<17;j++)dot(-352+j*18,-270-sin(j*pi/16)*60,5)
 for(let i=0;i<RN;i++)rishi(-313+i*58,-150+13*(i%2),.86,i)
 if(withKing)king(164,-212,.52,1-e(143,146),e(143,146),.13)
 for(let i=0;i<3;i++){el(-86+i*68,-68,36,48,gold);for(let j=-1;j<=1;j++)el(-86+i*68+j*16,-120,8,26,jade,ink,2,j*.75)}
 path('M-483 -195 Q-292 -13 301 -77 Q445 -91 483 -230 Q478 50 282 66 L-266 65 Q-448 47 -483 -195Z','#9e381c')
 path('M-462 -143 Q-323 1 284 -39 Q424 -51 464 -155 M-344 21 Q-222 59 301 29',null,gold,12)
 for(let i=-7;i<8;i++)petals(i*40,3,.51,8,jade)
 pop()
}
function waves(y,j,storm){
 const a=(23+j*9)*(1+storm*.85),w=310+j*72
 at(-w*2+(T*(32+j*13)%(w*2)),y)
 let p=new Path2D;p.moveTo(0,0)
 for(let i=0;i<8;i++)p.bezierCurveTo((i+.38)*w,(i%2?1:-1)*a*1.6,(i+.62)*w,(i%2?1:-1)*a*1.6,(i+1)*w,0)
 let q=new Path2D(p);q.lineTo(w*8,1400);q.lineTo(0,1400);q.closePath()
 paint(q,['#74bbb7','#3592a0','#19627d'][j],null)
 paint(p,null,light,5);c.translate(0,18);paint(p,null,blue,2)
 for(let i=0;i<14;i++)el(i*158,73+14*sin(i*5),43,3,'#faf4c479',null)
 pop()
}
// ===================== v2: locations, camera and depth =====================
let CAM={x:540,y:960,z:1},RN=7,WOFF=0
function rnd(i){let x=sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function K(t,k){if(t<=k[0][0])return k[0].slice(1);for(let i=0;i<k.length-1;i++){let a=k[i],b=k[i+1];if(t<b[0]){let u=(t-a[0])/(b[0]-a[0]);u=u*u*(3-2*u);return a.slice(1).map((v,j)=>v+(b[j+1]-v)*u)}}return k.at(-1).slice(1)}
function setCam(t,k){let [x,y,z]=K(t,k);CAM={x,y,z}}
function L(d,fn){c.save();let z=1+(CAM.z-1)*d;c.translate(540,960);c.scale(z,z);c.translate(-540-(CAM.x-540)*d,-960-(CAM.y-960)*d);fn();c.restore()}
function A(a,fn){if(a<=0)return;c.save();c.globalAlpha*=Math.min(1,a);fn();c.restore()}
function lg(y0,y1,st,x0=0,x1=0){let g=c.createLinearGradient(x0,y0,x1,y1);for(let [p,v] of st)g.addColorStop(p,v);return g}
function sky(st){rect(-3000,-3000,7080,7920,lg(0,H,st))}
function glow(x,y,r,a,col='255,229,84'){if(a<=0)return;let g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);rect(x-r,y-r,2*r,2*r,g)}
function flipX(x,m,fn){c.save();c.translate(x,0);c.scale(m,1);c.translate(-x,0);fn();c.restore()}
function hand(x,y,k,pray,offer){let a=.89-.43*offer-.26*pray,b=-.41+.35*offer-1.02*pray;return [x+k*(-58+152*cos(a)+185*cos(b)),y+k*(85+152*sin(a)+185*sin(b))]}
function poly(pts,f,s,w){let p=new Path2D;p.moveTo(...pts[0]);for(let q of pts.slice(1))p.lineTo(...q);p.closePath();paint(p,f,s,w)}
// ---------- scenery ----------
function sunDisc(x,y,r,a=1){A(a,()=>{glow(x,y,r*4,.4);at(x,y,r/116);c.save();c.globalAlpha*=.3;c.rotate(T*.05);for(let n=0;n<40;n++){c.rotate(pi/20);path('M-6 -123 L0 -163 L6 -123Z',red,null)}c.restore();dot(0,0,116,'#fc8d29',red);dot(0,0,95,gold,red);pop()})}
function moon(x,y,r){glow(x,y,r*4,.25,'220,230,255');dot(x,y,r,'#fbf3d6',null);el(x+r*.35,y-r*.2,r*.8,r*.8,'rgba(30,40,80,.18)',null)}
function cloud(x,y,s,col){at(x,y,s);for(let [a,b,rx,ry] of [[-80,10,90,45],[0,-22,105,62],[92,6,85,45],[18,26,160,34]])el(a,b,rx,ry,col,null);pop()}
function birds(t,y0,n,col=ink,s=1){for(let i=0;i<n;i++){let x=((i*190+t*70*s)%1500)-200,y=y0+(i*53%90)+8*sin(t*1.3+i),f=sin(t*9+i*1.7)
 let p=new Path2D;p.moveTo(x-16*s,y-8*f*s);p.quadraticCurveTo(x-6*s,y-2*s,x,y+3*s);p.quadraticCurveTo(x+6*s,y-2*s,x+16*s,y-8*f*s);paint(p,null,col,3)}}
function hills(y,col,amp,f,seed,x0=-900,x1=2000){let p=new Path2D;p.moveTo(x0,y+2400);for(let x=x0;x<=x1;x+=30)p.lineTo(x,y-amp*(.55+.45*sin(x*f+seed))*(.6+.4*sin(x*f*.37+seed*2)));p.lineTo(x1,y+2400);p.closePath();paint(p,col,null)}
function palm(x,y,s,t,ph=0){at(x,y,s)
 path('M-14 0 Q30 -220 60 -420 L78 -418 Q52 -220 16 0Z','#7a4a2a',ink,3)
 for(let i=1;i<9;i++){let yy=-i*46;path(`M${-10+i*7} ${yy} L${16+i*7} ${yy-4}`,null,'#4e2c18',3)}
 at(69,-420)
 for(let i=0;i<8;i++){c.save();c.rotate(-pi*.97+i*pi*1.94/7+.06*sin(t*1.5+ph+i));c.scale(1,i%2?1:-1);path('M0 0 Q95 -45 200 28 Q95 -4 0 0Z','#2f7a3f',ink,2);path('M10 0 Q95 -30 190 26',null,'#5fa24f',2);c.restore()}
 dot(-8,14,13,'#6b3a1f',ink);dot(12,16,13,'#6b3a1f',ink);pop();pop()}
function banyan(x,y,s,t){at(x,y,s)
 path('M-60 0 Q-40 -150 -75 -300 L75 -300 Q40 -150 60 0Z','#6b3f24',ink,3)
 for(let i=0;i<11;i++)path(`M${-260+i*52} -300 L${-258+i*52+4*sin(t+i)} ${-70+(i%3)*40}`,null,'#5a3520',3)
 for(let [a,b,rx,ry] of [[-190,-360,170,110],[0,-440,225,145],[195,-350,170,110],[-95,-300,185,90],[105,-300,185,90]]){el(a,b,rx,ry,'#3f7d3a',ink,3);el(a-20,b-25,rx*.6,ry*.5,'#5a9a48',null)}
 pop()}
function shrine(x,y,s,t){at(x,y,s)
 rect(-140,-40,280,40,'#c9a27a');path('M-140 -40 H140',null,ink,3)
 rect(-95,-210,190,170,'#e8c69a');path('M-95 -210 H95 V-40 H-95Z',null,ink,3)
 path('M-35 -40 L-35 -130 Q0 -170 35 -130 L35 -40Z','#3b1d16',ink,3);glow(0,-80,60,.6);dot(0,-80,7,gold,null)
 for(let i=0;i<5;i++){let w=190-i*34;rect(-w/2,-255-i*45,w,46,i%2?red:'#d9822b');path(`M${-w/2} ${-255-i*45} h${w} v46 h${-w}Z`,null,ink,3)}
 el(0,-462,26,22,gold,ink,3);path('M0 -484 L0 -590',null,ink,4)
 let p=new Path2D;p.moveTo(0,-590);p.quadraticCurveTo(40,-585+12*sin(t*5),80,-576+8*sin(t*5+1));p.lineTo(0,-552);p.closePath();paint(p,red,ink,2)
 at(118,-170,1,.28*sin(t*2.2));path('M0 -40 L0 0',null,ink,3);path('M-16 22 Q-16 -6 0 -6 Q16 -6 16 22Z',gold,ink,2);pop()
 pop()}
function palace(x,y,s,col,win){at(x,y,s)
 rect(-230,-130,460,130,col)
 for(let [a,h,w] of [[-190,250,56],[190,250,56],[-95,200,70],[95,200,70],[0,320,100]]){rect(a-w/2,-h,w,h,col);el(a,-h,w*.62,w*.55,col,null);path(`M${a} ${-h-w*.55} L${a} ${-h-w*.55-34}`,null,col,4)
  if(win)for(let j=0;j<3;j++)rect(a-8,-h+30+j*55,16,26,win)}
 pop()}
function hut(x,y,s){at(x,y,s);rect(-62,-72,124,72,'#d9a066');path('M-62 -72 h124 v72 h-124Z',null,ink,3);path('M-82 -66 L0 -140 L82 -66Z','#8a5a2b',ink,3);rect(-15,-44,30,44,'#4a2416');pop()}
function rock(x,y,s,col='#6b4a3a'){at(x,y,s);path('M-120 0 L-104 -82 L-44 -132 L38 -122 L108 -62 L130 0Z',col,ink,3);path('M-90 -70 L-40 -112 L30 -104',null,'rgba(255,230,200,.35)',5);pop()}
function lily(x,y,s,r=0){at(x,y,s,r,s*.5);let p=new Path2D;p.ellipse(0,0,60,60,0,.25,2*pi-.25);p.lineTo(0,0);p.closePath();paint(p,'#3e8a4a',ink,2);path('M0 0 L50 -20 M0 0 L-40 -36 M0 0 L-30 42',null,'#2c6a38',2);pop()}
function lotus(x,y,s,t){at(x,y,s,.05*sin(t+x));for(let i=-2;i<=2;i++){c.save();c.rotate(i*.36);path('M0 0 Q-18 -40 0 -72 Q18 -40 0 0Z','#f29bb0',ink,2);c.restore()}dot(0,-8,8,gold,ink);pop()}
function reeds(x,y,n,s,t){at(x,y,s);for(let i=0;i<n;i++){c.save();c.translate(i*16,0);c.rotate(-.22+.44*rnd(i+x)+.06*sin(t*1.8+i));path('M-6 0 Q-9 -150 0 -270 Q9 -150 6 0Z',i%2?'#3f7d3a':'#5f9a45',ink,1.5);if(i%3==0){el(0,-280,7,26,'#7a4a2a',ink,1.5)}c.restore()}pop()}
function riverWater(y,t,top,bot){rect(-900,y,2900,3000,lg(y,y+800,[[0,top],[1,bot]]))
 for(let j=0;j<16;j++){let yy=y+14+j*j*4.5;for(let i=0;i<6;i++){let x=((i*230+j*97+t*(14+j*3))%1600)-300;el(x,yy,24+j*5,1.5+j*.25,'rgba(255,250,232,.55)',null)}}}
function mist(y,t,a=.5){A(a,()=>{for(let i=0;i<7;i++)el(((i*260+t*22)%1900)-400,y+(i%3)*34,280,26,'rgba(255,250,240,.65)',null)})}
function steps(y0,rows){let y=y0;rows.forEach((h,i)=>{rect(-900,y,2900,h,i%2?'#bba07f':'#cdb392');path(`M-900 ${y} H2000`,null,'#f0dcbc',4);path(`M-900 ${y+h} H2000`,null,'#7f6a52',2);y+=h})}
function person(x,y,s,o={}){at(x,y,s);let w=o.walk?sin(T*7+(o.ph||0)):0
 rect(-24+10*w,120,16,92,skin);rect(8-10*w,120,16,92,skin)
 path('M-46 18 L46 18 L62 142 L-62 142Z',o.robe||'#ece0c2',ink,3)
 el(0,0,40,46,skin,ink,2);path('M-38 -18 L30 40',null,o.sash||red,8)
 if(o.carry){path('M-32 -12 L-30 -100 M32 -12 L30 -100',null,skin,14);el(0,-140,60,34,o.carry=='sack'?'#c8a060':'#bc4a22',ink,3)}
 else if(o.pull){path('M-30 -6 L40 -70 M30 -6 L70 -60',null,skin,14)}
 else path('M-36 -8 L-46 90 M36 -8 L46 90',null,skin,14)
 el(0,-76,30,34,skin,ink,2);el(-8,-98,30,16,black,null);if(o.turban)el(0,-104,34,20,o.turban,ink,2)
 dot(12,-80,4,ink);pop()}
function rishi(x,y,s,i,stand=false){at(x,y,s);let hair=['#f3ede0','#d8cfc0','#a89c8c'][i%3],robe=['#e8862a','#d96f1f','#f0a040','#c85f22'][i%4],bd=40+(i%3)*24,h=1+.08*(i*5%3)
 if(stand){path('M-42 20 Q-58 140 -50 232 L50 232 Q58 140 42 20Z',robe,ink,3);path('M56 236 L66 -150',null,'#7a4a2a',8);dot(66,-152,9,'#7a4a2a',null)}
 el(0,36,44,69,robe,ink,3);path('M-40 0 Q0 30 40 -10',null,'#fff0c8',6)
 el(0,-30,32,40,skin,ink,2)
 el(0,-76*h,25,30*h,hair,ink,2);el(0,-104*h,14,14,hair,ink,2)
 let p=new Path2D;p.moveTo(-28,-22);p.quadraticCurveTo(-24,-22+bd,2,-8+bd);p.quadraticCurveTo(26,-22+bd,28,-22);p.closePath();paint(p,hair,ink,2)
 dot(13,-38,4,ink);path('M-8 -58 h16 M-8 -52 h16',null,'#fff8e8',2.5)
 for(let k=0;k<9;k++)dot(-26+k*6.5,22+bd*.4+3*sin(k*.7),3.2,'#6b3a1f',null)
 pop()}
function deer(x,y,s,t,ph=0){at(x,y,s);let w=sin(t*7+ph)
 for(let [a,d] of [[-45,1],[-25,-1],[40,1],[58,-1]])path(`M${a} 10 L${a+12*w*d} 80`,null,'#8a5226',8)
 el(0,0,72,32,'#c8833d',ink,3);path('M58 -10 Q72 -50 86 -70',null,'#c8833d',22);el(92,-78,24,15,'#c8833d',ink,2);dot(100,-82,3,ink)
 path('M84 -92 L76 -130 L66 -146 M78 -120 L92 -136 M92 -92 L100 -128 L112 -142',null,'#7a4a2a',4);for(let k=0;k<5;k++)dot(-40+k*18,-6+(k%2)*10,4,'#fff3d6',null);pop()}
function cow(x,y,s,t,ph=0){at(x,y,s);let w=sin(t*6+ph)
 for(let [a,d] of [[-55,1],[-30,-1],[45,1],[68,-1]])path(`M${a} 18 L${a+10*w*d} 92`,null,'#d8c8ae',10)
 el(0,0,92,46,'#f1e6d0',ink,3);el(-10,-38,20,16,'#f1e6d0',null);el(-30,6,26,18,'#b5835a',null);el(100,-22,30,22,'#f1e6d0',ink,2);path('M88 -40 Q80 -70 94 -76 M112 -40 Q122 -70 108 -76',null,'#7a4a2a',5);dot(110,-26,3,ink);pop()}
function peacock(x,y,s,t){at(x,y,s);c.scale(-1,1)
 for(let i=0;i<9;i++){c.save();c.translate(-30,0);c.rotate(-1.9+i*.2);el(90,0,70,14,'#1f7a5a',ink,1.5);el(150,0,11,9,'#1f5fa8',null);dot(150,0,4,gold);c.restore()}
 path('M-12 30 L-16 70 M10 30 L14 70',null,'#7a4a2a',4);el(0,0,40,30,'#1f5fa8',ink,2)
 path('M24 -8 Q40 -50 34 -78',null,'#1f5fa8',14);dot(36,-84,11,'#1f5fa8',ink);path('M44 -84 L58 -80',null,gold,4)
 for(let k=0;k<3;k++)dot(28+k*6,-104-k*3,3.5,'#1f5fa8',null);pop()}
function swan(x,y,s){at(x,y,s);el(0,0,56,26,'#fffaf0',ink,2);path('M34 -8 Q62 -70 40 -100',null,'#fffaf0',14);dot(40,-104,10,'#fffaf0',ink);path('M48 -106 L66 -100 L48 -96Z','#f08a2a',null);path('M-50 -10 Q-70 -30 -40 -28',null,'#efe4d0',6);pop()}
function ghada(x,y,s,r=0){at(x,y,s,r)
 path('M-109 -70 Q-85 -30 -152 41 Q-209 159 -85 224 L86 224 Q211 154 155 41 Q88 -30 109 -70Z','#bc4a22')
 for(let j=0;j<3;j++)el(0,65+j*31,163,17,j==1?jade:gold);trim(-144,94,17,18,6)
 el(0,-70,118,30,'#9a3a18',ink,4);el(0,-72,100,20,'#398594',null);pop()}
function diya(x,y,s,t,i=0){at(x,y,s);path('M-42 0 Q0 30 42 0 Q30 -14 0 -12 Q-30 -14 -42 0Z','#b5532a',ink,2)
 at(0,-12,1+.08*sin(t*17+i*2),.08*sin(t*13+i),1+.12*sin(t*11+i));path('M0 0 Q-13 -22 0 -52 Q13 -22 0 0Z','#ffd24a','#ff8a1e',2);pop();pop();glow(x,y-30*s,120*s,.5)}
function pillar(x,y,h,s=1){at(x,y,s);rect(-42,-h,84,h,'#8c4a2a');path(`M-42 ${-h} h84 v${h} h-84Z`,null,ink,3)
 for(let i=0;i<6;i++){rect(-48,-h+i*h/6,96,14,gold);for(let k=-2;k<=2;k++)dot(k*16,-h+i*h/6+40,5,'#f7d27a',null)}
 path(`M-70 ${-h} L70 ${-h} L46 ${-h+40} L-46 ${-h+40}Z`,gold,ink,3);rect(-60,-24,120,24,'#6b3520');pop()}
function hangBell(x,y,len,t,i){at(x,y,1,.12*sin(t*1.7+i));path(`M0 0 L0 ${len}`,null,gold,4);for(let k=0;k<len;k+=26)dot(0,k,4,gold,null);path(`M-24 ${len+40} Q-24 ${len} 0 ${len} Q24 ${len} 24 ${len+40}Z`,gold,ink,2);dot(0,len+44,6,'#a06a1a',null);pop()}
function rangoli(x,y,s){at(x,y,s,0,s*.32);el(0,0,240,240,'#f6e3b0',null);for(let r of [200,150,100]){for(let i=0;i<16;i++){c.save();c.rotate(i*pi/8+r);el(0,-r,16,34,r==150?jade:red,null);c.restore()}}dot(0,0,40,gold,null);pop()}
function shadowFish(x,y,s){at(x,y,s);path('M-200 0 C-150 -110 120 -120 210 -20 L330 -110 L300 0 L330 110 L210 20 C120 120 -150 110 -200 0Z','rgba(6,26,40,.82)',null);dot(-130,-18,9,'#d9e6c8',null);pop()}
function chakra(x,y,r,t,a){A(a,()=>{at(x,y,1,t*.7);el(0,0,r,r,null,gold,7);el(0,0,r*.28,r*.28,gold,null);for(let i=0;i<12;i++){c.save();c.rotate(i*pi/6);path(`M0 ${-r*.3} L0 ${-r}`,null,gold,4);path(`M-8 ${-r-4} L0 ${-r-22} L8 ${-r-4}Z`,gold,null);c.restore()}pop();glow(x,y,r*2,.35)})}
function conch(x,y,s,a){A(a,()=>{at(x,y,s,-.4);path('M0 -70 Q48 -46 36 12 Q24 66 -10 76 Q-34 44 -22 0 Q-12 -44 0 -70Z','#fff3d6',gold,5);path('M-4 -40 Q20 -20 10 10 Q0 40 -12 50',null,gold,3);path('M0 -70 L-6 -88 L8 -84Z',gold,null);pop()})}
function tears(x,y,t,a){A(a,()=>{for(let i=0;i<2;i++){let v=(t*.6+i*.5)%1;el(x+i*6,y+v*70,4,7,'#cfefff',null)}})}
function spray(t,n,x0,y0,w,h,col='rgba(255,255,255,.7)'){for(let i=0;i<n;i++){let x=x0+rnd(i)*w+20*sin(t+i),y=y0+((rnd(i+50)*h+t*40*(1+rnd(i)))%h);el(x,y,2+3*rnd(i+9),2+3*rnd(i+9),col,null)}}
function rain(t,a,sp=1){A(a,()=>{for(let j=0;j<140;j++){let x=(j*473.62)%1260-70,y=(j*693.23+t*700*sp)%1720-200;el(x-.17*y+87,y,1.6,26,'rgba(235,240,255,.7)',null,1,.19)}})}
function fishM(x,y,k,horn,r,m){flipX(x,m,()=>fish(x,y,k,horn,r))}
