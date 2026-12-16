const cv=document.querySelector('canvas');let c=cv.getContext('2d',{alpha:false});const W=1080,H=1920,pi=Math.PI,{sin,cos}=Math
cv.width=innerWidth;cv.height=innerHeight
const ink='#491f1b',red='#b22b1c',gold='#f7ac23',jade='#13726a',light='#fff2bd',skin='#f09646',black='#321a22',blue='#224862'
let T=0,mouth=0,role=''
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
function eye(x,y,k,dir,phase){
 let b=1-.95*Math.pow(Math.max(0,cos(1.67*T+phase)),180)
 at(x,y,k,0,k*b)
 path('M-32 1 Q-3 -31 33 -3 Q5 25 -32 1Z',light,ink,3)
 dot(dir*6,-2,12,black);dot(dir*6-3,-6,3.6,'#fffade')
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
function rock(x,y,s,col='#6b4a3a'){at(x,y,s);path('M-120 0 L-104 -82 L-44 -132 L38 -122 L108 -62 L130 0Z',col,ink,3);path('M-90 -70 L-40 -112 L30 -104',null,'rgba(255,230,200,.35)',5);pop()}
function reeds(x,y,n,s,t){at(x,y,s);for(let i=0;i<n;i++){c.save();c.translate(i*16,0);c.rotate(-.22+.44*rnd(i+x)+.06*sin(t*1.8+i));path('M-6 0 Q-9 -150 0 -270 Q9 -150 6 0Z',i%2?'#3f7d3a':'#5f9a45',ink,1.5);if(i%3==0){el(0,-280,7,26,'#7a4a2a',ink,1.5)}c.restore()}pop()}
function mist(y,t,a=.5){A(a,()=>{for(let i=0;i<7;i++)el(((i*260+t*22)%1900)-400,y+(i%3)*34,280,26,'rgba(255,250,240,.65)',null)})}
function deer(x,y,s,t,ph=0){at(x,y,s);let w=sin(t*7+ph)
 for(let [a,d] of [[-45,1],[-25,-1],[40,1],[58,-1]])path(`M${a} 10 L${a+12*w*d} 80`,null,'#8a5226',8)
 el(0,0,72,32,'#c8833d',ink,3);path('M58 -10 Q72 -50 86 -70',null,'#c8833d',22);el(92,-78,24,15,'#c8833d',ink,2);dot(100,-82,3,ink)
 path('M84 -92 L76 -130 L66 -146 M78 -120 L92 -136 M92 -92 L100 -128 L112 -142',null,'#7a4a2a',4);for(let k=0;k<5;k++)dot(-40+k*18,-6+(k%2)*10,4,'#fff3d6',null);pop()}
function chakra(x,y,r,t,a){A(a,()=>{at(x,y,1,t*.7);el(0,0,r,r,null,gold,7);el(0,0,r*.28,r*.28,gold,null);for(let i=0;i<12;i++){c.save();c.rotate(i*pi/6);path(`M0 ${-r*.3} L0 ${-r}`,null,gold,4);path(`M-8 ${-r-4} L0 ${-r-22} L8 ${-r-4}Z`,gold,null);c.restore()}pop();glow(x,y,r*2,.35)})}
function conch(x,y,s,a){A(a,()=>{at(x,y,s,-.4);path('M0 -70 Q48 -46 36 12 Q24 66 -10 76 Q-34 44 -22 0 Q-12 -44 0 -70Z','#fff3d6',gold,5);path('M-4 -40 Q20 -20 10 10 Q0 40 -12 50',null,gold,3);path('M0 -70 L-6 -88 L8 -84Z',gold,null);pop()})}
function tears(x,y,t,a){A(a,()=>{for(let i=0;i<2;i++){let v=(t*.6+i*.5)%1;el(x+i*6,y+v*70,4,7,'#cfefff',null)}})}
// ===================== Krishna and Jara =====================
const KS='#3566a8',KS2='#5b8fd0',JS='#a4572c',pita='#f5b81f',leafA='#3f7d3a',leafB='#5f9a45',leafC='#2c6a38',bark='#6b3f24'
const S=i=>cues[i].start,E=i=>cues[i].end
const SCN=n=>n==1?0:cues.find(q=>q.scene==n).start-.5
function eyeS(x,y,k,dir,phase,shut=0){
 let b=(1-.95*Math.pow(Math.max(0,cos(1.67*T+phase)),180))*(1-.93*shut)
 at(x,y,k,0,k*Math.max(.06,b))
 path('M-32 1 Q-3 -31 33 -3 Q5 25 -32 1Z',light,ink,3)
 dot(dir*6,-2,12,black);dot(dir*6-3,-6,3.6,'#fffade')
 pop()
 if(shut>.5)A((shut-.5)*2,()=>{at(x,y,k);path('M-32 2 Q0 16 33 -2',null,ink,4);path('M-20 9 L-24 18 M0 12 L-2 22 M18 7 L18 17',null,ink,2);pop()})
}
const FACE='M-62 -156 Q42 -181 64 -144 L74 -96 L106 -62 Q109 -55 76 -54 L82 -42 L74 -34 Q91 -3 53 0 L9 -5 L9 38 L-64 23Z'
function feather(x,y,k,r){at(x,y,k,r)
 path('M0 0 Q-6 -120 4 -230',null,'#2c5a3a',5)
 for(let i=0;i<14;i++){let yy=-30-i*13,w=18+i*1.6;path(`M2 ${yy} L${-w} ${yy-22} M2 ${yy} L${w} ${yy-22}`,null,i%2?'#2f8a5a':'#4aa36a',3)}
 el(4,-232,30,40,'#1f7a5a',ink,2);el(4,-228,20,27,'#e8b62a',null);el(4,-226,12,17,'#1f4fa8',null);dot(4,-222,6,'#0d2450')
 pop()}
function kHead(shut=0){
 path('M-91 -158 Q-140 -40 -110 60 Q-80 130 -120 170 Q-10 150 6 -28 L41 -150Z',black)
 for(let i=0;i<7;i++)el(-92,i*24-70,20,17,black,'#1f3a5a',2)
 path(FACE,KS)
 path('M-42 -159 Q-21 -100 -47 -67 L-77 -118Z',black)
 path('M-8 -111 Q27 -143 64 -115 Q25 -122 -8 -100Z',black)
 eyeS(29,-90,1.08,1,1,shut)
 path('M42 -150 L52 -118 L61 -150',null,light,6);dot(52,-136,4,red)
 el(66,-31,15,2.5+8*(role=='Krishna'?mouth:0),red,ink,2)
 path('M52 -24 Q64 -18 78 -26',null,ink,2)
 el(-50,-66,19,26,KS);petals(-51,-55,.78)
 at(-54,-8,1,.12*sin(T*1.3));path('M0 -20 Q26 0 10 30 Q-6 46 -22 26 Q-30 0 0 -20Z',gold);el(0,6,9,14,red);pop()
 feather(-40,-300,1.05,-.35+.04*sin(T*1.1))
 path('M-119 -152 Q-87 -222 -61 -267 Q-35 -303 -22 -341 Q-7 -302 17 -273 Q47 -238 74 -159Z',gold)
 for(let i=0;i<4;i++){let w=36+18*i;at(-22,-284+33*i,w/100,0,.78)
  path('M-100 12 Q0 -60 100 12 L100 30 Q0 -14 -100 30Z',i%2?jade:red)
  for(let q=-4;q<5;q++)dot(q*21,-4+q*q*1.3,5);pop()}
 at(-22,-326,.72);path('M0 -59 Q43 -12 0 4 Q-43 -12 0 -59Z',red);dot(0,-22,10,gold);pop()
 path('M-114 -140 L-120 -196 Q-37 -160 63 -208 L72 -157 Q-13 -125 -114 -140Z',red)
 for(let i=0;i<12;i++)dot(-105+i*15,-154-i*i*.14,5,gold,ink)
 petals(-35,-178,1.23);petals(-104,-150,.68);petals(46,-189,.6)
}
function kArm(a,b,back,col=KS){
 at(back?-22:-58,85,1,a)
 path('M-2 -33 Q-46 0 -3 32 L153 24 Q185 -5 152 -25Z',col)
 path('M-12 -43 Q-58 1 -7 44 L60 36 L60 -36Z',pita)
 for(let x of [61,80,135])el(x,0,8,x==135?28:38,gold)
 petals(3,0,1.15);trim(24,-17,4,9)
 at(152,0,1,b-a)
 path('M-4 -25 Q-34 -2 -6 24 L132 16 Q171 33 207 2 Q213 -10 201 -9 L163 -6 Q184 -26 170 -28 L132 -15Z',col)
 path('M150 5 L192 1 M151 12 L178 10',null,ink,2)
 for(let x of [103,114,125])el(x,0,6,21,x==114?red:gold)
 petals(0,0,.7);pop();pop()
}
const ARMS={rest:[1.0,.2,1.15,.55],reach:[.35,.12,1.1,.5],bless:[.9,-1.35,1.12,.5],calm:[1.0,.2,1.05,.35]}
function mixArm(p,q,u){return ARMS[p].map((v,i)=>v+(ARMS[q][i]-v)*u)}
function limb(pts,col,w){let p=new Path2D;p.moveTo(...pts[0]);for(let q of pts.slice(1))p.lineTo(...q);paint(p,null,ink,w+7);paint(p,null,col,w);for(let q of pts.slice(1,-1))dot(q[0],q[1],w*.28,gold,ink)}
// Krishna seated under the tree, facing right. o: arms [a,b,a2,b2], four, shut, arrow, glow
function sole(){return [200,286]}
function krishna(x,y,k,o={}){
 let [a,b,a2,b2]=o.arms||ARMS.rest
 at(x,y,k)
 if(o.glow>0)glow(0,-80,700,.55*o.glow)
 if(o.four>0)A(o.four,()=>{
  let r=.04*sin(T*1.2)
  limb([[-70,70],[-200,-30+20*r],[-185,-175]],KS,36);for(let i=0;i<3;i++)el(-187,-140+i*14,22,6,gold,ink,2)
  chakra(-185,-238,62,T,1)
  limb([[40,60],[200,-10],[232,-150]],KS,36);for(let i=0;i<3;i++)el(229,-118+i*14,22,6,gold,ink,2)
  conch(236,-200,.9,1)})
 kArm(a2,b2,true)
 // seat: folded right leg and lap in pitambara
 path('M-120 236 Q-175 330 -112 404 L300 408 Q348 384 334 332 Q306 290 200 280 L60 246Z',pita)
 for(let i=0;i<6;i++)path(`M${-70+i*55} ${300+i*4} Q${-60+i*55} 360 ${-80+i*55} 400`,null,'#c8860f',3)
 trim(-90,398,14,28,5)
 // left shin crossing to rest the foot on the right thigh
 path('M-60 330 Q40 300 150 282 L165 318 Q50 352 -40 380Z',KS)
 for(let i=0;i<3;i++)el(140+i*9,300-i*2,6,22,i==1?red:gold,ink,2,-.2)
 at(200,286,1,-.45)
 path('M-30 -26 Q40 -48 64 -10 Q70 26 30 34 Q-20 34 -36 16Z',KS)
 el(22,0,40,27,'#e2324a',ink,3);el(22,0,27,17,'#f2667a',null)
 at(22,0,.42);for(let j=0;j<8;j++){c.rotate(pi/4);el(0,-20,6,12,'#ffd0d8',null)}pop()
 for(let i=0;i<5;i++)dot(52+i*2,-24+i*12,7,KS,ink)
 pop()
 if(o.arrow)arrowIn(200,286,o.arrow)
 // torso
 path('M-64 4 Q-164 29 -103 150 L-79 251 L93 247 Q72 186 98 112 Q121 33 18 3Z',KS)
 path('M-99 57 Q-58 169 94 207 L95 252 Q-67 224 -124 101Z',pita)
 path('M-104 87 Q-41 192 91 232',null,red,6)
 path('M-60 20 Q0 160 80 230',null,light,3)
 for(let j=0;j<2;j++)for(let i=0;i<17;i++)dot(-71+i*9,38+j*17+sin(i*pi/16)*(42+j*12),6,j?light:gold,ink)
 // vanamala garland
 for(let i=0;i<22;i++){let u=i/21,xx=-95+190*u,yy=40+230*sin(u*pi)*(1-.15*u)+5*sin(T*1.2+i);el(xx,yy,11,7,i%3?leafB:'#e2324a',ink,1.5,u*2)}
 path('M-91 237 Q0 254 101 237 L103 272 Q0 291 -93 268Z',jade);trim(-79,259,12,15,5);petals(6,264,1)
 at(-12,0,1,(role=='Krishna'?.025*sin(3*T):0)+(o.tilt||0));kHead(o.shut||0);pop()
 kArm(a,b,false)
 pop()
}
function arrowIn(x,y,a){A(a,()=>{at(x,y,1,-.25);path('M-6 0 L250 0',null,'#7a4a2a',6);path('M-14 0 L4 -8 L4 8Z','#9a9a9a',ink,2);for(let i=0;i<3;i++)path(`M${200+i*14} 0 L${218+i*14} -18 M${200+i*14} 0 L${218+i*14} 18`,null,red,3);pop()})}
// Jara the hunter, drawn facing right; flip with negative k.
function bow(x,y,k,draw=0,r=0){at(x,y,k,r)
 let p=new Path2D;p.moveTo(0,-200);p.quadraticCurveTo(70,0,0,200);paint(p,null,ink,16);paint(p,null,'#a8742e',10)
 for(let i=-2;i<=2;i++)dot(15+2*(2-Math.abs(i))*4,i*45,4,gold,null)
 path(`M0 -200 L${-draw} 0 L0 200`,null,'#f6ead0',2);pop()}
function jHead(){
 el(-60,-178,44,36,black);feather(-60,-200,.55,-.5+.05*sin(T*1.6))
 path('M-91 -150 Q-128 -60 -100 20 Q-74 80 -112 110 Q-30 90 0 -20 L41 -146Z',black)
 path(FACE,JS)
 path('M-14 -112 Q22 -136 62 -116 Q22 -120 -14 -102Z',black)
 eyeS(29,-90,1.04,1,.4)
 path('M-64 -138 Q0 -160 68 -142',null,red,12);for(let i=0;i<6;i++)dot(-50+i*22,-146-i*.6,3.5,light)
 path('M9 -5 Q30 40 70 6 L76 -30 Q91 -3 53 0Z',black)
 el(66,-31,14,2.5+8*(role=='Jara'?mouth:0),'#7a1a12',ink,2)
 el(-48,-66,17,24,JS);el(-50,-30,9,9,null,'#c8a060',4)
}
function hunter(x,y,k,o={}){
 let pose=o.pose||'stand',lean=o.lean||0,legs=o.legs||'stand',wk=o.walk?sin(T*6):0
 at(x,y,k,0,Math.abs(k))
 // legs
 let L1,L2
 if(legs=='kneel'){L1=[[10,250],[120,400],[-80,440],[-150,450]];L2=[[-30,250],[80,410],[-120,445],[-190,452]]}
 else if(legs=='crouch'){L1=[[20,250],[160,300],[130,450],[175,455]];L2=[[-30,250],[60,420],[-140,445],[-200,452]]}
 else {L1=[[20,250],[40+60*wk,400],[30+80*wk,540],[75+80*wk,548]];L2=[[-30,250],[-20-60*wk,400],[-40-80*wk,540],[5-80*wk,548]]}
 limb(L2.slice(0,3),'#8a4520',34);limb(L1.slice(0,3),JS,34)
 for(let L of [L2,L1])path(`M${L[2][0]-10} ${L[2][1]-8} L${L[3][0]} ${L[3][1]-6}`,null,L==L1?JS:'#8a4520',22)
 at(0,250,1,lean);c.translate(0,-250)
 let A1=o.armF,A2=o.armB
 if(pose=='aim'){let d=o.draw??1;A1=[[60,40],[200,12],[330,-20]];A2=[[-40,40],[-120+140*(1-d)*0,0],[20+250*(1-d),-50+30*(1-d)]]}
 if(pose=='pray'){A1=[[60,40],[40,170],[120,110]];A2=[[-40,40],[10,180],[112,116]]}
 if(pose=='plead'){let s=6*sin(T*5);A1=[[60,40],[170,90],[270,30+s]];A2=[[-40,40],[90,120],[210,70+s]]}
 if(pose=='hold'){A1=[[60,40],[80,170],[120,250]];A2=[[-40,40],[-70,170],[-50,270]]}
 if(pose=='ground'){A1=[[60,40],[170,70],[290,80]];A2=[[-40,40],[100,90],[230,100]]}
 if(pose=='rest'){A1=[[60,40],[100,170],[60,250]];A2=[[-40,40],[-60,170],[-30,260]]}
 // quiver on the back
 at(-80,60,1,-.5);rect(-24,-110,48,190,'#7a4a2a');path('M-24 -110 h48 v190 h-48Z',null,ink,3)
 for(let i=0;i<4;i++)path(`M${-14+i*9} -110 L${-18+i*9} -160`,null,'#c8a060',3)
 for(let i=0;i<4;i++)path(`M${-14+i*9} -150 L${-24+i*9} -172 M${-14+i*9} -150 L${-6+i*9} -172`,null,red,3);pop()
 limb(A2,'#8a4520',30);el(A2[2][0],A2[2][1],17,14,'#8a4520',ink,2)
 path('M-60 10 Q-140 40 -95 150 L-75 245 L85 240 Q70 180 90 110 Q105 30 15 8Z',JS)
 path('M-20 60 Q10 90 40 70',null,'#7a3a1c',3)
 for(let i=0;i<13;i++)dot(-60+i*10,40+sin(i*pi/12)*50,6,i%3?'#e8dcc0':red,ink)
 path('M-80 20 L85 225',null,'#5a3520',10)
 path('M-85 225 Q0 245 90 225 L95 262 Q0 282 -90 262Z','#7a4a2a')
 for(let i=0;i<9;i++){at(-80+i*21,262,.42,.18*sin(T*2+i)*(o.walk?1:.2));path('M0 0 C-22 -6 -48 14 -44 44 C-40 70 -12 86 0 112 C12 86 40 70 44 44 C48 14 22 -6 0 0Z',i%2?leafA:leafB,ink,4);pop()}
 at(-8,0,1,(o.headTilt||0)+(role=='Jara'?.03*sin(4*T):0)+(o.tremble?.012*sin(T*31):0));jHead();if(o.tears>0)tears(60,-70,T,o.tears);pop()
 if(pose=='aim'){let d=o.draw??1;bow(330,-20,1,110*d)
  if(o.arrow!==false&&d>.05){let hx=A2[2][0];path(`M${hx} -26 L${hx+380} -26`,null,'#7a4a2a',5);path(`M${hx+380} -34 L${hx+400} -26 L${hx+380} -18Z`,'#9a9a9a',ink,2)}}
 if(pose=='hold'||o.bow=='hold')bow(122,250,.8,0,-.15)
 limb(A1,JS,30)
 if(pose=='pray')path('M100 130 Q100 70 124 40 Q146 70 140 130Z',JS)
 else el(A1[2][0],A1[2][1],18,15,JS,ink,2)
 pop()
 pop()
}
// ---------- scenery ----------
const LEAF='M0 0 C-22 -6 -48 14 -44 44 C-40 70 -12 86 0 112 C12 86 40 70 44 44 C48 14 22 -6 0 0Z'
function leaf(x,y,s,r,col){at(x,y,s,r);path(LEAF,col,ink,3/s);path('M0 4 L0 100',null,'rgba(20,50,20,.45)',2/s);pop()}
const CAN=[...Array(130)].map((_,i)=>{let a=rnd(i)*2*pi,r=Math.sqrt(rnd(i+300))
 return [Math.cos(a)*r*430,Math.sin(a)*r*230-20*Math.cos(a*2),.55+.45*rnd(i+600),rnd(i+900)*2*pi,[leafA,leafB,leafC,'#4a8a3e'][i%4]]})
function peepal(x,y,s,t,wind=1){at(x,y,s)
 path('M-80 0 Q-150 40 -240 40 L-250 60 L250 60 Q170 50 110 0 Q60 -260 90 -520 L-60 -520 Q-30 -260 -80 0Z',bark,ink,4)
 path('M-40 -60 Q-20 -250 -40 -480 M30 -40 Q50 -250 40 -480 M-10 -100 Q0 -300 -6 -470',null,'#4e2c18',4)
 path('M-30 -500 Q-180 -560 -330 -650 M40 -500 Q180 -580 340 -640 M0 -520 Q10 -640 -20 -760',null,bark,30)
 for(let [cx,cy,cs] of [[0,-700,1],[-260,-640,.7],[270,-630,.72]])for(let i=0;i<CAN.length;i+=(cs<1?2:1)){let [lx,ly,ls,lr,col]=CAN[i];leaf(cx+lx*cs,cy+ly*cs,ls*.9,lr+.08*wind*sin(t*1.7+i),col)}
 pop()}
function bush(x,y,s,t,seed=0){at(x,y,s);for(let i=0;i<26;i++){let a=-pi*rnd(i+seed),r=60+120*rnd(i+seed+40);leaf(Math.cos(a)*r*1.4,Math.sin(a)*r,.9+.5*rnd(i+seed+80),a+pi/2+.1*sin(t*1.5+i),[leafA,leafB,leafC][i%3])}pop()}
function grass(y,t,col='#6f8f3a',n=40,h=60,x0=-600,x1=1700){for(let i=0;i<n;i++){let x=x0+(x1-x0)*rnd(i+7),hh=h*(.6+.8*rnd(i+70));c.save();c.translate(x,y);c.rotate(.12*sin(t*1.4+i));path(`M-5 0 Q-3 ${-hh*.6} 0 ${-hh} Q3 ${-hh*.6} 5 0Z`,col,null);c.restore()}}
function ground(y,t){rect(-900,y,2900,1600,lg(y,y+700,[[0,'#c79c5e'],[1,'#8a6236']]));path(`M-900 ${y} H2000`,null,ink,3);grass(y+6,t)}
function sea(y){rect(-900,y,2900,90,lg(y,y+90,[[0,'#f2c9a0'],[1,'#5e9aa8']]));for(let i=0;i<10;i++)el(((i*170+T*12)%1700)-300,y+20+i%3*22,50,2,'rgba(255,250,232,.8)',null)}
function forestWorld(t,o={}){
 let dusk=o.dusk||0
 L(0,()=>{sky([[0,'#e4a35e'],[.3,'#f6cf8a'],[.46,'#fde6b6']]);sunDisc(760,760,58,.9);if(o.sky)o.sky()})
 L(.08,()=>{sea(800);hills(820,'#b7a37a',55,.006,3);birds(t,330,5,ink,.7)})
 L(.18,()=>{hills(900,'#8f9a68',80,.005,1);for(let i=0;i<6;i++)peepalS(-300+i*330,900,.32+.06*(i%2),t,'#6d8a52')})
 L(.32,()=>{hills(1010,'#6f8a4e',60,.007,5);for(let i=0;i<5;i++)peepalS(-200+i*420,1020,.45,t,'#557a40')})
 L(.6,()=>{ground(1150,t);for(let i=0;i<4;i++)bush(-250+i*480,1160,.5,t,i*30)})
 L(1,()=>{ground(1215,t);if(o.tree!==false)peepal(220,1235,1,t);rock(330,1255,1.2,'#7a5a42');o.mid&&o.mid()})
 L(1.4,()=>{o.front&&o.front()})
}
function peepalS(x,y,s,t,col){at(x,y,s);path('M-30 0 Q-10 -200 -20 -360 L20 -360 Q10 -200 30 0Z','#5a4030',null);for(let i=0;i<CAN.length;i+=3){let [lx,ly,ls,lr]=CAN[i];at(lx*.7,-480+ly*.7,ls,lr+.06*sin(t+i));path(LEAF,col,null);pop()}pop()}
function fgLeaves(t,side,dx=0,dy=0,s=1.3){for(let i=0;i<7;i++){let x=(side<0?-40:1120)+side*(-rnd(i+20)*90)+dx,y=150+i*260+dy;leaf(x,y,s*(.8+.4*rnd(i+5)),(side<0?-1.2:1.2)+.25*sin(t*1.2+i)+rnd(i)*.8,[leafC,leafA][i%2])}}
function fallLeaves(t,n,a=1){A(a,()=>{for(let i=0;i<n;i++){let y=((t*70*(1+rnd(i))+rnd(i+3)*2400)%2400)-300,x=rnd(i+9)*1200-60+50*sin(t*1.1+i);leaf(x,y,.32+.2*rnd(i+4),t*(1+rnd(i))+i,[leafB,'#c9a43a',leafA][i%3])}})}
function lightShaft(x,a,w=260){A(a,()=>{let g=c.createLinearGradient(x-w,0,x+w,0);g.addColorStop(0,'rgba(255,230,140,0)');g.addColorStop(.5,'rgba(255,236,160,.75)');g.addColorStop(1,'rgba(255,230,140,0)');c.fillStyle=g;c.fillRect(x-w,-400,2*w,2800)
 for(let i=0;i<26;i++){let y=1700-((T*120+i*97)%1900);dot(x+(rnd(i)-.5)*w*1.2,y,3+3*rnd(i+5),'rgba(255,245,200,.9)')}})}
function deerFace(x,y,s,a){A(a,()=>{at(x,y,s)
 path('M-60 -20 Q-20 -70 40 -60 Q80 -40 70 20 Q50 70 0 80 Q-40 70 -60 -20Z','#c8833d',ink,3)
 el(-40,-70,14,34,'#c8833d',ink,3,-.6);el(70,-60,14,34,'#c8833d',ink,3,.6)
 path('M-20 -70 L-40 -140 L-70 -170 M-36 -130 L-10 -160 M30 -66 L50 -140 L80 -168 M46 -130 L20 -160',null,'#7a4a2a',6)
 dot(-18,-10,8,ink);dot(38,-12,8,ink);el(10,50,16,10,ink,null)
 pop()})}
function shesha(t,a){A(a,()=>{let u=e(S(5)-.2,E(5)+1.2),x0=330+520*u,y0=930-60*u
 let p=new Path2D;p.moveTo(x0-220,y0+10);for(let i=1;i<=10;i++)p.lineTo(x0-220+i*22,y0+10+12*sin(i*1.1-T*4));paint(p,null,'rgba(255,255,255,.85)',10)
 el(x0+5,y0,16,11,'#ffffff',null);glow(x0,y0,140,.6,'255,255,255')})}
// ---------- scenes ----------
const KX=300,KY=880,KK=.85
const FOOT=[KX+KK*200,KY+KK*286]
function kState(t,extra={}){
 let four=gate(S(12)+2.2,S(17)+1.2,1.2)
 let arms=ARMS.rest
 if(t<SCN(2))arms=mixArm('rest','reach',e(S(2),S(2)+1.2)*(1-e(E(3)-.6,E(3)+.2)))
 else if(t>=SCN(5)&&t<SCN(6))arms=mixArm('rest','bless',e(S(17)+.1,S(17)+1.2))
 let arrow=t<SCN(2)||t>=S(11)+1.2?1:0
 return Object.assign({arms,four,arrow},extra)
}
function scene1(t){
 setCam(t,[[0,800,760,2.1],[S(1)+.5,770,800,1.85],[S(2),620,860,1.25],[E(3),600,880,1.2]])
 forestWorld(t,{mid:()=>{
  krishna(KX,KY,KK,kState(t))
  hunter(800,850,-.85,{legs:'kneel',pose:t<S(2)+.4?'plead':'pray',headTilt:-.12,tears:gate(.4,S(2)+1)})
 },front:()=>{fgLeaves(t,1,40);fallLeaves(t,8)}})
}
function scene2(t){
 setCam(t,[[SCN(2),540,620,1.0],[S(5),560,640,1.02],[S(6),420,880,1.15],[S(7),440,960,1.5],[S(8),FOOT[0]+10,FOOT[1]-20,3.1],[E(8),FOOT[0],FOOT[1]-10,3.3]])
 let lotusGlow=e(S(8)+.4,S(8)+1.4)
 forestWorld(t,{sky:()=>{},mid:()=>{
  krishna(KX,KY,KK,kState(t,{arrow:0}))
  if(lotusGlow>0){glow(FOOT[0],FOOT[1],160,.6*lotusGlow,'255,120,140');for(let i=0;i<10;i++){let r=40+60*((t*.6+i/10)%1);A(lotusGlow*(1-r/100),()=>{at(FOOT[0],FOOT[1],1,i*pi/5+t*.2);el(0,-r,8,18,'#ffb0c0',null);pop()})}}
 },front:()=>{let sweep=Math.min(1,(t-SCN(2))/4);fgLeaves(t,-1,-300*sweep,0,2.2);fgLeaves(t,1,300*sweep,0,2.2);fallLeaves(t,10)}})
 // Balarama leaves as a white serpent light towards the sea
 L(.08,()=>shesha(t,gate(S(5),E(5)+.6,.6)))
}
function hunterShot(t,o){
 L(0,()=>{sky([[0,'#e4a35e'],[.4,'#f6cf8a'],[.6,'#fde6b6']])})
 L(.15,()=>{hills(1000,'#8f9a68',80,.005,2);for(let i=0;i<6;i++)peepalS(-300+i*330,1000,.4,t,'#6d8a52')})
 L(.4,()=>{ground(1180,t);for(let i=0;i<4;i++)bush(-300+i*500,1190,.7,t,i*11)})
 L(1,()=>{ground(1300,t);hunter(560,1300-450*.95,.95,o);bush(980,1330,1.1,t,5);bush(150,1340,1.2,t,17)})
 L(1.4,()=>{grass(1500,t,'#4e6e2a',30,140);fgLeaves(t,-1,0,0,2.4)})
}
function povShot(t){
 let z=e(S(10),S(10)+1.6)
 setCam(t,[[0,FOOT[0],FOOT[1]-30,2.6+1.2*z]])
 forestWorld(t,{mid:()=>{krishna(KX,KY,KK,kState(t,{arrow:0}))
  deerFace(FOOT[0]+12,FOOT[1]-40,.55,.85*gate(S(10)+1.4,E(10)-.2,.8))}})
 // leaves crowd the frame, leaving a gap on the foot
 for(let i=0;i<34;i++){let a=i/34*2*pi,r=430+180*rnd(i)+20*sin(t+i),gap=1-.15*e(S(10),S(10)+2)
  leaf(540+Math.cos(a)*r*gap*1.2,900+Math.sin(a)*r*gap*1.5,3.2+rnd(i+3),a-pi/2+.1*sin(t*1.3+i),[leafC,leafA,'#244f22'][i%3])}
 A(.25,()=>rect(0,0,W,H,'#1d3a1a'))
}
function scene3(t){
 let pov=t>=S(10)&&t<E(10)-1
 if(pov)return povShot(t)
 if(t<S(10)){
  setCam(t,[[SCN(3),560,820,1.0],[E(9),600,780,1.35]])
  return hunterShot(t,{legs:'crouch',pose:'hold',headTilt:-.04})}
 let shoot=S(11)+.8
 if(t<shoot+.6){
  setCam(t,[[E(10)-1,640,700,1.5],[shoot,700,680,1.65]])
  return hunterShot(t,{legs:'crouch',pose:'aim',draw:t<shoot?e(E(10)-1,E(10)+.2):0,arrow:t<shoot})}
 // the arrow flies, then strikes the foot
 let hit=shoot+1.4
 setCam(t,[[shoot+.6,FOOT[0]+200,FOOT[1]-60,2.2],[hit,FOOT[0]+40,FOOT[1]-30,2.6],[E(11),FOOT[0]+20,FOOT[1]-40,2.4]])
 forestWorld(t,{mid:()=>{
  krishna(KX,KY,KK,kState(t,{arrow:t>=hit?1:0}))
  if(t<hit){let u=e(shoot+.6,hit),ax=FOOT[0]+760-760*u+0,ay=FOOT[1]-120+120*u;at(ax,ay,1,-.25);path('M0 0 L250 0',null,'#7a4a2a',6);path('M-14 0 L4 -8 L4 8Z','#9a9a9a',ink,2);for(let i=0;i<3;i++)path(`M${200+i*14} 0 L${218+i*14} -18 M${200+i*14} 0 L${218+i*14} 18`,null,red,3);pop()
   for(let i=0;i<6;i++)el(ax+260+i*40,ay+i*4,30,2,'rgba(255,255,255,.6)',null)}
  if(t>=hit)glow(FOOT[0],FOOT[1],220,.8*(1-e(hit,hit+.8)),'255,90,90')
 },front:()=>{fallLeaves(t,16,e(hit,hit+.3));if(t>hit)birds(t*2.4,300,7,ink,1.3)}})
}
function scene4(t){
 let fall=e(S(14)+.3,S(14)+1.8),lift=e(S(15)-.2,S(15)+.8)
 setCam(t,[[SCN(4),620,820,1.05],[S(12)+2,560,760,1.1],[S(13),420,640,1.35],[E(13),430,660,1.4],[S(14),540,880,1.15],[E(14),550,940,1.28],[E(16),550,900,1.32]])
 let jx=t<S(14)?1500-800*e(SCN(4),S(12)+3.2):700
 forestWorld(t,{mid:()=>{
  krishna(KX,KY,KK,kState(t,{glow:e(S(12)+2,S(12)+3.4)}))
  let lean=1.2*fall*(1-.8*lift)
  if(t<S(14)+.3)hunter(jx,KY+20,-.85,{walk:jx>701,pose:'hold',legs:'stand'})
  else {if(fall<1)A(1-fall,()=>bow(780,1200,.8,0,1.2));hunter(830,850,-.85,{legs:'kneel',pose:lift>.5?'plead':'ground',lean,tremble:t<S(15),tears:e(S(15),S(15)+1),headTilt:-.1*lift})}
 },front:()=>{fallLeaves(t,6);fgLeaves(t,1,60)}})
}
function scene5(t){
 let k3=S(17),k4=S(18),k5=S(19)
 let close=t<k4,face=[KX+KK*20,KY-KK*90]
 if(t<k4)setCam(t,[[SCN(5),face[0]+60,face[1]+60,2.2],[k4,face[0]+40,face[1]+40,2.45]])
 else if(t<k5)setCam(t,[[k4,790,700,2.0],[k5,780,720,2.2]])
 else setCam(t,[[k5,560,800,1.1],[E(19),560,760,1.05]])
 forestWorld(t,{mid:()=>{
  krishna(KX,KY,KK,kState(t,{four:1-e(SCN(5),k3+1.2),glow:1}))
  hunter(780,850,-.85,{legs:'kneel',pose:'pray',headTilt:-.14,tears:1-e(k4,k5)})
 },sky:()=>{},front:()=>{lightShaft(780,.8*e(S(19)+1,E(19)),220);fallLeaves(t,6)}})
}
function scene6(t){
 let n12=S(20),n13=S(21),n14=S(22),n15=S(23),n16=S(24)
 let shut=e(n14+1.2,n14+2.8),gone=e(n15+.2,n15+2.6)
 if(t<n14)setCam(t,[[SCN(6),520,720,.78],[n13,520,700,.8],[n14,520,680,.85]])
 else if(t<n16)setCam(t,[[n14,KX+KK*20+40,KY-KK*90+40,2.3],[n15,KX+40,KY-40,1.9],[n16,KX+80,KY+40,1.3]])
 else setCam(t,[[n16,420,720,1.0],[DURATION,500,520,1.08]])
 let circ=unit((t-n12)/(n13+.4-n12)),ang=circ*3*2*pi
 let rise=e(n13+.9,E(21)+.6)
 forestWorld(t,{sky:()=>{A(e(n16,n16+2),()=>{glow(540,360,500,.7);for(let i=0;i<30;i++)dot(rnd(i)*1080,rnd(i+9)*700,2+2*rnd(i+4),'rgba(255,248,220,'+(.5+.5*sin(t*2+i))+')')})},
  mid:()=>{
  let jx=220+Math.sin(ang)*460,jy=850+Math.cos(ang)*70,front=Math.cos(ang)>0
  let drawJ=()=>{if(circ<1)hunter(jx,jy,Math.sin(ang+pi/2)>0?.62:-.62,{walk:true,pose:'pray',legs:'stand'})
   else if(t<n13+.9)hunter(760,860,-.8,{legs:'kneel',pose:'pray',lean:.5*gate(n13,n13+.9,.4)})
   else A(1-e(E(21)-.4,E(21)+.6),()=>{lightShaft(760,1,180);let y=860-900*rise;
    at(760,y+430*.8,1);el(0,0,150,30,'#f7d27a',gold,4);for(let i=0;i<10;i++){c.save();c.rotate(i*pi/9-pi/2);el(0,-40,16,44,'#f8b0c0',gold,2);c.restore()}pop()
    hunter(760,y,-.8,{legs:'stand',pose:'pray'})})}
  if(circ<1&&!front)drawJ()
  A(1-gone,()=>krishna(KX,KY,KK,kState(t,{arrow:1-gone,shut,glow:.4+gone})))
  if(gone>0){glow(KX,KY,700*(.5+gone),.9*gone);for(let i=0;i<40;i++){let v=((t*.5+i/40)%1);dot(KX+(rnd(i)-.5)*360,KY+200-v*900,5*(1-v)+1,`rgba(255,220,120,${gone*(1-v)})`)}}
  if(circ>=1||front)drawJ()
 },front:()=>{fallLeaves(t,8)}})
 A(.45*gone*(1-e(n16,n16+1.5)),()=>rect(0,0,W,H,'#fff1c8'))
}
// ---------- sequencing ----------
const SC=[[0,scene1],[SCN(2),scene2],[SCN(3),scene3],[SCN(4),scene4],[SCN(5),scene5],[SCN(6),scene6]]
let buf=document.createElement('canvas'),bc=buf.getContext('2d',{alpha:false})
function stage(t){
 let i=Math.max(0,SC.findLastIndex(s=>t>=s[0]))
 c.save();SC[i][1](t);c.restore()
 let n=SC[i+1]
 if(n&&t>n[0]-.45){
  if(buf.width!=cv.width){buf.width=cv.width;buf.height=cv.height}
  let main=c,tr=main.getTransform();c=bc;c.setTransform(tr);c.lineJoin=c.lineCap='round';c.save();n[1](t);c.restore();c=main
  c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=e(n[0]-.45,n[0]);c.drawImage(buf,0,0);c.restore()}
}
let fabric=document.createElement('canvas');fabric.width=W;fabric.height=H
let g=fabric.getContext('2d'),im=g.createImageData(W,H),seed=5
for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 let k=4*(i+j*W);seed=seed*16807%2147483647
 let a=seed%31+5*sin(i*1.45+.5*sin(.03*j))+6*sin(j*1.9+.3*sin(i*.07))+4*sin(j*.03)*sin(i*.024)
 im.data.set([64,22,5,a],k)}
g.putImageData(im,0,0)
const LABELS=['FORGIVE ME','EARLIER','A MISTAKE','RECOGNITION','DO NOT FEAR','THE RETURN']
function lettering(){
 let times=[1,2,3,4,5,6].map(SCN),i=times.findLastIndex(x=>T>=x),label=LABELS[i]
 c.textAlign='center';c.textBaseline='middle'
 at(540,385);c.globalAlpha=e(times[i]+4.6,times[i]+3.8)*(i?e(times[i],times[i]+.4):1)
 c.font='700 49px Jost';let w=c.measureText(label).width/2+49
 rect(-w,-43,2*w,86,red);rect(-w,-39,2*w,3,gold);rect(-w,35,2*w,3,gold)
 petals(-w,0,1.08);petals(w,0,1.08)
 c.fillStyle=light;c.fillText(label,0,2);pop()
 let card=cues.find(a=>T>=a.start&&T<a.end)
 if(!card)return
 at(522,1433+7*(1-e(card.start,card.start+.22)))
 c.font='700 52px Jost'
 let lines=[[]],bold=false
 for(let word of card.text.split(' ')){
 let b=word.startsWith('**')||bold
 if(word.startsWith('**'))bold=true
 if(word.endsWith('**')||word.endsWith('**,')||word.endsWith('**.')||word.endsWith('**?'))bold=false
 let str=word.replaceAll('**',''),width=c.measureText(str+' ').width
 if(lines.at(-1).reduce((n,v)=>n+v.width,0)+width>790)lines.push([])
 lines.at(-1).push({str,width,b})}
 let h=lines.length*32+23
 let p=new Path2D();p.roundRect(-443,-h,886,h*2,23);paint(p,black,gold,6)
 for(let x of [-409,409])petals(x,0,.68)
 lines.forEach((line,j)=>{let x=-(line.reduce((n,v)=>n+v.width,0)-c.measureText(' ').width)/2;c.textAlign='left'
 for(let v of line){c.fillStyle=v.b?'#ffbf42':'#fff6de';c.fillText(v.str,x,2+63*(j-(lines.length-1)/2));x+=v.width}})
 pop()
}
window.render=t=>{
 T=t;c.setTransform(cv.width/W,0,0,cv.height/H,0,0);c.lineJoin=c.lineCap='round'
 role=turns.find(a=>T>=a.start&&T<a.end)?.role
 let u=t*30,n=Math.floor(u);mouth=(speech[n]||0)*(1-u+n)+(speech[n+1]||0)*(u-n)
 stage(t);c.drawImage(fabric,0,0,W,H)
 rect(0,0,W,H,'rgba(40,14,4,'+(.02+.9*e(DURATION-2.4,DURATION))+')')
 let v=c.createRadialGradient(540,960,700,540,960,1250);v.addColorStop(0,'rgba(30,10,0,0)');v.addColorStop(1,'rgba(30,10,0,.35)');rect(0,0,W,H,v)
 lettering()
}
window.DUR=DURATION;window.FPS=60;window.EV=[]
document.fonts.load('700 52px Jost').then(()=>{render(0);window.READY=true})
