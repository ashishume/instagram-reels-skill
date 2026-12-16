// Kurma Avatar • The Mountain That Sank. Leather-puppet stage on a milk-white ocean.
// lib.js holds the puppet kit shared with the Matsya reel (king, eye, petals, camera L(), K(), glow, sky…).
const BALI={skin:'#7480c6',r:'#7d1f3e',j:'#e0782a',hair:'#1f1934',who:'Bali'}
const INDRA={skin:'#f2b169',r:'#c9302c',j:'#1f7a8c',hair:'#3a2214',who:'Indra'}
const ASURA={skin:'#6672b4',r:'#5d1a36',j:'#c76a26',hair:'#1f1934',who:'-'}
const MH=1100,MK=.95
function Rm(f){return 300*Math.pow(1-f,1.1)+22}
const MPATH=(()=>{let s='';for(let i=0;i<=44;i++){let f=i/44;s+=(i?' L':'M')+(-Rm(f)-7*sin(f*23)).toFixed(1)+' '+(-f*MH).toFixed(1)}
 for(let i=44;i>=0;i--){let f=i/44;s+=' L'+(Rm(f)+7*sin(f*19+1)).toFixed(1)+' '+(-f*MH).toFixed(1)}return s+'Z'})()
// ---------- props ----------
function tree(x,y,s){at(x,y,s);rect(-4,-14,8,16,'#6b3a1c');path('M0 -74 L-26 -10 L26 -10Z','#3f8a4a',ink,2);path('M0 -96 L-18 -50 L18 -50Z','#5fa455',ink,2);pop()}
function boulder(x,y,s){at(x,y,s);path('M-26 0 Q-30 -26 -6 -32 Q22 -34 28 -10 Q30 0 -26 0Z','#8d5530',ink,2);path('M-14 -22 Q2 -28 14 -20',null,'rgba(255,220,180,.4)',3);pop()}
function mandar(x,y,k,ph){
 at(x,y,k)
 path(MPATH,lg(-MH,0,[[0,'#d08a4c'],[.55,'#aa6136'],[1,'#7c3e22']]),null)
 c.save();c.clip(paths.get(MPATH))
 for(let i=1;i<10;i++){let f=i/10;el(0,-f*MH+8,Rm(f)+12,16,null,'rgba(80,32,14,.28)',3)}
 let items=[]
 for(let i=0;i<60;i++){let f=.04+.86*rnd(i+3),th=rnd(i+101)*2*pi+ph,cz=cos(th);if(cz<-.05)continue;items.push([cz,i,f,th])}
 items.sort((a,b)=>a[0]-b[0])
 for(let [cz,i,f,th] of items){let xx=Rm(f)*sin(th),yy=-f*MH+5*cz,sc=(.45+.55*cz)*(1.15-.5*f);if(i%4==0)boulder(xx,yy,sc*1.3);else tree(xx,yy,sc)}
 // the gold ridge: one bright seam that lets us follow the turning
 let cz=cos(ph);if(cz>-.2){let p=new Path2D;for(let j=0;j<=36;j++){let f=j/36,th=ph+.5*f+.06*sin(j*1.7),xx=Rm(f)*sin(th),yy=-f*MH;j?p.lineTo(xx,yy):p.moveTo(xx,yy)}
  let a=Math.min(1,(cz+.2)*1.6);A(a,()=>{paint(p,null,ink,22);paint(p,null,'#f7ac23',15);paint(p,null,'#fff0a8',5)})}
 rect(-360,-MH,720,MH,lg(0,0,[[0,'rgba(60,20,8,.42)'],[.3,'rgba(60,20,8,0)'],[.62,'rgba(255,236,200,.12)'],[1,'rgba(60,20,8,.5)']],-340,340))
 c.restore();path(MPATH,null,ink,6)
 at(0,-MH+4,1);path('M0 -60 L-8 0 L8 0Z',gold,ink,2);path('M0 -60 Q26 -52 34 -40 Q18 -42 0 -40Z',P.r||'#b22b1c',null);pop()
 pop()
}
function catmull(pts){let p=new Path2D;p.moveTo(...pts[0])
 for(let i=0;i<pts.length-1;i++){let a=pts[i-1]||pts[i],b=pts[i],d=pts[i+1],e2=pts[i+2]||d
  p.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e2[0]-b[0])/6,d[1]-(e2[1]-b[1])/6,d[0],d[1])}return p}
function snakeStroke(p,w,off){for(let [col,ww] of [[ink,36],['#1d6b5a',27],['#3aa07f',12]])paint(p,null,col,ww*w)
 c.setLineDash([7*w,17*w]);c.lineDashOffset=off;paint(p,null,gold,5*w);c.setLineDash([]);c.lineDashOffset=0}
const COILS=[.55,.68,.81]
function coil(x,by,f,ph,front){let cy=by-f*MH*MK,r=(Rm(f)+24)*MK,p=new Path2D
 if(front)p.ellipse(x,cy,r,30,0,.02,pi-.02);else p.ellipse(x,cy,r,30,0,pi,2*pi)
 if(!front)A(.9,()=>snakeStroke(p,.9,ph*60));else snakeStroke(p,1,ph*60)}
function coilEnd(x,by,side){let f=COILS[1];return [x+side*(Rm(f)+24)*MK,by-f*MH*MK+6]}
function hood(x,y,s,t){at(x,y,s,.06*sin(t*1.7))
 path('M0 70 Q-92 20 -78 -76 Q-52 -150 0 -164 Q52 -150 78 -76 Q92 20 0 70Z','#1d6b5a',ink,4)
 path('M0 40 Q-56 8 -50 -66 Q-30 -116 0 -124 Q30 -116 50 -66 Q56 8 0 40Z','#3aa07f',null)
 for(let i=-3;i<=3;i++)for(let j=0;j<4;j++)dot(i*15,-100+j*30+Math.abs(i)*6,4,j%2?gold:light,null)
 el(-24,-60,15,11,null,gold,5);el(24,-60,15,11,null,gold,5)
 el(0,-150,30,38,'#2f8f6f',ink,3);eye(-12,-160,.42,-1,1.3);eye(12,-160,.42,1,1.3)
 let fl=Math.max(0,sin(t*5));path(`M0 -118 L0 ${-118+30*fl} M0 ${-118+30*fl} l-7 10 M0 ${-118+30*fl} l7 10`,null,'#c9302c',3)
 path('M-28 -186 L-16 -214 L0 -194 L16 -214 L28 -186Z',gold,ink,2)
 pop()}
function tailTip(x,y,s,t){let p=catmull([[x,y],[x+40*s,y-30*s],[x+50*s,y-90*s+10*sin(t*3)],[x+22*s,y-120*s]]);snakeStroke(p,.6*s,0)}
function puppet(Q,x,y,k,o={}){let piv=y+560*k,f=o.face||1
 c.save();if(f<0){c.translate(x,0);c.scale(-1,1);c.translate(-x,0)}
 c.translate(x,piv);c.rotate(o.lean||0);c.translate(-x,-piv)
 let old=P;P=Q;king(x,y,k,o.pray||0,o.offer||0,o.tilt||0);P=old;c.restore()}
function handAt(x,y,k,o={}){let [hx,hy]=hand(x,y,k,o.pray||0,o.offer||0),piv=y+560*k,l=o.lean||0
 let dx=hx-x,dy=hy-piv,rx=x+dx*cos(l)-dy*sin(l),ry=piv+dx*sin(l)+dy*cos(l)
 return [(o.face||1)<0?2*x-rx:rx,ry]}
function kurma(x,y,k,o={}){let open=o.open??1,sm=o.smile??0
 at(x,y,k)
 glow(0,130,620,(o.glow??.35))
 // rear and front flippers
 for(let [fx,fy,r,sx] of [[300,250,.5,1],[-260,262,-.45,-1]]){at(fx,fy,1,r+.08*sin(T*1.1+fx));path('M0 0 Q60 30 70 120 Q40 150 -10 120 Q-40 60 0 0Z','#7fa860',ink,4);for(let i=0;i<4;i++)dot(10+i*14,40+i*20,5,'#b9d48a',null);pop()}
 // neck and head
 let nod=.04*sin(T*.9)
 at(-372,150,1,nod)
 path('M40 -40 Q-60 -70 -140 -60 L-150 40 Q-60 50 40 50Z','#8fb36a',ink,4)
 for(let i=0;i<5;i++)path(`M${-20-i*24} -50 Q${-30-i*24} 0 ${-20-i*24} 40`,null,'#6f9452',3)
 path('M-90 -58 Q-150 -112 -240 -96 Q-310 -78 -322 -24 Q-326 24 -282 46 Q-200 66 -120 40Z','#9cc275',ink,4)
 for(let i=0;i<9;i++)dot(-150-rnd(i)*120,-60+rnd(i+9)*70,5+3*rnd(i+4),'#b9d48a',null)
 // Vaishnava tilak
 path('M-226 -108 Q-232 -76 -214 -60 Q-196 -76 -202 -108',null,'#fffaf0',7);path('M-214 -98 L-214 -70',null,'#c9302c',5)
 // eye: open or blissfully half-closed
 at(-236,-40,1.75,0,1.75*Math.max(.18,open));path('M-32 1 Q-3 -31 33 -3 Q5 25 -32 1Z',light,ink,3);dot(-7,-2,12,black);dot(-10,-6,3.6,'#fffade');pop()
 if(open<.7)path('M-292 -46 Q-236 -30 -180 -48',null,ink,5)
 path('M-270 -84 Q-236 -102 -196 -86',null,ink,5)
 // mouth: a gentle smile that widens; opens with his voice
 let mo=role=='Kurma'?mouth:0
 path(`M-322 6 Q-290 ${22+14*sm} -244 ${12+6*sm}`,null,ink,5)
 if(mo>.05)el(-292,18,20,4+10*mo,'#8a2a24',ink,2)
 path('M-150 30 Q-120 60 -100 40',null,gold,7);for(let i=0;i<5;i++)dot(-150+i*12,38+6*sin(i),4,gold,null)
 pop()
 // shell
 const shell='M-452 252 C-440 70 -250 -6 0 -6 C250 -6 440 70 452 252Z'
 path(shell,'#3f8a5a',ink,6)
 c.save();c.clip(paths.get(shell))
 for(let j=0;j<4;j++)for(let i=-6;i<=6;i++){let cx=i*92+(j%2)*46,cy=36+j*66
  at(cx,cy,1);poly([[-40,0],[-20,-34],[20,-34],[40,0],[20,34],[-20,34]],[ '#2f7a4c','#e0a03a','#4f9a62'][(i+j+9)%3],ink,4);petals(0,0,.55,8,(i+j)%2?'#b22b1c':jade);pop()}
 rect(-470,-10,940,280,lg(-10,260,[[0,'rgba(255,240,190,.25)'],[.5,'rgba(255,240,190,0)'],[1,'rgba(20,50,30,.35)']]))
 c.restore()
 path('M-470 244 Q0 300 470 244 Q0 336 -470 244Z',gold,ink,4);trim(-420,262,29,30,5)
 pop()}
function milk(y,j,s=0,depth=170){const a=(16+j*8)*(1+s),w=300+j*70
 at(-w*2+(T*(26+j*11)%(w*2)),y)
 let p=new Path2D;p.moveTo(0,0)
 for(let i=0;i<8;i++)p.bezierCurveTo((i+.38)*w,(i%2?1:-1)*a*1.6,(i+.62)*w,(i%2?1:-1)*a*1.6,(i+1)*w,0)
 let q=new Path2D(p);q.lineTo(w*8,depth);q.lineTo(0,depth);q.closePath()
 paint(q,['#fbf6ea','#f2ead6','#e6e6cd'][j],null)
 paint(p,null,'#fffdf7',6);c.translate(0,16);paint(p,null,'#b7c39c',2.5)
 for(let i=0;i<14;i++)el(i*158,60+14*sin(i*5),40,3,'rgba(190,205,160,.5)',null)
 pop()}
function rays(wy,t,a){A(a,()=>{for(let i=0;i<7;i++){let x=80+i*160+40*sin(t*.3+i);poly([[x-30,wy],[x+30,wy],[x+140+60*sin(i),wy+1300],[x-10,wy+1300]],'rgba(255,252,230,.18)',null)}})}
function bubbles(x0,y0,w,h,t,n=18){for(let i=0;i<n;i++){let v=(t*.12*(1+rnd(i))+rnd(i+30))%1;el(x0+rnd(i)*w+12*sin(t*2+i),y0+h*(1-v),4+5*rnd(i+5),4+5*rnd(i+5),'rgba(255,255,250,.5)','rgba(120,160,140,.5)',1.5)}}
function shoreRock(x,y,s,m=1){at(x,y,s*m,0,s);path('M-170 140 L-150 20 Q-120 -40 -40 -50 Q60 -58 120 -20 Q170 20 180 140Z','#8a6a52',ink,4);path('M-120 -10 Q-40 -46 60 -36',null,'rgba(255,236,210,.45)',7);path('M-60 40 L-20 20 M50 60 L90 30',null,'rgba(60,30,20,.4)',4);pop()}
// ---------- the ocean world, used by every scene but the court ----------
// o: wy water line, by mountain base, ph turn, kur Kurma alpha, murk water opacity, py/pk puppet y/scale, b/i pose of Bali and Indra
function ocean(t,o){
 let wy=o.wy,by=o.by,ph=o.ph||0,MX=540
 L(0,()=>{sky([[0,'#f6d9a8'],[.25,'#fbe6c2'],[.5,'#fff3dc']]);glow(820,320,520,.5,'255,236,170');sunDisc(820,320,70,.95)})
 L(.12,()=>{for(let i=0;i<5;i++)cloud(((i*390+t*9)%1800)-300,200+i*90,.8+.25*(i%2),'rgba(255,255,250,.75)')})
 L(.3,()=>{hills(wy-6,'#d7c3a0',60,.005,3,-1200,2400);hills(wy,'#c7b58f',36,.009,1,-1200,2400)})
 L(1,()=>{
  rect(-2000,wy,5000,4000,lg(wy,wy+1500,[[0,'#eef0dc'],[.5,'#cfe0cb'],[1,'#a9cbb8']]))
  rays(wy,t,o.rays??0)
  if(o.kur>0)A(o.kur,()=>kurma(640,by,.8,o.kk||{}))
  if(o.under)glow(MX,by+60,520,o.under)
  for(let f of COILS)coil(MX,by,f,ph,false)
  mandar(MX,by,MK,ph)
  for(let f of COILS)coil(MX,by,f,ph,true)
  if(o.clouds)A(o.clouds,()=>{for(let i=0;i<3;i++)cloud(MX-170+i*170+20*sin(t*.4+i),by-MH*MK+60+i*40,.55,'rgba(255,255,250,.85)')})
  A(o.murk??.92,()=>rect(-2000,wy+30,5000,4000,lg(wy,wy+900,[[0,'#f3eee0'],[1,'#dfe6d2']])))
  if(o.cut)bubbles(100,wy+60,900,1100,t,22)
  if(o.cut)A(.75,()=>{milk(wy-18,0,o.storm||0,34);milk(wy,1,o.storm||0,40)});else{milk(wy-18,0,o.storm||0,170);milk(wy,1,o.storm||0,170)}
  // ropes and the two kings
  let py=o.py,pk=o.pk,b=Object.assign({face:1},o.b),ii=Object.assign({face:-1},o.i)
  let bx=165,ix=915,hb=handAt(bx,py,pk,b),hi=handAt(ix,py,pk,ii)
  let L1=coilEnd(MX,by,-1),R1=coilEnd(MX,by,1),sag=o.sag||0
  let hx=70,hy=py-120*pk/.5
  snakeStroke(catmull([L1,[(L1[0]+hb[0])/2,(L1[1]+hb[1])/2+18+sag],hb,[hb[0]-90,hb[1]-30],[hx+10,hy+150],[hx,hy+40]]),pk/.5,ph*60)
  hood(hx,hy,pk/.5*.75,t)
  snakeStroke(catmull([R1,[(R1[0]+hi[0])/2,(R1[1]+hi[1])/2+18+sag],hi,[hi[0]+100,hi[1]+10],[1020,hi[1]-20]]),pk/.5*.75,ph*60)
  tailTip(1020,hi[1]-20,pk/.5,t)
  shoreRock(bx-10,py+560*pk+30,pk*1.4);shoreRock(ix+10,py+560*pk+30,pk*1.4,-1)
  puppet(ASURA,bx-120,py-20,pk*.85,{offer:1,lean:(b.lean||0)*.8})
  puppet(BALI,bx,py,pk,b);puppet(INDRA,ix,py,pk,ii)
  if(o.spray)spray(t,24,MX-300,wy-140,600,180,`rgba(255,255,250,${o.spray})`)
 })
}
const churn=(t,a=1)=>a*.9*sin(t*1.25)
const leanB=(t,a=1)=>-.05-a*.06*sin(t*1.25), leanI=(t,a=1)=>-.05+a*.06*sin(t*1.25)
// ---------- scene 1: the warning (0–11) ----------
function sceneWarn(t){
 let by=1345+600*e(2.5,10.6)
 setCam(t,[[0,290,840,2.5],[2.6,300,830,2.4],[3.4,800,800,2],[5,780,790,1.9],[5.6,540,420,1.5],[7.4,540,560,1.3],[7.9,290,790,1.9],[9.4,330,820,1.6],[10.4,540,900,1.05]])
 ocean(t,{wy:1180,by,ph:churn(t,1.3),py:760,pk:.5,clouds:1-e(6,8.5),spray:.7*e(8,9),storm:.4,
  b:{offer:1,lean:leanB(t,1.3),tilt:t>7.6?-.1:0},i:{offer:1,lean:leanI(t,1.3),tilt:t>3&&t<7?-.14:0}})
}
function waveWipe(t){
 let y=t<11?(H+60)+(-480-(H+60))*e(10.2,10.9):-480+(-2500+480)*e(11,11.6)
 let p=new Path2D;p.moveTo(-50,y+2400);p.lineTo(-50,y);for(let i=0;i<8;i++)p.quadraticCurveTo(i*160+30,y-70*(i%2?1:-1),i*160+80,y);p.lineTo(1130,y+2400);p.closePath()
 paint(p,lg(y,y+2400,[[0,'#fbf6ea'],[.5,'#e9e7d2'],[1,'#f6f1e2']]),null)
 for(let k=0;k<3;k++){let q=new Path2D;q.moveTo(-50,y+k*30);for(let i=0;i<8;i++)q.quadraticCurveTo(i*160+30,y+k*30-50*(i%2?1:-1),i*160+80,y+k*30);paint(q,null,k?'#b7c39c':'#fffdf7',6-k*2)}
 spray(t,40,0,y-200,1080,260,'rgba(255,255,250,.85)')}
// ---------- scene 2: Bali's court (11–54) ----------
function throne(x,y,s){at(x,y,s);path('M-150 0 L-150 -420 Q0 -520 150 -420 L150 0Z','#b22b1c',ink,5);path('M-120 -20 L-120 -400 Q0 -480 120 -400 L120 -20Z',null,gold,8)
 for(let i=0;i<9;i++)petals(-100+i*25,-436-12*sin(i*pi/8),.5);rect(-170,-40,340,60,gold);path('M-170 -40 h340 v60 h-340Z',null,ink,4);pop()}
function guard(x,y,s,t){puppet(ASURA,x,y,s,{offer:.2,tilt:.03*sin(t)});let [hx,hy]=hand(x,y,s,0,.2);path(`M${hx} ${hy-520*s} L${hx} ${hy+300*s}`,null,'#5a3a22',9);path(`M${hx} ${hy-570*s} L${hx-16} ${hy-510*s} L${hx+16} ${hy-510*s}Z`,'#d8d8d0',ink,3)}
function arch(x,y,w,h,t,bright){at(x,y);let p=new Path2D(`M${-w/2} 0 L${-w/2} ${-h+w/2} Q${-w/2} ${-h} 0 ${-h-w*.25} Q${w/2} ${-h} ${w/2} ${-h+w/2} L${w/2} 0Z`)
 paint(p,bright?lg(-h,0,[[0,'#fff6dc'],[1,'#ffe3a6']]):'#8f3e22',null);if(!bright){c.save();c.clip(p);for(let i=-6;i<7;i++)for(let j=0;j<14;j++)el(i*34+(j%2)*17,-j*34,12,12,null,'rgba(255,210,140,.55)',3);c.restore()}
 paint(p,null,gold,10);paint(p,null,ink,3);pop()}
function kalash(x,y,s,t){at(x,y,s);glow(0,-60,260,.6+.15*sin(t*3));path('M-70 0 Q-110 -80 -60 -130 L-40 -150 L40 -150 L60 -130 Q110 -80 70 0Z',gold,ink,4);rect(-80,-90,160,20,'#b22b1c')
 for(let i=-3;i<=3;i++)dot(i*22,-80,6,light,null);for(let i=0;i<5;i++){at(0,-150,1,-.6+i*.3);path('M0 0 Q-10 -60 0 -110 Q10 -60 0 0Z','#3f8a4a',ink,2);pop()}
 dot(0,-170,26,'#f0c070',ink);for(let i=0;i<8;i++){let v=(t*.5+i/8)%1;dot(-40+rnd(i)*80,-190-v*120,4*(1-v)+1,`rgba(255,230,150,${1-v})`)}pop()}
function mathani(x,y,s,t){at(x,y,s);path('M-110 0 Q-150 -110 -90 -170 L90 -170 Q150 -110 110 0Z','#b5532a',ink,4);path('M-96 -150 Q0 -130 96 -150',null,'#f3e9d0',12)
 at(0,-170,1,.4*sin(t*4));rect(-6,-260,12,330,'#7a4a26');for(let i=0;i<4;i++){at(0,40,1,i*pi/4);rect(-36,-6,72,12,'#7a4a26');pop()}pop()
 let r=new Path2D;r.moveTo(-120,-220);r.bezierCurveTo(-30,-250,30,-190,120,-220);paint(r,null,'#e8d3a0',6);pop()}
function medallion(cx,cy,r,a,fn){if(a<=0)return;A(a,()=>{at(cx,cy,.85+.15*a);c.save();let p=new Path2D;p.arc(0,0,r,0,2*pi);c.clip(p);rect(-r,-r,2*r,2*r,lg(-r,r,[[0,'#fff3d8'],[1,'#f2dcb0']]));fn();c.restore()
 el(0,0,r,r,null,ink,16);el(0,0,r,r,null,gold,10);for(let i=0;i<16;i++)petals(r*cos(i*pi/8),r*sin(i*pi/8),.5,8,i%2?jade:red);pop()})}
function sceneCourt(t){
 let walk=e(13,19.2),ix=1180-390*walk,bob=walk>0&&walk<1?7*Math.abs(sin(t*6)):0
 let leanB2=t>31&&t<33.5?.07*gate(31.1,33.3,.5):0
 let tB=K(t,[[11,330,960,1],[19.5,560,930,1.08],[20.6,330,900,1.5],[24.1,330,900,1.5],[24.6,760,900,1.45],[26.2,620,960,1.05],[49.6,560,960,1.05],[50.2,330,900,1.45],[53.8,350,900,1.3]])
 CAM={x:tB[0],y:tB[1],z:tB[2]}
 L(0,()=>{rect(-2000,-2000,5000,6000,lg(0,H,[[0,'#f0c27c'],[.6,'#dc904c'],[1,'#b45a2e']]))})
 L(.4,()=>{arch(330,1080,260,560,t,false);arch(540,1080,220,520,t,false);arch(930,1100,280,620,t,true);glow(930,840,420,.45);for(let i=0;i<3;i++)hangBell(200+i*340,-40,240+60*(i%2),t,i)})
 L(1,()=>{
  rect(-900,1270,2900,900,'#c98d55');for(let i=0;i<14;i++)path(`M${-500+i*160} 1270 L${-900+i*230} 2100`,null,'rgba(90,40,18,.35)',3);path('M-900 1270 H2000',null,ink,4)
  rangoli(560,1380,.9);for(let i=0;i<4;i++)diya(120+i*280+(i>1?60:0),1300,.8,t,i)
  pillar(40,1275,1280);pillar(1040,1275,1280)
  throne(270,1275,.9)
  let gx=e(20.6,22.6);A(1-e(21.6,22.6),()=>{guard(520-520*gx,880,.6,t);guard(640+520*gx,880,.6,t+1)})
  puppet(BALI,290,860,.72,{lean:leanB2,tilt:t>20&&t<23?-.05:0,offer:t>49.8&&t<53.4?.55*gate(49.9,53.3,.6):0})
  puppet(INDRA,ix,860+bob,.72,{face:-1,offer:t>24.4&&t<30.8?.45*gate(24.5,30.7,.6):t>33&&t<49.4?.3:0,tilt:.02*sin(t*1.3)})
 })
 let m=gate(26.3,50,1)
 medallion(540,560,195,m,()=>{let mt=t
  A(gate(26.3,33.2,.4),()=>kalash(0,110,1,mt))
  A(gate(33.1,38.3,.4),()=>{rect(-200,-20,400,240,'#efe6cf');milk(20,0,0,200);milk(60,1,0,200);milk(100,2,0,200);sunDisc(90,-80,40)})
  A(gate(38.2,42.1,.4),()=>mathani(0,140,.9,mt))
  A(gate(42,46.5,.4),()=>{milk(110,1,0,200);mandar(0,120,.26,mt*.6)})
  A(gate(46.4,50,.4),()=>{let p=catmull([[-220,110],[-100,40],[0,90],[90,30],[220,70]]);snakeStroke(p,1.1,mt*30);hood(150,30,.6,mt)})
 })
}
// ---------- scene 3: the churning and the sinking (54–81) ----------
function sceneChurn(t){
 let by=1345+960*e(63,79.6),amp=1-e(70,77)
 setCam(t,[[54,150,640,1.9],[56.2,170,660,1.8],[59.5,540,720,1.25],[61.8,880,700,1.7],[63.2,540,900,1],[65.6,540,920,1],[66.2,240,830,1.85],[69,240,830,1.85],[69.6,850,830,1.85],[73.1,850,830,1.8],[73.9,540,900,1],[80.8,540,1080,1.25]])
 ocean(t,{wy:1180,by,ph:churn(t,amp),py:760,pk:.5,clouds:.6*(1-e(64,70)),spray:.6*gate(70,79.6,1.5),storm:.2+.3*e(68,74),sag:40*e(74,80),
  b:{offer:1,lean:leanB(t,amp),tilt:t>65.7&&t<69?-.08:0},i:{offer:1,lean:leanI(t,amp)-.04*gate(69.3,73.2,.5),tilt:t>69.3&&t<73.2?.06:0}})
}
// ---------- scene 4: the reply (81–94) ----------
function sceneReply(t){
 let by=2305-700*e(88,94.4),murk=.92-.6*gate(84.8,90.4,1),pray=e(81,82.2)*(1-e(89.6,90.6))
 setCam(t,[[81,860,780,1.9],[84.4,860,760,1.85],[85.8,540,1950,1],[89.4,540,1800,1.05],[90.3,540,860,1],[93.9,500,800,1.12]])
 ocean(t,{wy:1180,by,ph:0,py:760,pk:.5,murk,rays:.9*gate(84.8,90.4,1),under:.55*e(86.5,89),sag:40*(1-e(90,93)),spray:.7*gate(88.6,93,1),
  b:{offer:t>90.4?.95*e(90.4,91.2):0,lean:.08*(1-e(90,91)),tilt:t>90.4?-.12:.06},i:{pray,offer:0,lean:0,tilt:-.14*pray}})
}
// ---------- scene 5: the lift (94–115) ----------
const WY2=700
function sceneLift(t){
 let by=1500-280*e(97.4,101.4),ph=t>103.2?1.6*sin((t-103.2)*1.05):0
 setCam(t,[[94,190,1590,3.1],[96.8,230,1580,2.6],[98.4,330,1420,1.8],[101.6,540,1000,1],[103,540,960,1],[103.6,230,520,1.85],[105.2,230,520,1.85],[105.9,540,960,1],[111,560,1080,1.1],[111.6,880,520,1.85],[113.1,880,520,1.85],[113.5,230,520,1.85],[114.4,230,520,1.85]])
 ocean(t,{wy:WY2,by,ph,cut:1,murk:.3,rays:.8,kur:1,kk:{glow:.35+.3*gate(94,101,1.5),smile:.2},py:400,pk:.42,spray:.5*e(104,106),
  b:{offer:1,lean:t>103.2?leanB(t,.9):0,tilt:t>113.3?.05:0},i:{offer:t>111.3&&t<113.4?.55:1,lean:t>103.2?leanI(t,.9):0,tilt:t>111.3?.1:0}})
}
// ---------- scene 6: who holds it up (115–150.6) ----------
function sceneEnd(t){
 let ph=1.6*sin((t-103.2)*1.05),open=1-.55*gate(122,128.6,1.2),smile=.2+.8*e(121,124)
 setCam(t,[[115,880,520,1.85],[118.6,870,560,1.8],[120.7,720,900,1.5],[121.4,200,1300,2.6],[127.9,215,1300,2.45],[128.5,290,470,2.3],[129.6,300,480,2.2],[130.6,540,820,1.05],[132.2,540,800,1.05],[138,560,1080,1.12],[147,610,1230,1.42],[150.6,615,1240,1.45]])
 ocean(t,{wy:WY2,by:1220,ph,cut:1,murk:.3,rays:.8,kur:1,kk:{open,smile,glow:.4},py:400,pk:.42,spray:.4,
  b:{offer:1,lean:leanB(t,.9),tilt:t>128&&t<131?-.04:0},i:{offer:t>128.4?1:.7,lean:leanI(t,.9),tilt:t<121?.14:0}})
 if(t>121&&t<128.6)A(gate(121.2,128.4,.6),()=>{for(let i=0;i<14;i++){let v=(t*.35+rnd(i))%1;let y=1180+rnd(i+20)*220;path(`M${-80+v*600} ${y} q60 ${-12} 120 0`,null,'rgba(255,255,250,.7)',4)}})
}
// ---------- sequencing ----------
const SC=[[0,11,sceneWarn],[11,54.1,sceneCourt],[54.1,81,sceneChurn],[81,94.2,sceneReply],[94.2,115,sceneLift],[115,151,sceneEnd]]
let buf=document.createElement('canvas'),bc=buf.getContext('2d',{alpha:false})
function stage(t){
 let i=Math.max(0,SC.findLastIndex(s=>t>=s[0]))
 c.save();SC[i][2](t);c.restore()
 let n=SC[i+1]
 if(n&&i>0&&t>n[0]-.5){
  if(buf.width!=cv.width){buf.width=cv.width;buf.height=cv.height}
  let main=c,tr=main.getTransform();c=bc;c.setTransform(tr);c.lineJoin=c.lineCap='round';c.save();n[2](t);c.restore();c=main
  c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=e(n[0]-.5,n[0]);c.drawImage(buf,0,0);c.restore()}
 if(t>10.1&&t<11.7)waveWipe(t)
}
let fabric=document.createElement('canvas');fabric.width=W;fabric.height=H
let g=fabric.getContext('2d'),im=g.createImageData(W,H),seed=5
for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 let k=4*(i+j*W);seed=seed*16807%2147483647
 let a=seed%28+4*sin(i*1.45+.5*sin(.03*j))+5*sin(j*1.9+.3*sin(i*.07))+3*sin(j*.03)*sin(i*.024)
 im.data.set([70,30,8,a],k)}
g.putImageData(im,0,0)
const HEADS=[[0,'DON’T LET GO'],[11,'THE TRUCE'],[54.1,'THE CHURNING'],[81,'BELOW THE SURFACE'],[94.2,'KURMA AVATAR'],[115,'A LITTLE HARDER']]
function lettering(){
 let i=HEADS.findLastIndex(h=>T>=h[0]),[t0,label]=HEADS[i]
 c.textAlign='center';c.textBaseline='middle'
 at(540,385);c.globalAlpha=e(t0+4.4,t0+3.7)*(i?e(t0+.2,t0+.6):1)
 c.font='700 49px Jost';let w=c.measureText(label).width/2+49
 rect(-w,-43,2*w,86,red);rect(-w,-39,2*w,3,gold);rect(-w,35,2*w,3,gold)
 petals(-w,0,1.08);petals(w,0,1.08)
 c.fillStyle=light;c.fillText(label,0,2);pop()
 let card=cues.find(a=>T>=a.start&&T<a.end)
 if(!card)return
 at(522,1433+7*(1-e(card.start,card.start+.22)));c.globalAlpha=Math.min(e(card.start-.02,card.start+.12),e(card.end+.01,card.end-.18))
 c.font='700 52px Jost'
 let lines=[[]],bold=false
 for(let word of card.text.split(' ')){
  let b=word.startsWith('**')||bold
  if(word.startsWith('**'))bold=true
  if(word.replace(/^\*\*/,'').includes('**'))bold=false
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
 let v=c.createRadialGradient(540,960,700,540,960,1250);v.addColorStop(0,'rgba(60,24,6,0)');v.addColorStop(1,'rgba(60,24,6,.28)');rect(0,0,W,H,v)
 rect(0,0,W,H,'rgba(250,236,206,'+(.6*e(148.6,150.6))+')')
 lettering()
}
window.DUR=150.6;window.FPS=60;window.EV=[]
document.fonts.load('700 52px Jost').then(()=>{render(0);window.READY=true})
