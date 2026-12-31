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
  Crabs:['beach','mud'],Mudskippers:['mud','beach'],'Sea cucumbers':['beach'],'Horseshoe crabs':['mud','beach'],Porcupinefish:['sea','beach'],Rays:['sea','beach'],'Sea turtles':['sea','beach'],Octopuses:['sea','beach'],Dolphins:['sea','beach'],
  Urchins:['reef','sea'],Conches:['reef','beach'],Seahorses:['reef','sea'],Shrimps:['reef','sea'],Sharks:['reef','sea'],Clams:['reef','sea'],Cuttlefish:['reef','sea'],'Mantis shrimps':['reef','sea'],
  Tailorbirds:['thicket','flowers','tree'],Hoverflies:['flowers','thicket'],Butterflies:['flowers','thicket'],Swiftlets:['rocks','tree'],'Bee-eaters':['beach','tree'],Barbets:['tree','thicket'],Parrots:['tree','flowers'],Kites:['beach','tree'],Peafowl:['lawn','flowers']};
const HABU={a_archer:['pond','mud'],a_skipjack:['sea','beach'],a_tiger:['thicket','lawn'],a_clouded:['thicket','tree'],a_leopard:['thicket','lawn'],a_fishing:['pond','mud'],a_clownfish:['reef','sea'],a_wrasse:['reef','sea'],a_stonefish:['reef','sea'],a_seaeagle:['beach','tree']};   // single units that differ from their family
const SWIM=new Set(['Fish','Swans','Snakeheads','Rays','Dolphins','Porcupinefish','Octopuses','Sea turtles','Urchins','Conches','Seahorses','Shrimps','Sharks','Clams','Cuttlefish','Mantis shrimps']);   // these stay in the water
const LIKES={tree:'your trees',lawn:'open lawn',pond:'fresh water',sea:'the sea',reef:'coral reefs',beach:'the beach',mud:'mudflats',rocks:'rocks',flowers:'flowers',thicket:'the forest floor'};
const habOf=P=>HABU[P.a]||HAB[P.kin||groupOf(P)]||['lawn'],famOf=P=>P.kin||groupOf(P);

/* The map: the big island, and out at sea Sentosa and the two Sisters' Islands. Old places stay where they were, so whatever was planted does too. */
const PW=1560,PH=2720,PC=12,PKX=PW/PC,PKY=Math.ceil(PH/PC);
const REGIONS=[{at:[420,900]},{at:[1130,930]},{at:[700,1540]},{at:[400,480]},{at:[1130,310]},{at:[1200,2150]},{at:[460,2290]}];   // the middle of each world's part
const SOFT=(p,shut,n=2)=>{for(;n--;){const q=shut?[]:[p[0]];for(let i=0;i<p.length-(shut?0:1);i++){const[a,b]=p[i],[c,d]=p[(i+1)%p.length];q.push([a*.75+c*.25,b*.75+d*.25],[a*.25+c*.75,b*.25+d*.75])}if(!shut)q.push(p[p.length-1]);p=q}return p};
const ISLE=SOFT([[150,330],[250,200],[430,130],[620,175],[780,120],[990,100],[1240,125],[1420,270],[1465,520],[1400,760],[1480,1010],[1455,1300],[1350,1560],[1130,1690],[880,1730],[600,1745],[370,1690],[170,1540],[95,1330],[150,1110],[85,860],[140,600]],true);
const SISTERS=[SOFT([[1010,2110],[1120,2035],[1290,2030],[1405,2120],[1390,2255],[1250,2325],[1090,2310],[995,2215]],true),SOFT([[1110,2480],[1210,2415],[1350,2430],[1430,2520],[1350,2615],[1190,2620],[1085,2560]],true)];
const SENTOSA=SOFT([[70,2100],[230,2005],[420,2005],[560,2035],[700,2015],[835,2090],[855,2220],[810,2350],[845,2480],[740,2595],[570,2635],[390,2600],[230,2640],[95,2540],[130,2390],[75,2250]],true);
const LANDS=[ISLE,SENTOSA,...SISTERS];
/* Fresh water: lakes (shut) and streams `r` wide to either side */
const FRESH=[{shut:1,p:SOFT([[250,960],[330,870],[470,880],[560,930],[590,1010],[500,1070],[380,1050],[290,1075]],true)},
  {shut:1,p:SOFT([[1070,330],[1140,275],[1260,285],[1325,340],[1270,400],[1130,405]],true)},
  {r:27,p:SOFT([[1190,390],[1130,500],[1210,610],[1100,740],[1190,880],[1070,1010],[1100,1170],[1000,1300],[1050,1450],[1000,1600],[1030,1745]])},
  {r:14,p:SOFT([[560,990],[690,1030],[800,985],[930,1040],[1080,1020]])},
  {r:25,p:SOFT([[440,95],[400,240],[490,340],[390,440],[470,560],[380,650]])},
  {r:20,p:SOFT([[430,420],[290,400],[240,500],[110,520]])},
  {r:13,p:SOFT([[380,650],[330,740],[410,800],[400,900]])},
  {shut:1,p:SOFT([[565,2300],[650,2275],[705,2325],[665,2395],[575,2385]],true)}];
/* board: planks all the way. A path gets a bridge by itself where it crosses water. */
const PATHS=[{p:SOFT([[260,1140],[420,1130],[590,1100],[660,990],[620,880],[520,810],[330,800],[210,860],[190,990],[260,1140]])},
  {p:SOFT([[620,880],[760,850],[900,900],[1010,860],[1150,820],[1290,880],[1330,1010],[1260,1140],[1100,1100],[950,1140],[870,1050],[900,900]])},
  {p:SOFT([[590,1100],[640,1230],[560,1340],[600,1450],[770,1500],[940,1480],[1120,1500],[1280,1420],[1320,1290],[1260,1140]])},
  {p:SOFT([[600,1450],[430,1480],[290,1400],[250,1290],[260,1140]])},
  {p:SOFT([[770,1500],[740,1620],[760,1740],[760,1840]]),board:1},
  {p:SOFT([[520,810],[560,690],[620,600],[590,480],[600,360],[500,250],[320,290],[270,400],[300,560],[430,640],[620,600]]),board:1},
  {p:SOFT([[1010,860],[985,770],[930,680],[960,570],[1030,450],[960,330],[1040,210],[1210,200],[1385,300],[1375,460],[1270,540],[1300,680],[1290,880]])},
  {p:SOFT([[620,600],[760,560],[860,600],[960,570]])},
  /* The jetty leads on to Sentosa. The Sisters have a pier for the ferry, and planks from one to the other. */
  {p:SOFT([[760,1840],[770,1920],[700,1990],[640,2085]]),board:1},
  {p:SOFT([[640,2085],[480,2090],[310,2135],[215,2270],[245,2430],[410,2505],[600,2500],[745,2420],[760,2240],[640,2085]])},
  {p:SOFT([[640,2085],[530,2210],[480,2330],[410,2505]])},
  {p:SOFT([[1200,2060],[1200,1955]]),board:1},
  {p:SOFT([[1200,2060],[1110,2130],[1120,2235],[1230,2265],[1320,2200],[1290,2105],[1200,2060]])},
  {p:SOFT([[1230,2265],[1265,2340],[1245,2430],[1290,2510],[1370,2520]])}];
/* Things that stand there: a picture from the game, or a drawing in PKB. PROPS lie flat (LAY). */
const SIGHTS=[[1,'b_park',330,1245],[1,'band',690,775],[2,'shelter',1232,970],[2,'d_kennel',870,1185],[3,'b_beach',455,1590],[3,'b_jetty',760,1835],[4,'tower',680,420],[4,'d_nest',210,620],[5,'summit',1049,158],[5,'d_mound',880,460],[5,'d_stump',1335,600],
  [6,'s_ferry',1300,1975],[6,'s_board',1200,2127],[6,'hut',1215,2190],[7,'fountain',347,2316],[7,'s_kiosk',485,2147],[7,'s_tramcar',400,2212],[7,'s_cannon',187,2156],[7,'s_kayaks',592,2420],[7,'s_look',737,2099]];
const PROPS=[['court',1368,1148],['volley',560,1660],['parasol',335,1590],['towel',385,1635],['parasol',900,1660],['towel',927,1610],['castle',665,1690],['parasol',1200,1583],['towel',1148,1631],['mat',480,1190],['mat',985,986],['mat',440,1330],['bench',330,1175],['bench',700,925],['bench',1210,1160],['bench',840,1535],['palm',261,1527],['palm',1297,1496],['palm',620,1590],['palm',1092,1584],
  ['palm',1170,2543],['towel',1359,2179],['palm',300,2570],['palm',760,2487],['s_parasols',500,2570],['towel',400,2570]];
/* The ground each takes: to either side, behind and in front. tools/park.test.mjs checks that nothing overlaps a path, water or its neighbour. */
const FOOT={court:[68,38,38],volley:[74,38,38],parasol:[46,28,20],towel:[26,14,14],castle:[20,14,10],mat:[36,18,18],bench:[24,12,8],palm:[40,24,24],band:[64,26,28],shelter:[60,16,18],tower:[42,16,14],summit:[66,34,28],b_park:[50,36,6],b_beach:[48,34,6],d_kennel:[24,14,10],d_nest:[24,14,10],d_mound:[24,14,10],d_stump:[24,14,10],
  bush:[27,14,10],bloom:[27,14,10],bed:[31,14,14],tuft:[12,10,3],reed:[12,10,4],stones:[24,12,10],fern:[22,14,6],leaf:[24,14,6],shroom:[12,10,3],puddle:[26,10,10],shell:[5,5,2],vine:[28,9,9],roots:[24,14,8],cliff:[136,113,8],
  s_board:[40,12,10],hut:[50,34,10],fountain:[90,56,56],s_kiosk:[48,18,10],s_tramcar:[78,16,16],s_cannon:[62,30,28],s_kayaks:[56,20,26],s_look:[46,18,14],s_parasols:[62,20,26],s_volley:[104,52,50],s_ferry:[92,24,18]};
const inRing=(p,x,y)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[u,v]=p[j];if(b>y!==v>y&&x<(u-a)*(y-b)/(v-b)+a)c=!c}return c};
const away=(p,x,y,shut)=>{let m=1e9;for(let i=shut?0:1;i<p.length;i++){const[a,b]=p[i],[u,v]=p[(i||p.length)-1],X=u-a,Y=v-b,k=Math.max(0,Math.min(1,((x-a)*X+(y-b)*Y)/(X*X+Y*Y||1))),q=(a+X*k-x)**2+(b+Y*k-y)**2;if(q<m)m=q}return Math.sqrt(m)};
/* Which world's part of the island a place belongs to. The borders wander. */
function regionAt(x,y){if(y>1902+10*Math.sin(x/90))return x<915+14*Math.sin(y/60)?7:6;const u=x+26*Math.sin(y/83)+14*Math.sin(y/31+x/70),v=y+24*Math.sin(x/97+1)+13*Math.sin(x/37);return v>1250?3:v>690?u<800?1:2:u<790?4:5}
/* How far a place is from the coast (below 0: in the sea), from fresh water (below 0: in it) and from a path */
const inLand=(x,y)=>LANDS.some(p=>inRing(p,x,y)),coastAt=(x,y)=>Math.min(...LANDS.map(p=>away(p,x,y,1)))*(inLand(x,y)?1:-1);
const freshAt=(x,y)=>Math.min(...FRESH.map(f=>f.shut?away(f.p,x,y,1)*(inRing(f.p,x,y)?-1:1):away(f.p,x,y)-f.r));
const pathAt=(x,y)=>Math.min(...PATHS.map(f=>away(f.p,x,y)));
/* The same, worked out once for cells of PC units: r region, c coast, f fresh water, p path */
let pkGrid=null;
function grid(){if(pkGrid)return pkGrid;const n=PKX*PKY,G={r:new Uint8Array(n),c:new Float32Array(n).fill(220),f:new Float32Array(n).fill(99),p:new Float32Array(n).fill(99)};
  /* Each stretch of a line only looks at the cells within `far` of it */
  const line=(A,L,shut,w,far)=>{for(let i=shut?0:1;i<L.length;i++){const s=[L[(i||L.length)-1],L[i]],[[a,b],[u,v]]=s;
    for(let y=Math.max(0,Math.floor((Math.min(b,v)-far)/PC));y<=Math.min(PKY-1,Math.floor((Math.max(b,v)+far)/PC));y++)for(let x=Math.max(0,Math.floor((Math.min(a,u)-far)/PC));x<=Math.min(PKX-1,Math.floor((Math.max(a,u)+far)/PC));x++){const d=away(s,(x+.5)*PC,(y+.5)*PC)-w,q=y*PKX+x;if(d<A[q])A[q]=d}}};
  for(const p of LANDS)line(G.c,p,1,0,220);for(const f of FRESH)if(!f.shut)line(G.f,f.p,0,f.r,99+f.r);for(const p of PATHS)line(G.p,p.p,0,0,99);
  const lakes=FRESH.filter(f=>f.shut).map(f=>{const A=new Float32Array(n).fill(99);line(A,f.p,1,0,99);return[f.p,A]});
  for(let j=0,i=0;j<PKY;j++)for(let k=0;k<PKX;k++,i++){const x=(k+.5)*PC,y=(j+.5)*PC;G.r[i]=regionAt(x,y);if(!inLand(x,y))G.c[i]*=-1;for(const[p,A]of lakes)G.f[i]=Math.min(G.f[i],inRing(p,x,y)?-A[i]:A[i])}
  return pkGrid=G}
/* Whether two footprints touch, `gap` apart at least; and whether one lies clear of paths, water and the coast */
const meets=(a,x,y,b,u,v,gap=0)=>{const A=FOOT[a]||a,B=FOOT[b]||b;return Math.abs(x-u)<A[0]+B[0]+gap&&y-A[1]<v+B[2]+gap&&y+A[2]>v-B[1]-gap};
const clearOf=(n,x,y,path=18,wet=5,sea=10)=>{const[a,b,c]=FOOT[n],G=grid();for(const i of[-1,-.5,0,.5,1])for(const j of[-b,(c-b)/2,c]){const q=cell(x+a*i,y+j);if(G.p[q]<path||G.f[q]<wet||G.c[q]<sea)return false}return true};
/* Everything that stands or lies on the island for good, as [name, x, y]. The jetty and the ferry are out at sea. */
const CLIFF=['cliff',1197,338],FIXED=[...SIGHTS.filter(q=>q[1]!=='b_jetty'&&q[1]!=='s_ferry').map(q=>q.slice(1)),...PROPS,CLIFF],LOW=new Set(['court','volley','towel','castle','mat','s_volley']);
const cell=(x,y)=>Math.max(0,Math.min(PKY-1,Math.floor(y/PC)))*PKX+Math.max(0,Math.min(PKX-1,Math.floor(x/PC)));
const wetAt=(x,y)=>{const G=grid(),i=cell(x,y);return G.c[i]<0||G.f[i]<0};
/* The worlds that have a part of the island. A newer world joins once it has a row in REGIONS. */
const PLACES=REGIONS.map((_,i)=>i+1);
const parks=()=>PLACES.filter(w=>reached(w));
const openAt=(x,y)=>reached(regionAt(x,y));

/* What can be planted: every tree but the one that walks about by itself (pkGod) */
const plants=P=>sideOf(P)==='pods'&&P.pet!=='god';
/* The tree called s as a PLANT number, if it's a tree the player still owns */
const treeAt=s=>{const k=s&&!Object.hasOwn(FEATS,s)?kOf(s):-1;return k>=0&&plants(PLANT[k])&&owned(k)?k:-1};
const habAt=s=>Object.hasOwn(FEATS,s)?s:treeAt(s)>=0?'tree':'';
/* What stands on the open parts of the island */
const placed=()=>save.park.put.filter(q=>habAt(q[0])&&openAt(q[1],q[2]));
const most=()=>parks().length*PKMAX.feat,used=f=>placed().filter(q=>Object.hasOwn(FEATS,q[0])===f).length;
/* Trees stand wherever there is room, but only the best PKMAX.tree per open part drop Seeds. So room for the whole collection doesn't mean more income.
   paying(): the ones still to collect today. Whatever was collected counts, so putting others in their place brings nothing. */
const payers=()=>parks().length*PKMAX.tree;
const paying=()=>{const G=save.park;return placed().filter(q=>treeAt(q[0])>=0&&!G.fell.includes(q[0])).sort((a,b)=>giftOf(treeAt(b[0]))-giftOf(treeAt(a[0]))).slice(0,Math.max(0,payers()-G.fell.length))};
/* What a tree drops a day, or what an animal brings, at its potential now */
const giftOf=k=>{const P=PLANT[k];return Math.max(1,Math.round(GIFT[sideOf(P)==='pods'?'tree':'animal'][P.tier]*(1+potOf(k)*STEP[P.tier])))};

/* Whether `what` can stand at x, y. skip: the thing being moved. */
const boxOf=s=>Object.hasOwn(FEATS,s)?[78,38,40]:[22,30,12];
const wide=s=>Object.hasOwn(FEATS,s)?72:34;
function pkFree(what,x,y,skip){const f=Object.hasOwn(FEATS,what),r=wide(what);if(!openAt(x,y))return false;
  for(const[a,b]of f?[[0,0],[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[.7,-.7],[-.7,.7],[-.7,-.7],[.5,0],[-.5,0],[0,.5],[0,-.5],[.35,.35],[.35,-.35],[-.35,.35],[-.35,-.35]]:[[0,0]]){const u=x+a*70,v=y+b*34,i=cell(u,v),G=grid();if(u<0||v<0||u>PW||v>PH||G.c[i]<(f?8:20)||G.f[i]<(f?8:14)||G.p[i]<(f?19:23))return false}
  if(FIXED.some(q=>meets(boxOf(what),x,y,...q)))return false;
  /* No tree right before a door */
  if(!f&&FIXED.some(([n,u,v])=>n.startsWith('b_')&&Math.abs(x-u)<56&&y>v&&y-v<95))return false;
  return save.park.put.every(q=>q===skip||!habAt(q[0])||Math.hypot(q[1]-x,(q[2]-y)/.6)>=(q[0]===what&&f?70:(wide(q[0])+r)*.9))}
/* The nearest free place within `reach`, or null */
function pkFit(what,x,y,skip,reach=170){if(pkFree(what,x,y,skip))return[Math.round(x),Math.round(y)];
  for(let r=10;r<=reach;r+=10)for(let i=0,n=Math.ceil(r/5)+6;i<n;i++){const a=i/n*6.283+r,u=x+Math.cos(a)*r,v=y+Math.sin(a)*r;if(pkFree(what,u,v,skip))return[Math.round(u),Math.round(v)]}
  return null}
/* Whether a place is inside something that stands upright, which nobody walks through */
const solid=(x,y)=>FIXED.some(q=>!LOW.has(q[0])&&meets([24,6,6],x,y,...q));
/* Ground of the island's own that suits an animal, as cells per region: pool[w][habitat], and shore for land animals that like water */
let pkPools=null;
function pools(){if(pkPools)return pkPools;const G=grid(),P=pkPools=PLACES.map(()=>({}));
  for(let j=2;j<PKY-2;j+=2)for(let k=2;k<PKX-2;k+=2){const i=j*PKX+k,w=G.r[i],c=G.c[i],f=G.f[i],x=(k+.5)*PC,y=(j+.5)*PC,add=h=>P[w-1]&&(P[w-1][h]||=[]).push([x,y]);
    if(w>5){const a=Math.hypot(x-1300,y-1975);if(w===6&&c<-20&&c>-95){if(a>110&&G.p[i]>30)add('reef')}else if(c<-95&&c>-150&&w===6&&a>110||w===7&&c<-22&&c>-75&&x>50&&G.p[i]>30)add('sea');else if(c>30&&f<-9)add('water');
      else if(c>14&&f>8&&G.p[i]>16&&!solid(x,y)){if(f<40)add('pond');if(c<62)add('beach');else if(w===6)add('thicket');else if(x<330&&y<2260)add('rocks');else if(Math.hypot(x-350,y-2320)<190)add('flowers');else add(x>600?'thicket':'lawn')}continue}
    if(c<-22&&c>-75&&Math.hypot(x-760,y-1800)>60&&(y>150||Math.abs(x-1049)>170))add('sea');else if(c>30&&f<-9)add('water');else if(c>14&&f>8&&G.p[i]>16&&!solid(x,y)){
      if(f<40&&w!==3)add('pond');if(w<3||w===3&&c>170)add('lawn');if(w===3&&c<150)add('beach');if(w===4&&(f<70||c<80))add('mud');
      if(w===5){if(Math.hypot(x-1200,(y-340)*1.4)<210)add('rocks');else add('thicket')}if(w===1&&Math.hypot(x-690,y-790)<190)add('flowers')}}
  return P}
const NATURE=['lawn','pond','beach','sea','reef','mud','rocks','thicket','flowers'];
/* Every place that offers each habitat: [x, y] for something placed, a world's number for that part's own ground */
function offers(){const at={tree:[],lawn:[],pond:[],rocks:[],beach:[],sea:[],reef:[],mud:[],flowers:[],thicket:[]},P=pools();
  for(const w of parks())for(const h of NATURE)if(P[w-1][h])at[h].push(w);
  for(const q of placed())at[habAt(q[0])].push([q[1],q[2]]);return at}
const weigh=(a,f,rnd=Math.random)=>{let s=a.reduce((t,x)=>t+f(x),0)*rnd();for(const x of a){s-=f(x);if(s<0)return x}return a[a.length-1]};
/* A place for animal P to be: [x, y]. took(o) hears which thing the player placed it goes to. */
function placeFor(P,at,rnd=Math.random,took){const swims=SWIM.has(famOf(P)),hs=habOf(P).filter(h=>at[h].length);if(!hs.length)return null;
  const h=weigh(hs,h=>at[h].length,rnd),o=at[h][Math.floor(rnd()*at[h].length)];
  if(Array.isArray(o)){took?.(o);if(h!=='tree')return[...o];for(let i=0;i<6;i++){const q=[o[0]+Math.round((rnd()-.5)*70),o[1]+22];if(openAt(...q)&&!solid(...q)&&!wetAt(...q))return q}return[...o]}
  const G=pools()[o-1],list=swims?h==='pond'||h==='mud'?G.water||G[h]:h==='reef'?G.reef:G.sea||G[h]:G[h];return[...list[Math.floor(rnd()*list.length)]].map(Math.round)}
/* A new day: the trees drop again and new visitors come, picked by what the island offers now. The more places fit an animal, the likelier it comes. */
function parkDay(){const G=save.park,d=day();if(!parkRead(save.codes))keep();if(G.day===d)return;G.day=d;G.fell=[];const at=offers(),fit=P=>habOf(P).reduce((t,h)=>t+at[h].length,0),
    filled=placed().length,ks=PLANT.map((_,k)=>k).filter(k=>sideOf(PLANT[k])==='lures'&&fit(PLANT[k]));
  const left=ks.filter(k=>owned(k)&&!tripOf(PLANT[k].a));let n=VISIT+(filled>=6)+(filled>=12);G.vis=[];
  while(n-->0&&left.length){const k=weigh(left,k=>fit(PLANT[k]));left.splice(left.indexOf(k),1);G.vis.push([PLANT[k].a,...placeFor(PLANT[k],at),0])}
  const wild=ks.filter(k=>!owned(k)&&['rare','epic','mythic'].includes(PLANT[k].tier)&&reached(PLANT[k].world)),k=wild.length&&Math.random()<GHOST?any(wild):-1;
  G.ghost=k>=0?[PLANT[k].a,...placeFor(PLANT[k],at)]:[];keep()}
/* Gifts still waiting */
function pkWaiting(){const G=save.park;return G.vis.filter(v=>!v[3]&&kOf(v[0])>=0).length+paying().length+(godDue()?1:0)}
function pkBadge(){const b=$('mPk');if(!b)return;const n=pkWaiting();b.innerHTML='Park'+(n?'<small class="ready">'+n+(n>1?' gifts':' gift')+'</small>':'')}
/* The player's other animals that are about today: the same ones all day, each where its kind belongs */
function pkFolk(){const G=save.park,at=offers();let s=[...G.day].reduce((h,c)=>(h*31+c.charCodeAt(0))%2147483647,7);const rnd=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<5;i++)rnd();
  const ks=PLANT.map((_,k)=>k).filter(k=>sideOf(PLANT[k])==='lures'&&owned(k)&&!tripOf(PLANT[k].a)&&!G.vis.some(v=>v[0]===PLANT[k].a));
  for(let i=ks.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[ks[i],ks[j]]=[ks[j],ks[i]]}
  /* Of a few places each takes the one furthest from the others. No more than two about the same tree or pond, so nobody is in a huddle.
     Everybody is shown: who finds no place of its kind goes to the lawn, or to the sea. */
  const full=new Map(),out=[],all=G.vis.map(v=>[v[1],v[2]]),wild=h=>parks().flatMap(w=>pools()[w-1][h]||[]);
  for(const k of ks){const P=PLANT[k];let best=null,top=-1,by=null;const see=(q,on)=>{const d=Math.min(400,...all.map(p=>Math.hypot(p[0]-q[0],(p[1]-q[1])*1.4)));if(d>top){top=d;best=q;by=on}};
    for(let i=0;i<9;i++){let on=null;const q=placeFor(P,at,rnd,o=>on=o);if(q)see(q,on)}
    if(top<55){const L=wild(SWIM.has(famOf(P))?'sea':'lawn'),M=L.length?L:wild(SWIM.has(famOf(P))?'sea':'thicket');for(let i=0;i<9&&M.length;i++)see([...M[Math.floor(rnd()*M.length)]].map(Math.round),null)}
    if(!best)continue;if(by){const n=(full.get(by)||0)+1;full.set(by,n);if(n>1)for(const h in at)at[h]=at[h].filter(p=>p!==by)}
    all.push(best);out.push([P.a,...best])}
  return out}

/* The Ketapang isn't planted: whoever owns it finds it roaming everything that is open. Once a week (they start on Monday, like the Monsoon's) it brings
   GODGIFT pulls. The week of the last one is noted in codes, which older pages and other devices keep as they are, so nobody gets it twice. */
const GODGIFT=10,GODNOTE='ketapang:';
const godK=()=>PLANT.findIndex((P,k)=>P.pet==='god'&&owned(k));
const godWeek=()=>Math.max(0,...save.codes.filter(c=>c.startsWith(GODNOTE)).map(c=>Math.floor(+c.slice(GODNOTE.length))||0));
const godDue=()=>godK()>=0&&weekNo(Date.now())>godWeek();
/* Takes this week's gift: how many Seeds it was. Nothing is paid before the caller saves. */
function godTake(){if(!godDue())return 0;save.codes=[...save.codes.filter(c=>!c.startsWith(GODNOTE)),GODNOTE+weekNo(Date.now())];return GODGIFT*PULL}
let pkGod=null;
/* Over land, streams and a little way out to sea, but never into the clouds */
const godMay=(x,y)=>x>60&&x<PW-60&&y>170&&y<PH-60&&coastAt(x,y)>(y>1650?-190:-50)&&openAt(x-45,y)&&openAt(x+45,y);
function godMove(dt){const k=godK();if(k<0){pkGod=null;return}
  if(!pkGod||!godMay(pkGod.x,pkGod.y)){const[x,y]=REGIONS[any(parks())-1].at;pkGod={x,y,tx:x,ty:y,wait:1.5,v:0}}
  const o=pkGod;o.k=k;if(o.wait>0){o.wait-=dt;o.v*=.9;return}const dx=o.tx-o.x,dy=o.ty-o.y,d=Math.hypot(dx,dy);
  /* It sets off slowly and comes to rest slowly */
  o.v=Math.min(o.v+30*dt,58,12+d*.7);if(d<=o.v*dt+1){o.wait=1.5+Math.random()*3;let far=0;
    for(let i=0;i<24;i++){const x=Math.random()*PW,y=Math.random()*PH,l=Math.hypot(x-o.x,y-o.y);if(l<=far||l>900)continue;let ok=true;for(let q=1;q<=12&&ok;q++)ok=godMay(o.x+(x-o.x)*q/12,o.y+(y-o.y)*q/12);if(ok){far=l*(.4+Math.random()*.6);o.tx=x;o.ty=y}}return}
  /* The way was only checked at twelve points: where it cuts a corner of the clouds, it stops and picks another */
  const x=o.x+dx/d*o.v*dt,y=o.y+dy/d*o.v*dt;if(godMay(x,y)){o.x=x;o.y=y}else{o.tx=o.x;o.ty=o.y}}
function godDraw(g,t){const o=pkGod,a=PLANT[o.k].a,z=GOD.Z,tilt=(o.wait>0?0:Math.max(-1,Math.min(1,(o.tx-o.x)/60)))*o.v/58;o.lean=(o.lean||0)+(tilt-(o.lean||0))*.05;
  if(typeof HOLY!=='undefined'&&HOLY.ready){const c=t/1000;g.save();g.translate(o.x,o.y);g.scale(z,z);g.save();g.globalAlpha=.75;g.scale(1,.9);g.drawImage(APO.B.shadow,-120,-60,240,120);g.restore();
    APO.setN(12);APO.FADE(1);APO.setOff(-o.lean*70,0);APO.draw(g,c,{fruits:Array.from({length:12},(_,i)=>({kind:i%3,slot:i,age:9})),aura:0,hover:50,bob:14});APO.setOff(0,0);g.restore();o.top=o.y-265}
  else{const b=Math.sin(t/900)*5-14;pkOval(g,'rgba(40,40,10,.25)',o.x,o.y,34,14);pkPic(g,a,o.x,o.y+b,0,1,pkTreeZ(a));o.top=o.y-150}}

/* Drawing. Pictures are the battle's own, at 2 px per unit. */
function pkPic(g,n,x,y,f=0,m=1,z=1,sway=0,cut=0){const F=ART[n],im=sheet(n);if(!F||!(im.naturalWidth||im.width))return;const q=F[f%F.length],h=q[3]*(1-cut);g.save();g.translate(x,y+(cut?q[3]*cut*z/2:0));if(sway)g.transform(1,0,sway,1,0,0);g.scale(m*z/2,z/2);drawFrame(g,im,q[0],q[1],q[2],h,-q[4],-q[5],q[2],h);g.restore()}
/* A picture as a dark shadow, for the animal passing through */
const pkShades=new Map();
function pkDark(g,n,x,y,f,m,z){const F=ART[n],im=sheet(n);if(!F||!(im.naturalWidth||im.width))return;const q=F[f%F.length],key=n+'/'+(f%F.length);let c=pkShades.get(key);
  if(!c){c=document.createElement('canvas');c.width=q[2];c.height=q[3];const d=c.getContext('2d');drawFrame(d,im,q[0],q[1],q[2],q[3],0,0,q[2],q[3]);d.globalCompositeOperation='source-in';d.fillStyle='#2b2233';d.fillRect(0,0,q[2],q[3]);pkShades.set(key,c)}
  g.save();g.translate(x,y);g.scale(m*z/2,z/2);g.globalAlpha=.55;g.drawImage(c,-q[4],-q[5]);g.restore()}
const SEED=[new Path2D('M10 1.5C16 5 17.5 12 10 18.5 2.5 12 4 5 10 1.5z'),new Path2D('M10 1.5C14 4 15.4 7 15 9.2 11.5 7.6 8.5 7.6 5 9.2 4.6 7 6 4 10 1.5z')];
function pkSeed(g,x,y,s){g.save();g.translate(x-10*s,y-19*s);g.scale(s,s);g.fillStyle='rgba(255,246,223,.55)';g.beginPath();g.arc(10,10,13,0,7);g.fill();g.lineWidth=1.6;g.strokeStyle='#2b2233';g.fillStyle='#a63a56';g.fill(SEED[0]);g.stroke(SEED[0]);g.fillStyle='#9cba44';g.fill(SEED[1]);g.restore()}
const pkOval=(g,c,x,y,rx,ry,a=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,a,0,7);g.fill()};
const trace=(g,p,shut)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));if(shut)g.closePath()};
const ring=(g,p)=>{p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath()},coast=g=>{g.beginPath();for(const p of LANDS)ring(g,p)};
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
  fountain(g){pkOval(g,'rgba(40,40,20,.25)',4,6,92,52);pkOval(g,'#c9bfa6',0,0,90,50);pkOval(g,'#e9e1cc',0,-3,86,46);pkOval(g,'#3f8fb0',0,-3,70,35);pkOval(g,'#7fd0e4',0,-4,66,31);g.lineCap='round';for(let i=0;i<10;i++){const a=i*.628,x=Math.cos(a)*50,y=-4+Math.sin(a)*22;g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=3.4;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x*.7,y-54,x*.25,y*.4-14);g.stroke();pkOval(g,['#ff7a9c','#ffd447','#8fb0ff','#8be07a'][i%4],x,y,5,3.4)}pkOval(g,'#e9e1cc',0,-8,19,9);box(g,'#c9bfa6',-6,-46,12,38,3);pkOval(g,'#e9e1cc',0,-46,17,7);pkOval(g,'#9fe0ee',0,-47,13,4.6);for(const m of[-1,1]){g.beginPath();g.moveTo(0,-50);g.quadraticCurveTo(m*9,-84,m*20,-40);g.stroke()}},
  hut(g){pkOval(g,'rgba(40,40,20,.25)',4,4,56,16);for(const x of[-38,34])box(g,'#6b4a2c',x,-16,5,20);box(g,'#a5733f',-44,-22,88,10,2);box(g,'#e8d3a4',-36,-54,72,33,2);box(g,'#7a5230',-10,-46,20,25,2);box(g,'#8fd0dc',-30,-46,14,12,2);box(g,'#8fd0dc',17,-46,14,12,2);g.fillStyle='#8a6a34';g.beginPath();g.moveTo(-54,-48);g.quadraticCurveTo(-20,-70,0,-92);g.quadraticCurveTo(20,-70,54,-48);g.fill();g.strokeStyle='#c49a52';g.lineWidth=3;g.beginPath();for(let i=-4;i<5;i++){g.moveTo(i*3,-84+Math.abs(i)*2);g.lineTo(i*11,-52)}g.stroke()},
  tower(g){pkOval(g,'rgba(40,40,20,.25)',4,4,42,14);g.strokeStyle='#76512f';g.lineWidth=6;g.lineCap='round';g.beginPath();for(const[a,b,c,d]of[[-30,0,-22,-104],[30,0,22,-104],[-28,-24,25,-62],[28,-24,-25,-62]]){g.moveTo(a,b);g.lineTo(c,d)}g.stroke();box(g,'#a8744a',-33,-78,66,8,2);box(g,'#8a5c36',-33,-94,66,4,2);for(let x=-30;x<33;x+=12)box(g,'#8a5c36',x,-94,3,17);g.fillStyle='#4d7f5a';g.beginPath();g.moveTo(-42,-102);g.lineTo(0,-132);g.lineTo(42,-102);g.closePath();g.fill();g.fillStyle='#6a9f74';g.beginPath();g.moveTo(-42,-102);g.lineTo(0,-132);g.lineTo(2,-102);g.closePath();g.fill()},
  summit(g){pkOval(g,'rgba(30,40,20,.28)',4,6,66,22);for(const[x,y,a,b]of[[-34,-10,30,24],[32,-8,32,22],[0,-24,38,36],[14,2,26,13],[-18,4,22,11]]){pkOval(g,'#625e68',x,y,a,b);pkOval(g,'#8d8993',x-3,y-4,a*.86,b*.8);pkOval(g,'#b7b3bd',x-a*.3,y-b*.45,a*.34,b*.22)}box(g,'#76512f',-3,-84,6,32,2);box(g,'#f6e6bd',-34,-92,68,22,4);rim(g,'#76512f',2.5,-34,-92,68,22,4);say(g,'SUMMIT',0,-75.5,14,'#4a3420',60)}};
/* What grows by itself in each part */
const PKWILD=[['bush','bed','tuft','bloom','tuft','bed','bush','tuft'],['tuft','bush','reed','tuft','bloom','stones','tuft'],['shell','tuft','vine','shell','stones','shell'],['fern','puddle','roots','tuft','reed','roots','leaf'],['fern','leaf','fern','bush','shroom','stones','leaf','fern'],['bush','tuft','fern','vine','leaf','bloom'],['bed','bush','tuft','bloom','fern','tuft','bush']];
const DARK=[,,,['#3d6d57','#548a68','#76a97d'],['#2f5f38','#437a43','#5e9a51']];
const mixC=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),hexC=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
let pkIsle=null;const PB=1.3;
/* The island without what the player placed, painted once */
function pkPaint(){if(pkIsle)return pkIsle;const c=pkIsle=document.createElement('canvas'),G=grid(),r=dice(4711);c.width=PW*PB;c.height=PH*PB;const g=c.getContext('2d');g.scale(PB,PB);g.lineJoin=g.lineCap='round';
  g.fillStyle='#3f98bd';g.fillRect(0,0,PW,PH);for(let i=0;i<160;i++)pkOval(g,i%2?'rgba(110,195,220,.16)':'rgba(30,110,160,.14)',r()*PW,r()*PH,50+r()*80,12+r()*18);
  /* The Sisters' reef: shallows in brighter and brighter bands */
  for(const[w,k]of[[250,'rgba(95,178,207,.4)'],[205,'rgba(84,196,210,.75)'],[150,'#63d0cd'],[70,'#8fe6d6']]){g.lineWidth=w;g.strokeStyle=k;g.beginPath();for(const p of SISTERS)ring(g,p);g.stroke()}
  coast(g);for(const[w,k]of[[130,'rgba(95,178,207,.45)'],[84,'rgba(110,196,214,.6)'],[44,'#8ad3da']]){g.lineWidth=w;g.strokeStyle=k;g.stroke()}
  if(typeof SCAPE!=='undefined'){const at=[];for(let i=0;i<4000&&at.length<150;i++){const x=940+r()*560,y=1960+r()*740,q=cell(x,y),d=G.c[q];if(d>-20||d<-108||G.p[q]<34||Math.hypot(x-1300,y-1975)<112||at.some(o=>Math.hypot(o[0]-x,(o[1]-y)*1.4)<24))continue;at.push([x,y])}
    at.sort((a,b)=>a[1]-b[1]);for(const[x,y]of at)SCAPE.coral(g,x,y,7+r()*10,SCAPE.corals[r()*8|0],r()*4|0,r);for(let i=0;i<46;i++){const[x,y]=at[r()*at.length|0];SCAPE.fish(g,x+16,y+12,['#ffd447','#ff8a2e','#4aa8ff','#fff'][i%4],i%2?1:-1,.8)}}
  /* The ground's colours, blended where parts meet */
  const base=document.createElement('canvas');base.width=PKX;base.height=PKY;const b=base.getContext('2d'),im=b.createImageData(PKX,PKY),C=WORLDS.map(w=>w.all.ground.map(hexC)),sand=hexC('#ecd9a2'),mud=hexC('#9b9163'),stone=hexC('#98978c'),grass=hexC('#a6bf62'),isle=hexC('#93b95a');
  const tone=i=>{const w=G.r[i],k=C[w-1]||C[0],d=G.c[i],f=G.f[i];let q=k[0];
    if(w>5)q=mixC(sand,isle,Math.max(0,Math.min(1,(d-40)/34)));else if(w===3)q=mixC(sand,grass,Math.max(0,Math.min(1,(d-120)/60)));else{if(w===4)q=mixC(mud,q,Math.max(0,Math.min(1,(Math.min(f,d-10)-28)/50)));if(w===5&&d<70)q=mixC(stone,q,Math.max(0,(d-20)/50));if(d<30&&w!==4)q=mixC(w===5?stone:sand,q,Math.max(0,(d-12)/18))}
    return q};
  /* Each cell takes the average of what lies round it, so parts and shores fade into each other */
  const raw=Array.from({length:PKX*PKY},(_,i)=>tone(i));for(let y=0;y<PKY;y++)for(let x=0;x<PKX;x++){const q=[0,0,0];for(let j=-2;j<3;j++)for(let k=-2;k<3;k++){const c=raw[Math.max(0,Math.min(PKY-1,y+j))*PKX+Math.max(0,Math.min(PKX-1,x+k))];for(let i=0;i<3;i++)q[i]+=c[i]/25}im.data.set([...q,255],(y*PKX+x)*4)}
  b.putImageData(im,0,0);g.save();coast(g);g.clip();g.imageSmoothingQuality='high';g.drawImage(base,0,0,PKX*PC,PKY*PC);
  for(let i=0;i<260;i++){const x=r()*PW,y=r()*1900,w=regionAt(x,y),k=WORLDS[w-1].all.ground;if(w===3&&coastAt(x,y)>150||w>5)continue;g.globalAlpha=.4;pkOval(g,k[1+(i%2)],x,y,34+r()*52,14+r()*20)}g.globalAlpha=1;
  /* The hill of the forest, in steps */
  for(const[rx,ry,k]of[[330,215,'rgba(255,255,220,.09)'],[245,160,'rgba(255,255,220,.1)'],[165,100,'rgba(255,255,220,.12)']]){pkOval(g,'rgba(20,50,20,.13)',1120,262+ry*.12,rx+6,ry+7);pkOval(g,k,1120,250,rx,ry)}
  g.restore();coast(g);g.lineWidth=5;g.strokeStyle='rgba(120,95,55,.35)';g.stroke();
  /* Water: all banks first and then all water, so lakes and streams join up */
  const flow=(d,k)=>{for(const f of FRESH){trace(g,f.p,f.shut);g.strokeStyle=g.fillStyle=k;if(f.shut){g.fill();if(d>0){g.lineWidth=d*2;g.stroke()}}else{g.lineWidth=Math.max(2,(f.r+d)*2);g.stroke()}}};
  g.save();coast(g);g.clip();flow(9,'rgba(80,65,35,.22)');flow(6,'#b9ad8c');flow(1,'#3f8fb0');flow(-2,'#5fb2cf');g.restore();
  /* A rock face behind the quarry lake */
  for(let i=0;i<12;i++){const a=Math.PI*(1.03+i*.078),x=1197+Math.cos(a)*128,y=338+Math.sin(a)*62;box(g,'#6b6872',x-17,y-40-r()*14,36,48,8);box(g,'#96929d',x-14,y-38-r()*12,24,36,7);box(g,'rgba(255,255,255,.22)',x-11,y-34,7,20,4)}
  /* Paths, with a bridge wherever there is water below */
  for(const[w,k]of[[33,'#a89564'],[30,'#c0a672'],[24,'#dcc596']]){g.lineWidth=w;g.strokeStyle=k;for(const p of PATHS)if(!p.board){trace(g,p.p);g.stroke()}}
  for(const p of PATHS){let run=0,n=0;for(let i=1;i<p.p.length;i++){const[x,y]=p.p[i-1],[u,v]=p.p[i],l=Math.hypot(u-x,v-y),a=Math.atan2(v-y,u-x);for(;run<l;run+=8,n++){const k=run/l,X=x+(u-x)*k,Y=y+(v-y)*k;if(!p.board&&freshAt(X,Y)>7&&coastAt(X,Y)>-2||p.board&&PATHS.some(o=>!o.board&&away(o.p,X,Y)<15&&freshAt(X,Y)>7))continue;
        g.save();g.translate(X,Y);g.rotate(a);box(g,'rgba(40,30,10,.25)',-4,-15,9,34);box(g,n%2?'#b07f4f':'#a27244',-4,-16,7.4,32,1);box(g,'#7a5230',-4,-17,8.6,3.4);box(g,'#7a5230',-4,14,8.6,3.4);g.restore()}run-=l}}
  /* Water lilies on the lakes */
  for(const[x,y]of[[330,955],[362,972],[305,1000],[500,985],[525,1005],[430,1030],[1110,345],[1290,350]]){pkOval(g,'#3f7f3a',x,y+1.5,11,6);pkOval(g,'#69ab4a',x,y,11,5.6);pkOval(g,'#ffd9ea',x+4,y-3,4,3)}
  return c}
/* What grows and lies about, back to front: PROPS, beds round the bandstand and low plants wherever they touch nothing */
let pkBits=null,pkWild=null;
function pkScene(){if(pkBits)return pkBits;const r=dice(4711),L=pkBits=PROPS.map(([n,x,y])=>[x,y,n]),near=[];
  const put=(n,x,y,d)=>{if(near.some(q=>Math.hypot(q[0]-x,(q[1]-y)*1.5)<d)||!clearOf(n,x,y)||FIXED.some(q=>meets(n,x,y,...q,4)))return;near.push([x,y]);L.push([x,y,n])};
  for(let i=0;i<16;i++){const a=i/16*6.283;put('bed',690+Math.cos(a)*98,775+Math.sin(a)*52,20)}
  for(let i=0;i<14000&&L.length<900;i++){const x=r()*PW,y=r()*PH,w=regionAt(x,y),q=cell(x,y),d=grid().c[q],f=grid().f[q];if(d<16||f<8)continue;
    if(f<26&&w!==3&&r()<.6){put(r()<.7?'reed':w===5?'fern':'tuft',x,y,17);continue}
    const K=w>5&&d<60?['shell','vine','shell','tuft','stones']:w===3&&d>150?['bush','tuft','vine','bloom','tuft']:PKWILD[w-1];put(K[r()*K.length|0],x,y,w===5?31:w===3&&d<150||w>5&&d<60?52:37)}
  return L.sort((a,b)=>a[1]-b[1])}
/* The island with the scenery that is left once the player's own things stand there, painted again when those change */
let pkLeft='';
function pkGrow(){const mine=placed(),key=mine.join();if(pkWild&&pkWild.key===key)return pkWild;
  const box=mine.map(q=>[Object.hasOwn(FEATS,q[0])?[84,42,42]:[15,9,8],q[1],q[2]]),left=pkScene().filter(([x,y,n])=>!box.some(b=>meets(n,x,y,...b))),same=left.join();
  if(pkWild&&same===pkLeft){pkWild.key=key;return pkWild}   // nothing in the way of what was placed
  const c=pkWild||document.createElement('canvas');pkLeft=same;c.key=key;c.width=PW*PB;c.height=PH*PB;const g=c.getContext('2d');g.drawImage(pkPaint(),0,0);g.scale(PB,PB);g.lineJoin=g.lineCap='round';pkWild=c;
  for(const[x,y,n]of left){const w=regionAt(x,y);g.save();g.translate(x,y);const r=dice(1+(x*37+y*101|0));r();r();if(PKB[n])PKB[n](g,r,n==='bush'?DARK[w-1]:undefined);else(LAY[n]||SCAPE.props[n.slice(2)])(g,r);g.restore()}
  return c}

/* The clouds over the parts still closed, painted again whenever one opens */
let pkMist=null;
function pkClouds(shut){const key=shut.join();if(pkMist&&pkMist.key===key)return pkMist;const c=document.createElement('canvas'),S=.5,r=dice(99),G=grid();c.width=PW*S;c.height=PH*S;c.key=key;const g=c.getContext('2d');g.scale(S,S);const puffs=[];
  const far=(x,y)=>{for(let a=0;a<6.28;a+=.785)if(!shut.includes(regionAt(x+Math.cos(a)*48,y+Math.sin(a)*48)))return false;return true};
  for(let y=20;y<PH;y+=34)for(let x=20;x<PW;x+=40){const u=x+(r()-.5)*24,v=y+(r()-.5)*20,i=cell(u,v);if(G.c[i]>(v>1902?-125:-70)&&shut.includes(regionAt(u,v))&&far(u,v))puffs.push([u,v,38+r()*18])}
  for(const[k,dy,z]of[['rgba(40,60,90,.2)',16,1.08],['#b9c7da',7,1.04],['#dfe8f1',0,1],['#f5f8fb',-9,.72]])for(const[x,y,q]of puffs)pkOval(g,k,x,y+dy,q*z,q*z*.72);
  /* Soft folds, so that a screen full of cloud isn't blank */
  for(const[x,y,q]of puffs)if(r()<.3){pkOval(g,'#cfdbe8',x,y+6,q*.95,q*.6);pkOval(g,'#e6edf4',x,y+1,q*.95,q*.58);pkOval(g,'#fbfdfe',x-3,y-6,q*.8,q*.44)}
  return pkMist=c}

/* What the player placed that lies on the ground. Each kind in layers, so neighbours run together. */
const wavy=(g,x,y,rx,ry,s)=>{g.beginPath();for(let i=0;i<=24;i++){const a=i/24*6.2832,k=1+.09*Math.sin(a*3+s)+.05*Math.sin(a*5+s*2);g.lineTo(x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k)}g.closePath()};
const LAND={pond:[[84,41,'rgba(80,65,35,.2)',3],[80,38,'#b9ad8c',0],[73,33,'#3f8fb0',0],[70,30,'#5fb2cf',-2]],beach:[[86,42,'#c9ac6c',4],[82,39,'#efdca6',0],[64,24,'#d9c68c',-5],[60,21,'#5fb8d2',-6]],mud:[[82,40,'rgba(70,60,35,.3)',3],[78,37,'#8f8660',0],[70,31,'#a39a6e',-2]],rocks:[[76,34,'rgba(60,45,20,.2)',5]],reef:[[84,41,'rgba(80,65,35,.2)',4],[80,38,'#e6d3a0',0],[72,32,'#52c6cc',0],[60,24,'#86e2d6',-1]],flowers:[[80,39,'#5c8a3a',0],[74,34,'#76a84a',-1]],thicket:[[82,40,'#355f35',0],[76,35,'#47773d',-2]]};
const pkTops=new Map();
/* The things on one habitat, as a picture of its own: three versions of each */
function pkTop(f,v){const key=f+v;let c=pkTops.get(key);if(c)return c;c=document.createElement('canvas');c.width=400;c.height=260;const g=c.getContext('2d'),r=dice(v*7919+f.length*313+17);g.scale(2,2);g.translate(100,80);
  const some=(n,L,rx=62,ry=26)=>{const q=[];for(let i=0;i<90&&q.length<n;i++){const a=r()*6.283,k=Math.sqrt(r()),x=Math.cos(a)*rx*k,y=Math.sin(a)*ry*k;if(q.every(o=>Math.hypot(o[0]-x,(o[1]-y)*2)>19))q.push([x,y,L[q.length%L.length]])}q.sort((a,b)=>a[1]-b[1]);for(const[x,y,n]of q){g.save();g.translate(x,y);if(PKB[n])PKB[n](g,r,n==='bush'?DARK[4]:undefined);else LAY[n](g,r);g.restore()}};
  if(f==='flowers'){some(14,['bed','bloom','bed'])}else if(f==='thicket')some(17,['fern','leaf','bush','fern','shroom','leaf']);else if(f==='mud')some(10,['roots','puddle','shell','roots','puddle']);
  else if(f==='rocks'){for(const[a,b,z]of[[-42,2,27],[2,-10,37],[42,4,25],[16,16,17],[-16,17,13]]){const q=z*(.9+r()*.2);pkOval(g,'#6e6a72',a,b,q,q*.72);pkOval(g,'#9a96a0',a-1,b-3,q*.9,q*.6);pkOval(g,'#c4c0c8',a-q*.3,b-q*.3,q*.35,q*.2,-.3)}some(4,['fern','tuft'],70,28)}
  else if(f==='pond'){for(let i=0;i<9;i++){const a=i/9*6.283+r()*.4;g.save();g.translate(Math.cos(a)*75,Math.sin(a)*35);PKB[['reed','stones','tuft'][i%3]](g,r);g.restore()}for(let i=0;i<3;i++){const x=-34+i*32+r()*8,y=-8+r()*18;pkOval(g,'#3f7f3a',x,y+1.5,11,6);pkOval(g,'#69ab4a',x,y,11,5.6);if(i%2)pkOval(g,'#ffd9ea',x+3,y-3,4,3)}}
  else if(f==='reef'&&typeof SCAPE!=='undefined'){const q=[];for(let i=0;i<90&&q.length<11;i++){const a=r()*6.283,k=Math.sqrt(r()),x=Math.cos(a)*56*k,y=Math.sin(a)*22*k;if(q.every(o=>Math.hypot(o[0]-x,(o[1]-y)*1.7)>19))q.push([x,y])}q.sort((a,b)=>a[1]-b[1]);for(const[x,y]of q)SCAPE.coral(g,x,y,8+r()*6,SCAPE.corals[r()*8|0],r()*4|0,r);SCAPE.fish(g,8,6,'#ffd447',1,.8);SCAPE.fish(g,-26,-4,'#ff8a2e',-1,.7)}
  else if(f==='beach'){for(let i=0;i<5;i++){g.save();g.translate(-62+i*31,26+r()*6);PKB.shell(g,r);g.restore()}g.save();g.translate(56,19);PKB.vine(g,r);g.restore()}
  pkTops.set(key,c);return c}
function pkGround(g,list,t){for(const f in LAND){const at=list.filter(q=>q[0]===f);if(!at.length)continue;
    for(const[rx,ry,k,dy]of LAND[f])for(const[,x,y]of at){g.fillStyle=k;wavy(g,x,y+dy,rx,ry,x*.7+y);g.fill()}
    for(const[,x,y]of at)g.drawImage(pkTop(f,(x*7+y)%3),x-100,y-80,200,130);
    if(f==='pond'||f==='beach'||f==='reef')for(const[,x,y]of at)pkGlint(g,x,y-4,t)}}
function pkGlint(g,x,y,t){g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=2.2;g.lineCap='round';g.beginPath();for(const[a,b,l]of[[-26,-7,10],[18,4,13]]){const o=Math.sin(t/900+a+x)*3;g.moveTo(x+a-l+o,y+b);g.quadraticCurveTo(x+a+o,y+b-3.5,x+a+l+o,y+b)}g.stroke()}
/* How big a picture is drawn: trees fit 190 units high, animals stay readable but within 80 wide */
const pkTreeZ=a=>{const q=ART[a][0];return Math.min(1,380/q[3],320/q[2])},pkZ=a=>{const q=ART[a][0];return Math.max(.1,Math.min(1,160/q[2],140/q[3]))};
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
    for(let i=0;i<8;i++){const a=Math.random()*6.283,r=Math.sqrt(Math.random()),x=o.hx+Math.cos(a)*rx*r,y=o.hy+Math.sin(a)*ry*r;let ok=o.small||x>30&&x<PW-30&&openAt(x,y);if(ok&&!o.small&&!fly)for(let q=1;q<=6&&ok;q++){const u=o.x+(x-o.x)*q/6,v=o.y+(y-o.y)*q/6;if(wetAt(u,v)!==o.swim||solid(u,v)&&!solid(o.x,o.y))ok=false}if(ok){o.tx=x;o.ty=y;break}}return}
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
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#3f98bd';g.fillRect(0,0,c.width,c.height);g.setTransform(dpr*s,0,0,dpr*s,dpr*ox,dpr*oy);
  /* 'high' takes three times as long for a picture this big, and only shows when it's made much smaller */
  g.imageSmoothingQuality=dpr*s<PB*.7?'medium':'low';
  g.drawImage(pkGrow(),0,0,PW,PH);
  g.imageSmoothingQuality='medium';
  /* Moving water: foam along the coast, glints on lakes and streams */
  pkFoam||=(()=>{const p=[];let run=null;for(const L of LANDS){run=null;for(const q of[...L,L[0]])if(freshAt(...q)>14){if(!run)p.push(run=[]);run.push(q)}else run=null}return p})();
  g.lineJoin=g.lineCap='round';for(const[o,w]of[[0,5],[Math.PI,3]]){const k=(Math.sin(t/1500+o)+1)/2;g.globalAlpha=.25+.5*k;g.strokeStyle='#f4fbff';g.lineWidth=w+3*k;for(const p of pkFoam){trace(g,p);g.stroke()}}g.globalAlpha=1;
  pkGlints||=pools().flatMap(p=>(p.water||[]).filter((_,i)=>i%4===1));for(const[x,y]of pkGlints)if(seen(x,y,30))pkGlint(g,x,y,t);
  const mine=placed().filter(q=>!pkCarry||q!==pkCarry.old);pkGround(g,mine.filter(q=>Object.hasOwn(FEATS,q[0])),t);
  const due=pkBuild?[]:paying();godMove(dt);
  if(pkSel&&mine.includes(pkSel)){const f=Object.hasOwn(FEATS,pkSel[0]);g.setLineDash([9,7]);g.lineDashOffset=-t/40;g.lineWidth=4;g.strokeStyle='#ffc93c';g.beginPath();g.ellipse(pkSel[1],pkSel[2],f?90:44,f?46:23,0,0,7);g.stroke();g.setLineDash([])}
  const items=[],tree=(q,k,a=1)=>{const[n,x,y]=q;g.globalAlpha=a;pkOval(g,'rgba(40,40,10,.25)',x,y,PLANT[k].r*1.5,PLANT[k].r*.7);pkPic(g,n,x,y,0,1,pkTreeZ(n),calmP()?0:Math.sin(t/620+x)*.016);g.globalAlpha=1};
  for(const q of mine){const k=treeAt(q[0]);if(k>=0&&seen(q[1],q[2],130))items.push([q[2],()=>tree(q,k),q[0]])}
  for(const[w,n,x,y]of SIGHTS)if(reached(w)&&seen(x,y,130))items.push([y,()=>{if(PKB[n]){g.save();g.translate(x,y);PKB[n](g);g.restore()}else if(n.startsWith('s_')){g.save();g.translate(x,y);(n==='s_ferry'?SCAPE.craft.ferry:n==='s_look'?SCAPE.props.tower:SCAPE.props[n.slice(2)])(g);g.restore()}else pkPic(g,n,x,y,0,1,n.startsWith('d_')?1.5:1)},n]);
  for(const o of pkActors){pkMove(o,dt);if(!seen(o.x,o.y,70)){o.top=undefined;continue}items.push([o.y,()=>{const P=PLANT[o.k],walk=o.wait<=0,up=P.fly&&walk?P.fly*.9+Math.sin(t/160+o.j)*2:0,z=pkZ(o.a),f=walk?(P.fly?7:2+Math.floor(t/85+o.j*3)%4):Math.sin(t/700+o.j*2)>.55?1:0,bob=o.swim?Math.sin(t/500+o.j)*1.2:0;
    if(o.swim){g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2;g.beginPath();g.ellipse(o.x,o.y+1,(20+Math.sin(t/400+o.j)*3)*z,7*z,0,0,7);g.stroke()}else pkOval(g,'rgba(40,40,10,'+(o.ghost?.12:.25)+')',o.x,o.y,13*z,6*z);
    if(o.ghost)pkDark(g,o.a,o.x,o.y-up,f,o.m,z);else pkPic(g,o.a,o.x,o.y-up+bob,f,o.m,z,0,o.swim?.14:0);o.top=o.y-up-ART[o.a][0][5]/2*z},o.a])}
  if(pkGod)items.push([pkGod.y,()=>godDraw(g,t),PLANT[pkGod.k].a]);
  /* One thing that can't be drawn is left out and named once. It must not take everything after it along: that left an island without animals or clouds. */
  items.sort((a,b)=>a[0]-b[0]);for(const[,f,n]of items){if(pkBad.has(n))continue;try{f()}catch(e){pkBad.add(n);console.warn(n,e);g.setTransform(dpr*s,0,0,dpr*s,dpr*ox,dpr*oy);g.globalAlpha=1;g.globalCompositeOperation='source-over';toast((PLANT[kOf(n)]?.n||'Something')+' can\'t be drawn right now ('+(e.name||'error')+').',4000)}}
  /* On top of everything, so nothing hides them: what can be collected */
  if(!pkBuild){for(const q of due){const[x,y]=dropAt(q[1],q[2],treeAt(q[0]));pkSeed(g,x,y+Math.sin(t/400+x)*2,Math.max(1.3,.62/s))}
    if(pkGod&&godDue())pkPic(g,'d_gift',pkGod.x,pkGod.top-4+Math.sin(t/300)*4,0,1,Math.max(2.2,1.1/s));
    for(const o of pkActors)if(!o.ghost&&!o.home&&G.vis[o.j]&&!G.vis[o.j][3]&&o.top!==undefined)pkPic(g,'d_gift',o.x,o.top-6+Math.sin(t/300+o.j)*3,0,1,Math.max(1.3,.75/s))}
  const shut=PLACES.filter(w=>!reached(w)),fade=pkFade?Math.max(0,1-(t-pkFade.t)/1800):0,veil=(q,a)=>{g.globalAlpha=a;g.drawImage(q,calmP()?0:Math.sin(t/4000)*7,calmP()?0:Math.cos(t/5200)*4,PW,PH);g.globalAlpha=1};
  if(pkFade&&!fade)pkFade=null;if(shut.length)veil(pkClouds(shut),1);if(pkFade)veil(pkFade.c,fade);
  /* Names. With the whole island in view they stay inside the picture, clear of the button and of each other. */
  const far=s<.42,tags=[];g.textAlign='center';
  for(const w of [...PLACES].sort((a,b)=>REGIONS[a-1].at[1]-REGIONS[b-1].at[1])){const no=shut.includes(w);if(!no&&!far)continue;let[x,y]=REGIONS[w-1].at;const z=no?Math.max(1,.62/s):.62/s;
    if(far){g.font='400 17px "Lilita One",sans-serif';const hw=(no?122:g.measureText(WORLDS[w-1].n).width/2+4)*z*s,up=(no?34:17)*z*s,dn=(no?28:7)*z*s,btn=$('pkZ');let X=ox+x*s,Y=oy+y*s;X=Math.max(hw+4,Math.min(W0-hw-4,X));
      if(X+hw>W0-btn.offsetWidth-14)Y=Math.max(Y,btn.offsetHeight+18+up);for(const q of tags)if(Math.abs(q.X-X)<q.hw+hw+4&&Y-up<q.b+3)Y=q.b+3+up;tags.push({X,hw,b:Y+dn});x=(X-ox)/s;y=(Y-oy)/s}
    g.save();g.translate(x,y);g.scale(z,z);if(no){g.fillStyle='rgba(43,34,51,.88)';g.beginPath();g.roundRect(-122,-34,244,62,14);g.fill();say(g,WORLDS[w-1].n,0,-7,20,'#fff6df',226);g.font='800 15px Nunito,sans-serif';g.fillStyle='#ffd76a';g.fillText('Clear World '+(w-1)+' to open',0,16)}
    else{g.font='400 17px "Lilita One",sans-serif';g.lineWidth=5;g.lineJoin='round';g.strokeStyle='#2b2233';g.strokeText(WORLDS[w-1].n,0,0);g.fillStyle='#fff6df';g.fillText(WORLDS[w-1].n,0,0)}g.restore()}
  if(pkCarry&&pkCarry.x!==undefined){const{what,x,y,fit}=pkCarry,f=Object.hasOwn(FEATS,what),k=f?-1:kOf(what),q=fit||[x,y];g.lineWidth=5;g.strokeStyle=fit?'#fff6df':'#e8503a';g.fillStyle=fit?'rgba(255,246,223,.35)':'rgba(232,80,58,.3)';g.beginPath();g.ellipse(q[0],q[1],f?86:42,f?44:22,0,0,7);g.fill();g.stroke();
    g.globalAlpha=.85;if(f)pkGround(g,[[what,...q]],t);else tree([what,...q],k,.9);g.globalAlpha=1}
  if(pkMark){const{o,n,t:t0}=pkMark,u=Math.max(1,.8/s);if(t-t0>3500||!pkActors.includes(o)&&o!==pkGod)pkMark=null;else{g.save();g.translate(o.x,(o.top??o.y-40)-10);g.scale(u,u);g.textAlign='center';g.lineJoin='round';g.font='400 19px "Lilita One",sans-serif';g.lineWidth=5;g.strokeStyle='#2b2233';g.strokeText(n,0,0);g.fillStyle='#ffc93c';g.fillText(n,0,0);g.restore()}}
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
const pkFull=what=>!Object.hasOwn(FEATS,what)||used(true)<most()?'':'You have placed all '+most()+' habitats this island has room for.';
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
    for(const q of paying()){const k=treeAt(q[0]),[a,b]=dropAt(q[1],q[2],k);if(near(a,b-14,24)){G.fell.push(q[0]);return pkPay(giftOf(k),a,b-30)}}
    if(pkGod&&(Math.abs(x-pkGod.x)<48&&y>pkGod.top&&y<pkGod.y+10||godDue()&&near(pkGod.x,pkGod.top-24,40))){const n=godTake();if(n){pkPay(n,pkGod.x,pkGod.top);queueAuto()}
      toast(n?PLANT[pkGod.k].n+' brings you '+GODGIFT+' pulls!':PLANT[pkGod.k].n+' brings the next '+GODGIFT+' pulls on Monday.',3200);return}
    for(const o of[...pkActors].sort((a,b)=>!!a.home-!!b.home))if(o.top!==undefined&&(near(o.x,(o.y+o.top)/2,30)||!o.home&&!o.ghost&&near(o.x,o.top-16,26))){const P=PLANT[o.k],v=G.vis[o.j];
      if(o.ghost)return pop('<h2>A shadow passed by</h2><p>An animal you don\'t have yet came through: a '+TIERS[P.tier].n+' from the '+famOf(P)+' family. Lures could bring one.</p>',[['Nice']]);
      if(!o.home&&v&&!v[3]){v[3]=1;pkPay(giftOf(o.k),o.x,o.top-20)}else toast(P.n+' likes '+habOf(P).map(h=>LIKES[h]).join(' and ')+'.',2600);return}}
  const q=pkHit(x,y);if(!q){if(pkSel){pkSel=null;pkShelf()}else if(!openAt(x,y)&&coastAt(x,y)>0)toast('Clear World '+(regionAt(x,y)-1)+' to open '+WORLDS[regionAt(x,y)-1].n+'.');return}
  pkSel=q;pkBuild=true;pkShelf()}
function pkAll(){const G=save.park;let n=0;for(const v of G.vis){const k=kOf(v[0]);if(!v[3]&&k>=0){v[3]=1;n+=giftOf(k)}}
  for(const q of paying()){G.fell.push(q[0]);n+=giftOf(treeAt(q[0]))}
  const god=godTake();n+=god;if(god){toast(PLANT[godK()].n+' brought '+GODGIFT+' pulls!',3200);queueAuto()}if(n)pkPay(n,pkCam.x,pkCam.y);else keep()}
/* Plants every tree still waiting, best first, where there is most room: at home in its own world's part if that is open. Then one of each habitat still missing. */
function pkFill(){const G=save.park,was=G.put.map(q=>[...q]),open=parks(),cells=open.map(w=>{const o=[],q=grid();for(let i=0;i<PKX*PKY;i++)if(q.r[i]===w&&q.c[i]>20)o.push([(i%PKX+.5)*PC,(Math.floor(i/PKX)+.5)*PC]);return o});
  const near=grid(),suits={beach:i=>near.c[i]<110,mud:i=>near.f[i]<90||near.c[i]<90,reef:i=>near.c[i]<120};   // where these look at home
  const drop=(what,w)=>{const L=cells[open.indexOf(w)],now=placed();let best=null,top=0;for(let i=0,n=0;i<400&&n<26;i++){const[x,y]=any(L);if(!pkFree(what,x,y)||suits[what]&&!suits[what](cell(x,y)))continue;n++;const d=Math.min(230,...now.map(q=>Math.hypot(q[1]-x,(q[2]-y)*1.4)))+Math.random()*25;if(d>top){top=d;best=[Math.round(x),Math.round(y)]}}
    if(!best)for(const[x,y]of L)if((!suits[what]||suits[what](cell(x,y)))&&pkFree(what,Math.round(x),Math.round(y))){best=[Math.round(x),Math.round(y)];break}if(best)pkPut(what,...best);return!!best};
  let i=0,n=0;const waiting=PLANT.map((_,k)=>k).filter(k=>owned(k)&&plants(PLANT[k])&&!placed().some(q=>q[0]===PLANT[k].a)).sort((a,b)=>giftOf(b)-giftOf(a));
  for(const k of waiting){const P=PLANT[k],w=P.world&&open.includes(P.world)?P.world:open[i++%open.length];if(drop(P.a,w)||open.some(w=>drop(P.a,w)))n++}
  const home={pond:1,flowers:1,rocks:5,thicket:5,beach:3,mud:4,reef:7};for(const f in FEATS)if(!pkFull(f)&&!placed().some(q=>q[0]===f)){const w=open.includes(home[f])?home[f]:any(open);if(drop(f,w)||open.some(w=>drop(f,w)))n++}
  if(!n)return toast(waiting.length?'No room is left for more.':'Everything you have is already planted.');pkBack=was;pkSel=null;sound('plant',0,.8);keep();pkCast();pkShelf();pkGo(...pkMid(),pkCam.fit);toast(n+' placed. Undo puts it back as it was.',3000)}
/* The middle of what is open */
const pkMid=()=>{const a=parks().map(w=>REGIONS[w-1].at);return[0,1].map(i=>a.reduce((t,q)=>t+q[i],0)/a.length)};

function pkSay(){const m=$('pkMsg');if(!m)return;const G=save.park,left=pkWaiting(),vis=G.vis.length;
  m.textContent=pkBuild?pkSel?'Drag it to move it.':pkTab==='zoo'?'Everyone who lives here. Tap one to find it.':'Drag onto the map, or tap to place. Tap something planted to move it.':!used(false)?'Tap Build to plant trees. They give Seeds every day.':(godDue()?'The Ketapang has '+GODGIFT+' pulls for you. ':'')+(vis?vis+(vis>1?' visitors':' visitor')+' with gifts today. ':'')+(left?left+' to collect.':'All collected.');$('pkAll').disabled=!left}
/* The row under the map: what can be placed, or what is chosen */
function pkShelf(){const el=$('pkShelf');if(!el)return;el.hidden=!pkBuild;$('pkB').textContent=pkBuild?'Done building':'Build';$('pkB').setAttribute('aria-pressed',pkBuild);$('pkAll').hidden=pkBuild;$('pkFill').hidden=!pkBuild;$('mK').hidden=pkBuild;$('pkFill').textContent=pkBack?'Undo':'Plant for me';pkSay();if(!pkBuild){pkSel=null;return}
  const f=pkTab==='feat',zoo=pkTab==='zoo',pay=new Set(placed().filter(q=>treeAt(q[0])>=0).sort((a,b)=>giftOf(treeAt(b[0]))-giftOf(treeAt(a[0]))).slice(0,payers()).map(q=>q[0])),beasts=PLANT.map((_,k)=>k).filter(k=>owned(k)&&(sideOf(PLANT[k])==='lures'||PLANT[k].pet==='god')).sort((a,b)=>(PLANT[b].pet==='god')-(PLANT[a].pet==='god')),there=new Set(placed().map(q=>q[0])),who=h=>Object.keys(HAB).filter(n=>HAB[n].includes(h)).sort((a,b)=>HAB[a].indexOf(h)-HAB[b].indexOf(h)).map(n=>n.toLowerCase());
  const trees=PLANT.map((_,k)=>k).filter(k=>owned(k)&&plants(PLANT[k])).sort((a,b)=>there.has(PLANT[a].a)-there.has(PLANT[b].a)||giftOf(b)-giftOf(a)),was=$('pkRow')?.dataset.tab===pkTab?$('pkRow').scrollLeft:0;
  const k=pkSel?treeAt(pkSel[0]):-1;
  el.innerHTML=(pkSel?'<div class="pkOne"><b>'+(k>=0?PLANT[k].n:FEATS[pkSel[0]])+'</b><small>'+(k>=0?pay.has(pkSel[0])?'+'+giftOf(k)+' Seeds a day':'On show. Your best '+payers()+' trees give Seeds':'For '+who(pkSel[0]).slice(0,4).join(', '))+'</small><button class="pickb" id="pkOff">Put away</button></div>':
    '<div class="chips" role="group"><button data-t="tree" aria-pressed="'+!(f||zoo)+'">Trees '+used(false)+'/'+trees.length+'</button><button data-t="feat" aria-pressed="'+f+'">Habitats '+used(true)+'/'+most()+'</button><button data-t="zoo" aria-pressed="'+zoo+'">Animals '+beasts.length+'</button></div>')+
    '<div id="pkRow" data-tab="'+pkTab+'">'+(f?Object.entries(FEATS).map(([h,n])=>'<button data-a="'+h+'"><span class="feat '+h+'"></span>'+n+'<small>'+who(h).slice(0,2).join(', ')+'</small></button>').join(''):
      zoo?beasts.map(k=>{const P=PLANT[k];return'<button data-a="'+P.a+'" '+tint(P)+'>'+img(k)+P.n+'<small>'+(P.pet!=='god'&&tripOf(P.a)?'On an errand':'Find it')+'</small></button>'}).join(''):
      trees.map(k=>{const P=PLANT[k];return'<button data-a="'+P.a+'" class="'+(there.has(P.a)?'set':'')+'" '+tint(P)+'>'+img(k)+P.n+'<small>'+(there.has(P.a)?pay.has(P.a)?'Planted':'On show':'+'+giftOf(k)+' a day')+'</small></button>'}).join(''))+'</div>';
  $('pkRow').scrollLeft=was;if($('pkOff'))$('pkOff').onclick=()=>{save.park.put=save.park.put.filter(q=>q!==pkSel);pkSel=null;pkBack=null;keep();pkCast();pkShelf()};
  const ch=el.querySelector('.chips');if(ch)ch.onclick=e=>{const b=e.target.closest('button');if(b){pkTab=b.dataset.t;pkShelf()}};
  /* Sideways scrolls the row, upwards takes something out of it. A tap puts it down in the middle of the view. */
  $('pkRow').onpointerdown=e=>{const b=e.target.closest('button');if(!b||e.button)return;if(pkTab==='zoo')return;const a=b.dataset.a,x=e.clientX,y=e.clientY,id=e.pointerId;let on=false,off=false;
    const move=e=>{if(e.pointerId!==id)return;const dx=e.clientX-x,dy=e.clientY-y;if(!on&&!off&&Math.hypot(dx,dy)>8){if(e.pointerType==='mouse'||-dy>Math.abs(dx)*.7){const no=!there.has(a)&&pkFull(a);if(no){toast(no,2600);off=true}else{on=true;pkSel=null;pkLift(a,save.park.put.find(q=>q[0]===a&&!Object.hasOwn(FEATS,a)&&there.has(a)),e)}}else off=true}
      if(on&&pkCarry){[pkCarry.px,pkCarry.py]=pkXY(e);pkAim()}};
    const end=e=>{if(e.pointerId!==id)return;removeEventListener('pointermove',move);removeEventListener('pointerup',end);removeEventListener('pointercancel',end);if(on){pkEat=now();if(e.type==='pointerup')pkLand();else pkCarry=null}else if(off)pkEat=now()};
    addEventListener('pointermove',move);addEventListener('pointerup',end);addEventListener('pointercancel',end)};
  $('pkRow').onclick=e=>{const b=e.target.closest('button');if(!b||now()-pkEat<250)return;const a=b.dataset.a;if(zoo)return pkFind(a);if(there.has(a)&&!Object.hasOwn(FEATS,a)){pkSel=placed().find(q=>q[0]===a);pkGo(pkSel[1],pkSel[2]-40);return pkShelf()}
    const no=pkFull(a);if(no)return toast(no,2600);const c=pkCam,q=pkFit(a,c.x,c.y+30,null,Math.max(300,Math.max(c.w,c.h)/c.z))||pkFit(a,...REGIONS[parks()[0]-1].at,null,900);if(!q)return toast('No room left near here.');
    pkSel=pkPut(a,...q);pkBack=null;sound('plant',0,.7);keep();pkCast();if(Math.abs(q[0]-c.x)>c.w/2/c.z-50||Math.abs(q[1]-c.y)>c.h/2/c.z-90)pkGo(...q);pkShelf()}}
/* Takes the view to an animal and shows its name there */
function pkFind(a){const k=kOf(a),o=PLANT[k].pet==='god'?pkGod:pkActors.find(o=>o.a===a&&!o.ghost);if(!o)return toast(PLANT[k].n+(tripOf(a)?' is out on an errand.':' is not about right now.'),2600);
  pkGo(o.x,o.y-(PLANT[k].pet?90:20),Math.max(pkCam.z,.9));pkMark={o,n:PLANT[k].n,t:now()}}
let pkMark=null;
const pkBad=new Set();   // what couldn't be drawn since the park was opened
let pkEat=0;   // when a drag out of the row ended, so that the click it leaves behind does nothing
/* What the player placed before the island's own things moved, and now stands on one of them, moves to the nearest free ground */
function pkTidy(){let n=0;
  /* Pages from before the islands in the south know no place below 1900, and put whatever stood there on that line */
  for(const q of placed())if(q[2]===1900){q[2]=2230;n++}
  for(const q of placed())if(!pkFree(q[0],q[1],q[2],q)){const to=pkFit(q[0],q[1],q[2],q,260);if(to){q[1]=to[0];q[2]=to[1];n++}}if(n)keep()}
function park(){pkBad.clear();pkTidy();parkDay();pkBuild=false;pkSel=pkCarry=pkBack=null;pkV.clear();const G=save.park,n=parks().length;
  show('park','<div class="card parkc" id="team"><h2><span>Park</span></h2>'+purse()+'<div id="pkBox"><canvas id="pk" aria-label="The park: an island with your trees and animals"></canvas><button id="pkZ">Whole map</button></div><p id="pkMsg" role="status"></p><div id="pkShelf" hidden></div></div><div class="row3"><button class="small" id="pkAll">Collect all</button><button class="small" id="pkFill" hidden></button><button class="small" id="pkB">Build</button><button class="small" id="mK">Done</button></div>');
  $('veil').firstChild.classList.add('wide','parkp');const c=$('pk');c.onpointerdown=pkDown;c.onpointermove=pkDrag;c.onpointerup=c.onpointercancel=pkUp;c.onwheel=pkWheel;
  $('mK').onclick=hub;$('pkAll').onclick=pkAll;$('pkB').onclick=()=>{pkBuild=!pkBuild;pkBack=null;pkShelf()};
  $('pkFill').onclick=()=>{if(!pkBack)return pkFill();G.put=pkBack;pkBack=null;pkSel=null;keep();pkCast();pkShelf()};
  $('pkZ').onclick=()=>{const z=Math.max(pkCam.fit,Math.sqrt(pkCam.w*pkCam.h)/800);if(pkCam.z<pkCam.fit*1.15)pkGo(...pkMid(),z);else pkGo(PW/2,PH/2,pkCam.fit)};
  /* A part that has opened since the last look: its clouds lift */
  if(n>G.open){if(G.open){const w=parks().find(w=>w>G.open)||n;pkFade={c:pkClouds(PLACES.filter(q=>q>G.open)),t:now()+500};pkMist=null;Object.assign(pkCam,{x:REGIONS[w-1].at[0],y:REGIONS[w-1].at[1]});toast(WORLDS[w-1].n+' has joined your island!',3500)}G.open=n;keep()}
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
