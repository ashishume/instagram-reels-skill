// Jointed leather puppets with faces that can act: lids, brows, mouths, tears, arms that reach a point.
// Built on lib.js (path, el, petals, trim…). Local space: neck at 0,0 · hip at 0,240 · standing feet at y 575 · kneeling ground at y 398.
const RENUKA={sex:'f',skin:'#e9a35c',hair:'#2a1720',robe:'#c03a2b',veil:'#c9402f',blouse:'#13726a',trim:gold}
const PARASHU={sex:'m',skin:'#e8964f',hair:'#2a1720',robe:'#f6e6bf',pleat:'#e0b25a',sash:'#e07b22',tilak:1,beads:1}
const JAMA={sex:'m',skin:'#dd9a63',hair:'#efe6d6',robe:'#e07b22',pleat:'#b5521a',sash:'#b22b1c',beard:'#efe6d6',tilak:1,beads:1}
const BROS=[{sex:'m',skin:'#d98d4d',hair:'#3a2214',robe:'#e9c983',pleat:'#13726a',sash:'#13726a',tilak:1,stubble:1},
 {sex:'m',skin:'#e2a066',hair:'#321a22',robe:'#efd9a8',pleat:'#224862',sash:'#224862',tilak:1},
 {sex:'m',skin:'#cf8547',hair:'#2a1720',robe:'#f0dcb4',pleat:'#8a3b5c',sash:'#8a3b5c',tilak:1}]
const APSA=[{sex:'f',skin:'#f2bf86',hair:'#321a22',robe:'#d9628a',veil:null,blouse:'#7b3f8c',trim:gold,crown:1},{sex:'f',skin:'#eeb27a',hair:'#2a1720',robe:'#3d8f86',veil:null,blouse:'#c9402f',trim:gold,crown:1}]
const D=(d,f,s,w)=>paint(new Path2D(d),f,s,w)
const lerp=(a,b,u)=>a+(b-a)*u
function mat(o){return new DOMMatrix().translate(o.x,o.y).scale((o.face||1)*o.k,o.k).translate(0,240).rotate((o.lean||0)*180/pi).translate(0,-240)}
function wp(o,x,y){let p=mat(o).transformPoint({x,y});return [p.x,p.y]}
function lp(o,p){let q=mat(o).inverse().transformPoint({x:p[0],y:p[1]});return [q.x,q.y]}
function headPt(o,x,y){let a=o.tilt||0;return wp(o,-12+(x+12)*cos(a)-y*sin(a),(x+12)*sin(a)+y*cos(a))}
function blink(ph){return 1-.95*Math.pow(Math.max(0,cos(1.67*T+ph)),180)}
function eyeX(x,y,k,o){
 let b=(o.open??1)*(o.noblink?1:blink(o.ph||1)),lx=o.lx||0,ly=o.ly||0
 if(b<.14){D(`M${x-32*k} ${y} Q${x} ${y+17*k} ${x+33*k} ${y-3*k}`,null,ink,5.5);for(let i=0;i<4;i++)D(`M${x+(-14+i*13)*k} ${y+(8-Math.abs(i-1.5)*1.5)*k} l${(2+i)*k} ${9*k}`,null,ink,3);return}
 at(x,y,k,0,k*b)
 let p=new Path2D('M-32 1 Q-3 -31 33 -3 Q5 25 -32 1Z');paint(p,light,null);c.save();c.clip(p)
 dot(5+lx*11,-2+ly*7,13,black);dot(1+lx*11,-7+ly*7,4.2,'#fffade')
 if(o.wet)A(o.wet,()=>{D('M-30 8 Q0 24 32 4 L32 24 L-30 24Z','rgba(170,220,240,.9)',null)})
 c.restore();paint(p,null,ink,3.4);D('M-34 0 Q-3 -34 35 -4',null,ink,6);pop()
}
function brow(x,y,a,col){at(x,y,1,a);path('M-40 7 Q-2 -24 42 -2 Q0 -11 -40 7Z',col,col,2);pop()}
function mouthX(o,f){let s=o.smile||0,x0=f?76:78,xc=f?42:38,cy=-31-10*s,q=-34+13*s
 D(`M${x0} -37 Q${58} ${q} ${xc} ${cy}`,null,ink,f?8:6);if(f)D(`M${x0-1} -37 Q${58} ${q} ${xc+2} ${cy}`,null,'#c9302c',4.5)
 if(s>.25)D(`M${xc-6} ${cy-8} Q${xc-11} ${cy} ${xc-5} ${cy+8}`,null,ink,2.5)}
function tearsX(o){let a=o.tears||0;if(a<=0)return
 A(Math.min(1,a),()=>{D('M34 -72 Q30 -44 27 -6',null,'rgba(190,232,248,.75)',5)
 for(let i=0;i<2;i++){let v=(T*.42+i*.5+(o.ph||0))%1;el(34-7*v,-68+74*v,5,8,'#d8f3ff','#5a9ab5',1.8)}})}
function hairM(q){
 path('M-91 -158 Q-132 -55 -94 33 Q-61 74 -105 107 Q-20 100 -8 -20 L30 -150Z',q.hair,ink,4)
 for(let i=0;i<6;i++)el(-86,i*22-75,20,17,q.hair,q.beard?'#b9ab95':'#5a3440',2)}
function headX(o){let q=o.q,f=q.sex=='f'
 if(f){
  el(-96,-92,46,50,q.hair,ink,4);for(let i=0;i<7;i++){let a=1.9+i*.42;petals(-96+44*cos(a),-92+48*sin(a),.36,8,'#fff2bd')}
  path('M-70 -150 Q-104 -60 -72 20 L0 20 L30 -150Z',q.hair,ink,3)
  path('M-62 -156 Q42 -181 62 -144 L69 -102 L95 -69 Q97 -60 73 -57 L79 -45 L71 -36 Q80 -5 46 0 L9 -4 L9 38 L-58 23Z',q.skin,ink,4)
 }else{hairM(q)
  path('M-62 -156 Q42 -181 64 -144 L74 -96 L104 -64 Q107 -56 76 -54 L82 -42 L74 -34 Q91 -3 53 0 L9 -5 L9 38 L-64 23Z',q.skin,ink,4)}
 A(f?.3:.16,()=>{el(24,-38,20,13,'#d8402c',null)})
 eyeX(29,-90,1.12,o)
 brow(30,-121,(o.brow||0)-.03,q.beard?'#d8ccb8':q.hair)
 if(q.beard){path('M-28 -52 Q-34 40 12 128 Q26 150 40 112 Q84 50 88 -18 Q70 4 44 -8 Q10 -10 -6 -46Z',q.beard,ink,3.5)
  for(let i=0;i<5;i++)D(`M${-6+i*17} ${-6+(i%2)*6} Q${2+i*12} 50 ${16+i*5} ${104-i*6}`,null,'#c4b69e',3)
  D('M86 -44 Q60 -56 30 -34 Q18 -22 6 -26 Q26 -10 52 -24 Q74 -34 90 -38Z',q.beard,ink,3)
  if((o.smile||0)>0.3)D('M80 -31 Q64 -22 50 -27',null,'#a03a2a',4)}
 else mouthX(o,f)
 if(q.stubble)D('M84 -46 Q60 -56 34 -38 Q58 -40 84 -46Z',q.hair,q.hair,3)
 // hair cap
 path('M-86 -46 Q-116 -192 0 -198 Q66 -196 72 -142 Q18 -160 -12 -122 Q-30 -92 -42 -58Z',q.hair,ink,4)
 for(let i=0;i<4;i++)D(`M${-70+i*18} ${-78-i*24} Q${-40+i*20} ${-170-i*4} ${26+i*10} ${-184+i*8}`,null,q.beard?'#c4b69e':'#5a3440',2.5)
 el(-48,-62,17,24,q.skin,ink,3)
 if(f){
  petals(-48,-40,.62);dot(-48,-14,8,gold,ink)
  dot(60,-126,6.5,'#c9302c','#fff2bd');el(83,-52,8,9,null,gold,3.5)
  D('M-22 -186 Q34 -186 66 -146',null,gold,5);petals(62,-150,.4)
  if(q.crown){for(let i=0;i<5;i++){at(-46+i*26,-186-8*sin(i*pi/4),1,-.4+i*.2);path('M-12 4 Q-12 -26 0 -44 Q12 -26 12 4Z',i%2?red:gold,ink,2.5);pop()}lotus(-60,-150,.55,T)}
 }else{
  // jata: matted locks tied up with rudraksha
  path('M-66 -176 Q-86 -238 -30 -250 Q30 -250 14 -184Z',q.hair,ink,4);el(-28,-262,27,25,q.hair,ink,4)
  for(let i=0;i<6;i++)dot(-62+i*14,-190-6*sin(i*pi/5),6.5,'#8a3f1f',ink)
  dot(-48,-28,8,gold,ink)
  if(q.tilak)for(let i=0;i<3;i++)D(`M36 ${-149+i*8} Q52 ${-153+i*8} 66 ${-145+i*8}`,null,'#fff8e8',3.6)
 }
 tearsX(o)
}
function veilBack(q){if(!q.veil)return
 path('M44 -196 Q-150 -222 -152 -60 Q-160 60 -128 178 L-110 262 L-46 236 Q-84 90 -70 -30 Q-66 -120 44 -168Z',q.veil,ink,4)
 path('M44 -182 Q-128 -200 -134 -58 Q-142 60 -112 176',null,gold,8)
 for(let i=0;i<9;i++)dot(-140+i*3.4,-40+i*26,4,light,null)}
function lower(o){let q=o.q,f=q.sex=='f',p=o.pose||'stand',tr=gold
 if(p=='kneel'){
  let ft=1-Math.min(1,(o.rise||0)/60);if(ft>0)el(-150+40*(1-ft),384,34*ft,15*ft,q.skin,ink,3)
  path('M-84 226 Q-156 296 -158 368 Q-158 398 -112 398 L156 398 Q214 390 200 340 Q176 284 92 230Z',q.robe,ink,4)
  for(let i=0;i<5;i++)D(`M${-56+i*30} 250 Q${-90+i*50} 320 ${-108+i*58} 394`,null,f?'#8a2219':q.pleat,f?3.5:7)
  D('M-150 384 L160 384 Q196 380 194 346',null,tr,8);for(let i=0;i<14;i++)dot(-136+i*22,384,3.4,f?light:q.pleat,null)
 }else if(f){let s=6*sin(T*(o.walk?6.4:1.4)),w=o.walk?16*sin(T*6.4):0
  if(o.walk){el(-40+w*1.6,574,34,13,q.skin,ink,3);el(60-w*1.6,574,34,13,q.skin,ink,3)}else{el(-30,574,34,13,q.skin,ink,3);el(76,574,34,13,q.skin,ink,3)}
  D(`M-76 230 Q-112 380 ${-128+s-w} 562 L${134+s+w} 562 Q116 380 92 230Z`,q.robe,ink,4)
  for(let i=0;i<6;i++)D(`M${-40+i*24} 250 Q${-54+i*32} 400 ${-90+i*42+s} 548`,null,'#8a2219',3.5)
  D(`M${-122+s-w} 540 L${130+s+w} 540`,null,tr,10);for(let i=0;i<11;i++)dot(-110+s+i*23,540,4,light,null)
 }else{let w=o.walk?26*sin(T*6.4):0
  el(-62+w,574,36,13,q.skin,ink,3);el(104-w,574,36,13,q.skin,ink,3)
  D(`M-74 226 Q-128 340 ${-112+w} 560 L${-14+w} 560 L14 372 L${54-w} 560 L${150-w} 552 L92 220Z`,q.robe,ink,4)
  for(let i=0;i<3;i++){D(`M${-48+i*20} 250 Q${-76+i*16} 400 ${-88+i*28+w} 550`,null,q.pleat,6);D(`M${34+i*18} 250 Q${50+i*22} 400 ${72+i*26-w} 548`,null,q.pleat,6)}
  D(`M6 244 Q34 320 14 420 L-8 410 Q0 320 -14 244Z`,q.sash,ink,3)}
}
function torso(o){let q=o.q
 if(q.sex=='f'){
  path('M-52 4 Q-124 30 -86 132 L-74 252 L90 248 Q66 192 90 124 Q104 40 20 3Z',q.skin,ink,4)
  path('M-54 14 Q-124 32 -90 128 Q0 164 92 122 Q104 40 34 12 Q0 44 -54 14Z',q.blouse,ink,4)
  path('M-64 6 Q24 66 98 206 L94 262 L-78 262 Q-60 190 -84 110 Q-98 44 -64 6Z',q.veil||q.robe,ink,4);path('M-58 14 Q26 72 94 212',null,gold,9)
  for(let i=0;i<12;i++)dot(-34+i*8,26+i*3.4+16*sin(i*pi/11),5,i%2?gold:light,ink)
 }else{
  path('M-64 4 Q-164 29 -103 150 L-79 251 L93 247 Q72 186 98 112 Q121 33 18 3Z',q.skin,ink,4)
  path('M-92 40 Q-40 160 88 224 L94 250 Q-66 210 -120 84Z',q.sash,ink,4);path('M-100 66 Q-38 180 88 236',null,gold,5)
  D('M58 22 Q6 130 -66 214',null,'#fff8e8',4)
  if(q.beads)for(let j=0;j<2;j++)for(let i=0;i<13;i++)dot(-52+i*9,34+j*18+sin(i*pi/12)*(34+j*22),6.5,'#8a3f1f',ink)
  D('M-84 236 Q0 252 96 236 L98 264 Q0 280 -84 266Z',q.sash,ink,3);trim(-70,256,11,15,4)
 }}
const L1=136,L2=128
function armX(o,g){let q=o.q,f=q.sex=='f',S=g.back?[14,58]:[-46,64]
 let [tx,ty]=g.w?lp(o,g.w):g.p,dx=tx-S[0],dy=ty-S[1],d=Math.max(30,Math.min(L1+L2-2,Math.hypot(dx,dy))),b=Math.atan2(dy,dx)
 let a=b+(g.bend??1)*Math.acos(Math.max(-1,Math.min(1,(L1*L1+d*d-L2*L2)/(2*L1*d))))
 let ex=S[0]+L1*cos(a),ey=S[1]+L1*sin(a),hx=S[0]+d*cos(b),hy=S[1]+d*sin(b),fa=Math.atan2(hy-ey,hx-ex)
 at(S[0],S[1],1,a)
 path('M-8 -30 Q-40 0 -8 30 L138 21 Q160 0 138 -21Z',q.skin,ink,4)
 if(f){path('M-10 -34 Q-46 0 -10 34 L82 30 L82 -30Z',q.blouse,ink,4);el(82,0,7,30,gold,ink,3)}
 else{el(66,0,8,30,'#8a3f1f',ink,3);for(let i=-2;i<=2;i++)dot(80,i*11,5.5,'#8a3f1f',ink)}
 pop()
 at(ex,ey,1,fa)
 path('M-4 -21 Q-24 0 -4 21 L126 14 L126 -14Z',q.skin,ink,4)
 if(f)for(let i=0;i<4;i++)el(88+i*10,0,5,18,i%2?'#c9302c':gold,ink,2.5);else for(let i=-1;i<=1;i++)dot(106,i*11,6,'#8a3f1f',ink)
 pop()
 at(hx,hy,1,g.hand??fa,g.flip?-1:1)
 path('M-10 -14 Q20 -22 46 -14 Q74 -10 76 -3 Q76 5 48 7 L74 9 Q70 17 40 17 L-10 14Z',q.skin,ink,3.5)
 path('M6 -14 Q22 -36 40 -34 Q38 -22 24 -12Z',q.skin,ink,3);path('M34 -4 L68 -3 M32 7 L60 9',null,ink,2)
 pop()
}
const REST=[{p:[34,322]},{p:[66,318],back:1}]
const NAMASTE=[{p:[112,128],hand:-1.15},{p:[116,124],hand:-1.15,back:1}]
function fig(o){
 let arms=o.arms||REST,br=1+.006*sin(T*1.9+(o.ph||0)),f=o.pose=='kneel'?404+(o.rise||0):580
 if(!o.noshadow){let [sx,sy]=wp({...o,lean:0},10,f);el(sx,sy,165*o.k,20*o.k,'rgba(80,36,12,.2)',null)}
 let m=mat(o);c.save();c.transform(m.a,m.b,m.c,m.d,m.e,m.f)
 for(let g of arms)if(g.back)armX(o,g)
 if(o.q.sex=='f'){at(-12,0,1,(o.tilt||0)*.5);veilBack(o.q);pop()}
 if(o.pose=='kneel'){let R=o.rise||0;at(0,240,1,-(o.lean||0),(158+R)/158);c.translate(0,-240);lower(o);pop()}else lower(o)
 at(0,240,1,0,br);c.translate(0,-240);torso(o);pop()
 at(-12,0,1,o.tilt||0);c.translate(12,0);headX(o);pop()
 if(o.pot)potX(o.pot)
 for(let g of arms)if(!g.back)armX(o,g)
 c.restore()
}
// ---------- props ----------
function potX(p){ghada(p.x,p.y,p.s,p.r||0)}
function flame(x,y,s,t,l=1){if(l<=0.02)return;at(x,y,s,0,s*(.35+.65*l))
 for(let i=0;i<7;i++){let h=150+60*rnd(i)+22*sin(t*(7+i)+i*2),w=30+12*rnd(i+5),xx=(i-3)*24*(.5+.5*l)
  D(`M${xx-w} 0 Q${xx-w*.9} ${-h*.5} ${xx+10*sin(t*6+i)} ${-h} Q${xx+w*.9} ${-h*.5} ${xx+w} 0Z`,['#f2742b','#f7ac23','#e2521f'][i%3],null)}
 for(let i=0;i<4;i++){let h=80+30*rnd(i+9)+14*sin(t*(9+i));D(`M${(i-1.5)*26-16} 0 Q${(i-1.5)*26-12} ${-h*.5} ${(i-1.5)*26} ${-h} Q${(i-1.5)*26+12} ${-h*.5} ${(i-1.5)*26+16} 0Z`,'#ffe27a',null)}
 pop();glow(x,y-70*s,330*s*(.5+.5*l),.5*l)}
function smoke(x,y,s,t,a=1){A(a,()=>{for(let i=0;i<9;i++){let v=(t*.16+i/9)%1;el(x+40*s*sin(v*5+i)*v,y-420*s*v,(16+58*v)*s,(14+44*v)*s,`rgba(214,198,178,${.5*(1-v)*Math.min(1,v*5)})`,null)}})}
function vedi(x,y,s,t,l,sm=.4){at(x,y,s)
 path('M-190 0 L-150 -110 L150 -110 L190 0Z','#b5532a',ink,5)
 for(let j=0;j<3;j++){D(`M${-178+j*14} ${-34*j-4} L${178-j*14} ${-34*j-4}`,null,'#7a3016',3);for(let i=0;i<7;i++)D(`M${-150+i*48+(j%2)*22} ${-34*j-4} l0 -32`,null,'#7a3016',3)}
 path('M-160 -110 L-140 -134 L140 -134 L160 -110Z','#d98a4a',ink,4);for(let i=0;i<9;i++)petals(-128+i*32,-122,.32)
 for(let i=0;i<5;i++){at(-60+i*30,-140,1,-.7+i*.35);rect(-7,-44,14,56,'#5a3018');pop()}
 pop();smoke(x,y-190*s,s,t,sm);flame(x,y-138*s,s*.95,t,l)}
function ashram(x,y,s){at(x,y,s)
 path('M-210 0 L-200 -230 L200 -230 L210 0Z','#dca46a',ink,5)
 path('M-206 -36 L206 -36 L210 0 L-210 0Z','#b8743c',ink,3)
 for(let i=0;i<6;i++){let xx=-170+i*68;if(i==2||i==3)continue;at(xx,-120,.9);path('M0 -14 L-16 14 L16 14Z M0 42 L-16 14 L16 14Z',null,'#fff4dc',4);dot(0,-24,8,'#fff4dc',null);path('M-12 2 L-28 -16 M12 2 L28 -16 M-6 42 L-14 62 M6 42 L14 62',null,'#fff4dc',4);pop()}
 path('M-52 0 L-52 -128 Q0 -176 52 -128 L52 0Z','#6b3520',ink,4);path('M-64 0 L-64 -132 Q0 -190 64 -132 L64 0',null,gold,6)
 path('M-268 -214 Q-120 -400 0 -430 Q120 -400 268 -214 Q0 -250 -268 -214Z','#a8763a',ink,5)
 for(let i=0;i<15;i++){let u=-1+i/7;D(`M${u*26} -420 Q${u*150} -340 ${u*250} ${-224+10*Math.abs(u)-14*(1-u*u)}`,null,'#7a5226',3)}
 path('M-30 -424 Q0 -466 30 -424 Q0 -410 -30 -424Z','#7a5226',ink,3)
 for(let i=0;i<12;i++){el(-198+i*36,-212+8*sin(i),8,16,'#3f8a4a',ink,1.5)}
 pop()}
function tulsi(x,y,s,t){at(x,y,s);path('M-60 0 L-52 -90 L52 -90 L60 0Z','#e6c08a',ink,4);path('M-66 -90 h132 v-18 h-132Z','#c03a2b',ink,3);petals(0,-46,.9)
 for(let i=0;i<9;i++){at(0,-106,1,-1+i*.25+.03*sin(t*1.6+i));path('M0 0 Q-8 -60 0 -118',null,'#5a7a35',4);for(let j=0;j<4;j++)el((j%2?-9:9),-40-j*22,12,7,j%2?'#4f9a50':'#3f8a4a',ink,1.5,j%2?.5:-.5);pop()}pop()}
function puddle(x,y,s,a,t){if(a<=0)return;at(x,y,s*a,0,s*a)
 let p=new Path2D;for(let i=0;i<=48;i++){let q=i/48*2*pi,r=1+.13*sin(q*3+1)+.08*sin(q*5+2)+.012*sin(t*1.6+q*4),X=420*r*cos(q),Y=92*r*sin(q);i?p.lineTo(X,Y):p.moveTo(X,Y)}p.closePath()
 paint(p,lg(-90,90,[[0,'#d8eee6'],[.5,'#9fd0cb'],[1,'#6fb0b2']]),'#4d8f95',4);c.save();c.clip(p)
 for(let i=0;i<4;i++){let v=(t*.16+i/4)%1;A(.6*(1-v),()=>el(-40,0,420*v,84*v,null,'#fbfff8',4))}
 el(150,-34,90,10,'rgba(255,255,245,.65)',null);el(-210,26,70,7,'rgba(255,255,245,.5)',null);c.restore();pop()}
function petalsFall(t,n,a=1,col=['#e2563b','#f7ac23','#f29bb0']){A(a,()=>{for(let i=0;i<n;i++){let v=(t*.055*(1+.6*rnd(i))+rnd(i+20))%1,x=rnd(i+7)*1200-60+60*sin(t*.7+i),y=-60+v*1500;at(x,y,.8+.5*rnd(i+3),t*(.5+rnd(i))+i,.45+.4*Math.abs(sin(t*.9+i)));path('M0 -14 Q14 0 0 16 Q-14 0 0 -14Z',col[i%3],ink,1.4);pop()}})}
function butterfly(x,y,s,t,col){at(x,y,s,.2*sin(t));let f=.35+.65*Math.abs(sin(t*7));for(let m of [-1,1]){at(0,0,m*f,0,1);path('M0 0 Q34 -44 44 -10 Q40 12 0 4Z',col,ink,2);path('M0 4 Q30 12 24 34 Q8 34 0 4Z',gold,ink,2);pop()}path('M0 -14 L0 16',null,ink,4);pop()}
function halo(x,y,r,t,a){A(a,()=>{glow(x,y,r*2.1,.6,'255,222,120')
 for(let j=0;j<2;j++){at(x,y,1,(j?-1:1)*t*.16);for(let i=0;i<24;i++){c.save();c.rotate(i*pi/12);path(j?`M-9 ${-r*.98} L0 ${-r*1.3} L9 ${-r*.98}Z`:`M-13 ${-r*.72} Q0 ${-r*1.06} 13 ${-r*.72}Z`,j?'#f7ac23':'#f28a2a','#a8481a',2);c.restore()}pop()}
 el(x,y,r*.98,r*.98,null,gold,7);el(x,y,r*.72,r*.72,'rgba(255,240,190,.55)',gold,5)})}
function ghost(o,col,a){ // flat shadow silhouette of a figure
 A(a,()=>{let b=ghost.b||(ghost.b=document.createElement('canvas')),bx=ghost.c||(ghost.c=b.getContext('2d'))
 if(b.width!=cv.width){b.width=cv.width;b.height=cv.height}
 let m=c,tr=c.getTransform();bx.setTransform(1,0,0,1,0,0);bx.globalCompositeOperation='source-over';bx.clearRect(0,0,b.width,b.height);bx.setTransform(tr);bx.lineJoin=bx.lineCap='round'
 c=bx;fig({...o,noshadow:1});bx.setTransform(1,0,0,1,0,0);bx.globalCompositeOperation='source-in';bx.fillStyle=col;bx.fillRect(0,0,b.width,b.height);c=m
 c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(b,0,0);c.restore()})}
