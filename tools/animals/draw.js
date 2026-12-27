/* Draws the animals and this game's own trees for coop-td as layered paper shapes, matching the plants and humans. Facing right, feet at 0,0, 1 unit = 1 map unit.
   Frames: 0 sit, 1 sit (tail and head moved), 2-5 run, 6 strike, 7 leap, 8 rest (cats asleep, monkeys eating). */
const PX=2;
function paper(c,k=1){c.shadowColor='rgba(70,45,15,.33)';c.shadowOffsetX=1.1*k;c.shadowOffsetY=1.6*k;c.shadowBlur=1.8*k}
function flat(c){c.shadowColor='transparent';c.shadowBlur=c.shadowOffsetX=c.shadowOffsetY=0}
const el=(g,x,y,a,b,r,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r||0,0,7);g.fill()};
const poly=(g,p,c)=>{g.fillStyle=c;g.beginPath();p.forEach(q=>g.lineTo(...q));g.closePath();g.fill()};
/* A tapering limb or tail along a curve */
const limb=(g,p,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(...p[0]);if(p.length===3)g.quadraticCurveTo(...p[1],...p[2]);else if(p.length===4)g.bezierCurveTo(...p[1],...p[2],...p[3]);else for(const q of p)g.lineTo(...q);g.stroke()};
const clipTo=(g,path,f)=>{g.save();g.beginPath();path();g.clip();flat(g);f();g.restore()};
const RUN=[[.75,.5,-.6,-.85],[.1,-.25,.2,-.1],[-.7,-.95,.8,.55],[-.1,.2,-.15,.15]];   // front near, front far, back near, back far

/* ---------- cats ---------- */
const CATS={
 kampung:{z:1,fat:1,ear:1,coat:'#8d8579',dark:'#5d564d',belly:'#f3ead9',eye:'#7fae3a',mark:'tabby',tail:'kink'},
 singapura:{z:.84,fat:.86,ear:1.4,coat:'#c79a6b',dark:'#8f6238',belly:'#f0dcc0',eye:'#5fae8a',mark:'tick',tail:'long',big:1.25},
 oyen:{z:1.12,fat:1.45,ear:.88,coat:'#f0963a',dark:'#cf6d1c',belly:'#ffe9c9',eye:'#6a9a3a',mark:'tabby',tail:'long'},
 leopard:{z:1.16,fat:.95,ear:.9,coat:'#e0a955',dark:'#4a2f1c',belly:'#fff3dc',eye:'#b7892a',mark:'spots',tail:'thick'},
 calico:{z:1.03,fat:1.08,ear:1,coat:'#fbf4e6',dark:'#3a3238',belly:'#fffdf7',eye:'#d9a02a',mark:'patch',tail:'long',lucky:1},
 clouded:{z:1.36,fat:.98,ear:.86,coat:'#d9b27c',dark:'#54391f',belly:'#fff1d8',eye:'#c9a13a',mark:'cloud',tail:'thick'},
 siamese:{z:.98,fat:.84,ear:1.3,coat:'#f3e6cf',dark:'#5a4034',belly:'#fbf3e2',eye:'#4f9fe0',mark:'point',tail:'long',big:1.12},
 black:{z:1.02,fat:.92,ear:1.12,coat:'#3a3542',dark:'#241f2b',belly:'#4d4658',eye:'#ffd23f',mark:'plain',tail:'long',big:1.2}};
/* The awakened Kampung Cat's strays, thinner and smaller */
Object.assign(CATS,{stray1:{z:.94,fat:.85,ear:1.1,coat:'#e39a4c',dark:'#b8692a',belly:'#fbe6c8',eye:'#7fae3a',mark:'tabby',tail:'kink'},stray2:{z:.94,fat:.85,ear:1.1,coat:'#4a4550',dark:'#2f2b36',belly:'#fffaf0',eye:'#d9b32a',mark:'plain',tail:'kink'}});
const GINGER='#e8873a';
function catHead(g,C,x,y,o){g.save();g.translate(x,y);g.rotate(o.tilt||0);const e=C.ear,shut=o.shut;paper(g,PX);
  for(const s of[-1,1]){poly(g,[[s*8.4,-2.5],[s*7.6-(s>0?0:.6),-7.5-6.2*e],[s*1.6,-7]],C.mark==='spots'||C.mark==='cloud'||C.mark==='point'?C.dark:C.mark==='patch'?(s<0?GINGER:C.dark):C.coat)}
  flat(g);for(const s of[-1,1])poly(g,[[s*7,-5],[s*6.8,-7-4*e],[s*3.2,-7]],C.mark==='spots'||C.mark==='cloud'?'#fff3dc':C.mark==='point'?'#b98a78':'#e9a99a');
  paper(g,PX);el(g,0,0,10,8.6,0,C.coat);
  clipTo(g,()=>g.ellipse(0,0,10,8.6,0,0,7),()=>{
    if(C.mark==='tabby'){for(const s of[-3.2,0,3.2])limb(g,[[s,-9],[s*.8,-5]],1.5,C.dark);for(const s of[-1,1]){limb(g,[[s*10,-.6],[s*7,0]],1.2,C.dark);limb(g,[[s*10,2.6],[s*7,2.4]],1.2,C.dark)}}
    if(C.mark==='patch'){el(g,-7,-5.6,7,6,.3,GINGER);el(g,8.4,-6,5.6,5.6,-.3,C.dark)}
    if(C.mark==='tick')limb(g,[[-2,-9],[0,-6],[2,-9]],1.3,C.dark);
    if(C.mark==='spots'){for(const s of[-1,1]){limb(g,[[s*2.2,-9],[s*2.6,-3.4]],1.5,C.dark);limb(g,[[s*2.2,-9],[s*2.2,-4]],.7,'#fff3dc');limb(g,[[s*10,.4],[s*6.6,1]],1.1,C.dark);el(g,s*3.4,-1.6,3,2.4,0,'#fff3dc')}}
    if(C.mark==='cloud'){for(const s of[-1,1]){limb(g,[[s*2.4,-9],[s*2.8,-4]],1.6,C.dark);limb(g,[[s*10,-.4],[s*6.6,.6]],1.3,C.dark);limb(g,[[s*9.6,3.4],[s*6.4,3.4]],1.1,C.dark);el(g,s*3.4,-1.8,2.8,2,0,'#fff1d8')}el(g,0,-6.8,.9,1.2,0,C.dark)}
    if(C.mark==='point'){el(g,1.4,1.6,7.4,6.8,0,'#a58569');el(g,1.6,2,5.8,5.8,0,C.dark)}
    if(C.mark!=='point')el(g,1.6,5,5.6,4.2,0,C.belly)});
  const b=C.big||1;for(const s of[-3.4,5]){if(shut)limb(g,[[s-1.7,.1],[s,1.5],[s+1.7,.1]],1.1,'#2b2018');
    else{el(g,s,-.2,2.05*b,2.35*b,0,C.eye);el(g,s+.35,-.2,1.05*b,1.95*b,0,'#1f1712');el(g,s+.8,-1.1,.6*b,.6*b,0,'#fff')}}
  if(o.cross)for(const s of[-1,1])limb(g,[[.8+s*2.2,-2.6],[.8+s*6,-4]],1.2,'#2b2018');
  poly(g,[[.4,2.4],[2.8,2.4],[1.6,3.8]],C.mark==='point'?'#2b2018':'#d9746b');
  if(o.open){el(g,1.6,5.6,2,1.7,0,'#7a2d2d');poly(g,[[.2,4.5],[1,4.5],[.6,5.8]],'#fff');poly(g,[[2.2,4.5],[3,4.5],[2.6,5.8]],'#fff')}else limb(g,[[-.4,4.7],[1.6,4.9],[3.6,4.7]],.7,C.mark==='point'?'#d8b79c':'#2b2018');
  g.globalAlpha=.75;for(const s of[-1,1])for(const d of[0,1.6])limb(g,[[1.6+s*5,3.2+d],[1.6+s*10,2.4+d*1.5]],.45,'#fff');g.restore()}
function catBody(g,C,x,y,a,b,r){paper(g,PX);el(g,x,y,a,b,r,C.coat);clipTo(g,()=>g.ellipse(x,y,a,b,r,0,7),()=>{g.translate(x,y);g.rotate(r);el(g,2,b*.95,a*.9,b*.55,0,C.belly);
  if(C.mark==='tabby')for(let i=-2;i<=2;i++)limb(g,[[i*a*.32+1,-b-1],[i*a*.32-.5,-b*.5],[i*a*.32+.4,0]],1.8,C.dark);
  if(C.mark==='patch'){el(g,-a*.62,-b*.45,a*.42,b*.7,.3,GINGER);el(g,a*.08,-b*.8,a*.34,b*.55,-.2,C.dark);el(g,a*.7,-b*.3,a*.22,b*.4,0,GINGER)}
  if(C.mark==='tick'){g.globalAlpha=.45;el(g,0,-b,a*.8,b*.4,0,C.dark)}
  if(C.mark==='point'){g.globalAlpha=.4;el(g,0,-b,a*.9,b*.45,0,'#b8977a');g.globalAlpha=1}
  if(C.mark==='cloud')for(const[u,v,q]of[[-.68,-.2,1],[-.3,-.52,1.05],[.12,-.2,1.12],[.5,-.55,.95],[-.22,.28,.8],[.62,.08,.8]]){el(g,u*a,v*b,q*3.1,q*2.5,.35,C.dark);el(g,u*a+.7,v*b+.35,q*2.1,q*1.5,.35,'#b98a52')}
  if(C.mark==='spots')for(const[u,v,q]of[[-.7,-.3,1.7],[-.4,-.65,1.6],[-.42,.05,1.8],[-.08,-.4,1.9],[.2,-.72,1.6],[.28,-.05,1.8],[.58,-.45,1.7],[-.1,.35,1.4],[.62,.12,1.4]])el(g,u*a,v*b,q*1.25,q*.95,.3,C.dark)})}
function tail(g,C,p){paper(g,PX);const w=C.tail==='thick'?4.2:C.fat>1.2?3.9:3.1;limb(g,p,w,C.coat);flat(g);
  const q=p[p.length-1],m=p[p.length-2];if(C.mark==='point')limb(g,p,w,C.dark);else limb(g,[[q[0]+(m[0]-q[0])*.12,q[1]+(m[1]-q[1])*.12],q],w,C.dark);if(C.tail==='kink')paper(g,PX),limb(g,[q,[q[0]+2.6,q[1]+.6]],w*.95,C.dark),flat(g)}
const paw=(g,C,p,w,far)=>{paper(g,PX);limb(g,p,w,far?C.dark2||C.coat:C.coat);flat(g);const q=p[p.length-1];el(g,q[0]+.8,q[1]-.2,w*.62,w*.46,0,C.mark==='point'?C.dark:C.mark==='spots'||C.mark==='tick'||C.mark==='cloud'?C.coat:C.belly)};
const collar=(g,x,y)=>{flat(g);limb(g,[[x-6,y-.6],[x,y+2],[x+6,y-.6]],2.4,'#d8352c');el(g,x+1,y+2.6,2.3,2.3,0,'#ffc93c');el(g,x+1,y+3.3,.7,.7,0,'#7a4d12')};
function cat(g,k,f){const C=CATS[k],F=C.fat,z=C.z;g.scale(z,z);
  if(f<2){const s=f?1:-1;tail(g,C,f?[[-9*F,-3],[-19*F,-1],[-19*F,-9],[-15*F,-15]]:[[-9*F,-3],[-20*F,0],[-21*F,-6],[-20*F,-12]]);
    catBody(g,C,-2.5,-8.5,9.2*F,9.4+F,-.35);paw(g,C,[[4,-9],[5.4,-1.6]],3.9);if(!C.lucky||!f)paw(g,C,[[7.4,-9],[8.6,-1.6]],3.9);
    paper(g,PX);el(g,-4.5*F,-3.9,6.2*F,4.3,0,C.coat);flat(g);el(g,.4,-1.4,3.4,1.7,0,C.belly);if(C.lucky)collar(g,5.4,-12.8);catHead(g,C,6.2,-20.4,{tilt:f?.1:0});if(C.lucky&&f)paw(g,C,[[8.6,-10],[15.6,-12],[16.4,-20.5]],3.9);return}
  /* The Siamese throws its head back and yowls */
  if(f===6&&k==='siamese'){tail(g,C,[[-9*F,-3],[-19*F,-2],[-22*F,-12],[-17*F,-20]]);catBody(g,C,-2.5,-8.8,9.2*F,9.8+F,-.35);paw(g,C,[[4,-9],[5.4,-1.6]],3.9);paw(g,C,[[7.4,-9],[8.6,-1.6]],3.9);paper(g,PX);el(g,-4.5*F,-3.9,6.2*F,4.3,0,C.coat);catHead(g,C,7,-21.6,{tilt:-.42,shut:1,open:1});return}
  if(f===8){paper(g,PX);el(g,-1,-6.2,13.5*(.7+.3*F),6.6*(.6+.4*F),0,C.coat);catBody(g,C,-1,-6.2,13.5*(.7+.3*F),6.6*(.6+.4*F),0);catHead(g,C,8.5*(.8+.2*F),-7.6,{shut:1,tilt:.22});
    tail(g,C,[[-12*F,-3],[-13,0],[-2,1],[6,-1.2]]);return}
  const strike=f===6,leap=f===7,r=strike?-.5:leap?-.3:[-.07,0,.07,0][f-2],by=strike?-13:leap?-13:[-12.5,-11.5,-12,-11.5][f-2],L=12.5*(.75+.25*F),B=6.3*F;
  tail(g,C,leap?[[-L,by+5],[-L-8,by+9],[-L-15,by+6]]:strike?[[-L+2,by+6],[-L-7,by+8],[-L-9,by],[-L-5,by-7]]:[[-L+1,by-2],[-L-7,by-4],[-L-11,by-6+[0,-3,-1,2][f-2]],[-L-15,by-10+[0,-2,2,3][f-2]]]);
  const hip=[-L+4,by+(strike?6:3)],sho=[L-4.5,by+(strike?-2:2.5)],len=-by-4,w=3.8*(.8+.2*F);
  const leg=(o,a,back)=>{const e=[o[0]+Math.sin(a)*12,Math.min(-1.4,o[1]+Math.cos(a)*(len+2))];return[o,[o[0]+Math.sin(a)*5+(back?-2.4:1.2),o[1]+(e[1]-o[1])*.5],e]};
  if(strike||leap){const hips=leap?[[hip,[-L-3,by+9],[-L-7,by+11]],[[hip[0]+3,hip[1]],[-L+1,by+10],[-L-3,by+13]]]:[[hip,[-L+1,-6],[-L+4,-1.4]],[[hip[0]+4,hip[1]],[-L+7,-6],[-L+10,-1.4]]];
    paw(g,C,hips[1],w);paw(g,C,leap?[[sho[0]-2,sho[1]],[L+4,by-1],[L+9,by+1]]:[[sho[0]-1,sho[1]+2],[L+2,by+4],[L+6,by+3]],w);
    catBody(g,C,0,by,L,B,r);paw(g,C,hips[0],w);catHead(g,C,L+(strike?1:2.5),by-(strike?11:7.5),{open:1,cross:1,tilt:strike?.05:-.05});
    paw(g,C,leap?[sho,[L+4,by+4],[L+11,by+4]]:[[sho[0]+1,sho[1]],[L+8,by-7],[L+13,by-3]],w*1.08);
    if(strike){flat(g);for(const d of[-2,0,2])limb(g,[[L+14.4,by-3+d],[L+17.4,by-2+d*1.3]],.9,'#fff')}return}
  const q=RUN[f-2];paw(g,C,leg([sho[0]-1,sho[1]],q[1]),w);paw(g,C,leg([hip[0]+2,hip[1]],q[3],1),w);catBody(g,C,0,by,L,B,r);paw(g,C,leg(sho,q[0]),w);paw(g,C,leg(hip,q[2],1),w);
  catHead(g,C,L+1.5,by-7-(f%2),{tilt:r})}

/* ---------- monkeys ---------- */
const APES={
 macaque:{z:1,fat:1,coat:'#8f7b5e',dark:'#6b5942',belly:'#e3d3b6',face:'#e6b795',tail:'long',hair:'crest',cheeks:'#c9b797'},
 proboscis:{z:1.2,fat:1.3,coat:'#c4703a',dark:'#94491f',belly:'#f2dcb8',face:'#e8a37c',tail:'white',hair:'cap',nose:1},
 langur:{z:1.02,fat:.88,coat:'#2f2b33',dark:'#1d1a21',belly:'#f4f0e8',face:'#4b454f',tail:'long',hair:'spike',rings:1},
 pigtail:{z:1.14,fat:1.12,coat:'#a5804f',dark:'#5d4125',belly:'#ecd9b2',face:'#eab391',tail:'short',hair:'flat',cheeks:'#d8bd8d'},
 silver:{z:1.04,fat:1.05,coat:'#969ba6',dark:'#666b78',belly:'#c3c8d1',face:'#43404b',tail:'long',hair:'spike',gas:1},
 loris:{z:.9,fat:1.12,coat:'#a9794c',dark:'#6e4626',belly:'#f0dcb9',face:'#f3e2c4',tail:'none',hair:'stripe',huge:1},
 dusky:{z:1.08,fat:1,coat:'#6d6a78',dark:'#4a4754',belly:'#a9a6b2',face:'#3b3843',tail:'long',hair:'spike',rings:1,baby:1}};
function apeHead(g,A,x,y,o={}){g.save();g.translate(x,y);g.rotate(o.tilt||0);paper(g,PX);
  if(A.hair==='spike')poly(g,[[-8,-3],[-7,-10],[-4,-8.6],[-2.5,-13],[0,-9.8],[2.6,-12.4],[3.6,-8.4],[7,-8],[7,-2]],A.coat);
  if(A.hair==='crest')poly(g,[[-5,-6],[-2.5,-11.4],[1,-13],[1.2,-9.8],[5,-6]],A.dark);
  el(g,-6.6,.6,2.7,3,0,A.face);el(g,0,0,8.8,8.6,0,A.coat);
  if(A.cheeks)el(g,1.6,2.4,7.6,6.2,0,A.cheeks);
  if(A.hair==='cap'){el(g,-.5,-3.4,8.6,5.8,-.1,A.dark);el(g,-2,4.4,6.4,4.6,.2,'#e2a56c')}
  if(A.hair==='stripe'){for(const s of[-1,1])el(g,s*6.4,-5.4,2.4,2.4,0,A.dark);el(g,0,0,8.8,8.6,0,A.coat);limb(g,[[-1,-8],[1.6,-5]],3.4,A.dark)}
  if(A.hair==='flat')el(g,-.6,-5.8,7.4,3.2,-.08,A.dark);
  flat(g);el(g,2.4,-.6,3.9,3.7,0,A.face);el(g,5.4,-.8,3.1,3.5,0,A.face);el(g,4.2,3.4,4.6,3.7,0,A.face);
  if(A.rings){for(const s of[1.2,6])el(g,s,-1.2,2.5,2.6,0,'#f4f0e8');el(g,4.4,4,2.8,2,0,'#e9d9d2')}
  if(A.huge){for(const s of[-1.4,6.4]){el(g,s,-.8,3.9,4.3,0,A.dark);if(o.shut)limb(g,[[s-2,-.4],[s,.8],[s+2,-.4]],1.1,'#f3e2c4');else{el(g,s,-.8,3,3.3,0,'#e8932e');el(g,s+.3,-.8,1.9,2.3,0,'#1f1712');el(g,s+1,-1.9,.9,.9,0,'#fff')}}el(g,2.6,2.4,1.5,1.1,0,'#6a4238');limb(g,[[1,4.6],[2.6,5.2],[4.2,4.6]],.8,'#2b2018');if(o.open){el(g,2.6,5.2,2,1.5,0,'#7a2d2d');poly(g,[[1.4,4.2],[2.2,4.2],[1.8,5.6]],'#fff');poly(g,[[3,4.2],[3.8,4.2],[3.4,5.6]],'#fff')}g.restore();return}
  for(const s of[1.4,6]){if(o.shut)limb(g,[[s-1.3,-.8],[s,.2],[s+1.3,-.8]],1,'#2b2018');else{el(g,s,-1.1,1.4,1.8,0,'#2b2018');el(g,s+.45,-1.8,.5,.5,0,'#fff')}}
  if(o.cross){limb(g,[[-.4,-4],[2.4,-3]],1.1,A.rings?'#f4f0e8':'#2b2018');limb(g,[[7.6,-4],[5.2,-3]],1.1,A.rings?'#f4f0e8':'#2b2018')}
  if(o.open){el(g,4.6,5,2.4,1.8,0,'#7a2d2d');limb(g,[[3,4],[6.2,4]],.9,'#fff')}else if(!A.nose)limb(g,[[2.8,5],[4.8,5.7],[6.8,4.8]],.8,'#2b2018');
  if(A.nose){paper(g,PX*.7);el(g,5.4,3.6,2.7,4.4,-.12,'#dd8660');flat(g);el(g,4.7,6.3,.55,.7,0,'#8d4527');el(g,6.4,6.2,.55,.7,0,'#8d4527')}
  else for(const s of[3.7,5.2])el(g,s,2.4,.45,.5,0,'#2b2018');g.restore()}
function apeTail(g,A,p){if(A.tail==='none')return;paper(g,PX);limb(g,p,A.tail==='short'?2.4:A.tail==='white'?3:2.5,A.tail==='white'?'#efe6d6':A.coat);flat(g)}
const arm=(g,A,p,w=3.6)=>{paper(g,PX);limb(g,p,w,A.tail==='white'&&w<3.6?'#d9cbb8':A.coat);const q=p[p.length-1];el(g,q[0],q[1],w*.6,w*.52,0,A.face);flat(g)};
function apeBody(g,A,x,y,a,b,r=0){paper(g,PX);el(g,x,y,a,b,r,A.coat);clipTo(g,()=>g.ellipse(x,y,a,b,r,0,7),()=>{g.translate(x,y);g.rotate(r);el(g,a*.55,b*.18,a*.78,b*.82,0,A.belly)})}
const sitTail=(A,f)=>A.tail==='short'?[[-7,-6],[-12,-9],[-11,-14+f*2]]:[[-6,-4],[-17,0],[-20,-9+f*2],[-13-f*3,-18]];
function banana(g,x,y,r){g.save();g.translate(x,y);g.rotate(r);paper(g,PX*.7);limb(g,[[-3.4,-1.6],[0,2.6],[3.8,-1.8]],2.7,'#ffd23f');flat(g);limb(g,[[3.6,-1.7],[4.6,-3]],1.3,'#7a5a22');g.restore()}
/* The dusky langur's baby, bright orange as they really are */
function baby(g,x,y,z=1,wave=0){g.save();g.translate(x,y);g.scale(z,z);paper(g,PX*.7);const c='#ff9a2e',d='#e87a14';limb(g,[[-3,5],[-8,7],[-9,2]],1.4,d);el(g,0,3.4,4,5,0,c);for(const s of[-1,1])limb(g,[[s*3,2],[s*6.4,wave?-3:3.6]],1.9,c);
  for(const s of[-1,1])el(g,s*5,-4.4,1.7,1.9,0,'#ffd0a0');el(g,0,-5,5.2,4.9,0,c);flat(g);el(g,.4,-4.2,3.7,3.4,0,'#ffe0c2');for(const s of[-1.3,2]){el(g,s,-4.8,1,1.3,0,'#2b2018');el(g,s+.35,-5.3,.35,.35,0,'#fff')}limb(g,[[-.7,-2.6],[.4,-2],[1.5,-2.6]],.7,'#a85a2a');g.restore()}
/* The Orangutan: long shaggy arms, wide cheek pads and a whole branch to swing */
function branch(g,x,y,r,z=1){g.save();g.translate(x,y);g.rotate(r);g.scale(z,z);paper(g,PX);limb(g,[[-10,0],[14,-1.5],[40,0]],4.4,'#7a5230');limb(g,[[22,-1],[32,-10]],2.8,'#7a5230');limb(g,[[27,0],[36,9]],2.6,'#7a5230');
  for(const[a,b,t,c]of[[36,-14,-.6,'#4f9a4a'],[28,-11,-1.6,'#3b8751'],[42,-6,-.2,'#66b56c'],[48,1,.2,'#4f9a4a'],[43,8,.6,'#3b8751'],[35,13,1.2,'#66b56c'],[29,7,1.9,'#4f9a4a']]){g.save();g.translate(a,b);g.rotate(t);el(g,0,0,7.4,3.7,0,c);flat(g);limb(g,[[-6,0],[6,0]],.7,'#b7e08f');paper(g,PX);g.restore()}g.restore()}
const RED='#c65f24',DEEP='#93401a',SKIN='#6b4a42';
function orangHead(g,x,y,o={}){g.save();g.translate(x,y);g.rotate(o.tilt||0);paper(g,PX);poly(g,[[-9,-4],[-7,-13],[-3,-11.6],[0,-15],[3,-11.6],[7,-12.4],[9,-4]],RED);el(g,-.5,-2,10,9.4,0,RED);poly(g,[[-6,4],[2.4,16.5],[10.6,4]],'#e08a3c');
  for(const s of[-1,1])el(g,1+s*8.6,.6,4.6,7.4,s*.12,SKIN);el(g,1.6,.4,7.4,7.6,0,SKIN);el(g,2.6,4.6,5.6,4.8,0,'#8a6458');flat(g);
  for(const s of[-.8,5]){if(o.shut)limb(g,[[s-1.4,-1.4],[s,-.4],[s+1.4,-1.4]],1,'#1f1712');else{el(g,s,-1.6,1.6,1.8,0,'#fff3dc');el(g,s+.4,-1.5,1.05,1.4,0,'#1f1712')}}
  if(o.cross){limb(g,[[-3,-5],[.8,-3.8]],1.4,'#3a2620');limb(g,[[7.4,-5],[3.8,-3.8]],1.4,'#3a2620')}for(const s of[1.8,3.6])el(g,s,1.9,.55,.6,0,'#2b1a16');
  if(o.open){el(g,3,6,3,2.2,0,'#5a1f1f');limb(g,[[1,5],[5,5]],1.1,'#fff')}else limb(g,[[-.4,5.8],[3,6.8],[6.2,5.6]],.9,'#2b1a16');g.restore()}
const orangArm=(g,p,w=6)=>{paper(g,PX);limb(g,p,w,RED);flat(g);const q=p[p.length-1];for(let i=1;i<4;i++){const u=i/4,a=p[0],b=p[1],x=(1-u)*(1-u)*a[0]+2*u*(1-u)*b[0]+u*u*q[0],y=(1-u)*(1-u)*a[1]+2*u*(1-u)*b[1]+u*u*q[1];limb(g,[[x-1,y],[x-2.6,y+4.4]],1.5,DEEP)}el(g,q[0],q[1],w*.56,w*.5,0,SKIN)};
function orangBody(g,x,y,a,b,r=0){paper(g,PX);el(g,x,y,a,b,r,RED);clipTo(g,()=>g.ellipse(x,y,a,b,r,0,7),()=>{for(let i=-3;i<4;i++)limb(g,[[x+i*4,y-b*.4],[x+i*4.4-1,y+b*.5]],1.3,DEEP);el(g,x+a*.4,y+b*.2,a*.55,b*.6,0,'#d97a36')})}
function orang(g,f){g.scale(1.18,1.18);const foot=(x,w=5)=>{paper(g,PX);el(g,x,-2,w,2.5,0,SKIN)};
  if(f<2||f===8){orangArm(g,[[-9,-20],[-20,-12],[-16,-2]]);foot(-5);foot(8);orangBody(g,0,-13,12.5,13,0);paper(g,PX);el(g,-6,-5.4,6.4,4.6,.2,RED);el(g,7,-5.4,6.4,4.6,-.2,RED);
    if(f===8){orangArm(g,[[8,-21],[18,-15],[13,-25]]);orangHead(g,3,-31,{shut:1,tilt:.1});banana(g,13,-28,-.3)}else{orangArm(g,f?[[8,-21],[19,-16],[15,-9]]:[[8,-21],[20,-13],[17,-2]]);orangHead(g,3,-31+f*.6,{tilt:f?-.08:0})}return}
  if(f===6){foot(-9,5.6);foot(8,5.6);orangArm(g,[[-3,-6],[-9,-6],[-9,-3]],6.6);orangArm(g,[[4,-7],[8,-6],[8,-3]],6.6);branch(g,20,-26,.12,1.02);orangArm(g,[[-7,-25],[4,-38],[17,-28]]);orangBody(g,0,-18,11.6,13.4,.16);orangHead(g,5,-37,{open:1,cross:1,tilt:.08});orangArm(g,[[8,-24],[18,-18],[26,-25]]);return}
  if(f===7){orangArm(g,[[-8,-20],[-16,-12],[-20,-14]]);orangBody(g,0,-19,13,10.4,-.2);orangHead(g,11,-28,{open:1});orangArm(g,[[8,-20],[16,-28],[22,-30]]);return}
  /* Walks on its knuckles, dragging its arms */
  const i=f-2,s=[1,.3,-1,-.3][i],y=-16-(i%2);orangArm(g,[[9,y-3],[16-s*3,y+5],[13-s*7,-2.6]]);paper(g,PX);limb(g,[[-8,y+5],[-7+s*5,-3]],6.4,DEEP);foot(-6+s*6,4.4);orangBody(g,0,y,13.6,10.6,-.32);paper(g,PX);limb(g,[[-7,y+6],[-7-s*5,-3]],6.8,RED);foot(-6-s*6,4.6);orangHead(g,12.5,y-10.5,{});orangArm(g,[[8,y-1],[17+s*3,y+6],[14+s*7,-2.6]],6.4)}
function monkey(g,k,f){const A=APES[k],F=A.fat;g.scale(A.z,A.z);
  if(f<2||f===8){apeTail(g,A,sitTail(A,f===1?1:0));apeBody(g,A,-.6,-10.5,7.4*F,9.6,.08);
    paper(g,PX);el(g,-1,-4.4,6*F,4.2,-.2,A.coat);arm(g,A,[[2,-5],[8*F,-7],[8.6*F,-1.4]],3.8);
    if(f===8){arm(g,A,[[2.5,-15],[8.5,-10],[9,-17]]);apeHead(g,A,2.4,-24.4,{shut:1});banana(g,10.5,-18.6,-.4)}
    else{arm(g,A,f?[[2.5,-15],[7.5,-12],[5.5,-7]]:[[2.5,-15],[6.5,-11],[8.6*F,-7]]);apeHead(g,A,2.2,-24.4+f*.5,{tilt:f?-.12:0})}if(A.baby)baby(g,6.4,-9.6,.95);return}
  /* The silvered langur turns its back, bends down and lifts its tail */
  if(f===6&&A.gas){apeTail(g,A,[[-9,-15],[-13,-24],[-5,-31],[2,-27]]);arm(g,A,[[-5,-9],[-8,-5],[-6,-1.4]],4.2);arm(g,A,[[-2,-9],[0,-5],[1.4,-1.4]],4.2);arm(g,A,[[7,-9],[10,-6],[11,-1.4]]);
    apeBody(g,A,-1,-12,10,7.4,.42);flat(g);for(const y of[-17.4,-12.4])el(g,-9.4,y,2.6,2.9,0,'#d9a0a6');limb(g,[[-10.8,-15],[-8,-14.8]],1,'#8d5560');apeHead(g,A,11,-9.6,{tilt:.25,shut:1,open:1});return}
  /* The dusky langur sits up and holds its baby high */
  if(f===6&&A.baby){apeTail(g,A,sitTail(A,1));apeBody(g,A,-.6,-10.5,7.4*F,9.6,.08);paper(g,PX);el(g,-1,-4.4,6*F,4.2,-.2,A.coat);arm(g,A,[[2,-5],[8*F,-7],[8.6*F,-1.4]],3.8);arm(g,A,[[-4,-16],[-14,-26],[-3,-39]]);arm(g,A,[[4,-16],[17,-26],[7,-39]]);apeHead(g,A,1,-23,{});baby(g,2,-44,1.15,1);return}
  if(f===6){apeTail(g,A,A.tail==='short'?[[-7,-10],[-12,-13],[-10,-18]]:[[-6,-9],[-15,-7],[-20,-14],[-15,-21]]);arm(g,A,[[-2,-7],[-5,-4],[-3.6,-1.4]],4);arm(g,A,[[2,-7],[5.4,-4],[6,-1.4]],4);
    arm(g,A,[[1,-18],[-6,-21],[-4,-27]]);apeBody(g,A,0,-13,7*F,9.4,.12);apeHead(g,A,4,-26.6,{open:1,cross:1});arm(g,A,[[4,-18],[11,-21],[16.5,-19]],3.9);return}
  if(f===7){apeTail(g,A,A.tail==='short'?[[-9,-14],[-14,-15],[-15,-19]]:[[-8,-14],[-17,-11],[-23,-15],[-27,-10]]);
    if(k==='proboscis'){arm(g,A,[[-7,-12],[-13,-9],[-16,-13]],4);arm(g,A,[[-5,-17],[-9,-23],[-14,-24]],4);arm(g,A,[[5,-19],[10,-26],[15,-27]]);apeBody(g,A,0,-13,11,9.4,.15);flat(g);el(g,2,-7.5,8,4.2,.1,A.belly);apeHead(g,A,9,-21,{open:1});arm(g,A,[[6,-11],[13,-8],[18,-11]]);return}
    arm(g,A,[[-7,-13],[-12,-9],[-17,-10]],4);arm(g,A,[[6,-17],[11,-23],[16,-28]]);apeBody(g,A,0,-14.5,10.5,6.6*F,-.3);arm(g,A,[[-5,-11],[-8,-6],[-13,-5]],4);apeHead(g,A,9.6,-22,{open:1});arm(g,A,[[5,-14],[12,-10],[20,-12]]);return}
  const q=RUN[f-2],by=[-13,-12,-12.4,-12][f-2],r=-.18;
  apeTail(g,A,A.tail==='short'?[[-9,by-1],[-14,by-3],[-13,by-9]]:[[-9,by-1],[-16,by-3],[-17,by-12],[-24,by-13+(f%2)*3]]);
  const leg=(o,a,b)=>[o,[o[0]+Math.sin(a)*5+b,o[1]*.52],[o[0]+Math.sin(a)*11,-1.6]];
  arm(g,A,leg([6,by],q[1],1),3.7);arm(g,A,leg([-6,by+2],q[3],2),4);apeBody(g,A,0,by,10.4,6.4*F,r);arm(g,A,leg([7,by],q[0],1),3.8);arm(g,A,leg([-7,by+2],q[2],2.2),4.2);
  if(A.baby)baby(g,2,by+3,.85);apeHead(g,A,11,by-8.4-(f%2)*.8,{cross:k==='pigtail'})}

/* ---------- where they live, and what a macaque steals ---------- */
function basket(g){paper(g,PX);el(g,0,-3,16,6.4,0,'#8a5a30');flat(g);el(g,0,-4.6,13.6,4.6,0,'#c8453a');el(g,-1,-5,10.6,3.2,0,'#de6355');paper(g,PX);
  g.fillStyle='#b98046';g.beginPath();g.moveTo(-16,-3.4);g.quadraticCurveTo(0,4.6,16,-3.4);g.quadraticCurveTo(15,4.6,9,5.4);g.quadraticCurveTo(0,7.4,-9,5.4);g.quadraticCurveTo(-15,4.6,-16,-3.4);g.fill();flat(g);
  for(let i=-4;i<=4;i++)limb(g,[[i*3.2-1,5-Math.abs(i)*.55],[i*3.4+.8,1.4-Math.abs(i)*.85]],1,'#8a5a30')}
function crate(g){paper(g,PX);poly(g,[[-13,-7],[13,-7],[15,-1.6],[-15,-1.6]],'#9a7040');flat(g);poly(g,[[-11.4,-6],[11.4,-6],[13,-2],[-13,-2]],'#6b4a28');
  paper(g,PX*.6);for(const[x,c]of[[-9,'#e0342e'],[-3.4,'#ffc93c'],[3,'#e0342e'],[9,'#ffc93c']])el(g,x,-3.4,3.2,2.8,0,c);paper(g,PX);for(const y of[-1.8,2.4]){g.fillStyle='#c4955a';g.beginPath();g.roundRect(-15.4,y,30.8,3.5,.8);g.fill()}flat(g);for(const x of[-13.4,13.4])for(const y of[0,4.1])el(g,x,y,.6,.6,0,'#6b4a28')}
function snack(g){paper(g,PX*.7);limb(g,[[-2.4,-5],[0,-10],[2.4,-5]],1,'#e8503a');poly(g,[[-3.6,-6],[3.6,-6],[4.6,3.4],[-4.6,3.4]],'#f4f0ee');flat(g);poly(g,[[-3.9,-3],[3.9,-3],[4.2,0],[-4.2,0]],'#e8503a')}

/* The Calico's present, tied up so nobody knows what is in it */
function gift(g){paper(g,PX*.7);limb(g,[[-3,-9],[0,-5]],2.6,'#d8352c');limb(g,[[3,-9],[0,-5]],2.6,'#d8352c');el(g,0,0,6.4,5.4,0,'#e8503a');flat(g);for(const[x,y]of[[-3,-1],[1,-2.6],[3.4,1],[-.6,2.4]])el(g,x,y,.95,.95,0,'#ffe9c9');limb(g,[[-2.4,-4.6],[2.4,-4.6]],1.8,'#a8241c')}

/* ---------- the Gaharu: pale trunk with dark wounds that weep amber resin, small green fruit. Foot at 0,0. a = 0 to 1 through its attack, when it leans and glows. ---------- */
function gaharu(g,a){const sway=y=>-y*.055*a,at=(x,y)=>[x+sway(y),y],leafy=(x,y,w,h,c)=>{const q=at(x,y);paper(g,PX);el(g,q[0],q[1],w,h,0,c)};
  const leaf=(x,y,r,c,z=1)=>{const q=at(x,y);g.save();g.translate(...q);g.rotate(r);g.scale(z,z);poly(g,[[-6,0],[-2.4,-2.5],[2,-2.2],[6.6,0],[2,2.2],[-2.4,2.5]],c);limb(g,[[-5,0],[5,0]],.5,'#a9d67a');g.restore()};
  paper(g,PX);for(const[x,w]of[[-13,4.4],[13,4.4],[-7,4],[8,4]])limb(g,[at(x<0?-3:3,-13),[x*.6,-4],[x,-.8]],w,'#a3917c');
  paper(g,PX);poly(g,[[-6.4,0],at(-5.2,-24),at(-4.2,-78),at(4.2,-78),at(5.2,-24),[6.4,0]],'#c2b29c');flat(g);poly(g,[[-3.6,-1],at(-3,-24),at(-2.6,-76),at(-.8,-76),at(-1,-24),[-1,-1]],'#d8cbb7');
  paper(g,PX);for(const[x,y,X,Y,w]of[[0,-52,-24,-70,3.8],[0,-58,25,-74,3.8],[0,-68,-13,-90,3.2],[0,-70,13,-92,3.2]])limb(g,[at(x,y),at((x+X)*.55,y-4),at(X,Y)],w,'#b3a28b');
  for(const[x,y,w,h,c]of[[-27,-71,17,11,'#2c6b3f'],[28,-74,17,11,'#2c6b3f'],[0,-79,21,12,'#2c6b3f'],[-17,-85,18,12,'#37804a'],[18,-88,18,12,'#37804a'],[0,-98,19,12.5,'#3f9152'],[-8,-104,10,7,'#52a862'],[-24,-90,9,6,'#4a9d5b'],[25,-94,9,6,'#4a9d5b']])leafy(x,y,w,h,c);
  paper(g,PX*.5);for(const[x,y,r,z]of[[-38,-68,2.6,1],[-28,-62,2,1],[-18,-74,2.4,.9],[38,-71,.5,1],[29,-65,1.1,1],[18,-77,.8,.9],[-9,-91,2.7,.95],[9,-94,.4,.95],[0,-108,-1.5,.95],[-13,-106,-2.3,.9],[13,-106,-.8,.9],[0,-84,1.6,.9],[-32,-80,-2.8,.9],[33,-84,-.3,.9],[-20,-96,-2.2,.9],[21,-100,-.9,.9]])leaf(x,y,r,z===1?'#6fbf5e':'#5cb065',z);
  for(const[x,y]of[[-31,-59],[-22,-63],[24,-65],[33,-62],[-6,-69],[8,-68]]){const q=at(x,y);flat(g);limb(g,[[q[0],q[1]-6],q],1,'#4d6b2c');paper(g,PX*.6);el(g,q[0],q[1]+2.6,2.7,3.7,0,'#b9cf5a');flat(g);el(g,q[0]-.8,q[1]+1.6,.8,1.4,0,'#e6f0a0')}
  /* The wounds, and the resin that makes it worth a fortune */
  for(const[x,y,h]of[[.6,-41,9.5],[-1.6,-20,7]]){const q=at(x,y);flat(g);if(a){g.globalAlpha=.45*a;el(g,q[0],q[1],9,h+4,0,'#ffb84a');g.globalAlpha=1}el(g,q[0],q[1],3.7,h,.06,'#4a2f22');el(g,q[0]+.2,q[1]+.6,2.3,h*.72,.06,'#c8641a');el(g,q[0]-.2,q[1]-h*.15,1.1,h*.42,.06,'#ffb83a');
    paper(g,PX*.4);limb(g,[[q[0]+1,q[1]+h*.6],[q[0]+1.3,q[1]+h+3]],1.9,'#e8871e');el(g,q[0]+1.3,q[1]+h+4,1.7,2.1,0,'#ffa62e');flat(g);el(g,q[0]+.8,q[1]+h+3.4,.5,.7,0,'#fff0b0')}
}

/* ---------- the Rain Tree: a wide flat umbrella on spreading limbs, ferns along them, pink powder-puff flowers. Foot at 0,0. a = 0 to 1 through its attack, when it shakes the rain out. ---------- */
function rain(g,a){const sway=y=>-y*.03*a,at=(x,y)=>[x+sway(y),y],dip=x=>a*Math.abs(x)*.035,blob=(x,y,w,h,c)=>{const q=at(x,y+dip(x));paper(g,PX);el(g,q[0],q[1],w,h,0,c)};
  paper(g,PX);for(const[x,w]of[[-22,6],[22,6],[-11,6],[12,6]])limb(g,[at(x<0?-5:5,-16),[x*.6,-5],[x,-1]],w,'#6a5443');
  paper(g,PX);poly(g,[[-11,0],at(-7.5,-20),at(-7,-52),at(7,-52),at(7.5,-20),[11,0]],'#7b6350');flat(g);poly(g,[[-6,-1],at(-4.4,-22),at(-4,-50),at(-1,-50),at(-1.4,-22),[-2,-1]],'#957962');for(const y of[-12,-24,-36])limb(g,[at(2,y),at(5,y-5)],1,'#5a4637');
  paper(g,PX);for(const[x,y,X,Y,w]of[[-3,-46,-66,-88,7],[3,-46,66,-90,7],[-2,-50,-34,-100,6.4],[2,-50,34,-102,6.4],[0,-50,2,-104,6]])limb(g,[at(x,y),at((x+X)*.5,(y+Y)*.5+9),at(X,Y+dip(X))],w,'#7b6350');
  for(const[x,y,w,h,c]of[[-74,-90,27,11,'#2f7044'],[76,-92,27,11,'#2f7044'],[-40,-97,31,13,'#2f7044'],[42,-99,31,13,'#2f7044'],[0,-101,33,14,'#2f7044'],[-60,-103,27,11.5,'#3b8751'],[62,-105,27,11.5,'#3b8751'],[-24,-111,31,13,'#3b8751'],[27,-112,31,13,'#3b8751'],[-44,-114,19,8,'#4f9f5e'],[47,-116,19,8,'#4f9f5e'],[1,-119,25,9.5,'#4f9f5e'],[-82,-97,13,6,'#4f9f5e'],[84,-99,13,6,'#4f9f5e']])blob(x,y,w,h,c);
  flat(g);for(let i=0;i<46;i++){const x=((i*37)%176)-88,y=-92-((i*23)%30)*(1-Math.abs(x)/120),q=at(x,y+dip(x));limb(g,[[q[0]-3.4,q[1]],[q[0]+3.4,q[1]-.6]],1.5,i%3?'#66b56c':'#8acb7c')}
  for(const[x,y]of[[-44,-76],[-24,-79],[26,-81],[48,-79],[-56,-83]]){const q=at(x,y+dip(x));paper(g,PX*.5);for(const d of[-1,0,1])limb(g,[q,[q[0]+d*5,q[1]+4],[q[0]+d*7,q[1]+9-Math.abs(d)*2]],1.5,'#7cc45a')}
  for(const[x,y]of[[-70,-99],[-49,-108],[-30,-118],[-8,-108],[12,-124],[33,-113],[55,-112],[74,-102],[-18,-98],[44,-98],[88,-97],[-87,-93]]){const q=at(x,y+dip(x));paper(g,PX*.5);for(let i=0;i<9;i++){const d=Math.PI+i*Math.PI/8;limb(g,[[q[0],q[1]+2],[q[0]+Math.cos(d)*5.4,q[1]+2+Math.sin(d)*6]],1.2,i%2?'#ff8fb0':'#ffd9e2')}flat(g);el(g,q[0],q[1]+2,1.9,1.4,0,'#fff3f6')}
}

/* ---------- the Jelutong: a very tall, straight trunk scored by tappers, a high crown of leaves in whorls, long pods in curved pairs, and gum blown into a bubble. Foot at 0,0. ---------- */
function jelutong(g,a){const sway=y=>-y*.04*a,at=(x,y)=>[x+sway(y),y];
  const whorl=(x,y,z,c,v)=>{const q=at(x,y);g.save();g.translate(...q);g.scale(z,z);for(const r of[2.9,.25,2.35,.8,1.9,1.25,1.57]){g.save();g.rotate(r);paper(g,PX*.4);el(g,8.4,0,8,3.3,0,c);flat(g);limb(g,[[2,0],[15,0]],.7,v);g.restore()}el(g,0,-.6,2,1.6,0,v);g.restore()};
  paper(g,PX);poly(g,[[-10.5,0],at(-7.4,-14),at(-4.8,-106),at(4.8,-106),at(7.4,-14),[10.5,0]],'#a98d78');flat(g);poly(g,[[-7,-1],at(-5,-16),at(-3.4,-104),at(-1,-104),at(-1.8,-16),[-3,-1]],'#c6ab95');
  /* Herringbone cuts, with sap running down the middle into a cup */
  for(let i=0;i<5;i++){const y=-26-i*7;for(const s of[-1,1])limb(g,[at(s*5.4,y-4),at(0,y)],1.7,'#6d4a3a')}limb(g,[at(0,-55),at(0,-18)],2.2,'#ffb3d0');paper(g,PX*.6);poly(g,[at(-4.4,-18),at(4.4,-18),at(3.2,-10),at(-3.2,-10)],'#54381f');flat(g);el(g,...at(0,-18),4.2,1.5,0,'#ffb3d0');
  paper(g,PX);for(const[x,X,Y,w]of[[-2,-27,-108,4],[2,28,-110,4],[-1,-15,-128,3.6],[1,16,-130,3.6],[0,0,-136,3.6]])limb(g,[at(x,-88),at((x+X)*.5,-97),at(X,Y)],w,'#a98d78');
  for(const[x,y,w,h,c]of[[-24,-108,18,12,'#2f6a3a'],[25,-110,18,12,'#2f6a3a'],[0,-114,22,14,'#2f6a3a'],[-13,-126,18,12,'#3d7f45'],[14,-128,18,12,'#3d7f45'],[0,-138,16,10.5,'#4b9350']]){paper(g,PX);el(g,...at(x,y),w,h,0,c)}
  for(const[x,y,m]of[[-30,-98,1],[17,-99,-1],[33,-101,1]]){const q=at(x,y);flat(g);limb(g,[[q[0],q[1]-5],q],1.2,'#6d4a3a');paper(g,PX*.5);for(const s of[-1,1])limb(g,[q,[q[0]+s*6,q[1]+3],[q[0]+s*6.4,q[1]+10],[q[0]+s*2.4,q[1]+15]],2.1,'#5b4434')}
  for(const[x,y,z,l]of[[-34,-112,.8,0],[35,-114,.8,0],[-17,-109,.86,0],[17,-111,.86,0],[0,-117,.9,1],[-24,-126,.8,1],[25,-128,.8,1],[-8,-133,.8,1],[10,-137,.8,1],[-1,-149,.76,1]])whorl(x,y,z,l?'#7cbb55':'#5b9c48',l?'#c2e892':'#a5d47c');
  /* A bubble of gum swelling out of the cup */
  {const q=at(7+a*3,-22-a*2),r=5+a*6;paper(g,PX*.6);el(g,q[0],q[1],r,r,0,'#ff8fbd');flat(g);el(g,q[0]-r*.35,q[1]-r*.4,r*.3,r*.24,-.5,'#ffe3ef')}
}

/* ---------- the Tembusu: dark, deeply furrowed trunk, one great limb that runs out low and turns up, as on the famous tree in Singapore's Botanic Gardens, leaves in separate clouds,
   creamy flowers, orange berries and a fruit bat that comes for them. Foot at 0,0. ---------- */
function tembusu(g,a){const sway=y=>-y*.05*a,at=(x,y)=>[x+sway(y),y],B='#5f4c41',L='#7d675a',D='#3f3029';
  paper(g,PX);for(const[x,w]of[[-16,6],[16,6],[-7,6],[9,6]])limb(g,[at(x<0?-4:4,-12),[x*.6,-4],[x,-1]],w,B);
  /* The limb */
  paper(g,PX);g.strokeStyle=B;g.lineCap='round';limb(g,[at(2,-30),at(24,-33),at(46,-28),at(52,-50)],8,B);limb(g,[at(50,-42),at(54,-56),at(50,-66)],5,B);limb(g,[at(34,-32),at(38,-44),at(34,-54)],4,B);flat(g);limb(g,[at(8,-32.6),at(24,-35),at(44,-31),at(49,-44)],1.6,L);
  paper(g,PX);poly(g,[[-10,0],at(-7.6,-16),at(-7,-52),at(6,-52),at(7.4,-16),[10.6,0]],B);
  paper(g,PX);for(const[x,X,Y,w]of[[-4,-34,-72,6],[-2,-16,-92,5.4],[2,8,-100,5.4],[4,26,-84,5]])limb(g,[at(x,-46),at((x+X)*.42,-60),at(X,Y)],w,B);
  /* Furrows */
  flat(g);for(const[x,y,h]of[[-5.4,-8,13],[-2,-4,10],[1.8,-9,14],[5.4,-6,10],[-4.4,-26,14],[-.8,-20,12],[2.8,-29,13],[5,-22,9],[-4.6,-44,11],[-1,-38,13],[2.2,-47,10]])limb(g,[at(x,y),at(x+.9,y-h*.5),at(x-.3,y-h)],1.4,D);
  for(const[x,y,h]of[[-3.6,-6,11],[3.6,-14,10],[-2.6,-31,10],[1.2,-36,10],[4.4,-40,9]])limb(g,[at(x,y),at(x+.6,y-h)],1.1,L);
  const cloud=(x,y,w,h)=>{for(const[u,v,q,c]of[[-.5,.25,.72,'#355f2c'],[.52,.22,.72,'#355f2c'],[0,0,.86,'#46793a'],[-.24,-.42,.6,'#5d9447'],[.32,-.4,.52,'#5d9447']]){paper(g,PX);el(g,...at(x+u*w,y+v*h),w*q,h*q,0,c)}
    flat(g);for(let i=0;i<9;i++){const u=((i*.618)%1)*2-1,v=((i*.37)%1)*1.5-.85,q=at(x+u*w*.86,y+v*h*.72);g.save();g.translate(...q);g.rotate(-Math.PI/2+u*.9);for(const d of[-.6,0,.6]){g.save();g.rotate(d);el(g,4,0,4.4,1.5,0,d?'#86bd5c':'#a8d877');g.restore()}g.restore()}};
  cloud(-37,-76,17,11.5);cloud(29,-87,16,11);cloud(-17,-97,18,12);cloud(9,-107,19,12.5);cloud(35,-59,10,7.5);cloud(52,-70,14,10);
  const bloom=(x,y)=>{const q=at(x,y);paper(g,PX*.4);for(let i=0;i<6;i++){const r=i*Math.PI/3+.3;el(g,q[0]+Math.cos(r)*3,q[1]+Math.sin(r)*2.6,2.1,1.7,r,'#fff3c4')}flat(g);el(g,q[0],q[1],1.7,1.5,0,'#f0c75a')};
  for(const[x,y]of[[-44,-81],[-23,-104],[-9,-95],[4,-116],[19,-107],[35,-93],[56,-76],[-31,-70]])bloom(x,y);
  for(const[x,y]of[[-41,-67],[-14,-87],[15,-97],[26,-78],[48,-61],[33,-53]]){const q=at(x,y);flat(g);limb(g,[[q[0],q[1]-4],q],.9,D);paper(g,PX*.4);for(const[u,v,c]of[[-2.6,1,'#f28a22'],[2.4,1.4,'#e2501e'],[0,4,'#f28a22']]){el(g,q[0]+u,q[1]+v,2.1,2.1,0,c)}}
  /* The bat, hanging from the limb until it is sent off */
  if(a<.9){const q=at(27,-29);g.save();g.translate(...q);paper(g,PX*.6);poly(g,[[-4.6,2],[-5.4,9],[-1,14],[1,14],[5.4,9],[4.6,2]],'#4a3540');el(g,0,6.6,2.8,5,0,'#a8652c');el(g,0,13.4,3,2.7,0,'#c9813c');for(const s of[-1,1])poly(g,[[s*1,15],[s*3.6,18.2],[s*3,13.6]],'#6b4430');flat(g);for(const s of[-1.1,1.1])el(g,s,13.6,.65,.75,0,'#1f1712');g.restore()}
}

/* ---------- the Saga Tree: a low, wide, feathery crown full of curled pods that spill hard red seeds. Foot at 0,0. ---------- */
function saga(g,a){const sway=y=>-y*.05*a,at=(x,y)=>[x+sway(y),y],drop=x=>Math.abs(x)*.04*a;
  paper(g,PX);for(const[x,w]of[[-15,5],[15,5],[-7,5],[8,5]])limb(g,[at(x<0?-3:3,-11),[x*.6,-4],[x,-1]],w,'#7d6046');
  paper(g,PX);poly(g,[[-7.4,0],at(-5,-18),at(-5,-42),at(5,-42),at(5,-18),[7.4,0]],'#93735a');flat(g);poly(g,[[-4,-1],at(-2.8,-18),at(-2.6,-40),at(-.4,-40),at(-.6,-18),[-1,-1]],'#ae8d70');
  paper(g,PX);for(const[x,X,Y,w]of[[-2,-32,-66,5],[2,33,-68,5],[0,-13,-80,4.6],[0,14,-82,4.6]])limb(g,[at(x,-38),at((x+X)*.5,-50),at(X,Y)],w,'#93735a');
  for(const[x,y,w,h,c]of[[-34,-66,19,13,'#5c8a2e'],[35,-68,19,13,'#5c8a2e'],[0,-70,26,14,'#5c8a2e'],[-20,-80,21,13.5,'#74a53a'],[21,-82,21,13.5,'#74a53a'],[0,-92,22,13,'#8abb48'],[-32,-79,11,7.5,'#8abb48'],[33,-82,11,7.5,'#8abb48']]){const q=at(x,y+drop(x));paper(g,PX);el(g,q[0],q[1],w,h,0,c)}
  /* Feathery leaves: rows of tiny leaflets */
  flat(g);for(const[x,y,r]of[[-44,-62,2.7],[-30,-72,2.4],[-14,-66,2.2],[12,-68,.9],[30,-74,.7],[44,-64,.4],[-22,-86,2.5],[-4,-80,1.6],[20,-88,.6],[4,-99,-.6],[-10,-98,-2.4],[34,-84,.2],[-36,-83,-2.9]]){const q=at(x,y+drop(x));g.save();g.translate(...q);g.rotate(r);limb(g,[[0,0],[13,0]],.8,'#4d7426');for(let i=1;i<6;i++)for(const s of[-1,1])el(g,i*2.4,s*2.1,1.5,1,s*.6,'#c0e07a');g.restore()}
  for(const[x,y,m]of[[-38,-54,1],[-21,-60,-1],[-3,-57,1],[17,-60,1],[36,-55,-1],[-11,-76,-1],[27,-74,1],[2,-88,1]]){const q=at(x,y+drop(x));g.save();g.translate(...q);g.scale(m,1);paper(g,PX*.6);limb(g,[[0,-4],[8,-1],[6,8],[-2,8]],4.6,'#6b4426');flat(g);limb(g,[[1,-3],[7.4,0],[5.4,7],[-1,7.6]],2.6,'#f1d9a4');for(const[u,v]of[[3.4,-1.4],[5.8,2.6],[3.4,6.8]])el(g,u,v,1.8,1.7,0,'#e3222e');g.restore()}
  flat(g);for(const[x,y]of[[-13,1],[-9,3.4],[11,2.6],[16,.6],[3,4]]){el(g,x,y,1.8,1.6,0,'#e3222e');el(g,x-.5,y-.5,.5,.4,0,'#ffb0a8')}
}
