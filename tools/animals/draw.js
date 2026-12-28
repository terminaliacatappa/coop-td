/* Draws the animals and this game's own trees for coop-td as layered paper shapes, matching the plants and humans. Facing right, feet at 0,0, 1 unit = 1 map unit.
   Frames: 9 the tiger's roar, 0 sit, 1 sit (tail and head moved), 2-5 run, 6 strike, 7 leap, 8 rest (cats asleep, monkeys eating). */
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
 fishing:{z:1.26,fat:1.14,ear:.82,coat:'#a39775',dark:'#3b3226',belly:'#efe6cf',eye:'#a9b04a',mark:'rows',tail:'thick',stub:.68},
 tiger:{z:1.72,fat:1.06,ear:.72,coat:'#ea8a2c',dark:'#2b1d18',belly:'#fff6e6',eye:'#d9b13a',mark:'tiger',tail:'thick'},
 black:{z:1.02,fat:.92,ear:1.12,coat:'#3a3542',dark:'#241f2b',belly:'#4d4658',eye:'#ffd23f',mark:'plain',tail:'long',big:1.2}};
/* The awakened Kampung Cat's strays, thinner and smaller */
Object.assign(CATS,{stray1:{z:.94,fat:.85,ear:1.1,coat:'#e39a4c',dark:'#b8692a',belly:'#fbe6c8',eye:'#7fae3a',mark:'tabby',tail:'kink'},stray2:{z:.94,fat:.85,ear:1.1,coat:'#4a4550',dark:'#2f2b36',belly:'#fffaf0',eye:'#d9b32a',mark:'plain',tail:'kink'}});
/* The Clowder's nine, community cats every one, each with the markings of the cat it fights like (CLAN in the game). tip a clipped ear: the mark of a cat that is looked after */
Object.assign(CATS,{clan1:{z:.94,fat:1.38,ear:.92,coat:'#f2a24c',dark:'#d5761f',belly:'#fffaf0',eye:'#6a9a3a',mark:'tabby',tail:'long',tip:1},
 clan2:{z:.88,fat:.95,ear:1.05,coat:'#a39c92',dark:'#625b53',belly:'#f5efe4',eye:'#7fae3a',mark:'tabby',tail:'kink'},
 clan3:{z:.92,fat:.95,ear:1.08,coat:'#37323f',dark:'#26222d',belly:'#fffdf7',eye:'#ffd23f',mark:'plain',tail:'kink',tip:1,big:1.1},
 clan4:{z:.86,fat:.86,ear:1.25,coat:'#f6ecd9',dark:'#5a4034',belly:'#fdf7ea',eye:'#4f9fe0',mark:'point',tail:'long',big:1.12},
 clan5:{z:.98,fat:1,ear:.9,coat:'#cfa56c',dark:'#54391f',belly:'#fff1d8',eye:'#c9a13a',mark:'cloud',tail:'thick',tip:1},
 clan6:{z:.94,fat:.98,ear:.94,coat:'#e2b066',dark:'#4a2f1c',belly:'#fff3dc',eye:'#7fae3a',mark:'spots',tail:'thick'},
 clan7:{z:.78,fat:.86,ear:1.38,coat:'#cba176',dark:'#8f6238',belly:'#f3e4ca',eye:'#5fae8a',mark:'tick',tail:'long',big:1.25},
 clan8:{z:.98,fat:1.14,ear:.86,coat:'#8f8f86',dark:'#33312d',belly:'#efe9d8',eye:'#a9b04a',mark:'rows',tail:'thick',stub:.68,tip:1},
 clan9:{z:.94,fat:1.12,ear:.97,coat:'#fdf9f1',dark:'#2f2b36',belly:'#fffdf7',eye:'#d9a02a',mark:'patch',tail:'kink'}});
const WILD=['spots','cloud','rows','tiger'];   // the wild cats: dark ears with a pale spot, and no socks
const GINGER='#e8873a';
function catHead(g,C,x,y,o){g.save();g.translate(x,y);g.rotate(o.tilt||0);const e=C.ear,shut=o.shut;paper(g,PX);
  if(C.mark==='tiger')for(const s of[-1,1]){el(g,s*6.6,-7,3.9,3.9,0,C.dark);el(g,s*6.6,-7,1.9,1.8,0,'#fff')}
  else for(const s of[-1,1]){const cut=C.tip&&s<0,top=[s*7.6-(s>0?0:.6),-7.5-6.2*e];poly(g,cut?[[-8.4,-2.5],[-8.3,-3.4-6.2*e],[-5.4,-4.2-6.2*e],[-1.6,-7]]:[[s*8.4,-2.5],top,[s*1.6,-7]],WILD.includes(C.mark)||C.mark==='point'?C.dark:C.mark==='patch'?(s<0?GINGER:C.dark):C.coat)}
  flat(g);if(C.mark!=='tiger')for(const s of[-1,1])poly(g,[[s*7,-5],[s*6.8,-7-4*e],[s*3.2,-7]],WILD.includes(C.mark)?'#fff3dc':C.mark==='point'?'#b98a78':'#e9a99a');
  paper(g,PX);el(g,0,0,10,8.6,0,C.coat);
  clipTo(g,()=>g.ellipse(0,0,10,8.6,0,0,7),()=>{
    if(C.mark==='tabby'){for(const s of[-3.2,0,3.2])limb(g,[[s,-9],[s*.8,-5]],1.5,C.dark);for(const s of[-1,1]){limb(g,[[s*10,-.6],[s*7,0]],1.2,C.dark);limb(g,[[s*10,2.6],[s*7,2.4]],1.2,C.dark)}}
    if(C.mark==='patch'){el(g,-7,-5.6,7,6,.3,GINGER);el(g,8.4,-6,5.6,5.6,-.3,C.dark)}
    if(C.mark==='tick')limb(g,[[-2,-9],[0,-6],[2,-9]],1.3,C.dark);
    if(C.mark==='spots'){for(const s of[-1,1]){limb(g,[[s*2.2,-9],[s*2.6,-3.4]],1.5,C.dark);limb(g,[[s*2.2,-9],[s*2.2,-4]],.7,'#fff3dc');limb(g,[[s*10,.4],[s*6.6,1]],1.1,C.dark);el(g,s*3.4,-1.6,3,2.4,0,'#fff3dc')}}
    if(C.mark==='cloud'){for(const s of[-1,1]){limb(g,[[s*2.4,-9],[s*2.8,-4]],1.6,C.dark);limb(g,[[s*10,-.4],[s*6.6,.6]],1.3,C.dark);limb(g,[[s*9.6,3.4],[s*6.4,3.4]],1.1,C.dark);el(g,s*3.4,-1.8,2.8,2,0,'#fff1d8')}el(g,0,-6.8,.9,1.2,0,C.dark)}
    if(C.mark==='rows'){for(const s of[-4.4,-1.6,1.6,4.4])limb(g,[[s,-9],[s*.8,-3.6]],1.2,C.dark);for(const s of[-1,1]){limb(g,[[s*10,-.8],[s*6.8,.4]],1.2,C.dark);limb(g,[[s*10,2.8],[s*6.8,2.8]],1.1,C.dark);el(g,s*3.4+.6,-1.4,2.9,2.2,0,'#efe6cf')}}
    if(C.mark==='tiger'){for(const s of[-1,1]){el(g,s*8.4,3.4,4.4,5,0,C.belly);el(g,s*3.8+.8,-2.6,3,2.4,0,C.belly);limb(g,[[s*1.4,-9],[s*3.8,-6]],1.5,C.dark);limb(g,[[s*5.4,-8],[s*6.2,-4.6]],1.4,C.dark);limb(g,[[s*10,-1.6],[s*6.6,-.4]],1.5,C.dark);limb(g,[[s*10,1.6],[s*6.8,2]],1.4,C.dark);limb(g,[[s*9.6,5],[s*6.4,4.6]],1.3,C.dark)}limb(g,[[-1.8,-6.6],[0,-5.8],[1.8,-6.6]],1.3,C.dark);limb(g,[[-1.3,-4.6],[0,-4],[1.3,-4.6]],1,C.dark)}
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
  if(C.mark==='rows'){for(const[v,n,o]of[[-.72,4,0],[-.36,5,.1],[.02,5,-.06],[.38,4,.04]])for(let i=0;i<n;i++){const u=(i-(n-1)/2)*.36+o;el(g,u*a,v*b,2.1,1.15,.1,C.dark)}}
  if(C.mark==='tiger')for(let i=-3;i<4;i++){const u=i*a*.27+.6;poly(g,[[u-1.7,-b-1],[u+1.1,-b-1],[u+.9,-b*.3],[u-.4,b*.34],[u-.9,-b*.3]],C.dark);if(i%2)poly(g,[[u+1.2,b*.8],[u+2.6,b*.8],[u+1.6,b*.1]],C.dark)}
  if(C.mark==='spots')for(const[u,v,q]of[[-.7,-.3,1.7],[-.4,-.65,1.6],[-.42,.05,1.8],[-.08,-.4,1.9],[.2,-.72,1.6],[.28,-.05,1.8],[.58,-.45,1.7],[-.1,.35,1.4],[.62,.12,1.4]])el(g,u*a,v*b,q*1.25,q*.95,.3,C.dark)})}
function tail(g,C,p){if(C.stub)p=p.map(q=>[p[0][0]+(q[0]-p[0][0])*C.stub,p[0][1]+(q[1]-p[0][1])*C.stub]);paper(g,PX);const w=C.tail==='thick'?4.2:C.fat>1.2?3.9:3.1;limb(g,p,w,C.coat);flat(g);
  const q=p[p.length-1],m=p[p.length-2];if(C.mark==='point')limb(g,p,w,C.dark);else limb(g,[[q[0]+(m[0]-q[0])*.12,q[1]+(m[1]-q[1])*.12],q],w,C.dark);if(C.mark==='tiger'||C.mark==='rows'){const B=(u,i)=>p.length===4?(1-u)**3*p[0][i]+3*u*(1-u)**2*p[1][i]+3*u*u*(1-u)*p[2][i]+u**3*p[3][i]:(1-u)**2*p[0][i]+2*u*(1-u)*p[1][i]+u*u*p[2][i];g.lineCap='butt';for(const u of[.3,.5,.7]){const x=B(u,0),y=B(u,1),X=B(u+.07,0),Y=B(u+.07,1);g.strokeStyle=C.dark;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}}
  if(C.tail==='kink')paper(g,PX),limb(g,[q,[q[0]+2.6,q[1]+.6]],w*.95,C.dark),flat(g)}
const paw=(g,C,p,w,far)=>{paper(g,PX);limb(g,p,w,far?C.dark2||C.coat:C.coat);flat(g);const q=p[p.length-1];el(g,q[0]+.8,q[1]-.2,w*.62,w*.46,0,C.mark==='point'?C.dark:C.mark==='tick'||WILD.includes(C.mark)?C.coat:C.belly)};
const collar=(g,x,y)=>{flat(g);limb(g,[[x-6,y-.6],[x,y+2],[x+6,y-.6]],2.4,'#d8352c');el(g,x+1,y+2.6,2.3,2.3,0,'#ffc93c');el(g,x+1,y+3.3,.7,.7,0,'#7a4d12')};
function cat(g,k,f){const C=CATS[k],F=C.fat,z=C.z;g.scale(z,z);
  if(f<2){const s=f?1:-1;tail(g,C,f?[[-9*F,-3],[-19*F,-1],[-19*F,-9],[-15*F,-15]]:[[-9*F,-3],[-20*F,0],[-21*F,-6],[-20*F,-12]]);
    catBody(g,C,-2.5,-8.5,9.2*F,9.4+F,-.35);paw(g,C,[[4,-9],[5.4,-1.6]],3.9);if(!C.lucky||!f)paw(g,C,[[7.4,-9],[8.6,-1.6]],3.9);
    paper(g,PX);el(g,-4.5*F,-3.9,6.2*F,4.3,0,C.coat);flat(g);el(g,.4,-1.4,3.4,1.7,0,C.belly);if(C.lucky)collar(g,5.4,-12.8);catHead(g,C,6.2,-20.4,{tilt:f?.1:0});if(C.lucky&&f)paw(g,C,[[8.6,-10],[15.6,-12],[16.4,-20.5]],3.9);return}
  /* The Siamese throws its head back and yowls, and so does the tiger, in a frame of its own, to roar */
  if(f===6&&k==='siamese'||f===9){tail(g,C,[[-9*F,-3],[-19*F,-2],[-22*F,-12],[-17*F,-20]]);catBody(g,C,-2.5,-8.8,9.2*F,9.8+F,-.35);paw(g,C,[[4,-9],[5.4,-1.6]],3.9);paw(g,C,[[7.4,-9],[8.6,-1.6]],3.9);paper(g,PX);el(g,-4.5*F,-3.9,6.2*F,4.3,0,C.coat);catHead(g,C,7,-21.6,{tilt:-.42,shut:1,open:1});return}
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

/* ---------- otters: long low body, broad flat head, thick tapering tail, pale throat ---------- */
const OTTERS={
 otter:{z:1.12,long:1.15,coat:'#8a664a',dark:'#5f4431',belly:'#dcc3a0',muzzle:'#ead6b6'},
 smallclaw:{z:.86,long:.92,coat:'#6b5242',dark:'#48362b',belly:'#cdb59a',muzzle:'#e4d2ba',pebble:1}};
function otterHead(g,O,x,y,o={}){g.save();g.translate(x,y);g.rotate(o.tilt||0);paper(g,PX);for(const s of[-1,1])el(g,s*6.6-1,-4.6,2.3,2.1,0,O.dark);el(g,0,0,8.8,6.9,0,O.coat);
  clipTo(g,()=>g.ellipse(0,0,8.8,6.9,0,0,7),()=>el(g,1.6,5.2,8,4.8,0,O.belly));flat(g);el(g,4.4,2,4.8,3.5,0,O.muzzle);el(g,5.6,-.2,2.3,1.6,0,'#2b2018');el(g,5,-.7,.7,.4,0,'#8d7a70');
  for(const s of[-.8,6.2-1.2]){if(o.shut)limb(g,[[s-1.2,-2.4],[s,-1.5],[s+1.2,-2.4]],1,'#1f1712');else{el(g,s,-2.6,1.35,1.5,0,'#1f1712');el(g,s+.4,-3.1,.45,.45,0,'#fff')}}
  if(o.open){el(g,5,4.2,2.6,1.9,0,'#7a2d2d');poly(g,[[3.4,3],[4.4,3],[3.9,4.5]],'#fff');poly(g,[[5.8,3],[6.8,3],[6.3,4.5]],'#fff')}else limb(g,[[3,3.4],[5.2,4.2],[7.4,3.2]],.8,'#2b2018');
  g.globalAlpha=.7;for(const s of[-1,1])for(const d of[0,1.6])limb(g,[[4.6+s*3.6,2.2+d*.6],[4.6+s*8.4,1.8+d*1.5]],.45,'#fff');g.restore()}
const otterTail=(g,O,p)=>{paper(g,PX);const[a,b,c]=p;g.fillStyle=O.coat;const dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy)||1,n=[-dy/l,dx/l];g.beginPath();g.moveTo(a[0]+n[0]*3.4,a[1]+n[1]*3.4);g.quadraticCurveTo(b[0]+n[0]*2.6,b[1]+n[1]*2.6,c[0],c[1]);g.quadraticCurveTo(b[0]-n[0]*2.6,b[1]-n[1]*2.6,a[0]-n[0]*3.4,a[1]-n[1]*3.4);g.fill();flat(g)};
const otterLeg=(g,O,a,b,c=O.coat)=>{paper(g,PX);limb(g,[a,b],4.2,c);flat(g);el(g,b[0]+1,b[1],2.9,1.5,0,O.dark)};
function pebble(g,x,y,z=1){paper(g,PX*.6);el(g,x,y,3.2*z,2.6*z,.2,'#a9adb3');flat(g);el(g,x-.9*z,y-.9*z,1.1*z,.7*z,0,'#d9dde2')}
function otter(g,k,f){const O=OTTERS[k],L=O.long;g.scale(O.z,O.z);
  /* Upright on its hind legs, as they do to look around */
  if(f<2||f===6&&O.pebble){otterTail(g,O,[[-3,-4],[-12,-1.6],[-20*L,f===1?-4:-1]]);paper(g,PX);el(g,-.6,-12*L,6.2,12*L,.06,O.coat);clipTo(g,()=>g.ellipse(-.6,-12*L,6.2,12*L,.06,0,7),()=>el(g,3.2,-13*L,4.4,11*L,.04,O.belly));
    for(const x of[-3,4])otterLeg(g,O,[x,-4],[x+1,-1.4]);const y=-19*L;
    if(f===6){paper(g,PX);limb(g,[[-3,y+2],[-8,y-3],[-5,y-9]],3,O.coat);limb(g,[[4,y+2],[10,y-1],[15,y-5]],3,O.coat);flat(g)}
    else if(O.pebble){paper(g,PX);limb(g,[[-2,y+3],[3,y+7],[7,y+(f?3:6)]],3,O.dark);limb(g,[[4,y+3],[9,y+6],[11,y+(f?6:3)]],3,O.coat);pebble(g,7,y+(f?-1:3));pebble(g,11.6,y+(f?3:-1.4),.85);flat(g)}
    else{paper(g,PX);limb(g,[[-3,y+3],[1,y+8],[5,y+9]],3.2,O.dark);limb(g,[[4,y+3],[8,y+8],[5,y+11]],3.2,O.coat);flat(g)}
    otterHead(g,O,2,-26.5*L,{tilt:f===1?.12:0,open:f===6});return}
  if(f===8){otterTail(g,O,[[-9*L,-3],[-18*L,-3],[-23*L,-1]]);paper(g,PX);el(g,-1,-5,13*L,5.4,0,O.coat);el(g,3,-3.2,8*L,3,0,O.belly);otterHead(g,O,11*L,-5,{shut:1,tilt:.15});otterLeg(g,O,[4,-3],[9,-1.2]);return}
  /* The bounding, arched run */
  const st=f===6||f===7,h=st?[.1,-12]:[[0,-9.6],[0,-12.6],[0,-10.4],[0,-11.6]][f-2],y=h[1],q=st?[1.1,-1.1]:[[.9,-.9],[.1,-.2],[-.7,.7],[-.1,.2]][f-2];
  otterTail(g,O,[[-10*L,y+1],[-19*L,y-1-(f%2)*2],[-27*L,y+4-(f%2)*5]]);const leg=(x,a,c)=>otterLeg(g,O,[x,y+3],[x+a*8,-1.5],c);
  leg(-7*L,q[1]*.8,O.dark);leg(8*L,q[0]*.8,O.dark);paper(g,PX);g.fillStyle=O.coat;g.beginPath();g.moveTo(-13*L,y+3);g.quadraticCurveTo(-12*L,y-6,-3*L,y-(f%2?8:5.6));g.quadraticCurveTo(6*L,y-6,13*L,y-6);g.quadraticCurveTo(16*L,y+2,10*L,y+5);g.quadraticCurveTo(0,y+(f%2?1.5:5),-8*L,y+6);g.quadraticCurveTo(-13*L,y+7,-13*L,y+3);g.fill();flat(g);limb(g,[[6*L,y+4],[12*L,y+1],[15*L,y-1]],2.6,O.belly);
  leg(-9*L,q[1],O.coat);leg(7*L,q[0],O.coat);otterHead(g,O,16.5*L,y-6,{open:st,tilt:st?-.05:.03})}

/* ---------- hornbills: black and white, a huge curved bill with a casque on top. Frames 2-5 and 7 fly. ---------- */
const BILLS={
 pied:{z:1,bill:'#f4dfa4',tip:'#e3bf6b',casque:'low',tail:'edge',skin:'#dfe9f5'},
 rhino:{z:1.42,bill:'#f7c564',tip:'#fff0c4',casque:'horn',tail:'band',skin:'#2f2a33'}};
const INK='#2c2a35',COAL='#1d1b24',SNOW='#fbf7ee';
function billHead(g,B,x,y,o={}){g.save();g.translate(x,y);g.rotate(o.tilt||0);const j=o.open?.22:0;
  g.save();g.rotate(j);paper(g,PX);g.fillStyle=B.tip;g.beginPath();g.moveTo(4,2);g.quadraticCurveTo(14,3.6,20,10);g.quadraticCurveTo(11,7.6,4,5.6);g.fill();g.restore();
  paper(g,PX);g.fillStyle=B.bill;g.beginPath();g.moveTo(3,-4.4);g.quadraticCurveTo(16,-5,22,8);g.quadraticCurveTo(13,2.6,4,3);g.fill();
  if(B.casque==='low'){g.fillStyle=B.bill;g.beginPath();g.moveTo(-1,-5);g.quadraticCurveTo(1,-11,9,-9.6);g.quadraticCurveTo(14,-8.6,15,-4);g.lineTo(3,-3);g.fill();flat(g);g.fillStyle=INK;g.beginPath();g.moveTo(9,-9.4);g.quadraticCurveTo(14,-8.6,14.8,-4.6);g.quadraticCurveTo(11,-5,9,-9.4);g.fill()}
  else{g.fillStyle='#e8502a';g.beginPath();g.moveTo(0,-4.6);g.quadraticCurveTo(1,-12,9,-11.4);g.quadraticCurveTo(15,-11.6,17.4,-18);g.quadraticCurveTo(20.4,-7,10,-4.4);g.fill();flat(g);g.fillStyle='#ffb02e';g.beginPath();g.moveTo(2,-4.8);g.quadraticCurveTo(4,-9,10,-8.4);g.quadraticCurveTo(15,-9,17,-14);g.quadraticCurveTo(17,-6,10,-4.4);g.fill()}
  paper(g,PX);el(g,0,0,6.8,6.5,0,INK);flat(g);el(g,2.6,-1,2.9,2.5,0,B.skin);if(B.casque==='low')el(g,3.4,3.6,2.2,1.6,.3,SNOW);
  if(o.shut)limb(g,[[1,-1],[2.6,0],[4.2,-1]],1,B.casque==='low'?COAL:'#fff');else{el(g,2.8,-1.1,1.6,1.7,0,B.casque==='low'?'#8a2f1c':'#ff6a3a');el(g,3,-1.1,.8,1,0,'#120f16');el(g,3.4,-1.7,.4,.4,0,'#fff')}g.restore()}
function birdTail(g,B,x,y,r,l=19){g.save();g.translate(x,y);g.rotate(r);paper(g,PX);const fan=(w,c)=>poly(g,[[0,-2],[-l,-w],[-l-2,0],[-l,w],[0,2]],c);if(B.tail==='edge'){fan(5,SNOW);flat(g);poly(g,[[0,-1.6],[-l+3,-3],[-l+2,3],[0,1.6]],INK)}else{fan(5.4,SNOW);flat(g);poly(g,[[-l*.45,-3.4],[-l*.78,-4.6],[-l*.78,4.6],[-l*.45,3.4]],COAL)}g.restore()}
function hornbill(g,k,f){const B=BILLS[k];g.scale(B.z,B.z);
  if(f<2||f===8){const n=f===1?1:0;birdTail(g,B,-5,-8,-.62+n*.06);flat(g);for(const x of[-1.6,2.6])limb(g,[[x,-4],[x+.4,-.8],[x+3,-.6]],1.5,'#8d8a86');
    paper(g,PX);el(g,0,-12,7.2,10,.28,INK);clipTo(g,()=>g.ellipse(0,-12,7.2,10,.28,0,7),()=>el(g,2.6,-4.6,7.4,5.4,0,SNOW));paper(g,PX);el(g,-2.8,-12,4.8,9,.42,COAL);flat(g);limb(g,[[-7,-6],[-4.8,-3.6]],1.6,k==='pied'?SNOW:INK);
    if(f===8){billHead(g,B,2.4,-20.6,{shut:1,tilt:.55});return}paper(g,PX);limb(g,[[2.4,-17],[4,-22]],7,INK);billHead(g,B,4,-25,{tilt:n?-.16:0});return}
  /* In flight: wing up, level, down, level. 6 dives with an open bill, 7 glides. */
  const up=f===6?.95:f===7?.35:[1,.25,-.75,-.1][f-2],r=f===6?.18:0,y=-13;const wing=(x,s,c)=>{g.save();g.translate(x,y-2);g.scale(1,-up);paper(g,PX);poly(g,[[5,0],[4,15],[-1,26*s],[-6,27*s],[-11,24*s],[-13,17],[-9,0]],c);flat(g);if(k==='pied')for(const[a,b]of[[-1,26],[-6,27],[-11,24]])limb(g,[[a-.6,b*s-1.6],[a+.4,b*s-6]],2.4,SNOW);else limb(g,[[3,13],[-11,15]],1.2,'#4a4656');g.restore()};
  g.save();g.translate(0,y);g.rotate(r);g.translate(0,-y);wing(3,.86,COAL);birdTail(g,B,-10,y+.6,.04,21);paper(g,PX);el(g,-1,y,12,6,-.04,INK);clipTo(g,()=>g.ellipse(-1,y,12,6,-.04,0,7),()=>el(g,-4,y+5,9,4,0,SNOW));paper(g,PX);limb(g,[[7,y-2],[14,y-4]],7,INK);billHead(g,B,17,y-5,{open:f===6});wing(-1,1,'#383543');g.restore()}

/* ---------- the White-handed Gibbon: cream fur, dark face ringed in white, arms longer than the rest of it, white hands ---------- */
function gibbon(g,f){g.scale(1.06,1.06);const C='#e2bd8a',D='#c0935c',W='#fffaf0',arm2=(p,w=3.4,c=C)=>{paper(g,PX);limb(g,p,w,c);const q=p[p.length-1];el(g,q[0],q[1],w*.72,w*.66,0,W);flat(g)},
  head=(x,y,o={})=>{g.save();g.translate(x,y);g.rotate(o.tilt||0);paper(g,PX);el(g,0,0,8.4,8.2,0,C);el(g,2,.6,6.4,6.6,0,W);flat(g);el(g,2.6,.8,4.9,5.1,0,'#3b3239');for(const s of[.6,5]){if(o.shut)limb(g,[[s-1.2,-.6],[s,.3],[s+1.2,-.6]],.9,W);else{el(g,s,-.4,1.3,1.5,0,'#c98a3a');el(g,s+.15,-.4,.8,1.05,0,'#120d10');el(g,s+.5,-.9,.4,.4,0,'#fff')}}
    if(o.sing){el(g,3.4,3.6,2.1,2.7,0,'#8a3038');el(g,3.4,4.8,1.2,1,0,'#e58a8a')}else limb(g,[[1.4,3.6],[3,4.2],[4.6,3.5]],.8,'#c9a9a0');g.restore()},
  body=(x,y,r=0)=>{paper(g,PX);el(g,x,y,6.6,9,r,C);clipTo(g,()=>g.ellipse(x,y,6.6,9,r,0,7),()=>el(g,x+3.4,y+2,4.4,6.6,r,'#f1d9b2'))};
  if(f<2||f===8){arm2([[-4,-15],[-14,-9],[-10,-1.4]],3.4,D);body(-.6,-10.5,.06);paper(g,PX);el(g,-1,-4,6.4,3.8,-.2,C);arm2([[2,-5],[9,-6.4],[9,-1.3]],3.6);
    arm2(f===8?[[3,-15],[12,-9],[3,-5]]:f?[[3,-15],[14,-12],[9,-20]]:[[3,-15],[15,-9],[12,-1.4]]);head(1.6,-24,{shut:f===8,tilt:f===1?-.1:0});return}
  if(f===6){arm2([[-4,-16],[-17,-22],[-14,-36]],3.4,D);body(-.4,-11,0);paper(g,PX);el(g,-1,-4,6.4,3.8,-.2,C);arm2([[2,-5],[9,-6.4],[9,-1.3]],3.6);head(1.4,-25,{sing:1,shut:1,tilt:-.38});arm2([[4,-16],[17,-20],[18,-34]]);return}
  if(f===7){arm2([[-6,-9],[-12,-6],[-17,-9]],3.4,D);arm2([[4,-17],[12,-30],[24,-36]],3.4,D);body(0,-14,.7);arm2([[-4,-8],[-7,-2],[-13,-1]],3.6);head(8,-23,{});arm2([[2,-18],[0,-32],[8,-42]]);return}
  /* Runs upright with its arms in the air */
  const q=[.6,.1,-.6,-.1][f-2],y=-13-(f%2);arm2([[-3,y-6],[-13,y-10],[-12-q*3,y-21]],3.4,D);arm2([[-1,y+6],[-1-q*6,-6],[-2-q*10,-1.4]],3.5,D);body(0,y,.1);arm2([[1,y+6],[2+q*6,-6],[2+q*10,-1.4]],3.6);head(2,y-14,{});arm2([[4,y-6],[14,y-11],[15+q*3,y-22]])}

/* ---------- their homes: a pebbly holt with a fish, and a hollow log ---------- */
function holt(g){paper(g,PX);el(g,0,0,16,6,0,'#7f8a90');for(const[x,y,w,h,c]of[[-11,-1,5.4,3.8,'#a9b2b6'],[-4,-3.6,5,3.4,'#97a1a6'],[4,-3.8,5.2,3.4,'#a9b2b6'],[11,-1,5.4,3.8,'#97a1a6']])el(g,x,y,w,h,0,c);flat(g);el(g,0,1.4,11.6,3.7,0,'#4aa3c9');el(g,-2,.6,7,1.7,0,'#8fd0e6');paper(g,PX);for(const[x,y,w,h,c]of[[-8,4.4,4.6,2.8,'#b9c1c4'],[1,5.4,4.8,2.7,'#a0a9ad'],[9,4.2,4.4,2.8,'#b9c1c4']])el(g,x,y,w,h,0,c)}
function hollow(g){paper(g,PX);poly(g,[[-14,-5],[13,-6],[15,4],[-12,6]],'#7d5a3a');flat(g);for(const y of[-2.4,1,4])limb(g,[[-11,y+.4],[3,y-.4],[12,y-.6]],1,'#5d4028');paper(g,PX);el(g,-13,.4,4.6,5.8,0,'#a57c52');flat(g);el(g,-13,.4,3,4,0,'#3a2718');paper(g,PX*.6);el(g,8,-6.4,4,2.2,-.2,'#6aa84a');el(g,12,-5.6,3.6,2,.3,'#86bd5c');el(g,3.4,-6.6,2,2,0,'#e2501e');el(g,.2,-6,1.8,1.8,0,'#f28a22')}

/* ---------- the Berembang: a mangrove with pencil roots standing in the mud, a leaning trunk, red brush flowers, fruit in green stars, and fireflies. Foot at 0,0. ---------- */
function berembang(g,a){const sway=y=>-y*.04*a,at=(x,y)=>[x+sway(y),y],B='#75655a',L='#9a897b',D='#53453c';
  paper(g,PX*.6);el(g,0,1,36,6.4,0,'#6d5640');flat(g);el(g,-6,0,24,3.4,0,'#8a7053');
  const pencil=(x,y,h)=>{paper(g,PX*.5);poly(g,[[x-1.7,y],[x-.4,y-h],[x+.5,y-h],[x+1.7,y]],'#8d7a68');flat(g);limb(g,[[x-.4,y-1],[x,y-h+2]],.7,'#b9a792')};
  for(const[x,y,h]of[[-31,0,9],[-25,-2,12],[-19,-1,8],[22,-2,11],[28,0,9],[33,1,7],[17,-3,8]])pencil(x,y,h);
  paper(g,PX);for(const[x,w]of[[-13,6],[13,6]])limb(g,[at(x<0?-4:3,-12),[x*.6,-4],[x,0]],w,B);
  paper(g,PX);g.fillStyle=B;g.beginPath();g.moveTo(-10,1);g.quadraticCurveTo(-4,-20,...at(-9,-46));g.lineTo(...at(4,-50));g.quadraticCurveTo(8,-22,10,1);g.fill();flat(g);limb(g,[[-4,-3],at(0,-22),at(-4,-45)],2,L);for(const[x,y]of[[-1,-12],[4,-16],[2,-30],[-3,-34]])limb(g,[at(x,y),at(x+1.4,y-7)],1.2,D);
  paper(g,PX);for(const[x,y,X,Y,w]of[[-7,-40,-46,-62,6],[-4,-44,-22,-84,6],[1,-46,14,-92,5.6],[2,-42,46,-70,6]])limb(g,[at(x,y),at((x+X)*.5,(y+Y)*.5-3),at(X,Y)],w,B);
  for(const[x,y,w,h,c]of[[-50,-62,18,12,'#2f6b4a'],[50,-68,19,12.5,'#2f6b4a'],[-26,-74,20,13,'#2f6b4a'],[26,-76,20,13,'#2f6b4a'],[0,-80,20,13,'#2f6b4a'],[-38,-78,18,11.5,'#3d8159'],[39,-83,18,11.5,'#3d8159'],[-14,-93,20,12.5,'#3d8159'],[17,-96,20,12.5,'#3d8159'],[2,-104,16,9.5,'#52986a']]){paper(g,PX);el(g,...at(x,y),w,h,0,c)}
  /* Thin twigs hang down at the rim */
  for(const[x,y,l]of[[-62,-56,15],[-52,-52,18],[-36,-62,14],[60,-62,16],[50,-57,18],[34,-64,13]]){const q=at(x,y);flat(g);limb(g,[q,[q[0]+1,q[1]+l]],1,D);for(let i=1;i<5;i++)for(const s of[-1,1]){paper(g,PX*.3);el(g,q[0]+s*2.6,q[1]+i*l/4.4,2.7,1.5,s*.5,i%2?'#6cb37c':'#52986a')}}
  flat(g);for(let i=0;i<30;i++){const u=((i*.618)%1)*2-1,x=u*56,y=-66-((i*.37)%1)*36*(1-Math.abs(u)*.6),q=at(x,y);for(const d of[-1,1])el(g,q[0]+d*2.7,q[1],3,1.6,d*.35,i%3?'#7cc08a':'#a3d8a4')}
  for(const[x,y]of[[-44,-70],[-18,-84],[10,-88],[36,-74],[24,-104],[-30,-92]]){const q=at(x,y);paper(g,PX*.4);for(let i=0;i<9;i++){const r=Math.PI+i*Math.PI/8;limb(g,[[q[0],q[1]+2],[q[0]+Math.cos(r)*5.6,q[1]+2+Math.sin(r)*6]],1.2,i%2?'#d8323c':'#ffd9d2')}flat(g);el(g,q[0],q[1]+2.4,2.3,1.8,0,'#8fbf5a')}
  for(const[x,y]of[[-54,-58],[-6,-74],[46,-60],[20,-82]]){const q=at(x,y);paper(g,PX*.4);for(let i=0;i<6;i++){const r=i*Math.PI/3;poly(g,[[q[0]+Math.cos(r-.4)*2.6,q[1]+Math.sin(r-.4)*2.4],[q[0]+Math.cos(r)*6.4,q[1]+Math.sin(r)*5.6],[q[0]+Math.cos(r+.4)*2.6,q[1]+Math.sin(r+.4)*2.4]],'#b6cf5a')}el(g,q[0],q[1],3.4,3.1,0,'#5c9a4e');flat(g);el(g,q[0],q[1],.7,.7,0,'#f1e6b0')}
  for(const[x,y]of[[-58,-70],[-33,-84],[-22,-66],[-4,-98],[6,-70],[30,-92],[44,-78],[57,-74],[-46,-48],[16,-112],[-12,-54],[40,-52]]){const q=at(x,y),r=1+a*.9;flat(g);g.globalAlpha=.32+.2*a;el(g,q[0],q[1],4.6*r,4.6*r,0,'#eaff7a');g.globalAlpha=1;el(g,q[0],q[1],1.5*r,1.5*r,0,'#fbffd0')}
}

/* ---------- the Sunda Pangolin: overlapping scales from brow to tail tip, a pale pointed face, big digging claws. It travels rolled up: frames 2-5 and 7 are a ball. ---------- */
const PLATE=['#8b7a5f','#a08e70','#756650'],HIDE='#e3bfa6';
/* Scales over whatever shape is clipped, in rows from the tail end to the head, each tip pointing back */
function scales(g,x0,x1,y0,y1,z=1){let n=0;for(let x=x0;x<=x1;x+=4.1*z,n++)for(let y=y0-(n%2)*2.3*z;y<=y1;y+=4.6*z){const c=PLATE[(n*2+Math.round(y))%3<0?1:Math.abs(n*2+Math.round(y/3))%3];g.fillStyle='#4f4435';g.beginPath();g.moveTo(x+3.4*z,y-2.8*z);g.quadraticCurveTo(x-1.8*z,y-2.6*z,x-3.2*z,y);g.quadraticCurveTo(x-1.8*z,y+2.6*z,x+3.4*z,y+2.8*z);g.fill();g.fillStyle=c;g.beginPath();g.moveTo(x+3.6*z,y-2.2*z);g.quadraticCurveTo(x-1.2*z,y-2*z,x-2.3*z,y);g.quadraticCurveTo(x-1.2*z,y+2*z,x+3.6*z,y+2.2*z);g.fill();limb(g,[[x-1*z,y],[x+2.6*z,y]],.6*z,'rgba(255,240,205,.35)')}}
function pangolin(g,f){g.scale(1.12,1.12);
  const face=(x,y,o={})=>{g.save();g.translate(x,y);g.rotate(o.tilt||0);paper(g,PX);g.fillStyle=HIDE;g.beginPath();g.moveTo(-5,-5.4);g.quadraticCurveTo(5,-6,14,1.4);g.quadraticCurveTo(15.6,3.6,13,4);g.quadraticCurveTo(4,6,-5,5.4);g.fill();flat(g);el(g,-3.4,.8,1.5,2.5,.2,'#c4937c');el(g,13.6,2.4,1.5,1.3,0,'#7d4e44');
    paper(g,PX);g.save();g.beginPath();g.moveTo(-9,-7);g.quadraticCurveTo(1,-8.4,7.4,-2.6);g.quadraticCurveTo(0,-2.6,-4,2);g.lineTo(-9,6);g.closePath();g.fillStyle=PLATE[0];g.fill();g.clip();flat(g);scales(g,-8,7,-8,4,.72);g.restore();flat(g);
    if(o.shut)limb(g,[[3,-.6],[4.6,.4],[6.2,-.2]],1,'#2b2018');else{el(g,4.6,-.4,1.7,1.8,0,'#1f1712');el(g,5.2,-1,.6,.6,0,'#fff')}
    if(o.lick)limb(g,[[13,3.6],[18,4.6],[22,3.4]],1.7,'#f08aa0');else limb(g,[[7,3.8],[10,4.2],[12.4,3.6]],.7,'#7d4e44');g.restore()},
  claw=(x,y)=>{for(const d of[0,1.7,3.4])limb(g,[[x+d,y-1],[x+d+2,y+.2]],1.1,'#f3e6cc')},
  leg=(x,y,X,c)=>{paper(g,PX);limb(g,[[x,y],[X,-2]],5,c);flat(g);claw(X,-1)};
  if(f>=2&&f<=5||f===7){const a=(f===7?.4:f-2)*Math.PI/2;g.translate(0,-11.6);g.rotate(a);paper(g,PX);el(g,0,0,12,11.6,0,PLATE[0]);clipTo(g,()=>g.ellipse(0,0,12,11.6,0,0,7),()=>{for(const[R,n]of[[11.4,15],[7.9,11],[4.4,7]])for(let i=0;i<n;i++){g.save();g.rotate(i*6.2832/n+R);g.translate(0,-R);g.rotate(Math.PI*.12);const z=.95;g.fillStyle='#4f4435';g.beginPath();g.moveTo(-3.4*z,3.6);g.quadraticCurveTo(-3*z,-2.6,3.6*z,-2.8);g.quadraticCurveTo(4*z,2,-3.4*z,3.6);g.fill();g.fillStyle=PLATE[(i+n)%3];g.beginPath();g.moveTo(-2.6*z,2.8);g.quadraticCurveTo(-2.2*z,-1.8,3*z,-2.1);g.quadraticCurveTo(3.2*z,1.6,-2.6*z,2.8);g.fill();g.restore()}});
    /* Tail tip tucked over the nose */
    paper(g,PX*.6);limb(g,[[10,-4],[7,3],[-1,3.4]],4.6,PLATE[1]);flat(g);for(const u of[0,.33,.66])limb(g,[[9.4-u*8,-1+u*5],[8-u*8,1.6+u*3]],1,'#4f4435');el(g,-1.6,1.4,2.6,2,.3,HIDE);return}
  if(f===8){paper(g,PX);g.save();g.beginPath();g.ellipse(-1,-8,13.5,8.4,0,0,7);g.fillStyle=PLATE[0];g.fill();g.clip();flat(g);scales(g,-14,14,-16,2);g.restore();face(9,-5.4,{shut:1,tilt:.3});paper(g,PX);g.save();limb(g,[[-13,-5],[-6,1],[8,-.6]],5,PLATE[1]);flat(g);for(let i=0;i<6;i++)limb(g,[[-9+i*2.9,-3.2+Math.min(i,3)*.7],[-10+i*2.9,.4+Math.min(i,3)*.3]],.9,'#4f4435');g.restore();return}
  /* On its hind legs, front paws held together, the thick tail stretched out behind to balance */
  const n=f===1?1:0,up=f===6?-1.5:0;paper(g,PX);g.save();g.beginPath();g.moveTo(-6,-15);g.quadraticCurveTo(-17,-11,-26,-3-n*2);g.quadraticCurveTo(-29,-.6-n*2,-25,-.4-n);g.quadraticCurveTo(-14,-1.6,-3,-3);g.closePath();g.fillStyle=PLATE[0];g.fill();g.clip();flat(g);scales(g,-28,0,-16,1,.9);g.restore();
  leg(-4,-6,-5,'#6a5b48');leg(5,-10,8+n,HIDE);paper(g,PX);el(g,3.4,-9.4+up,9,6.6,-.32,HIDE);
  paper(g,PX);g.save();g.beginPath();g.ellipse(-.4,-13+up,12.2,8.6,-.3,0,7);g.fillStyle=PLATE[0];g.fill();g.clip();flat(g);scales(g,-14,14,-24,-2);g.restore();
  leg(0,-6,1,'#8b7a5f');leg(9,-10,12-n*2,HIDE);face(13,-18+up+n*.8,{tilt:f===6?.16:n?.2:.05,lick:f===6})}
/* A termite mound, its larder */
function mound(g){paper(g,PX);g.fillStyle='#9c6a42';g.beginPath();g.moveTo(-15,4);g.quadraticCurveTo(-11,-3,-8,-7);g.quadraticCurveTo(-5,-15,-1,-8);g.quadraticCurveTo(3,-13,6,-6);g.quadraticCurveTo(12,-3,15,4);g.quadraticCurveTo(0,8,-15,4);g.fill();flat(g);limb(g,[[-10,2],[-6,-5],[-4,-9]],1.8,'#b98556');limb(g,[[4,1],[4,-5],[5,-5]],1.6,'#b98556');for(const[x,y,w]of[[-3,-2,1.9],[4,1.4,1.7],[-8,2.6,1.5],[9,1.6,1.3]])el(g,x,y,w,w*.85,0,'#4a2c1a');for(const[x,y]of[[-1,3.6],[12,4],[-12,4.6],[6,4.8]]){el(g,x,y,1.1,.8,0,'#f1dfb8');el(g,x+1.4,y,.7,.6,0,'#7a3d1c')}}

/* ---------- the Petai: feathery layers like a rain tree's but taller, twisted pods in hanging bunches, and flower heads like bulbs on long strings. Foot at 0,0. ---------- */
function petai(g,a){const sway=y=>-y*.05*a,at=(x,y)=>[x+sway(y),y],B='#97826c',L='#b7a48d';
  paper(g,PX);for(const[x,w]of[[-13,5],[13,5]])limb(g,[at(x<0?-3:3,-14),[x*.6,-4],[x,-.6]],w,B);
  paper(g,PX);poly(g,[[-7.4,0],at(-5,-20),at(-4.2,-74),at(4.2,-74),at(5,-20),[7.4,0]],B);flat(g);poly(g,[[-4.4,-1],at(-3,-22),at(-2.4,-72),at(-.4,-72),at(-.8,-22),[-1.4,-1]],L);for(const y of[-14,-30,-46,-60])limb(g,[at(1,y),at(4,y-1.6)],1,'#75624f');
  paper(g,PX);for(const[x,y,X,Y,w]of[[-2,-56,-42,-84,4.4],[2,-60,43,-86,4.4],[-1,-68,-24,-108,4],[1,-70,25,-110,4],[0,-70,0,-116,3.8]])limb(g,[at(x,y),at((x+X)*.55,(y+Y)*.5+4),at(X,Y)],w,B);
  /* The hanging things, half behind the leaves */
  const pods=(x,y,z,n)=>{const q=at(x,y);for(let i=0;i<n;i++){const d=(i-(n-1)/2)*5.6*z,l=27*z-Math.abs(d)*.5,X=q[0]+d*1.35+a*3,Y=q[1]+l;paper(g,PX*.6);limb(g,[[q[0]+d*.3,q[1]],[q[0]+d*1.5,q[1]+l*.5],[X,Y]],4.2*z,i%2?'#7cb52e':'#94cc3c');flat(g);for(let j=1;j<6;j++){const u=j/6,bx=(1-u)**2*(q[0]+d*.3)+2*u*(1-u)*(q[0]+d*1.5)+u*u*X,by=(1-u)**2*q[1]+2*u*(1-u)*(q[1]+l*.5)+u*u*Y;el(g,bx,by,1.75*z,1.5*z,0,i%2?'#a5d95a':'#c4ec78')}}},
  bulb=(x,y,l)=>{const q=at(x,y),X=q[0]+a*3,Y=q[1]+l;flat(g);limb(g,[q,[X,Y]],1.1,'#6d7a35');paper(g,PX*.5);el(g,X,Y+5.4,3.9,4.8,0,'#d99a35');flat(g);for(const[u,v]of[[-1.6,4],[1.4,4.4],[-.4,6.6],[1.8,7.4],[-2,7.6]])el(g,X+u,Y+v,.6,.6,0,'#fbe08a');el(g,X,Y+.6,3.5,1.7,0,'#fff8e6')};
  const pad=(x,y,w,h,c,v)=>{const q=at(x,y);paper(g,PX);g.fillStyle=c;g.beginPath();const n=Math.round(w/4);g.moveTo(q[0]-w,q[1]);g.quadraticCurveTo(q[0]-w*.6,q[1]-h*1.5,q[0],q[1]-h*1.5);g.quadraticCurveTo(q[0]+w*.6,q[1]-h*1.5,q[0]+w,q[1]);for(let i=0;i<n;i++){const u=q[0]+w-(i+.5)*2*w/n,e=q[0]+w-(i+1)*2*w/n;g.quadraticCurveTo(u,q[1]+h*(1.1-.5*Math.abs(u-q[0])/w),e,q[1]+h*.25*(1-Math.abs(e-q[0])/w))}g.fill();flat(g);
    /* Little feathers: a rib with leaflets */
    for(let i=0;i<n;i++){const u=((i+.5)/n*2-1),X=q[0]+u*w*.82,Y=q[1]-h*(.75-.5*u*u)+(i%2)*h*.4;limb(g,[[X-4.4,Y+1.4],[X,Y-.6],[X+4.4,Y+1.4]],.8,v);for(const d of[-3.2,-1.6,0,1.6,3.2])limb(g,[[X+d,Y],[X+d*1.12,Y+2.8]],.8,v)}};
  pad(-42,-80,25,9,'#4c8a35','#8cc75a');pad(43,-82,25,9,'#4c8a35','#8cc75a');pad(0,-88,30,10,'#4c8a35','#8cc75a');
  pods(-46,-76,1,3);pods(38,-78,1.04,4);pods(-14,-82,.96,3);bulb(-30,-77,21);bulb(57,-78,16);bulb(18,-80,26);bulb(-60,-76,13);
  pad(-24,-101,27,10,'#5a9c3e','#a5da6c');pad(26,-103,27,10,'#5a9c3e','#a5da6c');pad(1,-117,25,9.5,'#6bb04a','#bfe887')}

/* ---------- the Flame of the Forest: a grey trunk, a wide low umbrella more flower than leaf, long dark pods, petals on the ground. Foot at 0,0. ---------- */
function flame(g,a){const sway=y=>-y*.035*a,at=(x,y)=>[x+sway(y),y],B='#a08c7c',L='#c0ae9e';
  flat(g);for(const[x,y,c]of[[-30,0,'#e8391f'],[-22,4,'#ff7a2e'],[-14,2,'#e8391f'],[17,4,'#ff7a2e'],[25,1,'#e8391f'],[34,3,'#e8391f'],[8,5,'#ff5a2a'],[-38,3,'#ff5a2a']])el(g,x,y,2.7,1.5,x*.1,c);
  paper(g,PX);for(const[x,w]of[[-19,6],[19,6],[-9,6],[10,6]])limb(g,[at(x<0?-4:4,-13),[x*.6,-4],[x,-.6]],w,B);
  paper(g,PX);poly(g,[[-9.4,0],at(-6.4,-16),at(-6,-40),at(6,-40),at(6.4,-16),[9.4,0]],B);flat(g);poly(g,[[-5,-1],at(-3.8,-18),at(-3.4,-39),at(-.6,-39),at(-1,-18),[-1.6,-1]],L);
  paper(g,PX);for(const[x,y,X,Y,w]of[[-3,-36,-60,-72,5.6],[3,-36,61,-74,5.6],[-2,-38,-32,-84,5.2],[2,-38,33,-86,5.2],[0,-38,1,-90,5],[-24,-56,-44,-80,3.4],[25,-57,46,-82,3.4]])limb(g,[at(x,y),at((x+X)*.5+(X<0?-4:4),(y+Y)*.5+6),at(X,Y)],w,B);
  for(const[x,y,w,h]of[[-60,-74,22,9],[62,-76,22,9],[-32,-80,24,10],[33,-82,24,10],[0,-83,26,11]]){paper(g,PX);el(g,...at(x,y),w,h,0,'#467f35')}
  flat(g);for(let i=0;i<26;i++){const x=-76+i*6.1,q=at(x,-70+Math.abs(x)*.02-(i%3)*3);for(const d of[-1,1])limb(g,[q,[q[0]+d*3.6,q[1]+3]],1,'#86c25a')}
  for(const[x,y,l]of[[-52,-68,17],[-20,-72,18],[44,-70,18],[16,-73,15]]){const q=at(x,y);paper(g,PX*.5);limb(g,[q,[q[0]+4,q[1]+l*.5],[q[0]+1,q[1]+l]],3,'#5a3323')}
  for(const[x,y,w,h,c]of[[-62,-82,21,9,'#c92a1a'],[64,-84,21,9,'#c92a1a'],[-36,-90,25,11,'#d9331d'],[37,-92,25,11,'#d9331d'],[0,-94,28,12,'#d9331d'],[-50,-94,17,8,'#ec4a22'],[52,-96,17,8,'#ec4a22'],[-19,-103,23,9.5,'#ec4a22'],[21,-104,23,9.5,'#ec4a22']]){paper(g,PX);el(g,...at(x,y),w,h,0,c)}
  /* Single flowers: four red petals and one white, streaked one */
  for(let i=0;i<38;i++){const u=((i*.618)%1)*2-1,x=u*74,y=-77-((i*.37)%1)*36*(1-u*u*.6),q=at(x,y),z=i%3?1:1.25;paper(g,PX*.3);for(let j=0;j<5;j++){const d=j*1.257+i;el(g,q[0]+Math.cos(d)*2.9*z,q[1]+Math.sin(d)*2.5*z,2.3*z,1.6*z,d,j===i%5?'#ffe9d0':i%2?'#ff6a2e':'#ff8a3c')}flat(g);el(g,q[0],q[1],1*z,.9*z,0,'#ffd447')}
  for(const[x,y]of[[-70,-76],[-26,-84],[12,-86],[50,-84],[72,-80],[-46,-84],[30,-96],[-8,-108]]){const q=at(x,y);for(const d of[-1,1]){limb(g,[q,[q[0]+d*6,q[1]+1.6]],1,'#5f9c3f');for(let i=1;i<4;i++)limb(g,[[q[0]+d*i*2,q[1]-1.4],[q[0]+d*i*2,q[1]+2.8]],.9,'#7dba55')}}}

/* ---------- the Chengal: the giant of the forest. Buttresses, dark bark flaking off a pale trunk, a high dome of dark, drooping leaves, acorn-like seeds, and felled logs at its foot. Foot at 0,0. ---------- */
function log(g,x,y,z=1,r=0){g.save();g.translate(x,y);g.rotate(r);g.scale(z,z);paper(g,PX);g.fillStyle='#5d4335';g.beginPath();g.roundRect(-17,-5.4,33,10.8,3);g.fill();flat(g);for(const v of[-2.8,.4,3])limb(g,[[-13,v],[-2,v+.4],[11,v-.3]],.9,'#3d2b22');limb(g,[[-14,-4.2],[9,-4.2]],.9,'#8a6a56');paper(g,PX*.5);el(g,16,0,3.8,5.5,0,'#d9a765');flat(g);el(g,16,0,2.5,3.7,0,'#c08a48');el(g,16,0,1.2,1.8,0,'#e8c083');g.restore()}
function chengal(g,a){const sway=y=>-y*.045*a,at=(x,y)=>[x+sway(y),y],B='#5a463b',L='#8d7363',D='#382a23';
  /* Buttresses */
  for(const[x,h,c]of[[-25,30,'#4c3a31'],[25,28,'#4c3a31'],[-13,38,B],[14,36,B]]){paper(g,PX);g.fillStyle=c;g.beginPath();g.moveTo(x<0?-5:5,-h);g.quadraticCurveTo(x*.4,-8,x,.6);g.lineTo(x*.2,1.6);g.lineTo(0,-6);g.fill()}
  paper(g,PX);poly(g,[[-9.6,1],at(-7.4,-34),at(-6,-122),at(6,-122),at(7.4,-34),[9.6,1]],B);flat(g);poly(g,[[-5.6,-2],at(-4.6,-36),at(-3.8,-120),at(-1.4,-120),at(-1.8,-36),[-2.4,-2]],'#6f584b');
  /* Bark coming away in long flakes */
  for(const[x,y,h]of[[-3.4,-20,12],[3.2,-34,14],[-1.4,-52,13],[4,-66,12],[-4,-78,12],[1,-92,13],[4.2,-104,10],[-2.4,-108,9],[5,-14,11]]){const q=at(x,y);poly(g,[[q[0]-1.5,q[1]],[q[0]-1.1,q[1]-h],[q[0]+1.3,q[1]-h+1.6],[q[0]+1.8,q[1]+1]],L);limb(g,[[q[0]+1.8,q[1]+1],[q[0]+1.3,q[1]-h+2]],.9,D)}
  paper(g,PX);for(const[x,X,Y,w]of[[-2,-36,-134,5],[2,37,-136,5],[-1,-19,-152,4.6],[1,20,-154,4.6],[0,0,-160,4.4]])limb(g,[at(x,-108),at((x+X)*.5,-122),at(X,Y)],w,B);
  const drop=(x,y,z,c,v)=>{const q=at(x,y);for(const d of[-.75,.75,-.35,.35,0]){g.save();g.translate(...q);g.rotate(Math.PI/2-d);g.scale(z,z);paper(g,PX*.35);poly(g,[[0,-.8],[4,-2.9],[9,-2],[14,0],[9,2],[4,2.9],[0,.8]],c);flat(g);limb(g,[[1,0],[12,0]],.6,v);g.restore()}};
  for(const[x,y,w,h,c]of[[-40,-134,20,13,'#1f4a30'],[41,-136,20,13,'#1f4a30'],[-15,-137,22,13,'#1f4a30'],[17,-138,22,13,'#1f4a30'],[-27,-152,20,13,'#2a5e3b'],[29,-154,20,13,'#2a5e3b'],[0,-158,23,14,'#2a5e3b'],[-13,-169,17,10,'#367549'],[15,-170,17,10,'#367549']]){paper(g,PX);el(g,...at(x,y),w,h,0,c)}
  for(const[x,y,l]of[[-52,-133,0],[-40,-128,0],[-27,-131,0],[-10,-130,0],[6,-131,0],[23,-131,0],[38,-130,0],[52,-135,0],[-38,-148,1],[-20,-149,1],[-2,-149,1],[18,-151,1],[38,-151,1],[-20,-165,2],[-3,-167,2],[15,-168,2]])drop(x,y,l?.86:.95,['#2f6d43','#408654','#57a066'][l],l===2?'#9fd693':'#7dbb7c');
  for(const[x,y]of[[-46,-120],[-17,-121],[14,-122],[45,-122]]){const q=at(x,y);flat(g);limb(g,[[q[0],q[1]-6],q],1,D);paper(g,PX*.5);el(g,q[0],q[1]+3.2,2.7,4,0,'#8d9a3c');flat(g);el(g,q[0],q[1]+.4,3,1.8,0,'#5a3f28')}
  log(g,-24,3,.8,-.05);log(g,-13,5.4,.86,.04);if(a<.4)log(g,24,4,.86,.1);else if(a<.8)log(g,30,-26,1.05,-.6)}

/* ---------- The Clowder ---------- */
function den(g){paper(g,PX);poly(g,[[-44,-4],[-20,-13],[36,-12],[46,2],[14,12],[-34,10]],'#c79a63');flat(g);for(const[a,b]of[[[-30,-8],[-22,9]],[[12,-11],[18,11]]])limb(g,[a,b],.9,'#a87a45');
  paper(g,PX);poly(g,[[-16,-30],[18,-30],[20,-8],[-18,-8]],'#b98650');flat(g);poly(g,[[-13,-27],[15,-27],[16.4,-9],[-14.4,-9]],'#5a3d24');paper(g,PX);poly(g,[[-16,-30],[-27,-25],[-24,-19],[-16,-22]],'#d3a670');poly(g,[[18,-30],[28,-24],[25,-18],[18,-22]],'#d3a670');flat(g);
  paper(g,PX*.6);el(g,-2,7,7,2.8,0,'#d8352c');flat(g);el(g,-2,6,5.4,1.8,0,'#7a4a26')}
/* The family portrait, for buttons and cards: all nine close together in three rows, so that it fills a square */
function nine(g){[[-24,-40,1,2],[1,-45,-1,4],[25,-40,-1,3],[-37,-21,1,1],[-12,-24,1,7],[14,-23,-1,5],[38,-20,-1,8],[-17,0,1,6],[17,0,-1,9]].forEach(([x,y,m,n],i)=>{g.save();g.translate(x,y);g.scale(m,1);cat(g,'clan'+n,i===4||i===7?1:0);g.restore()})}

/* ---------- World 1, the Botanic Gardens ----------
   Shared: a round eye, and a bird's wing in flight that goes from up (1) to down (-1). */
const bead=(g,x,y,r,ring,shut,lid='#1f1712')=>{flat(g);if(shut){limb(g,[[x-r,y-.4],[x,y+r*.6],[x+r,y-.4]],Math.max(.8,r*.5),lid);return}if(ring)el(g,x,y,r*1.45,r*1.45,0,ring);el(g,x,y,r,r,0,'#1a1418');el(g,x+r*.35,y-r*.4,r*.35,r*.35,0,'#fff')};
const FLAP=[1,.25,-.75,-.1];
function wing(g,x,y,up,w,l,c,tips,band){g.save();g.translate(x,y);g.scale(1,-up);paper(g,PX);poly(g,[[w*.5,0],[w*.45,l*.55],[-w*.1,l],[-w*.55,l*.98],[-w*.95,l*.84],[-w,l*.5],[-w*.7,0]],c);flat(g);if(tips)poly(g,[[w*.2,l*.72],[-w*.1,l],[-w*.55,l*.98],[-w*.95,l*.84],[-w*.98,l*.62]],tips);if(band)poly(g,[[w*.36,l*.34],[w*.4,l*.62],[-w*.98,l*.56],[-w*.9,l*.28]],band);g.restore()}
const claws2=(g,x,y,c,w=1.3)=>{flat(g);limb(g,[[x,y-3.4],[x+.4,y-.6],[x+2.6,y-.4]],w,c);limb(g,[[x+.4,y-.6],[x-1.6,y-.3]],w,c)};

/* Plantain Squirrel: olive-brown and grizzled, a chestnut belly, a cream and a black stripe along its flank, a long bushy tail. It carries a nut. */
function squirrel(g,f){g.scale(1.02,1.02);const C='#8d7a55',D='#6d5c3e',B='#b5552b',W='#f0dfb8',K2='#2e2520',nut=(x,y)=>{paper(g,PX*.6);el(g,x,y,3.4,3.1,.1,'#a9683a');flat(g);el(g,x,y-2,3.5,1.7,.1,'#6b4226');el(g,x-1,y+.5,1,.7,0,'#d79a68')};
  const brush=p=>{for(const[w,c,o]of[[9.4,D,0],[6.4,C,0]]){paper(g,o===0&&c===D?PX:0);limb(g,p,w,c)}flat(g);const q=t=>{const n=p.length-1;return p.length===4?[0,1].map(i=>(1-t)**3*p[0][i]+3*t*(1-t)**2*p[1][i]+3*t*t*(1-t)*p[2][i]+t**3*p[3][i]):[0,1].map(i=>(1-t)**2*p[0][i]+2*t*(1-t)*p[1][i]+t*t*p[2][i])};for(let t=.12;t<1;t+=.13){const[x,y]=q(t),[X,Y]=q(Math.min(1,t+.05)),l=Math.hypot(X-x,Y-y)||1,ux=-(Y-y)/l,uy=(X-x)/l;limb(g,[[x+ux*3.6,y+uy*3.6],[x-(X-x)/l*1.6,y-(Y-y)/l*1.6],[x-ux*3.6,y-uy*3.6]],.9,t>.8?W:D)}};
  const head=(x,y,o={})=>{g.save();g.translate(x,y);g.rotate(o.tilt||0);paper(g,PX);el(g,-2.8,-5.2,2.3,2.7,-.2,D);el(g,0,0,7.2,5.9,.1,C);g.fillStyle=C;g.beginPath();g.moveTo(2,-4.6);g.quadraticCurveTo(10,-1.6,9.8,1.8);g.quadraticCurveTo(6,5.4,0,5);g.fill();el(g,1,-5.4,2.2,2.7,.2,D);flat(g);el(g,1.1,-5,1.2,1.6,.2,'#d8a98c');clipTo(g,()=>g.ellipse(3,2.8,7,3,.1,0,7),()=>el(g,3,4.6,7,2.6,0,B));el(g,9.4,1.2,1.2,1,0,'#2b2018');bead(g,3.6,-1,1.7,W,o.shut);for(const d of[0,1.3])limb(g,[[7.4,2.2+d],[12.6,1.4+d*1.8]],.4,'#fff');if(o.open)el(g,7,3.8,1.6,1.1,.2,'#7a2d2d');g.restore()};
  if(f<2||f===6){const n=f===1?1:0;brush([[-3,-3],[-19,-2],[-17-n,-28],[-7-n*2,-33]]);paper(g,PX);el(g,-1,-10,6.8,10.4,.1,C);clipTo(g,()=>g.ellipse(-1,-10,6.8,10.4,.1,0,7),()=>{el(g,4,-9,4.4,9,.06,B)});paper(g,PX);el(g,-1.6,-4.6,6,4.6,-.2,C);flat(g);limb(g,[[-4.6,-15],[-5.4,-9],[-4,-5]],1.5,K2);limb(g,[[-3,-15.4],[-3.6,-9.6],[-2.4,-5.4]],1.4,W);paper(g,PX*.6);el(g,3,-1.2,4,1.6,0,D);
    if(f===6){paper(g,PX*.6);limb(g,[[2,-15],[9,-14],[12,-8]],2.6,C);nut(13,-4);head(3,-21,{tilt:.34})}else{paper(g,PX*.6);limb(g,[[2,-14],[6,-10.6],[8.6,-13+n]],2.5,C);nut(9.4,-14+n);head(3,-23+n*.6,{tilt:n?.12:0});}return}
  if(f===8){brush([[-6,-3],[-20,2],[-14,-15],[3,-12]]);paper(g,PX);el(g,-1,-5.4,11,5.6,0,C);flat(g);limb(g,[[-8,-6],[0,-8],[7,-6]],1.4,W);head(8,-4.6,{shut:1,tilt:.2});return}
  const air=f===7,h=air?-14:[-8.6,-11.4,-9.6,-10.6][f-2],q=air?1.1:[1,.1,-.8,-.1][f-2];brush([[-9,h],[-20,h-3-(f%2)*3],[-34,h-2+(f%2)*4]]);
  const leg=(x,a,c)=>{paper(g,PX*.6);limb(g,[[x,h+2],[x+a*5,h*.4],[x+a*9,air?h*.4+2:-1.2]],2.8,c)};leg(-6,-q*.8,D);leg(7,q*.8,D);paper(g,PX);el(g,-.4,h,11.4,5.6,air?-.12:(f%2?-.05:.05),C);clipTo(g,()=>g.ellipse(-.4,h,11.4,5.6,0,0,7),()=>{el(g,0,h+5,11,2.7,0,B);limb(g,[[-11,h+1.8],[0,h+1.2],[11,h+.6]],1.4,K2);limb(g,[[-11,h+.3],[0,h-.3],[11,h-.9]],1.3,W)});leg(-7,-q,C);leg(6,q,C);head(12,h-4,{tilt:air?-.05:.05})}

/* Red Junglefowl: golden hackles, maroon back, a dark green sickle tail, red comb and wattles, the white ear patch of the wild bird, grey legs. */
function fowl(g,f){g.scale(1.06,1.06);const G='#e0872a',Y='#f5bf4a',M='#8f2f22',K2='#223a34',T='#2f6a58',L='#6f7480';
  const tl=(x,y,r)=>{g.save();g.translate(x,y);g.rotate(r);paper(g,PX);for(const[a,b,c,d,w,k]of[[-10,-14,-25,-5,4.4,K2],[-9,-19,-28,-15,4.8,T],[-6,-23,-25,-25,4.8,K2],[-3,-21,-16,-28,4.4,T]])limb(g,[[0,0],[a,b],[c,d]],w,k);flat(g);limb(g,[[-2,-2],[-10,-19],[-26,-15.4]],1,'#7fc4a6');limb(g,[[-2,-2],[-4,-20],[-15.4,-27]],1,'#7fc4a6');g.restore()};
  const head=(x,y,o={})=>{g.save();g.translate(x,y);g.rotate(o.tilt||0);paper(g,PX);g.fillStyle=G;g.beginPath();g.moveTo(-3.6,-3);g.quadraticCurveTo(-11,6,-12,14);g.lineTo(-8,12.4);g.lineTo(-6,16);g.lineTo(-3,13);g.lineTo(0,16.4);g.lineTo(2.4,12.6);g.lineTo(5,14);g.quadraticCurveTo(5,4,4,-1);g.fill();flat(g);for(const[a,b,c,d]of[[-3,2,-8,11],[-1,3,-4.6,12],[1.4,3,-.4,12.6],[3,3,2.8,11]])limb(g,[[a,b],[c,d]],1.3,Y);
    paper(g,PX);g.fillStyle='#e2352b';g.beginPath();g.moveTo(-5,-3);g.lineTo(-7,-8.6);g.lineTo(-3,-7);g.lineTo(-2.2,-11.6);g.lineTo(.8,-7.8);g.lineTo(3,-11);g.lineTo(4,-6.6);g.lineTo(6.6,-7);g.lineTo(5,-1);g.fill();el(g,3.6,6,2.1,3.4,-.1,'#d32a26');el(g,0,0,5.6,5,0,'#e2453a');if(o.crow){g.save();g.rotate(-.24);poly(g,[[4,-1.6],[11.4,-1.2],[4.4,1]],'#d9b36a');g.restore();g.save();g.rotate(.4);poly(g,[[4,-1],[10.4,.6],[4,1.4]],'#b98f4c');g.restore()}else poly(g,[[4.4,-1.8],[11,1],[4.4,2.2]],'#d9b36a');flat(g);el(g,-2.6,2.2,1.9,1.6,.2,'#fff6ea');bead(g,1.4,-1,1.35,'#f0a02c',o.shut,'#fff');g.restore()};
  const body=(y,r=0)=>{paper(g,PX);el(g,0,y,11,7.8,-.12+r,K2);clipTo(g,()=>g.ellipse(0,y,11,7.8,-.12+r,0,7),()=>{el(g,-3,y-5,10,5.4,-.1,M);el(g,3,y+5,8,3,0,'#1a2b28')})};
  const leg=(x,y,X,c=L)=>{paper(g,PX*.6);limb(g,[[x,y],[(x+X)/2+1.4,y*.5],[X,-1]],1.9,c);claws2(g,X,0,c,1.5);limb(g,[[X-.4,-4],[X-3,-5]],1.1,'#d9cfc0')};
  if(f===8){tl(-8,-7,.24);body(-7);paper(g,PX);el(g,-2,-7.4,7.6,4.6,.1,'#b04a24');head(8,-17,{shut:1,tilt:.12});return}
  if(f===7||f===6){tl(-8,-19,-.36);for(const[x,X]of[[-2,8],[3,14]]){paper(g,PX*.6);limb(g,[[x,-15],[x+6,-10],[X,-13]],2,L);flat(g);for(const a of[-2,0,2])limb(g,[[X,-13],[X+3.4,-13+a]],1.2,L);limb(g,[[X-3,-12],[X-2,-8.6]],1.2,'#f2e6cf')}wing(g,-1,-22,.95,11,20,M,K2);body(-19,-.3);head(9,-30,{tilt:-.12});wing(g,-3,-21,f===7?.75:1.05,12,21,'#b04a24',K2,T);return}
  const run=f>1,q=run?[1,.2,-1,-.2][f-2]:0,b=run?f%2:0;tl(-8,-17-b,run?-.12:f===1?.06:0);leg(-1,-10,-1-q*8);leg(3,-10,3+q*8);body(-15-b);paper(g,PX);el(g,-3,-15.6-b,7.4,5,.1,'#b04a24');flat(g);limb(g,[[-9,-12.6-b],[-4,-11.4-b],[2,-13-b]],1.5,T);
  head(run?11:8,-29-b+(f===1?.6:0),f===1?{crow:1,tilt:-.3}:{tilt:run?.16:0})}

/* A snake's body along p(u), u from the tail (0) to the head (1), w(u) thick, painted by coat(u, index) */
function serpent(g,p,w,coat,n=60){paper(g,PX);g.lineCap='round';const S=[];for(let i=0;i<=n;i++)S.push(p(i/n));const line=(k,c)=>{for(let i=0;i<n;i++){g.strokeStyle=typeof c==='function'?c(i/n,i):c;g.lineWidth=Math.max(.5,w(i/n)*k);g.beginPath();g.moveTo(...S[i]);g.lineTo(...S[i+1]);g.stroke()}};line(1,coat);flat(g);line(1,coat);return S}
const curve=pts=>u=>{const n=pts.length-1,x=Math.min(n-1e-6,u*n),i=x|0,t=x-i,P=k=>pts[Math.max(0,Math.min(n,k))],a=P(i-1),b=P(i),c=P(i+1),d=P(i+2);return[0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t))};
/* Oriental Whip Snake: pencil-thin and leaf green with a yellow line along its side, and a long pointed snout. */
function whip(g,f){g.scale(1.12,1.12);const C='#5cb52c',D='#3f8a1f',Y='#e9f08a';
  const go=pts=>{const p=curve(pts),w=u=>1+Math.min(1,u*3)*3.5*(u>.94?.85:1);serpent(g,p,w,()=>C);const S=[];for(let i=0;i<=50;i++)S.push(p(i/50));limb(g,S.map(([x,y])=>[x,y+1.5]),.8,Y);limb(g,S.slice(6).map(([x,y])=>[x,y-1.2]),.7,D)};
  const head=(x,y,r,o={})=>{g.save();g.translate(x,y);g.rotate(r);if(o.open){g.save();g.rotate(.42);paper(g,PX);g.fillStyle='#bfe37a';g.beginPath();g.moveTo(-1,-1);g.lineTo(11,.2);g.quadraticCurveTo(9,2.6,-2,2.4);g.fill();g.restore();flat(g);poly(g,[[1,0],[10,0],[9,3.4]],'#5a4a72')}
    paper(g,PX);g.fillStyle=C;g.beginPath();g.moveTo(-5,-1.8);g.quadraticCurveTo(0,-5.6,6,-2.8);g.quadraticCurveTo(15,-.9,15.4,.4);g.quadraticCurveTo(9,2.7,2,3);g.quadraticCurveTo(-3,3,-5,1.8);g.fill();flat(g);limb(g,[[-3,1.6],[4,1.5],[13.6,.9]],.9,Y);limb(g,[[6.6,-1.2],[13,-.2]],.7,D);if(o.shut)bead(g,2.6,-1.2,1.6,0,1);else{el(g,2.6,-1.3,2.1,1.8,0,'#f6d95a');el(g,2.8,-1.3,1.7,.6,0,'#1a1418');el(g,3.3,-1.9,.5,.4,0,'#fff')}if(o.lick){limb(g,[[15,.6],[19,.4]],.8,'#e8788c');limb(g,[[19,.4],[21,-.8]],.6,'#e8788c');limb(g,[[19,.4],[21,1.4]],.6,'#e8788c')}g.restore()};
  if(f<2){const n=f?1.6:0;go([[-20,-3],[-9,0],[9,-1.6],[15,-5],[4,-8],[-11,-6.6],[-9,-12],[2,-13],[5,-19],[0,-25],[3+n,-30]]);head(5+n,-31,.04,{lick:f===1});return}
  if(f===8){go([[-15,-1],[0,1],[13,-2],[9,-7],[-6,-8],[-10,-4],[0,-3],[6,-6],[-1,-10]]);head(2,-11,.1,{shut:1});return}
  if(f>5){go([[-27,-2],[-19,-5],[-13,0],[-6,-7],[2,-12],[11,-14],[20,-13]]);head(22,-13,.05,{open:f===6});return}
  const q=(f-2)*Math.PI/2;go(Array.from({length:9},(_,i)=>[-26+i*5.6,-3.4-3.4*Math.sin(i*1.25-q)-(i>6?(i-6)*3:0)]));head(21,-10.4-3*Math.sin(9-q)*.3,.05)}
/* Reticulated Python: heavy, tan, with a black net edged in yellow and white spots down the sides, an arrow line through an orange eye. Frame 8 has just eaten. */
function python(g,f){g.scale(1.6,1.6);const T='#c49a58',N='#2a2320',Y='#e8bb3c',W='#f5ead0';
  const go=(pts,o={})=>{const p=curve(pts),w=u=>1.6+Math.min(1,u*2.4)*8.4*(u>.9?1-(u-.9)*3.4:1)+(o.fed?8.5*Math.exp(-(((u-o.fed)/.06)**2)):0);serpent(g,p,w,()=>T,80);const n=o.n||17;
    for(let i=1;i<n;i++){const u=i/n,[x,y]=p(u),[X,Y2]=p(Math.min(1,u+.012)),r=Math.atan2(Y2-y,X-x),z=w(u)/10;g.save();g.translate(x,y);g.rotate(r);g.scale(z,z);poly(g,[[-3.9,0],[0,-4.9],[3.9,0],[0,4.9]],N);poly(g,[[-2.7,0],[0,-3.5],[2.7,0],[0,3.5]],Y);poly(g,[[-1.9,0],[0,-2.5],[1.9,0],[0,2.5]],'#a87c44');el(g,3.9,3.3,1.05,.9,0,W);el(g,3.9,-3.3,1.05,.9,0,W);g.restore()}};
  const head=(x,y,r,o={})=>{g.save();g.translate(x,y);g.rotate(r);const jaw=o.open?.62:0;g.save();g.rotate(jaw);paper(g,PX);g.fillStyle=W;g.beginPath();g.moveTo(-5,0);g.quadraticCurveTo(-1,5.6,7,5);g.quadraticCurveTo(14,4.4,14.6,1.6);g.lineTo(-4,-.6);g.fill();g.restore();if(o.open){flat(g);g.fillStyle='#b8434e';g.beginPath();g.moveTo(-2,-1);g.lineTo(12.6,-1.8);g.lineTo(11,8);g.quadraticCurveTo(3,6,-2,2);g.fill();el(g,3.4,1.6,4,2.2,.4,'#8c2c3a');for(const a of[6.6,9.4,12])poly(g,[[a,-1.6],[a+1.4,-1.7],[a+.5,1.4]],'#fff')}
    paper(g,PX);g.fillStyle='#d3a75f';g.beginPath();g.moveTo(-7,-2.6);g.quadraticCurveTo(-3,-7.6,5,-6);g.quadraticCurveTo(14.4,-4.2,15.4,-.4);g.quadraticCurveTo(15,1.8,9,1.8);g.quadraticCurveTo(0,2.8,-6.4,2.2);g.fill();flat(g);limb(g,[[-5,-5],[5,-5.2]],.9,N);limb(g,[[-6.4,.8],[-1,-1.2],[4,-2.2]],1.4,N);if(o.shut)bead(g,5.4,-2.5,1.9,0,1);else{el(g,5.4,-2.6,2.2,2.1,0,'#f08a24');el(g,5.6,-2.6,.75,1.9,0,'#1a1418');el(g,6.2,-3.3,.5,.5,0,'#fff')}el(g,13,-1.6,.7,.6,0,N);for(const a of[8.4,10.6])el(g,a,.6,.7,.5,0,'#8a6a3a');if(o.lick){limb(g,[[15,.6],[20,1]],1,'#3a2c3c');limb(g,[[20,1],[22.4,-.4]],.7,'#3a2c3c');limb(g,[[20,1],[22.4,2.4]],.7,'#3a2c3c')}g.restore()};
  if(f>8)return head(-4,0,0,f===10?{lick:1}:f===11?{open:1}:{});
  if(f<2||f===8){const n=f===1?1.6:0,s=f===8;/* three stacked coils */
    go([[-24,-1.4],[-10,1],[10,1],[20,-4],[10,-9],[-8,-9.4],[-17,-6.4],[-10,-3]].map(([x,y])=>[x,y-1]),{n:12,fed:s?.62:0});go([[-10,-4],[4,-3.6],[13,-8],[6,-13.6],[-6,-14],[-10,-10],[-2,-9]],{n:8});
    if(s){go([[-6,-12],[2,-13],[7,-14.4]],{n:4});head(9,-15,.1,{shut:1})}else{go([[-5,-11],[5,-12],[7,-18],[0,-24],[4+n,-30]],{n:7});head(6+n,-31,.05,{lick:f===1})}return}
  if(f>5){go([[-38,-2],[-28,-6],[-20,-2],[-10,-3],[-6,-11],[4,-17],[15,-17]],{n:17});head(18,-17,-.14,{open:1});return}
  const q=(f-2)*Math.PI/2;go(Array.from({length:10},(_,i)=>[-38+i*7,-6.4-4.4*Math.sin(i*1.15-q)*(i>7?.4:1)-(i>7?(i-7)*2.6:0)]),{n:19});head(28,-12.6,.04,{lick:f===3})}

/* A small bird in flight or perched. Olive-backed Sunbird: olive above, yellow below, a dark blue throat, a thin curved bill. */
function sunbird(g,f){g.scale(.92,.92);const O='#8d8f3e',Y='#ffcf2e',B='#22315e',S='#4a6bd0';
  const head=(x,y,o={})=>{g.save();g.translate(x,y);g.rotate(o.tilt||0);paper(g,PX);flat(g);limb(g,[[4,0],[13,-.6],[18.6,4.4]],1.7,'#2a2630');paper(g,PX);el(g,0,0,6.8,6.4,0,O);clipTo(g,()=>g.ellipse(0,0,6.8,6.4,0,0,7),()=>{el(g,3.4,4.4,6.6,5.6,.2,B);el(g,3.4,3.4,3,1.7,.2,S);el(g,5,-2.6,3,2,.2,B)});bead(g,2,-1,1.6,0,o.shut,'#fff');g.restore()};
  const tl=(x,y,r)=>{g.save();g.translate(x,y);g.rotate(r);paper(g,PX);poly(g,[[0,-2],[-11,-3.4],[-12,2.4],[0,2]],'#2c3044');flat(g);el(g,-11,1.4,1.6,1,0,'#fff');g.restore()};
  if(f<2||f===8){tl(-5,-6,-.55+(f===1?.1:0));for(const x of[-1,2.4])claws2(g,x,0,'#3a3340',1.1);paper(g,PX);el(g,0,-9.6,6.6,8,.3,Y);clipTo(g,()=>g.ellipse(0,-9.6,6.6,8,.3,0,7),()=>{el(g,4,-15,6,4.6,0,B);el(g,3.4,-10.8,4,1.1,0,'#d85a2a')});paper(g,PX);el(g,-3.2,-9.6,4.2,7.4,.42,O);flat(g);limb(g,[[-5.6,-9],[-6,-4]],1,'#6f7030');head(3,-19+(f===1?.5:0),{shut:f===8,tilt:f===8?.3:f===1?-.24:0});return}
  const up=f===6?.7:f===7?.3:FLAP[f-2],y=-9;g.save();g.translate(0,y);g.rotate(f===6?.26:-.3);g.translate(0,-y);wing(g,2,y-2,up*.9,8,16,'#6f7030');tl(-7,y+1,-.1);paper(g,PX);el(g,-.6,y,9,5.4,-.06,Y);clipTo(g,()=>g.ellipse(-.6,y,9,5.4,-.06,0,7),()=>{el(g,-2,y-4.4,9,3.6,0,O);el(g,7,y,5,5,0,B)});head(9,y-4);wing(g,-1,y-2,up,9,17,O,'#5d5e2a');g.restore()}
/* White-throated Kingfisher: chocolate head and belly, a white bib, turquoise back and wings, a huge red bill. Frame 7 is the dive. */
function kingfisher(g,f){g.scale(1.12,1.12);const C='#7c3a22',W='#fffaf0',T='#22a8d8',L='#6fd0ec',R='#e2392b',K2='#2a2430';
  const head=(x,y,o={})=>{g.save();g.translate(x,y);g.rotate(o.tilt||0);paper(g,PX);if(o.open){g.save();g.rotate(.26);poly(g,[[4,.6],[21,1.6],[4,4]],'#c42b22');g.restore()}poly(g,[[4,-3.6],[24,.8],[4,3.8]],R);flat(g);limb(g,[[5,.8],[21,.9]],.7,'#a82018');paper(g,PX);el(g,0,-.4,8.2,7.4,0,C);bead(g,2.6,-1.6,1.9,'#4a2014',o.shut,'#fff');g.restore()};
  const tl=(x,y,r)=>{g.save();g.translate(x,y);g.rotate(r);paper(g,PX);poly(g,[[0,-2.6],[-14,-3],[-14.6,2.4],[0,2.6]],T);flat(g);limb(g,[[-2,0],[-13,-.2]],.9,'#1580ac');g.restore()};
  if(f<2||f===8){tl(-5,-6,-.72+(f===1?.12:0));for(const x of[-1,2.4])claws2(g,x,0,'#c8402e',1.4);paper(g,PX);el(g,0,-11,7.4,9.6,.24,C);clipTo(g,()=>g.ellipse(0,-11,7.4,9.6,.24,0,7),()=>el(g,5.6,-15,5.4,6.6,.1,W));paper(g,PX);el(g,-3.4,-10.8,4.6,8.8,.36,T);flat(g);el(g,-2.6,-16.4,3.6,2.8,.4,C);limb(g,[[-6,-9],[-6.6,-4.4]],1.6,K2);limb(g,[[-3,-12],[-4.6,-6]],.9,L);head(3,-24+(f===1?.6:0),{shut:f===8,tilt:f===8?.24:f===1?.14:.04});return}
  if(f===7){g.save();g.translate(0,-14);g.rotate(1.02);tl(-11,0,0);paper(g,PX);el(g,-2,0,13,6,0,C);clipTo(g,()=>g.ellipse(-2,0,13,6,0,0,7),()=>{el(g,5,4,7,4,0,W)});paper(g,PX);poly(g,[[5,-5],[-12,-7],[-22,-2],[-8,3],[4,1]],T);flat(g);poly(g,[[-12,-7],[-22,-2],[-12,1]],K2);limb(g,[[2,-2],[-10,-3]],1.2,L);head(13,0);g.restore();return}
  const up=f===6?.9:FLAP[f-2],y=-13;wing(g,3,y-2,up*.9,9,20,'#1580ac',K2);tl(-9,y,.04);paper(g,PX);el(g,-1,y,11.4,6.6,-.08,C);clipTo(g,()=>g.ellipse(-1,y,11.4,6.6,-.08,0,7),()=>{el(g,6,y+4,6,5,0,W);el(g,-4,y-5.4,9,3.6,0,T)});head(12,y-4,{open:f===6,tilt:f===6?.2:0});wing(g,-1,y-2,up,10,21,T,K2,W)}
/* Sunda Scops Owl: small, brown and speckled, a pale collar, ear tufts, great dark orange eyes. */
function owl(g,f){g.scale(1.06,1.06);const C='#9a7450',D='#5f4530',P='#dcc09a',spots=(n,x,y,w,h)=>{for(let i=0;i<n;i++){const u=((i*.618)%1)*2-1,v=((i*.37)%1)*2-1;limb(g,[[x+u*w,y+v*h-1],[x+u*w+.3,y+v*h+1]],1,i%3?D:'#f2e2c4')}};
  const face=(x,y,o={})=>{g.save();g.translate(x,y);g.rotate(o.tilt||0);paper(g,PX);for(const s of[-1,1])poly(g,[[s*3,-6],[s*9.4,-13.6],[s*10,-3]],D);flat(g);for(const s of[-1,1])poly(g,[[s*5,-6.6],[s*8.8,-11.6],[s*9,-5]],C);paper(g,PX);el(g,0,0,11.2,9.2,0,C);clipTo(g,()=>g.ellipse(0,0,11.2,9.2,0,0,7),()=>{el(g,0,9.6,11,3.6,0,P);poly(g,[[-3,-10],[3,-10],[.8,-1],[-.8,-1]],P);spots(12,0,-6,9,2)});flat(g);for(const s of[-1,1]){el(g,s*4.8,.6,5,5.2,0,D);el(g,s*4.8,.6,4.3,4.5,0,P);if(o.shut)limb(g,[[s*4.8-2.8,0],[s*4.8,2],[s*4.8+2.8,0]],1.2,'#1f1712');else{el(g,s*4.8,.6,3.6,3.7,0,'#e0762a');el(g,s*4.8,.6,2.5,2.6,0,'#1a1418');el(g,s*4.8+1,-.5,.9,.9,0,'#fff')}}poly(g,[[-1.6,2.6],[1.6,2.6],[.2,6.4]],'#8b8274');g.restore()};
  if(f<2||f===8){paper(g,PX);poly(g,[[-6,-5],[-9,2],[-4,1.4]],D);for(const x of[-2.6,2.6])claws2(g,x,0,'#c9a27a',1.4);paper(g,PX);el(g,0,-11,8.6,10.8,0,P);clipTo(g,()=>g.ellipse(0,-11,8.6,10.8,0,0,7),()=>spots(26,0,-9,7,8));paper(g,PX);el(g,-6.6,-11,3.8,9.4,.14,C);el(g,6.6,-11,3.8,9.4,-.14,C);flat(g);spots(6,-6.6,-10,2,7);spots(6,6.6,-10,2,7);face(0,-24,{shut:f===8,tilt:f===1?.32:0});return}
  /* Flies at you, wings out to both sides */
  const up=f===6?.8:f===7?.5:FLAP[f-2],y=-16;for(const s of[-1,1]){g.save();g.scale(s,1);g.translate(5,y-4);g.rotate(-up*.62);paper(g,PX);g.fillStyle=D;g.beginPath();g.moveTo(0,-3);g.quadraticCurveTo(13,-9,27,-2);for(const[a,b]of[[25,3],[21,2],[18,7],[14,5],[10,9],[0,7]])g.lineTo(a,b);g.fill();flat(g);g.fillStyle=C;g.beginPath();g.moveTo(0,-2);g.quadraticCurveTo(12,-7.4,22,-2);g.quadraticCurveTo(12,3,0,4);g.fill();for(const a of[6,11,16])limb(g,[[a,-3.6],[a+.6,1]],1.1,P);g.restore()}
  if(f>5)for(const s of[-1,1]){paper(g,PX*.6);limb(g,[[s*3,y+7],[s*5,y+12]],2.4,P);flat(g);for(const a of[-2.4,0,2.4])limb(g,[[s*5,y+12],[s*5+a,y+15.4]],1.3,'#3a3036')}
  paper(g,PX);el(g,0,y+1,7.6,9,0,P);clipTo(g,()=>g.ellipse(0,y+1,7.6,9,0,0,7),()=>spots(20,0,y+3,6,6));face(0,y-9,{tilt:0})}

/* Lizards. Changeable Lizard: tan, the head and shoulders turn orange-red, a comb of spines, a very long thin tail. Water Monitor: dark, rows of yellow rings, a long neck and a blue forked tongue; frame 6 swings its tail. */
const LIZARDS={calotes:{z:.92,coat:'#c39a6a',dark:'#8a6238',belly:'#f3dfb8',head:'#f0592c',neck:5.4,crest:1},monitor:{z:1.42,coat:'#4b4a44',dark:'#2f2e2c',belly:'#e6d9a4',head:'#55534b',neck:9,rings:'#f0cf5a'}};
function lizard(g,k,f){const L=LIZARDS[k],M=k==='monitor';g.scale(L.z,L.z);const st=f===6,run=f>1&&f<6,q=run?[1,.2,-1,-.2][f-2]:f===7?1:.25,y=f===8?-4.6:run||f===7?-9:-8.4,n=f===1?1:0,up=run||f===7||f===8?0:M?4:6;
  const tail=p=>{paper(g,PX);const c=curve(p);for(let i=0;i<40;i++){const u=i/40,w=(M?8.4:5.6)*(1-u)**(M?.8:1.1)+1,a=c(u),b=c(u+1/40);g.lineCap='round';g.lineWidth=w;g.strokeStyle=L.coat;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}flat(g);for(let i=0;i<40;i++){const u=i/40,w=(M?8.4:5.6)*(1-u)**(M?.8:1.1)+1,a=c(u),b=c(u+1/40);g.lineWidth=w;g.lineCap='round';g.strokeStyle=(M?i%5===2:i%6<2)?(M?L.rings:L.dark):L.coat;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}};
  const wag=run?Math.sin(f*Math.PI/2)*4:n*2;if(st&&M)tail([[-9,y],[-20,y-9],[-14,y-24],[6,y-29],[27,y-23]]);else tail(M?[[-9,y],[-21,y+3],[-32,-2-wag],[-42,-3+wag]]:[[-9,y],[-20,y-1],[-32,y+2+wag],[-46,y-3-wag]]);
  const leg=(x,a,c)=>{paper(g,PX*.7);const X=x+a*6,Y=f===8?-1:-1;limb(g,[[x,y+1],[x+(a>0?4:-4)*1.1,y*.55],[X,Y]],M?4:2.8,c);flat(g);for(const d of[-1.6,.4,2.4])limb(g,[[X,Y],[X+d+1.4,Y+1]],1,M?'#d9cfa0':L.dark)};
  leg(-6,-q*.8,L.dark);leg(7,q*.8,L.dark);paper(g,PX);el(g,0,y,12,M?6.4:5,-up*.02,L.coat);clipTo(g,()=>g.ellipse(0,y,12,M?6.4:5,-up*.02,0,7),()=>{el(g,1,y+(M?6:4.6),12,2.8,0,L.belly);if(M)for(const v of[-3.4,.4])for(let i=-3;i<4;i++){const x=i*3.7+(v>0?1.6:0);el(g,x,y+v,1.6,1.3,0,L.rings);el(g,x,y+v,.7,.55,0,L.coat)}else{el(g,10,y-1,8,6,0,L.head);for(let i=-3;i<2;i++)limb(g,[[i*4-1,y-5],[i*4,y+1]],1.4,L.dark)}});
  /* Neck and head */
  const hx=M?21+(run?1:0):15,hy=y-(M?5:4)-up-n*(M?1.4:2.4),hc=L.head;paper(g,PX);limb(g,[[8,y-.6],[(8+hx)/2+1,y-2-up*.3],[hx-3,hy+1]],M?7.6:7,M?L.coat:hc);if(!M){flat(g);limb(g,[[9,y+2],[hx-4,hy+4]],2.4,'#ff9a5c')}if(M){flat(g);limb(g,[[8,y+3],[(8+hx)/2+2,y+1.4-up*.3],[hx-2,hy+3.4]],2.4,L.belly);for(const u of[.3,.6])el(g,8+(hx-11)*u,y-2-(up+2)*u,1.4,1.2,0,L.rings)}
  if(L.crest){flat(g);for(let i=0;i<9;i++){const u=i/8,x=hx+1-u*20,Y=(hx+1-x<8?hy-4.6:y-4.6-(1-Math.min(1,(hx+1-x-8)/6))*(y-hy)*.6);poly(g,[[x+1.4,Y+1.4],[x-2.4,Y-4.6+u*2],[x-1.6,Y+1.4]],i<4?'#c93a1c':L.dark)}}
  g.save();g.translate(hx,hy);g.rotate(st&&!M?-.1:f===8?.1:M?.04:-.04);const open=st&&!M||f===7;if(open){g.save();g.rotate(.4);paper(g,PX);g.fillStyle=L.belly;g.beginPath();g.moveTo(-3,0);g.lineTo(M?14:9.4,.4);g.quadraticCurveTo(7,3.4,-3,3);g.fill();g.restore();flat(g);poly(g,[[0,0],[M?12:8,-.4],[M?10:7,3.4]],'#b8434e')}
  paper(g,PX);g.fillStyle=hc;g.beginPath();g.moveTo(-5,-2);g.quadraticCurveTo(-1,-(M?5.4:6.4),4,-(M?4:5));g.quadraticCurveTo(M?15:10,-(M?2.6:2),M?16.4:11,.6);g.quadraticCurveTo(M?13:8,2.8,3,3);g.quadraticCurveTo(-3,4.4,-5,3);g.fill();flat(g);limb(g,[[1,1.4],[M?14.6:9.6,.9]],.8,M?L.belly:'#8a2412');bead(g,2.8,-1.9,M?1.6:1.8,M?'#d9a23a':'#ffe2a0',f===8);if(M){el(g,13.6,-1,.9,.6,0,L.dark);limb(g,[[-3,-1.4],[-1,-1.2]],1.2,L.rings);if(n||f===3||f===5){limb(g,[[15.6,1],[22,1.6]],1.1,'#6a5fa8');limb(g,[[22,1.6],[25.4,-.2]],.8,'#6a5fa8');limb(g,[[22,1.6],[25.4,3.6]],.8,'#6a5fa8')}}else{el(g,-2.6,.6,1.2,1.5,0,'#8a2412');for(const a of[-.5,0,.5])limb(g,[[4+Math.cos(a)*3,-1.9+Math.sin(a)*3],[4+Math.cos(a)*5,-1.9+Math.sin(a)*5]],.6,'#5a1c10')}g.restore();
  leg(-8,-q,L.coat);leg(6,q,M?L.coat:'#d9733e')}

/* Common Palm Civet: long, grey-black, three broken stripes on the back, a dark mask between white patches, a long dark tail. */
function civet(g,f){g.scale(1.14,1.14);const C='#857a70',D='#2e2a2c',W='#efe9de';
  const head=(x,y,o={})=>{g.save();g.translate(x,y);g.rotate(o.tilt||0);paper(g,PX);for(const s of[-4.4,3.4])el(g,s,-6.4,2.9,3.3,s*.05,D);flat(g);for(const s of[-4.2,3.2])el(g,s,-6,1.5,1.9,s*.05,'#b89a8a');paper(g,PX);el(g,0,0,8.2,7,0,D);clipTo(g,()=>g.ellipse(0,0,8.2,7,0,0,7),()=>{poly(g,[[-9,-3],[-4,-5],[1,-4],[6,-5],[9,-2.6],[4,-1.4],[1,-2.4],[-3,-1.2],[-9,.6]],W);el(g,-3.4,3,2.3,1.5,.2,W);el(g,5.4,2.6,1.6,1.2,-.2,W)});paper(g,PX);el(g,5.4,2.8,4.6,3.2,.1,'#443c3e');flat(g);el(g,8.8,1.6,1.7,1.4,0,'#e09a94');for(const s of[-1.6,4.2])if(o.shut)limb(g,[[s-1.3,-.2],[s,.8],[s+1.3,-.2]],1,W);else{el(g,s,-.2,1.9,2,0,'#c98a3a');el(g,s+.2,-.2,1.1,1.6,0,'#1a1418');el(g,s+.7,-1,.5,.5,0,'#fff')}if(o.open){el(g,6,5,2.2,1.5,0,'#8a3038');poly(g,[[4.6,4],[5.6,4],[5,5.6]],'#fff')}for(const d of[0,1.6])limb(g,[[7,3.4+d],[14,2.6+d*1.6]],.45,'#fff');g.restore()};
  const tail=p=>{paper(g,PX);limb(g,p,5,D);flat(g);limb(g,p.map(q=>[q[0],q[1]-.8]),1.4,'#4d474a')},body=(x,y,a,b,r)=>{paper(g,PX);el(g,x,y,a,b,r,C);clipTo(g,()=>g.ellipse(x,y,a,b,r,0,7),()=>{g.translate(x,y);g.rotate(r);for(const v of[-.72,-.3,.1])for(let i=-3;i<4;i++)el(g,i*a*.29+(v>0?2:0),v*b,a*.1,b*.13,0,D);el(g,0,b*.95,a,b*.3,0,'#a89c90')})},leg=(x,y,X)=>{paper(g,PX);limb(g,[[x,y],[(x+X)/2,y*.5],[X,-1.6]],3.6,D);flat(g);el(g,X+1.2,-1.1,2.6,1.4,0,D)};
  if(f<2){tail([[-6,-3],[-22,2],[-28,-12-f*3]]);body(-2,-9,8,10,.3);leg(-3,-5,-1);leg(4,-14,6);leg(1,-13,3);head(5,-23-f*.6,{tilt:f?.16:0});return}
  if(f===8){body(-1,-6,14,6.4,0);tail([[-13,-5],[-8,2],[8,-1]]);head(10,-6,{shut:1,tilt:.2});return}
  const st=f>5,y=st?-14:[-11,-13,-11.6,-12.4][f-2],q=st?1.1:[1,.1,-.8,-.1][f-2];tail([[-12,y],[-24,y-5-(f%2)*3],[-37,y+3-(f%2)*4]]);leg(-8,y+3,-8-q*7);leg(9,y+3,9+q*7);body(0,y,14,6.6,st?-.1:0);leg(-10,y+3,-10+q*6);leg(7,y+3,7-q*6+(st?12:0));head(17,y-5,{open:f===6})}

/* Sunda Colugo: mottled grey-green fur, great eyes on a small head, and skin stretched from its chin to its fingers, toes and tail. It hunches up like a cloak at rest, and is a kite in the air. */
function colugo(g,f){g.scale(1.2,1.2);const C='#8f7f6c',D='#5d5145',P='#d8ccb4',S='#c49a80',lichen=(n,x,y,w,h)=>{for(let i=0;i<n;i++){const u=((i*.618)%1)*2-1,v=((i*.37+.1)%1)*2-1;el(g,x+u*w,y+v*h,1.2+(i%3)*.4,.9,u,i%3?P:D)}};
  const head=(x,y,o={})=>{g.save();g.translate(x,y);g.rotate(o.tilt||0);paper(g,PX);for(const s of[-1,1])el(g,s*6.4,-3.4,2.1,2.5,s*.4,'#e08a74');el(g,0,0,7.2,6.2,0,C);el(g,2,3,4.6,3.6,0,'#a99a86');flat(g);for(const s of[-2.8,4])if(o.shut)limb(g,[[s-1.8,-.4],[s,1],[s+1.8,-.4]],1,'#1f1712');else{el(g,s,-.6,2.9,3,0,D);el(g,s,-.6,2.4,2.5,0,'#d9772e');el(g,s,-.6,1.5,1.6,0,'#1a1418');el(g,s+.7,-1.3,.6,.6,0,'#fff')}el(g,3.2,3,1.4,1,0,'#4a3a34');if(o.open)el(g,3,5,1.7,1.2,0,'#8a3038');g.restore()};
  if(f<2||f===8){paper(g,PX);g.fillStyle=D;g.beginPath();g.moveTo(-3,-26);g.quadraticCurveTo(-17,-16,-14,-2);g.quadraticCurveTo(0,3,14,-2);g.quadraticCurveTo(16,-15,7,-25);g.fill();paper(g,PX);g.save();g.beginPath();g.moveTo(-1,-25);g.quadraticCurveTo(-13,-15,-10,-3);g.quadraticCurveTo(0,1,10,-3);g.quadraticCurveTo(12,-14,5,-24);g.closePath();g.fillStyle=C;g.fill();g.clip();flat(g);lichen(26,0,-13,10,11);limb(g,[[1,-24],[0,-12],[2,0]],1,D);g.restore();for(const x of[-10,9]){paper(g,PX*.5);el(g,x,-1.4,3,1.7,0,'#a0826c');flat(g);for(const d of[-1.4,.4,2])limb(g,[[x+d,-1],[x+d+.8,.6]],.8,'#f0e6d0')}head(2.6,-26+(f===1?.6:0),{shut:f===8,tilt:f===1?-.2:f===8?.2:0});return}
  /* In the air. The far corners curl with the wind; frame 6 wraps itself around someone. */
  const w=f===6?.62:f===7?1:[1,.94,.88,.94][f-2],y=-15,A=[15,y-19*w],B=[-13,y-17*w],Z=[-32,y+1],E=[-14,y+15*w],F=[14,y+15*w],H=[18,y];paper(g,PX);g.fillStyle=S;g.beginPath();g.moveTo(...H);g.quadraticCurveTo(19,y-9*w,...A);g.quadraticCurveTo(2,y-13*w,...B);g.quadraticCurveTo(-20,y-6*w,...Z);g.quadraticCurveTo(-20,y+6*w,...E);g.quadraticCurveTo(0,y+11*w,...F);g.quadraticCurveTo(19,y+8*w,...H);g.fill();flat(g);
  g.save();g.clip();for(const q of[A,B,E,F])limb(g,[[q===A||q===F?8:-6,y],q],1.4,'#a5785f');el(g,0,y,30,6,0,'rgba(90,70,55,.28)');lichen(30,-2,y,24,14);g.restore();
  for(const q of[A,F]){paper(g,PX);limb(g,[[9,y+(q[1]<y?-2:2)],q],3.4,C);flat(g);for(const d of[-1.6,0,1.6])limb(g,[q,[q[0]+3,q[1]+d]],.9,'#f0e6d0')}for(const q of[B,E]){paper(g,PX);limb(g,[[-8,y+(q[1]<y?-2:2)],q],3.2,C);flat(g);limb(g,[q,[q[0]-2.4,q[1]]],1.1,'#f0e6d0')}limb(g,[[-11,y],Z],2,D);paper(g,PX);el(g,0,y,14,6.4,0,C);clipTo(g,()=>g.ellipse(0,y,14,6.4,0,0,7),()=>lichen(18,0,y,12,5));head(17,y-1,{open:f===6})}

/* Mute Swan: all white, a long curved neck, an orange bill with a black knob. Frame 6 beats its wings. The cygnets are grey. */
function swan(g,f){g.scale(1.34,1.34);const W='#fffdf8',S='#dfe3ea',O='#ef7a2c',K2='#26222a';
  const wings=(o,far)=>{g.save();g.translate(-3,-14);g.rotate(o);paper(g,PX);g.fillStyle=far?S:W;g.beginPath();g.moveTo(8,3);g.quadraticCurveTo(6,-9,-9,-8);for(const[a,b]of[[-17,-10],[-15.4,-6],[-20,-5],[-16.4,-2],[-18,1],[-11,4]])g.lineTo(a,b);g.quadraticCurveTo(0,8,8,3);g.fill();flat(g);for(const[a,b,c,d]of[[-2,-4,-15,-5.6],[-1,-1,-15,-2],[-1,2,-13,1.6]])limb(g,[[a,b],[c,d]],1,far?'#c3cad6':S);g.restore()};
  const run=f>1&&f<6,b=run?f%2:0,q=run?[1,.2,-1,-.2][f-2]:.2,big=f===6||f===7;for(const[x,s]of[[-2,-1],[3,1]]){flat(g);const X=x+s*q*5;limb(g,[[x,-5],[X,-1.4]],2.2,K2);poly(g,[[X-1.4,-1.8],[X+5,-.6],[X+4,.8],[X-1.6,.6]],K2)}
  if(big){g.save();g.translate(3,-17);g.scale(-1,1);g.rotate(1.15);g.scale(1.5,1.45);g.translate(3,14);wings(0,1);g.restore()}
  paper(g,PX);g.fillStyle=W;g.beginPath();g.moveTo(-21,-14-b);g.quadraticCurveTo(-16,-4-b,-4,-3-b);g.quadraticCurveTo(12,-3-b,14,-12-b);g.quadraticCurveTo(12,-20-b,2,-18-b);g.quadraticCurveTo(-10,-17-b,-21,-14-b);g.fill();flat(g);el(g,0,-5.4-b,12,2.4,0,S);
  const lean=f===6?1:0,sl=f===8,n=f===1?1.4:0,hx=sl?-1:lean?24:13+n,hy=sl?-19:lean?-30:-41-b+n;paper(g,PX);if(sl)limb(g,[[11,-12],[14,-23],[5,-26],[0,-20]],5.4,W);else limb(g,lean?[[10,-13-b],[20,-14],[13,-29],[hx-1,hy]]:[[10,-13-b],[21,-21-b],[2,-31-b],[hx-1,hy]],5.6,W);
  g.save();g.translate(hx,hy);g.rotate(sl?2.6:lean?.1:n?.3:.18);paper(g,PX);if(lean){g.save();g.rotate(.34);poly(g,[[2,1],[11,1.6],[2,3.4]],'#d9621c');g.restore()}el(g,0,0,5.2,4.4,.1,W);g.fillStyle=O;g.beginPath();g.moveTo(3,-2.4);g.quadraticCurveTo(9,-1.8,13.6,1.4);g.quadraticCurveTo(12,3.4,3.4,2.8);g.fill();flat(g);poly(g,[[1.8,-.6],[5,-2.6],[4,2.6]],K2);el(g,4.4,-2.6,2,1.7,0,K2);el(g,13,1.6,1.1,1,0,K2);bead(g,.9,-1,1.1,0,sl);g.restore();
  if(big){g.save();g.translate(-3,-15);g.rotate(1.25);g.scale(1.5,1.45);g.translate(3,14);wings(0);g.restore()}else wings(f===1?.08:run?.03*q:0)}
function cygnet(g,f){g.scale(.8,.8);const C='#b9b3ad',D='#8f8983',b=f%2,q=[1,.2,-1,-.2][f];for(const[x,s]of[[-2,-1],[3,1]])limb(g,[[x,-5],[x+s*q*4,-1]],2,'#4a444a');paper(g,PX);el(g,-1,-9-b,11,7,-.1,C);el(g,-5,-10-b,6.6,4.4,-.2,D);limb(g,[[7,-11-b],[11,-16-b],[8,-21-b]],5,C);el(g,9,-23-b,5.4,4.8,0,C);poly(g,[[13,-24-b],[19,-21.4-b],[13,-20.8-b]],'#5a5560');bead(g,10.4,-24-b,1.2)}

/* ---------- their homes: a nest, a mossy stump with a hole, and a warm rock ---------- */
function nest(g){paper(g,PX);el(g,0,1,16,7,0,'#7a5732');flat(g);el(g,0,-1.4,12,4.4,0,'#4d351f');for(let i=0;i<30;i++){const a=i*2.4,r=12+(i%4),x=Math.cos(a)*r,y=1+Math.sin(a)*5.4;limb(g,[[x-4,y+(i%3-1)*1.6],[x+4,y-(i%3-1)*1.4]],1.1,['#a67c48','#8d6638','#c39a62'][i%3])}paper(g,PX*.5);for(const x of[-4.4,.4,5])el(g,x,-2,2.9,2.3,.2,'#d8ecef');flat(g);el(g,-10,3,3,1.5,.4,'#7fb04f')}
function stump(g){paper(g,PX);g.fillStyle='#7d5a3a';g.beginPath();g.moveTo(-12,-8);g.lineTo(-15,5);g.quadraticCurveTo(0,9,15,5);g.lineTo(12,-8);g.fill();el(g,0,-8,12,4.6,0,'#c79a66');flat(g);for(const r of[8.6,5.4,2.4]){g.strokeStyle='#a37747';g.lineWidth=.9;g.beginPath();g.ellipse(0,-8,r,r*.38,0,0,7);g.stroke()}el(g,1,.4,4.4,4.8,0,'#3a2718');for(const x of[-10,-6.4,8,11])limb(g,[[x,-4],[x*1.1,3]],1.1,'#5d4028');paper(g,PX*.6);el(g,-11,4,4.6,2.6,0,'#6aa84a');el(g,-7,5.4,3.4,2,0,'#86bd5c');el(g,11,4.6,4,2.2,0,'#6aa84a')}
function rock(g){paper(g,PX);g.fillStyle='#8f969b';g.beginPath();g.moveTo(-16,3);g.quadraticCurveTo(-15,-6,-6,-7);g.quadraticCurveTo(6,-10,13,-4);g.quadraticCurveTo(18,2,14,5);g.quadraticCurveTo(0,9,-16,3);g.fill();flat(g);el(g,-1,-3.4,10,3,-.06,'#bcc3c7');limb(g,[[4,-6],[6,-1],[3,4]],1,'#6b7277');paper(g,PX*.6);el(g,-13,4,4.6,2.4,.2,'#6aa84a');el(g,12,5,4,2,-.1,'#86bd5c')}
/* A little sack of the civet's coffee */
function beans(g){paper(g,PX*.7);g.fillStyle='#d8bd8e';g.beginPath();g.moveTo(-6,-10);g.quadraticCurveTo(-10,2,-6,3);g.quadraticCurveTo(0,5,6,3);g.quadraticCurveTo(10,2,6,-10);g.fill();flat(g);limb(g,[[-5,-9],[5,-9]],1.6,'#a5673a');for(const[x,y]of[[-3,-3],[2.4,-1.4],[-.4,.8]]){el(g,x,y,1.8,2.4,.4,'#5a3420');limb(g,[[x+.5,y-1.6],[x-.4,y+1.6]],.6,'#c9a27a')}el(g,-2,-10.6,3,1.8,0,'#5a3420');el(g,2.4,-10.8,2.8,1.8,0,'#6b4028')}
/* ---------- World 2, Bishan Park ----------
   An upright bird's leg from its hip to a foot at X, with long toes */
const shank=(g,x,y,X,c,w=1.7,toe=4)=>{paper(g,PX*.6);limb(g,[[x,y],[(x+X)/2-1.6,y*.5],[X,-1]],w,c);flat(g);for(const[a,b]of[[toe,.2],[toe*.8,-1],[-toe*.6,.1]])limb(g,[[X,-1],[X+a,b-.2]],w*.7,c)};

/* White-breasted Waterhen: slate above, a white face and front, a rusty bottom under a cocked tail, long yellow legs. */
function waterhen(g,f){g.scale(1.08,1.08);const D='#434a52',W='#fffaf2',R='#b5562b',L='#d9b52e';
  const head=(x,y,o={})=>{g.save();g.translate(x,y);g.rotate(o.tilt||0);paper(g,PX);if(o.open){g.save();g.rotate(.34);poly(g,[[3,.4],[11,1],[3,3]],'#a8b04a');g.restore()}poly(g,[[3,-2.6],[13,.8],[3,2.6]],'#c3cf5a');flat(g);el(g,4.8,-1.6,1.8,1.2,.2,'#d8432e');paper(g,PX);el(g,0,0,5.8,5.4,0,W);clipTo(g,()=>g.ellipse(0,0,5.8,5.4,0,0,7),()=>el(g,-3.6,-3.8,6,4.4,-.5,D));bead(g,1.6,-.6,1.4,0,o.shut);g.restore()};
  const body=(y,r)=>{g.save();g.translate(0,y);g.rotate(r);paper(g,PX);poly(g,[[-7,-4],[-18,-9],[-16,-1],[-7,4]],D);flat(g);poly(g,[[-9,1.6],[-16,-1.6],[-13,3.6],[-6,5]],R);paper(g,PX);el(g,0,0,11,7,0,D);clipTo(g,()=>g.ellipse(0,0,11,7,0,0,7),()=>{el(g,8,4,9,6.4,-.4,W);el(g,-7,6.4,6,3,.1,R)});flat(g);limb(g,[[-8,-.4],[-2,2.4],[5,-.6]],1.1,'#2f343b');g.restore()};
  const neck=(a,b)=>{paper(g,PX);limb(g,[a,[(a[0]+b[0])/2+1.4,(a[1]+b[1])/2],b],6.4,W);flat(g);limb(g,[[a[0]-2.6,a[1]-1],[(a[0]+b[0])/2-1.2,(a[1]+b[1])/2-1],[b[0]-3,b[1]]],2.6,D)};
  if(f===8){body(-6,0);neck([7,-8],[9,-13]);head(9,-14,{shut:1,tilt:.2});return}
  if(f===7){for(const X of[-9,-13]){paper(g,PX*.6);limb(g,[[-3,-12],[X,-7]],1.7,L)}wing(g,0,-18,.9,10,15,'#363c43');body(-16,-.2);neck([8,-19],[14,-25]);head(15,-26);wing(g,-2,-18,.7,10,16,D);return}
  const run=f>1&&f<6,q=run?[1,.2,-1,-.2][f-2]:f===6?.8:.14,b=run?f%2*1.4:0,y=-15-b;shank(g,-1,y+4,-1-q*10,'#b8982a',1.8,5);shank(g,3,y+4,3+q*10,L,1.9,5);
  const low=run||f===6,h=f===6?[21,-15]:low?[17,-23-b]:[10,-30+(f===1?-1:0)];body(y,low?.06:-.24);neck([7,y-3],h);head(h[0]+1,h[1]-1.4,{open:f===1||f===6,tilt:f===1?-.24:f===6?.3:0})}

/* Javan Myna: charcoal, a yellow bill, eye and legs, a little tuft over the bill, white under the tail and in the wing. */
function myna(g,f){const C='#4b4f58',D='#33363e',Y='#f0b428';
  const head=(x,y,o={})=>{g.save();g.translate(x,y);g.rotate(o.tilt||0);paper(g,PX);if(o.open){g.save();g.rotate(.4);poly(g,[[3,0],[10,.4],[3,2.4]],'#c98f1c');g.restore()}poly(g,[[3.4,-2.2],[12.4,.4],[3.4,2.4]],Y);poly(g,[[-1,-4.4],[4.4,-9],[5.6,-2.4]],D);el(g,0,0,6.2,5.6,0,D);bead(g,1.8,-1,1.5,Y,o.shut,Y);g.restore()};
  const tl=(x,y,r)=>{g.save();g.translate(x,y);g.rotate(r);paper(g,PX);poly(g,[[1,-2.6],[-12,-3],[-13,2.6],[1,2.6]],D);flat(g);el(g,-12.2,.4,1.2,2.4,0,'#fff');el(g,-1.6,3,3.6,1.6,.1,'#fff');g.restore()};
  if(f<2||f===8||f===6){const l=f===6?.46:0;for(const x of[-1.6,3])shank(g,x,-6,x+.6,Y,1.6,3.2);g.save();g.translate(0,-6);g.rotate(l);g.translate(0,6);tl(-6,-9,-.5);paper(g,PX);el(g,0,-12,7.4,8.8,.44,C);el(g,-3,-11.4,4.4,8,.6,D);flat(g);limb(g,[[-7,-8],[-5,-5]],1.6,'#fff');head(5,-22+(f===1?.6:0),{shut:f===8,open:f===1||f===6,tilt:f===8?.26:f===1?-.3:0});g.restore();return}
  if(f===7||f>1){const up=f===7?.5:FLAP[f-2],y=-13;wing(g,2,y-2,up*.9,8,17,D,0,'#fff');tl(-8,y,-.04);paper(g,PX);el(g,0,y,10,5.6,-.1,C);for(const x of[-3,-6]){flat(g);limb(g,[[x+2,y+4],[x-3,y+7]],1.3,Y)}head(10,y-3.6,{open:f===7});wing(g,-1,y-2,up,9,18,C,D,'#fff')}}

/* Asian Common Toad: squat and warty, black tips on its warts, a black ridge over each eye. */
function toad(g,f){g.scale(1.08,1.08);const C='#a3804e',D='#6b4d2b',B='#ecd9ae';
  const warts=(x,y,w,h,n)=>{for(let i=0;i<n;i++){const u=((i*.618)%1)*2-1,v=((i*.37+.2)%1)*2-1;el(g,x+u*w,y+v*h,1.3+(i%3)*.4,1.1+(i%3)*.3,0,i%2?'#c39d66':D);if(i%2)el(g,x+u*w,y+v*h-.3,.5,.45,0,'#2c1f14')}};
  const head=(x,y,o={})=>{g.save();g.translate(x,y);g.rotate(o.tilt||0);paper(g,PX);if(o.open){el(g,3,5.4,8.6,4.6,.2,B);flat(g);el(g,4.4,3.2,7,2.4,.14,'#a8434a');paper(g,PX)}el(g,0,0,10.4,7,-.06,C);clipTo(g,()=>g.ellipse(0,0,10.4,7,-.06,0,7),()=>{el(g,2,6,11,3.2,-.06,B)});flat(g);if(!o.open)limb(g,[[-4,3.4],[4,4],[10,1]],1,D);for(const s of[-3,5]){paper(g,PX*.7);el(g,s,-5,3.5,3.4,0,C);flat(g);if(o.shut)limb(g,[[s-2,-4.6],[s,-3.6],[s+2,-4.8]],1,'#2c1f14');else{el(g,s+.3,-5,2.5,2.4,0,'#e2a83c');el(g,s+.4,-5,2,1,0,'#1a1418');el(g,s+1,-5.8,.6,.5,0,'#fff')}limb(g,[[s-3,-7],[s,-8.6],[s+3,-7.4]],1.4,'#3a2818')}el(g,9,-1.4,.7,.6,0,D);warts(-4,.4,4,2,4);g.restore()};
  if(f===7||f===3||f===4||f===6){const y=f===3?-12:f===6?-13:-15;paper(g,PX);limb(g,[[-9,y+2],[-18,y+8],[-27,y+5]],5,D);limb(g,[[-9,y],[-19,y+4],[-28,y]],5.4,C);flat(g);for(const a of[-2.4,0,2.4])limb(g,[[-27,y+1],[-32,y+a]],1.4,D);paper(g,PX);el(g,-1,y,13,8,-.2,C);clipTo(g,()=>g.ellipse(-1,y,13,8,-.2,0,7),()=>{el(g,2,y+7,12,4,-.2,B);warts(-3,y-2,9,4,12)});head(10,y-5,{open:f===6||f===7,tilt:-.12});paper(g,PX);limb(g,[[6,y+4],[12,y+8],[17,y+6]],3.8,C);flat(g);for(const a of[-1.8,.4,2.4])limb(g,[[17,y+6],[20.6,y+6+a]],1.1,D);return}
  const n=f===1?1.6:0,s=f===8?2:f===2||f===5?2:0;paper(g,PX);el(g,-9,-5,8,5.4,.1,D);el(g,-1,-9+s,13+n*.3,8.8+n*.4,-.16,C);clipTo(g,()=>g.ellipse(-1,-9+s,13,8.8,-.16,0,7),()=>{el(g,4,-2,11,4.4,0,B);warts(-3,-11+s,9,5,14)});head(8,-15+s,{shut:f===8});if(f===1){paper(g,PX);el(g,11,-7.6,7,5.6,0,B);flat(g);el(g,13,-9,2.4,1.6,0,'#fff')}
  paper(g,PX);el(g,-8,-4,7,4.4,-.2,C);limb(g,[[-8,-1.6],[-1,-1]],2.8,C);limb(g,[[6,-6],[10,-3.4],[9,-1]],3.8,C);flat(g);for(const a of[0,2.4,4.6])limb(g,[[8.6,-1],[9.6+a,-.4]],1.1,D);for(const a of[0,2.4])limb(g,[[-1,-1],[1.4+a,-.2]],1.1,D)}

/* Giant Golden Orb-weaver: a long blue-black body striped yellow, a silver front, eight thin legs with yellow joints. */
function spider(g,f){g.scale(1.1,1.1);const K2='#2b2733',Y='#f2c230',R='#c8481f',run=f>1&&f<6,y=f===8?-5.6:f===7?-15:-10,st=f===6||f===7;
  /* Seen from the front: four legs to each side, knees high */
  for(const s of[-1,1])for(const[i,kx,ky,fx,fy]of[[3,8,-17,13,-26],[2,14,-13,24,-9],[1,14,-8,25,-2],[0,8,-6,13,0]]){const w=run?Math.sin((f-2)*Math.PI/2+i*1.7+(s>0?1.6:0))*2.6:f===1?(i%2?1:-1):0,low=f===8,X=s*(fx+w),F=i===3?(st?y+fy*.75:low?y-8:y+fy*.5):st&&i===0?y+3:Math.min(0,fy*(low?.4:1)-(run&&w>1?2.6:0)),kY=y+ky*(low?.55:1);
    flat(g);const a=[s*3,y],k=[s*kx,kY],z=[X,F];limb(g,[a,k],2,K2);limb(g,[k,z],1.6,K2);el(g,k[0],k[1],1.7,1.7,0,Y);const u=.45;el(g,k[0]+(z[0]-k[0])*u,k[1]+(z[1]-k[1])*u,1.4,1.4,0,R)}
  paper(g,PX);g.save();g.translate(0,y-12);el(g,0,0,7.4,11,0,K2);clipTo(g,()=>g.ellipse(0,0,7.4,11,0,0,7),()=>{for(const q of[-6.4,-1.6,3.2])limb(g,[[-8,q-1],[0,q+1.4],[8,q-1]],1.7,Y);limb(g,[[0,-11],[0,8]],1.4,'#8c94b8');for(const q of[-4,.8,5.4])for(const m of[-3.6,3.6])el(g,m,q,.9,.8,0,'#fff')});g.restore();
  paper(g,PX);el(g,0,y-1,6.4,5.4,0,'#c3c8d2');flat(g);el(g,0,y-3,4.4,1.8,0,'#eef0f5');paper(g,PX);el(g,0,y+2.6,5.2,4,0,K2);flat(g);for(const s of[-1,1]){if(f===8)limb(g,[[s*2.2-1.2,y+2],[s*2.2+1.2,y+2]],.9,'#fff');else{el(g,s*2.2,y+2,1.8,1.9,0,'#fff');el(g,s*2.2+.3,y+2.1,1,1.2,0,'#1a1418');el(g,s*4,y-.2,.7,.7,0,'#fff')}limb(g,[[s*1.3,y+5.2],[s*(st?2.4:1.2),y+(st?9:7.8)]],1.6,R)}}

/* Asian Softshell Turtle: a flat leathery shell like a pancake, a long neck, a snorkel for a nose. */
function softshell(g,f){g.scale(1.14,1.14);const S='#5f6650',D='#434938',C='#8a8f6c',B='#e2dcc0',run=f>1&&f<6,q=run?[1,.2,-1,-.2][f-2]:.3,st=f===6||f===7,y=f===8?-5:-7;
  const foot=(x,a,c)=>{paper(g,PX);limb(g,[[x,y+2],[x+a*3+2,-2]],4.6,c);flat(g);g.fillStyle=c;g.beginPath();g.moveTo(x+a*3,-3.4);g.lineTo(x+a*3+7,-1.6);g.lineTo(x+a*3+6,.2);g.lineTo(x+a*3-1,.2);g.fill();for(const d of[3.4,5,6.6])limb(g,[[x+a*3+d,-1.2],[x+a*3+d+1.4,-.4]],.8,B)};
  const X=f===8?14:st?33:run?22:19,Y=f===8?-5:st?-11:run?-11:-15-(f===1?2:0);foot(-9,-q,D);foot(8,q,D);
  paper(g,PX);limb(g,[[9,y-1],[(X+9)/2,y-(st?1:-.4)],[X-2,Y]],6.6,C);flat(g);limb(g,[[9,y+1.4],[(X+9)/2,y+1.6],[X-3,Y+2]],2,B);
  g.save();g.translate(X,Y);g.rotate(st?0:-.06);if(st){g.save();g.rotate(.46);paper(g,PX);el(g,2,1.4,6,2.2,0,B);g.restore();flat(g);poly(g,[[-2,0],[8,-.4],[6,4.6]],'#b8434e')}paper(g,PX);g.fillStyle=C;g.beginPath();g.moveTo(-5,-2);g.quadraticCurveTo(-2,-5.4,3,-3.8);g.lineTo(11,-1.9);g.lineTo(11,.4);g.quadraticCurveTo(6,2.8,-1,3);g.quadraticCurveTo(-5,3,-5,-2);g.fill();flat(g);el(g,10.8,-.8,1,1.2,0,D);if(!st)limb(g,[[0,1.6],[7,.8]],.8,D);bead(g,2.4,-1.8,1.5,'#e8c24a',f===8);for(const[a,b]of[[-2,-2.6],[-.4,.2],[-3,.6]])el(g,a,b,.7,.6,0,'#d9d59a');g.restore();
  paper(g,PX);g.fillStyle=S;g.beginPath();g.moveTo(-20,y+3);g.quadraticCurveTo(-16,y-8,-2,y-9);g.quadraticCurveTo(12,y-8.6,16,y+2);g.quadraticCurveTo(10,y+4.6,-4,y+4.4);g.quadraticCurveTo(-16,y+5,-20,y+3);g.fill();flat(g);g.fillStyle='#767d62';g.beginPath();g.moveTo(-13,y);g.quadraticCurveTo(-9,y-6.6,-1,y-7);g.quadraticCurveTo(7,y-6.6,10,y-.4);g.quadraticCurveTo(0,y+2,-13,y);g.fill();for(let i=0;i<9;i++)el(g,-9+i*2.2,y-2.6-(i%3)*1.4,.9,.7,0,D);limb(g,[[-17,y+2.6],[-4,y+3.2],[13,y+2]],.9,'#a3a983');foot(-12,q,C);foot(5,-q,C)}

/* Lesser Short-nosed Fruit Bat: a fox's face, a ginger collar, brown wings with pale fingers. It hangs upside down at rest. */
function bat(g,f){const C='#a67b52',O='#d98a3e',W='#4d3a35',F='#c9a184',B='#f0d9b0';
  const head=(x,y,o={})=>{g.save();g.translate(x,y);g.rotate(o.tilt||0);paper(g,PX);for(const s of[-1,1])el(g,s*4.4,-6.4,2.6,4,s*.3,'#6b4a35');flat(g);for(const s of[-1,1])el(g,s*4.2,-6,1.4,2.6,s*.3,'#d9a68c');paper(g,PX);el(g,0,0,6.8,6,0,C);el(g,.6,3,3.6,3.2,0,B);flat(g);el(g,.6,1.6,1.7,1.2,0,'#3a2622');for(const s of[-1,1]){if(o.shut)limb(g,[[s*3.4-1.5,-1.2],[s*3.4,-.2],[s*3.4+1.5,-1.2]],1,'#1f1712');else{el(g,s*3.4,-1.2,2.1,2.2,0,'#2a1a14');el(g,s*3.4+.6,-2,.7,.7,0,'#fff')}}if(o.open){el(g,.6,4.8,1.8,1.5,0,'#8a3038');poly(g,[[-.4,3.8],[.4,3.8],[0,5]],'#fff');poly(g,[[.9,3.8],[1.7,3.8],[1.3,5]],'#fff')}g.restore()};
  if(f<2||f===8){/* a leaf tent's worth of twig to hang from */paper(g,PX);limb(g,[[-13,-33],[0,-35],[14,-33]],3,'#7a5732');flat(g);el(g,-11,-31,5,2.4,.5,'#7fb04f');for(const s of[-1,1]){flat(g);limb(g,[[s*2,-26],[s*2.4,-34]],1.6,W)}paper(g,PX);el(g,0,-20,7,8.4,0,C);clipTo(g,()=>g.ellipse(0,-20,7,8.4,0,0,7),()=>el(g,0,-13,7,4,0,O));for(const s of[-1,1]){paper(g,PX);g.fillStyle=W;g.beginPath();g.moveTo(s*2,-30);g.quadraticCurveTo(s*14,-26,s*(11+(f===1?2:0)),-10);g.quadraticCurveTo(s*7,-12,s*4,-9);g.quadraticCurveTo(s*3,-18,s*2,-30);g.fill();flat(g);limb(g,[[s*3,-28],[s*9,-22],[s*10,-11]],1.1,F);limb(g,[[s*3,-28],[s*6,-20],[s*6,-11]],.9,F)}g.save();g.translate(0,-7);g.scale(1,-1);head(0,0,{shut:f===8,tilt:f===1?.24:0});g.restore();return}
  const up=f===6?.5:f===7?.9:FLAP[f-2],y=-16;for(const s of[-1,1]){g.save();g.scale(s,1);g.translate(5,y-2);g.rotate(-up*.6);paper(g,PX);g.fillStyle=W;g.beginPath();g.moveTo(-1,-3);g.lineTo(11,-9);g.lineTo(28,-3);g.quadraticCurveTo(23,0,23,6);g.quadraticCurveTo(17,2,14,8);g.quadraticCurveTo(9,4,0,8);g.fill();flat(g);for(const q of[[28,-3],[23,6],[14,8]])limb(g,[[11,-9],q],1.1,F);limb(g,[[-1,-3],[11,-9]],2,C);g.restore()}
  paper(g,PX);el(g,0,y+1,6,7.8,0,C);clipTo(g,()=>g.ellipse(0,y+1,6,7.8,0,0,7),()=>el(g,0,y-3,7,4.4,0,O));head(0,y-9,{open:f===6});flat(g);for(const s of[-2,2])limb(g,[[s,y+8],[s,y+11]],1.2,W);if(f<6){paper(g,PX*.6);el(g,0,y+12.6,3.2,3,0,'#e2543a');flat(g);el(g,-1,y+11.6,.9,.7,0,'#fff')}}

/* Asian Koel: a glossy blue-black male with a pale green bill and a ruby eye. Frame 6 is the call, chest out. */
function koel(g,f){g.scale(1.12,1.12);const C='#252a42',S='#46558c',G='#b9cc8e';
  const head=(x,y,o={})=>{g.save();g.translate(x,y);g.rotate(o.tilt||0);paper(g,PX);if(o.open){g.save();g.rotate(.5);poly(g,[[3,0],[11,.6],[3,2.8]],'#93a86c');g.restore();flat(g);poly(g,[[3,0],[9,0],[7,3.4]],'#c84a5a');paper(g,PX)}g.fillStyle=G;g.beginPath();g.moveTo(3,-3);g.quadraticCurveTo(12,-2.4,13.4,2);g.quadraticCurveTo(8,2,3,2.4);g.fill();el(g,0,0,6.8,6.2,0,C);flat(g);el(g,-1.6,-3,3.6,1.6,-.3,S);bead(g,2,-.8,1.8,'#e2302f',o.shut,'#e2302f');g.restore()};
  const tl=(x,y,r)=>{g.save();g.translate(x,y);g.rotate(r);paper(g,PX);g.fillStyle=C;g.beginPath();g.moveTo(2,-3);g.lineTo(-20,-4);g.quadraticCurveTo(-24,0,-20,4);g.lineTo(2,3);g.fill();flat(g);limb(g,[[-2,0],[-19,0]],1,S);g.restore()};
  if(f<2||f===6||f===8){const c=f===6;for(const x of[-1,2.6])claws2(g,x,0,'#8b8f9c',1.5);tl(-6,-6,c?-.2:-.7);paper(g,PX);el(g,0,-12,c?9.4:8,10,c?.2:.4,C);flat(g);el(g,3.6,-14,3,5.4,.3,'#30375a');paper(g,PX);el(g,-3.6,-11.4,4.8,8.8,.5,'#1c2034');flat(g);for(const a of[0,3])limb(g,[[-3-a*.6,-15+a],[-7,-7+a]],1,S);head(c?6:5,-25+(f===1?.6:0),{open:c,shut:f===8,tilt:c?-.62:f===8?.24:f===1?.2:0});return}
  const up=f===7?.6:FLAP[f-2],y=-13;wing(g,3,y-2,up*.9,9,21,'#1c2034');tl(-9,y+.4,0);paper(g,PX);el(g,-1,y,12,6.4,-.06,C);head(12,y-3.4);wing(g,-1,y-2,up,10,22,C,'#1c2034',S)}

/* Singapore Special: the island's own mongrel, tan with a black muzzle, one ear up and one folded, a curled tail, a red collar. */
function dog(g,f){g.scale(1.2,1.2);const C='#d29550',D='#a86d32',B='#f0d3a0',K2='#33272a';
  const head=(x,y,o={})=>{g.save();g.translate(x,y);g.rotate(o.tilt||0);paper(g,PX);poly(g,[[-7,-2],[-7.4,-13],[-.6,-6.4]],D);flat(g);poly(g,[[-6,-4],[-6.2,-10.4],[-2,-6]],'#e0a690');paper(g,PX);if(o.open){el(g,8,6,5,2.8,.44,K2);flat(g);el(g,8,4.6,4.4,2.2,.3,'#e0707a');paper(g,PX)}el(g,-.6,0,7.8,7,0,C);el(g,7,2.2,6.2,3.8,.1,K2);poly(g,[[1,-5.6],[7.6,-9.4],[7,-3.6]],D);flat(g);el(g,12.4,.6,1.7,1.4,0,'#120d10');el(g,-2.6,4,2.6,1.8,.3,B);for(const s of[-1,4])if(o.shut)limb(g,[[s-1.4,-.8],[s,.2],[s+1.4,-.8]],1,K2);else{el(g,s,-1,1.7,1.9,0,'#2a1a14');el(g,s+.6,-1.7,.6,.6,0,'#fff')}limb(g,[[-2.6,-4],[0,-4.6]],1,D);if(o.open)poly(g,[[7,3.6],[8.4,3.8],[7.6,6]],'#fff');g.restore()};
  const tail=(x,y,w=0)=>{paper(g,PX);limb(g,[[x,y],[x-10,y-3+w],[x-11,y-14+w],[x-3,y-13]],4,C);flat(g);limb(g,[[x-8,y-11.4+w],[x-3,y-13]],2,B)},collar=(x,y,r)=>{g.save();g.translate(x,y);g.rotate(r);paper(g,PX*.6);limb(g,[[-4.6,0],[4.6,0]],2.8,'#e2392b');flat(g);el(g,3.4,2,1.6,1.7,0,'#f5c542');g.restore()},leg=(x,y,X,c)=>{paper(g,PX);limb(g,[[x,y],[(x+X)/2+(X<x?1.6:-1),y*.5],[X,-1.6]],3.6,c);flat(g);el(g,X+1.2,-1.2,2.6,1.4,0,B)};
  if(f<2){tail(-8,-4,f*3);paper(g,PX);el(g,-4,-6.4,7.6,6.4,0,D);el(g,-.6,-13,6.8,11,.34,C);clipTo(g,()=>g.ellipse(-.6,-13,6.8,11,.34,0,7),()=>el(g,6,-12,4,9,.2,B));leg(6,-14,8,C);leg(3,-13,4.6,C);paper(g,PX);el(g,-5,-4.6,6,4.4,0,C);flat(g);el(g,0,-1.2,3.4,1.5,0,B);collar(4,-22,.1);head(5,-29-f*.6,{tilt:f?.2:0});return}
  if(f===8){tail(-11,-6);paper(g,PX);el(g,-1,-6,14,6.2,0,C);limb(g,[[6,-3],[15,-1.6]],3.4,C);head(12,-8,{shut:1,tilt:.12});return}
  const st=f===6,air=f===7,y=air?-18:[-14,-15.6,-14.4,-15][f-2]||-14,q=air?1.2:st?.5:[1,.1,-.9,-.1][f-2];tail(-11,y-2,(f%2)*3);leg(-8,y+3,-8-q*8,D);leg(8,y+3,8+q*8,D);paper(g,PX);el(g,0,y,13.4,6.8,air?-.12:0,C);clipTo(g,()=>g.ellipse(0,y,13.4,6.8,0,0,7),()=>{el(g,2,y+6.4,12,3,0,B);el(g,-3,y-6,9,2.4,0,D)});leg(-10,y+3,-10+q*7,C);leg(6,y+3,6-q*7,C);paper(g,PX);limb(g,[[9,y-2],[13,y-9]],7.6,C);collar(12.6,y-7.4,.5);head(16,y-13,{open:st||air,tilt:st?-.2:0})}

/* Grey Heron: tall and grey, a white neck with black dashes, a black plume behind the eye, a yellow dagger of a bill. Frame 6 is the strike. */
function heron(g,f){g.scale(1.16,1.16);const C='#8f9bab',D='#4a5262',W='#f7f5ef',Y='#f0a82e',L='#a08a55',K2='#23222c';
  const head=(x,y,o={})=>{g.save();g.translate(x,y);g.rotate(o.tilt||0);flat(g);limb(g,[[-2,-2],[-9,0],[-14,4]],1.5,K2);paper(g,PX);if(o.open){g.save();g.rotate(.16);poly(g,[[3,.6],[19,1],[3,3]],'#c98420');g.restore()}poly(g,[[3,-2.2],[21,.8],[3,2.4]],Y);el(g,0,0,5.6,4.2,.06,W);flat(g);limb(g,[[-5,-2],[-1,-3.4],[2,-3]],2.4,K2);bead(g,1.8,-.7,1.2,'#f5d24a',o.shut);g.restore()};
  const neck=p=>{paper(g,PX);limb(g,p,4.8,W);flat(g);for(let i=0;i<4;i++){const u=.24+i*.16,q=[0,1].map(j=>(1-u)**3*p[0][j]+3*u*(1-u)**2*p[1][j]+3*u*u*(1-u)*p[2][j]+u**3*p[3][j]);limb(g,[[q[0]+1,q[1]-1],[q[0]+1,q[1]+1]],1,K2)}};
  const body=(x,y,r)=>{g.save();g.translate(x,y);g.rotate(r);paper(g,PX);el(g,0,0,12.6,7,0,W);el(g,-3,-1,13,6.4,-.04,C);flat(g);poly(g,[[-10,-2],[-19,2],[-9,4.6]],D);for(const a of[0,2.6])limb(g,[[4,-2+a],[-6,1+a],[-12,1.4+a]],1,'#c3ccd8');el(g,6.6,-1,2.6,3.6,.3,K2);limb(g,[[7,4],[9,8.6]],1.2,W);limb(g,[[9,3],[11.4,7]],1.2,W);g.restore()};
  if(f===7||f>1&&f<6){const up=f===7?.8:FLAP[f-2],y=-20;flat(g);for(const a of[0,2])limb(g,[[-10,y+2+a*.6],[-30,y+4+a]],1.7,L);wing(g,3,y-2,up*.9,14,27,D);body(0,y,-.04);neck([[9,y-1],[20,y+5],[20,y-8],[13,y-8]]);head(15,y-9);wing(g,-1,y-3,up,15,29,C,D);return}
  if(f===6){shank(g,-2,-16,-6,L,2,4.6);shank(g,2,-16,4,L,2,4.6);body(0,-21,.24);neck([[10,-18],[18,-22],[22,-16],[29,-12]]);head(31,-11,{open:1,tilt:.36});return}
  const s=f===8;if(!s)shank(g,3,-15,2.4,L,2,4.6);else{flat(g);limb(g,[[3,-15],[7,-10],[2,-9]],2,L)}shank(g,-1,-15,-1,L,2,4.6);body(0,-22,-.46);if(s){neck([[7,-26],[15,-30],[8,-36],[4,-33]]);head(6,-34,{shut:1,tilt:.34});return}
  const n=f===1?1.6:0;neck([[7,-26],[20,-30],[0,-40],[7+n,-46]]);head(9+n,-47,{tilt:n?.2:.06})}

/* Equatorial Spitting Cobra: glossy black with a blue-grey throat and a wide hood. Frame 6 spits. */
function cobra(g,f){g.scale(1.3,1.3);const C='#2d2f3a',S='#5b6278',P='#c6cedd';
  const go=(pts,t=7)=>{const p=curve(pts),w=u=>1.2+Math.min(1,u*2.4)*t;serpent(g,p,w,()=>C);const q=[];for(let i=4;i<=50;i++)q.push(p(i/50));flat(g);for(let i=0;i<q.length-1;i+=3)limb(g,[[q[i][0],q[i][1]-t*.22],[q[i+1][0],q[i+1][1]-t*.22]],1.1,S)};
  const hood=(x,y,r,z=1)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(z,1);paper(g,PX);g.fillStyle=C;g.beginPath();g.moveTo(-3.4,12);g.quadraticCurveTo(-13,4,-9,-5);g.quadraticCurveTo(-5,-11,1,-11);g.quadraticCurveTo(8,-11,10,-5);g.quadraticCurveTo(13,4,3.4,12);g.fill();flat(g);g.fillStyle=P;g.beginPath();g.moveTo(-1.6,11);g.quadraticCurveTo(-3,2,-2,-8);g.lineTo(6,-8);g.quadraticCurveTo(8,2,2.6,11);g.fill();for(const a of[-3,1,5,8])limb(g,[[-2,a],[5.6-a*.2,a]],1,'#8d97ad');limb(g,[[-2,-5.6],[6.6,-5.6]],2.4,C);g.restore()};
  const head=(x,y,r,o={})=>{g.save();g.translate(x,y);g.rotate(r);if(o.open){g.save();g.rotate(.5);paper(g,PX);el(g,4,1.4,6,2.2,0,P);g.restore();flat(g);poly(g,[[0,0],[9,-.6],[7,4.6]],'#c84a5a');for(const a of[7.4,8.8])limb(g,[[a,-.6],[a-.2,2]],.8,'#fff')}paper(g,PX);g.fillStyle=C;g.beginPath();g.moveTo(-6,-1);g.quadraticCurveTo(-3,-6.4,4,-5);g.quadraticCurveTo(11,-3.6,11.4,-.4);g.quadraticCurveTo(10,1.8,3,2.4);g.quadraticCurveTo(-5,3.4,-6,-1);g.fill();flat(g);limb(g,[[0,1.2],[9.6,.6]],.9,P);bead(g,4,-1.9,1.7,'#e8a02c',o.shut,P);if(o.lick){limb(g,[[11,0],[16,.4]],.9,'#e0707a');limb(g,[[16,.4],[18.4,-.8]],.6,'#e0707a');limb(g,[[16,.4],[18.4,1.8]],.6,'#e0707a')}g.restore()};
  if(f===8){go([[-16,-1.6],[0,0],[15,-3],[7,-8],[-9,-7.4],[-8,-3],[3,-4],[7,-8],[1,-11]]);head(4,-12,.08,{shut:1});return}
  if(f>1&&f<6){const q=(f-2)*Math.PI/2;go(Array.from({length:9},(_,i)=>[-32+i*6,-4-3.8*Math.sin(i*1.25-q)-(i>6?(i-6)*4:0)]));hood(18,-16,.5,.7);head(21,-24,.04,{lick:f===3});return}
  const n=f===1?1.4:0,b=f>5?-4:0;go([[-19,-2],[-5,0],[12,-1.6],[15,-6],[1,-8.4],[-10,-6],[-4,-10],[2+b*.4,-16],[1+b,-23]]);hood(2+b,-27,f>5?.16:-.04,f===7?1.16:1);head(3+b+n,-38,f>5?-.14:.02,{open:f>5,lick:f===1})}

/* Giant Snakehead: a long torpedo of a fish, black and white zigzags over blue-green, a big toothy mouth. It wriggles over land. */
function toman(g,f){g.scale(1.3,1.3);const C='#3f6f7c',D='#1f2d3c',W='#eef2ea',T='#58a3a8';
  const fish=(x,y,r,b,o={})=>{g.save();g.translate(x,y);g.rotate(r);const mid=u=>b*Math.sin(u*2.6+.4)*(1-u)*8,at=u=>[-29+u*50,mid(u)],h=u=>u<.86?2.6+4*Math.sin(Math.min(1,u*1.25+.1)*Math.PI*.62):6.5-(u-.86)*20;
    paper(g,PX);const[tx,ty]=at(0);g.fillStyle=D;g.beginPath();g.moveTo(tx+3,ty-2.6);g.quadraticCurveTo(tx-6,ty-9,tx-11,ty-5);g.quadraticCurveTo(tx-13,ty,tx-11,ty+5);g.quadraticCurveTo(tx-6,ty+8,tx+3,ty+2.6);g.fill();
    for(const s of[-1,1]){g.fillStyle='#31505c';g.beginPath();for(let i=0;i<=10;i++){const u=.1+i*.06,[a,c]=at(u);g.lineTo(a,c+s*h(u)*.8)}for(let i=10;i>=0;i--){const u=.1+i*.06,[a,c]=at(u);g.lineTo(a-2,c+s*(h(u)+3.4-(i%2)))}g.fill()}
    const out=()=>{for(let i=0;i<=24;i++){const u=i/24,[a,c]=at(u);g.lineTo(a,c-h(u))}for(let i=24;i>=0;i--){const u=i/24,[a,c]=at(u);g.lineTo(a,c+h(u))}};
    if(o.open){paper(g,PX);g.save();g.translate(13,mid(.85)+1.6);g.rotate(.5);el(g,3,2,8.4,3,0,W);g.restore()}paper(g,PX);g.fillStyle=C;g.beginPath();out();g.closePath();g.fill();clipTo(g,out,()=>{for(let i=0;i<10;i++){const[a,c]=at(.03+i*.08);poly(g,[[a-1.4,c-9],[a+2.6,c-1],[a-1,c+3],[a+1.4,c+9],[a+4,c+9],[a+2.4,c+3],[a+5.4,c-1],[a+2,c-9]],i%2?D:T)}for(let i=0;i<=12;i++){const[a,c]=at(i/12);el(g,a,c+h(i/12),3.4,2,0,W)}limb(g,[at(.1),at(.5),at(.86)],1.4,D)});
    flat(g);const[hx,hy]=at(.86);el(g,hx+2,hy-4,5,2,.2,D);if(o.open){poly(g,[[hx-1,hy+1],[hx+9,hy-1],[hx+8,hy+8],[hx,hy+6]],'#b8434e');for(const a of[2,4.4,6.8])poly(g,[[hx+a,hy-.2],[hx+a+1.5,hy-.4],[hx+a+.7,hy+2.4]],'#fff')}else limb(g,[[hx-1,hy+3.4],[hx+5,hy+2]],1,D);bead(g,hx+1.6,hy-2.6,1.8,'#f0c24a',o.shut);paper(g,PX*.7);const[px,py]=at(.62);g.fillStyle=T;g.beginPath();g.moveTo(px,py);g.quadraticCurveTo(px-9,py+1,px-9,py+8);g.quadraticCurveTo(px-2,py+7,px+1,py+3);g.fill();g.restore()};
  if(f<2)fish(0,-9,-.06,f?.5:-.3,{});else if(f===8)fish(0,-7.6,0,.1,{shut:1});else if(f>5)fish(0,-16,f===6?.34:-.2,.8,{open:1});else fish(0,-9-(f%2)*2,-.04,[1,.2,-1,-.2][f-2],{})}

/* Changeable Hawk-Eagle: brown and streaked, a crest that stands up, a pale chest, feathered legs, yellow claws. Carrying frames hang the feet down. */
function eagle(g,f){g.scale(1.42,1.42);const C='#6e4e36',D='#452f22',P='#ecd9b6',Y='#f2b92e',G='#5d626b';
  const head=(x,y,o={})=>{g.save();g.translate(x,y);g.rotate(o.tilt||0);paper(g,PX);for(const[a,b]of[[-7,-13],[-3.4,-14.6],[-10,-9]])poly(g,[[-3.4,-3.6],[a,b],[1,-5]],D);if(o.open){g.save();g.rotate(.4);poly(g,[[3,.6],[8.6,2],[3,3.6]],G);g.restore()}el(g,0,0,7,6.2,0,C);g.fillStyle=G;g.beginPath();g.moveTo(4,-3);g.quadraticCurveTo(12,-3,12,4.6);g.quadraticCurveTo(8.6,1.6,4,2.4);g.fill();flat(g);el(g,5.6,-1.4,1.8,1.7,0,Y);for(const[a,b]of[[-3,-2],[-4.4,1],[-1.6,2.8]])limb(g,[[a,b],[a-1.4,b+1.4]],1,P);bead(g,2,-1.2,1.7,Y,o.shut,P);if(!o.shut)limb(g,[[-.6,-4],[4.4,-2.6]],1.4,D);g.restore()};
  const streaks=(x,y,w,h,n)=>{for(let i=0;i<n;i++){const u=((i*.618)%1)*2-1,v=((i*.37)%1)*2-1;limb(g,[[x+u*w,y+v*h-1.4],[x+u*w,y+v*h+1.2]],1.2,C)}};
  const talon=(x,y,o)=>{paper(g,PX);el(g,x,y-4,3.2,4.6,0,P);flat(g);el(g,x,y,2,1.6,0,Y);for(const a of[-2.8,0,2.8]){limb(g,[[x,y],[x+a,y+3]],1.5,Y);limb(g,[[x+a,y+3],[x+a+(o?-a*.4:.8),y+5]],1,'#1f1a1c')}};
  const tl=(x,y,r,l=15)=>{g.save();g.translate(x,y);g.rotate(r);paper(g,PX);poly(g,[[2,-4],[-l,-6],[-l-1,6],[2,4]],C);flat(g);for(const a of[.4,.72,.98])limb(g,[[-l*a,-5],[-l*a,5]],2,D);g.restore()};
  if(f<2||f===8){tl(-5,-7,-1.12,14);for(const x of[-2.4,4]){paper(g,PX);el(g,x,-5,3.6,5.4,.1,P);claws2(g,x,0,Y,2)}paper(g,PX);el(g,1,-15,8.6,11.4,.22,P);clipTo(g,()=>g.ellipse(1,-15,8.6,11.4,.22,0,7),()=>streaks(3,-13,6,9,15));paper(g,PX);el(g,-4.4,-14,5.6,11,.36,C);flat(g);for(const a of[0,3.4,6.8])limb(g,[[-3-a*.4,-19+a],[-7.4,-12+a]],1.2,D);head(4,-29+(f===1?.6:0),{shut:f===8,open:f===1,tilt:f===1?-.24:f===8?.24:0});return}
  const up=f===6?1.05:f===7?.7:FLAP[f-2],y=-19;const fan=(far)=>{g.save();g.translate(far?4:-1,y-2);g.scale(1,-(far?up*.92:up));paper(g,PX);g.fillStyle=far?D:C;g.beginPath();g.moveTo(8,0);g.lineTo(9,16);for(const[a,b]of[[7,31],[3.4,25],[0,31],[-3,24],[-7,28],[-9,20],[-13,21],[-13,12]])g.lineTo(a,b);g.lineTo(-7,0);g.fill();flat(g);if(!far){for(const v of[12,17])limb(g,[[-10,v],[8,v]],1.8,P);limb(g,[[-8,6],[8,6]],1.6,D)}g.restore()};
  fan(1);tl(-10,y+1,.04);if(f===6){talon(3,y+12,1);talon(9,y+11,1)}else{talon(-1,y+10);talon(5,y+10)}paper(g,PX);el(g,0,y,13.4,7.4,-.08,P);clipTo(g,()=>g.ellipse(0,y,13.4,7.4,-.08,0,7),()=>{el(g,-3,y-6.4,13,5,0,C);streaks(2,y+3,10,3,12)});head(14,y-4.6,{open:f>5});fan(0)}

/* Their homes: a pond, a web between two twigs, a drain pipe and a bowl of dog food */
function pond(g){paper(g,PX);el(g,0,0,18,8,0,'#8a7a55');flat(g);el(g,0,-.6,15.6,6.2,0,'#4f9fb8');el(g,-3,-2,8,2,0,'#8fd0dc');el(g,6,1.6,5,1.2,0,'#77bfd0');paper(g,PX*.6);el(g,-9,1.6,4.6,2.2,.1,'#5a9e48');flat(g);poly(g,[[-9,1.6],[-4.6,.6],[-5,2.6]],'#4f9fb8');paper(g,PX*.6);for(const[x,h]of[[12,-16],[15,-12]]){limb(g,[[x,2],[x+1,h*.5],[x,h]],1.6,'#5a9e48');limb(g,[[x,h],[x,h-4]],3,'#7a4a28')}}
function twigs(g){paper(g,PX);for(const s of[-1,1])limb(g,[[s*12,5],[s*13,-6],[s*10,-18]],2.8,'#7a5732');flat(g);for(let i=0;i<8;i++){const a=i*Math.PI/4;limb(g,[[0,-6],[Math.cos(a)*11,-6+Math.sin(a)*9]],.7,'#f2d98a')}for(const r of[3,6,9])for(let i=0;i<8;i++){const a=i*Math.PI/4,b=a+Math.PI/4;limb(g,[[Math.cos(a)*r,-6+Math.sin(a)*r*.82],[Math.cos(b)*r,-6+Math.sin(b)*r*.82]],.7,'#f7e6ae')}el(g,-13,-12,4,2,-.5,'#7fb04f');el(g,13,-4,4,2,.5,'#7fb04f')}
function kennel(g){paper(g,PX);g.fillStyle='#d9a45f';g.beginPath();g.rect(-13,-12,26,17);g.fill();poly(g,[[-17,-11],[0,-25],[17,-11]],'#c9412f');flat(g);g.fillStyle='#3a2718';g.beginPath();g.moveTo(-6,5);g.lineTo(-6,-4);g.quadraticCurveTo(0,-11,6,-4);g.lineTo(6,5);g.fill();for(const y of[-7,-1])limb(g,[[-12,y],[-8,y]],.9,'#a87438');limb(g,[[-10,-15],[0,-23],[10,-15]],1,'#ee7a5c');paper(g,PX*.6);el(g,14,5,5,2.4,0,'#5aa0c8');el(g,14,3.8,3.8,1.4,0,'#8a5a38')}
/* ---------- World 3, East Coast Park ----------
   Two eyes on stalks, as crabs have them */
const stalks=(g,p,o={})=>{for(const[x,y,X,Y]of p){flat(g);limb(g,[[x,y],[X,Y]],1.5,o.c||'#7a4a34');paper(g,PX*.5);bead(g,X,Y,2,'#fff',o.shut)}};
/* A crab's leg: hip, knee, tip */
const crableg=(g,x,y,k,t,c,w=2.6)=>{paper(g,PX*.6);limb(g,[[x,y],k],w,c);limb(g,[k,t],w*.72,c);flat(g)};

/* Land Hermit Crab: a striped turban shell on its back, purple-blue claws and red feelers. At rest only the claw shows in the door. */
function hermit(g,f){g.scale(1.12,1.12);const C='#5a5f96',D='#3f4270',O='#e08a4a',S='#f1dcb8',B='#c98a56',run=f>1&&f<6,q=run?[1,.2,-1,-.2][f-2]:.2,st=f===6||f===7,y=f===8?-1:st?-5:run?-3-(f%2):-3;
  if(f!==8){for(const[i,x]of[[0,1],[1,5],[2,9]])crableg(g,x,y-4,[x+5,y-9+i],[x+8+(i%2?-1:1)*q*3,Math.min(0,y+3)],i%2?D:C)}
  g.save();g.translate(-5,y-10);g.rotate(st?-.24:-.06);paper(g,PX);g.fillStyle=S;g.beginPath();g.moveTo(9,9);g.quadraticCurveTo(-10,12,-12,1);g.quadraticCurveTo(-13,-7,-8,-13);g.quadraticCurveTo(-7,-17,-3,-15);g.quadraticCurveTo(11,-13,12,0);g.quadraticCurveTo(12,7,9,9);g.fill();clipTo(g,()=>{g.moveTo(9,9);g.quadraticCurveTo(-10,12,-12,1);g.quadraticCurveTo(-13,-7,-8,-13);g.quadraticCurveTo(-7,-17,-3,-15);g.quadraticCurveTo(11,-13,12,0);g.quadraticCurveTo(12,7,9,9)},()=>{limb(g,[[-13,-6],[-2,-12],[9,-13]],2.4,B);limb(g,[[-13,-1],[-2,-8],[13,-7]],3,B);limb(g,[[-13,5],[-3,-1],[6,-1]],2.6,B);limb(g,[[-10,10],[-3,5],[3,7]],2.2,B)});flat(g);limb(g,[[-8,-13],[-3,-11],[1,-14]],1.1,'#a86c3e');el(g,7.6,3.4,4.8,5.8,.2,'#8a5636');g.restore();
  if(f===8){paper(g,PX);el(g,4,-6.4,4.6,4.2,.3,C);flat(g);el(g,3,-7.6,1.5,1,0,'#9a9fd0');limb(g,[[1,-5.4],[8,-5]],1,D);return}
  flat(g);limb(g,[[9,y-11],[17,y-18],[23+(f===1?2:0),y-15]],.9,O);limb(g,[[8,y-12],[14,y-21],[20,y-23]],.9,O);stalks(g,[[6,y-9,7,y-16-(f===1?1:0)],[9,y-8,11.4,y-15]],{c:O});paper(g,PX);el(g,7,y-6,5,4.4,.1,C);
  const X=st?20:13,Y=st?y-9:y-3;paper(g,PX);limb(g,[[8,y-4],[X-2,Y]],4,D);g.save();g.translate(X,Y);g.rotate(st?-.35:.35);paper(g,PX);poly(g,[[1,1],[9,3+(st?2:0)],[2,5]],D);el(g,1,0,5.4,4.6,0,C);poly(g,[[2,-3.8],[11,-1.4-(st?3:0)],[4,1.4]],C);flat(g);el(g,-.4,-1.6,1.7,1.1,0,'#9a9fd0');for(const a of[-1,1.6])el(g,a,1.8,.6,.6,0,'#c9ccec');g.restore()}

/* Yellow-spotted Mudskipper: goggle eyes on top of its head, a sail of a fin, arms for fins. */
function mudskipper(g,f){g.scale(1.12,1.12);const C='#7d7358',D='#54492f',B='#ddd0a4',Y='#f0c840',T='#6fb0c0';const up=f===6||f===7||f===3||f===4,y=f===7?-15:f===6?-9:up?-11:-6,r=f===7?-.34:up?-.2:-.12;
  const body=()=>{paper(g,PX);g.fillStyle=D;g.beginPath();g.moveTo(-14,0);g.quadraticCurveTo(-24,-8,-28,-5);g.quadraticCurveTo(-30,0,-27,4);g.quadraticCurveTo(-22,6,-14,2);g.fill();
    if(up||f===1){paper(g,PX);g.fillStyle=D;g.beginPath();g.moveTo(-8,-4);g.quadraticCurveTo(-7,-17,0,-17);g.quadraticCurveTo(4,-12,5,-5);g.fill();flat(g);limb(g,[[-6,-11],[0,-14.6],[2.6,-10]],1.6,T);limb(g,[[-1,-6],[-1,-13]],.8,B)}else{flat(g);limb(g,[[-10,-4],[-2,-8],[4,-5]],2,D)}
    paper(g,PX);g.fillStyle=C;const p=()=>{g.moveTo(-19,-1);g.quadraticCurveTo(-6,-8,8,-7);g.quadraticCurveTo(18,-7,18,0);g.quadraticCurveTo(17,5.6,8,5.6);g.quadraticCurveTo(-6,5,-19,1.6);g.closePath()};g.beginPath();p();g.fill();clipTo(g,p,()=>{limb(g,[[-18,5],[2,6],[18,5]],4.6,B);limb(g,[[-14,-2],[0,-2.6],[9,-2]],2,D);for(let i=0;i<12;i++)el(g,-12+i*2.3,-3.6+((i*7)%5)*1.2,.9,.8,0,Y)});flat(g);limb(g,[[9,2.6],[13,3.6],[17.6,1.4]],1,D);
    for(const[a,b]of[[7,-8.6],[12.6,-8]]){paper(g,PX*.7);el(g,a,b,3.6,3.5,0,C);if(f===8)limb(g,[[a-2,b],[a,b+1],[a+2,b]],1,'#2c1f14');else{flat(g);el(g,a+.4,b,2.5,2.5,0,'#f2e3b4');el(g,a+.8,b,1.5,1.7,0,'#1a1418');el(g,a+1.3,b-.7,.5,.5,0,'#fff')}}
    if(f===6){el(g,16.6,2,2.6,3.4,-.3,'#a8434a')}paper(g,PX);const a=up?[[4,4],[7,11],[2,15]]:[[4,4],[9,6],[8,8.6]];limb(g,a,4,C);flat(g);const e=a[2];for(const d of[-2.6,0,2.6])limb(g,[e,[e[0]+d,e[1]+3]],1.4,D)};
  g.save();g.translate(0,y-2);g.rotate(r+(f===2||f===5?-.1:0));body();g.restore()}

/* Fiddler Crab: a banded shell, red legs, and one white claw as big as the rest of it. Frame 1 waves. */
function fiddler(g,f){g.scale(1.14,1.14);const C='#3a3f4a',W='#f4efe2',R='#d8442c',O='#f07a3e',run=f>1&&f<6,q=run?[1,.2,-1,-.2][f-2]:0,y=f===8?-6:run?-9-(f%2):-9.5,st=f===6||f===7;
  for(const s of[-1,1])for(let i=0;i<3;i++){const w=run?Math.sin((f-2)*Math.PI/2+i*2+(s>0?1.5:0))*2.4:0;crableg(g,s*7,y+1,[s*(12+i*2.4),y-4+i*2.6],[s*(14+i*2.6)+w,Math.min(0,-1.6+i*.8-(w>1?2:0))],R)}
  paper(g,PX);const p=()=>{g.moveTo(-11,y-6);g.quadraticCurveTo(0,y-9.6,11,y-6);g.quadraticCurveTo(11,y+4,5,y+6);g.lineTo(-5,y+6);g.quadraticCurveTo(-11,y+4,-11,y-6)};g.fillStyle=C;g.beginPath();p();g.fill();clipTo(g,p,()=>{for(const a of[-3.6,.4,4.2])limb(g,[[-12,y+a],[-4,y+a-1.6],[4,y+a+1],[12,y+a-.6]],1.5,W);el(g,0,y+7,6,2.4,0,O)});
  stalks(g,[[-4,y-7,-4.6,y-(f===8?9:15)],[4,y-7,4.6,y-(f===8?9:15)]],{c:R,shut:f===8});flat(g);if(f!==8)limb(g,[[-1.6,y+3.4],[0,y+4.4],[1.6,y+3.4]],1,'#1a1418');
  paper(g,PX*.7);limb(g,[[-8,y+1],[-10,y+5],[-6,y+5.6]],2.2,R);el(g,-5,y+5.2,2.2,1.7,0,W);
  const[X,Y,r]=st?[17,y-6,-.3]:f===1?[13,y-15,-1.2]:f===8?[7,y+2,.1]:[11,y+1,-.1];paper(g,PX);limb(g,[[8,y],[X-1,Y+2]],4,R);g.save();g.translate(X,Y);g.rotate(r);g.scale(1.16,1.16);paper(g,PX);el(g,0,0,7.4,6,0,O);poly(g,[[1,1],[17,4.6+(st?3:0)],[4,6]],W);g.fillStyle=W;g.beginPath();g.moveTo(-1,-5.8);g.quadraticCurveTo(12,-8-(st?3:0),18,-.6-(st?3:0));g.quadraticCurveTo(8,-2,3,1.6);g.fill();flat(g);el(g,-2,-2,2.4,1.6,-.3,'#ffb380');for(const a of[7,11])el(g,a,-2.6-(st?2:0),.9,.7,0,'#e0d3bc');g.restore()}

/* House Crow: black face, wings and tail, a grey neck and chest, a stout bill. */
function crow(g,f){g.scale(1.22,1.22);const C='#2a2b36',G='#8d8f9c',S='#4a5078';
  const head=(x,y,o={})=>{g.save();g.translate(x,y);g.rotate(o.tilt||0);paper(g,PX);if(o.open){g.save();g.rotate(.44);poly(g,[[3,0],[12.6,1],[3,3]],'#15161c');g.restore();flat(g);poly(g,[[3,0],[9,.4],[7.4,3.6]],'#c84a5a');paper(g,PX)}g.fillStyle='#15161c';g.beginPath();g.moveTo(3,-3.6);g.quadraticCurveTo(12,-3.4,15,2);g.quadraticCurveTo(9,1.6,3,2.6);g.fill();el(g,0,0,6.8,6.2,0,C);flat(g);el(g,-1.4,-3,3,1.4,-.3,S);bead(g,2.2,-1,1.6,'#6b6f86',o.shut,G);g.restore()};
  const tl=(x,y,r)=>{g.save();g.translate(x,y);g.rotate(r);paper(g,PX);poly(g,[[1,-3],[-15,-4],[-16.4,0],[-15,4],[1,3]],C);flat(g);limb(g,[[-2,0],[-14,0]],1,S);g.restore()};
  if(f<2||f===8||f===6){const l=f===6?.4:0;for(const x of[-1.6,3])shank(g,x,-6,x+.4,'#15161c',1.7,3.4);g.save();g.translate(0,-6);g.rotate(l);g.translate(0,6);tl(-6,-8,-.56);paper(g,PX);el(g,.6,-13,7.6,9.6,.4,G);paper(g,PX);el(g,-3.4,-11.6,4.8,9,.56,C);flat(g);for(const a of[0,3])limb(g,[[-3-a*.6,-16+a],[-7,-8+a]],1,S);paper(g,PX*.6);limb(g,[[4,-18],[5.6,-23]],8,G);head(6.4,-25.6+(f===1?.6:0),{shut:f===8,open:f===1||f===6,tilt:f===8?.26:f===1?-.24:0});g.restore();return}
  const up=f===7?.7:FLAP[f-2],y=-14;wing(g,3,y-2,up*.9,10,23,'#1d1e27');tl(-9,y+.4,0);paper(g,PX);el(g,0,y,12,6.4,-.08,G);clipTo(g,()=>g.ellipse(0,y,12,6.4,-.08,0,7),()=>el(g,-6,y-2,8,5,0,C));head(12.6,y-3.6,{open:f===7});wing(g,-1,y-2,up,11,24,C,'#1d1e27',S)}

/* Sandfish, a sea cucumber: a fat grey loaf with dark creases and a cream belly. It throws its sticky threads backwards, so frame 6 shows its other end. */
function cucumber(g,f){g.scale(1.16,1.16);const C='#8f8a78',D='#4c483c',B='#ece2c4',run=f>1&&f<6,s=run?[0,.6,1,.5][f-2]:f===1?.2:0,st=f===6||f===7,w=19-s*4,h=8.6+s*2,y=-h+.6;
  const p=()=>{g.moveTo(-w,y+1);g.bezierCurveTo(-w-1,y-h*1.02,-w*.5,y-h*1.1,0,y-h*(1+s*.24));g.bezierCurveTo(w*.6,y-h*1.1,w+2,y-h*.8,w+1,y+1);g.bezierCurveTo(w+1,y+h*.92,w*.6,y+h*.96,0,y+h*.94);g.bezierCurveTo(-w*.6,y+h*.96,-w,y+h*.9,-w,y+1)};
  paper(g,PX);g.fillStyle=C;g.beginPath();p();g.fill();clipTo(g,p,()=>{el(g,0,y+h*1.1,w*1.1,h*.62,0,B);for(let i=0;i<7;i++){const x=-w*.8+i*w*.27;limb(g,[[x,y-h],[x+1.6,y-h*.3],[x+.4,y+h*.3]],1.9,D)}for(let i=0;i<16;i++)el(g,-w+3+((i*.618)%1)*(w*2-6),y-h*.6+((i*.37)%1)*h,.8,.8,0,i%2?'#c9c3a8':'#2e2b22');el(g,-w*.3,y-h*.8,w*.5,1.6,-.06,'#aaa592')});
  if(st){flat(g);el(g,w+.4,y,3,4,0,'#5c3a34');for(const[a,b]of[[-6,-3],[0,1],[6,4]])limb(g,[[w+1,y+a*.3],[w+6,y+a*.6+b*.4],[w+13,y+a]],1.7,'#fffaf0')}
  else{flat(g);const n=f===8?0:5;for(let i=0;i<n;i++){const a=-.9+i*.45;limb(g,[[w,y+1],[w+4,y+1+Math.sin(a)*4],[w+6+(f===1?1:0),y+1+Math.sin(a)*7]],1.5,'#d9c9a0')}for(const m of[4,10])if(f===8)limb(g,[[w-m-1.4,y-2],[w-m,y-1],[w-m+1.4,y-2]],1,'#1a1418');else{el(g,w-m,y-2,1.7,1.9,0,'#fff');el(g,w-m+.4,y-1.8,1,1.2,0,'#1a1418')}limb(g,[[w-8.6,y+2],[w-7,y+3],[w-5.4,y+2]],1,'#1a1418')}}

/* Mangrove Horseshoe Crab: a glossy brown helmet, a spiny hind part and a long spike. Frame 6 ploughs, spike up. */
function horseshoe(g,f){g.scale(1.2,1.2);const C='#94682f',D='#64431c',L='#c99a55',run=f>1&&f<6,q=run?[1,0,-1,0][f-2]:0,st=f===6||f===7,y=f===8?-1:-2.4-(run?f%2:0);
  g.save();g.translate(0,y);g.rotate(st?.1:0);flat(g);if(f!==8)for(let i=0;i<4;i++){const x=-2+i*4.4;limb(g,[[x,-3],[x+1.6+q*(i%2?2:-2),3]],2,D)}
  paper(g,PX);limb(g,[[-14,-4],[-24,st?-14:-5+q],[-34,st?-24:-3+q*1.4]],2.4,D);
  paper(g,PX);g.fillStyle=D;g.beginPath();g.moveTo(-3,-13);g.quadraticCurveTo(-14,-11,-18,-3);g.lineTo(-15,1);g.lineTo(-2,1);g.fill();flat(g);for(let i=0;i<4;i++)poly(g,[[-17+i*3.2,-3+i*.9],[-20+i*3,1.4+i*.6],[-15+i*3.2,.6]],D);limb(g,[[-14,-4],[-8,-8],[-3,-9]],1,L);
  paper(g,PX);g.fillStyle=C;g.beginPath();g.moveTo(-7,1);g.quadraticCurveTo(-8,-15,4,-16);g.quadraticCurveTo(17,-15,21,-1);g.quadraticCurveTo(21,2,16,1.6);g.quadraticCurveTo(6,-1,-7,1);g.fill();flat(g);g.fillStyle=L;g.beginPath();g.moveTo(-1,-12);g.quadraticCurveTo(5,-15,11,-10.4);g.quadraticCurveTo(5,-11.6,-1,-12);g.fill();limb(g,[[-4,-3],[5,-5.4],[17,-1.6]],1.2,D);el(g,8,-6.6,3,2.6,.2,D);if(f===8)limb(g,[[6.6,-6.8],[8.2,-6],[9.8,-6.6]],1,L);else{el(g,8.4,-6.8,2,2,0,'#f3e6c0');el(g,9,-6.7,1.1,1.3,0,'#1a1418');el(g,9.3,-7.3,.4,.4,0,'#fff')}el(g,14.6,-4.4,1,.8,.4,L);g.restore()}

/* Porcupinefish: big soft eyes, a beaky smile, brown blotches. When it strikes it is a ball of spines. */
function puffer(g,f){g.scale(1.16,1.16);const C='#d9b878',D='#8a6238',B='#fff6e2',st=f===6||f===7,run=f>1&&f<6,R=st?15:9.6,y=st?-18:f===8?-9.4:-12-(run?[0,1.4,2,1.2][f-2]:f===1?1:0);
  const w=run?[.3,-.2,-.4,.2][f-2]:0;g.save();g.translate(-R*.9-1,y);g.rotate(w);paper(g,PX);g.fillStyle=C;g.beginPath();g.moveTo(2,-2);g.quadraticCurveTo(-7,-8,-10,-5);g.quadraticCurveTo(-11,0,-10,5);g.quadraticCurveTo(-7,8,2,2);g.fill();flat(g);for(const a of[-3,0,3])limb(g,[[-2,a*.4],[-8.4,a]],.8,D);g.restore();
  const n=st?26:15;flat(g);for(let i=0;i<n;i++){const a=i*2*Math.PI/n,x=Math.cos(a),z=Math.sin(a);if(!st&&x>.72)continue;const l=st?8.4:2.6,b=st?0:-.7;poly(g,[[x*R*(st?1:1.16)-z*1.3,y+z*R*.95+x*1.3],[x*(R*(st?1:1.16)+l)+b*l,y+z*(R*.95+l)],[x*R*(st?1:1.16)+z*1.3,y+z*R*.95-x*1.3]],st&&i%2?'#b48a52':'#e9d3a4')}
  paper(g,PX);const rx=st?R:R*1.2;el(g,0,y,rx,R*.96,0,C);clipTo(g,()=>g.ellipse(0,y,rx,R*.96,0,0,7),()=>{el(g,1,y+R*.86,rx,R*.7,0,B);for(const[a,b,c]of[[-.5,-.6,.34],[.16,-.86,.3],[-.8,-.06,.24]])el(g,a*rx,y+b*R,c*R*1.3,c*R,0,D);for(let i=0;i<12;i++)el(g,rx*(-.8+((i*.618)%1)*1.3),y+R*(-.6+((i*.37)%1)),.7,.7,0,'#6b4826')});
  if(st){flat(g);for(let i=0;i<9;i++){const a=i*2.4,q=R*.62*Math.sqrt((i+.5)/9),x=Math.cos(a)*q-3,z=Math.sin(a)*q*.9;poly(g,[[x-1,y+z],[x-2.6,y+z-4.4],[x+1,y+z]],'#fff3d2')}}
  flat(g);const ex=rx*.42,ey=y-R*.24;if(f===8)limb(g,[[ex-3,ey],[ex,ey+1.6],[ex+3,ey]],1.2,'#1a1418');else{el(g,ex,ey,4.2,4.3,0,'#fff');el(g,ex+.6,ey,2.8,3,0,'#24507a');el(g,ex+.8,ey,1.8,2,0,'#1a1418');el(g,ex+1.6,ey-1.2,.9,.9,0,'#fff')}el(g,rx*.86,y+R*.24,2.6,2.2,.2,'#e8a88a');limb(g,[[rx*.86-1.6,y+R*.24+.2],[rx*.86+2,y+R*.24]],.9,'#7a3a2c');
  paper(g,PX*.7);g.fillStyle='#efd9a2';const fx=-rx*.1,fy=y+R*.2,k=run?w*4:0;g.beginPath();g.moveTo(fx+2,fy);g.quadraticCurveTo(fx-5,fy-4+k,fx-6,fy+1+k);g.quadraticCurveTo(fx-5,fy+5+k,fx+2,fy+2);g.fill()}

/* Blue-spotted Ray: a sand-coloured disc with bright blue spots, eyes on top, a striped whip of a tail. Frame 6 stings over its own head. */
function ray(g,f){g.scale(1.18,1.18);const C='#c9a24a',D='#93702c',S='#2f9bea',run=f>1&&f<6,q=run?[1,.2,-1,-.2][f-2]:f===1?.4:0,st=f===6||f===7,y=f===8?-3.6:run||st?-12:-6;
  paper(g,PX);const tail=st?[[-14,y],[-32,y-6],[-26,y-34],[10,y-26]]:[[-14,y],[-24,y-1+q*2],[-34,y+3-q*3],[-44,y-1+q*4]];limb(g,tail,3,D);flat(g);limb(g,tail,1.2,S);const e=tail[3];if(st)poly(g,[[e[0]-3,e[1]-2],[e[0]+8,e[1]+4],[e[0]-3,e[1]+2.4]],'#fff6df');
  const p=()=>{g.moveTo(22,y-1);g.bezierCurveTo(14,y-9-q*2,2,y-10-q*4,-6,y-8-q*5);g.bezierCurveTo(-15,y-6-q*2,-20,y-1,-17,y+1.4);g.bezierCurveTo(-14,y+6+q*4,-4,y+7+q*5,4,y+5+q*3);g.bezierCurveTo(12,y+4,20,y+3,22,y-1)};paper(g,PX);g.fillStyle=C;g.beginPath();p();g.fill();clipTo(g,p,()=>{limb(g,[[24,y+3],[4,y+8+q*3],[-20,y+4]],2.6,'#efe0b0');for(const[a,b,c]of[[-12,-3,1.8],[-8,2,2],[-5,-5.6,1.7],[-3,-1,2.1],[1,3,1.8],[2.6,-5,1.9],[5,0,1.6],[-15,.6,1.4],[16,1,1.2],[10,3,1.5]])el(g,a,y+b,c,c*.78,0,S)});
  for(const[a,b]of[[9,-7],[14,-5.4]]){paper(g,PX*.7);el(g,a,y+b,3,2.8,0,C);flat(g);if(f===8)limb(g,[[a-1.6,y+b],[a,y+b+.8],[a+1.6,y+b]],1,'#1a1418');else{el(g,a+.4,y+b,2,2,0,'#f5dd7a');el(g,a+.7,y+b,1.1,1.5,0,'#1a1418');el(g,a+1.1,y+b-.6,.4,.4,0,'#fff')}}}

/* Hawksbill Turtle: a shell of overlapping amber and brown plates, dark scales with pale seams, a hooked beak. */
function hawksbill(g,f){g.scale(1.3,1.3);const C='#5d4630',S='#8a5526',A='#d99a45',B='#f0dca8',run=f>1&&f<6,q=run?[1,.2,-1,-.2][f-2]:.2,st=f===6||f===7,y=f===8?-7:-8.6;
  const scales=(n,x,z,w,h)=>{for(let i=0;i<n;i++)el(g,x+w*(((i*.618)%1)*2-1),z+h*(((i*.37)%1)*2-1),.7,.6,0,B)};
  const flip=(x,a,far)=>{g.save();g.translate(x,y+3);g.rotate(a);paper(g,PX);g.fillStyle=far?'#46331f':C;g.beginPath();g.moveTo(-3,-3);g.quadraticCurveTo(6,3,5,15);g.quadraticCurveTo(-3,13,-5,3);g.fill();flat(g);if(!far)scales(7,1,6,2.6,5);g.restore()};
  flip(10,-.5+q*.6,1);flip(-10,.9-q*.3,1);
  const X=f===8?19:st?25:20,Y=f===8?-5:st?-14:-12-(f===1?1.6:0);paper(g,PX);limb(g,[[11,y],[X-3,Y+1]],7.4,C);flat(g);limb(g,[[12,y+2.4],[X-3,Y+3.6]],2.4,B);
  g.save();g.translate(X,Y);g.rotate(st?-.1:0);if(st){g.save();g.rotate(.5);paper(g,PX);el(g,4,2.6,4.6,2,0,A);g.restore();flat(g);poly(g,[[0,1],[8.6,-.4],[6,5.6]],'#b8434e')}paper(g,PX);el(g,0,0,6.6,5.4,0,C);g.fillStyle=A;g.beginPath();g.moveTo(3,-3.6);g.quadraticCurveTo(10.6,-3,11,4);g.quadraticCurveTo(8,1.8,3,2.4);g.fill();flat(g);for(const[a,b]of[[-3,-3],[-.4,-4],[-4,.4],[-1.6,2.8]])limb(g,[[a-1,b],[a+1,b+.3]],.7,B);bead(g,2,-1,1.7,B,f===8,B);g.restore();
  const p=()=>{g.moveTo(-19,y+4);g.quadraticCurveTo(-18,y-9,-2,y-12);g.quadraticCurveTo(12,y-10,15,y+2);g.quadraticCurveTo(8,y+5.6,-4,y+5.6);g.quadraticCurveTo(-14,y+6,-19,y+4)};paper(g,PX);g.fillStyle=S;g.beginPath();p();g.fill();clipTo(g,p,()=>{for(const[a,b]of[[-12,-3],[-5,-7],[3,-7.6],[9,-3.4]]){poly(g,[[a-6,y+b-2],[a+1,y+b-6],[a+6,y+b],[a,y+b+6.6]],'#5f3516');for(const d of[-3,-1,1,3])limb(g,[[a+d*.4,y+b+5],[a+d*1.2,y+b-3]],1,A)}limb(g,[[-20,y+4.4],[-4,y+4.6],[16,y+2]],2.6,A)});flat(g);for(let i=0;i<7;i++)limb(g,[[-16+i*4.6,y+3.2],[-17+i*4.6,y+5.6]],.8,'#5f3516');
  flip(8,.7-q*.7);flip(-13,1.2+q*.3)}

/* Day Octopus: a tall rust-red mantle mottled with cream, a gold eye with a slit, arms that curl. Frame 6 throws them all out. */
function octopus(g,f){g.scale(1.3,1.3);const C='#a8482f',D='#7a2f22',S='#f2cdb0',run=f>1&&f<6,st=f===6||f===7,ph=run?(f-2)*Math.PI/2:f===1?1:0,y=f===8?-9:st?-17:-13;
  const arm=(i,far)=>{const s=i-3.5,a=st?[s*3,y+4]:[s*2.2,y+5],w=Math.sin(ph+i*1.8)*3,sg=s<0?-1:1;const z=st?[[a[0]+s*3,y-2+Math.abs(s)*1.4],[s*9,y-10+Math.abs(s)*4],[s*9.4+sg*3,y-6+(i%2?-8:7)]]:[[s*4,-4],[s*5.4+w,1],[s*6+sg*5+w,-2-(i%2)*3-(f===1&&i===7?7:0)]];paper(g,PX);limb(g,[a,...z],far?3.6:4.2,far?D:C);flat(g);if(!far)for(const u of[.45,.65,.85]){const q=[a,...z],e=[0,1].map(j=>(1-u)**3*q[0][j]+3*u*(1-u)**2*q[1][j]+3*u*u*(1-u)*q[2][j]+u**3*q[3][j]);el(g,e[0],e[1]+.9,1,.9,0,S)}};
  for(const i of[1,3,4,6])arm(i,1);
  g.save();g.translate(0,y);g.rotate(f===8?-.5:st?.12:run?.3:-.12);paper(g,PX);const p=()=>{g.moveTo(-6,3);g.bezierCurveTo(-15,-8,-13,-23,-4,-24);g.bezierCurveTo(8,-24,11,-9,6.4,3);g.closePath()};g.fillStyle=C;g.beginPath();p();g.fill();clipTo(g,p,()=>{for(let i=0;i<14;i++)el(g,-10+((i*.618)%1)*17,-22+((i*.37+.1)%1)*20,1.5+(i%3)*.6,1.1+(i%2)*.6,i,i%3?'#d97f5a':D);el(g,-7,-14,2,6,.1,'#c96a4a')});g.restore();
  paper(g,PX);el(g,1,y+2,8.6,5.8,0,C);for(const s of[-2.4,5]){paper(g,PX*.7);el(g,s,y-2,3.4,3.2,0,'#c4603f');flat(g);if(f===8)limb(g,[[s-2,y-2],[s,y-1],[s+2,y-2]],1,D);else{el(g,s+.3,y-2,2.3,2.2,0,'#f6d25a');el(g,s+.4,y-1.9,2,.9,0,'#1a1418');el(g,s+1.1,y-2.9,.5,.5,0,'#fff')}}
  for(const i of[0,2,5,7])arm(i)}

/* Indo-Pacific Humpback Dolphin: born grey, pink when grown. A long beak, a low hump under the fin. */
function dolphin(g,f){g.scale(1.42,1.42);const C='#f2a3ad',D='#d9808f',B='#fde3e0',G='#a9a3b4';
  const fish=(x,y,r,b,o={})=>{g.save();g.translate(x,y);g.rotate(r);const F=()=>{g.moveTo(-23,b*4+1);g.quadraticCurveTo(-10,-7-b*2,2,-8.6);g.quadraticCurveTo(12,-9,16,-4);g.lineTo(26,-1.6);g.quadraticCurveTo(27.6,.2,25.6,1);g.lineTo(15,3);g.quadraticCurveTo(4,8.6,-8,5.4);g.quadraticCurveTo(-17,4+b*2,-23,b*4+3)};
    paper(g,PX);g.save();g.translate(-22,b*4+2);g.rotate(b*.5);g.fillStyle=D;g.beginPath();g.moveTo(2,-2);g.quadraticCurveTo(-6,-9,-12,-9);g.quadraticCurveTo(-8,-2,-8,0);g.quadraticCurveTo(-9,3,-12,8);g.quadraticCurveTo(-5,8,2,2);g.fill();g.restore();
    paper(g,PX);g.fillStyle=D;g.beginPath();g.moveTo(-9,-6);g.quadraticCurveTo(-5,-9.4,-3,-9.4);g.quadraticCurveTo(-6,-14,-9,-14.4);g.quadraticCurveTo(0,-15,5,-7.4);g.fill();
    if(o.open){paper(g,PX);poly(g,[[13,2],[25,6.6],[13,5.4]],D);flat(g);poly(g,[[14,1.6],[24.6,1],[23,5.4]],'#c84a5a')}
    paper(g,PX);g.fillStyle=C;g.beginPath();F();g.fill();clipTo(g,F,()=>{el(g,4,7,20,5,-.04,B);for(let i=0;i<11;i++)el(g,-14+((i*.618)%1)*26,-6+((i*.37)%1)*7,1,.8,0,G)});flat(g);limb(g,[[25,.2],[18,.6],[14,-.4]],.9,D);if(o.shut)limb(g,[[10.6,-2],[12,-1.2],[13.4,-2]],1,'#5a3a44');else bead(g,12,-2,1.5,0);
    paper(g,PX*.8);g.fillStyle=D;g.beginPath();g.moveTo(5,3);g.quadraticCurveTo(3,10,-3,12);g.quadraticCurveTo(-3,6,0,3);g.fill();g.restore()};
  if(f<2)fish(0,-9,-.12-f*.06,f?-.7:-.2,{open:f===1});else if(f===8)fish(0,-8,0,.2,{shut:1});else if(f===6)fish(0,-14,.42,-.9,{open:1});else if(f===7)fish(0,-20,-.34,.8);else fish(0,-10-(f%2)*3,[-.1,0,.1,0][f-2],[1,.2,-1,-.2][f-2])}

/* Saltwater Crocodile: long, low and armoured, two rows of scutes along the tail, teeth that show with its mouth shut. Frame 6 has a human's leg to spin with; 7 is belly up. */
function croc(g,f){g.scale(1.62,1.62);const C='#6f7446',D='#454a2a',B='#e6dba6',L='#8f9560',run=f>1&&f<6,q=run?[1,.2,-1,-.2][f-2]:0,y=f===8?-6:-9;
  const leg=(x,a,c)=>{paper(g,PX);limb(g,[[x,y+2],[x+(a>0?4:-3),y+5],[x+a*4,-1.6]],4.6,c);flat(g);for(const d of[0,2,4])limb(g,[[x+a*4,-1.4],[x+a*4+2+d,-.4]],1.4,c)};
  if(f===7||f===6){/* the roll: seen from below, then from above */const up=f===6;g.save();g.translate(0,-13);g.rotate(up?.05:-.05);
    paper(g,PX);g.fillStyle=up?D:'#cfc489';g.beginPath();g.moveTo(-10,-6);g.quadraticCurveTo(-28,-6,-44,up?6:-6);g.quadraticCurveTo(-28,5,-10,6);g.fill();for(const[a,s]of[[-9,-1],[-9,1],[9,-1],[9,1]]){paper(g,PX);limb(g,[[a,s*5],[a-3,s*11],[a+2,s*13]],4,up?C:B)}
    paper(g,PX);el(g,0,0,15,8.4,0,up?C:B);flat(g);if(up)for(let r=-1;r<2;r++)for(let i=0;i<7;i++)el(g,-12+i*4,r*4,1.4,1,0,D);else for(let i=0;i<7;i++)limb(g,[[-11+i*3.6,-6.6],[-10+i*3.6,0],[-11+i*3.6,6.6]],.9,'#c2b678');if(up)for(let i=0;i<7;i++)el(g,-16-i*3.6,-1+i*.8,1.3,1.1,0,L);
    paper(g,PX);g.fillStyle=up?C:B;g.beginPath();g.moveTo(11,-6);g.quadraticCurveTo(20,-7,36,-6.4);g.lineTo(37,-3);g.lineTo(18,-.4);g.lineTo(11,0);g.fill();g.fillStyle=up?D:'#cfc489';g.beginPath();g.moveTo(11,6);g.quadraticCurveTo(20,7,34,7.4);g.lineTo(35,4);g.lineTo(18,.8);g.lineTo(11,0);g.fill();flat(g);poly(g,[[16,0],[35,-3],[33,4]],'#b8434e');for(let i=0;i<5;i++){poly(g,[[20+i*3.4,-1-i*.5],[22+i*3.4,-1.2-i*.5],[21+i*3.4,1.6-i*.3]],'#fff');poly(g,[[20+i*3.2,1.6+i*.5],[22+i*3.2,1.8+i*.5],[21+i*3.2,-.8+i*.4]],'#fff')}if(up)bead(g,16,-4.4,1.6,'#e8c24a');g.restore();return}
  leg(-9,-q+.2,D);leg(11,q+.2,D);
  paper(g,PX);const t=q*3;g.fillStyle=C;g.beginPath();g.moveTo(-10,y-5);g.bezierCurveTo(-22,y-3,-32,y+4+t,-46,y+3-t);g.bezierCurveTo(-34,y+9+t,-20,y+7,-9,y+5);g.fill();flat(g);for(let i=0;i<8;i++){const u=i/8,x=-12-u*28,z=y-5.4+u*7.6+t*u*(1-u)*2;poly(g,[[x-2.4,z+1.4],[x-1,z-3.4],[x+2.2,z+.6]],D)}
  const p=()=>{g.moveTo(-14,y+2);g.quadraticCurveTo(-12,y-7.4,2,y-7.6);g.quadraticCurveTo(15,y-7,17,y);g.quadraticCurveTo(12,y+6.4,0,y+6.2);g.quadraticCurveTo(-12,y+6.4,-14,y+2)};paper(g,PX);g.fillStyle=C;g.beginPath();p();g.fill();clipTo(g,p,()=>{limb(g,[[-15,y+6],[0,y+7.6],[18,y+4]],4.6,B);for(let r=0;r<3;r++)for(let i=0;i<8;i++)el(g,-11+i*3.7+(r%2)*1.6,y-4.4+r*3,1.3,1,0,r?L:D)});flat(g);for(let i=0;i<7;i++)poly(g,[[-10+i*3.7,y-6+Math.abs(i-3)*.3],[-8.6+i*3.7,y-9.6+Math.abs(i-3)*.3],[-6.6+i*3.7,y-6.2+Math.abs(i-3)*.3]],D);
  const X=15,Y=y-1.6-(f===1?1:0),op=f===1?.5:0;g.save();g.translate(X,Y);g.save();g.rotate(op*.5);paper(g,PX);g.fillStyle=B;g.beginPath();g.moveTo(-3,2);g.lineTo(26,3);g.quadraticCurveTo(28,5,25,6);g.quadraticCurveTo(10,8,-4,6);g.fill();flat(g);for(let i=0;i<6;i++)poly(g,[[7+i*3.2,3.2],[8.8+i*3.2,3.2],[8+i*3.2,.4]],'#fff');g.restore();if(op){flat(g);poly(g,[[3,2],[24,-7],[24,6]],'#b8434e')}
  g.rotate(-op*.75);paper(g,PX);g.fillStyle=C;g.beginPath();g.moveTo(-5,4);g.quadraticCurveTo(-5,-6,3,-6);g.quadraticCurveTo(8,-6,10,-2);g.lineTo(23,-1.6);g.quadraticCurveTo(28,-2.6,28,.6);g.quadraticCurveTo(28,3.4,24,3.4);g.quadraticCurveTo(10,5,-5,4);g.fill();flat(g);for(let i=0;i<6;i++)poly(g,[[8+i*3,3.4],[10+i*3,3.3],[9+i*3,6.2]],'#fff');el(g,25.4,-1.4,1.4,1,0,D);for(let i=0;i<5;i++)el(g,11+i*2.8,.8,.7,.6,0,D);limb(g,[[-3,1.6],[2,3]],1,D);paper(g,PX*.7);el(g,4,-5.4,3.4,2.9,0,L);bead(g,4.6,-5.4,1.6,'#e8c24a',f===8,D);if(f!==8)limb(g,[[1.8,-7.6],[6.8,-7]],1.5,D);g.restore();
  leg(-12,q+.2,C);leg(7,-q+.2,C)}

/* Their homes: a tide pool in the sand, with a shell and a starfish */
function tide(g){paper(g,PX);el(g,0,0,18.6,8.6,0,'#ecd29a');flat(g);el(g,0,-.4,15.6,6.4,0,'#f8e6bc');el(g,-.6,-.4,13.4,5.2,0,'#46a9c9');el(g,-3,-1.8,7,1.7,0,'#9be0ea');el(g,5,1.6,4.6,1.1,0,'#7fd0de');paper(g,PX*.6);for(let i=0;i<5;i++){const a=i*Math.PI*2/5-.3;limb(g,[[13,3],[13+Math.cos(a)*4,3+Math.sin(a)*2.8]],2.2,'#f0764a')}flat(g);el(g,13,3,1.2,1,0,'#ffc08a');paper(g,PX*.6);g.fillStyle='#fff2ea';g.beginPath();g.moveTo(-14,5);g.quadraticCurveTo(-19,0,-14,-1.4);g.quadraticCurveTo(-9,0,-14,5);g.fill();flat(g);for(const a of[-2,0,2])limb(g,[[-14,4],[-14+a,0]],.7,'#e0a48e')}

/* ---------- Fatty, Poppy and Fred: the user's own three cats, one Secret unit ----------
   Fatty is a small-headed, round tortoiseshell, Poppy a mostly white calico with a pink collar, Fred a big fluffy brown tabby with ear tufts.
   These wrap catHead, catBody and tail; each new look only shows on a cat whose CATS entry asks for it (mark, fluff, ruff, tuft, bush, pinkcollar, tailc). */
const oH=catHead,oB=catBody;
// seeded mottling for a tortoiseshell
const BL=[[-.55,-.5,.32,.42,'o'],[.15,-.75,.3,.35,'d'],[.6,-.2,.22,.3,'o'],[-.1,-.1,.25,.22,'d'],[-.75,.2,.2,.25,'d'],[.35,.3,.2,.18,'o'],[-.35,-.85,.18,.16,'d']];
catBody=function(g,C,x,y,a,b,r){if(C.fluff){paper(g,PX);g.fillStyle=C.coat;g.beginPath();for(let i=0;i<=48;i++){const t=i/48*Math.PI*2,k=i%2?1:1+C.fluff;const px=Math.cos(t)*a*k,py=Math.sin(t)*b*k;g.lineTo(x+px*Math.cos(r)-py*Math.sin(r),y+px*Math.sin(r)+py*Math.cos(r))}g.fill();flat(g)}oB(g,C,x,y,a,b,r);if(C.mark!=='tortie')return;
  clipTo(g,()=>g.ellipse(x,y,a,b,r,0,7),()=>{g.translate(x,y);g.rotate(r);g.globalAlpha=.9;for(const[u,v,p,q,c]of BL)el(g,u*a,v*b,p*a,q*b,u*2,c==='o'?C.or:C.dark);
   g.globalAlpha=.55;for(let i=-2;i<=2;i++)limb(g,[[i*a*.34+1,-b-1],[i*a*.34-.5,-b*.55],[i*a*.34+.4,-b*.1]],1.4,C.dark)})};
catHead=function(g,C,x,y,o){const s=C.head||1;g.save();g.translate(x,y+(1-s)*6);g.scale(s,s);oH(g,C,0,0,o);
  if(C.mark==='tortie'){clipTo(g,()=>g.ellipse(0,0,10,8.6,0,0,7),()=>{g.globalAlpha=.85;el(g,-6.5,-4.5,5,5,.3,C.or);el(g,6.5,-5.5,4.5,4,-.3,C.dark);el(g,-1,-7,3,2.5,0,C.dark);el(g,7,3,3,3,0,C.or);
    g.globalAlpha=.6;for(const t of[-2.6,0,2.6])limb(g,[[t,-9],[t*.8,-5.4]],1.2,C.dark)});
    // redraw eyes, nose and mouth on top of the mottling
    const b=C.big||1;for(const t of[-3.4,5]){if(o.shut)limb(g,[[t-1.7,.1],[t,1.5],[t+1.7,.1]],1.1,'#2b2018');else{el(g,t,-.2,2.05*b,2.35*b,0,C.eye);el(g,t+.35,-.2,1.05*b,1.95*b,0,'#1f1712');el(g,t+.8,-1.1,.6*b,.6*b,0,'#fff')}}
    el(g,1.6,4.2,4.2,2.8,0,C.belly);poly(g,[[.4,2.4],[2.8,2.4],[1.6,3.8]],'#3b2a24');
    if(o.open){el(g,1.6,5.6,2,1.7,0,'#7a2d2d')}else limb(g,[[-.4,4.7],[1.6,4.9],[3.6,4.7]],.7,'#2b2018');
    g.globalAlpha=.75;for(const t of[-1,1])for(const d of[0,1.6])limb(g,[[1.6+t*5,3.2+d],[1.6+t*10,2.4+d*1.5]],.45,'#fff')}
  g.restore()};
const oH2=catHead;
catHead=function(g,C,x,y,o){if(C.ruff){const s=C.head||1;g.save();g.translate(x,y);g.scale(s,s);paper(g,PX);g.fillStyle=C.ruffc||C.coat;g.beginPath();
  for(let i=0;i<=30;i++){const t=.15*Math.PI+i/30*1.25*Math.PI,k=i%2?1:1.18;g.lineTo(Math.cos(t)*11.5*k,Math.sin(t)*10*k+1)}g.fill();flat(g);
  
  g.restore()}
  oH2(g,C,x,y,o);if(C.tuft){const s=C.head||1;g.save();g.translate(x,y);g.rotate(o.tilt||0);g.scale(s,s);for(const sg of[-1,1]){const by=-5-6.2*C.ear,bx=sg*7.5;limb(g,[[bx,by],[bx+sg*1.3,by-2.6]],.9,C.dark);limb(g,[[bx,by],[bx+sg*.1,by-2.8]],.7,C.dark)}g.restore()}
  if(C.mark2==='mtabby'){const s=C.head||1;g.save();g.translate(x,y);g.rotate(o.tilt||0);g.scale(s,s);clipTo(g,()=>g.ellipse(0,0,10,8.6,0,0,7),()=>{g.globalAlpha=.7;limb(g,[[-3,-8.6],[-1.6,-5.6],[0,-7.4],[1.6,-5.6],[3,-8.6]],1.1,C.dark);for(const t of[-1.5,1.5])limb(g,[[t,-9],[t*.9,-7]],1,C.dark);g.globalAlpha=1;el(g,1.6,4.8,4.4,2.8,0,'#f6efe2')});
    const b=C.big||1;for(const t of[-3.4,5]){if(o.shut)limb(g,[[t-1.7,.1],[t,1.5],[t+1.7,.1]],1.1,'#2b2018');else{el(g,t,-.2,2.05*b,2.35*b,0,C.eye);el(g,t+.35,-.2,1.05*b,1.95*b,0,'#1f1712');el(g,t+.8,-1.1,.6*b,.6*b,0,'#fff')}}
    poly(g,[[.4,2.4],[2.8,2.4],[1.6,3.8]],'#d98a7e');if(o.open)el(g,1.6,5.6,2,1.7,0,'#7a2d2d');else limb(g,[[-.4,4.7],[1.6,4.9],[3.6,4.7]],.7,'#2b2018');
    g.globalAlpha=.8;for(const t of[-1,1])for(const d of[0,1.6,3.2])limb(g,[[1.6+t*5,3.2+d],[1.6+t*12,2.2+d*1.6]],.45,'#fff');g.restore()}};
const oT=tail;tail=function(g,C,p,w){if(C.bush){paper(g,PX);limb(g,p,(w||3)*C.bush,C.coat);flat(g)}oT(g,C,p,w)};
CATS.tortie={z:.98,fat:1.55,ear:.82,head:.8,coat:'#9c7444',dark:'#3a2a1e',or:'#d98b3c',belly:'#c79d68',eye:'#9fae3a',mark:'tortie',tail:'long'};
CATS.freddie={z:1.42,fat:1.22,ear:1.12,coat:'#9a7a52',dark:'#5b4531',belly:'#c9ab7e',eye:'#d9b13a',mark:'tabby',mark2:'mtabby',tail:'long',fluff:.13,ruff:1,ruffc:'#b08d5e',tuft:1,bush:2.2,big:1.05};

const oH3=catHead;
catHead=function(g,C,x,y,o){if(C.pinkcollar&&!o.shut){g.save();g.translate(x,y);g.rotate(o.tilt||0);flat(g);limb(g,[[-6,6.6],[-1,8.6],[5,6.6]],2.2,'#e8508a');el(g,0,9.8,1.7,1.7,0,'#e6e2da');el(g,0,10.3,.5,.5,0,'#6a6660');g.restore()}
  oH3(g,C,x,y,o);if(C.mark2!=='poppy')return;g.save();g.translate(x,y);g.rotate(o.tilt||0);
  clipTo(g,()=>g.ellipse(0,0,10,8.6,0,0,7),()=>{el(g,-7.5,-4.5,6.5,6.5,.3,GINGER);el(g,8.6,-5,5,5,0,GINGER);el(g,7.5,-8,4,3,0,C.dark);el(g,-6,-8.5,4,3,0,C.dark);el(g,-9,-1,3,4,0,C.dark);
    g.fillStyle=C.dark;g.beginPath();g.moveTo(-1.5,-9);g.bezierCurveTo(4,-9,7.5,-4,6.6,1.2);g.bezierCurveTo(5.6,3.6,3.4,4.6,1.8,4.2);g.bezierCurveTo(-.6,3.8,-1.6,1,-1.4,-2);g.bezierCurveTo(-1.2,-5,-2.4,-7,-1.5,-9);g.fill();
    el(g,1.4,5.6,4.6,3.2,0,'#fffdf7')});
  for(const t of[-3.4,5]){if(o.shut)limb(g,[[t-1.7,.1],[t,1.5],[t+1.7,.1]],1.1,t>0?'#888':'#2b2018');else{el(g,t,-.2,2.05,2.35,0,C.eye);el(g,t+.35,-.2,1.05,1.95,0,'#1f1712');el(g,t+.8,-1.1,.6,.6,0,'#fff')}}
  poly(g,[[.4,2.4],[2.8,2.4],[1.6,3.8]],'#2b2326');if(o.open)el(g,1.6,5.6,2,1.7,0,'#7a2d2d');else limb(g,[[-.4,4.7],[1.6,4.9],[3.6,4.7]],.7,'#8a7a70');
  g.globalAlpha=.85;for(const t of[-1,1])for(const d of[0,1.6])limb(g,[[1.6+t*5,3.2+d],[1.6+t*10,2.4+d*1.5]],.45,t>0?'#fff':'#ddd');g.restore()};
const oB2=catBody;catBody=function(g,C,x,y,a,b,r){oB2(g,C,x,y,a,b,r);if(C.mark2!=='poppy')return;clipTo(g,()=>g.ellipse(x,y,a,b,r,0,7),()=>{g.translate(x,y);g.rotate(r);el(g,-a*.15,-b*.55,a*.3,b*.18,-.2,C.dark);el(g,a*.55,b*.05,a*.18,b*.14,.3,C.dark)})};
const oT2=tail;tail=function(g,C,p,w){if(C.tailc){const c=C.coat;C.coat=C.tailc;oT2(g,C,p,w);C.coat=c}else oT2(g,C,p,w)};
CATS.poppy={z:1.2,fat:1.32,ear:1.08,coat:'#fdfaf3',dark:'#26211f',belly:'#ffffff',eye:'#9cc26a',mark:'patch',mark2:'poppy',tail:'long',pinkcollar:1,tailc:'#4b3d35'};

/* The three sitting together, for the unit's picture */
function trio(g){[['tortie',-50,2],['poppy',-6,0],['freddie',42,-1]].forEach(([k,x,y])=>{g.save();g.translate(x,y);cat(g,k,0);g.restore()})}
/* What Fred leaves on the path: a small brown pile, and its smell */
function poop(g){paper(g,PX*.7);el(g,0,-2,8.6,3.6,0,'#6b4425');el(g,-.6,-5.2,6.2,3,0,'#7d5230');el(g,.2,-8,3.8,2.5,0,'#8f6038');flat(g);poly(g,[[-.8,-10],[1.6,-13.4],[1.8,-9.6]],'#8f6038');
  el(g,-3,-5.6,1.6,.7,-.3,'rgba(255,255,255,.35)');g.globalAlpha=.55;for(const[x,y,r]of[[-7,-15,3.4],[-2,-19,4],[4,-16,3.2],[8,-21,3],[0,-24,2.6]])el(g,x,y,r,r*.85,0,'#9bd35a');g.globalAlpha=1}

/* ---------- Candy: the user's own cat, a Secret of her own ----------
   A regular-sized brown mackerel tabby with green-gold eyes and a pink-brown nose, who always wears her green plush avocado cone (`cone`).
   Her pink collar and bell are under it. The cone sits behind her head and in front of her body, and its dark leaf tab always hangs straight down. */
const oH4=catHead;
catHead=function(g,C,x,y,o){if(!C.cone)return oH4(g,C,x,y,o);const rest=o.shut&&!o.open;if(rest)y-=3.5;
  g.save();g.translate(x,y);g.rotate(o.tilt||0);const sq=rest?.78:1;
  paper(g,PX);el(g,1.2,3.6,15.2,12.8*sq,0,'#3fae78');flat(g);el(g,.4,2.7,13.8,11.4*sq,0,'#c4ec80');
  g.globalAlpha=.55;el(g,-2.2,5.6*sq,11,8*sq,.2,'#a9d96a');g.globalAlpha=.9;for(const[u,v]of[[-9.5,-1],[-6.5,7.5],[8.5,7.5],[10.5,-2],[-10.5,5],[4,11]])el(g,u,v*sq,.7,.5,0,'#dcf6a6');g.globalAlpha=1;
  g.rotate(-(o.tilt||0));const lf=rest?.6:1;g.scale(1,lf);paper(g,PX*.7);g.fillStyle='#2e7155';g.beginPath();g.moveTo(-6.4,11.6*sq);g.bezierCurveTo(-9.4,15*sq,-9.6,21,-7.4,25);g.bezierCurveTo(-5.6,22.6,-4.4,16,-3.6,12.6*sq);g.closePath();g.fill();
  flat(g);g.globalAlpha=.5;limb(g,[[-5.4,13*sq],[-6.4,18],[-6.9,23]],.6,'#1d5040');g.restore();
  oH4(g,C,x,y,o);
  // her pinkish-brown nose bridge, drawn over the mackerel face
  g.save();g.translate(x,y);g.rotate(o.tilt||0);const s=C.head||1;g.scale(s,s);el(g,1.6,.9,1.5,1.9,0,'#a77a55');poly(g,[[.4,2.4],[2.8,2.4],[1.6,3.8]],'#d58a86');g.restore()};
CATS.candy={z:1.04,fat:1,ear:1.2,coat:'#8b7e68',dark:'#3a3127',belly:'#d3c7ad',eye:'#b0b947',mark:'tabby',mark2:'mtabby',tail:'long',cone:1};

/* What Candy flips off the shelf, as one sheet: 0 mug, 1 bottle, 2 hairbrush (light); 3 cupboard, 4 table (heavy); 5 ship's anchor, 6 bomb (huge).
   Middle of each at 0,0, drawn the size it shows in the game. */
function thing(g,i){paper(g,PX*.7);
  if(i===0){g.strokeStyle='#e9705a';g.lineWidth=1.7;g.beginPath();g.arc(4.2,.2,2.4,-1.4,1.4);g.stroke();poly(g,[[-4,-4],[4,-4],[3.4,4.4],[-3.4,4.4]],'#e9705a');flat(g);
    el(g,0,-4,4,1.1,0,'#8a4a30');el(g,-1.4,0,1.2,1.2,0,'#fff3e2');el(g,1.2,1.2,.9,.9,0,'#fff3e2')}
  if(i===1){poly(g,[[-2.8,-2],[2.8,-2],[3,8],[-3,8]],'#5fb7c9');poly(g,[[-1.4,-7],[1.4,-7],[2.8,-2],[-2.8,-2]],'#5fb7c9');flat(g);el(g,0,-7.6,1.6,.9,0,'#e8504a');poly(g,[[-3,1.6],[3,1.6],[3,4.6],[-3,4.6]],'#fff6df');g.globalAlpha=.5;limb(g,[[-1.6,-4],[-1.9,6]],.9,'#e8fbff');g.globalAlpha=1}
  if(i===2){limb(g,[[-9,1.4],[-1,0]],2.4,'#c98a4e');flat(g);el(g,3.6,-.4,5.2,3,0,'#d99a5a');paper(g,PX*.4);el(g,3.6,-.6,4.4,2.2,0,'#f08aa8');flat(g);for(let u=-3;u<=3;u++)for(const v of[-1,0,1])el(g,3.6+u*1.2,-.6+v*1.1,.35,.35,0,'#fff6df')}
  if(i===3){poly(g,[[-11,-15],[11,-15],[11,15],[-11,15]],'#b9814c');flat(g);poly(g,[[-12.4,-17],[12.4,-17],[12.4,-14.6],[-12.4,-14.6]],'#8c5a30');for(const u of[-1,1])poly(g,[[u*.6,-12.6],[u*9,-12.6],[u*9,1.6],[u*.6,1.6]],'#cf9862');
    for(const v of[4.4,9.6])poly(g,[[-9,v],[9,v],[9,v+4],[-9,v+4]],'#cf9862');for(const u of[-1,1])el(g,u*2.4,-5.4,.9,.9,0,'#f2d27a');for(const v of[6.4,11.6])el(g,0,v,1.6,.7,0,'#f2d27a');
    for(const u of[-8,8])poly(g,[[u-1.2,15],[u+1.2,15],[u+.8,17.4],[u-.8,17.4]],'#6b4426')}
  if(i===4){poly(g,[[-16,-6],[16,-6],[16,-2.6],[-16,-2.6]],'#c48a50');flat(g);el(g,0,-6,16,1.2,0,'#dba36a');for(const u of[-13,-6,6,13])poly(g,[[u-1.3,-2.6],[u+1.3,-2.6],[u+.9,11],[u-.9,11]],u*u>50?'#a36e3c':'#8a5a30');
    poly(g,[[-14,1.6],[14,1.6],[14,3],[-14,3]],'#a36e3c')}
  if(i===5){const D='#4b5563',L='#8792a1';limb(g,[[0,-19],[0,13]],4.2,D);flat(g);limb(g,[[0,-18],[0,12]],1.6,L);paper(g,PX*.7);g.strokeStyle=D;g.lineWidth=4.4;g.lineCap='round';g.beginPath();g.arc(0,-22,4,0,7);g.stroke();
    limb(g,[[-10,-12],[10,-12]],3.6,D);for(const u of[-10,10])el(g,u,-12,2.2,2.2,0,D);limb(g,[[-17,4],[-13,15],[0,18],[13,15],[17,4]],4.4,D);
    for(const u of[-1,1])poly(g,[[u*15,5.6],[u*21.6,1],[u*17,-.6]],D);flat(g);g.globalAlpha=.6;limb(g,[[-14,8],[-10,14.2],[0,16.6]],1.3,L);g.globalAlpha=1;
    paper(g,PX*.5);limb(g,[[3,-24],[12,-27],[16,-21],[12,-15]],1.6,'#c89b5c');flat(g)}
  if(i===6){el(g,0,2,10.6,10.6,0,'#2f2d3a');flat(g);poly(g,[[-3.4,-10.4],[3.4,-10.4],[3,-7.6],[-3,-7.6]],'#4a4757');el(g,-3.6,-1.6,3.4,2.6,-.6,'#56536a');el(g,-4.6,-2.8,1.3,.9,-.6,'#9a97ad');
    limb(g,[[0,-10.4],[2,-14],[5.6,-14.6],[7,-17]],1.3,'#c9a46a');el(g,7.4,-17.6,2.2,2.2,0,'#ffb020');el(g,7.4,-17.6,1.1,1.1,0,'#fff2a8')}
  flat(g)}
