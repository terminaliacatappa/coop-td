/* ---------- the weekly boss hunt ----------
   One giant a week, the same for everyone, with a power of its own and two traits that change with the week. Escorts come in waves from the start, the giant
   with wave HUNT_IN. It walks lap after lap: at the banyan it takes seven lives and starts over, so a team has three laps to bring it down.
   HUNTS    a row per boss and level, in the form of a stage. No part of STAGES: a hunt's number is HUNT0 + 1 + boss * 3 + level. Add new bosses at the end of GIANTS
            (in index.src.html, beside KIND) and of LAIR here, and draw them in tools/hunt.
   S.hunt   week (which settles the traits), laps (finished), low (least health seen, 0 to 1), hit (when each player last hurt it), turn, out (it has appeared).
            Plain data: along in a host hand-over. Guests are only told the week, and see the damage dealt so far (`u`) in every snapshot.
   Everything else asks huntHit(), huntTick(), huntLap() and huntAfter(). */
const HUNT0=950,HUNT_IN=5,HUNT_START=500,HUNT_LAP=7,HUNT_HARD=[1,2,2.9,3.7],HUNT_GROW=1.13;
const HUNT_LEVELS=[{n:'Normal',hp:3e4,mob:1.3},{n:'Hard',hp:1e5,mob:2.6},{n:'Extreme',hp:2e5,mob:4}];   // health of the giant and of its escorts, against one player
/* Three ways round, each also mirrored */
const LANES=[
  {lane:[[-40,1480],[840,1480,110],[840,1180,110],[160,1180,110],[160,820,110],[840,820,110],[840,480,110],[300,480,110],[300,270]],home:[300,240],site:[52,1452],off:[]},
  {lane:[[-40,1440],[820,1440,140],[820,460,150],[180,460,150],[180,1140,140],[540,1140,110],[540,760]],home:[540,730],site:[52,1412],off:[]},
  {lane:[[-40,420],[500,420,110],[500,1000,120],[150,1000,120],[150,1440,120],[850,1440,130],[850,640,120],[700,640]],home:[690,608],site:[52,392],off:[]}];
const mirrorLane=q=>({...q,lane:q.lane.map(([x,y,...r])=>[1000-x,y,...r]),home:[1000-q.home[0],q.home[1]],site:[1000-q.site[0],q.site[1]]});
/* Where each giant is met. hp: evens out the lanes, some of which are easier to guard. power: what it does every `cd` seconds, twice as often below a third of its health */
const LAIR=[
  {at:'Cross Island Line Site',hp:.75,area:'site',lane:0,song:'world2',ground:['#c2a57c','#cdb28a','#b4966d','#957a55','#e0c9a4','#7d6544'],lay:{mat:2,cover:5},cast:['surveyor','builder','forklift','chainsaw','barrow'],
    power:'Burrow',d:'Every 14s: underground for 3s. Cannot be hit, moves 2.5× faster.',key:'dig',cd:14},
  {at:'Tuas Port',hp:1.15,area:'site',lane:1,song:'world4',ground:['#a7adb0','#b3b9bc','#999fa3','#7d8488','#c8cdd0','#676e73'],lay:{cover:7},cast:['builder','forklift','surveyor','rider','barrow'],
    power:'Hoist',d:'Every 10s: the 2 nearest units stop for 4s.',key:'hoist',cd:10},
  {at:'Block 118 Void Deck',hp:1,area:'park',lane:2,song:'world1',ground:['#93b37c','#9fbf88','#86a770','#6b8b57','#bcd6a4','#577546'],lay:{bench:6,mat:2},cast:['uncle','auntie','scooter','dogwalker','blower'],
    power:'Fog',d:'Every 9s: units nearby lose 20% range for 5s.',key:'fog',cd:9},
  {at:'Marina Bay Cruise Centre',hp:.65,area:'park',lane:0,flip:1,song:'world3',ground:['#d8c49a','#e2d0a8','#cbb588','#a9936a','#f0e2c0','#8c7852'],lay:{parasol:4,towel:5,bench:3},cast:['tourist','swimmer','influencer','cyclist','luggage'],
    power:'Shore leave',d:'Every 13s: 3 Tourists land ahead of it.',key:'leave',cd:13},
  {at:'Expo Car Park',hp:1.3,area:'shop',lane:1,flip:1,song:'world2',ground:['#a29aae','#aea6ba','#958da2','#786f86','#c4bdce','#645b72'],lay:{chalk:6,cover:4},cast:['shopper','auntie','office','rider','luggage'],
    power:'Doors open',d:'Every 10s: nearby enemies move 60% faster for 5s.',key:'sale',cd:10},
  {at:'The Eighteenth Hole',hp:1,area:'park',lane:2,flip:1,song:'world5',ground:['#7fb562','#8dc270','#70a554','#558640','#aad88c','#436c33'],lay:{bench:2,hop:1},cast:['jogger','picnicker','office','cyclist','blower'],
    power:'Fore!',d:'Every 8s: units where the ball lands stop for 3s.',key:'ball',cd:8}];
const HUNTS=GIANTS.flatMap(([a,n],b)=>HUNT_LEVELS.map((L,l)=>{const {flip,lane,...q}=LAIR[b];return{...(flip?mirrorLane:x=>x)(LANES[lane]),...q,n,hp:1,hunt:{b,l},world:0,tag:'Hunt',waves:Infinity,seeds:0}}));
/* Two a week: one of the first five, about staying alive, and one of the rest */
const TRAITS={
  plated:{n:'Plated',d:'40% less damage. Hex removes it.'},
  bark:{n:'Leaf-proof',d:'Trees deal 35% less damage.'},
  fur:{n:'Claw-proof',d:'Animals deal 35% less damage.'},
  repair:{n:'Self-repair',d:'Heals 0.3% health per second. Hex stops it.'},
  shield:{n:'Shielded',d:'Gains a shield of 6% health at 75%, 50% and 25%.'},
  rush:{n:'Short fuse',d:'+15% speed per quarter of health lost.'},
  crowd:{n:'Entourage',d:'50% more escorts.'},
  quake:{n:'Heavy steps',d:'Every 12s: nearby units stop for 2s.'},
  calm:{n:'Unstoppable',d:'Immune to slow, stun and knockback.'},
  toll:{n:'Toll',d:'Every lap takes 30% of your gold.'},
  open:{n:'Overheats',d:'+50% damage taken for 4s after its power.'}};
const TRAIT=Object.keys(TRAITS);
const huntTraits=w=>[TRAIT[w%5],TRAIT[5+(w+Math.floor(w/6))%6]],huntOf=w=>w%GIANTS.length;
const HUNT_PRIZE=[[25,50,75,100],[[100,0],[200,0],[300,0],[600,20]],[[150,0],[250,0],[400,0],[800,40]],[[200,0],[400,0],[600,0],[1200,80]]],HUNT_AGAIN=100;   // share of its health, then [Seeds, Sap] per level. Once a week each; later wins pay HUNT_AGAIN
const huntWeek=()=>(mode==='guest'?V.hunt:S?.hunt?.week)??weekNo(Date.now());
const newHunt=()=>({week:weekNo(Date.now()),laps:0,low:1,hit:[],turn:0,out:false});
const giantOf=()=>S.en.find(e=>KIND[e.k].giant);
const huntHas=id=>huntTraits(S.hunt.week).includes(id);
const huntDealt=()=>S.won?100:Math.min(99,Math.floor((1-S.hunt.low)*100+1e-6));
const HUNT_RING={dig:80,hoist:60,fog:220,leave:80,sale:250,ball:95,quake:170};   // how big each warning is drawn, and reaches

Object.assign(CAST_NAMES,{quake:'Heavy steps'},...LAIR.map(L=>({[L.key]:L.power})));   // on the warnings

/* Fills the queue for wave n */
function huntSend(n){
  const L=HUNT_LEVELS[M.hunt.l],cast=M.cast.map(a=>kind[a]),pool=cast.slice(0,Math.min(cast.length,n+1)),N=Math.round(Math.min(26,6+1.6*n)*(huntHas('crowd')?1.5:1)),q=[];
  let t=S.t+.3;
  for(let i=0;i<N;i++){const k=pool[(i+n)%pool.length];q.push({t,k,w:n,way:0,hp:KIND[k].hp*huntMob(n)});t+=KIND[k].lose>1?1.2:.75}
  if(n===HUNT_IN)q.push({t:t+1,k:kind[GIANTS[M.hunt.b][0]],w:n,way:0,hp:L.hp*LAIR[M.hunt.b].hp*S.hard});
  S.queue.push(...q);S.queue.sort((a,b)=>a.t-b.t)
}
/* Every level opens alike, and reaches its full strength with wave 8 */
const huntMob=n=>1.3*Math.pow(HUNT_LEVELS[M.hunt.l].mob/1.3,Math.min(1,(n-1)/7))*S.hard*Math.pow(HUNT_GROW,n-1);
function huntBring(key,d){const k=kind[key],hp=KIND[k].hp*huntMob(S.wave);S.en.push({id:nid++,k,w:S.wave,d,hp,max:hp,at:at(d)})}
/* After everyone's own tricks, before they move */
function huntTick(){
  const e=giantOf();if(!e)return;
  const time=S.t,H=S.hunt,[x,y]=at(e.d),f=e.hp/e.max;
  H.out=true;H.low=Math.min(H.low,Math.max(0,f));
  if(huntHas('calm'))e.stunT=e.slowT=e.backT=0;
  if(huntHas('repair')&&!hexed(e)&&f>0)e.hp=Math.min(e.max,e.hp+e.max*.003*TICK);
  if(huntHas('shield'))while((e.quarters|0)<3&&f<=.75-.25*(e.quarters|0)){e.quarters=(e.quarters|0)+1;e.ward=e.max*.06}
  if(e.at[0]<-900)e.at=[x,y];
  e.boost=Math.max(e.boost||0,e.under>time?150:huntHas('rush')?15*Math.floor((1-H.low)*4):0);
  if(e.under>time){e.stunT=0;return}
  if(e.stunT>time||e.cast)return;
  if(huntHas('quake')&&time>=(e.quakeAt??=time+12)){e.quakeAt=time+12;return scheduleCast(e,'quake',x,y)}
  if(time<(e.powerAt??=time+5))return;
  const L=LAIR[M.hunt.b],near=S.towers.filter(t=>t.status!==2).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
  e.powerAt=time+L.cd*(H.low<1/3?.5:1);
  if(L.key==='hoist'||L.key==='ball'){if(near)scheduleCast(e,L.key,near.x,near.y,near.id)}
  else if(L.key==='leave'){const d=keepOn(e.d+260,e.d);if(togo(d)>350)scheduleCast(e,L.key,...at(d),d)}
  else scheduleCast(e,L.key,x,y)
}
/* Its warned-of move, when the warning is up. True if it was one of these */
function huntCast(e,key,x,y,id,nearby){
  if(!(key in HUNT_RING))return false;
  const stop=(list,s)=>{for(const t of list)t.disabledUntil=Math.max(t.disabledUntil||0,S.t+s)},close=(a,b,r)=>S.towers.filter(t=>Math.hypot(t.x-a,t.y-b)<r);
  if(key==='quake'){stop(close(...e.at,HUNT_RING.quake),2);return true}
  if(key==='dig')e.under=S.t+3;
  else if(key==='hoist')stop(S.towers.slice().sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)).slice(0,2),4);
  else if(key==='ball')stop(close(x,y,HUNT_RING.ball),3);
  else if(key==='fog')for(const t of close(...e.at,HUNT_RING.fog))t.windUntil=S.t+5;
  else if(key==='leave')for(let i=0;i<3;i++)huntBring('tourist',keepOn(id-24*i,id));
  else if(key==='sale')nearby(HUNT_RING.sale,o=>{o.rally=S.t+5;o.bonus=60});
  if(huntHas('open'))e.open=S.t+4+(key==='dig'?3:0);
  return true
}
/* One hit of a player's unit. Damage grows by a tenth for every teammate who also hurt it in the last five seconds. */
function huntHit(e,h,n){
  if(!KIND[e.k].giant)return n;
  if(e.under>S.t)return 0;
  if(h.credit!==undefined){
    const p=h.credit&3,pet=PLANT[h.credit>>2].pet,H=S.hunt;H.hit[p]=S.t;
    n*=1+.1*H.hit.filter((t,q)=>q!==p&&t>S.t-5).length;
    if(huntHas(pet?'fur':'bark'))n*=.65
  }
  if(huntHas('plated')&&!hexed(e))n*=.6;
  if(e.open>S.t)n*=1.5;
  if(e.ward>0){const part=Math.min(e.ward,n);e.ward-=part;n-=part}
  return n
}
/* At the banyan. True if it is the giant, which starts another lap instead of going in */
function huntLap(e){
  if(!KIND[e.k].giant)return false;
  S.lives=Math.max(0,S.lives-HUNT_LAP);S.hunt.laps++;e.d=wayAt(e.d)[0];e.at=at(e.d);e.cast=null;
  if(huntHas('toll'))S.gold=S.gold.map(g=>g===null?null:Math.floor(g*.7));
  return true
}
function huntAfter(){
  const H=S.hunt,e=giantOf();if(!H.out||S.over)return;
  if(e)return void(H.low=Math.min(H.low,e.hp/e.max));
  H.low=0;S.lives=Math.max(1,S.lives);S.over=S.won=true;S.hits=[];S.queue=[];S.zones=[];S.next=null
}
const huntMark=e=>KIND[e.k].giant?(e.under>S.t?32:0)|(e.ward>0?64:0)|(e.open>S.t?128:0):0;

/* ---------- pay ----------
   save.hunt   week; best: most damage dealt per level this week, in percent; got: prizes paid, as bits, four per level; wins: name -> times beaten.
   A harder level counts for the easier ones too. */
/* These run while the save is being read: they may use nothing from this file but each other */
function freshHunt(){return{week:0,best:[0,0,0],got:0,wins:{}}}
/* Older pages drop save.hunt but keep codes, so it is noted there as well, like Monsoon */
function noteHunts(){const G=save.hunt;save.codes=[...save.codes.filter(c=>!c.startsWith('hunt1')),'hunt1:'+[G.week,G.got,...G.best].join(':'),...Object.entries(G.wins).map(([a,n])=>'hunt1w:'+n+':'+a)]}
function mendHunt(o,n,obj,codes){
  o=obj(o);const G=freshHunt(),take=(week,got,best)=>{if(week<G.week)return;if(week>G.week)Object.assign(G,{week,got:0,best:[0,0,0]});G.got|=got&4095;G.best=G.best.map((v,i)=>Math.max(v,Math.min(100,n(best[i]))))};
  const win=(a,v)=>{if(/^[a-z]{1,20}$/.test(a)&&Object.keys(G.wins).length<40)G.wins[a]=Math.max(G.wins[a]|0,Math.min(9999,n(v)))};
  take(n(o.week),n(o.got),Array.isArray(o.best)?o.best:[]);for(const [a,v] of Object.entries(obj(o.wins)))win(a,v);
  for(const c of codes||[]){const a=/^hunt1((?::\d{1,9}){5})$/.exec(c),w=/^hunt1w:(\d{1,4}):([a-z]{1,20})$/.exec(c);if(a){const[k,g,...b]=a[1].slice(1).split(':').map(Number);take(k,g,b)}if(w)win(w[2],+w[1])}
  return G
}
function thisHunt(){const G=save.hunt,w=weekNo(Date.now());if(w>G.week)Object.assign(G,{week:w,best:[0,0,0],got:0});return G}
let huntGains=null;   // what the hunt on screen has paid: {id, rows: [level, percent, Seeds, Sap]}
/* s is the game as this device sees it. Pays each prize the moment it is reached, to whoever has a unit in the fight */
function noteHunt(s){
  const u=mode==='guest'?Math.min(100,s.u|0):huntDealt();if(!s.i||!(u>0))return false;
  const R=runOf(s.i),G=thisHunt();if(!R.units.length||huntWeek()!==G.week||R.w===u+1)return false;
  if(huntGains?.id!==s.i)huntGains={id:s.i,rows:[]};
  R.w=u+1;
  const give=(text,at,seeds,sap)=>{huntGains.rows.push([text,at,seeds,sap]);runGive(seeds,sap)};
  let first=false;
  for(let l=0;l<=M.hunt.l;l++){G.best[l]=Math.max(G.best[l],u);
    HUNT_PRIZE[0].forEach((at,i)=>{const bit=1<<(l*4+i);if(u<at||G.got&bit)return;G.got|=bit;give(HUNT_LEVELS[l].n,at,...HUNT_PRIZE[l+1][i]);if(at===100&&l===M.hunt.l)first=true;else if(l===M.hunt.l&&at<100)toast(at+'% · +'+HUNT_PRIZE[l+1][i][0]+' Seeds',2500)})}
  if(u===100&&!R.f){R.f=true;const a=GIANTS[M.hunt.b][0];G.wins[a]=(G.wins[a]|0)+1;if(!first)give('Win',0,HUNT_AGAIN,0)}
  return true
}
