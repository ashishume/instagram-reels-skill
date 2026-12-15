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
function head(){
 path('M-91 -158 Q-132 -55 -94 33 Q-61 74 -105 107 Q-13 110 6 -28 L41 -150Z',black)
 for(let i=0;i<6;i++)el(-85, i*22-75,22,19,black,red,2)
 path('M-62 -156 Q42 -181 64 -144 L74 -96 L106 -62 Q109 -55 76 -54 L82 -42 L74 -34 Q91 -3 53 0 L9 -5 L9 38 L-64 23Z',skin)
 path('M-42 -159 Q-21 -100 -47 -67 L-77 -118Z',black)
 path('M-8 -111 Q27 -143 64 -115 Q25 -122 -8 -100Z',black)
 eye(29,-90,1.08,1,1)
 path('M42 -150 L52 -122 L61 -150',null,light,6);dot(52,-140,4,red)
 el(64,-32,18,3+9*(role=='Raja'?mouth:0),red,ink,2)
 path('M77 -48 C31 -70 26 -25 -5 -55 Q-1 -12 46 -34 Q69 -45 83 -41Z',black)
 el(-50,-66,19,26,skin);petals(-51,-55,.78)
 el(-54,-12,17,27,gold);el(-54,-12,8,17,red);dot(-54,18,7,light,ink)
 // Kireetam
 path('M-119 -152 Q-87 -222 -61 -267 Q-35 -303 -22 -341 Q-7 -302 17 -273 Q47 -238 74 -159Z',gold)
 for(let i=0;i<4;i++){
 let w=36+18*i;at(-22,-284+33*i,w/100,0,.78)
 path('M-100 12 Q0 -60 100 12 L100 30 Q0 -14 -100 30Z',i%2?jade:red)
 for(let q=-4;q<5;q++)dot(q*21,-4+q*q*1.3,5);pop()}
 at(-22,-326,.72);path('M0 -59 Q43 -12 0 4 Q-43 -12 0 -59Z',red);dot(0,-22,10,gold);pop()
 path('M-114 -140 L-120 -196 Q-37 -160 63 -208 L72 -157 Q-13 -125 -114 -140Z',red)
 for(let i=0;i<12;i++)dot(-105+i*15,-154-i*i*.14,5,gold,ink)
 petals(-35,-178,1.23);petals(-104,-150,.68);petals(46,-189,.6)
}
function arm(pray,offer,back){
 let a=.89-.43*offer-.26*pray+(back?-.085+.085*pray:0),b=-.41+.35*offer-1.02*pray
 at(back?(-22-27*pray):-58,85,1,a)
 path('M-2 -33 Q-46 0 -3 32 L153 24 Q185 -5 152 -25Z',skin)
 path('M-12 -43 Q-58 1 -7 44 L89 34 L89 -34Z',jade)
 for(let x of [61,80,135])el(x,0,8,x==135?28:38,gold)
 petals(3,0,1.15);trim(24,-17,4,9)
 at(152,0,1,b-a)
 path('M-4 -25 Q-34 -2 -6 24 L132 16 Q171 33 207 2 Q213 -10 201 -9 L163 -6 Q184 -26 170 -28 L132 -15Z',skin)
 path('M150 5 L192 1 M151 12 L178 10',null,ink,2)
 for(let x of [103,114,125])el(x,0,6,21,x==114?red:gold)
 petals(0,0,.7);pop();pop()
}
function king(x,y,k,pray=0,offer=0,tilt=0){
 at(x,y,k)
 arm(pray,offer,true)
 path('M-72 225 Q-130 318 -129 567 L-12 579 L10 368 L42 570 L149 555 L90 214Z',gold)
 for(let i=-3;i<=3;i++) {at(i*19,260,1,-i*.053);path('M0 0 Q-15 116 0 276 L15 276Z',red,ink,2);pop()}
 path('M-94 266 Q-172 390 -158 511 Q-237 454 -181 214 L-134 39 L-52 23Z',red)
 path('M-64 4 Q-164 29 -103 150 L-79 251 L93 247 Q72 186 98 112 Q121 33 18 3Z',skin)
 path('M-99 57 Q-58 169 94 207 L95 252 Q-67 224 -124 101Z',red)
 path('M-104 87 Q-41 192 91 232',null,gold,7)
 for(let j=0;j<3;j++)for(let i=0;i<17;i++)dot(-71+i*9,38+j*17+sin(i*pi/16)*(42+j*12),6,j==1?gold:light,ink)
 petals(4,161,.8);path('M-91 237 Q0 254 101 237 L103 272 Q0 291 -93 268Z',jade)
 trim(-79,259,12,15,5);petals(6,264,1)
 at(-12,0,1,tilt+(role=='Raja'?.035*sin(4*T):0));head();pop()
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
// ---------- scene 1: the ocean at sunset ----------
function sceneSea(t){
 let rise=e(2.4,4.6),fx=740,fy=940-160*rise,fk=1.45,bob=10*sin(1.5*t)
 setCam(t,[[0,539,900,6.2],[2.4,539,895,5.4],[4.9,540,900,1],[5.2,540,900,1],[5.6,260,1150,2.1],[6.8,265,1140,2.2],[7.2,540,960,1],[9.7,540,980,1.06]])
 L(0,()=>{sky([[0,'#3b2a5e'],[.3,'#a2456d'],[.5,'#f0834a'],[.58,'#ffc46b']]);sunDisc(800,1050,85)})
 L(.08,()=>{for(let i=0;i<4;i++)cloud(((i*420+t*10)%1700)-250,330+i*120,.9+.2*(i%2),'rgba(255,186,170,.5)')})
 L(.15,()=>hills(1080,'#4a3560',90,.006,2,500,2000))
 L(.4,()=>waves(1070,0,.15))
 L(1,()=>{
  fish(fx,fy+bob,fk,0,.04*sin(t))
  if(t>7.3)spray(t,26,fx+260,fy-120,260,300,'rgba(240,255,255,'+.8*gate(7.4,9.4,.4)+')')
  waves(1110+bob,1,.25)
  waves(1300,2,.3)
  rock(160,1330,1.5,'#5b3f35');rock(360,1390,1.1,'#6e4a3a');palm(40,1260,.85,t)
  king(250,905,.42,0,.65+.12*sin(t*2),-.08)
 })
 L(1.3,()=>spray(t,30,-100,700,1300,900))
}
function waveWipe(t){
 let y=t<9.7?(H+60)+(-480-(H+60))*e(9.15,9.65):-480+(-2500+480)*e(9.75,10.3)
 let p=new Path2D;p.moveTo(-50,y+2400);p.lineTo(-50,y);for(let i=0;i<8;i++)p.quadraticCurveTo(i*160+30,y-70*(i%2?1:-1),i*160+80,y);p.lineTo(1130,y+2400);p.closePath()
 paint(p,lg(y,y+2400,[[0,'#3592a0'],[.5,'#19627d'],[1,'#3592a0']]),null)
 for(let k=0;k<3;k++){let q=new Path2D;q.moveTo(-50,y+k*30);for(let i=0;i<8;i++)q.quadraticCurveTo(i*160+30,y+k*30-50*(i%2?1:-1),i*160+80,y+k*30);paint(q,null,light,6-k*2)}
 spray(t,40,0,y-200,1080,260)}
// ---------- scene 2: the river ghat at dawn ----------
function riverWorld(t,o){
 L(0,()=>{sky([[0,'#f3c99a'],[.32,'#fde3b8'],[.45,'#fff0cf']]);sunDisc(790,690-40*e(9.7,16),62,.9)})
 L(.12,()=>{hills(780,'#b9c4b5',70,.005,1);birds(t,300,6,ink,.8)})
 L(.22,()=>{hills(640,'#a5b392',90,.004,4,-600,700);palace(330,560,.75,'#a88a6a','#e9d0a0')})
 L(.35,()=>{banyan(170,800,.55,t);palm(600,800,.42,t,1);palm(660,800,.36,t,2);shrine(840,800,.55,t)})
 L(.45,()=>{riverWater(795,t,'#cfe3dc','#6aa7b2');mist(815,t,.55)})
 L(.7,()=>{lily(720,1010,.9);lily(880,1070,1.1,.4);lotus(780,1000,.6,t);lily(960,950,.7);lily(120,960,.7,1);lotus(160,955,.5,t)})
 L(1,()=>{o.raja();steps(1180,[70,90,110,140,170,250,300]);rect(-900,1180,2900,10,'rgba(120,190,200,.6)');for(let i=0;i<6;i++)el(((i*230+t*30)%1500)-200,1186,40,3,'rgba(255,255,255,.7)',null);o.front&&o.front()})
 L(1.35,()=>{reeds(-60,1520,8,1.4,t);reeds(960,1580,6,1.3,t)})
}
function palmsTop(t){
 rect(0,0,W,H,lg(0,H,[[0,'#8fcdc9'],[1,'#3f8f9e']]))
 for(let i=0;i<9;i++){let r=((t*60+i*140)%900);el(200+i*90%700,300+i*170%1400,r*.5,r*.3,null,'rgba(255,255,255,'+(.25*(1-r/900))+')',3)}
 let sk='#e9935a',sd='#c96f3c'
 for(let s of [-1,1])flipX(540,s,()=>{path('M250 1920 L330 1250 Q350 1150 430 1120 L540 1130 L540 1240 Q480 1300 450 1400 L420 1920Z',sk,ink,4)
  for(let j=0;j<3;j++)el(372+j*4,1430+j*34,78,18,j==1?red:gold,ink,3,-.12)
  for(let k=0;k<4;k++){let a=pi*1.08+k*.2,px=540+268*cos(a),py=990+190*sin(a);c.save();c.translate(px,py);c.rotate(a+pi/2);path('M-26 40 Q-30 -40 0 -70 Q30 -40 26 40Z',sk,ink,3);path('M-14 -48 Q0 -62 14 -48',null,'#f7c9a0',4);c.restore()}
  c.save();c.translate(330,1050);c.rotate(-.5);path('M-24 60 Q-34 -30 0 -60 Q34 -30 24 60Z',sk,ink,3);c.restore()})
 el(540,1000,262,192,sk,ink,4);el(540,990,224,154,sd,null);path('M330 1010 Q540 1110 750 1010',null,'#a85a2c',4);el(540,986,208,140,'rgba(110,198,205,.92)',null)
 let ap=e(16.1,16.9)
 for(let i=0;i<3;i++){let r=((t-16.1)*90+i*60)%200;if(t>16.1)el(540,986,r,r*.62,null,'rgba(255,255,255,'+(.6*(1-r/200))+')',3)}
 if(ap>0)fish(545,985,.42*ap,0,.08*sin(t*3))
 for(let i=0;i<8;i++){let a=t*2+i;dot(420+i*30,930+12*sin(a),3,'rgba(255,255,255,.8)')}
}
function underwater(t){
 rect(0,0,W,H,lg(0,H,[[0,'#5fb7c0'],[.35,'#2a7f92'],[1,'#0b3048']]))
 for(let i=0;i<6;i++){let x=120+i*180+40*sin(t*.6+i);A(.13,()=>poly([[x-30,120],[x+30,120],[x+150,1900],[x-150,1900]],'#e8fbff',null))}
 let p=new Path2D;p.moveTo(0,150);for(let x=0;x<=1080;x+=60)p.lineTo(x,150+12*sin(x*.02+t*2));p.lineTo(1080,0);p.lineTo(0,0);paint(p,'#bfe9ea','#ffffff',4)
 path('M0 1760 Q300 1700 600 1760 T1200 1740 L1200 1920 L0 1920Z','#b8955f',null)
 for(let i=0;i<8;i++){let x=60+i*140;c.save();c.translate(x,1800);c.rotate(.1*sin(t*1.5+i));path('M0 0 Q-30 -120 10 -240 Q40 -330 0 -420',null,'#2f7a4f',14);c.restore()}
 for(let i=0;i<3;i++){let u=t-24.2;shadowFish(1400-u*170*(1+i*.25)+i*260,560+i*360+20*sin(t+i),1.5+.35*i)}
 let dart=e(27.8,29.1)
 fish(540+4*sin(t*40)*(1-dart),980-1250*dart,.36,0,-.6*dart)
 for(let i=0;i<24;i++){let y=1800-((t*160+i*97)%1800);dot(80+rnd(i)*920+10*sin(t*3+i),y,3+5*rnd(i+3),null,'rgba(255,255,255,.7)')}
}
function sceneRiver(t){
 if(t>=15.6&&t<19.9)return palmsTop(t)
 if(t>=24.2&&t<29.1)return underwater(t)
 setCam(t,[[9.7,430,900,1],[11.8,650,900,1],[12.3,390,800,1.55],[15.6,385,790,1.62],[19.9,410,860,1.35],[24.2,420,880,1.32],[29.1,370,960,1.5],[31.6,380,950,1.6],[34.3,520,430,1.0]])
 let kneel=gate(29.1,34.3,1)*(1-e(32.6,33.6)),ry=830+150*kneel
 let offer=t<11.8?.2:t<19.9?e(12,13):t<24.2?1-.7*e(22,23.2):t<29.1?.3:.3+.7*e(29.5,30.4)
 let tilt=t<19.9?-.12*e(12,13):t<24.2?.06*e(22,23):.04
 let [hx,hy]=hand(330,ry,.62,0,offer)
 riverWorld(t,{raja:()=>{
   king(330,ry,.62,0,offer,tilt)
   if(t>12.4&&t<15.6)for(let i=0;i<10;i++){let v=((t*1.3+i/10)%1);el(hx-10+i*3,hy+12+v*200,3,7+v*4,'rgba(170,225,235,.9)',null)}
   if(t>19.9&&t<24.2){let f=e(22.9,23.6);if(f<1)fish(hx+40*f,hy-6+(1190-hy)*f*f,.12,0,f);else for(let i=0;i<3;i++){let r=((t-23.6)*80+i*30)%140;el(hx+40,1192,r,r*.25,null,'rgba(255,255,255,'+(.7*(1-r/140))+')',3)}}
   if(t>=29.1){let g=e(32.8,33.8),gx=600+(hx-600-60)*g,gy=1180+(hy+60-1180)*g;let f=e(31.6,32.4);if(f<1)fish(hx+(600-hx)*f,hy-10-60*sin(f*pi)+(1110-hy)*f,.12,0,.2);ghada(gx,gy,.42)}
 }})
}
// ---------- scene 3: palace chamber, well, lotus lake, journey ----------
function chamberWorld(t,o){
 let light=e(36.4,37.6),nightCol='#1d2a55'
 L(.3,()=>{rect(-900,-900,2900,2100,lg(-900,1200,[[0,'#5e2416'],[1,'#8a3a22']]))
  for(let i=0;i<4;i++){let x=60+i*320;path(`M${x-110} 1180 L${x-110} 560 Q${x} 380 ${x+110} 560 L${x+110} 1180Z`,'#6e2a18',gold,6)}
  let jx=800,jy=600;rect(jx-130,jy-190,260,380,'#6b3520');c.save();let q=new Path2D;q.rect(jx-112,jy-172,224,344);c.clip(q)
  rect(jx-112,jy-172,224,344,lg(jy-172,jy+172,[[0,light>.5?'#ffd48a':nightCol],[1,light>.5?'#fff0cf':'#3a4a7a']]))
  if(light<1)A(1-light,()=>moon(jx-40+120*e(34.3,37),jy-60+40*e(34.3,37),34))
  if(light>0)A(light,()=>sunDisc(jx+30,jy+40,40))
  for(let a=-6;a<7;a++)for(let b=-9;b<10;b++)el(jx+a*36,jy+b*36,18,18,null,'#6b3520',5)
  c.restore();path(`M${jx-130} ${jy-190} h260 v380 h-260Z`,null,gold,8)
  for(let x of [180,420])diya(x,880,.9,t,x)})
 L(.55,()=>{rect(-900,1180,2900,1400,'#b97c46');for(let i=-10;i<11;i++)path(`M${540+i*40} 1180 L${540+i*260} 2600`,null,'#9a6034',3);for(let j=0;j<8;j++){let y=1180+j*j*18;path(`M-900 ${y} H2000`,null,'#9a6034',3)}rangoli(540,1450,1.1)})
 L(.62,()=>{pillar(70,1200,1050);pillar(1010,1200,1050);for(let i=0;i<3;i++)hangBell(330+i*210,-40,240+i*60,t,i)})
 if(light>0)L(.62,()=>A(light*.22,()=>{poly([[690,430],[910,430],[1000,1250],[480,1250]],'#fff3c4',null)}))
 L(.75,()=>{for(let [x,y] of [[230,1250],[860,1255],[400,1320]])diya(x,y,.8,t,x)})
 L(1,()=>{o.front()
  if(light>0)A(light*.8,()=>{for(let i=0;i<30;i++)dot(560+rnd(i)*360+20*sin(t*.7+i),500+((rnd(i+7)*700+t*25)%700),2+2*rnd(i+3),'rgba(255,245,210,.9)')})})
 L(1.3,()=>{rect(-300,-300,240,2700,'#3a1a10');rect(1140,-300,240,2700,'#3a1a10');for(let i=0;i<12;i++){let x=-40+i*100;at(x,40+10*sin(i),1,.05*sin(t+i));path('M0 0 L-24 70 L24 70Z',i%2?jade:red,ink,2);pop()}})
 A(.4*(1-light),()=>rect(0,0,W,H,'#10183a'))
}
function potTop(t){
 rect(0,0,W,H,'#a86a3a');for(let i=0;i<12;i++)for(let j=0;j<20;j++)path(`M${i*100} ${j*100} h100 v100`,null,'#8a5028',3)
 glow(540,960,800,.3,'255,220,150')
 el(540,960,410,410,'#bc4a22',ink,6);for(let i=0;i<36;i++)dot(540+372*cos(i*pi/18),960+372*sin(i*pi/18),7,gold,null)
 el(540,960,335,335,'#7a2c12',ink,4);el(540,960,320,320,lg(640,1280,[[0,'#4aa3ad'],[1,'#22616c']]),null)
 for(let i=0;i<3;i++){let r=(t*70+i*100)%300;el(540,960,r,r,null,'rgba(255,255,255,'+(.4*(1-r/300))+')',3)}
 let sq=1-.06*sin(t*4)
 at(560,980,1,-.55+.06*sin(t*2.4),1);c.scale(sq,1/sq);fish(0,0,1.28,0,0);path('M-190 -76 L-95 -58',null,ink,9);pop()
 for(let i=0;i<14;i++){let v=((t*1.1+i/14)%1),a=i*.45;dot(540+(330+v*260)*cos(a),960+(330+v*260)*sin(a),5*(1-v)+2,'rgba(150,215,225,.9)')}
}
function sceneChamber(t){
 if(t>=40.6&&t<44.3)return potTop(t)
 setCam(t,[[34.3,540,960,1],[37.3,540,960,1],[37.4,600,1050,1.15],[40.6,640,1060,1.8],[44.3,450,800,2.1],[47.2,455,805,2.2]])
 let walkIn=e(34.3,35.6),exit=e(36.3,37.3),closeup=t>=44.3
 let rx=closeup?470:-200+560*walkIn-700*exit,ry=closeup?860:820,rk=.68
 let carry=t<35.7,offer=closeup?.85*e(45.4,46.2):carry?.55:.2
 let wob=.06*sin(t*9)*gate(37.6,40.6,.4)
 chamberWorld(t,{front:()=>{
  rect(510,1200,260,46,'#6b3520');path('M510 1200 h260 v46 h-260Z',null,ink,3);for(let x of [530,730])rect(x,1246,22,50,'#4e2414')
  let [hx,hy]=hand(rx,ry,rk,0,offer),place=e(35.6,36.2)
  let walkB=closeup?0:Math.abs(sin(t*6))*8*(walkIn<1||exit>0?1:0)
  if(!closeup&&t<36.3)king(rx,ry-walkB,rk,0,offer,.02)
  if(t<36.2){let gx=hx+(640-hx)*place,gy=hy+70+(1130-hy-70)*place;ghada(gx,gy,.9*(.6+.4*place))}else ghada(640,1130,.9,wob)
  if(t>37.6&&t<40.6)for(let i=0;i<8;i++){let v=((t*1.4+i/8)%1);dot(560+i*22,1050-80*sin(v*pi),6*(1-v)+2,'rgba(140,210,220,.9)')}
  if(!closeup&&t>=36.3)flipX(rx,-1,()=>king(rx,ry-Math.abs(sin(t*6))*8,rk,0,.2,.02))
  if(closeup){king(rx,ry,rk,0,offer,.12);ghada(700,1200,1.25)}
 }})
}
function sceneWell(t){
 if(t>=49.5)return wellTop(t)
 setCam(t,[[47.2,540,1000,1],[49.5,540,1060,1.2]])
 let by=880+300*e(47.7,49.3)
 L(0,()=>sky([[0,'#9fd0e6'],[.25,'#fff0cf']]))
 L(.2,()=>{el(200,420,220,140,'#4f8f45',ink,3);el(880,400,240,150,'#4f8f45',ink,3)})
 L(.35,()=>{rect(-900,430,2900,720,'#e0a868');for(let i=-3;i<10;i++){let x=i*180;path(`M${x-60} 1150 L${x-60} 760 Q${x} 660 ${x+60} 760 L${x+60} 1150Z`,'#8a4a2a',ink,3)}rect(-900,400,2900,40,red);for(let i=-20;i<40;i++)path(`M${i*60} 400 l20 -40 l20 40Z`,red,null)})
 L(.6,()=>{rect(-900,1150,2900,1400,'#d6b48a');for(let j=0;j<8;j++)path(`M-900 ${1150+j*j*16} H2000`,null,'#b8956a',3)})
 L(1,()=>{
  king(130,960,.55,0,.3,-.04)
  rect(330,760,22,380,'#7a4a2a');rect(728,760,22,380,'#7a4a2a');rect(316,744,448,30,'#7a4a2a');path('M316 744 h448 v30 h-448Z',null,ink,3)
  at(540,800,1,t*3*gate(47.7,49.3,.2));el(0,0,34,34,'#a06a3a',ink,3);for(let i=0;i<4;i++){c.rotate(pi/4);path('M0 -30 L0 30',null,ink,3)}pop()
  path(`M540 834 L540 ${by}`,null,'#c9a46a',5);path('M506 800 L360 940',null,'#c9a46a',5)
  el(540,1120,232,62,'#a9a39a',ink,4);el(540,1120,192,46,'#1d2a30',null)
  if(by<1120){at(540,by,1);path('M-50 0 L50 0 L40 80 L-40 80Z','#c98b2a',ink,3);el(0,0,50,12,'#3a8f9a',ink,2);pop();fish(546,by-6,.2,0,-.3)}
  rect(308,1120,464,170,'#9e978d');for(let j=0;j<3;j++)for(let i=0;i<6;i++)path(`M${308+i*78+(j%2)*39} ${1120+j*57} h76 v55`,null,'#7a746c',3);path('M308 1120 v170 h464 v-170',null,ink,4);el(540,1120,232,62,null,ink,4)
  person(300,1000,.9,{robe:'#e9dcc0',turban:'#c0392b',pull:1});flipX(790,-1,()=>person(790,1000,.9,{robe:'#e6d3b0',turban:'#1f7a6a',pull:1}))
  rect(840,1170,140,120,'#e9c690');path('M840 1170 h140 v120 h-140Z',null,ink,3);for(let i=0;i<9;i++)el(910+30*cos(i),1150-40*rnd(i),14,8,'#3f8a3f',ink,1.5,i)
  peacock(1020-150*(t-47.2),1330,.8,t)})
}
function wellTop(t){
 rect(0,0,W,H,'#d6b48a');for(let i=0;i<12;i++)for(let j=0;j<20;j++)path(`M${i*100+(j%2)*50} ${j*100} h100 v100`,null,'#b8956a',3)
 el(540,960,480,480,'#a9a39a',ink,6);for(let i=0;i<30;i++){let a=i*pi/15;path(`M${540+390*cos(a)} ${960+390*sin(a)} L${540+480*cos(a)} ${960+480*sin(a)}`,null,'#7a746c',4)}
 el(540,960,390,390,'#2f7f8f',ink,5);glow(540,960,390,.2,'200,240,255')
 let g=e(49.6,50.8),burst=e(50.5,51.5)
 fish(560,980,.45+1.25*g,0,.3*sin(t*2))
 A(burst>0?1:0,()=>{for(let i=0;i<60;i++){let a=i*.105*pi*1.9,r=360+800*burst*(.6+.4*rnd(i));dot(540+r*cos(a),960+r*sin(a),10*(1-burst)+4,'rgba(150,215,225,.9)')}
  el(540,960,400+300*burst,400+300*burst,null,'rgba(200,240,255,'+(.6*(1-burst))+')',30)})
}
function sceneLake(t){
 setCam(t,[[51.5,540,960,1.08],[53.7,540,960,1.2]])
 let g=e(51.5,52.6),u=e(51.7,53.6)
 L(0,()=>{rect(-900,-900,2900,3700,'#7fae5a');for(let i=0;i<40;i++)el(rnd(i)*1080,rnd(i+40)*1920,30,10,'#6a9a48',null)})
 L(.6,()=>{for(let i=0;i<6;i++)el(90+i*190,430,90,70,'#3f7d3a',ink,3)})
 L(1,()=>{
  poly([[170,560],[910,560],[1060,1560],[20,1560]],'#d8c09a',ink,4);poly([[230,610],[850,610],[980,1500],[100,1500]],'#cbb08a',ink,3);poly([[290,660],[790,660],[900,1430],[180,1430]],'#bea27c',ink,3)
  poly([[330,700],[750,700],[840,1380],[240,1380]],lg(700,1380,[[0,'#7cc1c4'],[1,'#2f7f8f']]),ink,3)
  rect(870,420,20,150,red);rect(990,420,20,150,red);path('M850 430 Q940 300 1030 430Z',gold,ink,3);dot(940,330,10,red,ink)
  fish(560,1040,.8+.55*g,0,-.12+.05*sin(t*2))
  for(let i=0;i<4;i++)lily(470+i*60,960-30*g+6*sin(t*2+i),.55,i)
  lotus(520,930-30*g,.5,t);lotus(640,950-30*g,.45,t)
  swan(360-150*u,760-40*u,.7);flipX(780+170*u,-1,()=>swan(780+170*u,1300,.7))
  king(150,1330,.28,0,.8,-.1)})
}
function sceneJourney(t){
 let u=t-53.7,off=u*520
 CAM={x:540,y:960,z:1}
 rect(0,0,W,H,lg(0,1000,[[0,'#9fd3ea'],[1,'#fff1d0']]));sunDisc(860,420,60,.9)
 c.save();c.translate(-off*.12,0);hills(960,'#9fb5a0',110,.004,3,-400,2600);c.restore()
 let sea=e(55.6,57.2);poly([[1080-760*sea,980],[2000,980],[2000,1140],[1080-760*sea,1140]],'#3592a0',null);A(sea,()=>{for(let i=0;i<8;i++)el(1080-700*sea+i*120,1000+i%3*30,40,3,'#ffffff',null)})
 c.save();c.translate(-((off*.45)%600),0);for(let i=0;i<4;i++){let x=i*600;rect(x,1040,300,110,'#a9c66a');rect(x+300,1040,300,110,'#e2cf6a');hut(x+120,1040,.7);palm(x+420,1060,.55,t,i)}c.restore()
 rect(0,1150,W,1000,'#c9a46a');rect(0,1240,W,110,'#d9b27c');c.save();c.translate(-((off)%200),0);for(let i=0;i<8;i++)rect(i*200,1292,90,6,'#b8956a');c.restore()
 let grow=e(53.7,57.4),p=new Path2D;p.moveTo(-60,1150);for(let x=-60;x<=1140;x+=30)p.lineTo(x,1150-(40+40*grow)-18*sin(x*.012-t*3));for(let x=1140;x>=-60;x-=30)p.lineTo(x,1150+(10+20*grow)+12*sin(x*.012-t*3));p.closePath();paint(p,'rgba(110,200,215,.92)','#ffffff',4)
 for(let i=0;i<14;i++)dot(((i*90-t*200)%1200+1200)%1200-60,1120+20*sin(i),4,'#ffffff')
 fish(700,1110+8*sin(t*3),.22+.32*grow,0,.06*sin(t*3))
 king(330,1000-Math.abs(sin(t*6))*8,.42,0,.25,.02)
 c.save();c.translate(-((off*1.4)%700),0);for(let i=0;i<4;i++)reeds(i*700+80,1700,5,1.1,t);c.restore()
}
// ---------- scene 4 and 5: the shore ----------
function shoreWorld(t,o){
 let m=o.mood||0
 L(0,()=>{sky([[0,'#f5a25d'],[.42,'#ffd28a'],[.52,'#ffe9b8']]);A(m,()=>sky([[0,'#5d6976'],[.42,'#8f9ba3'],[.52,'#b9bfbd']]));sunDisc(880,900,80,1-m)})
 L(.1,()=>{for(let i=0;i<5;i++)cloud(((i*380+t*12)%1800)-300,280+i*110,1+.3*(i%2),m>.3?'rgba(70,78,92,.7)':'rgba(255,236,210,.6)')})
 L(.3,()=>{rect(-900,1000,2900,1600,lg(1000,1300,[[0,m>.3?'#5d7f88':'#3aa0a8'],[1,'#1f6b7d']]));for(let i=0;i<12;i++)el(((i*170+t*15)%1500)-200,1020+i%4*40,50,3,'rgba(255,255,255,.6)',null)})
 L(1,()=>{o.back&&o.back()
  waves(1170,1,m*.5)
  rect(-900,1240,2900,1400,lg(1240,1700,[[0,'#e9c48e'],[1,'#d9a86a']]));rect(-900,1240,2900,30,'#c99a64')
  for(let i=0;i<10;i++){let x=((i*210-t*10)%1600)-200;path(`M${x} ${1256+(i%3)*12} q60 ${-10-8*sin(t*2+i)} 120 0`,null,'rgba(255,255,255,.8)',4)}
  for(let i=0;i<8;i++){at(100+i*140,1380+rnd(i)*200,.5,i);path('M0 0 Q-20 -30 0 -40 Q20 -30 0 0Z','#f6d7c3',ink,2);pop()}
  o.front&&o.front()})
 L(1.25,()=>path('M-500 1560 Q300 1470 900 1540 T2000 1520 L2000 2600 L-500 2600Z','#dcae72',ink,3))
}
function sceneShore(t){
 let ex=760-139*2.2,ey=640-27*2.2
 setCam(t,[[57.4,300,1250,1.35],[58.2,300,1240,1.35],[61.6,520,640,1.0],[61.9,520,640,1.0],[62.0,215,1060,3.0],[63.8,220,1060,3.1],[63.9,330,1020,1.8],[68.6,340,1020,1.85],[68.7,470,650,1.6],[73.0,470,640,1.7],[73.1,ex,ey,6.0],[77.7,ex,ey,6.6],[77.8,215,1060,3.0],[81.8,220,1060,3.2],[81.9,300,1100,1.4],[84.3,300,1130,1.75],[84.4,450,920,1.1],[90.3,460,910,1.15]])
 let kneel=e(82,82.9),pray=e(82.4,83.6),lean=e(84.5,87),ry=1120+170*kneel
 shoreWorld(t,{mood:0,back:()=>{
   fish(760-120*lean,640+180*lean+10*sin(t*1.3),2.2,0,-.15*lean)
   if(t>68.7&&t<82)for(let i=0;i<34;i++)A(.8*gate(69,81,1)*(.5+.5*sin(t*4+i*2)),()=>dot(560+rnd(i)*700,520+rnd(i+30)*300,4+4*rnd(i+5),gold,null))
  },front:()=>{king(190,ry,.5,pray,0,-.08+.1*kneel)
   if(t>78&&t<90.3)tears(222,1068+170*kneel,t,gate(78.5,89,.6))}})
 if(t>63.9&&t<68.7){let a=gate(64,68.6,.6);A(a,()=>{c.save();let q=new Path2D;q.arc(720,620,250,0,2*pi);c.clip(q);let keep=CAM;CAM={x:192,y:1021,z:1.3};riverWorld(13,{raja:()=>king(330,830,.62,0,1,-.12)});CAM=keep;c.restore();el(720,620,250,250,null,gold,12);el(720,620,262,262,null,red,4);for(let i=0;i<3;i++)dot(330+i*45,860+i*40,8+i*4,'rgba(255,240,200,.85)')})}
 if(t>=73.1&&t<77.8){let a=gate(74,77.6,.8);chakra(470,930,95,t,a*.9);conch(380,950,.9,a*.9)}
 if(t>79&&t<82)A(.4*gate(79,82,.6),()=>rect(0,0,W,H,lg(0,0,[[0,'rgba(20,10,20,0)'],[1,'rgba(20,10,20,.8)']],0,W)))
 let fl=gate(82,85.5,1);if(fl>0){glow(540,620,1100,.35*fl);A(.1*fl,()=>rect(0,0,W,H,'#ffcf6a'))}
 if(t>84.3)for(let i=0;i<26;i++){let x=((rnd(i)*1300+t*60)%1300)-100,y=((rnd(i+9)*2000+t*90)%2000)-40;at(x,y,1,t*2+i);path('M0 -12 Q8 0 0 12 Q-8 0 0 -12Z','#f29bb0',ink,1.5);pop()}
}
function timelapse(t){
 let u=(t-93.9)/3.1,ph=u*7,fr=ph%1,day=.5-.5*cos(2*pi*fr)
 rect(0,0,W,H,lg(0,1100,[[0,'#1c2346'],[1,'#3a4a7a']]));A(day,()=>rect(0,0,W,H,lg(0,1100,[[0,'#9fcfe6'],[1,'#fff0cf']])))
 let a=pi+pi*fr;if(day>.2)sunDisc(540+460*cos(a),1050+520*sin(a),60);else moon(540+460*cos(a),1050+520*sin(a),36)
 for(let j=0;j<Math.min(7,Math.floor(ph)+1);j++){dot(200+j*113,330,30,gold,red);petals(200+j*113,330,.6)}
 A(u*.6,()=>{for(let i=0;i<6;i++)cloud(((i*300+t*80)%1600)-250,500+(i%3)*90,1.2,'rgba(60,66,82,.8)')})
 hills(1000,'#6a7a5a',120,.004,2);palace(540,940,1.1,'#5a3a2a',day>.5?null:'#ffd27a');for(let i=0;i<5;i++)hut(80+i*240,1130,.8)
 rect(0,1130,W,800,'#7a6a4a');for(let i=0;i<5;i++)palm(40+i*250,1200,.7,t,i)
 A(.35*u,()=>rect(0,0,W,H,'#2a3040'))
}
function worlds(t){
 rect(0,0,W,H,'#2a2440')
 let P=[[380,'#f7e7b8'],[790,'#bfe0f0'],[1200,'#a9c66a']]
 P.forEach(([y,col],i)=>{rect(90,y,900,370,col);path(`M90 ${y} h900 v370 h-900Z`,null,gold,8)
  if(i==0){cloud(300,y+260,1,'#ffffff');cloud(780,y+280,.9,'#ffffff');palace(540,y+230,.6,gold,null)}
  if(i==1){sunDisc(780,y+130,50);birds(t,y+120,4,ink,1)}
  if(i==2){hills(y+260,'#7a9a4a',60,.01,1,90,990);for(let k=0;k<3;k++)hut(250+k*250,y+330,.7);palm(870,y+350,.5,t)}})
 let wy=1620-1360*e(97.2,99.4)
 c.save();let q=new Path2D;for(let [y] of P)q.rect(90,y,900,370);c.clip(q)
 let p=new Path2D;p.moveTo(0,2000);p.lineTo(0,wy);for(let x=0;x<=1080;x+=40)p.lineTo(x,wy+18*sin(x*.02+t*4));p.lineTo(1080,2000);p.closePath();paint(p,'rgba(31,107,125,.88)','#ffffff',4)
 c.restore()
}
function sceneWarn(t){
 if(t>=93.9&&t<97)return timelapse(t)
 if(t>=97&&t<99.5)return worlds(t)
 let m=t<99.5?.2:t<101.8?.6:.75
 let ry=1290
 if(t<93.9){setCam(t,[[90.3,560,880,1.1],[93.9,560,900,1.2]])
  return shoreWorld(t,{mood:m,back:()=>fish(760,640+10*sin(t*1.3),2.2,0,0),front:()=>{A(.3,()=>el(700,1320,500,70,'#2a1a10',null));deer(600,1290,.5,t);cow(820,1300,.5,t,1);person(450,1250,.5,{turban:red});person(960,1255,.48,{robe:'#e6c48a'});king(190,ry,.5,1,0,0)}})}
 if(t<101.8){setCam(t,[[99.5,215,1220,3.0],[101.8,220,1215,3.2]]);return shoreWorld(t,{mood:m,front:()=>king(190,ry,.5,1,0,-.1)})}
 setCam(t,[[101.8,560,1000,1],[104,520,1060,1.1],[106.2,420,1080,1.05],[108.9,500,1000,1.0],[111.2,520,980,1.05],[111.6,215,1060,3.0],[113.2,220,1060,3.1],[113.3,520,820,1.2],[116.1,520,860,1.25]])
 let bx=1500-900*e(101.8,103.6),fishOn=t>=113.2
 shoreWorld(t,{mood:m,back:()=>{
   if(fishOn)fish(780,660+640*e(114.6,116)+10*sin(t*1.3),2.0,0,.1*e(114.6,116))
   let arrived=[0,1,2,3,4,5,6].filter(i=>T>=107.2+i*.28).length
   RN=t<106.2?0:arrived;boat(bx,1180+8*sin(t*1.5),.7,false);RN=7
   A(gate(101.8,106,1)*.8,()=>mist(1100,t,.9))},
  front:()=>{
   if(t>=104&&t<106.6){path('M260 1300 L470 1150',null,'#7a4a2a',14);for(let i=0;i<3;i++){let u=((t-104)/1.6+i/3)%1;person(120+350*u,1300-150*u,.42,{carry:'sack',walk:1,ph:i})}}
   if(t>=106.2&&t<108.9){for(let i=0;i<7;i++){let u=e(106.2+i*.28,107.2+i*.28);if(u<1)rishi(-120+640*u,1150-110*u*u,.42,i,true)}
    for(let i=0;i<2;i++){let u=e(106.8+i*.4,108.6+i*.3);deer(-200+560*u,1290+i*30,.45,t,i);cow(-420+560*u,1300+i*20,.42,t,i)}}
   king(190,t<111.6?1120:1120,.5,0,.15,-.04)}})
 if(t>=113.2)for(let i=0;i<3;i++){let r=((t-114.8)*120+i*60)%260;if(t>114.8)el(780,1180,r,r*.2,null,'rgba(255,255,255,'+(.7*(1-r/260))+')',4)}
}
// ---------- scene 6: the flood and the return ----------
function sceneFlood(t){
 if(t>=131.3&&t<133.6)return knot(t)
 let s=1-e(143.6,147.5),bob=14*sin(1.4*t)*s+4*sin(t)
 let bx=330,by=1150+bob,bk=.72,br=.06*sin(t*1.2)*s
 let reveal=e(119.2,122.4),fx=900,fy=930+520*(1-reveal)+10*sin(t*1.3)
 let m=t<133.6?1:t<140.3?1-2*e(133.6,134.4):-1+2*e(140.3,141.0)
 if(t>=143.6)m=1-2*e(144,145)
 WOFF=t>=133.6&&t<143.6?(t-133.6)*260:0
 setCam(t,[[116.1,540,960,1],[118.6,540,980,1.02],[118.7,760,1150,1.3],[122.6,780,900,1.15],[122.7,780,820,1.3],[126.5,760,800,1.4],[126.6,560,980,1.1],[131.3,560,960,1.15],[133.6,580,1000,1.0],[136.5,600,980,1.05],[136.6,455,960,3.3],[140.2,458,955,3.4],[140.3,fx-139*1.3,fy-35,5],[143.5,fx-139*1.3,fy-35,5.4],[143.6,560,980,1.5],[149,580,900,.78]])
 let flash=0;for(let a of [116.8,119.6,124.2,128.9,134.1,138.4])flash=Math.max(flash,e(a,a+.05)*e(a+.4,a+.1))
 L(0,()=>{sky([[0,'#0f1530'],[.6,'#2a3560'],[1,'#3d4a72']]);A(1-s,()=>{sky([[0,'#f7b98b'],[.5,'#ffe1b5'],[.6,'#fff0d6']]);sunDisc(620,1000,90,1)})})
 L(.12,()=>{for(let i=0;i<6;i++)cloud(((i*330+t*40)%1800)-300,240+(i%3)*130,1.6,`rgba(28,32,58,${.85*s})`)
  if(flash>0)A(flash*s,()=>{let x=200+((Math.floor(t)*337)%700);let p=new Path2D;p.moveTo(x,0);for(let k=1;k<9;k++)p.lineTo(x+(rnd(k+Math.floor(t))-.5)*120,k*110);paint(p,null,'#f4f6ff',8)})})
 L(.3,()=>{let sink=160*e(116,124);for(let i=0;i<4;i++){at(130+i*260,1010+sink+i%2*20,.7+.2*(i%2));c.globalAlpha=.85;path('M-137 0 L-120 -66 L-90 -66 L-90 -162 L-67 -162 L-67 -221 L-39 -221 L0 -315 L39 -221 L67 -221 L67 -162 L90 -162 L90 -66 L120 -66 L137 0Z','#2b2f4a',null);pop()}})
 L(.4,()=>{c.save();c.translate(-WOFF*.4%620,0);waves(1000,0,s);c.restore()})
 L(1,()=>{
  if(t>118.7)glow(860,1120,600*(.4+.6*e(118.7,121)),.75*e(118.7,120.5))
  if(reveal>0||t>=119){glow(fx,fy,560,.6*reveal);fishM(fx,fy,1.3,1,.015*sin(t),m)
   if(t<124)for(let i=0;i<20;i++){let v=((t*1.5+i/20)%1);dot(fx-200+i*22,fy-80+v*220,4,'rgba(255,230,150,.8)')}}
  if(t>=133.6&&t<143.6)for(let i=0;i<30;i++){let v=((t*.8+i/30)%1);dot(fx-m*(260+v*500),fy+40+30*sin(i)+v*40,6*(1-v)+2,`rgba(255,215,100,${.9*(1-v)})`)}
  at(bx,by,1,br);boat(0,0,bk,true);pop()
  if(t>=126.5){let u=e(126.5,129.4),tie=e(129.4,131.3)
   let px=bx+317*bk,py=by-82*bk,hx=fx+m*(-132*1.3),hy=fy-88*1.3-150
   let sx=640,sy=1220,tx=sx+(hx-sx)*tie,ty=sy-420*u+(hy-(sy-420))*tie
   let v=new Path2D;v.moveTo(px+(sx-px)*(1-tie),py+(sy-py)*(1-tie));v.bezierCurveTo(sx-120*u,sy-160*u,tx-140*u,ty+40,tx,ty)
   for(let [col,w] of [[ink,40],[jade,30],['#2f9a7a',14]])paint(v,null,col,w);c.setLineDash([4,18]);paint(v,null,gold,6);c.setLineDash([])
   at(tx,ty,1.8*u*(1-.5*tie),-.5);path('M0 30 Q-70 -10 -40 -70 Q0 -96 40 -70 Q70 -10 0 30Z',jade,ink,4);path('M-24 -50 Q0 -64 24 -50',null,gold,5);dot(-14,-34,6,'#ffe28a',ink);dot(14,-34,6,'#ffe28a',ink);path('M0 30 L-6 48 M0 30 L6 48',null,red,3);pop()}
  c.save();c.translate(-WOFF%620,0);waves(1190+bob,1,s);c.restore();c.save();c.translate(-WOFF*1.3%620,0);waves(1300-bob,2,s);c.restore()
  if(t>136.6&&t<140.3)tears(bx+180*bk+12,by-262*bk,t,gate(137,140,.5))
 })
 rain(t,.55*s,t>122.7&&t<126.5?.25:1)
 if(flash>0)A(.45*flash*s,()=>rect(0,0,W,H,'#e8ecff'))
}
function knot(t){
 rect(0,0,W,H,lg(0,H,[[0,'#151b38'],[1,'#2a3560']]));glow(820,700,700,.45)
 let tg=e(131.6,133),pull=.08*tg
 at(820,760,2.6,.15);path('M-12 6 Q-89 -91 -19 -192 Q-42 -97 42 -13Z',gold,ink,3);path('M-2 -14 Q-55 -86 -30 -154',null,light,6);pop()
 path('M880 1000 Q760 1400 980 1920 L1200 1920 L1200 900Z','#ffbc26',ink,4);for(let i=0;i<6;i++)for(let k=0;k<3;k++){at(900+k*90+(i%2)*45,1130+i*130,.9);path('M-20 -23 Q34 0 -20 23 Q-3 0 -20 -23Z',(i+k)%2?red:jade,ink,2);pop()}
 let [hx,hy]=hand(250,820,1.05,0,1-pull)
 let r=110-50*tg
 let v=new Path2D;v.moveTo(-100,1500);v.bezierCurveTo(150,1300,hx-120,hy+40,hx,hy);v.bezierCurveTo(hx+120,hy-40,780-r,700,780-r*.2,690)
 for(let [col,w] of [[ink,40],[jade,30],['#2f9a7a',14]])paint(v,null,col,w)
 for(let [col,w] of [[ink,40],[jade,30]])el(800,690,r,r*.5,null,col,w);c.setLineDash([4,18]);paint(v,null,gold,6);c.setLineDash([])
 king(250,820,1.05,0,1-pull,.06)
 rain(t,.45,1)
}
// ---------- sequencing ----------
const SC=[[0,9.7,sceneSea],[9.7,34.3,sceneRiver],[34.3,47.2,sceneChamber],[47.2,51.5,sceneWell],[51.5,53.7,sceneLake],[53.7,57.4,sceneJourney],[57.4,90.3,sceneShore],[90.3,116.1,sceneWarn],[116.1,150,sceneFlood]]
let buf=document.createElement('canvas'),bc=buf.getContext('2d',{alpha:false})
function stage(t){
 let i=Math.max(0,SC.findLastIndex(s=>t>=s[0]))
 c.save();SC[i][2](t);c.restore()
 let n=SC[i+1]
 if(n&&i>0&&t>n[0]-.45){
  if(buf.width!=cv.width){buf.width=cv.width;buf.height=cv.height}
  let main=c,tr=main.getTransform();c=bc;c.setTransform(tr);c.lineJoin=c.lineCap='round';c.save();n[2](t);c.restore();c=main
  c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=e(n[0]-.45,n[0]);c.drawImage(buf,0,0);c.restore()}
 if(t>9.1&&t<10.4)waveWipe(t)
}

let fabric=document.createElement('canvas');fabric.width=W;fabric.height=H
let g=fabric.getContext('2d'),im=g.createImageData(W,H),seed=5
for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 let k=4*(i+j*W);seed=seed*16807%2147483647
 let a=seed%31+5*sin(i*1.45+.5*sin(.03*j))+6*sin(j*1.9+.3*sin(i*.07))+4*sin(j*.03)*sin(i*.024)
 im.data.set([64,22,5,a],k)}
g.putImageData(im,0,0)
function lettering(){
 let times=[0,9.7,34.3,57.4,90.3,116.1],i=times.findLastIndex(x=>T>=x),label=['DON’T LET GO','EARLIER','OVERNIGHT','WHO ARE YOU?','SEVEN DAYS','MATSYA AVATAR'][i]
 c.textAlign='center';c.textBaseline='middle'
 at(540,385);c.globalAlpha=e(times[i]+4.6,times[i]+3.8)*(i?e(times[i],times[i]+.4):1)
 c.font='700 49px Jost';let w=c.measureText(label).width/2+49
 rect(-w,-43,2*w,86,red);rect(-w,-39,2*w,3,gold);rect(-w,35,2*w,3,gold)
 petals(-w,0,1.08);petals(w,0,1.08)
 c.fillStyle=light;c.fillText(label,0,2);pop()
 let card=cues.find(a=>T>=a.start&&T<a.end)
 if(!card)return
 at(522,1433+7*(1-e(card.start,card.start+.22)));c.globalAlpha=e(143.6,143.23)
 c.font='700 52px Jost'
 let lines=[[]],bold=false
 for(let word of card.text.split(' ')){
 let b=word.startsWith('**')||bold
 if(word.startsWith('**'))bold=true
 if(word.endsWith('**'))bold=false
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
 rect(0,0,W,H,'rgba(40,14,4,'+(.02+.88*e(146.3,149))+')')
 let v=c.createRadialGradient(540,960,700,540,960,1250);v.addColorStop(0,'rgba(30,10,0,0)');v.addColorStop(1,'rgba(30,10,0,.35)');rect(0,0,W,H,v)
 lettering()
}
window.DUR=149;window.FPS=60;window.EV=[]
document.fonts.load('700 52px Jost').then(()=>{render(0);window.READY=true})
