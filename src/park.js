/* ---------- the park ----------
   One island for the whole park. Every world reached opens its part of it (REGIONS, regionAt()); parts still closed lie under clouds. Rivers, lakes, paths
   and scenery belong to the island (ISLE, FRESH, PATHS, SIGHTS). On it the player puts trees and habitats wherever there is room: save.park.put holds them
   as [picture name or FEATS key, x, y]. pkFit() moves a drop to the nearest free ground, so placing is never fussy. Ponds, beaches and so on that touch
   run together, as pkGround() draws each kind in layers.
   Every planted tree drops Seeds once a day. Each day up to VISIT owned animals bring a gift, one more at 6 and at 12 things placed, picked by what the
   island offers them (HAB): its own water, mud, sea and woods, and what the player added. They leave at midnight. Now and then (GHOST) an animal the
   player doesn't have yet passes through as a shadow. More of the player's animals live there without gifts (pkFolk()), each where its kind belongs.
   GIFT: Seeds at potential 0 for a tree's drop and for an animal's gift, by rarity. Each level of potential adds STEP of that, so an awakened Rare
   comes close to a Mythic. Trees give half as much again and give every day, which quietly favours pulling for trees.
   Only for this player's own screen: nothing about it is sent to anyone. The scene is PW x PH units, drawn as it is (no squashing). */
const VISIT=3,GHOST=.25,GIFT={tree:{rare:6,epic:12,mythic:24,secret:36,infernal:48,apo:60},animal:{rare:4,epic:8,mythic:16,secret:24,infernal:32,apo:40}},STEP={rare:.4,epic:.15,mythic:.1,secret:.1,infernal:.1,apo:.1};
const HAB={Pigeons:['tree','lawn'],Shorebirds:['mud','beach','pond'],Storks:['mud','pond'],Weavers:['tree'],Fish:['pond','sea'],Frogs:['mud','pond'],Bulbuls:['tree','thicket'],Drongos:['tree','thicket'],Insects:['thicket','flowers','tree'],Treeshrews:['tree','thicket'],Snails:['thicket','rocks'],
  Cats:['lawn'],Primates:['tree','thicket'],Dogs:['lawn'],Fowl:['lawn','thicket'],Mynas:['lawn','tree'],Crows:['lawn','beach'],Deer:['thicket','lawn'],Boars:['thicket'],Porcupines:['thicket'],
  Hornbills:['tree'],Squirrels:['tree'],Civets:['tree','thicket'],Colugos:['tree'],Owls:['tree'],Bats:['tree'],Spiders:['tree','flowers'],Sunbirds:['flowers','tree'],Koels:['tree'],
  Eagles:['tree','rocks'],Snakes:['rocks','thicket','tree'],Lizards:['rocks','pond'],Pangolins:['thicket','rocks','tree'],
  Otters:['pond','beach'],Herons:['pond','mud','beach'],Kingfishers:['pond','tree'],Swans:['pond'],Waterhens:['pond'],Toads:['pond','lawn'],Turtles:['pond'],Snakeheads:['pond'],Crocodiles:['mud','pond','beach'],
  Crabs:['beach','mud'],Mudskippers:['mud','beach'],'Sea cucumbers':['beach'],'Horseshoe crabs':['mud','beach'],Porcupinefish:['sea','beach'],Rays:['sea','beach'],'Sea turtles':['sea','beach'],Octopuses:['sea','beach'],Dolphins:['sea','beach']};
const HABU={a_archer:['pond','mud'],a_skipjack:['sea','beach'],a_tiger:['thicket','lawn'],a_clouded:['thicket','tree'],a_leopard:['thicket','lawn'],a_fishing:['pond','mud']};   // single units that differ from their family
const SWIM=new Set(['Fish','Swans','Snakeheads','Rays','Dolphins','Porcupinefish','Octopuses','Sea turtles']);   // these stay in the water
const LIKES={tree:'your trees',lawn:'open lawn',pond:'fresh water',sea:'the sea',beach:'the beach',mud:'mudflats',rocks:'rocks',flowers:'flowers',thicket:'the forest floor'};
const habOf=P=>HABU[P.a]||HAB[P.kin||groupOf(P)]||['lawn'],famOf=P=>P.kin||groupOf(P);

/* The island */
const PW=1560,PH=1900,PC=12,PKX=PW/PC,PKY=Math.ceil(PH/PC);
const REGIONS=[{at:[420,900]},{at:[1130,930]},{at:[700,1540]},{at:[400,480]},{at:[1130,310]}];   // the middle of each world's part
const SOFT=(p,shut,n=2)=>{for(;n--;){const q=shut?[]:[p[0]];for(let i=0;i<p.length-(shut?0:1);i++){const[a,b]=p[i],[c,d]=p[(i+1)%p.length];q.push([a*.75+c*.25,b*.75+d*.25],[a*.25+c*.75,b*.25+d*.75])}if(!shut)q.push(p[p.length-1]);p=q}return p};
const ISLE=SOFT([[150,330],[250,200],[430,130],[620,175],[780,120],[990,100],[1240,125],[1420,270],[1465,520],[1400,760],[1480,1010],[1455,1300],[1350,1560],[1130,1690],[880,1730],[600,1745],[370,1690],[170,1540],[95,1330],[150,1110],[85,860],[140,600]],true);
/* Fresh water: lakes (shut) and streams `r` wide to either side */
const FRESH=[{shut:1,p:SOFT([[250,960],[330,870],[470,880],[560,930],[590,1010],[500,1070],[380,1050],[290,1075]],true)},
  {shut:1,p:SOFT([[1070,330],[1140,275],[1260,285],[1325,340],[1270,400],[1130,405]],true)},
  {r:27,p:SOFT([[1190,390],[1130,500],[1210,610],[1100,740],[1190,880],[1070,1010],[1100,1170],[1000,1300],[1050,1450],[1000,1600],[1030,1745]])},
  {r:14,p:SOFT([[560,990],[690,1030],[800,985],[930,1040],[1080,1020]])},
  {r:25,p:SOFT([[440,95],[400,240],[490,340],[390,440],[470,560],[380,650]])},
  {r:20,p:SOFT([[430,420],[290,400],[240,500],[110,520]])},
  {r:13,p:SOFT([[380,650],[330,740],[410,800],[400,900]])}];
/* board: planks all the way. A path gets a bridge by itself where it crosses water. */
const PATHS=[{p:SOFT([[150,1190],[260,1140],[420,1130],[590,1100],[660,990],[620,880],[520,810],[330,800],[210,860],[190,990],[260,1140]])},
  {p:SOFT([[620,880],[760,850],[900,900],[1010,860],[1150,820],[1290,880],[1330,1010],[1260,1140],[1100,1100],[950,1140],[870,1050],[900,900]])},
  {p:SOFT([[590,1100],[640,1230],[560,1340],[600,1450],[770,1500],[940,1480],[1120,1500],[1280,1420],[1320,1290],[1260,1140]])},
  {p:SOFT([[600,1450],[430,1480],[290,1400],[250,1290],[260,1140]])},
  {p:SOFT([[770,1500],[740,1620],[760,1740],[760,1840]]),board:1},
  {p:SOFT([[520,810],[560,690],[620,600],[590,480],[600,360],[500,250],[320,290],[270,400],[300,560],[430,640],[620,600]]),board:1},
  {p:SOFT([[1150,820],[1010,700],[960,570],[1030,450],[960,330],[1040,210],[1210,200],[1370,300],[1360,460],[1270,540],[1300,680],[1290,880]])},
  {p:SOFT([[620,600],[760,560],[860,600],[960,570]])}];
/* Things that stand there: a picture from the game, or a drawing in PKB. r: how much room they take. */
const SIGHTS=[[1,'b_park',215,1245,60],[1,'band',690,775,58],[2,'shelter',1310,770,52],[2,'d_kennel',870,1185,30],[3,'b_beach',455,1590,62],[3,'b_jetty',760,1835,1],[4,'tower',680,420,50],[4,'d_nest',210,620,20],[5,'summit',1160,215,60],[5,'d_mound',880,460,24],[5,'d_stump',1330,600,24]];
const inRing=(p,x,y)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[u,v]=p[j];if(b>y!==v>y&&x<(u-a)*(y-b)/(v-b)+a)c=!c}return c};
const away=(p,x,y,shut)=>{let m=1e9;for(let i=shut?0:1;i<p.length;i++){const[a,b]=p[i],[u,v]=p[(i||p.length)-1],X=u-a,Y=v-b,k=Math.max(0,Math.min(1,((x-a)*X+(y-b)*Y)/(X*X+Y*Y||1))),q=(a+X*k-x)**2+(b+Y*k-y)**2;if(q<m)m=q}return Math.sqrt(m)};
/* Which world's part of the island a place belongs to. The borders wander. */
function regionAt(x,y){const u=x+26*Math.sin(y/83)+14*Math.sin(y/31+x/70),v=y+24*Math.sin(x/97+1)+13*Math.sin(x/37);return v>1250?3:v>690?u<800?1:2:u<790?4:5}
/* How far a place is from the coast (below 0: in the sea), from fresh water (below 0: in it) and from a path */
const coastAt=(x,y)=>away(ISLE,x,y,1)*(inRing(ISLE,x,y)?1:-1);
const freshAt=(x,y)=>Math.min(...FRESH.map(f=>f.shut?away(f.p,x,y,1)*(inRing(f.p,x,y)?-1:1):away(f.p,x,y)-f.r));
const pathAt=(x,y)=>Math.min(...PATHS.map(f=>away(f.p,x,y)));
/* The same, worked out once for cells of PC units: r region, c coast, f fresh water, p path */
let pkGrid=null;
function grid(){if(pkGrid)return pkGrid;const n=PKX*PKY,G={r:new Uint8Array(n),c:new Float32Array(n).fill(220),f:new Float32Array(n).fill(99),p:new Float32Array(n).fill(99)};
  /* Each stretch of a line only looks at the cells within `far` of it */
  const line=(A,L,shut,w,far)=>{for(let i=shut?0:1;i<L.length;i++){const s=[L[(i||L.length)-1],L[i]],[[a,b],[u,v]]=s;
    for(let y=Math.max(0,Math.floor((Math.min(b,v)-far)/PC));y<=Math.min(PKY-1,Math.floor((Math.max(b,v)+far)/PC));y++)for(let x=Math.max(0,Math.floor((Math.min(a,u)-far)/PC));x<=Math.min(PKX-1,Math.floor((Math.max(a,u)+far)/PC));x++){const d=away(s,(x+.5)*PC,(y+.5)*PC)-w,q=y*PKX+x;if(d<A[q])A[q]=d}}};
  line(G.c,ISLE,1,0,220);for(const f of FRESH)if(!f.shut)line(G.f,f.p,0,f.r,99+f.r);for(const p of PATHS)line(G.p,p.p,0,0,99);
  const lakes=FRESH.filter(f=>f.shut).map(f=>{const A=new Float32Array(n).fill(99);line(A,f.p,1,0,99);return[f.p,A]});
  for(let j=0,i=0;j<PKY;j++)for(let k=0;k<PKX;k++,i++){const x=(k+.5)*PC,y=(j+.5)*PC;G.r[i]=regionAt(x,y);if(!inRing(ISLE,x,y))G.c[i]*=-1;for(const[p,A]of lakes)G.f[i]=Math.min(G.f[i],inRing(p,x,y)?-A[i]:A[i])}
  return pkGrid=G}
const cell=(x,y)=>Math.max(0,Math.min(PKY-1,Math.floor(y/PC)))*PKX+Math.max(0,Math.min(PKX-1,Math.floor(x/PC)));
const wetAt=(x,y)=>{const G=grid(),i=cell(x,y);return G.c[i]<0||G.f[i]<0};
const parks=()=>WORLDS.map((_,i)=>i+1).filter(w=>reached(w));
const openAt=(x,y)=>reached(regionAt(x,y));

/* The tree called s as a PLANT number, if it's a tree the player still owns */
const treeAt=s=>{const k=s&&!Object.hasOwn(FEATS,s)?kOf(s):-1;return k>=0&&sideOf(PLANT[k])==='pods'&&owned(k)?k:-1};
const habAt=s=>Object.hasOwn(FEATS,s)?s:treeAt(s)>=0?'tree':'';
/* What stands on the open parts of the island */
const placed=()=>save.park.put.filter(q=>habAt(q[0])&&openAt(q[1],q[2]));
const most=f=>parks().length*(f?PKMAX.feat:PKMAX.tree),used=f=>placed().filter(q=>Object.hasOwn(FEATS,q[0])===f).length;
/* What a tree drops a day, or what an animal brings, at its potential now */
const giftOf=k=>{const P=PLANT[k];return Math.max(1,Math.round(GIFT[sideOf(P)==='pods'?'tree':'animal'][P.tier]*(1+potOf(k)*STEP[P.tier])))};

/* Whether `what` can stand at x, y. skip: the thing being moved. */
const wide=s=>Object.hasOwn(FEATS,s)?72:34;
function pkFree(what,x,y,skip){const f=Object.hasOwn(FEATS,what),r=wide(what);if(!openAt(x,y))return false;
  for(const[a,b]of f?[[0,0],[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[.7,-.7],[-.7,.7],[-.7,-.7],[.5,0],[-.5,0],[0,.5],[0,-.5],[.35,.35],[.35,-.35],[-.35,.35],[-.35,-.35]]:[[0,0]]){const u=x+a*70,v=y+b*34,i=cell(u,v),G=grid();if(u<0||v<0||u>PW||v>PH||G.c[i]<(f?8:20)||G.f[i]<(f?8:14)||G.p[i]<(f?19:23))return false}
  for(const[w,,u,v,q]of SIGHTS)if(reached(w)&&Math.hypot(u-x,(v-y)/.6)<q+r*.8)return false;
  return save.park.put.every(q=>q===skip||!habAt(q[0])||Math.hypot(q[1]-x,(q[2]-y)/.6)>=(q[0]===what&&f?70:(wide(q[0])+r)*.9))}
/* The nearest free place within `reach`, or null */
function pkFit(what,x,y,skip,reach=170){if(pkFree(what,x,y,skip))return[Math.round(x),Math.round(y)];
  for(let r=10;r<=reach;r+=10)for(let i=0,n=Math.ceil(r/5)+6;i<n;i++){const a=i/n*6.283+r,u=x+Math.cos(a)*r,v=y+Math.sin(a)*r;if(pkFree(what,u,v,skip))return[Math.round(u),Math.round(v)]}
  return null}
/* Ground of the island's own that suits an animal, as cells per region: pool[w][habitat], and shore for land animals that like water */
let pkPools=null;
function pools(){if(pkPools)return pkPools;const G=grid(),P=pkPools=WORLDS.map(()=>({}));
  for(let j=2;j<PKY-2;j+=2)for(let k=2;k<PKX-2;k+=2){const i=j*PKX+k,w=G.r[i],c=G.c[i],f=G.f[i],x=(k+.5)*PC,y=(j+.5)*PC,add=h=>P[w-1]&&(P[w-1][h]||=[]).push([x,y]);
    if(c<-22&&c>-75&&w>2)add('sea');else if(c>30&&f<-9)add('water');else if(c>14&&f>8&&G.p[i]>16){
      if(f<40&&w!==3)add('pond');if(w<3||w===3&&c>170)add('lawn');if(w===3&&c<150)add('beach');if(w===4&&(f<70||c<80))add('mud');
      if(w===5){if(Math.hypot(x-1200,(y-340)*1.4)<210)add('rocks');else add('thicket')}if(w===1&&Math.hypot(x-690,y-790)<190)add('flowers')}}
  return P}
const NATURE=['lawn','pond','beach','sea','mud','rocks','thicket','flowers'];
/* Every place that offers each habitat: [x, y] for something placed, a world's number for that part's own ground */
function offers(){const at={tree:[],lawn:[],pond:[],rocks:[],beach:[],sea:[],mud:[],flowers:[],thicket:[]},P=pools();
  for(const w of parks())for(const h of NATURE)if(P[w-1][h])at[h].push(w);
  for(const q of placed())at[habAt(q[0])].push([q[1],q[2]]);return at}
const weigh=(a,f,rnd=Math.random)=>{let s=a.reduce((t,x)=>t+f(x),0)*rnd();for(const x of a){s-=f(x);if(s<0)return x}return a[a.length-1]};
/* A place for animal P to be: [x, y]. took(o) hears which thing the player placed it goes to. */
function placeFor(P,at,rnd=Math.random,took){const swims=SWIM.has(famOf(P)),hs=habOf(P).filter(h=>at[h].length);if(!hs.length)return null;
  const h=weigh(hs,h=>at[h].length,rnd),o=at[h][Math.floor(rnd()*at[h].length)];
  if(Array.isArray(o)){took?.(o);return h==='tree'?[o[0]+Math.round((rnd()-.5)*70),o[1]+22]:[...o]}
  const G=pools()[o-1],list=swims?h==='pond'||h==='mud'?G.water||G[h]:G.sea||G[h]:G[h];return[...list[Math.floor(rnd()*list.length)]].map(Math.round)}
/* A new day: the trees drop again and new visitors come, picked by what the island offers now. The more places fit an animal, the likelier it comes. */
function parkDay(){const G=save.park,d=day();if(!parkRead(save.codes))keep();if(G.day===d)return;G.day=d;G.fell=[];const at=offers(),fit=P=>habOf(P).reduce((t,h)=>t+at[h].length,0),
    filled=placed().length,ks=PLANT.map((_,k)=>k).filter(k=>sideOf(PLANT[k])==='lures'&&fit(PLANT[k]));
  const left=ks.filter(k=>owned(k)&&!tripOf(PLANT[k].a));let n=VISIT+(filled>=6)+(filled>=12);G.vis=[];
  while(n-->0&&left.length){const k=weigh(left,k=>fit(PLANT[k]));left.splice(left.indexOf(k),1);G.vis.push([PLANT[k].a,...placeFor(PLANT[k],at),0])}
  const wild=ks.filter(k=>!owned(k)&&['rare','epic','mythic'].includes(PLANT[k].tier)&&reached(PLANT[k].world)),k=wild.length&&Math.random()<GHOST?any(wild):-1;
  G.ghost=k>=0?[PLANT[k].a,...placeFor(PLANT[k],at)]:[];keep()}
/* Gifts still waiting */
function pkWaiting(){const G=save.park;return G.vis.filter(v=>!v[3]&&kOf(v[0])>=0).length+placed().filter(q=>treeAt(q[0])>=0&&!G.fell.includes(q[0])).length}
function pkBadge(){const b=$('mPk');if(!b)return;const n=pkWaiting();b.innerHTML='Park'+(n?'<small class="ready">'+n+(n>1?' gifts':' gift')+'</small>':'')}
/* The player's other animals that are about today: the same ones all day, each where its kind belongs */
function pkFolk(){const G=save.park,at=offers();let s=[...G.day].reduce((h,c)=>(h*31+c.charCodeAt(0))%2147483647,7);const rnd=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<5;i++)rnd();
  const ks=PLANT.map((_,k)=>k).filter(k=>sideOf(PLANT[k])==='lures'&&owned(k)&&!tripOf(PLANT[k].a)&&!G.vis.some(v=>v[0]===PLANT[k].a)&&habOf(PLANT[k]).some(h=>at[h].length));
  for(let i=ks.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[ks[i],ks[j]]=[ks[j],ks[i]]}
  /* No more than two about the same tree or pond, so that a young island isn't one big huddle */
  const full=new Map(),out=[];for(const k of ks){if(out.length>=parks().length*PKMAX.folk)break;const q=placeFor(PLANT[k],at,rnd,o=>{const n=(full.get(o)||0)+1;full.set(o,n);if(n>1)for(const h in at)at[h]=at[h].filter(p=>p!==o)});if(q)out.push([PLANT[k].a,...q])}
  return out}

/* Drawing. Pictures are the battle's own, at 2 px per unit. */
function pkPic(g,n,x,y,f=0,m=1,z=1,sway=0,cut=0){const F=ART[n],im=sheet(n);if(!F||!im.naturalWidth)return;const q=F[f%F.length],h=q[3]*(1-cut);g.save();g.translate(x,y+(cut?q[3]*cut*z/2:0));if(sway)g.transform(1,0,sway,1,0,0);g.scale(m*z/2,z/2);drawFrame(g,im,q[0],q[1],q[2],h,-q[4],-q[5],q[2],h);g.restore()}
/* A picture as a dark shadow, for the animal passing through */
const pkShades=new Map();
function pkDark(g,n,x,y,f,m,z){const F=ART[n],im=sheet(n);if(!F||!im.naturalWidth)return;const q=F[f%F.length],key=n+'/'+(f%F.length);let c=pkShades.get(key);
  if(!c){c=document.createElement('canvas');c.width=q[2];c.height=q[3];const d=c.getContext('2d');drawFrame(d,im,q[0],q[1],q[2],q[3],0,0,q[2],q[3]);d.globalCompositeOperation='source-in';d.fillStyle='#2b2233';d.fillRect(0,0,q[2],q[3]);pkShades.set(key,c)}
  g.save();g.translate(x,y);g.scale(m*z/2,z/2);g.globalAlpha=.55;g.drawImage(c,-q[4],-q[5]);g.restore()}
const SEED=[new Path2D('M10 1.5C16 5 17.5 12 10 18.5 2.5 12 4 5 10 1.5z'),new Path2D('M10 1.5C14 4 15.4 7 15 9.2 11.5 7.6 8.5 7.6 5 9.2 4.6 7 6 4 10 1.5z')];
function pkSeed(g,x,y,s){g.save();g.translate(x-10*s,y-19*s);g.scale(s,s);g.fillStyle='rgba(255,246,223,.55)';g.beginPath();g.arc(10,10,13,0,7);g.fill();g.lineWidth=1.6;g.strokeStyle='#2b2233';g.fillStyle='#a63a56';g.fill(SEED[0]);g.stroke(SEED[0]);g.fillStyle='#9cba44';g.fill(SEED[1]);g.restore()}
const pkOval=(g,c,x,y,rx,ry,a=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,a,0,7);g.fill()};
const trace=(g,p,shut)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));if(shut)g.closePath()};
const dice=s=>()=>(s=s*16807%2147483647)/2147483647;
/* Low plants and stones for the ground, each standing on 0,0. None is taller than a cat, so nothing looks like a tree the player planted. */
const PKB={
  bush(g,r,c=['#4d7f35','#669b43','#86b957']){pkOval(g,'rgba(40,50,20,.22)',2,2,25,9);const n=3+(r()*3|0),q=Array.from({length:n},(_,i)=>[(i-(n-1)/2)*13+r()*5,-6-r()*7,10+r()*5]);for(const[i,o]of[[0,0],[1,-2],[2,-5]])for(const[x,y,z]of q)pkOval(g,c[i],x-i*1.2,y+o,z*(1-i*.24),z*(.86-i*.22))},
  bloom(g,r,c){PKB.bush(g,r);const f=c||['#f58fb0','#fff3d6','#ffc93c','#d987e0'][r()*4|0];for(let i=0;i<9;i++)pkOval(g,f,(r()-.5)*40,-4-r()*16,2.7,2.4)},
  bed(g,r){const c=['#f2718f','#ffd35a','#fff3e0','#b98be8','#ff9a5a'],a=r()*5|0;pkOval(g,'#5c8a3a',0,0,31,14);for(let i=0;i<22;i++){const u=r()*6.283,q=Math.sqrt(r()),x=Math.cos(u)*27*q,y=Math.sin(u)*11*q;pkOval(g,'#3f6e2c',x,y+2,3.4,2);pkOval(g,c[(a+(i%3?0:1+(i%2)))%5],x,y-2,3.4,3)}},
  tuft(g,r,c='#5f8a36'){g.strokeStyle=c;g.lineWidth=2;g.lineCap='round';g.beginPath();for(let i=-3;i<4;i++){g.moveTo(i*2,0);g.quadraticCurveTo(i*3,-7,i*4+r()*3,-10-r()*7)}g.stroke()},
  reed(g,r){PKB.tuft(g,r,'#5c8a3a');g.lineWidth=2;for(let i=0;i<4;i++){const x=-9+i*6+r()*3,h=16+r()*12;g.strokeStyle='#6d9a45';g.beginPath();g.moveTo(x*.6,1);g.lineTo(x,-h);g.stroke();pkOval(g,'#7a5030',x,-h,2.2,5)}},
  stones(g,r){pkOval(g,'rgba(40,40,20,.2)',2,4,22,8);for(let i=0;i<4;i++){const x=-15+i*10,z=6+r()*7,y=r()*5;pkOval(g,'#6e6a72',x,y,z,z*.75);pkOval(g,'#a19da8',x-1,y-2,z*.8,z*.52)}},
  fern(g,r){const c=['#3f7a3a','#569a48','#6fb257'][r()*3|0];pkOval(g,'rgba(20,50,20,.22)',0,2,20,8);g.lineCap='round';for(let i=0;i<9;i++){const a=-Math.PI*(i+.5)/9,l=17+r()*7,x=Math.cos(a)*l,y=Math.sin(a)*l*.75;g.strokeStyle=i%2?c:'#2f6432';g.lineWidth=4.6;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(x*.6,y*1.2-3,x,y+3);g.stroke()}},
  leaf(g,r){pkOval(g,'rgba(20,50,20,.22)',0,2,20,7);for(let i=0;i<6;i++){const a=-Math.PI*(i+.5)/6;g.save();g.rotate(a);pkOval(g,i%2?'#4c9150':'#37743f',13,0,13,5.4);g.strokeStyle='#8cc46f';g.lineWidth=1.2;g.beginPath();g.moveTo(3,0);g.lineTo(23,0);g.stroke();g.restore()}},
  shroom(g,r){for(const[x,z]of[[-6,1],[5,.75]]){box(g,'#f3e6cc',x-2*z,-8*z,4*z,9*z,2);pkOval(g,'#d8593f',x,-9*z,7*z,4.6*z);pkOval(g,'#fff3e0',x-2*z,-10*z,1.4*z,1.1*z)}},
  puddle(g,r){pkOval(g,'#77754f',0,0,26,10);pkOval(g,'#6fa9a6',0,-1,21,7);pkOval(g,'rgba(255,255,255,.4)',-6,-3,7,1.6)},
  shell(g,r){const c=['#f6c9b2','#fff3e0','#f2a48c'][r()*3|0];g.fillStyle=c;g.beginPath();g.arc(0,0,5,Math.PI,0);g.fill();g.strokeStyle='rgba(120,70,50,.45)';g.lineWidth=1;g.beginPath();for(const a of[-3,0,3]){g.moveTo(0,0);g.lineTo(a,-4)}g.stroke()},
  vine(g,r){pkOval(g,'rgba(90,70,20,.18)',0,2,27,9);for(let i=0;i<12;i++)pkOval(g,i%2?'#5f9a4a':'#7ab35a',(r()-.5)*46,(r()-.5)*13,6,4);for(let i=0;i<3;i++)pkOval(g,'#e08ad0',(r()-.5)*36,(r()-.5)*9,3.6,3)},
  /* What stands upright on its own */
  band(g){pkOval(g,'rgba(40,40,20,.25)',4,6,66,24);pkOval(g,'#b9b2a2',0,0,60,22);pkOval(g,'#e6dfcd',0,-6,60,22);for(const x of[-46,-17,17,46])box(g,'#fffaf0',x-3,-74,6,70-Math.abs(x)*.12,2);box(g,'#d9d2c0',-46,-22,29,3);box(g,'#d9d2c0',17,-22,29,3);g.fillStyle='#b9564a';g.beginPath();g.moveTo(-62,-68);g.quadraticCurveTo(-30,-84,-9,-108);g.lineTo(9,-108);g.quadraticCurveTo(30,-84,62,-68);g.quadraticCurveTo(0,-54,-62,-68);g.fill();g.fillStyle='#d3786a';g.beginPath();g.moveTo(-24,-62);g.quadraticCurveTo(-12,-84,-4,-108);g.lineTo(4,-108);g.quadraticCurveTo(12,-84,24,-62);g.fill();pkOval(g,'#ffc93c',0,-112,5,5)},
  shelter(g){pkOval(g,'rgba(40,40,20,.25)',4,4,58,18);box(g,'#c9b998',-50,-9,100,14,4);for(const x of[-40,40])box(g,'#7a5a3c',x-3,-56,6,52);box(g,'#a8744a',-27,-19,54,5,2);box(g,'#80552f',-22,-15,5,9);box(g,'#80552f',17,-15,5,9);g.fillStyle='#3f7a5c';g.beginPath();g.moveTo(-60,-52);g.lineTo(-38,-80);g.lineTo(38,-80);g.lineTo(60,-52);g.closePath();g.fill();g.fillStyle='#5a9a78';g.beginPath();g.moveTo(-60,-52);g.lineTo(-38,-80);g.lineTo(-6,-80);g.lineTo(-14,-52);g.closePath();g.fill()},
  tower(g){pkOval(g,'rgba(40,40,20,.25)',4,4,42,14);g.strokeStyle='#76512f';g.lineWidth=6;g.lineCap='round';g.beginPath();for(const[a,b,c,d]of[[-30,0,-22,-104],[30,0,22,-104],[-28,-24,25,-62],[28,-24,-25,-62]]){g.moveTo(a,b);g.lineTo(c,d)}g.stroke();box(g,'#a8744a',-33,-78,66,8,2);box(g,'#8a5c36',-33,-94,66,4,2);for(let x=-30;x<33;x+=12)box(g,'#8a5c36',x,-94,3,17);g.fillStyle='#4d7f5a';g.beginPath();g.moveTo(-42,-102);g.lineTo(0,-132);g.lineTo(42,-102);g.closePath();g.fill();g.fillStyle='#6a9f74';g.beginPath();g.moveTo(-42,-102);g.lineTo(0,-132);g.lineTo(2,-102);g.closePath();g.fill()},
  summit(g){pkOval(g,'rgba(30,40,20,.28)',4,6,66,22);for(const[x,y,a,b]of[[-34,-10,30,24],[32,-8,32,22],[0,-24,38,36],[14,2,26,13],[-18,4,22,11]]){pkOval(g,'#625e68',x,y,a,b);pkOval(g,'#8d8993',x-3,y-4,a*.86,b*.8);pkOval(g,'#b7b3bd',x-a*.3,y-b*.45,a*.34,b*.22)}box(g,'#76512f',-3,-84,6,32,2);box(g,'#f6e6bd',-34,-92,68,22,4);rim(g,'#76512f',2.5,-34,-92,68,22,4);say(g,'SUMMIT',0,-75.5,14,'#4a3420',60)}};
/* What grows by itself in each part */
const PKWILD=[['bush','bed','tuft','bloom','tuft','bed','bush','tuft'],['tuft','bush','reed','tuft','bloom','stones','tuft'],['shell','tuft','vine','shell','stones','shell'],['fern','puddle','roots','tuft','reed','roots','leaf'],['fern','leaf','fern','bush','shroom','stones','leaf','fern']];
const DARK=[,,,['#3d6d57','#548a68','#76a97d'],['#2f5f38','#437a43','#5e9a51']];
const mixC=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),hexC=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
let pkIsle=null;const PB=1.3;
/* The island without what the player placed, painted once */
function pkPaint(){if(pkIsle)return pkIsle;const c=pkIsle=document.createElement('canvas'),G=grid(),r=dice(4711);c.width=PW*PB;c.height=PH*PB;const g=c.getContext('2d');g.scale(PB,PB);g.lineJoin=g.lineCap='round';
  g.fillStyle='#3f98bd';g.fillRect(0,0,PW,PH);for(let i=0;i<110;i++)pkOval(g,i%2?'rgba(110,195,220,.16)':'rgba(30,110,160,.14)',r()*PW,r()*PH,50+r()*80,12+r()*18);
  trace(g,ISLE,1);for(const[w,k]of[[130,'rgba(95,178,207,.45)'],[84,'rgba(110,196,214,.6)'],[44,'#8ad3da']]){g.lineWidth=w;g.strokeStyle=k;g.stroke()}
  /* The ground's colours, blended where parts meet */
  const base=document.createElement('canvas');base.width=PKX;base.height=PKY;const b=base.getContext('2d'),im=b.createImageData(PKX,PKY),C=WORLDS.map(w=>w.all.ground.map(hexC)),sand=hexC('#ecd9a2'),mud=hexC('#9b9163'),stone=hexC('#98978c'),grass=hexC('#a6bf62');
  const tone=i=>{const w=G.r[i],k=C[w-1]||C[0],d=G.c[i],f=G.f[i];let q=k[0];
    if(w===3)q=mixC(sand,grass,Math.max(0,Math.min(1,(d-120)/60)));else{if(w===4)q=mixC(mud,q,Math.max(0,Math.min(1,(Math.min(f,d-10)-28)/50)));if(w===5&&d<70)q=mixC(stone,q,Math.max(0,(d-20)/50));if(d<30&&w!==4)q=mixC(w===5?stone:sand,q,Math.max(0,(d-12)/18))}
    return q};
  /* Each cell takes the average of what lies round it, so parts and shores fade into each other */
  const raw=Array.from({length:PKX*PKY},(_,i)=>tone(i));for(let y=0;y<PKY;y++)for(let x=0;x<PKX;x++){const q=[0,0,0];for(let j=-2;j<3;j++)for(let k=-2;k<3;k++){const c=raw[Math.max(0,Math.min(PKY-1,y+j))*PKX+Math.max(0,Math.min(PKX-1,x+k))];for(let i=0;i<3;i++)q[i]+=c[i]/25}im.data.set([...q,255],(y*PKX+x)*4)}
  b.putImageData(im,0,0);g.save();trace(g,ISLE,1);g.clip();g.imageSmoothingQuality='high';g.drawImage(base,0,0,PKX*PC,PKY*PC);
  for(let i=0;i<260;i++){const x=r()*PW,y=r()*PH,w=regionAt(x,y),k=WORLDS[w-1].all.ground;if(w===3&&coastAt(x,y)>150)continue;g.globalAlpha=.4;pkOval(g,k[1+(i%2)],x,y,34+r()*52,14+r()*20)}g.globalAlpha=1;
  /* The hill of the forest, in steps */
  for(const[rx,ry,k]of[[330,215,'rgba(255,255,220,.09)'],[245,160,'rgba(255,255,220,.1)'],[165,100,'rgba(255,255,220,.12)']]){pkOval(g,'rgba(20,50,20,.13)',1120,262+ry*.12,rx+6,ry+7);pkOval(g,k,1120,250,rx,ry)}
  g.restore();trace(g,ISLE,1);g.lineWidth=5;g.strokeStyle='rgba(120,95,55,.35)';g.stroke();
  /* Water: all banks first and then all water, so lakes and streams join up */
  const flow=(d,k)=>{for(const f of FRESH){trace(g,f.p,f.shut);g.strokeStyle=g.fillStyle=k;if(f.shut){g.fill();if(d>0){g.lineWidth=d*2;g.stroke()}}else{g.lineWidth=Math.max(2,(f.r+d)*2);g.stroke()}}};
  g.save();trace(g,ISLE,1);g.clip();flow(9,'rgba(80,65,35,.22)');flow(6,'#b9ad8c');flow(1,'#3f8fb0');flow(-2,'#5fb2cf');g.restore();
  /* A rock face behind the quarry lake */
  for(let i=0;i<13;i++){const a=Math.PI*(1.03+i*.078),x=1197+Math.cos(a)*128,y=338+Math.sin(a)*62;box(g,'#6b6872',x-17,y-40-r()*14,36,48,8);box(g,'#96929d',x-14,y-38-r()*12,24,36,7);box(g,'rgba(255,255,255,.22)',x-11,y-34,7,20,4)}
  /* Paths, with a bridge wherever there is water below */
  for(const[w,k]of[[33,'#a89564'],[30,'#c0a672'],[24,'#dcc596']]){g.lineWidth=w;g.strokeStyle=k;for(const p of PATHS)if(!p.board){trace(g,p.p);g.stroke()}}
  for(const p of PATHS){let run=0,n=0;for(let i=1;i<p.p.length;i++){const[x,y]=p.p[i-1],[u,v]=p.p[i],l=Math.hypot(u-x,v-y),a=Math.atan2(v-y,u-x);for(;run<l;run+=8,n++){const k=run/l,X=x+(u-x)*k,Y=y+(v-y)*k;if(!p.board&&freshAt(X,Y)>7&&coastAt(X,Y)>-2)continue;
        g.save();g.translate(X,Y);g.rotate(a);box(g,'rgba(40,30,10,.25)',-4,-15,9,34);box(g,n%2?'#b07f4f':'#a27244',-4,-16,7.4,32,1);box(g,'#7a5230',-4,-17,8.6,3.4);box(g,'#7a5230',-4,14,8.6,3.4);g.restore()}run-=l}}
  /* What grows and lies about, back to front */
  const bits=[],room=(x,y,d)=>bits.every(q=>Math.hypot(q[0]-x,(q[1]-y)*1.5)>d),clear=(x,y,d)=>SIGHTS.every(([,,u,v,q])=>Math.hypot(u-x,(v-y)*1.5)>q+d);
  const put=(n,x,y,d)=>{if(room(x,y,d)&&clear(x,y,8)){bits.push([x,y,n]);return 1}};
  for(const[n,x,y]of[['court',1350,1130],['volley',560,1660],['parasol',330,1590],['towel',385,1625],['parasol',900,1660],['towel',955,1690],['castle',660,1690],['parasol',1210,1600],['towel',1160,1640],['mat',480,1190],['mat',980,1000],['mat',440,1330],['bench',330,1165],['bench',700,925],['bench',1210,1160],['bench',840,1535],['palm',250,1560],['palm',1300,1500],['palm',620,1590],['palm',1060,1640]])bits.push([x,y,n]);
  for(let i=0;i<5200&&bits.length<620;i++){const x=r()*PW,y=r()*PH,w=regionAt(x,y),d=coastAt(x,y);if(d<16)continue;const f=freshAt(x,y),p=pathAt(x,y);if(p<26)continue;
    if(f<8)continue;if(f<26&&w!==3&&r()<.6){put(r()<.7?'reed':w===5?'fern':'tuft',x,y,17);continue}
    const L=w===3&&d>150?['bush','tuft','vine','bloom','tuft']:PKWILD[w-1];put(L[r()*L.length|0],x,y,w===5?31:w===3&&d<150?52:37)}
  /* Beds of flowers round the bandstand, water lilies on the lakes */
  for(let i=0;i<16;i++){const a=i/16*6.283,x=690+Math.cos(a)*92,y=775+Math.sin(a)*50;if(pathAt(x,y)>30)bits.push([x,y,'bed'])}
  for(const[x,y]of[[330,955],[362,972],[305,1000],[500,985],[525,1005],[430,1030],[1110,345],[1290,350]]){pkOval(g,'#3f7f3a',x,y+1.5,11,6);pkOval(g,'#69ab4a',x,y,11,5.6);pkOval(g,'#ffd9ea',x+4,y-3,4,3)}
  bits.sort((a,b)=>a[1]-b[1]);for(const[x,y,n]of bits){g.save();g.translate(x,y);const w=regionAt(x,y);if(PKB[n])PKB[n](g,r,n==='bush'?DARK[w-1]:undefined);else LAY[n](g,r);g.restore()}
  return c}

/* The clouds over the parts still closed, painted again whenever one opens */
let pkMist=null;
function pkClouds(shut){const key=shut.join();if(pkMist&&pkMist.key===key)return pkMist;const c=document.createElement('canvas'),S=.5,r=dice(99),G=grid();c.width=PW*S;c.height=PH*S;c.key=key;const g=c.getContext('2d');g.scale(S,S);const puffs=[];
  const far=(x,y)=>{for(let a=0;a<6.28;a+=.785)if(!shut.includes(regionAt(x+Math.cos(a)*48,y+Math.sin(a)*48)))return false;return true};
  for(let y=20;y<PH;y+=34)for(let x=20;x<PW;x+=40){const u=x+(r()-.5)*24,v=y+(r()-.5)*20,i=cell(u,v);if(G.c[i]>-70&&shut.includes(regionAt(u,v))&&far(u,v))puffs.push([u,v,38+r()*18])}
  for(const[k,dy,z]of[['rgba(40,60,90,.2)',16,1.08],['#b9c7da',7,1.04],['#dfe8f1',0,1],['#f5f8fb',-9,.72]])for(const[x,y,q]of puffs)pkOval(g,k,x,y+dy,q*z,q*z*.72);
  /* Soft folds, so that a screen full of cloud isn't blank */
  for(const[x,y,q]of puffs)if(r()<.3){pkOval(g,'#cfdbe8',x,y+6,q*.95,q*.6);pkOval(g,'#e6edf4',x,y+1,q*.95,q*.58);pkOval(g,'#fbfdfe',x-3,y-6,q*.8,q*.44)}
  return pkMist=c}

/* What the player placed that lies on the ground. Each kind in layers, so neighbours run together. */
const wavy=(g,x,y,rx,ry,s)=>{g.beginPath();for(let i=0;i<=24;i++){const a=i/24*6.2832,k=1+.09*Math.sin(a*3+s)+.05*Math.sin(a*5+s*2);g.lineTo(x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k)}g.closePath()};
const LAND={pond:[[84,41,'rgba(80,65,35,.2)',3],[80,38,'#b9ad8c',0],[73,33,'#3f8fb0',0],[70,30,'#5fb2cf',-2]],beach:[[86,42,'#c9ac6c',4],[82,39,'#efdca6',0],[64,24,'#d9c68c',-5],[60,21,'#5fb8d2',-6]],mud:[[82,40,'rgba(70,60,35,.3)',3],[78,37,'#8f8660',0],[70,31,'#a39a6e',-2]],rocks:[[76,34,'rgba(60,45,20,.2)',5]],flowers:[[80,39,'#5c8a3a',0],[74,34,'#76a84a',-1]],thicket:[[82,40,'#355f35',0],[76,35,'#47773d',-2]]};
const pkTops=new Map();
/* The things on one habitat, as a picture of its own: three versions of each */
function pkTop(f,v){const key=f+v;let c=pkTops.get(key);if(c)return c;c=document.createElement('canvas');c.width=400;c.height=260;const g=c.getContext('2d'),r=dice(v*7919+f.length*313+17);g.scale(2,2);g.translate(100,80);
  const some=(n,L,rx=62,ry=26)=>{const q=[];for(let i=0;i<90&&q.length<n;i++){const a=r()*6.283,k=Math.sqrt(r()),x=Math.cos(a)*rx*k,y=Math.sin(a)*ry*k;if(q.every(o=>Math.hypot(o[0]-x,(o[1]-y)*2)>19))q.push([x,y,L[q.length%L.length]])}q.sort((a,b)=>a[1]-b[1]);for(const[x,y,n]of q){g.save();g.translate(x,y);if(PKB[n])PKB[n](g,r,n==='bush'?DARK[4]:undefined);else LAY[n](g,r);g.restore()}};
  if(f==='flowers'){some(14,['bed','bloom','bed'])}else if(f==='thicket')some(17,['fern','leaf','bush','fern','shroom','leaf']);else if(f==='mud')some(10,['roots','puddle','shell','roots','puddle']);
  else if(f==='rocks'){for(const[a,b,z]of[[-42,2,27],[2,-10,37],[42,4,25],[16,16,17],[-16,17,13]]){const q=z*(.9+r()*.2);pkOval(g,'#6e6a72',a,b,q,q*.72);pkOval(g,'#9a96a0',a-1,b-3,q*.9,q*.6);pkOval(g,'#c4c0c8',a-q*.3,b-q*.3,q*.35,q*.2,-.3)}some(4,['fern','tuft'],70,28)}
  else if(f==='pond'){for(let i=0;i<9;i++){const a=i/9*6.283+r()*.4;g.save();g.translate(Math.cos(a)*75,Math.sin(a)*35);PKB[['reed','stones','tuft'][i%3]](g,r);g.restore()}for(let i=0;i<3;i++){const x=-34+i*32+r()*8,y=-8+r()*18;pkOval(g,'#3f7f3a',x,y+1.5,11,6);pkOval(g,'#69ab4a',x,y,11,5.6);if(i%2)pkOval(g,'#ffd9ea',x+3,y-3,4,3)}}
  else if(f==='beach'){for(let i=0;i<5;i++){g.save();g.translate(-62+i*31,26+r()*6);PKB.shell(g,r);g.restore()}g.save();g.translate(56,19);PKB.vine(g,r);g.restore()}
  pkTops.set(key,c);return c}
function pkGround(g,list,t){for(const f in LAND){const at=list.filter(q=>q[0]===f);if(!at.length)continue;
    for(const[rx,ry,k,dy]of LAND[f])for(const[,x,y]of at){g.fillStyle=k;wavy(g,x,y+dy,rx,ry,x*.7+y);g.fill()}
    for(const[,x,y]of at)g.drawImage(pkTop(f,(x*7+y)%3),x-100,y-80,200,130);
    if(f==='pond'||f==='beach')for(const[,x,y]of at)pkGlint(g,x,y-4,t)}}
function pkGlint(g,x,y,t){g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=2.2;g.lineCap='round';g.beginPath();for(const[a,b,l]of[[-26,-7,10],[18,4,13]]){const o=Math.sin(t/900+a+x)*3;g.moveTo(x+a-l+o,y+b);g.quadraticCurveTo(x+a+o,y+b-3.5,x+a+l+o,y+b)}g.stroke()}
/* How big a picture is drawn: trees fit 190 units high, animals stay readable but within 80 wide */
const pkTreeZ=a=>{const q=ART[a][0];return Math.min(1,380/q[3],320/q[2])},pkZ=a=>{const q=ART[a][0];return Math.min(1,160/q[2],140/q[3])};
const dropAt=(x,y,k)=>[x+PLANT[k].r*1.3+14,y+9];

/* The animals on screen, each wandering about its place */
let pkActors=[],pkFloats=[],pkT=0,pkRaf=0,pkGlints=null,pkFoam=null;
const pkCam={x:REGIONS[0].at[0]+40,y:REGIONS[0].at[1]+40,z:0,fit:.2,w:0,h:0,s:1,to:null},pkV=new Map();   // pkV: the fingers on the map
let pkBuild=false,pkSel=null,pkCarry=null,pkTab='tree',pkBack=null,pkFade=null;
function pkCast(){const G=save.park,was=new Map(pkActors.map(o=>[o.a+!!o.ghost,o])),o=[...G.vis.map((v,j)=>({a:v[0],hx:v[1],hy:v[2],j})),...(G.ghost.length?[{a:G.ghost[0],hx:G.ghost[1],hy:G.ghost[2],j:9,ghost:1}]:[]),...pkFolk().map((v,i)=>({a:v[0],hx:v[1],hy:v[2],j:20+i,home:1}))];
  pkActors=o.filter(o=>kOf(o.a)>=0&&openAt(o.hx,o.hy)).map(o=>{const k=kOf(o.a),swim=SWIM.has(famOf(PLANT[k])),old=was.get(o.a+!!o.ghost);if(old&&old.hx===o.hx&&old.hy===o.hy)return Object.assign(old,o);
    /* Someone who swims, on ground: at home in a pond or a beach the player made, so it keeps to that */
    return{...o,k,swim,small:swim&&!wetAt(o.hx,o.hy),x:o.hx,y:o.hy,tx:o.hx,ty:o.hy,wait:Math.random()*2,m:Math.random()<.5?-1:1}})}
function pkMove(o,dt){if(o.wait>0){o.wait-=dt;return}const dx=o.tx-o.x,dy=o.ty-o.y,d=Math.hypot(dx,dy),sp=(o.ghost?26:o.swim?24:38)*dt;
  if(d<=sp){o.x=o.tx;o.y=o.ty;o.wait=1.5+Math.random()*4;const[rx,ry]=o.small?[38,10]:[95,55],fly=PLANT[o.k].fly;
    for(let i=0;i<8;i++){const a=Math.random()*6.283,r=Math.sqrt(Math.random()),x=o.hx+Math.cos(a)*rx*r,y=o.hy+Math.sin(a)*ry*r;let ok=o.small||openAt(x,y);if(ok&&!o.small&&!fly)for(let q=1;q<=6&&ok;q++)if(wetAt(o.x+(x-o.x)*q/6,o.y+(y-o.y)*q/6)!==o.swim)ok=false;if(ok){o.tx=x;o.ty=y;break}}return}
  o.x+=dx/d*sp;o.y+=dy/d*sp;if(Math.abs(dx)>.5)o.m=dx<0?-1:1}
const calmP=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function pkLook(){const c=pkCam;c.fit=Math.min(c.w/PW,c.h/PH);const max=Math.max(1.35,c.fit*2);if(!c.z)c.z=Math.max(c.fit,Math.sqrt(c.w*c.h)/800);c.z=Math.max(c.fit,Math.min(max,c.z));
  const hold=(v,view,size)=>{const h=view/2/c.z;return size<=2*h?size/2:Math.max(h,Math.min(size-h,v))};c.x=hold(c.x,c.w,PW);c.y=hold(c.y,c.h,PH)}
const pkAt=(px,py)=>[pkCam.x+(px-pkCam.w/2)/pkCam.z,pkCam.y+(py-pkCam.h/2)/pkCam.z];
function pkGo(x,y,z=pkCam.z){if(calmP()){Object.assign(pkCam,{x,y,z,to:null});pkLook()}else pkCam.to={x,y,z}}
function pkDraw(){const c=$('pk');if(!c)return;const box0=c.parentNode,W0=box0.clientWidth,H0=box0.clientHeight,dpr=Math.min(2,devicePixelRatio||1);if(!W0||!H0)return;
  if(save.park.day!==day()){parkDay();pkCast();pkSay()}
  if(c.width!==Math.round(W0*dpr)||c.height!==Math.round(H0*dpr)){c.width=Math.round(W0*dpr);c.height=Math.round(H0*dpr)}
  const g=c.getContext('2d'),t=now(),dt=Math.min(.1,(t-(pkT||t))/1000),G=save.park,cam=pkCam;pkT=t;cam.w=W0;cam.h=H0;
  if(cam.to){const k=1-Math.exp(-dt*7),q=cam.to;cam.x+=(q.x-cam.x)*k;cam.y+=(q.y-cam.y)*k;cam.z+=(q.z-cam.z)*k;if(Math.hypot(q.x-cam.x,q.y-cam.y)<2&&Math.abs(q.z-cam.z)<.01)cam.to=null}
  if(pkCarry&&pkCarry.px!==undefined){const e=28,v=300*dt/cam.z,u=pkCarry.px<e?-1:pkCarry.px>W0-e?1:0,w=pkCarry.py<e?-1:pkCarry.py>H0-e&&pkCarry.py<H0?1:0;if(u||w){cam.x+=u*v;cam.y+=w*v;pkLook();pkAim()}}
  pkLook();const s=cam.z,ox=W0/2-cam.x*s,oy=H0/2-cam.y*s,L=-ox/s,T=-oy/s,R=L+W0/s,B=T+H0/s,seen=(x,y,m)=>x>L-m&&x<R+m&&y>T-m&&y<B+m*1.6;
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#3f98bd';g.fillRect(0,0,c.width,c.height);g.setTransform(dpr*s,0,0,dpr*s,dpr*ox,dpr*oy);g.imageSmoothingQuality='high';
  g.drawImage(pkPaint(),0,0,PW,PH);
  /* Moving water: foam along the coast, glints on lakes and streams */
  pkFoam||=(()=>{const p=[];let run=null;for(const q of[...ISLE,ISLE[0]]){if(freshAt(...q)>14){if(!run)p.push(run=[]);run.push(q)}else run=null}return p})();
  g.lineJoin=g.lineCap='round';for(const[o,w]of[[0,5],[Math.PI,3]]){const k=(Math.sin(t/1500+o)+1)/2;g.globalAlpha=.25+.5*k;g.strokeStyle='#f4fbff';g.lineWidth=w+3*k;for(const p of pkFoam){trace(g,p);g.stroke()}}g.globalAlpha=1;
  pkGlints||=pools().flatMap(p=>(p.water||[]).filter((_,i)=>i%4===1));for(const[x,y]of pkGlints)if(seen(x,y,30))pkGlint(g,x,y,t);
  const mine=placed().filter(q=>!pkCarry||q!==pkCarry.old);pkGround(g,mine.filter(q=>Object.hasOwn(FEATS,q[0])),t);
  if(pkSel&&mine.includes(pkSel)){const f=Object.hasOwn(FEATS,pkSel[0]);g.setLineDash([9,7]);g.lineDashOffset=-t/40;g.lineWidth=4;g.strokeStyle='#ffc93c';g.beginPath();g.ellipse(pkSel[1],pkSel[2],f?90:44,f?46:23,0,0,7);g.stroke();g.setLineDash([])}
  const items=[],tree=(q,k,a=1)=>{const[n,x,y]=q;g.globalAlpha=a;pkOval(g,'rgba(40,40,10,.25)',x,y,PLANT[k].r*1.5,PLANT[k].r*.7);pkPic(g,n,x,y,0,1,pkTreeZ(n),calmP()?0:Math.sin(t/620+x)*.016);g.globalAlpha=1};
  for(const q of mine){const k=treeAt(q[0]);if(k>=0&&seen(q[1],q[2],130))items.push([q[2],()=>tree(q,k)])}
  for(const[w,n,x,y]of SIGHTS)if(reached(w)&&seen(x,y,130))items.push([y,()=>{if(PKB[n]){g.save();g.translate(x,y);PKB[n](g);g.restore()}else pkPic(g,n,x,y,0,1,n.startsWith('d_')?1.5:1)}]);
  for(const o of pkActors){pkMove(o,dt);if(!seen(o.x,o.y,70)){o.top=undefined;continue}items.push([o.y,()=>{const P=PLANT[o.k],walk=o.wait<=0,up=P.fly&&walk?P.fly*.9+Math.sin(t/160+o.j)*2:0,z=pkZ(o.a),f=walk?(P.fly?7:2+Math.floor(t/85+o.j*3)%4):Math.sin(t/700+o.j*2)>.55?1:0,bob=o.swim?Math.sin(t/500+o.j)*1.2:0;
    if(o.swim){g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2;g.beginPath();g.ellipse(o.x,o.y+1,(20+Math.sin(t/400+o.j)*3)*z,7*z,0,0,7);g.stroke()}else pkOval(g,'rgba(40,40,10,'+(o.ghost?.12:.25)+')',o.x,o.y,13*z,6*z);
    if(o.ghost)pkDark(g,o.a,o.x,o.y-up,f,o.m,z);else pkPic(g,o.a,o.x,o.y-up+bob,f,o.m,z,0,o.swim?.14:0);o.top=o.y-up-ART[o.a][0][5]/2*z}])}
  items.sort((a,b)=>a[0]-b[0]);for(const[,f]of items)f();
  /* On top of everything, so nothing hides them: what can be collected */
  if(!pkBuild){for(const q of mine){const k=treeAt(q[0]);if(k>=0&&!G.fell.includes(q[0])){const[x,y]=dropAt(q[1],q[2],k);pkSeed(g,x,y+Math.sin(t/400+x)*2,Math.max(1.3,.62/s))}}
    for(const o of pkActors)if(!o.ghost&&!o.home&&G.vis[o.j]&&!G.vis[o.j][3]&&o.top!==undefined)pkPic(g,'d_gift',o.x,o.top-6+Math.sin(t/300+o.j)*3,0,1,Math.max(1.3,.75/s))}
  const shut=WORLDS.map((_,i)=>i+1).filter(w=>!reached(w)),fade=pkFade?Math.max(0,1-(t-pkFade.t)/1800):0,veil=(q,a)=>{g.globalAlpha=a;g.drawImage(q,calmP()?0:Math.sin(t/4000)*7,calmP()?0:Math.cos(t/5200)*4,PW,PH);g.globalAlpha=1};
  if(pkFade&&!fade)pkFade=null;if(shut.length)veil(pkClouds(shut),1);if(pkFade)veil(pkFade.c,fade);
  /* Names. With the whole island in view they stay inside the picture, clear of the button and of each other. */
  const far=s<.42,tags=[];g.textAlign='center';
  for(const w of WORLDS.map((_,i)=>i+1).sort((a,b)=>REGIONS[a-1].at[1]-REGIONS[b-1].at[1])){const no=shut.includes(w);if(!no&&!far)continue;let[x,y]=REGIONS[w-1].at;const z=no?Math.max(1,.62/s):.62/s;
    if(far){g.font='400 17px "Lilita One",sans-serif';const hw=(no?122:g.measureText(WORLDS[w-1].n).width/2+4)*z*s,up=(no?34:17)*z*s,dn=(no?28:7)*z*s,btn=$('pkZ');let X=ox+x*s,Y=oy+y*s;X=Math.max(hw+4,Math.min(W0-hw-4,X));
      if(X+hw>W0-btn.offsetWidth-14)Y=Math.max(Y,btn.offsetHeight+18+up);for(const q of tags)if(Math.abs(q.X-X)<q.hw+hw+4&&Y-up<q.b+3)Y=q.b+3+up;tags.push({X,hw,b:Y+dn});x=(X-ox)/s;y=(Y-oy)/s}
    g.save();g.translate(x,y);g.scale(z,z);if(no){g.fillStyle='rgba(43,34,51,.88)';g.beginPath();g.roundRect(-122,-34,244,62,14);g.fill();say(g,WORLDS[w-1].n,0,-7,20,'#fff6df',226);g.font='800 15px Nunito,sans-serif';g.fillStyle='#ffd76a';g.fillText('Clear World '+(w-1)+' to open',0,16)}
    else{g.font='400 17px "Lilita One",sans-serif';g.lineWidth=5;g.lineJoin='round';g.strokeStyle='#2b2233';g.strokeText(WORLDS[w-1].n,0,0);g.fillStyle='#fff6df';g.fillText(WORLDS[w-1].n,0,0)}g.restore()}
  if(pkCarry&&pkCarry.x!==undefined){const{what,x,y,fit}=pkCarry,f=Object.hasOwn(FEATS,what),k=f?-1:kOf(what),q=fit||[x,y];g.lineWidth=5;g.strokeStyle=fit?'#fff6df':'#e8503a';g.fillStyle=fit?'rgba(255,246,223,.35)':'rgba(232,80,58,.3)';g.beginPath();g.ellipse(q[0],q[1],f?86:42,f?44:22,0,0,7);g.fill();g.stroke();
    g.globalAlpha=.85;if(f)pkGround(g,[[what,...q]],t);else tree([what,...q],k,.9);g.globalAlpha=1}
  pkFloats=pkFloats.filter(f=>t-f.t<1100);g.textAlign='center';g.lineJoin='round';const fz=Math.max(1,.8/s);g.font='400 '+26*fz+'px "Lilita One",Nunito,sans-serif';
  for(const f of pkFloats){const a=(t-f.t)/1100,y=f.y-a*50;g.globalAlpha=1-a*a;g.lineWidth=6*fz;g.strokeStyle='#2b2233';g.strokeText('+'+f.n,f.x,y);g.fillStyle='#fff6df';g.fillText('+'+f.n,f.x,y);g.globalAlpha=1}}
function pkLoop(){const v=$('veil');if(v.hidden||v.dataset.is!=='park'||!$('pk')){pkRaf=0;pkT=0;return}pkRaf=requestAnimationFrame(pkLoop);pkDraw()}
function pkPay(n,x,y){save.seeds+=n;keep();pkFloats.push({x,y,n,t:now()});sound('gift',0,.8);const p=$('veil').querySelector('.purse');if(p)p.outerHTML=purse();pkSay()}

/* Fingers on the map: drag to look around, pinch to zoom, tap to collect or choose. While building, what is chosen can be dragged. */
const pkXY=e=>{const r=$('pk').getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const pkHit=(x,y)=>placed().filter(q=>Object.hasOwn(FEATS,q[0])?Math.hypot(x-q[1],(y-q[2])*2)<78:Math.abs(x-q[1])<(y>q[2]-60?30:48)&&y>q[2]-150&&y<q[2]+22).sort((a,b)=>Object.hasOwn(FEATS,a[0])-Object.hasOwn(FEATS,b[0])||Math.hypot(a[1]-x,a[2]-y)-Math.hypot(b[1]-x,b[2]-y))[0];
function pkAim(){const c=pkCarry,[x,y]=pkAt(c.px,c.py-c.lift);c.x=x;c.y=y;c.fit=pkFit(c.what,x,y,c.old)}
function pkLift(what,old,e){const[px,py]=pkXY(e);pkCarry={what,old,px,py,lift:e.pointerType==='mouse'?0:46};pkCam.to=null;pkAim()}
function pkLand(){const c=pkCarry;pkCarry=null;if(!c||c.x===undefined)return;const over=c.py<=pkCam.h;
  if(!over||!c.fit){if(over)toast(openAt(c.x,c.y)?'No room there. Try a clearer spot.':'That part of the island is still closed.');return}
  if(c.old){c.old[1]=c.fit[0];c.old[2]=c.fit[1];pkSel=c.old}else pkSel=pkPut(c.what,...c.fit);pkBack=null;sound('plant',0,.7);keep();pkCast();pkShelf()}
function pkPut(what,x,y){const G=save.park;if(!Object.hasOwn(FEATS,what))G.put=G.put.filter(q=>q[0]!==what);const q=[what,x,y];G.put.push(q);return q}
const pkFull=what=>{const f=Object.hasOwn(FEATS,what);return used(f)<most(f)?'':f?'You have placed all '+most(f)+' habitats this island has room for.':'The island has room for '+most(f)+' trees for now.'};
function pkDown(e){$('pk').setPointerCapture?.(e.pointerId);const[x,y]=pkXY(e);pkCam.to=null;pkV.set(e.pointerId,{x,y,x0:x,y0:y,t:now()});if(pkV.size>1){pkCarry=null;for(const f of pkV.values())f.moved=true}}
function pkDrag(e){const f=pkV.get(e.pointerId);if(!f)return;const[x,y]=pkXY(e),c=pkCam,others=[...pkV.values()].filter(o=>o!==f);
  if(!f.moved&&Math.hypot(x-f.x0,y-f.y0)>8){f.moved=true;if(pkBuild&&pkSel&&pkHit(...pkAt(f.x0,f.y0))===pkSel)pkLift(pkSel[0],pkSel,e)}
  if(pkCarry){pkCarry.px=x;pkCarry.py=y;pkAim()}else if(f.moved){if(others.length){const o=others[0],d0=Math.hypot(f.x-o.x,f.y-o.y),d1=Math.hypot(x-o.x,y-o.y),mx=(x+o.x)/2,my=(y+o.y)/2,p=pkAt(mx,my);c.x-=(x-f.x)/2/c.z;c.y-=(y-f.y)/2/c.z;if(d0>10){c.z*=d1/d0;pkLook();const q=pkAt(mx,my);c.x+=p[0]-q[0];c.y+=p[1]-q[1]}}
    else{c.x-=(x-f.x)/c.z;c.y-=(y-f.y)/c.z}pkLook()}f.x=x;f.y=y}
function pkUp(e){const f=pkV.get(e.pointerId);if(!f)return;pkV.delete(e.pointerId);if(pkCarry){if(e.type==='pointerup')pkLand();else pkCarry=null;return}if(!f.moved&&e.type==='pointerup')pkTap(...pkAt(...pkXY(e)))}
function pkWheel(e){e.preventDefault();const[x,y]=pkXY(e),p=pkAt(x,y);pkCam.to=null;pkCam.z*=Math.exp(-e.deltaY*.0016);pkLook();const q=pkAt(x,y);pkCam.x+=p[0]-q[0];pkCam.y+=p[1]-q[1];pkLook()}
/* Taps: a visitor's gift, the shadow, a tree's seed, then what stands there */
function pkTap(x,y){const G=save.park,near=(a,b,d)=>Math.hypot(a-x,b-y)<d*Math.max(1,.62/pkCam.z);
  if(!pkBuild){
    for(const q of placed()){const k=treeAt(q[0]);if(k>=0&&!G.fell.includes(q[0])){const[a,b]=dropAt(q[1],q[2],k);if(near(a,b-14,24)){G.fell.push(q[0]);return pkPay(giftOf(k),a,b-30)}}}
    for(const o of[...pkActors].sort((a,b)=>!!a.home-!!b.home))if(o.top!==undefined&&(near(o.x,(o.y+o.top)/2,30)||!o.home&&!o.ghost&&near(o.x,o.top-16,26))){const P=PLANT[o.k],v=G.vis[o.j];
      if(o.ghost)return pop('<h2>A shadow passed by</h2><p>An animal you don\'t have yet came through: a '+TIERS[P.tier].n+' from the '+famOf(P)+' family. Lures could bring one.</p>',[['Nice']]);
      if(!o.home&&v&&!v[3]){v[3]=1;pkPay(giftOf(o.k),o.x,o.top-20)}else toast(P.n+' likes '+habOf(P).map(h=>LIKES[h]).join(' and ')+'.',2600);return}}
  const q=pkHit(x,y);if(!q){if(pkSel){pkSel=null;pkShelf()}else if(!openAt(x,y)&&coastAt(x,y)>0)toast('Clear World '+(regionAt(x,y)-1)+' to open '+WORLDS[regionAt(x,y)-1].n+'.');return}
  pkSel=q;pkBuild=true;pkShelf()}
function pkAll(){const G=save.park;let n=0;for(const v of G.vis){const k=kOf(v[0]);if(!v[3]&&k>=0){v[3]=1;n+=giftOf(k)}}
  for(const q of placed()){const k=treeAt(q[0]);if(k>=0&&!G.fell.includes(q[0])){G.fell.push(q[0]);n+=giftOf(k)}}if(n)pkPay(n,pkCam.x,pkCam.y);else keep()}
/* Plants every tree still waiting, best first, where there is most room: at home in its own world's part if that is open. Then one of each habitat still missing. */
function pkFill(){const G=save.park,was=G.put.map(q=>[...q]),open=parks(),cells=open.map(w=>{const o=[],q=grid();for(let i=0;i<PKX*PKY;i++)if(q.r[i]===w&&q.c[i]>20)o.push([(i%PKX+.5)*PC,(Math.floor(i/PKX)+.5)*PC]);return o});
  const near=grid(),suits={beach:i=>near.c[i]<110,mud:i=>near.f[i]<90||near.c[i]<90};   // where these look at home
  const drop=(what,w)=>{const L=cells[open.indexOf(w)],now=placed();let best=null,top=0;for(let i=0,n=0;i<400&&n<26;i++){const[x,y]=any(L);if(!pkFree(what,x,y)||suits[what]&&!suits[what](cell(x,y)))continue;n++;const d=Math.min(230,...now.map(q=>Math.hypot(q[1]-x,(q[2]-y)*1.4)))+Math.random()*25;if(d>top){top=d;best=[Math.round(x),Math.round(y)]}}if(best)pkPut(what,...best);return!!best};
  let i=0,n=0;const waiting=PLANT.map((_,k)=>k).filter(k=>owned(k)&&sideOf(PLANT[k])==='pods'&&!placed().some(q=>q[0]===PLANT[k].a)).sort((a,b)=>giftOf(b)-giftOf(a));
  for(const k of waiting){if(pkFull(PLANT[k].a))break;const P=PLANT[k],w=P.world&&open.includes(P.world)?P.world:open[i++%open.length];if(drop(P.a,w)||open.some(w=>drop(P.a,w)))n++}
  const home={pond:1,flowers:1,rocks:5,thicket:5,beach:3,mud:4};for(const f in FEATS)if(!pkFull(f)&&!placed().some(q=>q[0]===f)){const w=open.includes(home[f])?home[f]:any(open);if(drop(f,w)||open.some(w=>drop(f,w)))n++}
  if(!n)return toast('Everything you have is already planted.');pkBack=was;pkSel=null;sound('plant',0,.8);keep();pkCast();pkShelf();pkGo(...pkMid(),pkCam.fit);toast(n+' planted. Undo puts it back as it was.',3000)}
/* The middle of what is open */
const pkMid=()=>{const a=parks().map(w=>REGIONS[w-1].at);return[0,1].map(i=>a.reduce((t,q)=>t+q[i],0)/a.length)};

function pkSay(){const m=$('pkMsg');if(!m)return;const G=save.park,left=pkWaiting(),vis=G.vis.length;
  m.textContent=pkBuild?pkSel?'Drag it to move it.':'Drag onto the map, or tap to place. Tap something planted to move it.':!used(false)?'Tap Build to plant trees. They give Seeds every day.':(vis?vis+(vis>1?' visitors':' visitor')+' with gifts today. ':'')+(left?left+' to collect.':'All collected.');$('pkAll').disabled=!left}
/* The row under the map: what can be placed, or what is chosen */
function pkShelf(){const el=$('pkShelf');if(!el)return;el.hidden=!pkBuild;$('pkB').textContent=pkBuild?'Done building':'Build';$('pkB').setAttribute('aria-pressed',pkBuild);$('pkAll').hidden=pkBuild;$('pkFill').hidden=!pkBuild;$('mK').hidden=pkBuild;$('pkFill').textContent=pkBack?'Undo':'Plant for me';pkSay();if(!pkBuild){pkSel=null;return}
  const f=pkTab==='feat',there=new Set(placed().map(q=>q[0])),who=h=>Object.keys(HAB).filter(n=>HAB[n].includes(h)).sort((a,b)=>HAB[a].indexOf(h)-HAB[b].indexOf(h)).map(n=>n.toLowerCase());
  const trees=PLANT.map((_,k)=>k).filter(k=>owned(k)&&sideOf(PLANT[k])==='pods').sort((a,b)=>there.has(PLANT[a].a)-there.has(PLANT[b].a)||giftOf(b)-giftOf(a)),was=$('pkRow')?.dataset.tab===pkTab?$('pkRow').scrollLeft:0;
  const k=pkSel?treeAt(pkSel[0]):-1;
  el.innerHTML=(pkSel?'<div class="pkOne"><b>'+(k>=0?PLANT[k].n:FEATS[pkSel[0]])+'</b><small>'+(k>=0?'+'+giftOf(k)+' Seeds a day':'For '+who(pkSel[0]).slice(0,4).join(', '))+'</small><button class="pickb" id="pkOff">Put away</button></div>':
    '<div class="chips" role="group"><button data-t="tree" aria-pressed="'+!f+'">Trees '+used(false)+'/'+most(false)+'</button><button data-t="feat" aria-pressed="'+f+'">Habitats '+used(true)+'/'+most(true)+'</button></div>')+
    '<div id="pkRow" data-tab="'+pkTab+'">'+(f?Object.entries(FEATS).map(([h,n])=>'<button data-a="'+h+'"><span class="feat '+h+'"></span>'+n+'<small>'+who(h).slice(0,2).join(', ')+'</small></button>').join(''):
      trees.map(k=>{const P=PLANT[k];return'<button data-a="'+P.a+'" class="'+(there.has(P.a)?'set':'')+'" '+tint(P)+'>'+img(k)+P.n+'<small>'+(there.has(P.a)?'Planted':'+'+giftOf(k)+' a day')+'</small></button>'}).join(''))+'</div>';
  $('pkRow').scrollLeft=was;if($('pkOff'))$('pkOff').onclick=()=>{save.park.put=save.park.put.filter(q=>q!==pkSel);pkSel=null;pkBack=null;keep();pkCast();pkShelf()};
  const ch=el.querySelector('.chips');if(ch)ch.onclick=e=>{const b=e.target.closest('button');if(b){pkTab=b.dataset.t;pkShelf()}};
  /* Sideways scrolls the row, upwards takes something out of it. A tap puts it down in the middle of the view. */
  $('pkRow').onpointerdown=e=>{const b=e.target.closest('button');if(!b||e.button)return;const a=b.dataset.a,x=e.clientX,y=e.clientY,id=e.pointerId;let on=false,off=false;
    const move=e=>{if(e.pointerId!==id)return;const dx=e.clientX-x,dy=e.clientY-y;if(!on&&!off&&Math.hypot(dx,dy)>8){if(e.pointerType==='mouse'||-dy>Math.abs(dx)*.7){const no=!there.has(a)&&pkFull(a);if(no){toast(no,2600);off=true}else{on=true;pkSel=null;pkLift(a,save.park.put.find(q=>q[0]===a&&!Object.hasOwn(FEATS,a)&&there.has(a)),e)}}else off=true}
      if(on&&pkCarry){[pkCarry.px,pkCarry.py]=pkXY(e);pkAim()}};
    const end=e=>{if(e.pointerId!==id)return;removeEventListener('pointermove',move);removeEventListener('pointerup',end);removeEventListener('pointercancel',end);if(on){pkEat=now();if(e.type==='pointerup')pkLand();else pkCarry=null}else if(off)pkEat=now()};
    addEventListener('pointermove',move);addEventListener('pointerup',end);addEventListener('pointercancel',end)};
  $('pkRow').onclick=e=>{const b=e.target.closest('button');if(!b||now()-pkEat<250)return;const a=b.dataset.a;if(there.has(a)&&!Object.hasOwn(FEATS,a)){pkSel=placed().find(q=>q[0]===a);pkGo(pkSel[1],pkSel[2]-40);return pkShelf()}
    const no=pkFull(a);if(no)return toast(no,2600);const c=pkCam,q=pkFit(a,c.x,c.y+30,null,Math.max(300,Math.max(c.w,c.h)/c.z))||pkFit(a,...REGIONS[parks()[0]-1].at,null,900);if(!q)return toast('No room left near here.');
    pkSel=pkPut(a,...q);pkBack=null;sound('plant',0,.7);keep();pkCast();if(Math.abs(q[0]-c.x)>c.w/2/c.z-50||Math.abs(q[1]-c.y)>c.h/2/c.z-90)pkGo(...q);pkShelf()}}
let pkEat=0;   // when a drag out of the row ended, so that the click it leaves behind does nothing
function park(){parkDay();pkBuild=false;pkSel=pkCarry=pkBack=null;pkV.clear();const G=save.park,n=parks().length;
  show('park','<div class="card parkc" id="team"><h2><span>Park</span></h2>'+purse()+'<div id="pkBox"><canvas id="pk" aria-label="The park: an island with your trees and animals"></canvas><button id="pkZ">Whole island</button></div><p id="pkMsg" role="status"></p><div id="pkShelf" hidden></div></div><div class="row3"><button class="small" id="pkAll">Collect all</button><button class="small" id="pkFill" hidden></button><button class="small" id="pkB">Build</button><button class="small" id="mK">Done</button></div>');
  $('veil').firstChild.classList.add('wide','parkp');const c=$('pk');c.onpointerdown=pkDown;c.onpointermove=pkDrag;c.onpointerup=c.onpointercancel=pkUp;c.onwheel=pkWheel;
  $('mK').onclick=menu;$('pkAll').onclick=pkAll;$('pkB').onclick=()=>{pkBuild=!pkBuild;pkBack=null;pkShelf()};
  $('pkFill').onclick=()=>{if(!pkBack)return pkFill();G.put=pkBack;pkBack=null;pkSel=null;keep();pkCast();pkShelf()};
  $('pkZ').onclick=()=>{const z=Math.max(pkCam.fit,Math.sqrt(pkCam.w*pkCam.h)/800);if(pkCam.z<pkCam.fit*1.15)pkGo(...pkMid(),z);else pkGo(PW/2,PH/2,pkCam.fit)};
  /* A part that has opened since the last look: its clouds lift */
  if(n>G.open){if(G.open){const w=parks().find(w=>w>G.open)||n;pkFade={c:pkClouds(WORLDS.map((_,i)=>i+1).filter(q=>q>G.open)),t:now()+500};pkMist=null;Object.assign(pkCam,{x:REGIONS[w-1].at[0],y:REGIONS[w-1].at[1]});toast(WORLDS[w-1].n+' has joined your island!',3500)}G.open=n;keep()}
  pkCast();pkSay();if(!pkRaf)pkLoop();if(!G.put.length)pkSeek()}
/* The first island pages kept nothing an older page would leave alone, so a park may have been emptied by one. If the island is empty, this looks once for a park in
   what this device and the player's cloud saves still hold, and offers it. */
async function pkSeek(){const KEY2='coopTdParkSeek';if(TRY)return;try{if(localStorage[KEY2])return}catch{return}
  const find=raw=>{try{const o=raw&&openSave(raw),p=o&&mend(o.save).park.put;return p&&p.length?p:null}catch{return null}},done=()=>{try{localStorage[KEY2]='1'}catch{}};
  let got=null;try{got=find(autoState?.pending)||find(localStorage[UNDO]);
    if(!got&&account){const ask=async(op,p)=>{const r=await fetch(accountURL+'/'+op,{method:'POST',redirect:'error',headers:{'Content-Type':'application/json',Authorization:'Bearer '+account.token},body:JSON.stringify(p)});if(!r.ok)throw 0;return r.json()};
      const{items,rev}=await ask('history',{});for(let slot=0;slot<items.length&&!got;slot++)got=find((await ask('download',{slot,rev})).snapshot)}}catch{return}   // try again next time
  if(!got)return done();if(save.park.put.length||$('veil').dataset.is!=='park'||!$('sheet').hidden)return;
  pop('<h2>Bring back your park?</h2><p>Your island is empty, but an earlier save of yours has '+got.length+' things planted. Nothing else in your save changes.</p>',[['Bring it back',()=>{done();shut();if(!save.park.put.length){save.park.put=got;keep();pkCast();pkShelf()}}],['Start fresh',()=>{done();shut()}]])}
