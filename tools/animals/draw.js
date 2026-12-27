/* Draws the animals, the Gaharu and the Rain Tree for coop-td as layered paper shapes, matching the plants and humans. Facing right, feet at 0,0, 1 unit = 1 map unit.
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
 black:{z:1.02,fat:.92,ear:1.12,coat:'#3a3542',dark:'#241f2b',belly:'#4d4658',eye:'#ffd23f',mark:'plain',tail:'long',big:1.2}};
const GINGER='#e8873a';
function catHead(g,C,x,y,o){g.save();g.translate(x,y);g.rotate(o.tilt||0);const e=C.ear,shut=o.shut;paper(g,PX);
  for(const s of[-1,1]){poly(g,[[s*8.4,-2.5],[s*7.6-(s>0?0:.6),-7.5-6.2*e],[s*1.6,-7]],C.mark==='spots'?C.dark:C.mark==='patch'?(s<0?GINGER:C.dark):C.coat)}
  flat(g);for(const s of[-1,1])poly(g,[[s*7,-5],[s*6.8,-7-4*e],[s*3.2,-7]],C.mark==='spots'?'#fff3dc':'#e9a99a');
  paper(g,PX);el(g,0,0,10,8.6,0,C.coat);
  clipTo(g,()=>g.ellipse(0,0,10,8.6,0,0,7),()=>{
    if(C.mark==='tabby'){for(const s of[-3.2,0,3.2])limb(g,[[s,-9],[s*.8,-5]],1.5,C.dark);for(const s of[-1,1]){limb(g,[[s*10,-.6],[s*7,0]],1.2,C.dark);limb(g,[[s*10,2.6],[s*7,2.4]],1.2,C.dark)}}
    if(C.mark==='patch'){el(g,-7,-5.6,7,6,.3,GINGER);el(g,8.4,-6,5.6,5.6,-.3,C.dark)}
    if(C.mark==='tick')limb(g,[[-2,-9],[0,-6],[2,-9]],1.3,C.dark);
    if(C.mark==='spots'){for(const s of[-1,1]){limb(g,[[s*2.2,-9],[s*2.6,-3.4]],1.5,C.dark);limb(g,[[s*2.2,-9],[s*2.2,-4]],.7,'#fff3dc');limb(g,[[s*10,.4],[s*6.6,1]],1.1,C.dark);el(g,s*3.4,-1.6,3,2.4,0,'#fff3dc')}}
    el(g,1.6,5,5.6,4.2,0,C.belly)});
  const b=C.big||1;for(const s of[-3.4,5]){if(shut)limb(g,[[s-1.7,.1],[s,1.5],[s+1.7,.1]],1.1,'#2b2018');
    else{el(g,s,-.2,2.05*b,2.35*b,0,C.eye);el(g,s+.35,-.2,1.05*b,1.95*b,0,'#1f1712');el(g,s+.8,-1.1,.6*b,.6*b,0,'#fff')}}
  if(o.cross)for(const s of[-1,1])limb(g,[[.8+s*2.2,-2.6],[.8+s*6,-4]],1.2,'#2b2018');
  poly(g,[[.4,2.4],[2.8,2.4],[1.6,3.8]],'#d9746b');
  if(o.open){el(g,1.6,5.6,2,1.7,0,'#7a2d2d');poly(g,[[.2,4.5],[1,4.5],[.6,5.8]],'#fff');poly(g,[[2.2,4.5],[3,4.5],[2.6,5.8]],'#fff')}else limb(g,[[-.4,4.7],[1.6,4.9],[3.6,4.7]],.7,'#2b2018');
  g.globalAlpha=.75;for(const s of[-1,1])for(const d of[0,1.6])limb(g,[[1.6+s*5,3.2+d],[1.6+s*10,2.4+d*1.5]],.45,'#fff');g.restore()}
function catBody(g,C,x,y,a,b,r){paper(g,PX);el(g,x,y,a,b,r,C.coat);clipTo(g,()=>g.ellipse(x,y,a,b,r,0,7),()=>{g.translate(x,y);g.rotate(r);el(g,2,b*.95,a*.9,b*.55,0,C.belly);
  if(C.mark==='tabby')for(let i=-2;i<=2;i++)limb(g,[[i*a*.32+1,-b-1],[i*a*.32-.5,-b*.5],[i*a*.32+.4,0]],1.8,C.dark);
  if(C.mark==='patch'){el(g,-a*.62,-b*.45,a*.42,b*.7,.3,GINGER);el(g,a*.08,-b*.8,a*.34,b*.55,-.2,C.dark);el(g,a*.7,-b*.3,a*.22,b*.4,0,GINGER)}
  if(C.mark==='tick'){g.globalAlpha=.45;el(g,0,-b,a*.8,b*.4,0,C.dark)}
  if(C.mark==='spots')for(const[u,v,q]of[[-.7,-.3,1.7],[-.4,-.65,1.6],[-.42,.05,1.8],[-.08,-.4,1.9],[.2,-.72,1.6],[.28,-.05,1.8],[.58,-.45,1.7],[-.1,.35,1.4],[.62,.12,1.4]])el(g,u*a,v*b,q*1.25,q*.95,.3,C.dark)})}
function tail(g,C,p){paper(g,PX);const w=C.tail==='thick'?4.2:C.fat>1.2?3.9:3.1;limb(g,p,w,C.coat);flat(g);
  const q=p[p.length-1],m=p[p.length-2];limb(g,[[q[0]+(m[0]-q[0])*.12,q[1]+(m[1]-q[1])*.12],q],w,C.dark);if(C.tail==='kink')paper(g,PX),limb(g,[q,[q[0]+2.6,q[1]+.6]],w*.95,C.dark),flat(g)}
const paw=(g,C,p,w,far)=>{paper(g,PX);limb(g,p,w,far?C.dark2||C.coat:C.coat);flat(g);const q=p[p.length-1];el(g,q[0]+.8,q[1]-.2,w*.62,w*.46,0,C.mark==='spots'||C.mark==='tick'?C.coat:C.belly)};
const collar=(g,x,y)=>{flat(g);limb(g,[[x-6,y-.6],[x,y+2],[x+6,y-.6]],2.4,'#d8352c');el(g,x+1,y+2.6,2.3,2.3,0,'#ffc93c');el(g,x+1,y+3.3,.7,.7,0,'#7a4d12')};
function cat(g,k,f){const C=CATS[k],F=C.fat,z=C.z;g.scale(z,z);
  if(f<2){const s=f?1:-1;tail(g,C,f?[[-9*F,-3],[-19*F,-1],[-19*F,-9],[-15*F,-15]]:[[-9*F,-3],[-20*F,0],[-21*F,-6],[-20*F,-12]]);
    catBody(g,C,-2.5,-8.5,9.2*F,9.4+F,-.35);paw(g,C,[[4,-9],[5.4,-1.6]],3.9);if(!C.lucky||!f)paw(g,C,[[7.4,-9],[8.6,-1.6]],3.9);
    paper(g,PX);el(g,-4.5*F,-3.9,6.2*F,4.3,0,C.coat);flat(g);el(g,.4,-1.4,3.4,1.7,0,C.belly);if(C.lucky)collar(g,5.4,-12.8);catHead(g,C,6.2,-20.4,{tilt:f?.1:0});if(C.lucky&&f)paw(g,C,[[8.6,-10],[15.6,-12],[16.4,-20.5]],3.9);return}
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
 dusky:{z:1.08,fat:1,coat:'#6d6a78',dark:'#4a4754',belly:'#a9a6b2',face:'#3b3843',tail:'long',hair:'spike',rings:1,baby:1}};
function apeHead(g,A,x,y,o={}){g.save();g.translate(x,y);g.rotate(o.tilt||0);paper(g,PX);
  if(A.hair==='spike')poly(g,[[-8,-3],[-7,-10],[-4,-8.6],[-2.5,-13],[0,-9.8],[2.6,-12.4],[3.6,-8.4],[7,-8],[7,-2]],A.coat);
  if(A.hair==='crest')poly(g,[[-5,-6],[-2.5,-11.4],[1,-13],[1.2,-9.8],[5,-6]],A.dark);
  el(g,-6.6,.6,2.7,3,0,A.face);el(g,0,0,8.8,8.6,0,A.coat);
  if(A.cheeks)el(g,1.6,2.4,7.6,6.2,0,A.cheeks);
  if(A.hair==='cap'){el(g,-.5,-3.4,8.6,5.8,-.1,A.dark);el(g,-2,4.4,6.4,4.6,.2,'#e2a56c')}
  if(A.hair==='flat')el(g,-.6,-5.8,7.4,3.2,-.08,A.dark);
  flat(g);el(g,2.4,-.6,3.9,3.7,0,A.face);el(g,5.4,-.8,3.1,3.5,0,A.face);el(g,4.2,3.4,4.6,3.7,0,A.face);
  if(A.rings){for(const s of[1.2,6])el(g,s,-1.2,2.5,2.6,0,'#f4f0e8');el(g,4.4,4,2.8,2,0,'#e9d9d2')}
  for(const s of[1.4,6]){if(o.shut)limb(g,[[s-1.3,-.8],[s,.2],[s+1.3,-.8]],1,'#2b2018');else{el(g,s,-1.1,1.4,1.8,0,'#2b2018');el(g,s+.45,-1.8,.5,.5,0,'#fff')}}
  if(o.cross){limb(g,[[-.4,-4],[2.4,-3]],1.1,A.rings?'#f4f0e8':'#2b2018');limb(g,[[7.6,-4],[5.2,-3]],1.1,A.rings?'#f4f0e8':'#2b2018')}
  if(o.open){el(g,4.6,5,2.4,1.8,0,'#7a2d2d');limb(g,[[3,4],[6.2,4]],.9,'#fff')}else if(!A.nose)limb(g,[[2.8,5],[4.8,5.7],[6.8,4.8]],.8,'#2b2018');
  if(A.nose){paper(g,PX*.7);el(g,5.4,3.6,2.7,4.4,-.12,'#dd8660');flat(g);el(g,4.7,6.3,.55,.7,0,'#8d4527');el(g,6.4,6.2,.55,.7,0,'#8d4527')}
  else for(const s of[3.7,5.2])el(g,s,2.4,.45,.5,0,'#2b2018');g.restore()}
function apeTail(g,A,p){paper(g,PX);limb(g,p,A.tail==='short'?2.4:A.tail==='white'?3:2.5,A.tail==='white'?'#efe6d6':A.coat);flat(g)}
const arm=(g,A,p,w=3.6)=>{paper(g,PX);limb(g,p,w,A.tail==='white'&&w<3.6?'#d9cbb8':A.coat);const q=p[p.length-1];el(g,q[0],q[1],w*.6,w*.52,0,A.face);flat(g)};
function apeBody(g,A,x,y,a,b,r=0){paper(g,PX);el(g,x,y,a,b,r,A.coat);clipTo(g,()=>g.ellipse(x,y,a,b,r,0,7),()=>{g.translate(x,y);g.rotate(r);el(g,a*.55,b*.18,a*.78,b*.82,0,A.belly)})}
const sitTail=(A,f)=>A.tail==='short'?[[-7,-6],[-12,-9],[-11,-14+f*2]]:[[-6,-4],[-17,0],[-20,-9+f*2],[-13-f*3,-18]];
function banana(g,x,y,r){g.save();g.translate(x,y);g.rotate(r);paper(g,PX*.7);limb(g,[[-3.4,-1.6],[0,2.6],[3.8,-1.8]],2.7,'#ffd23f');flat(g);limb(g,[[3.6,-1.7],[4.6,-3]],1.3,'#7a5a22');g.restore()}
/* The dusky langur's baby, bright orange as they really are */
function baby(g,x,y,z=1,wave=0){g.save();g.translate(x,y);g.scale(z,z);paper(g,PX*.7);const c='#ff9a2e',d='#e87a14';limb(g,[[-3,5],[-8,7],[-9,2]],1.4,d);el(g,0,3.4,4,5,0,c);for(const s of[-1,1])limb(g,[[s*3,2],[s*6.4,wave?-3:3.6]],1.9,c);
  for(const s of[-1,1])el(g,s*5,-4.4,1.7,1.9,0,'#ffd0a0');el(g,0,-5,5.2,4.9,0,c);flat(g);el(g,.4,-4.2,3.7,3.4,0,'#ffe0c2');for(const s of[-1.3,2]){el(g,s,-4.8,1,1.3,0,'#2b2018');el(g,s+.35,-5.3,.35,.35,0,'#fff')}limb(g,[[-.7,-2.6],[.4,-2],[1.5,-2.6]],.7,'#a85a2a');g.restore()}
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
