/* World 6's animals. ANIMALS: name -> [painter(g, frame), canvas size, anchor x, anchor y]; PROPS: d_name -> painter(g) */
/* ---------- helpers ----------
   sh: a paper shape from an SVG path, with `inside` painted clipped to it. cr: a smooth curve through evenly spaced values.
   tube: a body along a centre line c(u), u 0 nose to 1 tail, `a` its height above the line and `b` below. P(u,v) is a point on it, v -1 the back, 1 the belly. So patterns bend with the body. */
const INK='#1a1418';
const sh=(g,d,c,inside,k=1)=>{const p=new Path2D(d);paper(g,PX*k);g.fillStyle=c;g.fill(p);flat(g);if(inside){g.save();g.clip(p);inside();g.restore()}};
const cr=(k,u)=>{const n=k.length-1,x=Math.min(.9999,Math.max(0,u))*n,i=x|0,t=x-i,a=k[Math.max(0,i-1)],b=k[i],c=k[i+1],d=k[Math.min(n,i+2)];return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))};
const tube=(c,a,b,blunt=.05)=>(u,v)=>{const e=.004,p=c(u),q=c(Math.min(1,u+e)),o=c(Math.max(0,u-e)),x=q[0]-o[0],y=q[1]-o[1],l=Math.hypot(x,y)||1,w=(v<0?cr(a,u):cr(b,u))*(blunt?Math.min(1,Math.sqrt(u/blunt)):1);return[p[0]+y/l*v*w,p[1]-x/l*v*w]};
const line=(P,u0,u1,v,n=24)=>Array.from({length:n+1},(_,i)=>P(u0+(u1-u0)*i/n,typeof v==='function'?v(i/n):v));
const patch=(g,P,u0,u1,v0,v1,c)=>poly(g,[...line(P,u0,u1,v0),...line(P,u1,u0,v1)],c);
const skin=(g,P,c,inside,k=1)=>{const p=[...line(P,0,1,-1,48),...line(P,1,0,1,48)];paper(g,PX*k);poly(g,p,c);if(inside)clipTo(g,()=>{p.forEach(q=>g.lineTo(...q));g.closePath()},inside);flat(g)};
/* A band across the body; bow pushes its middle towards the nose */
const band=(g,P,u,w,c,bow=0)=>{const L=[],R=[];for(let i=0;i<=8;i++){const v=-1.1+i*.275,b=bow*(1-v*v);L.push(P(u-w-b,v));R.unshift(P(u+w+b*.3,v))}poly(g,[...L,...R],c)};
const put=(g,[x,y],r,f,s=1)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(s,1);f();g.restore()};
/* A curved horn or needle, thick to thin */
const horn=(g,x,y,X,Y,bx,by,w,c)=>{const l=Math.hypot(X-x,Y-y)||1,nx=-(Y-y)/l*w/2,ny=(X-x)/l*w/2;g.fillStyle=c;g.beginPath();g.moveTo(x+nx,y+ny);g.quadraticCurveTo(bx+nx*.8,by+ny*.8,X,Y);g.quadraticCurveTo(bx-nx*.8,by-ny*.8,x-nx,y-ny);g.fill()};
/* A round cute eye */
const eye=(g,x,y,r,shut,o={})=>{flat(g);if(shut){limb(g,[[x-r,y-.2],[x,y+r*.7],[x+r,y-.2]],Math.max(1,r*.42),o.lid||INK);return}if(o.w!==0)el(g,x,y,r,r,0,o.w||'#fff');el(g,x+r*.18,y,r*.66,r*.72,0,o.c||INK);if(o.c)el(g,x+r*.24,y,r*.42,r*.48,0,INK);el(g,x+r*.42,y-r*.34,r*.26,r*.26,0,'#fff')};
const RN=f=>f>1&&f<6,SW=[1,.15,-1,-.15];

/* Long-spined Urchin: needles far longer than the body, five white spots and the orange ring on top. It creeps on its needle tips. */
function urchin(g,f){g.scale(1.1,1.1);const C='#2b2540',st=f===6||f===7,run=RN(f),ph=run?(f-2)*Math.PI/2:f===1?1.2:0,y=st?-14:f===8?-10:-12-(run&&f%2?1:0),R=8.4;
  const needle=(a,l,c,w)=>{const x=Math.cos(a),z=Math.sin(a),X=x*l,Y=Math.min(-y+.4,z*l);horn(g,x*R*.7,y+z*R*.7,X,y+Y,x*l*.55-z*(st?0:1.4),y+z*l*.55+(st?0:x*1.4),w,c)};
  const len=(i,a)=>(st?31:f===8?20:24)*(i%3?1:.82)*(Math.sin(a)>.2?.78:1);
  paper(g,PX*.5);for(let i=0;i<34;i++){const a=i/34*Math.PI*2+Math.sin(ph+i*1.7)*(st?.02:.07)+(f===8?.22*Math.cos(i/34*Math.PI*2):0);needle(a,len(i,a),i%2?'#4d4373':C,2.3)}
  if(st)for(let i=0;i<17;i++){const a=(i+.25)/17*Math.PI*2;if(Math.sin(a)<.35){const l=len(1,a);flat(g);limb(g,[[Math.cos(a)*(l-6),y+Math.sin(a)*(l-6)],[Math.cos(a)*(l-1),y+Math.sin(a)*(l-1)]],1,'#fff6df')}}
  paper(g,PX);el(g,0,y,R*1.12,R,0,C);flat(g);el(g,-3,y-3.4,4.6,2.6,-.5,'#463b6b');
  for(const[a,b]of[[-6.6,.6],[-3.6,-4.4],[6,-3.2]])el(g,a,y+b,1.25,1.15,0,'#fff');for(const[a,b]of[[-5,3.4],[-3.2,5],[-7.6,-1.6],[8,-.6]])el(g,a,y+b,.65,.65,0,'#59b7ff');
  el(g,1,y-6.6,3.9,2.7,0,'#ff8a1f');el(g,1,y-6.8,2.3,1.5,0,'#120e1c');el(g,.5,y-7.2,.7,.4,0,'#fff');
  for(const x of[.2,6])eye(g,x,y+.6,2.5,f===8,{lid:'#cfc6ee'});if(f!==8)limb(g,st?[[1.6,y+5],[3.2,y+4],[4.8,y+5]]:[[2,y+4.4],[3.2,y+5.2],[4.4,y+4.4]],.9,'#cfc6ee');
  if(!st&&f!==8){paper(g,PX*.4);for(const[a,b,c]of[[2.5,18,1],[2.15,16,0],[.72,17,1]])needle(a,b,c?'#5d5288':C,1.9)}}

/* False Clownfish: orange, three white bands with thin black edges (the middle one bulges forward), black rims on round fins. Asleep it lies in the arms of its anemone. */
function clown(g,f){g.scale(1.14,1.14);const C='#ff7f1f',K='#241a1c',W='#fffdf6',run=RN(f),st=f===6||f===7,q=run?SW[f-2]:f===1?.4:0,y=st?-16:f===8?-13:-14-(run?[0,1.4,2,1.2][f-2]:f===1?1:0);
  if(f===8)tents(g,[-15,-10,-5,1,7,13],-19,'#b9a2dc',0);
  g.save();g.translate(0,y);g.rotate(f===6?.12:f===7?-.24:run?q*.06:f===1?-.06:0);
  const P=tube(u=>[19-u*35,Math.sin(u*3)*q*-1.2*u],[3,8.6,10.8,10.6,8.6,5.4,3.6],[3,7.6,9.8,9.8,7.8,5,3.6],.1);
  const rim=(d,k=1)=>{g.lineWidth=2.6;g.strokeStyle=K;sh(g,d,C,()=>{g.stroke(new Path2D(d))},k)};
  put(g,P(.97,0),q*.12,()=>rim('M2,-4 C-3,-8 -8,-9 -11,-6 C-13,-2 -13,3 -11,6.6 C-8,9 -3,7.6 2,4 Z'),1-Math.abs(q)*.25);
  rim('M8,-8 C7,-15 0,-17 -4,-12.6 C-7,-17 -14,-14 -12,-5 Z');rim(`M-2,8 C-4,15 -11,15 -12,5 Z`);rim('M7,8 C6,14.6 0,14.6 0,8 Z');
  skin(g,P,C,()=>{patch(g,P,.1,.9,-1.1,-.72,'#ee6312');for(const[u,w,b]of[[.335,.05,.02],[.6,.048,.055],[.88,.036,.01]]){band(g,P,u,w+.026,K,b);band(g,P,u,w,W,b)}});
  if(st){const[a,b]=P(.02,.25);el(g,a-1,b+.6,2.8,3,0,'#7a2330');el(g,a-1.4,b+1.8,1.6,1.2,0,'#e8736a')}else limb(g,[[18,2],[15.6,3.4],[13.6,3]],1.1,'#9c3a08');
  eye(g,11.6,-2.6,3.5,f===8,{c:'#7a3a12'});
  put(g,[1,2.6],run?q*.35:.1,()=>rim('M3,-1.4 C-1,-6 -8,-5 -8.4,0 C-8,5 -1,5.4 3,2 Z',.7));g.restore();
  if(f===8)tents(g,[-17,-12.4,-7.6,-2.6,3,8.4,14,18],-9.6,'#cdb8ec',1)}
function tents(g,xs,h,c,s){for(const[i,x]of xs.entries()){const w=Math.sin(i*2.1+s)*2.4,H=h-(i%3)*1.6;paper(g,PX*.6);limb(g,[[x*.72,0],[x+w,H*.5],[x-w*.3+x*.12,H]],4,c);flat(g);el(g,x-w*.3+x*.12,H,2.3,2.2,0,'#f7b5dd')}}

/* Spider Conch: a knobbly shell with six long curved fingers and a hooked spout, two ringed eyes on stalks. It hops on a strong foot. */
function conch(g,f){g.scale(1.12,1.12);const C='#efd0a4',B='#a8683a',I='#f0a07c',F='#7d7a4c',st=f===6,air=f===7,run=RN(f),q=run?[0,.6,1,.4][f-2]:0,y=f===8?-7:air?-21:st?-9:-10-q*5,r=air?-.3:st?.2:-q*.2;
  /* foot, with the claw it pushes off with */
  if(f!==8){paper(g,PX*.7);if(air){limb(g,[[4,y+4],[2,y+12],[-6,y+17]],5.4,F);horn(g,-4,y+15,-12,y+22,-9,y+16,4.4,'#6b3a22')}else{limb(g,[[7,y+4],[8+q*2,-3],[12+q*4,-2]],5.6,F);limb(g,[[-3,y+5],[-5,-3],[-8+q*3,-2.4]],4.4,F);flat(g);horn(g,-7+q*3,-3,-15+q*3,0,-11+q*3,-4,3.6,'#6b3a22')}flat(g)}
  g.save();g.translate(0,y);g.rotate(r);
  /* six fingers on the lip, hooked back, and the spout */
  for(const[x,z,X,Y,bx,by]of[[-12,0,-29,-3,-20,7],[-9,-5,-27,-19,-23,-4],[-3,-8,-13,-31,-16,-15],[3,-8,5,-32,-3,-18],[9,-5,23,-25,10,-18]]){paper(g,PX*.8);horn(g,x,z,X,Y,bx,by,10,C);flat(g);horn(g,x,z,X+(x-X)*.14,Y+(z-Y)*.14,bx,by,4,I);for(const t of[.42,.62]){const a=(1-t)*(1-t),b=2*t*(1-t),c=t*t;el(g,a*x+b*bx+c*X-1.4*(1-t),a*z+b*by+c*Y,1.5*(1.2-t),1.3*(1.2-t),0,B)}}
  paper(g,PX);horn(g,11,2,29,-7,23,5,8,C);
  sh(g,'M16,3 C15,-5 9,-11 0,-11 C-7,-11 -11,-7 -17,1 C-19,4 -17,5.6 -14,6 C-6,8.4 8,8.6 14,6.4 C16,5.6 16.4,4.4 16,3 Z',C,()=>{
    for(const[a,b,c,d]of[[-13,1,3,1.4],[-8,-5,3.4,2],[-2,-1,3,1.6],[1,-8,3.6,1.7],[5,-3,3,1.7],[10,-5,2.8,1.6],[-6,4,3,1.2],[11,2,2.2,1.4],[3,3,2.4,1.1]])el(g,a,b,c,d,.3,B);limb(g,[[-18,6],[0,9.4],[16,5]],3.4,I)});
  for(const[a,b,s]of[[-6,-7,2.5],[1,-8.4,2.9],[7,-6.6,2.4]]){paper(g,PX*.5);el(g,a,b,s,s*.85,0,'#f9e6c4')}flat(g);limb(g,[[-15,4],[-13,-1]],1,B);limb(g,[[-12.4,5],[-10,-4]],1,B);
  if(f!==8){const k=f===1?1.6:0;for(const[a,b,X,Y]of[[11,3,16.6,-8.6-k],[13,4,23.4,-4.6-k*.4]]){paper(g,PX*.6);limb(g,[[a,b],[X-1,b-1],[X,Y+2]],2.4,F);el(g,X,Y,3.4,3.4,0,'#fff');flat(g);el(g,X,Y,2.7,2.7,0,'#f2a51e');el(g,X+.4,Y,1.7,1.9,0,INK);el(g,X+1.1,Y-.9,.7,.7,0,'#fff')}paper(g,PX*.6);limb(g,[[13,5],[18,5],[st?25:21.6,st?3:7]],2.8,F)}
  g.restore()}

/* Tiger-tail Seahorse: upright, yellow, a horse's head with a tube of a snout, a tail in tiger bands. Frame 6 and 7 hold on with the tail. */
function seahorse(g,f){g.scale(1.1,1.1);const C='#f6c93a',D='#5b3a1c',L='#fff0b8',st=f===6||f===7,run=RN(f),q=run?SW[f-2]:f===1?.5:0,y=st?-1:run?-3-(f%2):f===8?1:0,T=f===7?1:0;
  g.save();g.translate(0,y);g.rotate(st?(T?-.16:-.04):run?.16+q*.04:q*.05);
  const X=st?[0,4,4,0,-3,3,14,21,18,9,4,7]:[0,4.4,5,1.4,-4,-5,0,6.6,8,3.6,1.6,3.6],Y=st?[-39,-31,-23,-15,-9,-4,-3,-9,-16,-16,-11,-9]:[-39,-31,-23,-15,-9,-3.4,-1.8,-3.6,-8.6,-10,-7,-5.6];
  const P=tube(u=>[cr(X,u),cr(Y,u)],[4,5,5.4,5,4,3.1,2.6,2.2,1.9,1.6,1.2,.7],[3.6,6.4,8,6,4,3.1,2.6,2.2,1.9,1.6,1.2,.7],0);
  /* back fin */
  const fin=P(.25,-.8);put(g,fin,.1,()=>{sh(g,`M2,-5 C-6,-9 -11,-5 -10,0 C-10,5 -5,8 2,5 Z`,'#ffe48a',0,.7);for(const a of[-3.6,0,3.6])limb(g,[[0,a*.6],[-8,a]],.8,D)},1+q*.18);
  skin(g,P,C,()=>{patch(g,P,0,.36,.35,1.1,L);for(let i=0;i<4;i++)band(g,P,.05+i*.085,.012,'#d99a1e');for(let i=0;i<8;i++)band(g,P,.37+i*.083,.024,D);for(const[u,v]of[[.08,-.4],[.15,-.5],[.22,-.3],[.28,-.5]]){const p=P(u,v);el(g,...p,1.3,1.3,0,D)}});
  for(let i=0;i<5;i++){const a=P(.04+i*.075,-1),b=P(.055+i*.075,-1.35),c=P(.075+i*.075,-1);poly(g,[a,b,c],D)}
  /* head */
  g.save();g.translate(1.6,-41.6);g.rotate(f===8?.5:st?-.05:.16+(f===1?-.12:0));paper(g,PX*.8);for(const[a,b]of[[-5,-10.6],[-1.6,-13],[2,-10.6]])horn(g,a*.4-1,-4,a-1,b,a*.6-1,-7,4,D);
  sh(g,'M-7,1 C-8,-6 -2,-8.6 3,-6.6 C6,-5.4 7,-3 9,-2.4 L18,-2.8 C20,-2.8 20.6,-3.8 21.4,-3.4 C22.6,-1.6 22.4,1.6 21,2.8 C20,2.6 19,1.8 17,1.8 L9,2.4 C6,6.4 -5,7.6 -7,1 Z',C,()=>{for(const x of[11.4,14.8])limb(g,[[x,-4],[x,4]],1.6,D);el(g,-5,4,4,3,0,'#e3a925')});
  poly(g,[[-6,3],[-9.6,3.4],[-5,5.4]],D);for(const[a,b]of[[-3.4,-3.6],[-5,.4],[-2,4]])limb(g,[[a+2,b*.8],[a,b]],1,D);eye(g,2.4,-1,3.4,f===8,{c:'#c2661a'});
  g.restore();
  /* ear fin */
  put(g,[-2.6,-36],.3+q*.4,()=>sh(g,'M2,-2 C-2,-6 -7,-4 -6,0 C-6,3 -1,4 2,2 Z','#ffe48a',0,.6));g.restore()}

/* Snapping Shrimp: striped yellow, a fan of a tail, and one claw nearly as big as itself. Frame 6 is the snap. */
function snapper(g,f){g.scale(1.14,1.14);const C='#ffc63f',D='#b4521c',O='#f07f2a',V='#6d4ba6',st=f===6||f===7,run=RN(f),q=run?SW[f-2]:0,y=f===8?-6:st?-10:-9-(run?f%2:0);
  for(let i=0;i<4;i++)crableg(g,-1+i*2.4,y+2,[-3+i*3.4+q*(i%2?1.6:-1.6),y+3.6],[-6+i*4+q*(i%2?3:-3),-.6],i%2?O:'#d9681f',2);
  /* the small claw */
  if(f!==8){paper(g,PX*.6);limb(g,[[7,y+2],[12,y+7],[16,y+5]],2,O);el(g,17,y+4.6,2.6,1.8,-.3,C)}
  /* tail fan and body */
  const P=tube(u=>[cr([13,8,1,-6,-13,-18,-20.6],u),y+cr(st?[-1,-2,-3,-2.4,0,3,6]:[0,-2,-4,-4,-1.4,3,7.4],u)+q*u],[3.4,6,6.8,6.4,5.4,4.2,3],[3,5.4,5.4,4.6,3.8,3.2,2.6],.08);
  const e=P(.98,0);for(const[a,l]of[[-.35,10],[.75,10],[.2,11.6]])put(g,e,a,()=>sh(g,`M2,-1.6 C-3,-4.6 -${l},-4 -${l},0 C-${l},4 -3,4.6 2,1.6 Z`,O,()=>el(g,-l,0,3.4,5,0,V),.7));
  flat(g);for(let i=0;i<4;i++){const p=P(.5+i*.11,.9);limb(g,[p,[p[0]+1.6+q*1.6,p[1]+3.6]],1.6,'#d9681f')}
  skin(g,P,C,()=>{patch(g,P,0,1,.45,1.1,'#ffe29a');for(let i=0;i<6;i++)band(g,P,.4+i*.105,.026,D,-.02);band(g,P,.24,.02,D,-.03);patch(g,P,.03,.2,-.5,-.3,D)});
  /* feelers and eyes */
  const w=f===1?2:q*2;if(f!==8){limb(g,[[12,y-4],[18,y-15],[32,y-19+w]],1,D);limb(g,[[11,y-5],[14,y-18],[25,y-25-w]],1,D)}limb(g,[[12,y-3],[17,y-6],[21,y-6]],.9,O);
  for(const[a,b]of[[7,-7.4],[12.4,-6]]){paper(g,PX*.5);el(g,a,y+b,3.2,3,0,C);eye(g,a+.4,y+b,2.4,f===8)}
  /* the great claw: palm, fixed finger, moving thumb. Its tip is violet. */
  const[X,Y,r,o]=f===6?[19,y-1,-.12,0]:f===7?[18,y-3,-.34,.95]:f===8?[12,y+3.4,.06,0]:f===1?[14,y+.6,-.34,.8]:[14.4,y+1.4,-.16+q*.05,.34];paper(g,PX);limb(g,[[6,y+1],[9,y+5],[X-1,Y+1]],4.4,O);
  g.save();g.translate(X,Y);g.rotate(r);const fixed='M-2,-6 C5,-8.6 11,-6.6 14,-3 C18,-2 22,-1 24,1.6 C20,4.4 13,5.6 8,6.6 C2,7.6 -4,6 -5,1 C-5,-2 -4.6,-5 -2,-6 Z';
  sh(g,fixed,C,()=>{el(g,24,1,8,6,0,V);limb(g,[[-1,-8],[1,0],[-1,8]],2.4,D);limb(g,[[4.4,-9],[6.6,0],[4.4,9]],2.2,D);el(g,2,-4.4,2,1,0,'#ffe9a8')});
  put(g,[9,-4],-o,()=>sh(g,'M-2,2.6 C-3,-3 3,-5.6 8,-4.4 C13,-3.4 16,0 16.4,4.4 C13,2.6 9,3.6 5,4 Z',O,()=>el(g,16,3,6,6,0,V)));flat(g);
  if(f===6){el(g,31,2,4.6,4.4,0,'rgba(225,248,255,.92)');el(g,30,.6,1.6,1.2,-.5,'#fff');for(const a of[-1,-.5,.5,1])limb(g,[[31+Math.cos(a)*6.4,2+Math.sin(a)*7],[31+Math.cos(a)*11,2+Math.sin(a)*12]],1.6,'#fff')}
  g.restore()}

/* Cleaner Wrasse: slim, pale gold face, electric blue, one black stripe that widens towards the tail. Frame 1 does the head-down dance. */
function wrasse(g,f){g.scale(1.16,1.16);const K='#17151f',B='#2f9dff',run=RN(f),st=f===6||f===7,q=run?SW[f-2]:f===1?-.8:.25,y=f===8?-8:st?-14:-13-(run?f%2:0);
  g.save();g.translate(0,y);g.rotate(f===1?.4:f===6?.16:f===7?-.2:f===8?0:run?q*.05:.04);
  const P=tube(u=>[24-u*42,Math.sin(u*4.4+.4)*q*3*u],[1.6,4.8,6.4,6.6,5.8,4.6,3.8],[1.6,4.6,6.4,6.8,6,4.6,3.8],.07);
  for(const[v,s]of[[-1,-1],[1,1]]){const u0=v<0?.3:.5;paper(g,PX*.6);poly(g,[...line(P,u0,.93,v*.8),...line(P,.95,u0,t=>v*(1.42+.25*Math.sin(t*3.1)))],'#1b63d6')}
  const e=P(.98,0);put(g,e,Math.cos(4.7)*q-.0,()=>sh(g,'M3,-3.6 C-2,-6.6 -7,-7.8 -12,-7.4 C-10.6,-3 -10.6,3 -12,7.4 C-7,7.8 -2,6.6 3,3.6 Z',B,()=>poly(g,[[4,-2.6],[-13,-4.6],[-13,4.6],[4,2.6]],K)));
  skin(g,P,B,()=>{patch(g,P,0,.34,-1.1,1.1,'#ffeeb0');patch(g,P,.2,.5,-1.1,1.1,'#bfe4ff');patch(g,P,.42,1,-1.1,1.1,B);patch(g,P,.36,1,.62,1.2,'#8fd0ff');
    poly(g,[...line(P,0,1,t=>-.22-t*.42),...line(P,1,0,t=>.12+(1-t)*.42)],K)});
  if(st){const[a,b]=P(.01,.2);el(g,a-.6,b+.6,2.4,2.5,0,'#c8505a');el(g,a-.4,b+.6,1.3,1.5,0,'#6e1c2a')}else limb(g,[[23.4,1.6],[21,2.4],[19.4,2]],.9,'#a56a4a');
  const E=P(.17,-.1);eye(g,...E,3,f===8,{c:'#d9632a',lid:'#fff'});
  put(g,P(.36,.4),run?q*.5:.2,()=>sh(g,'M2,-1 C-2,-4.6 -7.6,-3 -7,.6 C-6,3.6 -1,3.4 2,1.6 Z','rgba(214,240,255,.95)',0,.6));g.restore()}

/* Bamboo Shark: long and slender with soft brown bands, two round fins far back, barbels, and it walks on its paired fins. Frame 6 sucks. */
function bamboo(g,f){g.scale(1.16,1.16);const C='#dcbd92',D='#8d6243',L='#fbeed2',run=RN(f),st=f===6||f===7,q=run?SW[f-2]:f===1?.4:.15,y=f===8?-5.4:st?-11:-9;
  const P=tube(u=>[29-u*82,y+(st?cr([0,0,1,2,3,2,-2],u):0)+(f===8?cr([0,0,.4,1,2,2,1.4],u):0)+Math.sin(u*6.4-(run?(f-2)*Math.PI/2:q*3))*4.4*u*u*(f===8?.3:1)],[3.4,6.8,7.4,6.4,5,3.8,2.9,2.1,1.2],[3,5.4,6,5.4,4.2,3.2,2.4,1.8,1],.05);
  const leg=(u,a,c,k)=>put(g,P(u,.55),a,()=>{sh(g,'M-3.6,-2 C1,-4 5,-1 6.4,4 C7.4,8 6,11 3,10.6 C-2,10 -5,4 -3.6,-2 Z',c,()=>{if(k)for(const x of[0,2.6])limb(g,[[x,3],[x+2,10]],.9,D)},.8)});
  const go=f===8?.9:.35;leg(.24,go-q*.5,'#a97c55');leg(.47,go+q*.5,'#a97c55');
  for(const[u,s]of[[.44,1],[.61,.88]])put(g,P(u,-.7),Math.atan2(P(u,0)[1]-P(u+.04,0)[1],3.2)*.8,()=>{g.scale(s,s);sh(g,'M6,2 C4,-6 -1,-11 -6,-9.6 C-9,-8 -7,-1 -7,3 Z',C,()=>{el(g,-5,-8,4.4,3.6,0,D)},.8)});
  paper(g,PX*.7);poly(g,[...line(P,.72,1,t=>1+2.2*Math.sin(t*2.6)),...line(P,1,.72,-.4)],'#b98d62');paper(g,PX*.7);poly(g,[...line(P,.8,1,t=>-1-1.7*Math.sin(t*2.8)),...line(P,1,.8,.4)],'#b98d62');
  skin(g,P,C,()=>{patch(g,P,0,1,.42,1.1,L);for(let i=0;i<9;i++){const u=.215+i*.093;g.globalAlpha=.45;band(g,P,u,.031,D,.01);g.globalAlpha=1;band(g,P,u,.019,D,.008)}patch(g,P,.0,1,.72,1.1,L);const n=P(.09,-1);el(g,n[0],n[1],7,3,.1,'#b98d62')});
  leg(.27,go+q*.6,C,1);leg(.5,go-q*.6,C,1);
  for(let i=0;i<4;i++){const a=P(.155+i*.013,-.15),b=P(.16+i*.013,.45);limb(g,[a,b],.8,'#8d6243')}
  const N=P(.0,0);if(st){flat(g);el(g,N[0]-.4,N[1]+1.4,4.4,5.4,0,L);el(g,N[0]+.4,N[1]+1.4,3,4,0,'#5e2028');for(const[a,k]of[[-6,1],[0,1.3],[6,1]])limb(g,[[N[0]+8,N[1]+1.4+a*.6],[N[0]+13,N[1]+1.4+a],[N[0]+13+k*5,N[1]+1.4+a*1.7]],1.6,'rgba(255,255,255,.9)')}
  else{const m=P(.05,.62);limb(g,[[N[0]-1.2,N[1]+2.4],m,P(.1,.55)],1,D);limb(g,[[N[0]-1.6,N[1]+1.6],[N[0]+1,N[1]+4.6]],1.1,D)}
  eye(g,...P(.085,-.36),2.8,f===8,{c:'#6b8c3a'})}

/* Reef Stonefish: a lump of rock with warts and weed, a grumpy mouth that opens upwards, tiny eyes, a fan of a fin. Its spines only come up to strike. */
function stonefish(g,f){g.scale(1.3,1.3);const C='#8b6b56',D='#574034',L='#b8957a',R='#b45f63',G='#8a9450',st=f===6||f===7,run=RN(f),q=run?SW[f-2]:0,y=f===7?-9:f===6?-4:run?-1.4-(f%2)*1.4:0;
  g.save();g.translate(st?3:0,y);g.rotate(f===6?-.1:f===7?-.24:q*.05);
  put(g,[-18,-7],q*.3,()=>sh(g,'M3,-5 C-3,-8 -9,-8 -11,-5 C-9.6,-2 -11.6,0 -10.6,3 C-11,6 -6,8 3,4 Z',D,()=>{for(const a of[-3.4,0,3.4])limb(g,[[0,a*.5],[-9,a]],1.2,L)}));
  /* spines */
  for(let i=0;i<8;i++){const x=-14+i*3.7,h=[-13,-17,-19.4,-20.4,-20.4,-19.6,-18,-16][i];if(st){paper(g,PX*.5);horn(g,x,h+4,x-5+i*.7,h-11+Math.abs(i-4)*.8,x-3,h-5,3.4,'#f7e9cf');flat(g);horn(g,x-(5-i*.7)*.62,h-5.4+Math.abs(i-4)*.5,x-5+i*.7,h-11+Math.abs(i-4)*.8,x-4+i*.5,h-8,2,R)}else{paper(g,PX*.5);el(g,x,h+2.6,2.9,3.3,-.3,i%2?C:D)}}
  sh(g,'M-20,-5 C-20,-11 -15,-13 -13,-16 C-10,-20 -5,-18 -2,-20.6 C2,-22 5,-19.4 8,-20 C12,-20.6 13,-17 16,-16.4 C20,-15 20.6,-10 20,-7 C20,-2 16,0 11,0 L-12,0 C-17,0 -20,-1.6 -20,-5 Z',C,()=>{
    el(g,0,0,22,4.2,0,D);for(const[a,b,c,d,e]of[[-13,-9,5,3.6,D],[-3,-15,6,3.6,D],[7,-8,5,4,D],[-7,-5,4.4,2.6,L],[2,-11,3.6,2.4,L],[-9,-15,3.4,2.2,R],[4,-18,3.8,2,G],[-16,-4,3,2.2,R],[-2,-6,3,1.8,G],[13,-15,3.4,1.8,L]])el(g,a,b,c,d,.3,e)});
  for(const[a,b,s]of[[-15,-10.6,1.5],[-10,-11,1.8],[-6,-9.4,1.4],[-4,-17,1.8],[0,-15,1.5],[3,-6,1.6],[-1,-10,1.3],[-12,-6,1.4],[7,-13,1.5]]){paper(g,PX*.4);el(g,a,b,s,s*.9,0,L);flat(g);el(g,a-.4,b-.5,s*.45,s*.35,0,'#dcc0a2')}
  /* mouth */
  if(st){paper(g,PX);sh(g,'M9,-3 C10,-13 14,-19 21,-19 C25,-16 26,-6 21,-1 C17,1.6 10,1 9,-3 Z',C);sh(g,'M13,-5 C13,-12 16,-16.4 21,-16.6 C23.4,-13 23.6,-6.6 20.4,-3 C17,-1.6 13.6,-2 13,-5 Z','#6b2029',()=>el(g,18,-3,4,3,0,'#d9767a'),.01);for(const[a,b]of[[17,-14.8],[19.6,-16]])poly(g,[[a-1,b],[a+1.2,b-.8],[a+.6,b+2.4]],'#fff');for(const[a,b]of[[16,-3],[19,-3]])poly(g,[[a-1,b],[a+1,b],[a,b-2.4]],'#fff')}
  else{sh(g,'M9.4,-3 C11,-7 13,-12.6 19.6,-13.6 C22.4,-12 22,-4 19,-1.4 C15,1 9.6,0 9.4,-3 Z',L,()=>{for(const[a,b]of[[14,-3],[17,-6],[19,-3]])el(g,a,b,1.4,1.2,0,C)},.8);limb(g,[[10,-5],[12.6,-10],[20.4,-13.6]],1.7,'#3b2620');for(const[a,b]of[[12.6,-9],[15,-11],[17.6,-12.4]])poly(g,[[a-.7,b-1.4],[a+.9,b-1.8],[a+.5,b+.7]],'#f7e9cf')}
  for(const[a,b]of st?[[8.4,-19],[14,-20.6]]:[[8,-16.6],[13.8,-17]]){paper(g,PX*.6);el(g,a,b,3.2,3,0,C);eye(g,a+.3,b,2,f===8,{w:'#f4c63d'});if(f!==8)limb(g,[[a-2.6,b-1.6],[a+2.6,b-.9]],1.5,D)}
  /* the fin */
  put(g,[2,-6],st?-.5:q*.35,()=>sh(g,'M3,-3 C-2,-6 -9,-4 -11,-1 C-10,1 -11,3 -9,4 C-8,6 -5,6 -4,7.4 C-1,8 2,6 4,3 Z',L,()=>{for(const[a,b]of[[-10,0],[-8,3.6],[-4,6.4],[0,7]])limb(g,[[2,0],[a,b]],1.4,D);limb(g,[[-12,-1],[-8,5],[1,8.4]],1.8,R)},.8));
  g.restore()}

/* Fluted Giant Clam: two deep-folded shells with rows of frills, blue-green spotted lips, a pearl. It never walks: frames 2-5 only rock it. Frame 6 is the snap, 7 wide open. */
function clam(g,f){g.scale(1.3,1.3);const S='#f3e3c3',D='#c9a878',M='#12b0a8',V='#1f58c8',run=RN(f),q=run?SW[f-2]:0,o=f===6?0:f===7?1.4:f===8?.2:f===1?1.08:run?.8+(f%2)*.15:.9,sq=f===6?1.07:1;
  g.save();g.scale(sq,1/sq);g.rotate(q*.07);
  const W=22,H=17,edge=(yb,h,z)=>Array.from({length:49},(_,i)=>{const u=i/24-1;return[u*W,yb-h*(1-u*u*.62)-z*Math.cos(u*Math.PI*4)*(1-Math.abs(u)*.3)]});   // four deep folds
  const F=edge(o*1.5,H-2,2.9),B=edge(-o*11,H-3,2.9),up=B.map(([x,y])=>[x*.98,y]);
  const lip=(E,w,dy)=>{for(const[c,k,m]of[[V,w,1],[M,w-2,.6]]){if(m===1)paper(g,PX*.6);else flat(g);g.strokeStyle=c;g.lineWidth=k;g.lineCap=g.lineJoin='round';g.beginPath();E.forEach(([x,y])=>g.lineTo(x*.96,y+dy));g.stroke()}flat(g);for(let i=2;i<48;i+=3){const[x,y]=E[i];el(g,x*.96,y+dy,.95,.85,0,'#d6fff2')}};
  const rib=(E,yb,c,d)=>{/* folds fan out from the hinge, each with frilled scales */for(let k=0;k<5;k++){const u=-1+k*.5,i=Math.round((u+1)*24),[x,y]=E[i],a=[x*.3,yb];poly(g,[[a[0]-2,yb],[x-4.4,y+1],[x,y-1],[x+4.4,y+1],[a[0]+2,yb]],c);if(d)for(const t of[.3,.56,.8]){const X=a[0]+(x-a[0])*t,Y=yb+(y-yb)*t,w=1.6+t*3;put(g,[X,Y],u*.55,()=>{g.fillStyle='#c39c68';g.beginPath();g.ellipse(0,1.1,w,2.5,0,Math.PI,0);g.fill();el(g,0,1,w,.9,0,'#c39c68');g.fillStyle='#fffbee';g.beginPath();g.ellipse(0,0,w,2.4,0,Math.PI,0);g.fill()})}}};
  if(f!==6){paper(g,PX);poly(g,[...up,[17,-4],[-17,-4]],D);clipTo(g,()=>{up.forEach(p=>g.lineTo(...p));g.lineTo(17,-4);g.lineTo(-17,-4);g.closePath()},()=>{el(g,0,-9-o*5,20,12+o*4,0,'#0f7f93');el(g,0,-6-o*4,16.4,10+o*4,0,'#0a3a5c')});lip(up,4.8,1.6)}
  if(o>.5){const py=-14.4-o*4.6;for(const x of[-7,7])eye(g,x,py,3.7,0);g.save();g.shadowColor='rgba(255,255,255,.9)';g.shadowBlur=8;el(g,0,py+.6,3.8,3.8,0,'#fff4f2');g.restore();el(g,.6,py+1.3,2.8,2.7,0,'#f3d3de');el(g,-1.1,py-.7,1.2,1,0,'#fff')}
  const base=[[20,-5],[13,-.4],[6,.4],[-6,.4],[-13,-.4],[-20,-5]];paper(g,PX);poly(g,[...F,...base],D);clipTo(g,()=>{[...F,...base].forEach(p=>g.lineTo(...p));g.closePath()},()=>rib(F,3,S,1));
  if(f===6){flat(g);limb(g,[...F],3,'#fffaea');limb(g,[...F],1.1,'#7a5a3a');for(const[a,b,X,Y]of[[-16,-21,-22,-28],[-5,-25,-7,-33],[6,-25,8,-33],[16,-21,22,-28]])limb(g,[[a,b],[X,Y]],2,'#fff')}else lip(F,f===8?4.6:5.2,0);
  if(f===8)for(const x of[-5.5,5.5])eye(g,x,-7,2.6,1);if(f===6)for(const s of[-1,1])limb(g,[[s*7.4,-10.4],[s*3.6,-8.4],[s*7.4,-6.4]],1.5,INK);
  g.restore()}

/* Broadclub Cuttlefish: a chunky body with a rippling skirt all along it, W-shaped pupils, a bunch of short arms. Stripes run over it as it moves; frame 6 and 7 flash. */
function cuttle(g,f){g.scale(1.36,1.36);const st=f===6||f===7,run=RN(f),ph=run?(f-2)*Math.PI/2:f===1?1.5:0,y=st?-20:f===8?-11:-15-(run?f%2:f===1?.8:0);
  const[C,S,K,A]=f===6?['#ff5fc4','#5b2bd6','#ffe25a','#ff8fd6']:f===7?['#ffd84a','#e8329a','#6ff0ff','#ffb45a']:f===8?['#d9c09a','#b3936b','#f1e2c4','#c9ab82']:['#cf9ad0','#74347f','#f3dff0','#b06fb8'];
  g.save();g.translate(0,y);g.rotate(st?-.16:run?.04:-.05);
  const P=tube(u=>[9-u*39,0],[7,10.6,12.2,12.4,11.6,9,1],[7,9.6,11,11.2,10.4,8,1],.02);
  /* far arms */
  const arm=(i,far)=>{const s=i-2.5,w=Math.sin(ph+i*1.4)*1.6,up=st?(i<3?1:.2):0,X=st?[24,29,31,31,29,24][i]:[28,30,30,28,25,20.6][i]+w*.3,Y=st?[-22,-16,-7,2,9,14][i]:[-1,3,7,10,12.6,14][i]+w*.7,bx=st?20+i*.8:[23,25,25,24,21,17][i],by=st?-3+s*2.6-up*5:[-7,-5,-2,1,4,6][i];paper(g,PX*.7);horn(g,11,s*1.9+1,X,Y,bx,by,7.4,far?S:i%2?A:C);el(g,X-(X-bx)*.06,Y-(Y-by)*.06,1.1,1.1,0,far?S:i%2?A:C);flat(g);if(!far)for(const t of[.35,.52,.68]){const a=(1-t)*(1-t),b=2*t*(1-t),c=t*t;el(g,a*11+b*bx+c*X,a*(s*1.9+1)+b*by+c*Y,1.1*(1.3-t),1.1*(1.3-t),0,K)}};
  for(const i of[1,4])arm(i,1);
  /* skirt */
  const rip=(v)=>line(P,.06,1,t=>v*(1.3+.13*Math.sin(t*22-ph*(v<0?1:-1))+(t>.86?(t-.86)*4:0)),40);paper(g,PX);poly(g,[...rip(-1),...rip(1).reverse()],K);flat(g);for(let i=0;i<13;i++)for(const v of[-1,1]){const u=.1+i*.068;limb(g,[P(u,v*1.02),P(u,v*1.3)],1,A)}
  skin(g,P,C,()=>{patch(g,P,0,1,.5,1.1,K);const sh2=run?(f-2)*.036:f===1?.04:0;for(let i=0;i<7;i++){const u=.09+i*.143+sh2;const p=[];for(let j=0;j<=10;j++){const v=-1.1+j*.17;p.push(P(u+Math.sin(j*1.25+i)*.018,v))}limb(g,p,f===8?1.8:3.4,S)}if(f!==8)for(let i=0;i<14;i++){const p=P(.08+((i*.618)%1)*.85,-.85+((i*.37)%1)*1.2);el(g,...p,.9,.9,0,K)}});
  /* head */
  sh(g,'M3,-8 C7,-11 14,-9 16,-4 C18,1 16,7 11,8.6 C6,10 2,8 2,3 Z',C,()=>{el(g,12,8,8,3.4,-.2,K);limb(g,[[3,-9],[5,0],[3,9]],2,S)});
  for(const i of[0,2,3,5])arm(i,0);
  /* W pupil */
  paper(g,PX*.6);el(g,10,-3.6,5.2,4.8,0,A);flat(g);if(f===8)limb(g,[[6.4,-3.8],[10,-2],[13.6,-3.8]],1.5,INK);else{el(g,10.2,-3.4,4.1,3.8,0,'#fff3c4');limb(g,[[7.2,-4.6],[8.2,-2.2],[10.2,-4],[12.2,-2.2],[13.2,-4.6]],1.8,INK);el(g,12.2,-5.6,.8,.7,0,'#fff')}
  g.restore();if(st)for(const[a,b,s]of[[-16,-41,1.6],[2,-45,2.1],[-34,-30,1.4]]){flat(g);el(g,a,b,s,s,0,K)}}

/* White-bellied Sea Eagle: clean white head and front, slate wings, a short white wedge of a tail, a grey hooked bill. In the air the wings are white in front and black behind, held in a V. */
function seaeagle(g,f){g.scale(1.5,1.5);const W='#fdfcf6',S='#e3e4e2',G='#77808f',D='#3a3f4c',B='#8d9bb0',Y='#e9dfae';
  const head=(x,y,o={})=>{g.save();g.translate(x,y);g.rotate(o.tilt||0);if(o.open){g.save();g.rotate(.42);sh(g,'M3,.4 L8.4,1.6 L3,3.8 Z',B,0,.6);g.restore()}sh(g,'M-7.4,3 C-9,-4 -4,-7.6 1,-7 C5.6,-6.6 7.4,-3 6.6,1 C6,5 1,6.6 -3,6.4 Z',W);sh(g,'M4.8,-2.8 C9,-3.8 12.2,-1 11.4,4.2 C10,2.2 8,2 4.8,2.4 Z',B,()=>{el(g,12,4,2.8,4,0,D);el(g,5.4,-2,2,1.6,0,'#b9c4d2')},.7);limb(g,[[4.6,2.2],[7.6,1.8]],.7,D);
    if(o.shut)limb(g,[[.2,-1.6],[2,-.5],[3.8,-1.6]],1.2,D);else{el(g,1.4,-1.4,2.9,2.1,.1,'#aeb4ba');el(g,2.2,-1.4,2.1,2.1,0,'#5a3418');el(g,2.5,-1.4,1.4,1.5,0,INK);el(g,3,-2.1,.6,.6,0,'#fff');limb(g,[[-1.4,-4],[4.6,-2.8]],1.4,S)}g.restore()};
  const tl=(x,y,r,l=11)=>{g.save();g.translate(x,y);g.rotate(r);sh(g,`M3,-4 L-${l},-7 L-${l+4},0 L-${l},7 L3,4 Z`,W,()=>{el(g,0,0,5,8,0,D);for(const a of[-3,0,3])limb(g,[[-5,a*.7],[-l-2,a]],.7,'#cfd2d0')});g.restore()};
  const foot=(x,y,o)=>{paper(g,PX*.8);el(g,x,y-4,3,4.4,0,W);limb(g,[[x,y-1],[x+.6,y+2]],2.2,Y);flat(g);for(const a of[-3.4,0,3.4]){limb(g,[[x+.6,y+1.6],[x+a+.6,y+(o?5:4)]],1.7,Y);limb(g,[[x+a+.6,y+(o?5:4)],[x+a+(o?-a*.4+2:1.6),y+7]],1.2,INK)}};
  if(f<2||f===8){tl(-6,-8,-.95,9);for(const x of[-2.4,4]){paper(g,PX);el(g,x,-6,3.8,5.6,.1,W);claws2(g,x,0,Y,2)}
    sh(g,'M7,-25 C12,-17 10,-8 3,-5.4 C-3,-4 -8,-8 -8,-14 C-8,-21 -4,-27 2,-28 Z',W,()=>el(g,-3,-8,8,5,.4,S));
    sh(g,'M-1,-25 C3,-20 3,-13 -2,-8 C-5,-4.6 -10,-2 -14,0 C-15,-5 -12,-18 -7,-23 C-5,-25 -3,-26 -1,-25 Z',G,()=>{poly(g,[[-16,2],[-13,-11],[-3,-9],[-9,0]],D);for(const a of[0,3.6,7.2])limb(g,[[-1-a*.5,-20+a],[-6.6-a*.3,-14+a]],1.2,'#a5adb9')});
    head(3,-28+(f===1?.6:0),{shut:f===8,open:f===1,tilt:f===1?-.3:f===8?.28:0});return}
  const up=f===6?1.1:f===7?.85:FLAP[f-2],y=-20,sw=f===7?-13:0;
  const fan=far=>{g.save();g.translate(far?5:-1,y-2);g.transform(1,0,far?-.16:0,1,0,0);g.scale(far?.94:1,-(far?up*.92:up));paper(g,PX);const p=()=>{g.moveTo(9,0);g.quadraticCurveTo(12+sw*.3,12,8+sw*.6,22);for(const[a,b]of[[8,37],[4.4,30],[1.6,37],[-1.6,29],[-5,34],[-7.4,26],[-11,27],[-12,19],[-14.4,18],[-13,8]])g.lineTo(a+sw*b/34,b);g.lineTo(-8,0);g.closePath()};g.fillStyle=far?G:D;g.beginPath();p();g.fill();
    clipTo(g,p,()=>{poly(g,[[-13,-2],[-9+sw*.3,11],[0+sw*.6,20],[14+sw,30],[18,0]],far?'#9aa2ae':W);if(!far){for(const[a,b]of[[-10,14],[-6,17],[-2,20],[2,24],[5,28]])limb(g,[[a+sw*b/34,b],[a-2.6+sw*(b+12)/34,b+12]],.8,'#69707f');for(const v of[6,12])limb(g,[[-9+v*.2,v],[9,v+5]],.8,S)}});g.restore()};
  g.save();g.translate(0,y);g.rotate(f===7?.38:f===6?-.16:0);g.translate(0,-y);fan(1);tl(-11,y+.6,.02,10);if(f===6){foot(5,y+11,1);foot(11,y+9,1)}else if(f===7){foot(7,y+8,1);foot(1,y+10,1)}
  sh(g,`M-14,${y} C-12,${y-7.6} 4,${y-9} 13,${y-6} C17,${y-3} 15,${y+4} 8,${y+6.6} C0,${y+9} -11,${y+6} -14,${y} Z`,W,()=>{el(g,-4,y+7,13,3.4,-.05,S)});if(f<6){flat(g);for(const x of[-5,-1])limb(g,[[x,y+6.4],[x-3.6,y+7.4]],2,Y)}
  head(15.6,y-5,{open:f>5,tilt:f===7?-.1:0});fan(0);g.restore()}

/* Blacktip Reef Shark, the Mythic: a warm grey back with a white flash along the side, ink-black tips on every fin, the tall one with a white band under the black. It glides just above the ground and bites as it goes. */
function blacktip(g,f){g.scale(1.46,1.46);const C='#8a8c90',D='#62656d',W='#fffdf6',K='#1d1c25',st=f===6||f===7,run=RN(f),ph=run?(f-2)*Math.PI/2:f===1?.9:0,y=f===8?-9:st?-20:-17-(run?[0,1,1.6,1][f-2]:f===1?.6:0),o=f===6?1:f===7?.8:run?[.1,.45,.6,.25][f-2]:0;
  g.save();g.translate(0,y);g.rotate(f===6?.14:f===7?-.4:run?-.02:0);
  const wv=u=>u*u*(f===7?14:f===6?-9:f===8?1.6:Math.sin(ph-u*2.4)*5.4-1.4),P=tube(u=>[36-u*76,wv(u)],[2.6,7.6,10.4,11.4,10.4,8.2,5.8,3.6,2.4],[2.2,5.4,7.6,8.6,8.2,6.4,4.4,2.8,2.2],.05);
  const slope=u=>{const a=P(u-.02,0),b=P(u+.02,0);return Math.atan2(a[1]-b[1],a[0]-b[0])};
  const tip=(d,c,X,Y,r,wh,k)=>sh(g,d,c,()=>{if(wh)el(g,X,Y,r+3.6,r+3.6,0,W);el(g,X,Y,r,r,0,K)},k);
  const flap=run?Math.sin(ph)*.12:0;
  /* far fins */
  if(f!==8)put(g,P(.3,.6),-.35-flap,()=>tip('M5,-1 C6,6 2,15 -5,19 C-5,12 -6,5 -5,-1 Z',D,-4,18.6,6));
  put(g,P(.62,.7),.1,()=>tip('M4,-1 C3,4 0,7 -5,8.6 C-4,5 -4.6,2 -4,-1 Z',D,-5,8.6,3));
  /* tail: long upper lobe */
  const TL='M5,-3 C-1,-6 -7,-15 -15,-23 C-17,-24 -18,-21.6 -17,-19 C-14,-11 -11,-5 -9.6,0 C-10.6,5 -12,9 -13.6,12.6 C-7,12 -1,7 5,3 Z';put(g,P(.97,0),slope(.95)+(run?Math.cos(ph-2.2)*.16:0),()=>sh(g,TL,C,()=>{limb(g,[[-9.6,1],[-13,-8],[-18,-22]],3.4,K);el(g,-17,-23,5,5.4,-.5,K);el(g,-14.6,14,7,7,0,K)}),1-(run?Math.abs(Math.sin(ph-2.2))*.22:0));
  /* back fins */
  put(g,P(.41,-.86),slope(.41),()=>tip('M9,3 C6,-6 0,-16 -8,-20 C-11,-21 -10.6,-18 -9.4,-14 C-8,-8 -8,-2 -11,3 Z',C,-8.6,-20.4,8,1));
  put(g,P(.76,-.8),slope(.76),()=>tip('M4,2 C2,-3 -1,-6 -5,-7 C-5,-4 -5,-1 -6,2 Z',C,-5,-7,3.6));put(g,P(.77,.8),slope(.77),()=>tip('M4,-2 C2,3 -1,6 -5,7 C-5,4 -5,1 -6,-2 Z',D,-5,7,3.6));
  /* lower jaw behind the snout */
  if(o){const c=P(.2,.5);g.save();g.translate(...c);g.rotate(o*.5);sh(g,'M-6,-2 C2,0 8,0 13,-.4 C14.6,.6 13,2.8 9,3.8 C3,5.4 -5,6 -9,2 Z',W);g.restore()}
  skin(g,P,C,()=>{patch(g,P,0,1,-1.1,-.62,D);patch(g,P,.0,1,.2,1.2,W);poly(g,[...line(P,.34,.86,t=>.24-Math.sin(t*3.1)*.1),...line(P,.86,.3,t=>.3-Math.sin((1-t)*2.6)*.38)],W);});
  if(o){const c=P(.2,.42),a=P(.05,.8),r=o*.5,J=(x,z)=>[c[0]+x*Math.cos(r)-z*Math.sin(r),c[1]+x*Math.sin(r)+z*Math.cos(r)],b=J(12.4,.2);poly(g,[c,a,b],'#8e2734');poly(g,[c,[(c[0]+a[0]*1.2+b[0]*1.2)/3.4,(c[1]+a[1]*1.2+b[1]*1.2)/3.4],b],'#dd6b6f');
    if(o>.3)for(let i=0;i<4;i++){const t=.32+i*.2,x=c[0]+(a[0]-c[0])*t,z=c[1]+(a[1]-c[1])*t,X=c[0]+(b[0]-c[0])*t,Z=c[1]+(b[1]-c[1])*t;poly(g,[[x-1.3,z-.6],[x+1.3,z-.4],[x+.2,z+2.6*Math.min(1,o+.2)]],'#fff');poly(g,[[X-1.2,Z+.6],[X+1.2,Z+.8],[X+.2,Z-2.2*Math.min(1,o+.2)]],'#fff')}}
  else limb(g,[P(.045,.75),P(.12,.62),P(.17,.34)],1.1,D);
  for(let i=0;i<5;i++){const u=.245+i*.02;limb(g,[P(u,-.3),P(u+.008,.02),P(u,.34)],1,D)}el(g,...P(.03,.1),.8,.6,0,D);
  const E=P(.125,-.26);if(f===8)limb(g,[[E[0]-2.6,E[1]],[E[0],E[1]+1.6],[E[0]+2.6,E[1]]],1.4,K);else{el(g,...E,3.1,2.8,0,'#f6efcf');el(g,E[0]+.4,E[1],1.6,2.5,0,K);el(g,E[0]+1,E[1]-1,.75,.75,0,'#fff');limb(g,[[E[0]-3.2,E[1]-3],[E[0]+3.2,E[1]-1.7]],1.7,D)}
  /* near fin */
  put(g,P(.35,.62),f===8?.75:.22+flap+(st?-.3:0),()=>tip('M6,-2 C6,6 0,15 -9,20 C-11,20.6 -11,18.6 -10,16 C-7,10 -7,4 -6,-1 Z',C,-9.4,20,7.6,0));
  put(g,P(.64,.76),f===8?.5:.1,()=>tip('M4,-1 C4,4 0,8 -6,9.6 C-5,6 -5,2 -4,-1 Z',C,-6,9.6,3.6));g.restore()}

Object.assign(ANIMALS,{a_urchin:[urchin,300,150,200],a_clownfish:[clown,240,120,170],a_conch:[conch,280,140,200],a_seahorse:[seahorse,280,130,200],a_snapper:[snapper,320,130,190],a_wrasse:[wrasse,260,130,180],a_bambooshark:[bamboo,360,210,220],a_stonefish:[stonefish,300,150,220],a_clam:[clam,280,140,210],a_cuttlefish:[cuttle,400,200,260],a_seaeagle:[seaeagle,480,230,350],a_blacktip:[blacktip,600,330,340]});

/* Homes. d_anemone: the clownfish's. d_reef: a sandy pool with corals, for the rest of the reef. */
PROPS.d_anemone=g=>{paper(g,PX);el(g,0,1,17.6,7.4,0,'#8d5a8e');flat(g);el(g,0,-1,14.6,5.4,0,'#6e4377');tents(g,[-17,-12,-7,-2,3,8,13,17],-21,'#a78fd0',0);tents(g,[-19,-14.4,-9,-3,3,9,14.6,19],-11,'#c3aae6',2)};
PROPS.d_reef=g=>{paper(g,PX);el(g,0,0,18.6,8.6,0,'#efd9a4');flat(g);el(g,0,-.5,15.8,6.3,0,'#fbeec8');el(g,-.4,-.5,13.8,5.2,0,'#2fa7b8');el(g,-3,-2,7,1.7,0,'#8fe3e2');
  const br=(x,y,s,c,t)=>{paper(g,PX*.6);for(const[a,h]of[[-4,-9],[0,-13],[4,-8.6]]){limb(g,[[x,y],[x+a*.7*s,y+h*.45*s],[x+a*s,y+h*s]],2.6*s,c)}flat(g);for(const[a,h]of[[-4,-9],[0,-13],[4,-8.6]])el(g,x+a*s,y+h*s,1.2*s,1.2*s,0,t)};
  br(-14,2,1,'#f0708a','#ffd3da');br(15,1,.86,'#f4a43a','#ffe6b0');paper(g,PX*.6);el(g,10,5,4,2.8,0,'#7a68c8');flat(g);for(const a of[-2,.2,2.2])limb(g,[[10+a-1,4+Math.abs(a)*.3],[10+a+.6,5.6]],.8,'#b6a9ee')};
