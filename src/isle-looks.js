/* How the attacks of Worlds 6 and 7 look. Each unit has sprites of its own (names start with i) and a row in LOOK, like the older ones. */
{const TAU=Math.PI*2,el=(g,x,y,a,b,c,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()},
  ln=(g,c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(const q of p)g.lineTo(...q);g.stroke()},
  poly=(g,c,...p)=>{g.fillStyle=c;g.beginPath();for(const q of p)g.lineTo(...q);g.closePath();g.fill()},
  shape=(g,c,d)=>{g.fillStyle=c;g.fill(new Path2D(d))},line=(g,c,w,d)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(d))},
  ring=(n,f)=>{for(let i=0;i<n;i++)f(i*TAU/n,i)};
  // World 6
  cutout('iPong',22,22,g=>{el(g,0,0,9,8.8,'#7fb83e');el(g,-1.4,-1.6,6.6,6.2,'#a5d65a');el(g,-3.2,-3.6,2.4,1.7,'#f0ffd0',-.6);line(g,'#5b8c2a',1.2,'M2 8C5 3 5 -3 3 -8');el(g,0,-8,1.8,1,'#6b4a2c')});
  cutout('iPongF',14,14,g=>{ring(5,a=>el(g,Math.cos(a)*3.6,Math.sin(a)*3.6,2.9,1.8,'#fffdf6',a+.35));el(g,0,0,1.6,1.6,'#ff7f8e')});
  cutout('iMilk',8,9,g=>{poly(g,'#f3ffe6',[0,-4],[2.6,1],[-2.6,1]);el(g,0,1.2,2.7,2.4,'#f3ffe6');el(g,.7,1.8,1.1,.8,'#b9dd8a')});
  cutout('iNoni',18,22,g=>{for(const[x,y,r]of[[0,-6,4],[-3,-3,4.4],[3,-3,4.4],[-3.4,2,4.6],[3.4,2,4.6],[0,6,4.8]])el(g,x,y,r,r,'#dfe3a0');for(const[x,y]of[[0,-6],[-3.6,-2],[3.6,-2.4],[0,.6],[-3.6,4],[3.4,4.4],[0,7.4]]){el(g,x,y,1.5,1.4,'#a9ad62');el(g,x,y,.6,.6,'#5d5a2c')}});
  cutout('iReek',26,24,g=>{for(const x of[-7,0,7])line(g,x?'#c3cc4e':'#e6ec8c',2.8,`M${x} 9C${x-5} 5 ${x+5} 1 ${x} -3S${x+3} -8 ${x} -9`)});
  cutout('iBallnut',13,14,g=>{el(g,0,1,4.8,4.8,'#5f9e48');el(g,-1.6,-.6,1.5,1.3,'#c4e69a');ln(g,'#6b4a2c',1.4,[0,-4],[1,-6])});
  cutout('iBallF',16,16,g=>{ring(4,a=>el(g,Math.cos(a)*3.8,Math.sin(a)*3.8,3.4,2.8,'#ffffff',a));el(g,0,0,2.7,2.7,'#ffc532')});
  cutout('iBallL',24,14,g=>{shape(g,'#2f7448','M-10 0Q-6 -6 3 -5.6Q9 -5 10 0Q9 5 3 5.6Q-6 6 -10 0');for(let i=-3;i<4;i++)ln(g,'#4d9864',.7,[i*2.5,-4],[i*2.5+1.4,4]);ln(g,'#b9dba0',1.3,[-9,0],[9,0])});
  cutout('iLambis',12,24,g=>{shape(g,'#c98d62','M-4 10Q-5 0 3 -10.6Q3 0 4.4 10Z');shape(g,'#f6dcbc','M-2.4 9.4Q-3 1 2 -7Q.4 1 1 9.4Z');for(const y of[2,6])ln(g,'#8d5636',1,[-3.4,y],[3.4,y-.6])});
  cutout('iSand',8,6,g=>{el(g,0,0,2.8,1.9,'#f0d9a2');el(g,-.7,-.5,1,.6,'#fff6dc')});
  cutout('iBub',12,12,g=>{el(g,0,0,4.4,4.4,'#bfeaf6');el(g,.5,.6,3,3,'#8fd2ea');el(g,-1.5,-1.6,1.3,1,'#fff',-.6)});
  cutout('iClean',14,14,g=>{poly(g,'#eafcff',[0,-6],[1.5,-1.5],[6,0],[1.5,1.5],[0,6],[-1.5,1.5],[-6,0],[-1.5,-1.5]);el(g,0,0,1.5,1.5,'#6cc6ff')});
  cutout('iSpines',52,38,g=>{shape(g,'#a8643f','M-22 17Q-23 3 -18 -2L-12 6L-9 -8L-4 4L0 -13L4 4L9 -8L12 6L18 -2Q23 3 22 17Z');for(const[x,y]of[[-18,-7],[-9,-13],[0,-17],[9,-13],[18,-7]]){poly(g,'#fff1d8',[x*.8-2,14],[x,y],[x*.8+2,14]);poly(g,'#7a3f5c',[x-1.2,y+6],[x,y-.6],[x+1.2,y+6])}for(const x of[-14,-4,6,15])el(g,x,13,2.2,1.6,'#d99a62')});
  cutout('iCrumb',9,8,g=>{poly(g,'#8d6f5c',[-3.4,1],[-1,-3],[3,-2],[3.4,2],[-1,3]);el(g,-.6,-.6,1.2,.8,'#c9a88c')});
  cutout('iValve',62,30,g=>{shape(g,'#e9dfc8','M-28 8Q-24 -12 0 -13Q24 -12 28 8Q23 2 18.500 9Q14 14 9.500 8Q5 2 0 9Q-5 14 -9.500 8Q-14 2 -18.500 9Q-23 13 -28 8Z');for(const x of[-18,-9,0,9,18])line(g,'#b9a884',1.4,`M${x*.35} -11Q${x*.8} -6 ${x} 4`);line(g,'#1fa89c',5,'M-26 7.500Q-23 2 -18.500 8Q-14 13 -9.500 7Q-5 2 0 8Q5 13 9.500 7Q14 2 18.500 8Q23 13 26 7.500');for(const x of[-22,-14,-5,5,14,22])el(g,x,7.4,1.3,1.3,'#d6ff9c')});
  cutout('iPearl',11,11,g=>{el(g,0,0,4,4,'#fff5ee');el(g,1,1.2,2.4,2.2,'#e6cfe2');el(g,-1.3,-1.4,1.2,1,'#fff')});
  cutout('iTalon',34,30,g=>{for(const[x,q]of[[-11,-1],[0,0],[11,1]]){line(g,'#e8c25a',5,`M${x*.3} -12Q${x} -8 ${x} 1`);shape(g,'#39343f',`M${x-3} 0Q${x-q*1} 9 ${x-q*6} 13Q${x+3+q} 9 ${x+3} 0Z`)}el(g,0,-11,5,3.4,'#f6dc86')});
  cutout('iWhiteF',22,9,g=>{shape(g,'#f7fafc','M-9 0Q-3 -5 5 -3L9 0L4 3Q-4 4 -9 0');shape(g,'#8d97a3','M2 -3.200L9 0L3 3Q5 0 2 -3.200');ln(g,'#c2cbd4',.9,[-9,0],[6,0])});
  cutout('iJaw',58,26,g=>{shape(g,'#8c9bad','M-26 6Q-22 -11 0 -11.500Q22 -11 26 6Q14 -2 0 -2Q-14 -2 -26 6');shape(g,'#d9667a','M-24 5Q-13 -4.500 0 -4.500Q13 -4.500 24 5Q13 0 0 0Q-13 0 -24 5');for(let i=-4;i<5;i++){const x=i*5.1,y=i*i*.32-2;poly(g,'#fff',[x-2.7,y],[x,y+8.6],[x+2.7,y])}});
  cutout('iFin',30,30,g=>{shape(g,'#8c9bad','M-13 12Q-3 6 2 -12Q11 -4 11 12Z');shape(g,'#23222b','M-3.500 1Q0 -5 2 -12Q8 -7 10 1Q3 -2 -3.500 1');line(g,'#fff',1.6,'M-3.800 2.200Q3 -1 10.300 2.200')});
  cutout('iFoam',18,11,g=>{for(const[x,y,r]of[[-4.6,.6,3],[0,-1,3.6],[4.6,.8,2.9]])el(g,x,y,r,r*.9,'#f4fdff');el(g,1,1.4,3,1.2,'#bfe6f1')});
  // World 7
  cutout('iTiup',12,13,g=>{el(g,0,1.4,4,4,'#a9b955');el(g,-1.3,0,1.2,1.3,'#eaf2a8');poly(g,'#d98a94',[-3.6,-1.4],[-2,-4.4],[0,-2.8],[2,-4.4],[3.6,-1.4]);ln(g,'#6b4a2c',1,[0,-3],[0,-5.4])});
  cutout('iTiupF',10,10,g=>{ring(5,a=>el(g,Math.cos(a)*2.2,Math.sin(a)*2.2,1.9,1.5,'#fff6d8',a));el(g,0,0,1.2,1.2,'#e6b84a')});
  cutout('iHand',30,28,g=>{for(const[a,l,w]of[[-1.5,8,3.6],[1.5,8,3.6],[-.72,13,5],[.72,13,5],[0,15,5.6]]){g.save();g.translate(0,8);g.rotate(a);shape(g,'#8cc95c',`M0 0C${-w} -3 ${-w*1.2} ${-l} 0 ${-l-2}C${w*1.2} ${-l} ${w} -3 0 0`);ln(g,'#4c8a3a',1.1,[0,-1],[0,-l+1]);g.restore()}ln(g,'#c9663a',2.2,[0,7],[0,12])});
  cutout('iViolet',12,12,g=>{ring(5,(a,i)=>el(g,Math.cos(a)*3,Math.sin(a)*3,2.2,1.7,i?'#c9b6f2':'#7a55c8',a));el(g,0,0,1.1,1.1,'#fff')});
  cutout('iBark',30,16,g=>{g.fillStyle='#b0622f';g.beginPath();g.roundRect(-13,-6,25,12,5);g.fill();line(g,'#d98a4e',2,'M-10 -3H10');line(g,'#8a4720',1.2,'M-11 2H10');el(g,11,0,3,6,'#e8a86a');line(g,'#7a3c1a',1.4,'M11 -4Q14 0 11 3Q9 1 11 -1')});
  cutout('iAroma',34,16,g=>{line(g,'#f7b27e',3.4,'M-14 4C-9 -7 -3 -6 -1 0S7 7 11 0Q12 -5 7 -5Q4 -4 6 -1');line(g,'#fff0dc',1.2,'M-13 3C-9 -6 -4 -5 -2 0')});
  cutout('iCinL',22,12,g=>{shape(g,'#e4604e','M-9.500 0Q0 -8 9.500 0Q0 8 -9.500 0');for(const y of[-2.8,0,2.8])line(g,'#ffd0a8',1,`M-8.500 0Q0 ${y*2} 8 0`)});
  cutout('iGutta',24,20,g=>{shape(g,'#f3e4cf','M-10 1Q-10 -6 -3 -7Q4 -9 8 -4Q11 1 7 5Q1 9 -5 6Q-10 6 -10 1');shape(g,'#d2ae7e','M-6 5Q3 7 8 0Q8 5 3 7Q-3 8 -6 5');el(g,-3,-3,3,1.8,'#fff',-.4)});
  cutout('iSplat',46,34,g=>{shape(g,'#f3e4cf','M-19 1Q-13 -2 -15 -9Q-9 -8 -6 -7Q-3 -13 3 -14Q3 -8 8 -7Q15 -11 18 -7Q13 -2 20 2Q14 6 14 11Q7 8 3 9Q-2 15 -7 14Q-6 8 -12 8Q-15 5 -19 1');el(g,1,1,8,5.4,'#dfbf93');el(g,-2,-1,4,2.2,'#fff8ec',-.3)});
  cutout('iNyaL',20,11,g=>{shape(g,'#c98a3e','M-8.500 0Q1 -7 8.500 0Q1 7 -8.500 0');ln(g,'#f5d08a',1.1,[-8,0],[7,0])});
  cutout('iNeedle',34,8,g=>{poly(g,'#eef1f4',[-14,-1.8],[15,0],[-14,1.8]);el(g,-12,0,2.8,2.4,'#aab3bd');el(g,-12,0,1.2,1,'#2b2233')});
  cutout('iBump',30,28,g=>{g.fillStyle='#ffa726';g.beginPath();ring(20,(a,i)=>g.lineTo(Math.cos(a)*(i%2?8:12.6),Math.sin(a)*(i%2?7.6:11.8)));g.fill();for(const x of[-3.6,1.6])ln(g,'#2b2018',2.8,[x,-5.6],[x+1.4,5.6])});
  cutout('iSoot',16,8,g=>{shape(g,'#5d5768','M-6.500 0Q0 -4 6.500 -1Q1 3 -6.500 0');ln(g,'#a39db0',.9,[-6,0],[4,-.8])});
  cutout('iClub',26,20,g=>{shape(g,'#e8512f','M-11 -4Q-2 -9 6 -7Q12 -4 11 2Q9 8 2 6Q-4 3 -11 4Z');el(g,5,0,3.6,3.2,'#ffd64a');el(g,5,0,1.7,1.5,'#3a63c8');line(g,'#5fd8a0',2,'M-10 -1Q-5 -3 -1 -2')});
  cutout('iShard',10,12,g=>{poly(g,'#7fe6c8',[0,-5],[3,1],[0,5],[-3,1]);poly(g,'#ff9ad0',[0,-5],[3,1],[0,1])});
  cutout('iGnat',16,12,g=>{el(g,-2.6,-2,4,1.8,'#e6f6ff',.5);el(g,2.6,-2,4,1.8,'#fff',-.5);el(g,0,1.6,3.4,2.2,'#e0a02a');ln(g,'#4a3018',1.3,[-.6,-.2],[-.6,3.4])});
  cutout('iTroo',22,20,g=>{line(g,'#86b84a',3.4,'M-5 -4Q-2 0 -5 4');line(g,'#e9d9a0',3.6,'M1 -7.500Q7 0 1 7.500')});
  cutout('iBark2',9,6,g=>{poly(g,'#a9784a',[-3.4,-.6],[1,-2],[3.4,.8],[-1,1.8])});
  cutout('iFlit',26,20,g=>{for(const s of[-1,1]){shape(g,'#2a2630',`M0 0Q${s*5} -9 ${s*11} -7Q${s*10} 1 ${s*6} 3L${s*7} 8L${s*3} 4Z`);line(g,'#cdeea2',2.4,`M${s*8.500} -5.500Q${s*6} 0 ${s*3.200} 3`)}ln(g,'#2a2630',2,[0,-3],[0,5])});
  cutout('iScale',7,7,g=>{poly(g,'#e2ffb4',[0,-2.8],[1.8,0],[0,2.8],[-1.8,0])});
  cutout('iJambu',20,22,g=>{shape(g,'#f0587a','M-2 -8Q3 -9 4 -4Q9 3 8 7Q4 10 0 8Q-5 10 -8 7Q-8 1 -4 -4Z');shape(g,'#ffc0cc','M-3 -3Q-6 2 -6 6Q-3 2 -1 -4Z');ln(g,'#5b8c3a',2,[1,-8],[2,-10.4]);poly(g,'#ffeef0',[-4,8],[-2,5.4],[0,8],[2,5.4],[4,8])});
  cutout('iBite',10,9,g=>{poly(g,'#ff8aa0',[-3.6,-1],[0,-3.6],[3.6,0],[1,3.2],[-2.6,2.6]);el(g,0,.2,1.6,1.3,'#fff2f2')});
  cutout('iParF',15,8,g=>{shape(g,'#36b35a','M-6 0Q0 -4.400 6 0Q0 4.400 -6 0');ln(g,'#c6f28a',1,[-6,0],[4,0])});
  cutout('iKiteF',24,10,g=>{shape(g,'#b4542a','M-10 0Q-3 -5.400 6 -3.400L10 0L5 3.400Q-4 4.600 -10 0');shape(g,'#3a2722','M5 -3.400L10 0L5 3.400Q7 0 5 -3.400');ln(g,'#ffd9ae',1,[-10,0],[5,0])});
  cutout('iOcell',20,24,g=>{shape(g,'#5f9a3a','M0 11Q-8.500 2 -7 -4Q-4 -10.600 0 -10.600Q4 -10.600 7 -4Q8.500 2 0 11');el(g,0,-2.6,5.6,6,'#d79a3a');el(g,0,-2.4,4.2,4.4,'#27b5c4');el(g,0,-1.6,2.6,2.6,'#22307c')});

  /* Something drawn by hand for ms, by f(x, y, how far along it is, the time). It goes with the things in flight, which are few and can draw themselves; after this frame, because a fruit that lands calls this while that list is being gone through. */
  const show=(x,y,ms,f,t=now())=>{if(save.set.fx)queueMicrotask(()=>fly.push({L:{fly:(X,Y,T,k)=>f(X,Y,k,T)},x,y,h:0,bx:x,by:y,end:0,t,ms,z:1,turn:0}))};
  /* A line in cut paper: the same path in ink, then in each colour on top */
  const ink=(path,...rows)=>{cx.lineCap=cx.lineJoin='round';for(const[w,c]of rows){cx.beginPath();path();cx.lineWidth=w;cx.strokeStyle=c;cx.stroke()}};
  const INK='#2b2233',ease=k=>1-(1-k)*(1-k),still={vh:0,g:0,spin:0,rot:0};
  /* A quick swipe along a bend, thick in the middle: from k-.45 to k of the way. at(u) is a point on the bend. */
  const streak=(at,k,...rows)=>{const a=Math.max(0,k*1.6-.6),b=Math.min(1,k*1.6);ink(()=>{for(let i=0;i<=10;i++)cx.lineTo(...at(a+(b-a)*i/10))},...rows)};
  /* Things sent out over the ground to r in all directions, arriving as the hit does */
  const outward=(o,P,r,t,v,a,n,h,q={})=>{for(let i=0;i<n;i++){const d=i*TAU/n+rand(-.14,.14),R=r*rand(.62,.96),T=R/P.v/v+.05;bit(a[i%a.length],o.x,o.y*K,{t,ms:T*1000+330,h,vx:Math.cos(d)*R/T,vy:Math.sin(d)*R*K/T,stop:T,vh:(12-h)/T,rot:rand(-.4,.4),spin:rand(-1,1),...q})}};
  const inkRing=(x,y,r,w,c,n=56,f=()=>1)=>ink(()=>{for(let i=0;i<=n;i++){const a=i*TAU/n,R=r*f(a);cx.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R*K)}},[w,c]);
  /* In a dense crowd a swimmer or a snake meets many at once: whoever is close to the last one gets the small version */
  let last=[0,0,0];const crowded=(x,y)=>{const t=now(),c=t-last[0]<230&&Math.hypot(x-last[1],y-last[2])<62;if(!c)last=[t,x,y];return c};
  const top=(o,P,s)=>ART[P.a][0][5]/2*size(o)*s;

  Object.assign(LOOK,{
  // a green fruit like a tennis ball that bounces off, leaving its poison milk
  t_pongpong:{a:'iPong',spin:1.2,up:38,z:1.15,from:.65,hit(x,y){spray('iMilk',7,x,y,85,{h:6});bit('iPong',x,y,{h:8,vx:rand(-46,46),vh:150,g:430,spin:7,ms:640,z:.85});bit('iPongF',x,y-8,{vh:46,g:90,vx:rand(-26,26),spin:3,ms:700})}},
  // it stinks: wavy lines roll out, with a lumpy fruit here and there
  t_noni:{go(o,P,r,x,y,t,v){wave(o,P,r,t,v,'206,212,90');outward(o,P,r,t,v,['iReek'],13,18,{swell:1,z:1.15,spin:0,rot:0});shower(o,r*.8,t,v,P,['iNoni'],7,.95)}},
  // its shade spreads over the ground and white flowers and ball nuts come down with it
  t_penaga:{go(o,P,r,x,y,t,v){show(o.x,o.y*K,r/P.v*1000/v+420,(X,Y,k)=>{const R=r*ease(Math.min(1,k*1.7));cx.globalAlpha=.34*Math.min(1,(1-k)*2.2);cx.fillStyle='#123f2c';cx.beginPath();for(let i=0;i<=56;i++){const a=i*TAU/56,q=R*(.95+.05*Math.abs(Math.sin(a*7)));cx.lineTo(X+Math.cos(a)*q,Y+Math.sin(a)*q*K)}cx.fill()},t);
    shower(o,r,t,v,P,['iBallL','iBallF','iBallL','iBallnut'],26,1.05)}},
  // needles shoot out of the ball to all sides and back in
  a_urchin:{hit(x,y,q){const p=q.at,R=q.P.blast*1.1;show(p.x,p.y*K-9,280,(X,Y,k)=>{const L=9+(R-9)*Math.sin(Math.min(1,k*1.15)*Math.PI*.87);const path=()=>{for(let i=0;i<20;i++){const a=i*TAU/20+(i%2)*.1,l=i%2?L*.78:L;cx.moveTo(X+Math.cos(a)*7,Y+Math.sin(a)*6);cx.lineTo(X+Math.cos(a)*l,Y+Math.sin(a)*l*.72)}};ink(path,[3.4,'#efe6ff'],[1.7,'#2a2140'])});spray('ember',2,x,y-12,40,{h:4,z:.7})}},
  // a nip in passing: an orange streak with three white bands
  a_clownfish:{hit(x,y,q){const m=q.m||1;show(x,y-20,230,(X,Y,k)=>{const at=u=>[X-m*24+m*48*u,Y+9-Math.sin(u*Math.PI)*17];streak(at,k,[10,INK],[7,'#ff8a2e']);const b=Math.min(1,k*1.6);ink(()=>{for(const s of[.08,.2,.32]){const u=b-s;if(u>0){const[a,c]=at(u);cx.moveTo(a,c-3.4);cx.lineTo(a+m,c+3.4)}}},[3,'#fff'])});spray('iBub',2,x,y-18,40,{vh:50,g:0,ms:420,z:.7})}},
  // comes down on its fingers: they stick up round the landing, and the sand flies
  a_conch:{hit(x,y,q){const R=q.P.blast;wash(x,y,R,'240,212,150',{ms:320});for(let i=0;i<7;i++){const a=i*TAU/7-.3;bit('iLambis',x+Math.cos(a)*R*.62,y+Math.sin(a)*R*.62*K-6,{ms:330,grow:1,rot:Math.cos(a)*1.15*(Math.sin(a)>.2?1.2:1),z:.95})}spray('iSand',7,x,y,140,{h:3,z:.85})}},
  // its tail winds round whoever it holds
  a_seahorse:{hit(x,y,q){show(x+(q.m||1)*10,y-15,480,(X,Y,k)=>{const n=Math.min(1,k*2.6),s=1-.12*Math.sin(k*Math.PI),path=()=>{for(let i=0;i<=26*n;i++){const a=i*.5;cx.lineTo(X+Math.cos(a)*17*s,Y+8-i*.75+Math.sin(a)*5.4)}};cx.globalAlpha=Math.min(1,(1-k)*3);ink(path,[8.4,INK],[5.6,'#f2c94a']);cx.setLineDash([2.4,8]);cx.lineCap='butt';cx.beginPath();path();cx.lineWidth=5.6;cx.strokeStyle='#7a5320';cx.stroke();cx.setLineDash([])})}},
  // the bubble pistol: a flash at the claw, one fast stretched bubble, a trail, and the clap as it falls in on itself
  a_snapper:{go(o,P,r,x,y,t,v){const l=Math.hypot(x-o.x,y-o.y)||1,ux=(x-o.x)/l,uy=(y-o.y)/l*K,X=o.x+ux*14,Y=o.y*K-13,ms=Math.max(130,r/P.v*1000)/v,a=Math.atan2(uy,ux);
    bit('snap',X,Y,{t,ms:150,z:1.15,grow:1,rot:.5});
    show(X,Y,ms,(x,y,k)=>{const d=(r-14)*k;cx.save();cx.translate(x+ux*d,y+uy*d);cx.rotate(a);cx.fillStyle='rgba(214,246,255,.5)';cx.beginPath();cx.moveTo(8,-11);cx.lineTo(-Math.min(62,d),0);cx.lineTo(8,11);cx.fill();for(const[w,h,c]of[[17,12.4,INK],[15,10.4,'#9fdcf0'],[10,6.4,'#e6fbff']]){cx.fillStyle=c;cx.beginPath();cx.ellipse(0,0,w,h,0,0,7);cx.fill()}cx.restore()},t);
    for(let i=1;i<8;i++){const d=(r-14)*i/8;bit('iBub',X+ux*d+rand(-5,5),Y+uy*d+rand(-6,6),{t:t+ms*i/8,ms:360,vh:26,z:rand(.6,1.15)})}
    const EX=X+ux*(r-14),EY=Y+uy*(r-14);pops.push({x:EX,y:EY,t:t+ms,ms:200,r:20,to:3,c:'190,238,255'});bit('snap',EX,EY,{t:t+ms+110,ms:170,z:.8,grow:1})}},
  // darts through in blue with its black stripe, and leaves the place sparkling
  a_wrasse:{hit(x,y,q){const m=q.m||1,s=rand(-7,7);show(x,y-20,190,(X,Y,k)=>streak(u=>[X-m*26+m*52*u,Y+s-2*s*u],k,[9,INK],[6.4,'#3f9ff5'],[1.8,'#14213f']));bit('iClean',x+rand(-10,10),y-rand(18,34),{ms:480,grow:1,vh:14,spin:2,z:.9})}},
  // sucks them in: rings close, sand and bubbles rush to its mouth
  a_bambooshark:{hit(x,y,q){const p=q.at,X=p.x,Y=p.y*K,R=q.P.blast,T=.3;for(let i=0;i<3;i++)pops.push({x:X,y:Y,t:now()+i*85,ms:320,r:R*1.05,to:9,c:i%2?'230,206,170':'150,214,232'});
    for(let i=0;i<14;i++){const a=i*TAU/14,d=R*rand(.8,1.05);bit(i%3?'iSand':'iBub',X+Math.cos(a)*d,Y+Math.sin(a)*d*K,{ms:T*1000+90,h:6,vx:-Math.cos(a+.5)*d/T*.9,vy:-Math.sin(a+.5)*d*K/T*.9,stop:T,z:1.15})}}},
  // the rock had spines: they come up under one human
  a_stonefish:{hit(x,y,q){show(x,y+3,560,(X,Y,k)=>{const h=k<.16?k/.16:k<.55?1+.08*Math.sin(k*40):Math.max(.02,1-(k-.55)/.45),c=FX.iSpines,w=c.width/FS*1.15,H=c.height/FS*1.3*h;cx.globalAlpha=Math.min(1,(1-k)*5);cx.drawImage(c,X-w/2,Y-H,w,H)});bits.push({x,y,t:now(),ms:760,z:1,crack:34});spray('iCrumb',8,x,y,130,{h:5,z:1.25});for(let i=0;i<4;i++)bit('wisp',x+(i-1.5)*9,y-26,{t:now()+120+i*60,ms:620,vh:30,swell:1,z:.75})}},
  // two fluted shells shut on them, and a pearl rolls out
  a_clam:{hit(x,y,q){show(x,y-22,430,(X,Y,k)=>{const d=k<.22?27*(1-(k/.22)**2):k<.32?2.4*Math.sin((k-.22)*31):0;cx.globalAlpha=Math.min(1,(1-k)*4)*.94;stamp('iValve',X,Y-d-8,0,.86);stamp('iValve',X,Y+d+8,Math.PI,.86)});const t=now()+90;pops.push({x,y:y-20,t,ms:260,r:16,to:42,c:'120,232,214'});spray('drop',5,x,y-14,85,{t,h:6});bit('iPearl',x,y-8,{t,vx:(q.m||1)*-34,vh:130,g:420,ms:640,z:1.05})}},
  // bands of colour slide in over the group, smoothly: nothing here blinks
  a_cuttlefish:{hit(x,y,q){const R=q.P.blast,C=['#c86bd6','#ffe9a6','#5b3fb0','#ff9ac4'],v=cur?.speed||1;show(x,y,1150/v,(X,Y,k,t)=>{const A=Math.min(1,k*8)*Math.min(1,(1-k)*3);cx.globalAlpha=A*.16;oval(X,Y,R,'#7a3fb8');for(let i=0;i<6;i++){const u=1-((k*1.7+i/6)%1);cx.globalAlpha=A*.8*Math.min(1,u*4)*Math.min(1,(1-u)*6);inkRing(X,Y,R*u,2.5+5*u,C[i%4],64,a=>1+.055*Math.sin(a*8+t/130))}});
    const p=q.at;for(let i=0;i<3;i++)pops.push({x:p.x,y:p.y*K-16,t:now()+i*150/v,ms:380,r:8,to:26,c:['255,154,196','255,233,166','200,107,214'][i]})}},
  // yellow feet from above, sea spray and a pale feather
  a_seaeagle:{hit(x,y,q){show(x,y-26,330,(X,Y,k)=>{const d=k<.3?-22*(1-k/.3):0;cx.globalAlpha=Math.min(1,(1-k)*3);stamp('iTalon',X,Y+d,(q.m||1)*-.14,1.2,k<.3?1.1:.92)});claws(x+(q.m||1)*3,y-20,q,3,30,3,'#ffffff');spray('splash',4,x,y-6,95,{h:8,z:.9});bit('iWhiteF',x,y-34,{vx:rand(-44,44),vh:54,g:105,spin:rand(-4,4),ms:850})}},
  // the fin cuts through and the jaws close
  a_blacktip:{hit(x,y,q){const m=q.m||1;if(crowded(x,y))return claws(x,y-20,q,2,20,3,'#ffffff');show(x,y-22,310,(X,Y,k)=>{const d=k<.32?20*(1-(k/.32)**2):0;cx.globalAlpha=Math.min(1,(1-k)*3.4);stamp('iJaw',X,Y-7-d,0,.86);stamp('iJaw',X,Y+7+d,Math.PI,.86)});show(x,y,360,(X,Y,k)=>{cx.globalAlpha=Math.min(1,(1-k)*3,k*8);cx.save();cx.translate(X-m*34+m*78*k,Y+5);cx.scale(m,1);stamp('iFin',0,-9,-.08,.95);cx.restore()});spray('iFoam',4,x,y+3,120,{h:3,vh:50,spin:0,rot:0,z:.85});spray('drop',2,x,y-14,100,{h:8})}},

  // three small berries at a time
  t_tiup:{z:1,from:.66,fly(x,y,t,k,f){const d=Math.atan2(f.by-f.y,f.bx-f.x);for(let i=2;i>=0;i--)stamp('iTiup',x-Math.cos(d)*i*11,y-Math.sin(d)*i*11+Math.sin(t/45+i*2.2)*3.4,t/90+i,(1.02-i*.1)*f.z)},hit(x,y){spray('iTiup',3,x,y,75,{h:5,z:.62});bit('iTiupF',x,y-10,{vx:rand(-34,34),vh:52,g:110,spin:4,ms:560})}},
  // open hands, wide apart
  t_leban:{go(o,P,r,x,y,t,v){const h=top(o,P,.6);fan(o,P,r,x,y,t,v,['iHand'],14,h,{z:1.05,spin:1.4});fan(o,P,r,x,y,t+40/v,v,['iViolet'],12,h,{spin:5})}},
  // rolls of bark, and a warm wave of scent that ripples as it goes
  t_cinnamon:{go(o,P,r,x,y,t,v){show(o.x,o.y*K,r/P.v*1000/v+140,(X,Y,k,t)=>{cx.globalAlpha=Math.min(1,(1-k)*2.4)*.8;for(const[d,c,w]of[[0,'#e2834a',6],[.13,'#ffd9ac',3.4],[.25,'#d9604a',3]]){const u=k-d;if(u>0)inkRing(X,Y,r*Math.min(1,u*1.12),w,c,72,a=>1+.045*Math.sin(a*11+t/110))}},t);
    outward(o,P,r,t,v,['iAroma','iAroma','iBark'],15,26,{z:1.05});shower(o,r,t,v,P,['iCinL'],9,1)}},
  // a lump of gutta on a long string; it sticks and sets
  t_nyatoh:{from:.7,up:16,z:1.5,fly(x,y,t,k,f){const d=Math.atan2(f.by-f.y,f.bx-f.x),l=Math.min(74,Math.hypot(f.bx-f.x,f.by-f.y)*k);ink(()=>{for(let i=0;i<=8;i++){const u=i/8;cx.lineTo(x-Math.cos(d)*l*u,y-Math.sin(d)*l*u+Math.sin(u*9+t/50)*4*u)}},[6.4,INK],[3.8,'#f3e4cf']);stamp('iGutta',x,y,d,f.z)},
    hit(x,y,q){wash(x,y,40,'243,214,160');bit('bonk',x,y-22,{ms:230,z:1.35,grow:1});show(x,y-16,950,(X,Y,k)=>{cx.globalAlpha=Math.min(1,(1-k)*3);const s=.7+.5*Math.min(1,k*9);ink(()=>{for(let i=-2;i<3;i++){cx.moveTo(X+i*8,Y);cx.lineTo(X+i*8.5,Y+9+(3-Math.abs(i))*5*Math.min(1,k*2.4))}},[5.4,INK],[3,'#f3e4cf']);stamp('iSplat',X,Y-3,0,s)});spray('iNyaL',5,x,y-12,120,{h:10})}},

  // a needle pulls green thread through: small crosses, like the nest it sews
  a_tailorbird:{hit(x,y,q){const m=q.m||1;show(x-m*15,y-20,330,(X,Y,k)=>{const n=Math.min(1,k*1.9)*6,P=i=>[X+m*i*5.4,Y+(i%2?-6:6)];cx.globalAlpha=Math.min(1,(1-k)*3);const e=Math.floor(n),a=P(e),b=P(e+1),u=n-e,z=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];ink(()=>{for(let i=0;i<=e;i++)cx.lineTo(...P(i));cx.lineTo(...z)},[4.6,INK],[2.4,'#b9e06a']);if(k<.6)stamp('iNeedle',z[0]+m*7,z[1],m<0?Math.PI-(u-.5)*.6:(u-.5)*.6,.72)})}},
  // comes in on a zigzag, striped like the hornet it isn't
  a_hoverfly:{hit(x,y,q){const m=q.m||1;show(x,y-24,220,(X,Y,k)=>{const at=u=>[X-m*42*(1-u),Y-10*(1-u)+(Math.abs((u*4)%2-1)-.5)*13*(1-u)];const b=Math.min(1,k*1.8),a=Math.max(0,k*1.8-.8),path=()=>{for(let i=0;i<=12;i++)cx.lineTo(...at(a+(b-a)*i/12))};ink(path,[7,INK],[4.4,'#ffa726']);cx.lineCap='butt';cx.setLineDash([4,5]);cx.beginPath();path();cx.lineWidth=4.4;cx.strokeStyle='#2b2018';cx.stroke();cx.setLineDash([])});bit('iBump',x,y-24,{t:now()+50,ms:210,z:.8,grow:1,rot:rand(-.4,.4)})}},
  // clicks go out, then a dark wing like a sickle
  a_swiftlet:{hit(x,y,q){const m=q.m||1;show(x,y-22,270,(X,Y,k)=>{for(let i=0;i<3;i++){const u=k*1.5-i*.22;if(u<=0||u>=1)continue;cx.globalAlpha=1-u;ink(()=>cx.arc(X-m*24,Y,7+i*3+u*24,m>0?-.6:Math.PI-.6,m>0?.6:Math.PI+.6),[2.4,'#d9d2ff'])}cx.globalAlpha=Math.min(1,(1-k)*2.5);const a=-2.3+k*2.6;ink(()=>{for(let i=0;i<=8;i++){const c=a+i*.17;cx.lineTo(X+m*Math.cos(c)*19,Y+Math.sin(c)*16)}},[6.8,'#efeaff'],[4.2,'#4a4454'])});if(Math.random()<.5)bit('iSoot',x,y-26,{vx:rand(-30,30),vh:40,g:100,spin:4,ms:620})}},
  // green coils slide through, with the red spots of its back
  a_treesnake:{hit(x,y,q){const m=q.m||1;if(crowded(x,y))return claws(x,y-16,q,1,22,3.4,'#8fdc6a');show(x,y-9,440,(X,Y,k)=>{const b=k*1.5,a=b-.62,path=()=>{for(let i=0;i<=16;i++){const u=Math.max(0,Math.min(1,a+.62*i/16));cx.lineTo(X-m*46+m*92*u,Y+Math.sin(u*13)*9)}};cx.globalAlpha=Math.min(1,(1-k)*3);ink(path,[12,INK],[8.8,'#4fae5e'],[3,'#d6f08a']);cx.setLineDash([.1,10]);cx.beginPath();path();cx.lineWidth=4.2;cx.strokeStyle='#e8503a';cx.stroke();cx.setLineDash([])});}},
  // a club too fast to see, and the bubble behind it that strikes again
  a_mantis:{hit(x,y,q){const m=q.m||1,t=now();show(x,y-20,170,(X,Y,k)=>{cx.save();cx.translate(X-m*30*(1-Math.min(1,k*2.6)),Y);cx.scale(m,1);stamp('iClub',-6,0,0,1.15);cx.restore()});bit('bonk',x,y-20,{t:t+50,ms:170,z:.95,grow:1});pops.push({x:x+m*6,y:y-20,t:t+110,ms:130,r:30,to:4,c:'200,246,255'},{x:x+m*6,y:y-20,t:t+240,ms:260,r:6,to:44,c:'127,230,200',fill:1});spray('iShard',8,x+m*5,y-16,125,{t:t+240,h:6,z:1.05})}},
  // one loop of blue out and back, a bronze glint, and an insect's wings
  a_beeeater:{hit(x,y,q){const m=q.m||1;show(x,y-26,400,(X,Y,k)=>{const at=u=>{const a=Math.PI*(.95-u*1.75);return[X-m*8+m*Math.cos(a)*30*(1-.25*u),Y-6-Math.sin(a)*21]};cx.globalAlpha=Math.min(1,(1-k)*3);streak(at,k,[11,INK],[8,'#2f9fe0'],[4.4,'#5fd0a8'],[1.6,'#ffd76a'])});wash(x,y-20,24,'255,206,110',{ms:240,t:now()+90});bit('iGnat',x,y-26,{t:now()+110,vx:m*28,vh:92,g:230,spin:5,ms:650,z:1.1})}},
  // ku-troo, ku-troo: rings in pairs, broken like the streaks on its breast
  a_lineated:{go(o,P,r,x,y,t,v){const Y=o.y*K,h=(o.z||0)+22,ms=r/P.v*1000/v+240;show(o.x,Y,ms+260/v,(X,Y,k)=>{for(let i=0;i<4;i++){const u=k*1.45-(i>>1)*.3-(i&1)*.09;if(u<=0||u>=1)continue;cx.globalAlpha=(1-u)*.9;cx.lineCap='butt';cx.setLineDash(i&1?[15,7]:[5,9]);cx.beginPath();cx.ellipse(X,Y,12+(r-12)*u,(12+(r-12)*u)*K,0,0,7);cx.lineWidth=i&1?5:3;cx.strokeStyle=i&1?'#86b84a':'#f2e3ae';cx.stroke()}cx.setLineDash([])},t);
    for(let i=0;i<8;i++){const d=i*TAU/8+.3,T=r*.8/P.v/v;bit('iTroo',o.x,Y,{t:t+(i%2)*110/v,ms:T*1000+300,h,vx:Math.cos(d)*r*.8/T,vy:Math.sin(d)*r*.8*K/T,stop:T,vh:-(h-12)/T,rot:Math.atan2(Math.sin(d)*K,Math.cos(d)),z:1.05})}for(let i=0;i<4;i++)bit('iBark2',o.x,Y,{t,h,vx:rand(-50,50),vh:60,g:300,spin:8,ms:600})}},
  // butterflies round the head, dropping pale scales
  a_swallowtail:{hit(x,y,q){show(x,y-26,(q.P.bite||.8)*1000/(cur?.speed||1),(X,Y,k,t)=>{cx.globalAlpha=Math.min(1,k*7,(1-k)*4);for(let i=0;i<3;i++){const a=t/210+i*TAU/3,w=.35+.65*Math.abs(Math.sin(t/62+i*2));cx.save();cx.translate(X+Math.cos(a)*27,Y+Math.sin(a)*10-Math.sin(a*2)*3);cx.scale(w,1);stamp('iFlit',0,0,0,.74);cx.restore()}});spray('iScale',6,x,y-30,46,{h:10,vh:30,g:90,ms:760})}},
  // a pink water apple, bitten into, flung head over heels
  a_parrot:{a:'iJambu',spin:1.9,up:26,z:1,hit(x,y){spray('iBite',6,x,y,85,{h:5});spray('drop',2,x,y,60,{h:5});bit('iParF',x,y-12,{vx:rand(-36,36),vh:58,g:110,spin:4,ms:700})}},
  // the beat of two wings: walls of air down the cone
  a_kite:{go(o,P,r,x,y,t,v){const m=Math.atan2(y-o.y,x-o.x),H=P.arc*Math.PI/360*.94,ms=r/P.v*1000/v;show(o.x,o.y*K,ms+280/v,(X,Y,k)=>{for(let i=0;i<4;i++){const u=k*1.5-i*.15;if(u<=.05||u>=1)continue;const R=r*u;cx.globalAlpha=Math.min(1,(1-u)*2.2)*.85;ink(()=>{for(let j=0;j<=14;j++){const f=j/7-1,a=m+H*f,q=R*(1-.09*Math.abs(f)+.05*Math.cos(f*9));cx.lineTo(X+Math.cos(a)*q,Y+Math.sin(a)*q*K-9)}},[i%2?3.4:6,i%2?'#ffd2a4':'#ffffff'])}},t);
    fan(o,P,r,x,y,t,v,['iKiteF','puff'],10,24,{spin:2.4,z:.95})}},
  // the eyes of its train run out over the ground, each with a glint that travels round
  a_peafowl:{hit(x,y,q){const p=q.at,R=q.P.blast;wash(p.x,p.y*K,R,'39,181,196',{ms:300});show(p.x,p.y*K-6,560,(X,Y,k,t)=>{const e=ease(Math.min(1,k*1.5));for(let i=0;i<15;i++){const a=i*TAU/15+(i%2)*.1,d=R*(i%2?.62:.95)*e;cx.globalAlpha=Math.min(1,(1-k)*2.6);stamp('iOcell',X+Math.cos(a)*d,Y+Math.sin(a)*d*K,Math.atan2(Math.cos(a),-Math.sin(a)*K),(i%2?.62:.8)*(1+.2*Math.sin(t/70-i*1.7)))}});bit('bonk',x,y-24,{ms:170,z:.6,grow:1})}}
  })}
