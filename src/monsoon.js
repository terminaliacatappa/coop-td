/* ---------- Monsoon: the endless run ----------
   A run has no last wave. It goes in legs of five waves: the fifth is led by minibosses or bosses and has to be cleared before anything else comes, and then
   every player picks one of three boons for their own units. Each leg brings humans from another place, every ten waves the weather turns, and roads open
   as the run goes on. Health grows faster than boons can keep up with, so every run ends.
   RUNS     the maps, in the form of a stage. They are no part of STAGES: a map's number is RUN0 + its place here, counted from 1, so the campaign's count
            stays what it is. `opens` is the wave each way opens on (roads are kept free from the start, as in Worlds 4 and 5). Add new maps at the end.
   S.run    what a run has besides the usual game: seed (settles crowds and weather), boons (per player, id -> level), offers (per player, a list of draws still
            to pick from), rolls (redraws left), draft (the last wave that dealt boons), wait (the next wave waits for picks), hold (seconds it still waits),
            wind (1 while Second wind is unused). Plain data only: it goes to guests as it is, and along in a host hand-over.
   Nothing outside this file knows a boon by name. The simulation asks runDmg(), runQuick(), runReach(), runCost(), runGold(), runHit() and runPay(). */
const RUN0=900,RUN_START=400,RUN_FROM=5,RUN_LEG=5,RUN_HOLD=45,RUN_HARD=[1,2.1,3.2,4.3],RUN_MOST=52;
const RUNS=[
  {n:'Marina Barrage',area:'park',hp:1,song:'world4',ground:['#86b566','#93c272','#7ba95c','#699750','#b4d98c','#557f42'],lay:{mat:6,bench:5,hop:1},   // three bridges over the reservoir
   cast:['auntie','jogger','picnicker','cyclist','uncle','blower'],
   lane:[{or:[
     [[-40,1480],[820,1480,90],[820,1230,90],[200,1230,90],[200,620,110],[500,620,80],[500,420,80],[200,420,60],[200,270,60],[520,270]],
     [[-40,1480],[820,1480,90],[820,620,110],[500,620,80],[500,420,80],[200,420,60],[200,270,60],[520,270]],
     [[1040,1060],[500,1060,80],[500,420,80],[200,420,60],[200,270,60],[520,270]]]}],
   opens:[1,11,21],closures:[{wave:11,line:[[820,1080],[820,720]]},{wave:21,line:[[960,1060],[600,1060]]}],
   home:[575,258],site:[52,1452],site2:[948,1032],off:[['river',0,790,1000,930]]},
  {n:'Pulau Ubin Quarry',area:'park',hp:.98,song:'world5',from:'b_jetty',ground:['#a9a673','#b6b380','#9c9966','#837f50','#cfcc9c','#6a673f'],lay:{bench:4,mat:3},   // either way round the lake, later straight across
   cast:['tourist','jogger','picnicker','cyclist','trailbike','blower'],
   lane:[{or:[
     [[-40,1500],[500,1500],[500,1280],[150,1280,170],[150,400,170],[850,400,170],[850,1280,170],[150,1280,170],[150,400,170],[500,400],[500,270],[240,270]],
     [[-40,1500],[500,1500],[500,1280],[850,1280,170],[850,400,170],[150,400,170],[150,1280,170],[850,1280,170],[850,400,170],[500,400],[500,270],[240,270]],
     [[-40,1500],[500,1500],[500,840,60],[150,840,60],[150,400,170],[500,400],[500,270],[240,270]]]}],
   opens:[1,11,21],closures:[{wave:21,line:[[500,1180],[500,960]]}],
   home:[185,258],site:[52,1472],off:[['pond',290,600,710,1080]]},
  {n:'Chinatown Night Market',area:'shop',hp:1.3,song:'world2',night:1,front:'houses',ground:['#8a7494','#957f9f','#7f6989','#69546f','#b09abb','#553f5e'],lay:{rose:3,glow:9,cover:4,bench:5,chalk:2},   // one long queue between the stalls, with doors ever closer to the banyan
   cast:['shopper','tourist','rider','office','influencer','luggage'],
   lane:[{or:[
     [[-40,1500],[860,1500],[860,1250],[140,1250],[140,1000],[860,1000],[860,750],[140,750],[140,500],[500,500],[500,300],[240,300]],
     [[1040,1250],[140,1250],[140,1000],[860,1000],[860,750],[140,750],[140,500],[500,500],[500,300],[240,300]],
     [[-40,1000],[860,1000],[860,750],[140,750],[140,500],[500,500],[500,300],[240,300]]]}],
   opens:[1,11,21],closures:[{wave:11,line:[[975,1250],[905,1250]]},{wave:21,line:[[25,1000],[95,1000]]}],
   home:[185,288],site:[52,1472],site2:[948,1222],site3:[52,972],off:[['front',0,0,1000,124]]},
  {n:'MacRitchie Trail',area:'park',hp:1,song:'world3',ground:['#5d9160','#6b9f6a','#538556','#40704a','#92c284','#335b3c'],lay:{bench:5,mat:3,hop:1},   // a trail that crosses itself in the woods
   cast:['jogger','trespasser','picnicker','cyclist','orchid','blower'],
   lane:[{or:[
     [[-40,290],[500,290,90],[500,1180,90],[860,1180,90],[860,790,110],[140,790,110],[140,1430,110],[760,1430]],
     [[-40,290],[500,290,90],[500,500,60],[140,500,100],[140,1430,110],[760,1430]],
     [[1040,560],[500,560,60],[500,1430,60],[760,1430]]]}],
   opens:[1,11,21],closures:[{wave:11,line:[[400,500],[200,500]]},{wave:21,line:[[960,560],[600,560]]}],
   home:[815,1418],site:[52,262],site2:[948,532],off:[['pond',585,890,785,1080],['pond',225,920,415,1300]]}
].map(q=>({...q,run:1,world:0,tag:'Monsoon',waves:Infinity,seeds:0}));
/* The row of a stage or of a Monsoon map */
const rowOf=n=>n>HUNT0?HUNTS[n-HUNT0-1]:n>RUN0?RUNS[n-RUN0-1]:STAGES[n-1];
const mayRun=d=>(d|0)>=RUN_FROM;
/* Everything the worlds' humans can do, for crowds that are mixed from all of them */
FIELD[0]=Object.assign({},...[2,3,4,5].map(w=>Object.fromEntries(Object.entries(FIELD[w]).map(([k,[,...r]])=>[k,[1,...r]]))));
const runReserve=new Set([4,5].flatMap(w=>Object.keys(FIELD[w])).map(a=>kind[a]));

/* Who can turn up in a leg, and who leads its fifth wave */
const CROWDS=[
  {n:'Park regulars',cast:['uncle','jogger','dogwalker','picnicker','scooter','blower'],minis:['mower','organiser']},
  {n:'Beach day-trippers',cast:['swimmer','blader','jogger','picnicker','cyclist','camper'],minis:['bbq','banana']},
  {n:'Construction crew',cast:['surveyor','builder','forklift','chainsaw','surveyor','barrow'],minis:['excavator','mixer']},
  {n:'Shoppers',cast:['shopper','office','rider','tourist','influencer','luggage'],minis:['guard','taitai']},
  {n:'Mudflat poachers',cast:['litter','sheller','drone','angler','feeder','smuggler'],minis:['trawler','dealer']},
  {n:'Illegal loggers',cast:['trespasser','trailbike','orchid','blazer','logger','developer'],minis:['crewman','foreman']}];
const CHIEFS=['planner','zumba','tycoon','poacher','baron'];
/* speed: percent faster. reach, trees, quick, mob, hp, pay: factors, see where they are read. elites: how many times as many */
const WEATHER={
  clear:{n:'Clear skies',d:'Nothing special.'},
  heat:{n:'Heatwave',d:'Humans walk 15% faster. Kills pay 25% more gold.',speed:15,pay:1.25},
  storm:{n:'Thunderstorm',d:'Trees lose 20% range. Kills pay 15% more gold.',trees:.8,pay:1.15},
  haze:{n:'Haze',d:'All units lose 10% range. Clearing a wave pays double.',reach:.9,wave:2},
  crowd:{n:'Long weekend',d:'50% more humans, each with 75% health.',mob:1.5,hp:.75},
  parade:{n:'Night parade',d:'Twice as many elites, and they pay double.',elites:2,elitePay:2},
  gust:{n:'Strong winds',d:'Animals attack 10% slower and trees 10% faster.',pets:.9,quick:1.1}};
const ELITE={1:'Shielded',2:'Swift',3:'Mender'};   // 30% less damage, 30% faster, heals those around it

/* Settled by the seed alone, so every screen knows what is coming */
const runDice=(seed,i)=>{let x=(seed^Math.imul(i+1,0x9e3779b1))>>>0;x=Math.imul(x^x>>>15,0x85ebca6b)>>>0;x=Math.imul(x^x>>>13,0xc2b2ae35)>>>0;return((x^x>>>16)>>>0)/4294967296};
/* One of `list` for the i-th turn, never the same twice in a row */
function runTurn(seed,list,i,salt){let was=-1;for(let j=0;j<=i;j++){let k=Math.floor(runDice(seed,salt+j)*(list.length-(was<0?0:1)));if(was>=0&&k>=was)k++;was=k}return list[was]}
const BAD=Object.keys(WEATHER).filter(w=>w!=='clear');
const weatherKey=(seed,wave)=>wave<=10?'clear':runTurn(seed,BAD,Math.floor((wave-1)/10)-1,500);
const crowdOf=(seed,wave)=>{const leg=Math.floor((Math.max(1,wave)-1)/RUN_LEG);return leg?runTurn(seed,CROWDS,leg-1,900):{n:'The locals',cast:M.cast,minis:M.minis||AREA[M.area].minis}};
const gameRun=()=>mode==='guest'?V.mon:S?.run;
const runWave=()=>(mode==='guest'?cur?.wave:S?.wave)|0;
const runSky=()=>{const r=gameRun();return r?WEATHER[weatherKey(r.seed,runWave())]:WEATHER.clear};

/* ---------- boons ----------
   t: how rare it is, in the colours of the units' rarities. max: how often one player can take it. d: what it says for the level it would bring.
   Boons add up with each other, except where runHit() multiplies: those depend on who is hit. need: only offered to a team it can help. */
const isTree=P=>!P.pet;
const BOONS={
  sap:{n:'Strong sap',t:'rare',max:6,d:'Your trees deal 25% more damage.',need:P=>isTree(P)},
  claws:{n:'Sharp claws',t:'rare',max:6,d:'Your animals deal 25% more damage.',need:P=>!isTree(P)},
  sun:{n:'Morning sun',t:'rare',max:5,d:'Your trees attack 15% faster.',need:P=>isTree(P)},
  paws:{n:'Quick paws',t:'rare',max:5,d:'Your animals attack 15% faster.',need:P=>!isTree(P)},
  shade:{n:'Long shadows',t:'rare',max:3,d:'Your units have 10% more range.'},
  coins:{n:'Loose change',t:'rare',max:4,d:'You get 12% more gold from kills and waves.'},
  nests:{n:'Cheap nests',t:'rare',max:3,d:'Your units and upgrades cost 8% less.'},
  shoots:{n:'New shoots',t:'rare',max:5,d:'The team gets 4 lives.'},
  gift:{n:'Red packet',t:'rare',max:99,d:'You get gold now. The later the wave, the more.'},
  first:{n:'First bite',t:'epic',max:3,d:'Deal 40% more damage to humans above 80% health.'},
  last:{n:'Last straw',t:'epic',max:3,d:'Deal 40% more damage to humans below 40% health.'},
  mire:{n:'Stuck in mud',t:'epic',max:3,d:'Deal 30% more damage to slowed or stunned humans.',need:P=>P.slow||P.stun||P.bite},
  giant:{n:'Giant slayer',t:'epic',max:3,d:'Deal 40% more damage to elites, minibosses and bosses.'},
  mixed:{n:'Mixed grove',t:'epic',max:2,d:'Your units deal 5% more damage for every kind of unit you have out.'},
  room:{n:'Elbow room',t:'epic',max:2,d:'Units with no other base close by deal 45% more damage.'},
  bank:{n:'Piggy bank',t:'epic',max:2,d:'After each wave, get 10% of your unspent gold, up to 40 plus 4 per wave.'},
  ember:{n:'Dry season',t:'epic',max:2,d:'Your hits burn for 20% of their damage a second, for 2 seconds.'},
  rain:{n:'Cold rain',t:'epic',max:2,d:'Your hits slow humans by 15% for 1 second.'},
  burst:{n:'Falling fruit',t:'mythic',max:2,d:'Humans you defeat burst and take 15% of their full health off everyone close by.'},
  luck:{n:'Lucky leaf',t:'mythic',max:2,d:'10% of your hits deal five times the damage.'},
  old:{n:'Old growth',t:'mythic',max:1,d:'Your units deal 5% more damage for every wave they have stood through, up to 100%.'},
  crown:{n:'Full crown',t:'mythic',max:1,d:'Your units at the top level deal 60% more damage.'},
  flock:{n:'Flock',t:'mythic',max:1,d:'Your animals attack 5% faster for every animal you have out, up to 60%.',need:P=>!isTree(P)},
  canopy:{n:'Closed canopy',t:'mythic',max:1,d:'Your trees deal 8% more damage for every tree you have out, up to 80%.',need:P=>isTree(P)},
  wind:{n:'Second wind',t:'mythic',max:1,d:'Once, when the last life is lost, the team stands up again with 8.',team:1}};
const boonLevel=(p,id)=>gameRun()?.boons[p]?.[id]|0;
function newRun(players){
  const run={seed:Math.floor(Math.random()*4294967296),boons:[{},{},{},{}],offers:[[],[],[],[]],rolls:[2,2,2,2],draft:0,wait:false,hold:0,wind:0,seated:[]};
  for(const p of players){run.seated.push(p);run.offers[p].push(drawBoons(run,p,0))}
  return run
}
/* Three different boons this player can still use. Later draws have better odds. */
function drawBoons(run,p,wave){
  const have=run.boons[p],rows=(crew[p]||[]).map(k=>PLANT[k]),out=[];
  const fits=id=>{const B=BOONS[id];return!out.includes(id)&&(have[id]|0)<B.max&&(!B.need||rows.some(B.need))&&!(id==='wind'&&run.boons.some(b=>b.wind))};
  const deep=Math.min(1,wave/40);
  while(out.length<3){
    const x=Math.random(),t=x<.05+.12*deep?'mythic':x<.35+.2*deep?'epic':'rare';
    let list=Object.keys(BOONS).filter(id=>BOONS[id].t===t&&fits(id));
    if(!list.length)list=Object.keys(BOONS).filter(fits);
    if(!list.length)break;
    out.push(list[Math.floor(Math.random()*list.length)])
  }
  return out
}
/* Who is playing right now. Someone away keeps their draws for when they return, but nobody waits for them. */
const runPlayers=()=>[hostP,...links.map(l=>l.pid)];
/* A player who comes in late catches up on the boons they missed */
function runJoin(p){
  const run=S?.run;if(!run||run.seated.includes(p))return;
  run.seated.push(p);for(let w=0;w<=run.draft;w+=RUN_LEG)run.offers[p].push(drawBoons(run,p,w))
}
function shareRun(){for(const l of links)send(l,{k:'run',run:S.run});runChanged()}
/* The host's word on a pick. '' if it went through. */
function pickBoon(p,id){
  const run=S?.run,offer=run?.offers[p]?.[0];
  if(!offer||S.over||!offer.includes(id))return'That boon is gone.';
  run.offers[p].shift();
  if(id==='wind')run.wind=1;
  if(id==='shoots')S.lives+=4;
  if(id==='gift')S.gold[p]+=redPacket(S.wave);
  run.boons[p][id]=(run.boons[p][id]|0)+1;
  S.towers=S.towers.slice();   // symbiosis depends on range and is remembered per list, see formation()
  return''
}
const redPacket=w=>120+25*w;
function rerollBoons(p){
  const run=S?.run;if(!run||S.over||!run.offers[p]?.length||!(run.rolls[p]>0))return'No redraws left.';
  run.rolls[p]--;run.offers[p][0]=drawBoons(run,p,run.draft);return''
}
/* The fifth wave of a leg holds the next one back until it is cleared and everyone has picked */
const runHeld=()=>!!S.run&&(S.run.wait||S.wave>0&&S.wave%RUN_LEG===0&&S.open.length>0);
function runDraft(){   // after every step
  const run=S.run;
  if(S.over||S.open.length||!S.wave||S.wave%RUN_LEG||run.draft>=S.wave)return;
  run.draft=S.wave;run.wait=true;run.hold=RUN_HOLD;S.towers=S.towers.slice();
  for(const p of run.seated)run.offers[p].push(drawBoons(run,p,S.wave));
  shareRun()
}
function runClock(dt){   // real seconds, whatever the game speed
  const run=S.run;if(!run.wait||S.over)return;
  if(links.length)run.hold-=dt;
  if(runPlayers().some(p=>run.offers[p].length)&&run.hold>0)return;
  run.wait=false;S.next=10;shareRun()
}

/* ---------- waves ----------
   Health starts gently, since a run begins with humans that a first team hasn't met yet. */
const RUN_HP={first:.28,base:5.5,grow:1.11,from:35,late:1.24};
const runHp=n=>M.hp*RUN_HP.base*Math.min(1,RUN_HP.first+(1-RUN_HP.first)*(n-1)/9)*Math.pow(RUN_HP.grow,Math.min(n,RUN_HP.from)-1)*Math.pow(RUN_HP.late,Math.max(0,n-RUN_HP.from));
function runBosses(n){
  if(n%RUN_LEG)return[];
  const {minis}=crowdOf(S.run.seed,n),pair=minis.map(a=>kind[a]);
  if(n%10)return Array.from({length:1+Math.floor(n/20)},(_,i)=>pair[i%2]);
  const chief=i=>kind[runTurn(S.run.seed,CHIEFS,n/10-1+i,1300)];
  return[...Array.from({length:1+Math.floor(n/40)},(_,i)=>chief(i)),...Array.from({length:Math.floor(n/20)},(_,i)=>pair[i%2])]
}
/* Fills the queue for wave n. More than RUN_MOST ordinary humans would be hard on phones, so past that they get tougher instead. */
function runSend(n){
  const sky=WEATHER[weatherKey(S.run.seed,n)],cast=crowdOf(S.run.seed,n).cast.map(a=>kind[a]),step=(n-1)%RUN_LEG;
  const pool=cast.slice(0,Math.min(6,2+step+(n>RUN_LEG?1:0))),want=(8+2*n)*(sky.mob||1),N=Math.round(Math.min(RUN_MOST*(sky.mob||1),want));
  const hp=runHp(n)*S.hard*(sky.hp||1)*want/N,q=[];
  let t=S.t+.3;
  for(let i=0;i<N;i++){const k=pool[i%pool.length];q.push({t,k,hp:KIND[k].hp*hp});t+=(KIND[k].lose>1?1.2:Math.max(.35,.8-n*.02))/(sky.mob||1)}
  const elites=n<7?0:Math.min(10,Math.floor(n/6))*(sky.elites||1);
  for(let i=0;i<elites;i++){const o=q[Math.floor((i+.5)*N/elites)];o.elite=1+Math.floor(Math.random()*3);o.hp*=2.5}
  for(const k of runBosses(n))q.push({t:t+=1.5,k,hp:KIND[k].hp*runHp(n)*S.hard*(KIND[k].boss===1?.7:.8)});
  const open=ways.map((_,i)=>i).filter(i=>n>=M.opens[i]);
  q.forEach((o,i)=>{o.w=n;o.way=open[(i+n)%open.length]});
  S.queue.push(...q);S.queue.sort((a,b)=>a.t-b.t)
}
/* After the humans' own tricks have set their speed */
function runTick(){
  const speed=runSky().speed||0,mend=[];
  for(const e of S.en){
    if(e.hp<=0||e.aloft)continue;
    if(e.elite===1&&!(e.exposed>S.t))e.covered=true;
    if(e.elite===3&&!(e.mendAt>S.t)){if(e.mendAt)mend.push(e);e.mendAt=S.t+2}
    if(!(e.stunT>S.t))e.boost=(e.boost||0)+speed+(e.elite===2&&!(e.bound>S.t)?30:0)
  }
  for(const m of mend)for(const e of S.en)if(e.at&&e.hp>0&&e.hp<e.max&&!hexed(e)&&insideField(m,...e.at,120))e.hp=Math.min(e.max,e.hp+e.max*.03)
}
const runPay=e=>{const sky=runSky();return(sky.pay||1)*(e.elite?3*(sky.elitePay||1):1)};
const runLose=e=>Math.min(8,KIND[e.k].lose);
/* Damage that is a share of full health would hold off anyone for ever, so it wears off from wave 21 on */
const runShare=w=>w>20?Math.pow(.88,w-20):1;
function runWaveCleared(w){
  for(const p of S.run.seated){const l=boonLevel(p,'bank');if(l&&S.gold[p]!=null)S.gold[p]+=Math.floor(Math.min(S.gold[p]*.1,40+4*w)*l)}
}
/* True if the team gets up again */
function runWind(){if(!S.run.wind)return false;S.run.wind=0;S.lives=8;shareRun();return true}
/* Humans who fell to a player with Falling fruit */
function runDeaths(){
  for(const e of S.en){
    if(e.hp>0||e.slain===undefined||!e.at)continue;
    const p=e.slain&3,l=boonLevel(p,'burst');if(!l)continue;
    const n=e.max*.15*l*runShare(e.w);
    for(const o of inRadius(e.at[0],e.at[1],85))if(o!==e&&o.hp>0){extraDamage(o,Math.min(n,o.max*.15*l)*(KIND[o.k].tough?TOUGH.share:1),e.slain);if(o.hp<=0)o.slain=e.slain}
    S.shots.push([-1,-60,Math.round(e.at[0]),Math.round(e.at[1])])
  }
}

/* ---------- what boons and weather do to units ---------- */
/* What a player has out, counted once per change of the list */
const runSeen=new WeakMap();
function runYard(list,p){
  let c=runSeen.get(list);if(!c||c.n!==list.length)runSeen.set(list,c={n:list.length,of:[],near:new Map()});
  return c.of[p]||={trees:list.filter(t=>t.p===p&&isTree(PLANT[t.k])).length,pets:list.filter(t=>t.p===p&&!isTree(PLANT[t.k])).length,kinds:new Set(list.filter(t=>t.p===p).map(t=>t.k)).size,cache:c}
}
function runAlone(list,t){
  const {near}=runYard(list,t.p).cache;
  if(!near.has(t.id))near.set(t.id,!list.some(o=>o!==t&&Math.hypot(o.x-t.x,o.y-t.y)<120));
  return near.get(t.id)
}
function runDmg(t){
  const p=t.p,b=S.run.boons[p];if(!b)return 1;
  const tree=isTree(PLANT[t.k]),Y=runYard(S.towers,p);
  let m=1+.25*((tree?b.sap:b.claws)|0)+.05*Y.kinds*(b.mixed|0);
  if(b.room&&runAlone(S.towers,t))m+=.45*b.room;
  if(b.old)m+=Math.min(1,.05*Math.max(0,S.wave-t.since-1));
  if(b.crown&&t.l>=TOP)m+=.6;
  if(b.canopy&&tree)m+=Math.min(.8,.08*Y.trees);
  return m
}
function runQuick(t){
  const b=S.run.boons[t.p]||{},tree=isTree(PLANT[t.k]),sky=runSky();
  return(1+.15*((tree?b.sun:b.paws)|0)+(b.flock&&!tree?Math.min(.6,.05*runYard(S.towers,t.p).pets):0))*(tree?sky.quick||1:sky.pets||1)
}
const runReach=t=>{const sky=runSky();return(1+.1*boonLevel(t.p??me,'shade'))*(sky.reach||1)*(isTree(PLANT[t.k])?sky.trees||1:1)};
const runCost=p=>1-.08*boonLevel(p,'nests');
const runGold=p=>1+.12*boonLevel(p,'coins');
/* One hit of a player's unit on a human */
function runHit(e,h,n){
  const b=S.run.boons[h.credit&3];if(!b)return n;
  const f=e.hp/e.max;let m=1;
  if(b.first&&f>.8)m+=.4*b.first;
  if(b.last&&f<.4)m+=.4*b.last;
  if(b.mire&&(S.t<(e.slowT||0)||S.t<(e.stunT||0)))m+=.3*b.mire;
  if(b.giant&&(e.elite||KIND[e.k].tough))m+=.4*b.giant;
  if(b.luck&&Math.random()<.1*b.luck)m*=5;
  if(b.ember&&!h.burn&&h.dmg>0){const hot=h.dmg*.2*b.ember;if(!burning(e)||hot>e.burn){e.burn=hot;e.burnKey=h.credit;e.burnT=S.t+2}else if(e.burn<=hot)e.burnT=S.t+2}
  if(b.rain&&!h.slow&&h.dmg>0){const s=15*b.rain*(KIND[e.k].tough?TOUGH.slow:1);if(S.t>=(e.slowT||0)||s>=e.slow){e.slow=s;e.slowT=S.t+1}}
  return n*m
}

/* ---------- pay, weekly milestones and missions ----------
   Every device keeps its own player's, read off the game like the play stats. A wave pays about what a wave of an ordinary stage does, so a run is
   neither better nor worse than replaying stages; milestones and missions are what it adds, once a week each.
   save.monsoon  week; best: most waves cleared in one run this week; miles: milestones paid, as bits; prog: each mission's count; got: missions paid, as bits;
                 top: the most waves ever, per map. A wave counts for whoever was there: joining at wave 20 starts from nothing. */
/* Amber, for Modification: the last wave of a leg pays 1 for the first leg, 2 for the second and so on */
const amberPay=w=>w%RUN_LEG?0:2*w/RUN_LEG;
const wavePay=w=>w<=10?10:w<=20?16:w<=30?22:28;
const MILES=[[5,100,0],[10,200,0],[15,300,10],[20,500,20],[25,700,20],[30,900,30],[40,1200,40],[50,1600,60]];
const MISSION=[300,25];
const teamRows=()=>team.map(k=>PLANT[k]);
/* need: how much it takes. add(c): what a cleared wave adds, given {w: the wave, n: waves cleared in this run, map, lives}. most: keeps the highest instead of adding up */
const MISSIONS={
  waves:{n:'Long haul',d:'Clear 40 waves in all.',need:40,add:()=>1},
  chiefs:{n:'Head of the queue',d:'Clear 6 fifth waves, the ones minibosses lead.',need:6,add:c=>+!(c.w%RUN_LEG)},
  boons:{n:'Collector',d:'Pick 10 boons.',need:10},
  sky:{n:'Bad weather',d:'Clear 10 waves in bad weather, from wave 11 on.',need:10,add:c=>+(c.w>10)},
  rares:{n:'Humble beginnings',d:'Clear 10 waves in one run with a team of Rares only.',need:10,most:1,add:c=>teamRows().every(P=>P.tier==='rare')?c.n:0},
  few:{n:'Travel light',d:'Clear 12 waves in one run with a team of 5 units or fewer.',need:12,most:1,add:c=>team.length<=5?c.n:0},
  trees:{n:'Standing still',d:'Clear 10 waves in one run with a team of trees only.',need:10,most:1,add:c=>teamRows().every(isTree)?c.n:0},
  pets:{n:'Wild bunch',d:'Clear 12 waves in one run with a team of animals only.',need:12,most:1,add:c=>teamRows().some(isTree)?0:c.n},
  poor:{n:'No side income',d:'Clear 12 waves in one run with no Merchants in your team.',need:12,most:1,add:c=>teamRows().some(isMerchant)?0:c.n},
  maps:{n:'Sightseeing',d:'Clear 5 waves in one run on 3 different maps.',need:3,bits:1,add:c=>c.n>=5?1<<c.map:0},
  whole:{n:'Not a scratch',d:'Clear wave 10 with 20 lives or more left.',need:1,most:1,add:c=>+(c.w===10&&c.n===10&&c.lives>=20)},
  place:{n:'Local guide',d:'Clear 15 waves in one run on {map}.',need:15,most:1,add:(c,week)=>c.map===week%RUNS.length?c.n:0}};
const weekNo=time=>{const d=new Date(tripReset({weekly:true},time));return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/604800000)};
const missionsOf=week=>[['waves','chiefs','boons','sky'][week%4],['rares','few','trees','pets','poor'][week%5],['rares','few','trees','pets','poor'][(week+2)%5],['maps','whole','place'][week%3]];
const missionText=(id,week)=>MISSIONS[id].d.replace('{map}',RUNS[week%RUNS.length].n);
const bitCount=n=>{let c=0;for(;n;n>>>=1)c+=n&1;return c};
const missionDone=(id,v)=>Math.min(MISSIONS[id].need,MISSIONS[id].bits?bitCount(v):v);
/* Both run while the save is being read, before anything above exists: they may use nothing from this file but each other */
function freshMonsoon(){return{week:0,best:0,miles:0,prog:[0,0,0,0],got:0,top:{}}}
/* Pages from before Monsoon drop save.monsoon when they save, but keep codes as they are, so the record is noted there too, like the island (see notePark).
   Whatever is further along counts, so nothing is paid twice. A tab that was open since before the note also puts its own older Seeds back, and then the
   week starts from there as well: nothing is lost that isn't earned again. */
function noteMonsoon(){
  const G=save.monsoon;save.codes=[...save.codes.filter(c=>!c.startsWith('mon1')),'mon1:'+[G.week,G.best,G.miles,G.got,...G.prog].join(':'),...Object.entries(G.top).map(([q,v])=>'mon1t:'+v+':'+q)]
}
function readMonsoon(codes){
  const o={top:{}};
  for(const c of Array.isArray(codes)?codes:[]){
    if(typeof c!=='string')continue;
    const a=/^mon1((?::\d{1,9}){8})$/.exec(c),t=/^mon1t:(\d{1,4}):(.{1,40})$/.exec(c);
    if(a){const[week,best,miles,got,...prog]=a[1].slice(1).split(':').map(Number);Object.assign(o,{week,best,miles,got,prog})}
    if(t)o.top[t[2]]=+t[1]
  }
  return o
}
function mendMonsoon(o,n,obj,codes){
  if(codes){
    const a=mendMonsoon(o,n,obj),b=mendMonsoon(readMonsoon(codes),n,obj),G=a.week>=b.week?a:b;
    if(a.week===b.week)Object.assign(G,{best:Math.max(a.best,b.best),miles:a.miles|b.miles,got:a.got|b.got,prog:a.prog.map((v,i)=>Math.max(v,b.prog[i]))});
    const top={...a.top};for(const q in b.top)top[q]=Math.max(top[q]|0,b.top[q]);
    return{...G,top}
  }
  o=obj(o);const f=freshMonsoon(),top=obj(o.top);
  return{week:n(o.week),best:Math.min(9999,n(o.best)),miles:n(o.miles)&255,prog:f.prog.map((_,i)=>Math.min(9999,n(Array.isArray(o.prog)?o.prog[i]:0))),got:n(o.got)&15,
    top:Object.fromEntries(Object.entries(top).slice(0,20).filter(([q])=>q.length<=40&&q!=='__proto__').map(([q,v])=>[q,Math.min(9999,n(v))]))}
}
/* This week's record. A clock set back doesn't bring an old week back. */
function thisMonsoon(){const G=save.monsoon,w=weekNo(Date.now());if(w>G.week)Object.assign(G,{...freshMonsoon(),top:G.top,week:w});return G}
/* The first time a map is cleared up to wave 20, 30, 40 and so on pays what Endless pays for those waves on a stage, once per map and save.
   save.stats.tens holds the last one paid, by name, for stages and maps alike. Going by `top` also pays for waves reached before there were bonuses. */
const tensPaid=q=>Math.max(10,save.stats.tens[q.n]|0);
function payTens(q){const a=[];for(let m=tensPaid(q)+10;m<=(save.monsoon.top[q.n]|0);m+=10){save.stats.tens[q.n]=m;a.push(m)}if(a.length)runGive(a.length*TEN,0);return a}
let runGains=null;   // what the run on screen has brought this player: {id, miles, missions, tens, amber}
const gainsOf=id=>runGains?.id===id?runGains:runGains={id,miles:[],missions:[],tens:[],amber:0};
function runGive(seeds,sap){save.seeds+=seeds;save.sap+=sap;unsaved=true;queueAuto(true)}
function missionStep(id,f){
  const G=thisMonsoon(),i=missionsOf(G.week).indexOf(id),Q=MISSIONS[id];if(i<0||G.got&1<<i)return;
  const v=f(G);G.prog[i]=Q.bits?G.prog[i]|v:Q.most?Math.max(G.prog[i],v):G.prog[i]+v;unsaved=true;
  if(missionDone(id,G.prog[i])<Q.need)return;
  G.got|=1<<i;const s=gameNow();gainsOf(s?.i||'').missions.push(id);runGive(...MISSION);toast('Mission done: '+Q.n+' · +'+MISSION[0]+' Seeds, +'+MISSION[1]+' Sap',3500)
}
/* s is the game as this device sees it: i its id, d waves cleared. run.e holds the wave paid up to, plus one, so that 0 still means a new game. */
function noteRun(s,lives){
  const d=s.d|0;if(typeof s.i!=='string'||!s.i||s.i.length>20||d<0||d>9999||d>(s.w|0))return false;
  const R=runOf(s.i);if(!R.e){R.e=d+1;return true}
  if(d<R.e)return false;
  const G=thisMonsoon(),gains=gainsOf(s.i);
  for(let w=R.e;w<=d;w++){
    R.a||=w;const n=w-R.a+1,c={w,n,map:stage-RUN0-1,lives};
    save.seeds+=wavePay(w);R.w+=wavePay(w);save.mods.amber+=amberPay(w);gains.amber+=amberPay(w);R.e=w+1;G.best=Math.max(G.best,n);if(n>(G.top[M.n]|0))G.top[M.n]=n;
    const tens=payTens(M);gains.tens.push(...tens);
    MILES.forEach(([at,seeds,sap],i)=>{if(n<at||G.miles&1<<i)return;G.miles|=1<<i;gains.miles.push(i);runGive(seeds,sap);toast('Milestone: '+at+' waves · +'+seeds+' Seeds'+(sap?', +'+sap+' Sap':''),3500)});
    for(const id of missionsOf(G.week))if(MISSIONS[id].add)missionStep(id,G=>MISSIONS[id].add(c,G.week));
    if(tens.length)toast('First time at wave '+tens.at(-1)+' · +'+num(tens.length*TEN)+' Seeds',3500)
  }
  return true
}

/* ---------- screens ---------- */
/* The host's word about a run, rebuilt from what a guest was sent */
function readRun(o){
  if(!o||typeof o!=='object')return null;
  const arr=x=>Array.isArray(x)?x:[],ids=x=>arr(x).filter(id=>Object.hasOwn(BOONS,id)).slice(0,3);
  return{seed:o.seed>>>0,wait:!!o.wait,draft:o.draft|0,wind:o.wind|0,boons:NAME.map((_,p)=>Object.fromEntries(Object.entries(arr(o.boons)[p]||{}).filter(([id])=>Object.hasOwn(BOONS,id)).map(([id,l])=>[id,Math.max(0,Math.min(99,l|0))]))),
    offers:NAME.map((_,p)=>arr(arr(o.offers)[p]).slice(0,200).map(ids).filter(a=>a.length)),rolls:NAME.map((_,p)=>arr(o.rolls)[p]|0)}
}
let putOff='';   // the draw this player has put off, so it doesn't pop up again by itself
let boonSent=false;
const myOffer=()=>gameRun()?.offers[me]?.[0];
const offerKey=()=>{const r=gameRun();return r?(gameNow()?.i||'')+'/'+r.offers[me].length+'/'+r.draft:''};
function runChanged(){boonSent=false;bar();if($('sheet').classList.contains('draft'))myOffer()?drawDraft():shut()}
/* Runs every frame of a run, from hud() */
function runHud(v){
  const r=gameRun(),b=$('boonB'),has=!!r&&!v.over;if(b.hidden===has)b.hidden=!has;if(!has)return;
  const n=r.offers[me].length,total=Object.values(r.boons[me]).reduce((a,l)=>a+l,0),text=n?'Pick a boon'+(n>1?' ('+n+')':''):'Boons '+total;
  put('boonB',text);b.classList.toggle('hot',n>0);
  if(n&&!boonSent&&putOff!==offerKey()&&$('sheet').hidden&&!$('veil').dataset.is&&!from&&!v.busy)drawDraft()   // never over a fight
}
const boonCard=(id,l,tag='button')=>{const B=BOONS[id],T=TIERS[B.t];return'<'+tag+(tag==='button'?' data-boon="'+id+'"':'')+' class="boon" style="--t:'+T.c+';--l:'+T.l+'"><b>'+B.n+(l>1?' '+'I'.repeat(Math.min(l,3))+(l>3?'+'+(l-3):''):'')+'</b><small>'+(id==='gift'?'You get '+redPacket(runWave())+' gold now.':B.d)+(l>1&&id!=='gift'&&id!=='shoots'?' <i>You have '+(l-1)+'.</i>':'')+'</small></'+tag+'>'};
function forecast(){
  const r=gameRun(),w=runWave()+1,leg=Math.floor((w-1)/RUN_LEG)*RUN_LEG,key=weatherKey(r.seed,w),opens=[...new Set(M.opens)].find(o=>o>leg&&o<=leg+RUN_LEG&&o>1);
  return'<p class="cast"><b>Waves '+(leg+1)+' to '+(leg+RUN_LEG)+' · '+crowdOf(r.seed,w).n+'</b>'+(key==='clear'?'':'<span>'+WEATHER[key].n+': '+WEATHER[key].d+'</span>')+(opens?'<span>A new road opens.</span>':'')+'</p>'
}
function drawDraft(){
  const r=gameRun(),offer=myOffer();if(!offer)return;
  const mine=r.boons[me],n=r.offers[me].length,mates=r.wait&&mode!=='solo'?here.filter(p=>p!==me&&r.offers[p]?.length).map(p=>playerLabel(p)):[];
  pop('<h2>Pick a boon</h2>'+forecast()+'<div class="boons">'+offer.map(id=>boonCard(id,(mine[id]|0)+1)).join('')+'</div>'+(n>1?'<p>'+(n-1)+' more after this.</p>':'')+(mates.length?'<p>Still picking: '+list(mates)+'</p>':''),
    [['Look at the map',()=>{putOff=offerKey()}],['New cards · '+r.rolls[me]+' left']],'draft');
  const s=$('sheet'),[look,roll]=s.querySelectorAll('.panel>button');look.className='small';roll.disabled=!(r.rolls[me]>0);
  roll.onclick=()=>{if(boonSent)return;if(mode==='guest'){boonSent=true;roll.disabled=true;send(links[0],{k:'reroll'})}else{const no=rerollBoons(me);if(no)toast(no);else shareRun()}};
  for(const b of s.querySelectorAll('[data-boon]'))b.onclick=()=>chooseBoon(b.dataset.boon)
}
function chooseBoon(id){
  if(boonSent)return;
  if(mode==='guest'){boonSent=true;send(links[0],{k:'boon',id});shut()}
  else{const no=pickBoon(me,id);if(no)return toast(no);shut();shareRun()}
  sound('up',0,.8);if(runWave())missionStep('boons',()=>1)   // the one before the first wave doesn't count, or restarting would do
}
function boonList(p=me){const b=gameRun()?.boons[p]||{},ids=Object.keys(b).filter(id=>b[id]);return ids.length?'<div class="boons">'+ids.map(id=>boonCard(id,b[id],'div').replace(/ <i>.*?<\/i>/,'')).join('')+'</div>':'<p>No boons yet.</p>'}
$('boonB').onclick=()=>{
  if($('veil').dataset.is||!gameRun())return;
  if(myOffer()){putOff='';return drawDraft()}
  const r=gameRun(),key=weatherKey(r.seed,Math.max(1,runWave()));
  pop('<h2>Your boons</h2><div class="scroll"><p><b>'+WEATHER[key].n+'.</b> '+WEATHER[key].d+'</p>'+boonList()+'</div>',[['Back to battle']],'tall')
};
const gainRow=(what,seeds,sap)=>'<div><span>'+what+'</span><b>'+seedPic+'+'+seeds+(sap?' '+sapPic+'+'+sap:'')+'</b></div>';
/* One row each, or one that opens, so the results fit a phone */
const gainRows=(what,a)=>a.length<2?a.map(([n,seeds,sap])=>gainRow(n,num(seeds),sap)).join(''):
  '<details class="fold"><summary>'+what+' × '+a.length+'<b>'+seedPic+'+'+num(a.reduce((t,q)=>t+q[1],0))+(a.some(q=>q[2])?' '+sapPic+'+'+a.reduce((t,q)=>t+q[2],0):'')+'</b></summary><small>'+a.map(q=>q[0].replace(/^(Milestone|Mission): /,'')).join(', ')+'</small></details>';
function runOver(v){
  const own=mode!=='guest',s=gameNow(),R=save.stats.run,g=gainsOf(s?.i||''),G=save.monsoon,n=R.id===s?.i&&R.a?R.e-R.a:0;
  hushed=now()+2600;sound('lost');queueAuto(true);
  show('over','<h1>Washed out</h1><div class="card"><p id="msg"></p><div class="haul">'+gainRow(n+(n===1?' wave':' waves')+' cleared',n?R.w:0,0)+(g.amber?'<div><span>Amber</span><b>'+amberPic+'+'+g.amber+'</b></div>':'')+
gainRows('First-time bonuses',g.tens.map(w=>['First time at wave '+w,TEN,0]))+gainRows('Milestones',g.miles.map(i=>['Milestone: '+MILES[i][0]+' waves',MILES[i][1],MILES[i][2]]))+gainRows('Missions',g.missions.map(id=>['Mission: '+MISSIONS[id].n,...MISSION]))+'</div>'+
    '<details><summary>Your boons</summary>'+boonList()+'</details><button class="pickb" id="recap">Battle stats</button></div>'+
    (mode==='guest'?HOST_WAIT:'')+(mode==='solo'?'<button class="main" id="mA">New run</button>':own?'<button class="main" id="mC">Return to hub</button>':'')+
    (mode==='solo'?'<div class="row2"><button class="small" id="mC">Monsoon</button><button class="small" id="mB">Hub</button></div>':'<button class="small" id="mB">Leave room</button>'));
  $('msg').textContent='You reached wave '+v.wave+' of '+M.n+'. Your best there is '+(G.top[M.n]|0)+' waves cleared.';if(!G.top[M.n])$('msg').textContent='You reached wave '+v.wave+' of '+M.n+'.';
  $('recap').onclick=()=>battleReport(v);if($('mA'))$('mA').onclick=restart;if($('mC'))$('mC').onclick=toLobby;$('mB').onclick=hub
}
/* The Monsoon screen, a place in the hub: pick a map, see the week */
let runMap=1;
function monsoon(){
  if(!roomy()){activeChallenge=null;stop();mode='menu';bars(false)}
  const G=thisMonsoon(),owed=RUNS.flatMap(payTens).length,ids=missionsOf(G.week),days=Math.max(1,Math.ceil((tripReset({weekly:true},Date.now())-Date.now())/864e5));
  const next=MILES.findIndex((_,i)=>!(G.miles&1<<i));
  show('monsoon','<div class="card" id="team"><h2><span>Monsoon</span><span>Best this week: '+G.best+'</span></h2><div class="scroll">'+(owed?'<div class="haul">'+gainRow('First-time bonuses × '+owed,num(owed*TEN),0)+'</div>':'')+'<p>An endless run. Pick a boon every five waves and see how far you get.</p>'+
    '<div id="maps">'+RUNS.map((q,i)=>'<button data-m="'+(i+1)+'" aria-pressed="'+(i+1===runMap)+'">'+mapPic(q)+'<span><strong>'+q.n+'</strong><small>'+(G.top[q.n]?'Best: '+G.top[q.n]:'Not played')+'<br>Bonus at '+(tensPaid(q)+10)+'</small></span></button>').join('')+'</div>'+
    '<h3>First-time bonuses</h3><p>'+seedPic+' Wave 20, 30, 40… on each map: +'+num(TEN)+'</p><h3>Missions</h3>'+ids.map((id,i)=>{const Q=MISSIONS[id],got=G.got&1<<i,v=got?Q.need:missionDone(id,G.prog[i]);return'<div class="trip"><b>'+Q.n+(got?' ✓':'')+'</b><p>'+missionText(id,G.week)+'</p><div class="bar2"><i style="width:'+100*v/Q.need+'%"></i></div><small>'+(got?'Done':v+' of '+Q.need)+' · '+MISSION[0]+' Seeds, '+MISSION[1]+' Sap</small></div>'}).join('')+
    '<h3>Weekly milestones</h3><p>Waves cleared in one run</p><p>'+amberPic+' Wave 5, 10, 15…: +2, +4, +6…</p><ul class="miles">'+MILES.map(([at,seeds,sap],i)=>'<li class="'+(G.miles&1<<i?'got':i===next?'next':'')+'"><b>'+at+'</b>'+seeds+' Seeds'+(sap?', '+sap+' Sap':'')+(G.miles&1<<i?' ✓':'')+'</li>').join('')+'</ul>'+
    '<small>Missions and milestones start over in '+days+(days===1?' day':' days')+'.</small></div></div>'+(mode==='guest'?'<p class="hostWait">The host picks</p>':'<button class="main" id="mS">'+(roomy()?'Choose for the room':'Start')+'</button>')+'<div class="row2"><button class="small" id="mT">Edit team</button><button class="small" id="mB">Back</button></div>');
  if(owed)keep();
  $('veil').firstChild.classList.add('wide');
  $('maps').onclick=e=>{const b=e.target.closest('button');if(!b)return;runMap=+b.dataset.m;for(const o of $('maps').children)o.setAttribute('aria-pressed',o===b)};
  const go=f=>()=>{want=RUN0+runMap;f()};
  /* In a room the host only picks the map: the run starts at the gate like a stage */
  if($('mS'))$('mS').onclick=go(roomy()?()=>{shareLobby();hub();if(!M.run)toast(holdMsg(),4000)}:soloGo);$('mT').onclick=()=>choose(monsoon);$('mB').onclick=hub
}
