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
function el(x,y,a,b,f,s=ink,w=3,r=0){let p=new Path2D;p.ellipse(x,y,Math.abs(a),Math.abs(b),r,0,2*pi);paint(p,f,s,w)}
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
// ===================== Krishna and Jara =====================
const KS='#2f5596',KS2='#5b8fd0',JS='#a4572c',pita='#f5b81f',leafA='#3f7d3a',leafB='#5f9a45',leafC='#2c6a38',bark='#6b3f24'
const S=i=>cues[i].start,E=i=>cues[i].end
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
// ===================== Gandhari Ka Shraap: puppets in the Matsya style =====================
// Everything above this line is shared with the Matsya and Krishna-and-Jara reels.
const SCN_HEAD=[0,12.7,46.5,85.8,121.6,146]
const sari='#7b2b26',gskin='#e8a56a',grey='#c9c1b5',saff='#e0782a',fair='#f6dcc0',dark='#7a4326',iron='#7d848c'
// ---------- generic Tholu Bommalata figure, drawn facing right ----------
const PO={rest:[.89,-.41],offer:[.46,-.06],pray:[.63,-1.43],point:[-.1,-.2],raise:[-1.05,-1.65],down:[1.32,1.48],lap:[1.25,-.05],up:[-.55,-1.25],hold:[1.05,.15],cup:[.95,-1.1],out:[.25,.05],swing:[-1.6,-2.4],bow:[.3,-.05]}
const PP=p=>typeof p=='string'?PO[p]:p
function mixP(p,q,u){p=PP(p);q=PP(q);return [p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u]}
function handAt(x,y,k,ab,back,d=1){let [a,b]=PP(ab);return [x+d*k*((back?-22:-58)+152*cos(a)+185*cos(b)),y+k*(85+152*sin(a)+185*sin(b))]}
function fArm(ab,back,o,prop){
 let [a,b]=PP(ab),sk=o.skin,orn=o.orn||gold
 at(back?-22:-58,85,1,a)
 path('M-2 -33 Q-46 0 -3 32 L153 24 Q185 -5 152 -25Z',back&&o.shade?o.shade:sk)
 if(o.sleeve)path('M-12 -43 Q-58 1 -7 44 L89 34 L89 -34Z',o.sleeve)
 for(let x of [61,80])el(x,0,8,o.sleeve?38:30,orn);el(135,0,8,28,orn)
 if(o.sleeve){petals(3,0,1.15,10,o.pet||red);trim(24,-17,4,9)}
 at(152,0,1,b-a)
 path('M-4 -25 Q-34 -2 -6 24 L132 16 Q171 33 207 2 Q213 -10 201 -9 L163 -6 Q184 -26 170 -28 L132 -15Z',back&&o.shade?o.shade:sk)
 path('M150 5 L192 1 M151 12 L178 10',null,ink,2)
 for(let x of [103,114,125])el(x,0,6,21,x==114?red:orn)
 petals(0,0,.7,10,o.pet||red)
 if(prop){at(170,0,1,-b-(o.lean||0));prop();pop()}
 pop();pop()}
const BEARD='M84 -42 Q102 40 52 110 Q18 160 -22 122 Q-54 76 -64 20 L9 38 L53 0Z'
const MUST='M77 -48 C31 -70 26 -25 -5 -55 Q-1 -12 46 -34 Q69 -45 83 -41Z'
function headG(o){
 let h=o.head||{},hair=h.hair||black,sk=o.skin
 if(h.gear=='krishna'){kHead(h.shut||0);if(h.smile)A(h.smile,()=>path('M50 -22 Q66 -12 82 -27',null,ink,3));return}
 if(h.veil){at(0,0,1,.04*sin(T*1.7));path('M-122 -172 Q-30 -240 58 -166 L64 -140 Q-20 -188 -86 -132 Q-150 30 -116 250 Q-196 120 -164 -40Z',h.veil);trim(-150,-20,1,0,5);pop()}
 if(h.gear=='knot'){el(-104,-118,44,40,hair,ink,3);el(-104,-118,24,20,null,'rgba(0,0,0,.18)',3)}
 if(!h.short)path('M-91 -158 Q-132 -55 -94 33 Q-61 74 -105 107 Q-13 110 6 -28 L41 -150Z',hair)
 if(h.gear=='wild')for(let i=0;i<7;i++)path(`M${-90+i*24} -150 L${-110+i*28} ${-210-12*(i%2)} L${-70+i*24} -160Z`,hair)
 path(FACE,sk)
 path('M-64 -152 Q0 -196 62 -146 L46 -150 Q0 -168 -60 -140Z',hair)
 path('M-42 -159 Q-21 -100 -47 -67 L-77 -118Z',hair)
 if(h.grey)path('M-44 -150 Q-30 -110 -46 -80',null,grey,8)
 path('M-8 -111 Q27 -143 64 -115 Q25 -122 -8 -100Z',h.brow||hair)
 if(h.blind){
  for(let s of [0,1]){let w=sin(T*2.2+s)*(h.wind||1);path(`M-74 ${-104+s*14} Q-140 ${-96+s*20+18*w} -200 ${-86+s*28+30*w} L-196 ${-70+s*28+30*w} Q-140 ${-80+s*20+18*w} -74 ${-90+s*14}Z`,h.blind,ink,2)}
  path('M-72 -124 L72 -130 L90 -84 L-72 -78Z',h.blind,ink,3);path('M-70 -116 L76 -122',null,'rgba(255,230,200,.25)',3)
 } else eyeS(29,-90,1.08,1,h.ph||1,h.shut||0)
 if(h.tilak)path('M42 -150 L52 -122 L61 -150',null,light,6)
 if(h.beard){at(0,0,1,0,h.bl||1);path(BEARD,h.beard);for(let i=0;i<4;i++)path(`M${40-i*18} ${20+i*6} Q${34-i*20} ${70+i*10} ${10-i*14} ${110+i*4}`,null,'rgba(120,100,80,.35)',2);pop()}
 el(64,-32,16,2.5+9*(o.who&&role==o.who?mouth:0),h.lip||red,ink,2)
 if(h.smile)A(h.smile,()=>path('M50 -22 Q66 -12 82 -27',null,ink,3))
 if(h.must)path(MUST,h.must)
 el(-50,-66,19,26,sk)
 if(o.female){el(-54,-22,10,14,gold,ink,2);dot(-54,-4,6,red,ink)}else if(h.ear!==false){el(-54,-12,13,20,gold);dot(-54,10,6,light,ink)}
 let g=h.gear
 if(g=='kireet'){
  path('M-119 -152 Q-87 -222 -61 -267 Q-35 -303 -22 -341 Q-7 -302 17 -273 Q47 -238 74 -159Z',h.crown||gold)
  for(let i=0;i<4;i++){let w=36+18*i;at(-22,-284+33*i,w/100,0,.78);path('M-100 12 Q0 -60 100 12 L100 30 Q0 -14 -100 30Z',i%2?jade:red);for(let q=-4;q<5;q++)dot(q*21,-4+q*q*1.3,5);pop()}
  path('M-114 -140 L-120 -196 Q-37 -160 63 -208 L72 -157 Q-13 -125 -114 -140Z',red);for(let i=0;i<12;i++)dot(-105+i*15,-154-i*i*.14,5,gold,ink);petals(-35,-178,1.1)}
 if(g=='band'){path('M-104 -146 L-100 -206 L-66 -176 L-34 -222 L-2 -180 L30 -216 L60 -158 Q-20 -136 -104 -146Z',h.crown||gold);for(let i=0;i<8;i++)dot(-92+i*20,-160+i*.5,4.5,red,ink);dot(-34,-204,8,jade,ink)}
 if(g=='turban'){let tc=h.tc||red;el(-20,-168,96,50,tc,ink,3);for(let i=0;i<3;i++)path(`M${-110} ${-170+i*16} Q-20 ${-206+i*18} 72 ${-160+i*10}`,null,'rgba(255,240,200,.45)',4);dot(46,-188,10,gold,ink);path('M46 -196 Q30 -240 8 -262',null,h.plume||light,7)}
 if(g=='jata'){el(-30,-200,54,56,hair,ink,3);el(-30,-250,36,32,hair,ink,3);for(let i=0;i<9;i++)dot(-80+i*12,-168-sin(i*.4)*6,4.5,'#6b3a1f',null);path('M-70 -240 Q-30 -280 10 -238',null,'rgba(0,0,0,.18)',3)}
 if(g=='shikha')path('M-40 -176 Q-70 -230 -40 -260 Q-30 -220 -10 -186Z',hair)
}
function fig(x,y,k,o){
 let d=o.dir||1,bob=o.walk?Math.abs(sin(T*5+(o.ph||0)))*10:0,br=1+.012*sin(T*1.6+(o.ph||0)),bd=o.body||'dhoti'
 at(x,y-bob*k,k*d,(o.lean||0)*d,k*br)
 fArm(o.armB||o.arm||'rest',true,o,o.propB)
 if(bd=='dhoti'){
  path('M-72 225 Q-130 318 -129 567 L-12 579 L10 368 L42 570 L149 555 L90 214Z',o.dhoti||gold)
  for(let i=-3;i<=3;i++){at(i*19,260,1,-i*.053);path('M0 0 Q-15 116 0 276 L15 276Z',o.pleat||red,ink,2);pop()}
  el(-70,584,50,15,o.skin);el(104,568,50,15,o.skin)
 } else if(bd=='seated'){
  path('M-150 222 Q-236 330 -164 398 L214 402 Q276 360 232 300 Q182 250 95 222Z',o.dhoti||gold)
  path('M-164 398 L214 402',null,o.pleat||red,10);el(196,372,48,20,o.skin)
 } else {
  let col=o.cloth,sw=(o.sway||0)+(o.walk?8*sin(T*5+(o.ph||0)):0)
  path(`M-80 215 Q-142 380 ${-152+sw} 580 L${162+sw} 580 Q132 380 94 210Z`,col)
  path(`M${-152+sw} 572 L${162+sw} 572`,null,o.border||gold,12)
  for(let i=0;i<5;i++)path(`M${-40+i*30} 260 Q${-50+i*34+sw*.5} 420 ${-70+i*42+sw} 565`,null,'rgba(40,10,0,.16)',3)
  el(-44+sw,590,44,13,o.skin);el(96+sw,588,44,13,o.skin)}
 if(o.cape)path('M-94 266 Q-172 390 -158 511 Q-237 454 -181 214 L-134 39 L-52 23Z',o.cape)
 path('M-64 4 Q-164 29 -103 150 L-79 251 L93 247 Q72 186 98 112 Q121 33 18 3Z',o.top||o.skin)
 if(o.belly)el(46,190,92,74,o.cloth,ink,4)
 if(o.sash!==null)path('M-99 57 Q-58 169 94 207 L95 252 Q-67 224 -124 101Z',o.sash||red)
 path('M-104 87 Q-41 192 91 232',null,o.border||gold,7)
 if(o.jewel!==false)for(let j=0;j<(o.jewel||3);j++)for(let i=0;i<17;i++)dot(-71+i*9,38+j*17+sin(i*pi/16)*(42+j*12),6,j==1?gold:light,ink)
 if(o.beads)for(let i=0;i<15;i++)dot(-66+i*10,44+sin(i*pi/14)*90,5.5,'#6b3a1f',ink)
 if(o.garland)for(let i=0;i<22;i++){let u=i/21,xx=-95+190*u,yy=40+230*sin(u*pi)*(1-.15*u)+5*sin(T*1.2+i);el(xx,yy,11,7,i%3?leafB:'#e2324a',ink,1.5,u*2)}
 if(bd!='robe'&&bd!='sari'){path('M-91 237 Q0 254 101 237 L103 272 Q0 291 -93 268Z',o.band||jade);trim(-79,259,12,15,5)}
 if(o.quiver){at(-80,60,1,-.5);rect(-24,-110,48,190,'#7a4a2a');path('M-24 -110 h48 v190 h-48Z',null,ink,3);for(let i=0;i<4;i++)path(`M${-14+i*9} -110 L${-18+i*9} -160`,null,'#c8a060',3);pop()}
 at(-12,0,1,(o.tilt||0)+(o.who&&role==o.who?.035*sin(4*T):0)+(o.shake?.02*sin(T*29):0));headG(o);pop()
 fArm(o.arm||'rest',false,o,o.prop)
 pop()}
// ---------- props (drawn upright at the hand) ----------
function sword(){path('M-6 14 L-6 -176 L0 -204 L6 -176 L6 14Z','#dfe4e8',ink,2);rect(-22,10,44,10,gold);rect(-6,20,12,30,'#5a3520')}
function staff(){path('M0 -300 L0 330',null,'#7a4a2a',11);el(0,-306,14,14,gold,ink,2)}
function spear(){path('M0 -360 L0 300',null,'#7a4a2a',9);path('M0 -420 L-14 -360 L14 -360Z','#dfe4e8',ink,2)}
function gada(){path('M0 0 L0 -150',null,'#8a5a2a',14);el(0,-200,46,56,gold,ink,3);for(let i=-1;i<=1;i++)path(`M${i*26} -250 L${i*26} -150`,null,'#c88a1a',3)}
function club(){path('M-9 40 L-13 -60 Q-34 -150 0 -196 Q34 -150 13 -60 L9 40Z','#6b4a2a',ink,3);for(let i=0;i<3;i++)dot(-10+i*10,-130-i*16,4,'#3a2414',null)}
function musalaP(m=1){path('M-15 70 L-15 -210 Q0 -226 15 -210 L15 70Z',m<1?`rgb(${90-30*m},${140-60*m},${70+70*m})`:iron,ink,3);for(let i=0;i<4;i++)rect(-18,-170+i*70,36,9,'#5a6068');path('M-6 -200 L-6 60',null,'rgba(255,255,255,.4)',4)}
function cup(){path('M-24 -34 L24 -34 L17 8 L-17 8Z','#b5532a',ink,2);el(0,-34,24,6,'#6b1f3a',ink,2)}
function gandiva(dr=0){bow(0,0,1,dr,0)}
function reedsP(m){for(let i=-3;i<=3;i++){at(i*6,0,1,i*.08);path('M-4 60 Q-6 -150 0 -260 Q6 -150 4 60Z',m>0?`rgb(${95-10*m},${150-40*m},${70+60*m})`:'#5f9a45',ink,1.5);pop()}}
function veena(){at(0,0,1,-.6);path('M0 -260 L0 260',null,'#7a4a2a',12);el(0,-250,40,40,'#c98b2a',ink,3);el(0,230,52,52,'#c98b2a',ink,3);for(let i=0;i<4;i++)path(`M${-6+i*4} -220 L${-6+i*4} 200`,null,'#f6ead0',1.5);pop()}
function kamandalu(){el(0,40,40,34,'#8a5226',ink,3);path('M-20 10 Q0 -50 20 10',null,'#8a5226',8);path('M30 30 L64 10',null,'#8a5226',8)}
function drumSticks(){path('M0 30 L0 -90',null,'#7a4a2a',7)}
function potP(tip=0){at(0,-30,1,tip);el(0,0,36,32,'#b5532a',ink,3);el(0,-28,20,8,'#8a3a1a',ink,2);pop()}
// ---------- the cast ----------
const C={
 gandhari:{who:'Gandhari',skin:gskin,body:'sari',cloth:sari,border:gold,sash:sari,top:'#8f3a2c',sleeve:'#8f3a2c',jewel:0,female:1,head:{hair:grey,gear:'knot',blind:'#3a2320'}},
 guide:{skin:'#e39a5c',body:'sari',cloth:'#5f6f3a',border:'#e8c46a',sash:'#5f6f3a',top:'#6b7d44',sleeve:'#6b7d44',jewel:1,female:1,head:{veil:'#7d8a4a'}},
 krishna:{who:'Krishna',skin:KS,dhoti:pita,pleat:'#d8901a',sash:pita,cape:null,sleeve:pita,garland:1,head:{gear:'krishna'}},
 yudhi:{skin:'#e8995a',dhoti:'#c9a070',pleat:'#8a5a3a',cape:'#8a5a3a',sash:'#8a5a3a',sleeve:'#8a7a5a',head:{gear:'band',must:black,tilak:1}},
 bhima:{skin:'#d9843f',dhoti:'#b98a50',pleat:'#7a3a2a',cape:'#7a3a2a',sash:'#7a3a2a',sleeve:'#7a6a4a',head:{gear:'band',must:black}},
 arjuna:{skin:'#e39a5c',dhoti:'#c9a070',pleat:'#2a5a6a',cape:'#2a5a6a',sash:'#2a5a6a',sleeve:'#5a7a7a',quiver:1,head:{gear:'kireet',must:black,tilak:1}},
 twin:{skin:'#e8a56a',dhoti:'#c4a476',pleat:'#5a4a7a',cape:null,sash:'#5a4a7a',sleeve:'#6a5a7a',head:{gear:'band',must:black}},
 sage:{who:'Muni',skin:'#e39a5c',body:'robe',cloth:saff,border:'#c85f22',sash:'#c85f22',top:saff,jewel:0,beads:1,orn:'#6b3a1f',head:{hair:light,gear:'jata',beard:light,must:light,tilak:1,ear:false}},
 narada:{skin:'#eaa76a',body:'robe',cloth:'#f0a040',border:'#c85f22',sash:'#d96f1f',top:'#f0a040',jewel:0,beads:1,orn:'#6b3a1f',head:{hair:black,short:1,gear:'shikha',tilak:1,ear:false}},
 youth:{who:'Yadav yuvak',skin:'#e8a56a',dhoti:'#f2c14a',pleat:'#1f7a6a',sash:'#1f7a6a',sleeve:'#1f7a6a',jewel:2,head:{gear:'turban',tc:'#d24a2a'}},
 samba:{skin:'#e8a56a',body:'sari',cloth:'#d9467a',border:gold,sash:'#d9467a',top:'#c83a6a',sleeve:'#c83a6a',belly:1,jewel:2,female:1,head:{veil:'#f08ab0',smile:1}},
 ugrasena:{skin:'#e8a56a',dhoti:'#f1e6d0',pleat:'#b22b1c',cape:'#8a2a2a',sash:'#b22b1c',sleeve:'#8a2a2a',head:{hair:light,gear:'band',beard:light,must:light,bl:1.25}},
 satyaki:{who:'Satyaki',skin:'#d9843f',dhoti:'#e7c890',pleat:'#9a3a22',cape:'#9a4a2a',sash:'#9a4a2a',sleeve:'#9a4a2a',head:{gear:'turban',tc:'#9a3a22',must:black}},
 krita:{skin:'#d08045',dhoti:'#c9b080',pleat:'#2f5a3a',cape:'#2f5a3a',sash:'#2f5a3a',sleeve:'#2f5a3a',head:{gear:'turban',tc:'#2f5a3a',must:'#5a4a40',beard:'#5a4a40',bl:.7}},
 balarama:{skin:fair,dhoti:'#2f4f8a',pleat:'#1f3a6a',sash:'#2f4f8a',sleeve:'#2f4f8a',body:'seated',head:{gear:'kireet',crown:gold,must:null,tilak:1,shut:1}},
 vyasa:{who:'Vyas',skin:dark,body:'seated',dhoti:'#c9a26a',pleat:'#8a5a2a',sash:'#e0b070',sleeve:null,jewel:0,beads:1,orn:'#6b3a1f',head:{hair:light,gear:'jata',beard:light,must:light,bl:1.15,tilak:1,ear:false}},
 oldArjuna:{skin:'#d9935a',dhoti:'#b9a080',pleat:'#2a5a6a',cape:'#2a5a6a',sash:'#2a5a6a',sleeve:'#5a7a7a',quiver:1,head:{gear:'kireet',must:grey,grey:1,tilak:1}},
 robber:{skin:'#6b3a22',dhoti:'#5a4a3a',pleat:'#3a2a1a',sash:'#8a2a1a',jewel:0,sleeve:null,head:{gear:'wild',must:black,lip:'#7a1a12'}},
 man:{skin:'#e39a5c',dhoti:'#ece0c2',pleat:'#b5532a',sash:'#b5532a',jewel:1,head:{gear:'turban',tc:'#1f7a6a'}},
 woman:{skin:'#e8a56a',body:'sari',cloth:'#c8862a',border:'#7a2a1a',sash:'#c8862a',top:'#a85a2a',sleeve:'#a85a2a',female:1,jewel:1,head:{veil:'#d99a3a'}},
}
function P(n,x,y,k,o={}){let b=C[n];fig(x,y,k,Object.assign({},b,o,{head:Object.assign({},b.head,o.head||{})}))}
const stand=(gy,k)=>gy-585*k  // y of a standing figure whose feet touch ground gy
// ---------- new scenery ----------
function dust(t,a,col='225,190,140'){A(a,()=>{for(let i=0;i<16;i++){let x=((i*197+t*(90+30*rnd(i)))%1700)-300,y=300+rnd(i+4)*1500+40*sin(t*.7+i);el(x,y,180+120*rnd(i+8),18+14*rnd(i),`rgba(${col},.32)`,null)}})}
function smoke(x,y,s,t,i=0,col='170,150,130'){for(let j=0;j<9;j++){let v=((t*.18+j/9+rnd(i))%1);el(x+40*sin(v*4+i)*s+v*60*s,y-v*520*s,(30+80*v)*s,(26+60*v)*s,`rgba(${col},${.45*(1-v)})`,null)}}
function pyre(x,y,s,t,i){at(x,y,s);for(let j=0;j<4;j++)rect(-60+j*6,-18-j*14,120-j*12,14,'#6b3f24');for(let j=0;j<3;j++){at(-30+j*30,-70,1+.1*sin(t*9+j+i),0,1+.15*sin(t*7+j));path('M0 0 Q-16 -30 0 -70 Q16 -30 0 0Z','#ff9a2a','#e0602a',2);pop()}pop();smoke(x,y-60*s,s*1.4,t,i)}
function flagF(x,y,s,t,i,col=red){at(x,y,s,-.35+.1*rnd(i));path('M0 0 L0 -260',null,'#6b4a2a',8);let w=sin(t*4+i);path(`M0 -260 Q60 ${-250+14*w} 120 ${-232-10*w} L0 -196Z`,col,ink,2);pop()}
function arrowsIn(x,y,s,i){at(x,y,s);for(let j=0;j<4;j++){at(j*30-40,0,1,-.4+.25*rnd(i*7+j));path('M0 0 L0 -110',null,'#7a4a2a',4);path('M0 -110 L-10 -128 M0 -110 L10 -128',null,red,3);pop()}pop()}
function wheel(x,y,s,r,miss=1){at(x,y,s,r);el(0,0,110,110,null,'#6b3f24',16);for(let i=0;i<12;i++){if(miss&&i>8)continue;c.save();c.rotate(i*pi/6);path('M0 0 L0 -104',null,'#6b3f24',8);c.restore()}dot(0,0,22,'#8a5226',ink);pop()}
function crows(t,y,n,s=1){birds(t*1.2,y,n,'#2a1a18',s)}
function tower(x,y,w,h,t,i){rect(x-w/2,y-h,w,h,'#f4ead6');path(`M${x-w/2} ${y-h} h${w} v${h} h${-w}Z`,null,'#b89a6a',3)
 for(let j=0;j<Math.floor(h/70);j++)path(`M${x-8} ${y-h+40+j*70} v24 h16 v-24 Q${x} ${y-h+26+j*70} ${x-8} ${y-h+40+j*70}Z`,'#c9a46a',null)
 el(x,y-h,w*.6,w*.52,gold,'#b8861a',3);path(`M${x} ${y-h-w*.52} L${x} ${y-h-w*.52-50}`,null,'#8a5a1a',4)
 let f=sin(t*4+i);path(`M${x} ${y-h-w*.52-50} Q${x+26} ${y-h-w*.52-46+6*f} ${x+50} ${y-h-w*.52-40-6*f} L${x} ${y-h-w*.52-24}Z`,red,null)}
function dwarka(x,y,s,t,o={}){at(x,y,s)
 rect(-560,-80,1120,90,'#eadfc6');for(let i=0;i<28;i++)rect(-560+i*40,-100,24,22,'#eadfc6');path('M-560 -80 H560',null,'#b89a6a',3)
 for(let [a,w,h] of [[-470,70,180],[-360,90,260],[-230,80,200],[-110,110,330],[0,150,430],[120,110,320],[240,80,220],[360,96,270],[470,70,170]])tower(a,-80,w,h,t,a)
 pop()}
function boatS(x,y,s,t,i){at(x,y,s,.06*sin(t*1.5+i));path('M-90 0 Q0 40 90 0 L70 -20 L-70 -20Z','#8a3a1c',ink,2);path('M0 -20 L0 -110',null,ink,3);path('M4 -106 Q40 -70 4 -30Z','#f6ead0',ink,2);pop()}
function seaBand(y,t,top='#7fc4c8',bot='#3592a0'){rect(-900,y,2900,1600,lg(y,y+500,[[0,top],[1,bot]]));for(let i=0;i<16;i++)el(((i*170+t*14)%1800)-300,y+18+(i%5)*34,50+i%3*14,2.5,'rgba(255,250,232,.75)',null)}
function torana(x,y,s){at(x,y,s);for(let sx of [-1,1]){rect(sx*230-40,-520,80,520,'#e9d6b0');path(`M${sx*230-40} -520 h80 v520 h-80Z`,null,'#a8865a',3);for(let i=0;i<5;i++)rect(sx*230-46,-480+i*100,92,12,gold)}
 path('M-300 -520 Q0 -640 300 -520 L300 -560 Q0 -690 -300 -560Z',red,ink,3);path('M-300 -580 Q0 -720 300 -580',null,gold,10)
 for(let i=0;i<9;i++){at(-200+i*50,-560-40*Math.sin(i/8*pi),1,.15*sin(T*2+i));path('M0 0 L0 40',null,gold,2);el(0,50,8,12,i%2?jade:red,ink,1.5);pop()}pop()}
function lampPost(x,y,s,t,i){at(x,y,s);path('M0 0 L0 -220',null,'#6b4a2a',8);pop();diya(x,y-226*s,s*.8,t,i)}
function festoon(x0,x1,y,t,n=12,sag=60){let p=new Path2D;p.moveTo(x0,y);p.quadraticCurveTo((x0+x1)/2,y+sag*2,x1,y);paint(p,null,ink,2)
 for(let i=1;i<n;i++){let u=i/n,xx=x0+(x1-x0)*u,yy=y+sag*2*2*u*(1-u)*.5*2;at(xx,yy,1,.15*sin(t*2.2+i));path('M-14 0 L14 0 L0 34Z',[red,gold,jade][i%3],ink,1.5);pop()}}
function tent(x,y,s,col,i){at(x,y,s);path('M-160 0 L0 -220 L160 0Z',col,ink,3);for(let j=-3;j<=3;j++)path(`M0 -220 L${j*46} 0`,null,'rgba(255,240,200,.45)',4);path('M-30 0 L0 -90 L30 0Z','#4a2416',null);path('M0 -220 L0 -280',null,ink,3);path(`M0 -280 L40 ${-270+6*sin(T*4+i)} L0 -256Z`,red,null);pop()}
function cart(x,y,s,t,load='#c8a060'){at(x,y,s);rect(-110,-110,220,70,'#8a5a2a');path('M-110 -110 h220 v70 h-220Z',null,ink,3);el(0,-130,100,36,load,ink,2);path('M110 -60 L230 -40',null,'#6b4a2a',8);at(0,-30,1,-t*2);el(0,0,46,46,null,'#5a3520',9);for(let i=0;i<6;i++){c.rotate(pi/3);path('M0 0 L0 -44',null,'#5a3520',5)}pop();pop()}
function fire(x,y,s,t){at(x,y,s);for(let j=0;j<3;j++)rect(-60,-14-j*10,120,10,'#6b3f24');for(let j=0;j<5;j++){at(-40+j*20,-30,1+.12*sin(t*11+j),0,1+.2*sin(t*8+j*1.3));path('M0 0 Q-18 -40 0 -90 Q18 -40 0 0Z',j%2?'#ffd24a':'#ff8a1e','#e0602a',2);pop()}pop();glow(x,y-40*s,200*s,.5);smoke(x,y-90*s,s*1.2,t,3,'190,180,170')}
function hutT(x,y,s){at(x,y,s);rect(-120,-130,240,130,'#d9a066');path('M-120 -130 h240 v130 h-240Z',null,ink,3);path('M-160 -120 Q0 -300 160 -120Z','#b9944a',ink,3);for(let i=0;i<9;i++)path(`M${-150+i*36} -122 L${-60+i*14} -250`,null,'#8a6a2a',2);rect(-26,-80,52,80,'#4a2416');pop()}
function serpent(x,y,s,t,a){A(a,()=>{at(x,y,s)
 let p=new Path2D;p.moveTo(0,200);for(let i=0;i<=12;i++){let u=i/12;p.lineTo(40*sin(u*6-t*3)*(1-u),200-u*380)}paint(p,null,'#d8d4cc',70);paint(p,null,'#fffaf0',56)
 for(let i=-3;i<=3;i++){at(i*34,-200-30*(1-Math.abs(i)/3),1,i*.18+.04*sin(t*2+i));el(0,-30,30,46,'#fffaf0',ink,3);el(0,-34,14,22,'#e8e0d0',null);dot(-8,-44,3,ink);dot(8,-44,3,ink);pop()}
 glow(0,-200,280,.45,'255,255,255');pop()})}
function featherF(x,y,s,r){feather(x,y,s,r)}
function arrowLie(x,y){at(x,y,1,.05);path('M-170 0 L120 0',null,'#7a4a2a',6);path('M-184 0 L-166 -9 L-166 9Z','#9a9a9a',ink,2);for(let i=0;i<3;i++)path(`M${80+i*14} 0 L${98+i*14} -16 M${80+i*14} 0 L${98+i*14} 16`,null,red,3);pop()}
function balustrade(y,t){rect(-900,y,2900,40,'#efe2c6');path(`M-900 ${y} H2000`,null,'#a8865a',3);for(let i=-20;i<40;i++){let x=i*46;path(`M${x} ${y+40} Q${x-14} ${y+90} ${x} ${y+140} Q${x+14} ${y+90} ${x} ${y+40}Z`,'#efe2c6','#a8865a',2)}rect(-900,y+140,2900,600,'#e3d2b0')}
// ---------- worlds ----------
function fieldWorld(t,o={}){
 L(0,()=>{sky([[0,'#e7ab72'],[.34,'#f5d29a'],[.52,'#fbe8c2']]);sunDisc(780,1000,72,.85)})
 L(.08,()=>{for(let i=0;i<4;i++)cloud(((i*430+t*8)%1800)-300,330+i*120,1.1,'rgba(255,222,186,.6)');crows(t,380,6,.9)})
 L(.16,()=>{hills(1040,'#cfae7c',40,.006,2);for(let i=0;i<6;i++)pyre(-60+i*250,1030,.42,t,i)})
 L(.35,()=>{rect(-900,1060,2900,1700,lg(1060,1800,[[0,'#ddb57e'],[1,'#b98a52']]));for(let i=0;i<7;i++){flagF(-250+i*290,1130,.55,t,i,i%2?red:gold);arrowsIn(-120+i*280,1140,.55,i)}})
 L(.62,()=>{wheel(60,1215,.8,.4);wheel(1000,1230,.66,-.3);for(let i=0;i<5;i++)arrowsIn(-200+i*330,1240,.8,i+9)})
 L(1,()=>{rect(-900,1270,2900,1700,lg(1270,1900,[[0,'#cf9e62'],[1,'#a77a45']]));o.mid&&o.mid()})
 L(1.3,()=>{dust(t,o.dust??1);o.front&&o.front()})}
function cityWorld(t,o={}){
 L(0,()=>{sky([[0,'#9fd0e6'],[.4,'#d8ecf0'],[.55,'#fff1d6']]);sunDisc(820,560,56,.9)})
 L(.1,()=>{for(let i=0;i<4;i++)cloud(((i*400+t*10)%1800)-300,300+i*100,1,'rgba(255,255,255,.75)');birds(t,420,5,'#f4f4f4',.7)})
 L(.3,()=>{seaBand(880,t)})
 L(.5,()=>{dwarka(540,1020,.95,t);for(let i=0;i<4;i++)boatS(80+i*290,1090+(i%2)*30,.7,t,i)})
 L(.8,()=>{seaBand(1120,t,'#5fb0b8','#2a7f92')})
 L(1,()=>{o.mid&&o.mid()})}
function gateWorld(t,o={}){
 let dim=o.dim||0
 L(0,()=>{sky([[0,'#a9d4e4'],[.45,'#fff0d6']]);A(dim,()=>sky([[0,'#9aa0a8'],[.45,'#d8d2c4']]))})
 L(.1,()=>{for(let i=0;i<5;i++)cloud(((i*380+t*(10+60*dim))%1800)-300,260+i*90,1.1,dim>.3?'rgba(150,150,160,.8)':'rgba(255,255,255,.75)')})
 L(.25,()=>{for(let [a,w,h] of [[60,90,420],[220,120,560],[860,120,520],[1020,90,400]])tower(a,1040,w,h,t,a)})
 L(.45,()=>{rect(-900,1040,2900,1600,'#e6d2ae');for(let j=0;j<9;j++)path(`M-900 ${1040+j*j*12} H2000`,null,'#c9b08a',3);torana(540,1060,1.05)})
 L(1,()=>{rect(-900,1240,2900,1600,lg(1240,1900,[[0,'#dcc39a'],[1,'#c4a678']]));o.mid&&o.mid()})
 L(1.3,()=>{o.front&&o.front()})}
function hallWorld(t,o={}){
 L(.3,()=>{rect(-900,-900,2900,2200,lg(-900,1200,[[0,'#f1dcb4'],[1,'#e0c08a']]));for(let i=0;i<5;i++){let x=-60+i*300;path(`M${x-110} 1200 L${x-110} 560 Q${x} 400 ${x+110} 560 L${x+110} 1200Z`,'#d8b47c',gold,6)}
  for(let i=0;i<4;i++){let x=90+i*300;at(x,300,1,0);path(`M-90 0 Q${-70+12*sin(t+i)} 400 -100 760 L100 760 Q${70+12*sin(t*1.2+i)} 400 90 0Z`,i%2?'#b22b1c':'#13726a',null);pop()}})
 L(.55,()=>{rect(-900,1200,2900,1400,'#c99a64');for(let i=-10;i<11;i++)path(`M${540+i*40} 1200 L${540+i*260} 2600`,null,'#b0844e',3);rangoli(540,1440,1.0)})
 L(.62,()=>{pillar(60,1220,1060);pillar(1020,1220,1060);for(let i=0;i<3;i++)hangBell(330+i*210,-40,240+i*60,t,i)})
 L(.8,()=>{for(let [x,y] of [[220,1270],[860,1275]])diya(x,y,.9,t,x)})
 L(1,()=>{o.mid&&o.mid()})}
function shoreWorld2(t,o={}){
 let m=o.mood||0
 L(0,()=>{sky([[0,'#f5b77a'],[.42,'#ffdca0'],[.55,'#fff0cf']]);A(m,()=>sky([[0,'#c9a87a'],[.42,'#e6cda0'],[.55,'#f2e2c0']]));sunDisc(860,880,74,1-.5*m)})
 L(.1,()=>{for(let i=0;i<5;i++)cloud(((i*380+t*12)%1800)-300,280+i*110,1.1,'rgba(255,236,210,.6)');o.sky&&o.sky()})
 L(.3,()=>{seaBand(1000,t,'#6fb8bc','#2a7f92')})
 L(1,()=>{o.back&&o.back();waves(1170,1,.2);rect(-900,1240,2900,1400,lg(1240,1800,[[0,'#ecc996'],[1,'#d9a86a']]));rect(-900,1240,2900,26,'#c99a64')
  for(let i=0;i<10;i++){let x=((i*210-t*10)%1600)-200;path(`M${x} ${1256+(i%3)*12} q60 ${-10-8*sin(t*2+i)} 120 0`,null,'rgba(255,255,255,.8)',4)}
  o.mid&&o.mid()})
 L(1.3,()=>{o.front&&o.front()})}
function campWorld(t,o={}){
 shoreWorld2(t,{mood:o.mood||0,back:()=>{for(let i=0;i<5;i++)tent(-120+i*300,1250,.75+.1*(i%2),i%2?'#e9c46a':'#d9673a',i)},
  mid:()=>{festoon(-100,560,760,t);festoon(560,1200,780,t);for(let i=0;i<4;i++)lampPost(40+i*330,1300,.8,t,i);o.mid&&o.mid()},front:o.front})}
// ---------- scenes ----------
function hunterShot(t,o){
 L(0,()=>{sky([[0,'#e4a35e'],[.4,'#f6cf8a'],[.6,'#fde6b6']])})
 L(.15,()=>{hills(1000,'#8f9a68',80,.005,2);for(let i=0;i<6;i++)peepalS(-300+i*330,1000,.4,t,'#6d8a52')})
 L(.4,()=>{ground(1180,t);for(let i=0;i<4;i++)bush(-300+i*500,1190,.7,t,i*11)})
 L(1,()=>{ground(1300,t);hunter(560,1300-450*.95,.95,o);bush(980,1330,1.1,t,5);bush(150,1340,1.2,t,17)})
 L(1.4,()=>{grass(1500,t,'#4e6e2a',30,140);fgLeaves(t,-1,0,0,2.4)})
}
const KX=300,KY=880,KK=.85,FOOT=[KX+KK*200,KY+KK*286]
const G0=1270
function hookFoot(t){
 setCam(t,[[0,FOOT[0]+10,FOOT[1]-10,3.4],[2.8,FOOT[0]-10,FOOT[1]-40,2.9],[5.6,470,800,1.2],[8.6,480,780,1.1]])
 forestWorld(t,{mid:()=>{krishna(KX,KY,KK,{shut:.55});arrowLie(FOOT[0]+40,FOOT[1]+80)},front:()=>{lightShaft(720,.45);fallLeaves(t,12);fgLeaves(t,1,40)}})}
function hookFace(t){
 setCam(t,[[8.6,560,900,1.0],[12.7,600,760,1.4]])
 fieldWorld(t,{dust:1.3,mid:()=>P('gandhari',540,1000,1.3,{arm:'down',armB:'down',head:{wind:1.6}})})}
function fieldWide(t){
 setCam(t,[[12.7,380,980,1.0],[18.2,520,960,1.06]])
 let gx=-120+450*e(12.7,17.3),walking=t<17.3
 fieldWorld(t,{mid:()=>{
  for(let i=0;i<5;i++)P(['yudhi','bhima','arjuna','twin','twin'][i],760+i*80,stand(1160,.3),.3,{dir:-1,tilt:.18,arm:i==2?'hold':'down',prop:i==2?gandiva:i==1?gada:i==0?spear:null})
  P('krishna',700,stand(G0,.42),.42,{dir:-1,arm:'pray',armB:'pray'})
  P('guide',gx-110,stand(G0,.44),.44,{walk:walking,arm:'offer',ph:1})
  P('gandhari',gx,stand(G0,.46),.46,{walk:walking,arm:'down',armB:'down'})}})}
function fieldTwo(t){
 setCam(t,[[18.2,540,980,1.05],[21.9,520,960,1.12]])
 let up=e(18.5,19.6)
 fieldWorld(t,{mid:()=>{P('krishna',860,stand(G0,.66),.66,{dir:-1,arm:'pray',armB:'pray'});P('gandhari',300,stand(G0,.7),.7,{arm:mixP('down','point',up),armB:'down'})}})}
function fieldCurse(t){
 let drum=e(23.7,23.8)*e(24.6,23.8),r=t<23.7?'point':t<29.6?'raise':'point',u=t<23.7?1:t<29.6?e(23.7,24.4):e(29.6,30.3)
 setCam(t,[[21.9,420,900,1.0],[23.7,470,860,1.08],[29.6,520,820,1.2],[34.1,560,800,1.3]])
 c.translate(14*drum*sin(t*60),0)
 fieldWorld(t,{dust:1+1.2*e(23.7,29),mid:()=>{
  P('gandhari',430,1040,1.05,{arm:t<23.7?'point':mixP(t<29.6?'point':'raise',r,u),armB:'down',lean:-.03*e(23.7,24.4),head:{wind:1+1.5*e(23.7,26)}})
  A(drum,()=>glow(540,900,900,.5,'255,200,120'))},front:()=>A(.5*e(25.9,30),()=>{for(let i=0;i<20;i++){let a=t*1.4+i*.6,r=380+60*sin(i);el(500+r*cos(a),980+r*.5*sin(a),70,10,'rgba(210,170,120,.4)',null,1,a+pi/2)}})})}
function fieldPandavas(t){
 setCam(t,[[34.1,420,980,1.05],[36.4,640,960,1.15]])
 let look=e(34.3,35.0)
 fieldWorld(t,{mid:()=>{for(let i=0;i<5;i++)P(['yudhi','bhima','arjuna','twin','twin'][i],150+i*190,stand(G0,.5),.5,{dir:-1,tilt:.2-.25*look,arm:i==2?mixP('hold','bow',look):'down',prop:i==2?gandiva:i==1?gada:i==0?spear:i>2?sword:null,shake:i==2&&look>.5})}})}
function fieldSmile(t){
 setCam(t,[[36.4,560,820,1.2],[38.7,600,760,1.45]])
 fieldWorld(t,{dust:.6,mid:()=>P('krishna',600,stand(G0+250,1.1),1.1,{dir:-1,arm:'rest',armB:'down',head:{smile:e(36.8,37.6)}})})}
function fieldKrishna(t){
 setCam(t,[[38.7,600,880,1.0],[46.5,640,800,1.2]])
 fieldWorld(t,{dust:.7,mid:()=>{P('krishna',720,stand(G0+60,.85),.85,{dir:-1,arm:'pray',armB:'pray',head:{smile:1}})},front:()=>P('gandhari',40,stand(G0+500,1.4),1.4,{arm:'down',armB:'down'})})}
function leavesCard(t){
 CAM={x:540,y:960,z:1};rect(0,0,W,H,lg(0,H,[[0,'#f6e6c2'],[1,'#e8cf9e']]))
 for(let i=0;i<6;i++){let f=e(46.6+i*.28,47.0+i*.28),y=560+i*130
  at(540,y,1,0,cos(f*pi)*(1-.1*i/6));rect(-420,-48,840,96,i%2?'#e2c58a':'#d8b878');path('M-420 -48 h840 v96 h-840Z',null,'#8a6a3a',3);dot(-300,0,10,'#8a6a3a');dot(300,0,10,'#8a6a3a')
  for(let j=0;j<3;j++)path(`M-260 ${-24+j*24} h${380+60*rnd(i+j)}`,null,'rgba(90,50,20,.45)',3);pop()}
 c.textAlign='center';c.textBaseline='middle';c.font='700 220px Jost';c.fillStyle=red;c.globalAlpha=e(47,47.6);c.fillText('36',540,1290);c.globalAlpha=1
 A(e(48.0,48.6),()=>rect(0,0,W,H,lg(0,H,[[0,'#9fd0e6'],[1,'#3592a0']])))}
function dwarkaWide(t){
 setCam(t,[[48.6,540,1000,1.0],[51.6,540,1020,1.18]])
 cityWorld(t,{mid:()=>{rect(-900,1230,2900,800,'#e6d2ae');for(let i=0;i<3;i++)P(i==2?'narada':'sage',120+i*130+260*e(48.6,51.6),stand(1330,.3),.3,{walk:1,ph:i,arm:i==2?'hold':'rest',prop:i==0?staff:null,propB:i==2?veena:null})}})}
function gateYouths(t){
 let k=.56,gy=G0+40,arrive=e(51.8,54.2),ask=e(58.5,59.2)
 setCam(t,[[51.6,560,980,1.0],[55,640,1000,1.08],[58.5,700,960,1.2],[63.5,760,940,1.3]])
 gateWorld(t,{mid:()=>{
  P('sage',90,stand(gy,k),k,{arm:'rest',prop:staff,head:{brow:light}});P('sage',230,stand(gy,k*.96),k*.96,{arm:'pray',armB:'pray',skin:'#d9935a',head:{hair:'#e8e0d0',beard:'#e8e0d0'}});P('narada',360,stand(gy,k*.94),k*.94,{arm:'rest',propB:veena})
  let bx=1350-560*arrive
  P('youth',bx+190,stand(gy,k),k,{dir:-1,walk:arrive<1,ph:2,arm:mixP('rest','offer',ask),head:{tc:'#2a6ab0'},tilt:.04*sin(t*6)*(1-ask)})
  P('samba',bx,stand(gy,k),k,{dir:-1,walk:arrive<1,arm:'cup',armB:'hold',tilt:.03*sin(t*5)})
  P('youth',bx+340,stand(gy,k*.95),k*.95,{dir:-1,walk:arrive<1,ph:1,who:'none',dhoti:'#9ad05a',arm:'rest',tilt:.05*sin(t*6+1)})}})}
function gateCurse(t){
 let lift=e(64.3,65.6),dim=.5*e(64,67)
 setCam(t,[[63.5,320,880,1.15],[71,300,800,1.4]])
 gateWorld(t,{dim,mid:()=>{P('samba',900,stand(G0+40,.56),.56,{dir:-1,arm:'hold',armB:'hold',head:{smile:1-lift}});P('narada',560,stand(G0+40,.6),.6,{arm:'rest',propB:veena});P('sage',300,stand(G0+40,.8),.8,{arm:mixP('rest','up',lift),propB:staff,lean:-.03*lift,head:{brow:light}})},
  front:()=>A(lift,()=>glow(300+.8*200,stand(G0+40,.8)-.8*240,260,.4,'255,240,200'))})}
function hallMusala(t){
 setCam(t,[[71,540,880,1.0],[73.85,580,1060,1.35]])
 let back=e(71.4,72.6)
 hallWorld(t,{mid:()=>{at(560,1160,1.7,1.48);musalaP(1);pop();glow(560,1160,320,.4,'200,210,230')
  P('man',330-60*back,stand(1290,.5),.5,{arm:mixP('rest','out',back),lean:-.08*back});P('man',800+60*back,stand(1290,.5),.5,{dir:-1,arm:mixP('rest','out',back),lean:-.08*back,head:{tc:'#b22b1c'}})}})}
function rampart(t){
 setCam(t,[[73.85,420,960,1.0],[77.4,560,980,1.1]])
 L(0,()=>{sky([[0,'#a9d4e4'],[.45,'#fff0d6']]);sunDisc(860,520,50,.9)})
 L(.2,()=>{for(let i=0;i<3;i++)cloud(((i*420+t*10)%1600)-200,330+i*120,1,'rgba(255,255,255,.75)')})
 L(.4,()=>seaBand(900,t))
 L(1,()=>{rect(-900,1060,1500,1000,'#eadfc6');for(let i=0;i<14;i++)rect(-900+i*110,1020,70,44,'#eadfc6');path('M-900 1060 H600 V2200',null,'#b89a6a',4)
  P('ugrasena',150,stand(1060,.58),.58,{arm:'point',propB:staff})
  P('man',430,stand(1060,.5),.5,{arm:'offer',prop:()=>potP(-1.2+.1*sin(t*3))})
  let [hx,hy]=handAt(430,stand(1060,.5),.5,'offer',false);for(let i=0;i<40;i++){let v=((t*.9+i/40)%1);dot(hx+30+v*260+12*sin(i),hy+v*v*700,4,`rgba(${140+60*rnd(i)},${140+40*rnd(i)},150,.9)`)}
  for(let i=0;i<3;i++){let r=((t*60+i*40)%140);el(760,1220,r,r*.25,null,`rgba(255,255,255,${.7*(1-r/140)})`,3)}})}
function street(t){
 setCam(t,[[77.4,420,960,1.0],[80,640,960,1.06]])
 let dx=-100+700*e(77.4,80)
 gateWorld(t,{mid:()=>{
  P('man',dx,stand(G0,.55),.55,{walk:1,arm:mixP('cup','up',.5+.5*sin(t*8)),armB:'hold',head:{tc:'#b22b1c'},prop:drumSticks});at(dx+20,stand(G0,.55)+.55*250,.55);el(0,0,70,46,'#b5532a',ink,3);el(-70,0,10,46,'#e8d0a0',ink,2);el(70,0,10,46,'#e8d0a0',ink,2);pop()
  for(let i=0;i<2;i++){let x=760+i*200;P(i?'woman':'man',x,stand(G0,.5),.5,{dir:-1,arm:'offer',prop:()=>potP(-1.6)})
   let [hx,hy]=handAt(x,stand(G0,.5),.5,'offer',false,-1);for(let j=0;j<14;j++){let v=((t*1.4+j/14)%1);dot(hx-40-v*20,hy+v*200,5,'rgba(120,30,60,.75)')}el(hx-60,G0+10,70,12,'rgba(120,30,60,.5)',null)}}})}
function shoreReeds(t){
 setCam(t,[[80,540,1000,1.0],[85.8,520,1160,1.35]])
 let g=e(81,85.4)
 shoreWorld2(t,{mid:()=>{for(let i=0;i<40;i++)dot(-100+rnd(i)*1300,1260+rnd(i+5)*300,3+2*rnd(i+3),`rgba(210,215,225,${.6+.4*sin(t*5+i)})`)
  for(let i=0;i<9;i++){at(40+i*120,1300+(i%3)*50,1,0,.2+.9*g);reeds(-40,0,6,.9,t);pop()}}})}
function balcony(t){
 setCam(t,[[85.8,540,900,1.0],[91,600,840,1.15]])
 let face=gate(88,91.4,.8)
 L(0,()=>{sky([[0,'#d9a46a'],[.4,'#efcf98'],[.6,'#f6e2bc']]);sunDisc(300,520,60,.6);A(.35*face,()=>{at(620,560,2.2,0,2.2);headG({skin:'#e8c9a0',head:{hair:'#d8cfc0',gear:'knot',blind:'#9a8a7a'}});pop()})})
 L(.12,()=>{for(let i=0;i<4;i++)cloud(((i*420+t*20)%1800)-300,380+i*110,1.2,'rgba(200,170,130,.55)');crows(t,300,9,1)})
 L(.3,()=>{for(let [a,w,h] of [[80,110,520],[260,130,640],[460,150,760],[880,120,560],[1040,100,460]])tower(a,1150,w,h,t,a)})
 L(1,()=>{P('krishna',720,stand(1640,.95),.95,{dir:-1,arm:'rest',armB:'down',tilt:-.12});balustrade(1300,t)})
 L(1.3,()=>dust(t,.7))}
function camp(t){
 setCam(t,[[91,380,980,1.05],[95.8,720,980,1.05]])
 campWorld(t,{mid:()=>{for(let i=0;i<5;i++){let x=60+i*240,sw=.05*sin(t*2+i)
  P(i%2?'youth':'man',x,stand(G0+20,.46),.46,{dir:i%2?-1:1,who:'none',lean:sw,arm:mixP('cup','up',.5+.5*sin(t*1.6+i)),prop:cup,head:{tc:['#b22b1c','#2a6ab0','#1f7a6a','#9a3a22','#c8862a'][i]}})}
  for(let i=0;i<6;i++){at(100+i*190,G0+20,.8);potP(.2*rnd(i));pop()}}})}
function satyaki(t){
 let turn=e(98.4,99.3),close=t>=99.5
 if(!close)setCam(t,[[95.8,540,960,1.0],[99.5,500,940,1.08]]);else setCam(t,[[99.5,360,840,1.3],[105,380,800,1.45]])
 campWorld(t,{mood:.3*e(99.5,105),mid:()=>{
  P('krita',820,stand(G0+20,.68),.68,{dir:turn>.5?-1:1,arm:'rest',propB:sword,tilt:turn>.5?.06:0})
  P('satyaki',300,stand(G0+20,.72),.72,{arm:close?'point':mixP('cup','point',e(97,98)),armB:'cup',propB:cup,lean:.05*sin(t*1.3)})}})}
function brawl(t){
 setCam(t,[[105,540,960,1.05],[107.6,560,960,1.2]])
 c.translate(6*sin(t*37),4*sin(t*41))
 campWorld(t,{mood:.7,mid:()=>{for(let i=0;i<6;i++){let x=80+i*190,sw=sin(t*5+i)
  A(.85,()=>P(i%2?'satyaki':'krita',x,stand(G0+20,.5),.5,{dir:i%2?-1:1,who:'none',arm:mixP('raise','point',.5+.5*sw),prop:sword,skin:'#5a3a2a',dhoti:'#4a3428',pleat:'#2a1a12',cape:'#3a2a20',sash:'#3a2a20',sleeve:'#3a2a20'}))}},front:()=>dust(t,1.8)})}
function reedsHand(t){
 let iron=e(109.4,111.6),sweep=unit((t-109.4)/2.2),pull=e(107.8,108.8)
 setCam(t,[[107.6,560,960,1.0],[109.2,640,760,1.5],[115,660,700,1.65]])
 campWorld(t,{mood:.6,mid:()=>{
  for(let i=0;i<10;i++){at(620+i*40,G0+20,1);reeds(0,0,3,.9,t);pop()}
  P('krishna',380,stand(G0+20,.85),.85,{arm:mixP('hold','up',pull),armB:'down',prop:()=>{reedsP(iron);if(sweep>0&&sweep<1)A(1,()=>{let y=60-320*sweep;el(0,y,46,14,'rgba(255,255,255,.85)',null)})}})
  if(iron>0)glow(...handAt(380,stand(G0+20,.85),.85,mixP('hold','up',pull),false),180,.5*iron*(1-e(111.6,113)),'230,235,255')},front:()=>dust(t,.8)})}
function silhouettes(t){
 setCam(t,[[115,540,960,1.0],[119.9,540,940,1.1]])
 campWorld(t,{mood:.9,mid:()=>{for(let i=0;i<7;i++){let x=40+i*170,sw=sin(t*4+i*1.3),turned=e(115.4+i*.3,116.2+i*.3)
  A(.92,()=>P(i%3==1?'youth':i%3?'man':'satyaki',x,stand(G0+20,.42+.04*(i%2)),.42+.04*(i%2),{dir:i%2?-1:1,who:'none',arm:mixP('swing','point',.5+.5*sw),prop:()=>{at(0,60,1);reedsP(turned);pop()},skin:'#3a2622',dhoti:'#3a2a22',pleat:'#241612',cape:null,sash:'#2a1a16',sleeve:'#2a1a16',head:{tc:'#2a1a16'}}))}},front:()=>dust(t,2.2)})}
function emptyShore(t){
 setCam(t,[[119.9,560,1000,1.25],[121.6,560,980,1.0]])
 shoreWorld2(t,{mood:.4,mid:()=>{for(let i=0;i<8;i++){at(60+i*140,1300+(i%2)*60,1,-1.3+.3*rnd(i));path('M0 0 L0 -120',null,i%3?'#5f7a45':iron,i%3?6:12);pop()}
  P('krishna',560,stand(1300,.55),.55,{arm:'down',armB:'down',tilt:.05})}})}
function balarama(t){
 setCam(t,[[121.6,420,980,1.0],[125,560,760,1.1]])
 let rise=e(122.2,125)
 shoreWorld2(t,{sky:()=>{},mid:()=>{serpent(360+560*rise,800-140*rise,.8+.2*rise,t,gate(121.9,125.3,.6));P('balarama',300,stand(1290,.7)+110,.7,{arm:'lap',armB:'lap',propB:()=>{at(0,-60,1,-.5);path('M0 -200 L0 200',null,'#8a5a2a',9);path('M0 200 Q40 230 60 200',null,iron,10);pop()}})}})}
function forestK(t){
 setCam(t,[[125,500,760,1.0],[129,420,820,1.45]])
 forestWorld(t,{mid:()=>krishna(KX,KY,KK,{shut:.45}),front:()=>{fallLeaves(t,8);lightShaft(760,.4)}})}
function jaraHide(t){
 setCam(t,[[129,560,820,1.0],[131,620,780,1.3]])
 hunterShot(t,{legs:'crouch',pose:'hold',headTilt:-.04})}
function pov(t){
 let z=e(131,132.8)
 setCam(t,[[0,FOOT[0],FOOT[1]-30,2.6+1.2*z]])
 forestWorld(t,{mid:()=>{krishna(KX,KY,KK,{shut:.45});deerFace(FOOT[0]+12,FOOT[1]-40,.55,.85*gate(131.6,132.9,.6))}})
 for(let i=0;i<34;i++){let a=i/34*2*pi,r=430+180*rnd(i)+20*sin(t+i),gp=1-.15*z;leaf(540+cos(a)*r*gp*1.2,900+sin(a)*r*gp*1.5,3.2+rnd(i+3),a-pi/2+.1*sin(t*1.3+i),[leafC,leafA,'#244f22'][i%3])}
 A(.22,()=>rect(0,0,W,H,'#1d3a1a'))}
function shot(t){
 let rel=133.55,hit=134.5
 if(t<rel+.2){setCam(t,[[132.9,640,700,1.5],[rel,700,680,1.65]]);return hunterShot(t,{legs:'crouch',pose:'aim',draw:t<rel?e(132.9,133.4):0,arrow:t<rel})}
 setCam(t,[[rel+.2,FOOT[0]+200,FOOT[1]-60,2.2],[hit,FOOT[0]+40,FOOT[1]-30,2.6],[134.7,FOOT[0]+30,FOOT[1]-40,2.5]])
 forestWorld(t,{mid:()=>{krishna(KX,KY,KK,{shut:.45,arrow:t>=hit?1:0})
  if(t<hit){let u=e(rel+.2,hit),ax=FOOT[0]+760-760*u,ay=FOOT[1]-120+120*u;at(ax,ay,1,-.25);path('M0 0 L250 0',null,'#7a4a2a',6);path('M-14 0 L4 -8 L4 8Z','#9a9a9a',ink,2);for(let i=0;i<3;i++)path(`M${200+i*14} 0 L${218+i*14} -18 M${200+i*14} 0 L${218+i*14} 18`,null,red,3);pop()
   for(let i=0;i<6;i++)el(ax+260+i*40,ay+i*4,30,2,'rgba(255,255,255,.6)',null)}
  else glow(FOOT[0],FOOT[1],220,.8,'255,90,90')},front:()=>fallLeaves(t,14,e(hit,hit+.2))})}
function jaraFall(t){
 let fall=e(135.0,135.9),four=gate(134.9,137.7,.7)
 setCam(t,[[134.7,560,820,1.05],[137.7,600,820,1.2]])
 forestWorld(t,{mid:()=>{krishna(KX,KY,KK,{arrow:1,four,glow:.4+.6*four})
  if(t<135)hunter(1100-300*e(134.7,135),KY+20,-.85,{walk:1,pose:'hold',legs:'stand'})
  else hunter(800,850,-.85,{legs:'kneel',pose:fall<1?'ground':'plead',lean:.9*(1-fall*.3),tremble:1,tears:fall})},front:()=>fallLeaves(t,6)})}
function bless(t){
 let face=[KX+KK*20,KY-KK*90],b=e(137.9,138.9)
 setCam(t,[[137.7,face[0]+120,face[1]+120,1.9],[139.7,face[0]+160,face[1]+140,2.0],[139.8,560,820,1.15],[142.9,560,800,1.22]])
 forestWorld(t,{mid:()=>{krishna(KX,KY,KK,{arrow:1,glow:.6,arms:mixArm('rest','bless',b)});hunter(780,850,-.85,{legs:'kneel',pose:'pray',headTilt:-.14,tears:1-e(140,142.9)})},front:()=>{fallLeaves(t,6);lightShaft(560,.3)}})}
function ascend(t){
 let gone=e(143.1,145.2)
 setCam(t,[[142.9,420,840,1.1],[144.4,440,620,1.0],[146,520,300,.9]])
 forestWorld(t,{sky:()=>A(e(143.6,145.6),()=>{glow(540,360,520,.8);for(let i=0;i<30;i++)dot(rnd(i)*1080,rnd(i+9)*700,2+2*rnd(i+4),'rgba(255,248,220,'+(.5+.5*sin(t*2+i))+')')}),
  mid:()=>{A(1-gone,()=>krishna(KX,KY,KK,{arrow:1-gone,shut:e(143,143.8),glow:.4+gone}));if(gone>0){glow(KX,KY,700*(.5+gone),.9*gone);for(let i=0;i<40;i++){let v=((t*.5+i/40)%1);dot(KX+(rnd(i)-.5)*360,KY+200-v*1100,5*(1-v)+1,`rgba(255,220,120,${gone*(1-v)})`)}}
   hunter(780,850,-.85,{legs:'kneel',pose:'pray',headTilt:-.3})},
  front:()=>{for(let i=0;i<26;i++){let x=((rnd(i)*1300+t*60)%1300)-100,y=((rnd(i+9)*2000+t*90)%2000)-40;at(x,y,1,t*2+i);path('M0 -12 Q8 0 0 12 Q-8 0 0 -12Z','#f29bb0',ink,1.5);pop()}}})
 A(.4*gone,()=>rect(0,0,W,H,'#fff1c8'))}
function caravan(t){
 setCam(t,[[146,460,960,1.0],[150.5,620,960,1.05]])
 L(0,()=>{sky([[0,'#b9d9e6'],[.45,'#fff0d6']]);sunDisc(860,560,56,.85)})
 L(.15,()=>{seaBand(960,t);dwarka(340,1060,.6,t)})
 L(.45,()=>{rect(-900,1110,2900,1600,'#e2c896');grass(1112,t,'#a8a050',30,40)})
 L(1,()=>{rect(-900,1250,2900,1600,lg(1250,1900,[[0,'#d9b27c'],[1,'#c49a64']]))
  let off=(t-146)*40
  for(let i=0;i<5;i++){let x=-200+i*230+off;if(i==2)cart(x,1330,.7,t,'#d9a066');else P(i%2?'woman':'man',x,stand(1300,.4),.4,{walk:1,ph:i,arm:'hold',head:i%2?{}:{tc:'#8a6a3a'}})}
  for(let i=0;i<3;i++)P('woman',-60+i*300+off,stand(1340,.26),.26,{walk:1,ph:i+3,cloth:'#4a8a8a',head:{veil:'#6aa0a0'}})
  P('oldArjuna',840+off*.6,stand(1320,.5),.5,{walk:1,arm:'hold',propB:gandiva})})
 L(1.3,()=>dust(t,.8))}
function sinking(t){
 let w=e(150.6,153.6)
 setCam(t,[[150.5,540,1000,1.25],[153.4,540,1000,1.0]])
 L(0,()=>{sky([[0,'#a8c8d6'],[.45,'#eef2ea']])})
 L(.1,()=>{for(let i=0;i<4;i++)cloud(((i*400+t*14)%1800)-300,320+i*100,1.1,'rgba(240,240,245,.8)')})
 L(.4,()=>{seaBand(1000,t);dwarka(540,1100,1.0,t)
  let y=1100-560*w,p=new Path2D;p.moveTo(-900,2400);p.lineTo(-900,y);for(let x=-900;x<=2000;x+=40)p.lineTo(x,y+16*sin(x*.02+t*3));p.lineTo(2000,2400);p.closePath();paint(p,'rgba(62,150,165,.94)','#ffffff',5)
  for(let i=0;i<12;i++)el(((i*160+t*30)%1400)-100,y+30+(i%4)*40,60,3,'rgba(255,255,255,.7)',null)})
 L(1,()=>{waves(1500,1,.4);waves(1640,2,.5)})}
function robbers(t){
 let rush=e(153.6,155.6),slip=t>155.3
 setCam(t,[[153.4,560,980,1.0],[155.3,560,960,1.05],[159.2,420,800,1.5]])
 L(0,()=>{sky([[0,'#e2b884'],[.45,'#f8e2bc']]);sunDisc(200,620,56,.7)})
 L(.2,()=>{hills(1080,'#b9a07a',80,.005,3);for(let i=0;i<4;i++)rock(100+i*300,1100,.8)})
 L(1,()=>{rect(-900,1250,2900,1600,lg(1250,1900,[[0,'#d9b27c'],[1,'#c49a64']]))
  for(let i=0;i<3;i++)P('woman',40+i*120,stand(1300,.42),.42,{dir:-1,arm:'pray',armB:'pray',ph:i,cloth:['#c8862a','#4a8a8a','#9a4a6a'][i]})
  for(let i=0;i<3;i++){let x=1300-420*rush+i*150;P('robber',x,stand(1310,.5),.5,{dir:-1,ph:i,walk:rush<1,arm:mixP('swing','point',.5+.5*sin(t*5+i)),prop:club})}
  let dr=slip?40+30*sin(t*9):0
  P('oldArjuna',470,stand(1310,.62),.62,{arm:slip?[.15+.06*sin(t*11),-.2]:'hold',armB:slip?[.35,-.1+.05*sin(t*13)]:'hold',prop:()=>{at(0,0,1,slip?.25*sin(t*3):0);gandiva(dr);pop()},shake:slip,head:{}})})
 L(1.3,()=>dust(t,.6))}
function ashram(t){
 let k=.62
 setCam(t,[[159.2,540,960,1.0],[163,540,900,1.12],[167.4,520,860,1.22]])
 L(0,()=>{sky([[0,'#cfe4dc'],[.45,'#fdf0d4']]);sunDisc(820,640,52,.8)})
 L(.12,()=>{hills(900,'#a9bfa0',80,.005,2);birds(t,360,4,ink,.6)})
 L(.3,()=>{riverWater(980,t,'#cfe3dc','#6aa7b2');banyan(880,1020,.6,t);hutT(160,1020,.8);deer(420,1000,.35,t*0,0)})
 L(1,()=>{rect(-900,1170,2900,1600,lg(1170,1900,[[0,'#d6c08a'],[1,'#b9a06a']]))
  el(260,1300,180,30,'#c9a070',ink,3)
  P('vyasa',260,stand(1300,k)+130,k,{arm:mixP('rest','offer',.5+.5*sin(t*.8)),armB:'lap',propB:null})
  at(130,1290,.7);kamandalu();pop()
  fire(560,1310,.8,t)
  P('oldArjuna',860,stand(1300,.58)+120,.58,{dir:-1,body:'seated',arm:'pray',armB:'pray',tilt:.12,quiver:0})})}
function endSea(t){
 setCam(t,[[167.4,540,1040,1.2],[176,540,980,1.0]])
 L(0,()=>sky([[0,'#cfe4ec'],[.5,'#eef4f0']]))
 L(.1,()=>{for(let i=0;i<4;i++)cloud(((i*420+t*6)%1800)-300,360+i*120,1.1,'rgba(255,255,255,.8)')})
 L(.4,()=>seaBand(900,t,'#bfe0e6','#7fbcc6'))
 L(1,()=>{let y=1150+10*sin(t*1.2);el(560,y+6,150,14,'rgba(255,255,255,.5)',null);featherF(520,y,1.2,1.35+.05*sin(t*.9))
  for(let i=0;i<3;i++){let r=((t-166)*40+i*50)%180;el(560,y+10,r*1.4,r*.25,null,`rgba(255,255,255,${.6*(1-r/180)})`,3)}})}
// ---------- sequencing ----------
const SC=[[0,hookFoot],[8.6,hookFace],[12.7,fieldWide],[18.2,fieldTwo],[21.9,fieldCurse],[34.1,fieldPandavas],[36.4,fieldSmile],[38.7,fieldKrishna],
 [46.5,leavesCard],[48.6,dwarkaWide],[51.6,gateYouths],[63.5,gateCurse],[71,hallMusala],[73.85,rampart],[77.4,street],[80,shoreReeds],
 [85.8,balcony],[91,camp],[95.8,satyaki],[105,brawl],[107.6,reedsHand],[115,silhouettes],[119.9,emptyShore],
 [121.6,balarama],[125,forestK],[129,jaraHide],[131,pov],[132.9,shot],[134.7,jaraFall],[137.7,bless],[142.9,ascend],
 [146,caravan],[150.5,sinking],[153.4,robbers],[159.2,ashram],[167.4,endSea]]
let buf=document.createElement('canvas'),bc=buf.getContext('2d',{alpha:false})
function stage(t){
 let i=Math.max(0,SC.findLastIndex(s=>t>=s[0]))
 c.save();SC[i][1](t);c.restore()
 let n=SC[i+1]
 if(n&&t>n[0]-.45){
  if(buf.width!=cv.width){buf.width=cv.width;buf.height=cv.height}
  let main=c,tr=main.getTransform();c=bc;c.setTransform(tr);c.lineJoin=c.lineCap='round';c.save();n[1](t);c.restore();c=main
  c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=e(n[0]-.45,n[0]);c.drawImage(buf,0,0);c.restore()}}
let fabric=document.createElement('canvas');fabric.width=W;fabric.height=H
let g=fabric.getContext('2d'),im=g.createImageData(W,H),seed=5
for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 let k=4*(i+j*W);seed=seed*16807%2147483647
 let a=seed%31+5*sin(i*1.45+.5*sin(.03*j))+6*sin(j*1.9+.3*sin(i*.07))+4*sin(j*.03)*sin(i*.024)
 im.data.set([64,22,5,a],k)}
g.putImageData(im,0,0)
const LABELS=['HOW DID KRISHNA DIE?','A MOTHER’S CURSE','36 YEARS LATER','PRABHASA','THE LAST ARROW','THE END OF AN ERA']
function lettering(){
 let times=SCN_HEAD,i=times.findLastIndex(x=>T>=x),label=LABELS[i]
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
  if(/\*\*[,.?]?$/.test(word))bold=false
  let str=word.replaceAll('**',''),width=c.measureText(str+' ').width
  if(lines.at(-1).reduce((n,v)=>n+v.width,0)+width>790)lines.push([])
  lines.at(-1).push({str,width,b})}
 let h=lines.length*32+23
 let p=new Path2D();p.roundRect(-443,-h,886,h*2,23);paint(p,black,gold,6)
 for(let x of [-409,409])petals(x,0,.68)
 lines.forEach((line,j)=>{let x=-(line.reduce((n,v)=>n+v.width,0)-c.measureText(' ').width)/2;c.textAlign='left'
  for(let v of line){c.fillStyle=v.b?'#ffbf42':'#fff6de';c.fillText(v.str,x,2+63*(j-(lines.length-1)/2));x+=v.width}})
 pop()}
window.render=t=>{
 T=t;c.setTransform(cv.width/W,0,0,cv.height/H,0,0);c.lineJoin=c.lineCap='round'
 role=turns.find(a=>T>=a.start&&T<a.end)?.role
 let u=t*30,n=Math.floor(u);mouth=(speech[n]||0)*(1-u+n)+(speech[n+1]||0)*(u-n)
 stage(t);c.drawImage(fabric,0,0,W,H)
 rect(0,0,W,H,'rgba(244,232,206,'+(.92*e(DURATION-2.6,DURATION-.2))+')')
 let v=c.createRadialGradient(540,960,700,540,960,1250);v.addColorStop(0,'rgba(30,10,0,0)');v.addColorStop(1,'rgba(30,10,0,.3)');rect(0,0,W,H,v)
 lettering()}
window.DUR=DURATION;window.FPS=60;window.EV=[]
document.fonts.load('700 52px Jost').then(()=>{render(0);window.READY=true})
