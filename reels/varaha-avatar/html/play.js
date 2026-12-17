// Varaha Avatar • The Day Earth Disappeared. Leather-puppet stage, light ground, camera timed to audio/segments.json.
// lib.js: puppet kit (king, head, eye, petals, camera L/K, glow, sky…). chars.js: boar, Brahma, Bhudevi, land, props.
const MANU={skin:'#f2b169',r:'#e9e2cf',j:'#b8862c',hair:'#2a1a14',who:'Manu',style:'band',beard:'short',leg:'#efe8d6',mala:'#7a3b1c'}
const HIR={skin:'#7a6ab0',r:'#9a1f3a',j:gold,hair:'#1a1430',who:'Hiranyaksh',style:'crown',mous:true,grin:true,iris:'#f7ac23',swing:true,leg:'#e8a72a'}
const VARUN={skin:'#86cfc6',r:'#1f6f8c',j:'#e0b040',hair:'#f3efe6',who:'Varun',style:'jata',beard:'long'}
const NARAD={skin:'#f2b169',r:'#e8862a',j:'#f3c040',hair:'#2a1a14',who:'-',style:'shikha'}
const VGOD={skin:'#66779a',r:'#c9302c',j:gold,hair:'#2c3550',who:'Varaha',boar:true}
const SAGES=[['#f3ede0','#e8862a',.9],['#d8cfc0','#d96f1f',1],['#a89c8c','#f0a040',.95],['#f3ede0','#c85f22',1.05],['#e4dccd','#e8862a',.92],['#bdb2a2','#d96f1f',1],['#f3ede0','#f0a040',.97]]
 .map(([h,r,s],i)=>({P:{skin:i%2?'#f2b169':'#e6a062',r,j:'#f3c040',hair:h,who:'-',style:'jata',beard:i%3==1?'short':'long'},s}))
function hx2(h){return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16))}
function mix(a,b,u){let p=hx2(a),q=hx2(b);return 'rgb('+p.map((v,i)=>Math.round(v+(q[i]-v)*u)).join(',')+')'}
const MOODS=[['#f8d9bd','#fdeedc','#fff7ea'],['#f6c584','#fde0ae','#fff0d6'],['#eb9b92','#f6c0a8','#fde1cb']]
function skyM(m){let i=Math.min(1,Math.floor(m)),u=m-i;let cs=MOODS[i].map((v,j)=>mix(v,MOODS[i+1][j],u));sky([[0,cs[0]],[.55,cs[1]],[1,cs[2]]])}
function farClouds(t,y0=420,a=1){for(let i=0;i<5;i++)cloudP(((i*330+t*8)%1700)-260,y0+(i%3)*120,.55+.15*(i%2),'rgba(255,252,244,.95)',a*.9)}
function seaBack(wy,t,s=0){rect(-3000,wy,7000,5000,lg(wy,wy+1400,[[0,'#cdeee7'],[.5,'#a9dcd3'],[1,'#8fcfc6']]));aqua(wy-16,0,t,s,90);aqua(wy,1,t,s,120)}
function seaFront(y,t,s=0){aqua(y,2,t,s,2600)}
function deep(top,t,o={}){rect(-3000,top,7000,6000,lg(top,top+2600,[[0,'#c6ebe4'],[.45,'#a6dad0'],[1,'#88c9be']]));rays(top,t,o.rays??.8);bubbles(-100,top+200,1300,2200,t,30)}
function seabed(y,t){let p=new Path2D;p.moveTo(-3000,y+600);for(let x=-3000;x<=4000;x+=40)p.lineTo(x,y-14*sin(x*.008)-8*sin(x*.023+1));p.lineTo(4000,y+600);p.closePath();paint(p,lg(y-30,y+400,[[0,'#d9eccf'],[1,'#b5d6b0']]),ink,4)
 for(let i=0;i<9;i++){let x=-300+i*220;for(let j=0;j<5;j++){at(x+j*14,y+6,1,-.3+.15*j+.08*sin(t*1.4+i+j));path('M-5 0 Q-8 -70 0 -120 Q8 -70 5 0Z',j%2?'#4f9a62':'#7fb86a',ink,1.5);pop()}}
 for(let i=0;i<10;i++)el(-200+i*170,y+60+20*sin(i),26,9,'#efe3c4','rgba(120,100,60,.4)',2)}
function heldGada(x,y,k,r,cl){at(x,y,1,r);gada(0,-200*k,k,0,cl);pop()}
function boarPt(x,y,k,o,px,py){let f=o.f||1,r=f*(o.r||0),w=o.walk||0,ph=o.ph??T*6,bob=-10*w*Math.abs(sin(ph))
 return [x+k*f*(px*cos(r)-py*sin(r)),y+bob*k+k*(px*sin(r)+py*cos(r))]}
const TUSK=[540,-424]
function bump(a,b){return gate(a,b,Math.min(.3,(b-a)/2))}
function sageCloud(x,y,s,i0,n,t,raise){cloudP(x,y+130*s,s*1.3);for(let i=0;i<n;i++){let g=SAGES[(i0+i)%7],dx=(i-(n-1)/2)*150*s
 puppet(g.P,x+dx,y-170*s*g.s,.3*s*g.s,{face:x>540?-1:1,pray:raise?0:1,offer:raise?.6+.25*sin(t*3+i):0,tilt:.04*sin(t*1.3+i)})}}

// ---------- scene 1: the nose (0–12.6) ----------
const BX=830,BY=1120,BK=.55
function boarS1(t){let [px,py]=brahmaPalm(BX,BY,BK),s=.045+.025*e(4.8,7.2),x=px-6,y=py-4,f=1,walk=0,r=0
 r=.18*sin((t-1.5)*22)*gate(1.5,2.3,.15)
 if(t>7.5){let u=e(7.5,8.4);x=px+(652-px)*u;y=py+(1152-py)*u-90*Math.sin(pi*unit((t-7.5)/.9));s=.07+.06*e(7.5,8.4)+.07*e(8.5,9.4)}
 if(t>9.5){let u=e(9.5,11);x=652+(200-652)*u;y=1152+(1262-1152)*u;s=.2+.52*e(9.6,11.2);walk=gate(9.5,11,.3);f=-1+2*e(11,11.35)}
 return {x,y,s,o:{f,walk,ph:t*7,r,jaw:bump(11.85,12.6)*1,nod:-.18*bump(11.85,12.6)-(t<4.5&&t>2.4?.2:0),glow:t<1.6?.6*gate(.7,1.6,.3):0}}}
function skyStage(t,o){
 L(0,()=>{skyM(o.m||0);glow(860,380,560,.35,'255,236,170');sunDisc(860,380,64,.9)})
 L(.15,()=>farClouds(t))
 L(1,()=>{seaBack(1540,t,o.storm||0)
  if(o.ripple)A(o.ripple[1],()=>{for(let j=0;j<4;j++)el(o.ripple[0],1580,60+j*90+o.ripple[2]*200,18+j*20+o.ripple[2]*50,null,'rgba(255,255,255,.8)',4)})
  if(o.foam)foam(o.foam[0],1590,o.foam[1],o.foam[2])
  cloudP(220,1318,1.35);cloudP(1050,1258,.8)
  o.under&&o.under()
  bigLotus(BX,BY,BK,'back');brahma(BX,BY,BK,o.br||{});bigLotus(BX,BY,BK,'front')
  o.mid&&o.mid()
  puppet(MANU,o.mx??1050,o.my??1002,.4,o.manu||{})
  o.top&&o.top()})
 if(o.after)medS3(t)}
function scene1(t){let b=boarS1(t)
 setCam(t,[[0,840,930,2.5],[4.6,830,940,2.4],[7.3,800,960,2.2],[9.3,640,1000,1.4],[11.2,520,990,.86],[12.6,520,990,.86]])
 let mx=1120-70*e(.3,1.6)
 skyStage(t,{br:{shut:t<.6?1:0,gaze:t<9.4?-1:-.6,brow:gate(4.8,9.4,.5)},mx,manu:{face:-1,lean:-.1*gate(.4,7.5,.6),tilt:-.08},
  ripple:t>11.9?[200,1-e(12,12.6),e(11.9,12.6)]:null,
  top:()=>{A(e(.3,.8)*(1-e(1.1,1.5)),()=>{let u=e(.2,1.05),[px,py]=brahmaPalm(BX,BY,BK);let y=862+(py-862)*u;glow(BX+(px-BX)*u,y,40,.9);dot(BX+(px-BX)*u,y,5,gold,ink)})
   A(e(.9,1.4),()=>boar(b.x,b.y,b.s,b.o))}})}
// ---------- scene 2: nowhere to live (12.6–33) ----------
function scene2(t){
 setCam(t,[[12.6,560,1000,.95],[20.6,700,940,1.35],[24.2,860,980,1.5],[24.8,700,1420,1.05],[26.5,700,1400,1.05],[27.2,800,900,1.5],[29.6,800,880,1.6],[32.4,BX,850,3.2],[33,BX,850,3.4]])
 let look=t>26.9&&t<29.6?sin((t-26.9)*2.3)*gate(26.9,29.6,.4):0
 skyStage(t,{br:{shut:e(30.2,30.9),look,gaze:look,brow:gate(27,29.4,.5)},mx:1040,manu:{face:-1,pray:t<24.3?e(13,14):0,offer:t>24.3&&t<26.8?.1:0,lean:t>24.3&&t<26.8?-.08:0,tilt:t>24.3&&t<26.8?.12:-.06}})}
// ---------- scene 3: the dive (33–60.8) ----------
function scene3(t){
 let dv=e(44.1,45.3),bx=200+300*dv,by=1262+330*dv,r=-.9*e(44,44.6)*(1-e(45.2,45.5)),s=.72
 setCam(t,[[33,BX,850,3.4],[34.6,560,900,.9],[38.8,520,880,.86],[42.6,380,1000,1.25],[44,380,1100,1.2],[45.4,560,1300,.95],[46,820,1260,1.6],[49.6,840,1250,1.6],[50.1,BX,880,1.9],[55.2,BX,880,1.9],[56.4,560,1700,1.05],[60.8,560,3000,1]])
 L(1,()=>{deep(1600,t);A(e(56,59)*(.6+.4*sin(t*5)),()=>{glow(560,3400,120,.9);dot(560,3400,6,gold,null)})})
 skyStage(t,{br:{gaze:-1,brow:gate(33.3,39,.6)-.5*gate(50,55,.6),shut:0},mx:1040,manu:{face:-1,lean:t>45.6&&t<49.8?-.2*gate(45.7,49.7,.5):0,tilt:t>45.6&&t<49.8?.16:-.05},
  foam:[500,190,gate(45.3,58,1)],after:1,ripple:t>45.2?[500,1-e(45.4,47.5),e(45.2,47.5)]:null,
  top:()=>{
   if(t<45.4)boar(bx,by,s,{f:1,r,jaw:bump(42.9,43.9),nod:-.2*bump(42.9,43.9),glow:.55*gate(39.2,44,1)+.15,walk:e(43.9,44.2),ph:t*9})
   splash(500,1560,1.2,unit((t-45.2)/1.4))
   sageCloud(250,380-30*e(42.8,43.8),.9,0,3,t,t>33.4&&t<39.2);sageCloud(800,330,.8,3,4,t,t>33.4&&t<39.2)}})}
function medS3(t){medallion(540,560,200,gate(50.1,55.3,.5),()=>{deep(-240,t);at(-170,60,.62);boarHead(0,.1*sin(t*3));pop();bubbles(0,-120,160,200,t,9);for(let i=0;i<3;i++){let v=(t*1.3+i/3)%1;el(30+v*120,60-v*20,6+16*v,4+8*v,null,`rgba(60,120,110,${1-v})`,3)}})}
// ---------- scene 4: looking for a fight (60.8–89.3) ----------
function hallBack(t){
 rect(-2000,-2000,5000,6000,lg(300,1400,[[0,'#bfe7df'],[1,'#a3d8cf']]));rays(-200,t,.7)
 at(540,560,1);el(0,0,190,190,lg(-190,190,[[0,'#8fd0c6'],[1,'#6fbdb2']]),null);c.save();let w=new Path2D;w.arc(0,0,180,0,2*pi);c.clip(w);bubbles(-180,-180,360,360,t,8)
 if(t>81.2&&t<85.6){let u=e(81.4,85.4),nx=-300+600*u,ny=40+20*sin(t*2);puppet(NARAD,nx,ny-60,.26,{offer:.8,tilt:.05*sin(t*2)});veena(nx-10,ny+30,.34,-.7)}
 c.restore();el(0,0,186,186,null,ink,10);el(0,0,186,186,null,gold,6);for(let i=0;i<16;i++)petals(186*cos(i*pi/8),186*sin(i*pi/8),.5,8,i%2?jade:red);pop()
 for(let [x,h] of [[60,1260],[330,1100],[750,1100],[1020,1260]])coralPillar(x,1340,h-300,t,x)
 for(let i=0;i<3;i++)banner(195+i*345,180,300+40*(i%2),t,i)
 for(let i=0;i<4;i++)shellLamp(150+i*260,1290,.8,t,i)}
function scene4(t){
 let walk=e(61,66.3),hx=-60+460*walk,bob=walk>0&&walk<1?8*Math.abs(sin(t*6)):0
 setCam(t,[[60.8,300,900,1.25],[66.4,480,930,1.05],[72.4,520,930,1],[72.9,780,860,1.7],[80.1,780,860,1.7],[80.4,420,800,1.75],[81.7,420,800,1.75],[82.2,540,780,1.05],[84.6,540,760,1.05],[85.3,440,890,2.7],[89.3,440,895,2.8]])
 L(.4,()=>hallBack(t))
 L(1,()=>{rect(-2000,1330,5000,1200,'#d9eccf');path('M-2000 1330 H3000',null,ink,4);for(let i=0;i<12;i++)path(`M${-400+i*170} 1330 L${-900+i*260} 2200`,null,'rgba(60,110,90,.25)',3)
  for(let i=0;i<7;i++){let v=((t*.05+i/7)%1),fx=1200-1500*v+(t>61&&t<64?-200*e(61,64):0);fishS(fx,500+i*110+20*sin(t+i),.5+.2*(i%2),t,['#f2a65a','#f07f6a','#f3c040'][i%3],i)}
  makaraThrone(800,1330,.75,false)
  let vo={face:-1,offer:t>72.6&&t<80.2?.45+.2*sin(t*2.2):.15,tilt:t>72.6&&t<75?.05*sin(t*7):0}
  puppet(VARUN,800,1062,.48,vo)
  if(t>72.7&&t<75)A(gate(72.7,75,.3),()=>{for(let i=0;i<3;i++){let v=(t*1.4+i/3)%1;el(700-v*40,1000-v*80,4+6*v,4+6*v,'rgba(255,255,250,.6)','rgba(90,150,140,.5)',1.5)}})
  makaraThrone(800,1330,.75,true)
  let bow=.16*gate(66.6,69.4,.6),ho={offer:t>69.3&&t<72.5?.7:(t>80.3&&t<81.8?.4:.15),pray:0,lean:bow,tilt:t>80.3&&t<84?.08:-.03}
  let hb=handAt(hx,971+bob,.62,ho,[-22,...armAng(0,.1,true)]);heldGada(hb[0],hb[1],.62,-.55+bow);puppet(Object.assign({},HIR,{offerB:.1}),hx,971+bob,.62,ho)
 })}
// ---------- scene 5: in the way (89.3–108.9) ----------
function scene5(t){
 let floor=1500,rise=e(94.4,96.4)*350+e(102.8,106.2)*1500,bx=300+150*e(89.4,92.2)+120*e(102.8,106.2)*-1,by=floor-rise
 let bo={f:1,walk:gate(89.4,92.3,.4)*.8,ph:t*5,nod:t<94.4?.16*bump(92.4,94)+.08*sin(t*6)*gate(89.6,92.3,.3):0,r:-.42*e(94.2,95)}
 let lx=760,ly=floor-6,lifted=e(92.5,94)
 let [tx,ty]=boarPt(bx,by,.5,bo,...TUSK)
 lx=lx+(tx-lx)*lifted;ly=ly+(ty-ly)*lifted
 let hy=640-800*e(106.3,108.9),hxx=870-220*e(106.3,108.9)
 setCam(t,[[89.3,480,1250,1.4],[92.3,620,1300,1.5],[94.4,620,1150,1.1],[94.9,640,960,1],[100.6,640,960,1],[101,lx,ly-150,2.6],[102.6,lx,ly-150,2.6],[103.2,560,900,1],[106.2,520,-160,1],[108.9,560,-700,1]])
 L(1,()=>{deep(-2600,t);seabed(floor,t)
  let ho={face:-1,offer:t<103?.9+.06*sin(t*3):.5,lean:t>106.3?-.35*e(106.3,107):0,tilt:t<101?.06*sin(t*4):.1}
  A(e(94.2,94.9),()=>{let [gx,gy]=handAt(hxx,hy,.5,ho);puppet(HIR,hxx,hy,.5,ho);heldGada(gx,gy,.5,t<103?-.35-.12*sin(t*3):-.9)})
  boar(bx,by,.5,bo);bubbles(tx-200,ty-400,300,400,t,8)
  devi(lx,ly-10,.34,{fear:t>94.6,pray:t>100.9?1:0});landDisc(lx,ly,.3,t)})}
// ---------- scene 6: earth first (108.9–120.7) ----------
const WY=1250
function surfStage(t,o){
 L(0,()=>{skyM(o.m);glow(o.sun[0],o.sun[1],560,.45,'255,226,150');sunDisc(o.sun[0],o.sun[1],70,1)})
 L(.15,()=>farClouds(t,360,.8))
 L(1,()=>{seaBack(WY,t,o.storm||0);o.back&&o.back();o.mid&&o.mid();seaFront(WY+70,t,o.storm||0);o.top&&o.top()})}
function scene6(t){
 let up=e(109.3,110.4),bx=620,by=WY+520-320*up,turn=e(113.2,113.7),god=e(113.4,114.1)
 let bo={f:-1+2*turn,r:-.4*(1-e(110,110.8)),nod:.2*bump(110.6,112.6),jaw:0}
 let [tx,ty]=boarPt(bx,by,.5,bo,...TUSK),set=e(110.9,112.4),lx=tx+(250-tx)*set,ly=ty+(WY+40-ty)*set
 setCam(t,[[108.9,520,1180,1.1],[110.4,460,1100,1.2],[112.6,420,1100,1.15],[113.3,600,1060,1],[114.3,640,1020,1.05],[114.9,600,760,2.3],[120.7,610,770,2.4]])
 surfStage(t,{m:1,sun:[860,560],
  mid:()=>{landDisc(lx,ly,.42,t,{ring:t>111.8?gate(111.8,113.6,.5):0});devi(lx,ly-10,.46,{pray:t>112,fear:t<111})
   A(1-god,()=>boar(bx,by,.5,bo))
   A(god,()=>{glow(600,820,520,.6*(1-e(114.2,116)));let vo={offer:.2,tilt:-.03};puppet(Object.assign({},VGOD,{arms4:[-2.1,-2.9,-2.5,-1.5]}),600,780+40*(1-god),.55,vo);let [gx,gy]=handAt(600,780,.55,vo);heldGada(gx,gy,.55,.55)})
   let hs=e(113.6,114.6);puppet(HIR,930,1100-260*hs,.55,{face:-1,offer:.3});
   splash(bx-60,WY,1.1,unit((t-109.4)/1.3));splash(930,WY,.8,unit((t-113.6)/1.2))},
  top:()=>{}})}
const SILO={}
function silo(f){if(SILO[f])return SILO[f];let cv2=document.createElement('canvas');cv2.width=500;cv2.height=720;let main=c,x=cv2.getContext('2d');c=x;c.lineJoin=c.lineCap='round'
 puppet(HIR,250,160,.42,{face:f,offer:.6});c.globalCompositeOperation='source-in';c.fillStyle='#3a2440';c.fillRect(0,0,500,720);c=main;return SILO[f]=cv2}
// ---------- scene 7: before sunset (120.7–146.2) ----------
function scene7(t){
 let m=1+e(121,145),sy=560+700*e(121,132),vx=380,hx=760
 let clash=k=>Math.pow(Math.max(0,sin((t-120.6)*pi/1.25)),2)
 let fighting=1-e(126.8,127.3),sw=sin((t-120.6)*pi/1.25)*fighting
 let vo={offer:.25+.55*Math.max(0,sw),tilt:-.03,lean:.05*sw}
 let ho={face:-1,offer:t>130.2?.15*(1-e(130.2,131)):.25+.55*Math.max(0,-sw),lean:.05*sw+(t>144.9?-1.3*e(144.9,146.4):0),tilt:t>130.4&&t<133.6?.12*bump(130.4,133.6):0}
 let slap=e(144.4,144.85)*(1-e(145.2,145.8))
 let vg=Object.assign({},VGOD,{arms4:[-2.1+.4*e(135,136.2),-2.9+.6*e(135,136.2),-2.5,-1.5],offerB:slap})
 setCam(t,[[120.7,540,1000,1.25],[121.3,330,620,1.7],[126.6,330,620,1.7],[127,560,1000,1.05],[129.9,560,1020,1.05],[130.3,760,820,2.1],[133.7,760,820,2.1],[134,420,760,2.1],[138.6,430,760,1.9],[139.2,560,960,.95],[142,560,960,.95],[142.6,620,880,1.45],[146.2,640,960,1.2]])
 surfStage(t,{m,sun:[880,sy],storm:.3,
  back:()=>{let sb=12*sin(t*1.6);swan(240,640+sb,.62,t,.5);let br={gaze:t>123?.7:-.3,brow:gate(121.2,126.6,.5),lean:.02*sin(t)};brahma(220,610+sb,.27,br)
   let fl=t>127.4&&t<129?-.06*bump(127.4,129):0;at(840,430,1,fl);sageCloud(0,0,.8,0,4,t,false);pop()},
  mid:()=>{
   let [vxh,vyh]=handAt(vx,800,.55,vo),lost=e(127.5,128.8)
   puppet(vg,vx,800,.55,vo)
   if(t<127.5)heldGada(vxh,vyh,.55,.5+.9*Math.max(0,sw))
   else if(t<129){let u=lost;heldGada(vxh+(560-vxh)*u,vyh-260*Math.sin(pi*u)+(WY+20-vyh)*u,.55,-.4+8*u)}
   splash(560,WY,1,unit((t-128.7)/1.2))
   if(t>135.4){let [cx,cy]=handAt(vx,800,.55,{},[-30,vg.arms4[0],vg.arms4[1]]);let fly=t>138.9&&t<142.3?e(139,141.8):0
    let px=cx+(Math.cos(fly*2*pi)*-1+1)*260*sin(fly*pi)*1.2,py=cy-200*sin(fly*2*pi)
    chakra(px,py,42+10*e(135.4,136.3),t*9,e(135.4,136.3))}
   let [hxh,hyh]=handAt(hx,800,.55,ho)
   A(1-e(146,146.2),()=>{puppet(HIR,hx,800+120*e(145,146.4),.55,ho);heldGada(hxh,hyh+120*e(145,146.4),.55,t>130.2?-(.5+2.1*e(130.2,131.2)):-(.5+.9*Math.max(0,-sw)))})
   if(t>139&&t<142.5)for(let i=0;i<4;i++){let ax=[140,960,300,880][i],ay=[700,690,560,560][i],cut=139.7+i*.6
    A(.85*e(139+i*.15,139.5+i*.15)*(1-e(cut,cut+.3)),()=>c.drawImage(silo(i%2?-1:1),ax-250,ay-160))
    if(t>cut)A(1-e(cut,cut+1),()=>{for(let j=0;j<8;j++){let u=e(cut,cut+1);el(ax+30+cos(j)*120*u,ay+150+sin(j*1.7)*120*u,40+40*u,26+20*u,'rgba(255,252,244,.8)',null)}})}
   if(t>139&&t<142.4)for(let i=0;i<10;i++){let v=((t-139)*.8+rnd(i))%1;A(gate(139,142.3,.4),()=>{at(-100+1300*v,300+rnd(i+3)*500,1,.3*sin(i));path('M-60 0 L60 0 M60 0 L44 -10 M60 0 L44 10',null,'#3a2440',6);pop()})}
   if(clash()>.92&&fighting>.5&&t<126.8)A((clash()-.92)*12,()=>{glow(570,560,160,.8,'255,250,220');spray(t,14,470,480,200,160,'rgba(255,255,250,.9)')})
  },
  top:()=>{A(gate(144.82,145.3,.12),()=>rect(-3000,-3000,8000,8000,'rgba(255,253,240,.95)'))}})}
// ---------- scene 8: a place to live (146.2–165.6) ----------
function scene8(t){
 let kneel=e(153.3,154.6)
 setCam(t,[[146.2,600,1000,1.15],[149,560,1080,1],[152.8,560,1120,1.1],[153.4,560,1120,1.55],[156.7,520,1120,1.6],[157.2,330,700,1.9],[161,330,700,1.9],[161.8,540,960,.95],[165.6,540,980,.97]])
 surfStage(t,{m:2,sun:[880,1200],
  back:()=>{cloudP(330,860,1.1);bigLotus(330,760,.4,'back');brahma(330,760,.4,{gaze:t>157.9&&t<160.6?0:(t>160.6?1:-.4),brow:gate(158,163,.6),bless:-.5*e(146.6,148)});bigLotus(330,760,.4,'front')
   A(1-e(146.4,150.6),()=>{puppet(Object.assign({},HIR,{shut:1,grin:false}),760,1330+200*e(146.2,150.6),.45,{face:-1,lean:-1.25})})},
  mid:()=>{landDisc(560,WY+20,.9,t);devi(470,WY,.55,{pray:1});boar(860,WY-40,.38,{f:-1,nod:.04*sin(t*.8)})
   let mx=300+100*e(152.9,153.6);puppet(MANU,mx,WY-250+60*kneel,.36,{lean:.5*kneel,offer:.9*kneel,tilt:.1*kneel})},
  top:()=>{if(t>160.6)A(e(160.6,161.5)*(1-e(163.8,165)),()=>{glow(860,WY-140,260,.4)})}})}
// ---------- sequencing ----------
const SC=[[0,12.6,scene1],[12.6,33,scene2],[33,60.8,scene3],[60.8,89.3,scene4],[89.3,108.9,scene5],[108.9,120.7,scene6],[120.7,146.2,scene7],[146.2,166,scene8]]
let buf=document.createElement('canvas'),bc=buf.getContext('2d',{alpha:false})
function stage(t){
 let i=Math.max(0,SC.findLastIndex(s=>t>=s[0]))
 c.save();SC[i][2](t);c.restore()
 let n=SC[i+1]
 if(n&&t>n[0]-.45&&i+1!=2){
  if(buf.width!=cv.width){buf.width=cv.width;buf.height=cv.height}
  let main=c,tr=main.getTransform();c=bc;c.setTransform(tr);c.lineJoin=c.lineCap='round';c.save();n[2](t);c.restore();c=main
  c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=e(n[0]-.45,n[0]);c.drawImage(buf,0,0);c.restore()}
 if(t>12.2&&t<13.2)A(gate(12.25,13.15,.4),()=>{rect(0,0,W,H,'rgba(253,240,214,.85)');for(let j=0;j<5;j++)el(540,980,900*(1-(t-12.2))+j*90,300*(1-(t-12.2))+j*30,null,'rgba(201,140,90,.5)',5)})}
let fabric=document.createElement('canvas');fabric.width=W;fabric.height=H
let g=fabric.getContext('2d'),im=g.createImageData(W,H),seed=5
for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 let k=4*(i+j*W);seed=seed*16807%2147483647
 let a=seed%24+4*sin(i*1.45+.5*sin(.03*j))+5*sin(j*1.9+.3*sin(i*.07))+3*sin(j*.03)*sin(i*.024)
 im.data.set([70,30,8,a],k)}
g.putImageData(im,0,0)
const HEADS=[[0,'FROM BRAHMA’S NOSE'],[12.6,'EARLIER'],[39.15,'VARAHA AVATAR'],[60.8,'LOOKING FOR A FIGHT'],[89.3,'IN THE WAY'],[108.9,'EARTH FIRST'],[120.7,'BEFORE SUNSET'],[146.2,'A PLACE TO LIVE']]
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
 let v=c.createRadialGradient(540,960,700,540,960,1250);v.addColorStop(0,'rgba(60,24,6,0)');v.addColorStop(1,'rgba(60,24,6,.22)');rect(0,0,W,H,v)
 rect(0,0,W,H,'rgba(252,236,208,'+(.65*e(163.6,165.6))+')')
 lettering()
}
window.DUR=165.6;window.FPS=60;window.EV=[]
document.fonts.load('700 52px Jost').then(()=>{render(0);window.READY=true})
