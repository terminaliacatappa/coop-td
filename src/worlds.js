// Ability unlocks use the stage number within a world. World 1 shares some enemies.
const FIELD={
  2:{
    uncle:[1,'Uncle','Rest','Stops for 1s to recover 8% HP every 9s. Hex blocks healing.'],
    dogwalker:[1,'Dog Walker','Off leash','Releases a fast dog on defeat. Cover the last bend.'],
    scooter:[3,'Scooter Rider','Cruise','Gains up to 35% speed on straights. Turns reset the bonus.'],
    blower:[4,'Leaf Blower','Gust','Cuts nearby unit range by 20% for 3s. Spread out your bases.'],
    excavator:[1,'Excavator','Front plate','Takes 40% less direct damage from towers ahead. Attack from behind or apply Hex.'],
    organiser:[3,'Festival Organiser','Rally','Grants nearby enemies 20% speed for 4s.'],
    zumba:[8,'Zumba Captain','Double Time','Calls dancers and grants nearby allies 40% speed for 5s. Below 30% HP, routines occur twice as often.']
  },
  3:{
    swimmer:[1,'Swimmer','Slipstream','Moves 30% faster near water. Slow cancels the bonus.'],
    blader:[2,'Rollerblader','Momentum','Gains up to 40% speed. Stun resets the bonus.'],
    camper:[3,'Camper','Shelter','Pitches a tent for 5s. Allies inside take 30% less hit damage.'],
    bbq:[1,'Barbecue King','Cookout','Restores 12% HP to nearby allies every 7s. Hex blocks healing.'],
    banana:[1,'Banana Boat Captain','Overboard','Releases 3 passengers on defeat.'],
    tycoon:[8,'En Bloc Tycoon','Land Acquisition','Blocks deployment for 6s or disables a marked unit for 3s. Guards absorb half of hit damage. Below 25% HP, gains 25% armour and calls 3 guards.']
  }
};
FIELD[4]={
  litter:[1,'Litterbug','Rush','Moves 15% faster at low tide.'],
  sheller:[1,'Shell Collector','Shortcut','Crosses the mudflat at low tide.'],
  angler:[1,'Illegal Fisher','Waders','Takes the shortcut at low tide. Gains Shelter at high tide.'],
  drone:[1,'Drone Operator','Interference','Reduces nearby tree range by 20% for 3s.'],
  feeder:[1,'Wildlife Feeder','Bait','Speeds up nearby enemies by 20% for 3s.'],
  smuggler:[1,'Animal Smuggler','Crate','Has Shelter above half HP.'],
  trawler:[1,'Trawler Captain','Net','Disables an animal for 3s.'],
  dealer:[1,'Wildlife Dealer','Bait','Speeds up nearby enemies by 20% for 4s.'],
  poacher:[8,'Poacher','Trap','Alternates between trapping an animal for 3s and throwing bait to speed up nearby enemies.']
};
FIELD[5]={
  trespasser:[1,'Off-trail Hiker','Scramble','Moves 15% faster under canopy.'],
  trailbike:[1,'Off-trail Rider','Downhill','Moves 25% faster outside the canopy. Slow cancels this bonus.'],
  orchid:[1,'Orchid Thief','Camouflage','Keeps Shelter for 2s after leaving cover.'],
  logger:[1,'Illegal Logger','Clearance','Ignores canopy cover. Moves 20% faster during storms.'],
  blazer:[1,'Trail Builder','Blaze','Speeds up nearby enemies by 20% for 3s.'],
  developer:[1,'Land Surveyor','Survey','Reduces nearby tree range by 20% for 3s.'],
  crewman:[1,'Trail Foreman','Rally','Speeds up nearby enemies by 20% for 4s.'],
  foreman:[1,'Logging Chief','Clearance','Closes a plot for 6s.'],
  baron:[8,'Land Baron','Construction','Clears canopy and blocks deployment in a marked zone for 6s.']
};
FIELD[6]={
  daytripper:[1,'Day Tripper','Ferry rush','Moves 30% faster for 5s after stepping off the boat.'],
  sunscreen:[1,'Sunscreen Snorkeller','Sunscreen','Bleaches coral twice as fast.'],
  jetski:[1,'Jet Skier','Own boat','Ignores the ferry board and comes ashore at any landing.'],
  collector:[1,'Coral Collector','Souvenirs','Bleaches coral three times as fast. Defeat them and that coral grows back.'],
  vlogger:[1,'Reef Vlogger','Flash','Reduces nearby animal range by 20% for 3s.'],
  floatie:[1,'Floatie Family','Buoyant','Slows work only half as well.'],
  speedboat:[1,'Speedboat Captain','Shuttle','Lands 2 Day Trippers at another landing every 9s, up to 6.'],
  yachtdj:[1,'Party Yacht DJ','Heavy bass','Nearby units attack 30% slower for 4s.'],
  reclaimer:[8,'Reclamation Chief','Sand dump','Buries half of the nearest living garden. With no coral left, blocks deployment in a marked zone for 6s.']
};
FIELD[7]={
  resortguest:[1,'Resort Guest','Front row','Moves 15% faster in mist.'],
  lugeracer:[1,'Luge Racer','Last bend','Moves 30% faster below half HP.'],
  glowstick:[1,'Glow Stick Fan','Bright lights','Trees can see them, and anyone beside them, in the mist.'],
  watergun:[1,'Water Gun Dad','Refill','Empties a full bucket when they reach it. Tip it first.'],
  peachaser:[1,'Peacock Chaser','One more photo','Nearest animal attacks 30% slower for 3s.'],
  overpacker:[1,'Overpacked Guest','Six suitcases','Too heavy to slide. A tipped bucket stops them for 2s instead.'],
  director:[1,'Music Video Director','Smoke machine','Makes a patch of mist around them for 4s.'],
  buggyboss:[1,'Beach Tram Boss','Tow rope','Enemies close behind move twice as fast for 2s.'],
  magnate:[8,'Cable Car Magnate','Gondola','Sets down 3 Resort Guests at a marked spot further up the lane.']
};
const terrainGuide={
  4:'Odd waves open the shortcut. Even waves flood blue plots. Units already there stay and deal 20% more damage. Aquatic units can still be placed there and get their full water bonus instead.',
  6:'Units in the ring of a living garden attack faster: 10% for every garden alive, up to 40%. Passing humans bleach coral. Every wave cleared brings 40% back. The board shows where the next ferries land.',
  7:'Trees cannot aim at humans in the fountain mist from more than 180 away, unless they are Hexed. The mist drifts one step each wave and fills splash buckets. Any player can tap a full one to wash nearby humans back down the lane, along with everyone they slide into. It costs them a quarter of their health, bosses far less.',
  5:'Gold ridges give trees +18% range. Green canopy gives animals +20% damage and enemies Shelter. Every third wave, storms reduce tree range by 20%.',
};
const highTide=w=>w>0&&w%2===0,storm=w=>w>0&&w%3===0;
// Storm penalties are deterministic from the wave. Send only individual debuffs.
const stormPenalty=(wave,P)=>M.world===5&&storm(wave)&&!P.pet&&P.a!=='t_belian';
const ridgeBonus=(x,y,P)=>M.world===5&&!P.pet&&terrain(x,y)===1?1.18:1;
function terrain(x,y){
  for(let i=0;i<M.bands.length;i++){
    const [a,b,r]=M.bands[i];
    if((a-x)**2+(b/K-y)**2<=r*r)return i<2?1:2
  }
  return 0
}
const flooded=(wave,x,y)=>highTide(wave)&&terrain(x,y)?'High tide':'';
function plotCleared(x,y){return S.zones.some(z=>z.type===1&&(z.x-x)**2+(z.y-y)**2<z.r*z.r)}
function habitatPower(t,P){
  if(!M.bands)return 1;   // Worlds 6 and 7 have no plots
  if(M.world===4)return !P.swims&&highTide(S.wave)&&terrain(t.x,t.y)?1.2:1;   // aquatic units get more from isWet()
  return P.pet&&terrain(t.x,t.y)===2&&!plotCleared(t.x,t.y)?1.2:1
}
function reserveEnemy(e,k,x,y,ready,time){
  const cover=M.world===5&&terrain(x,y)===2&&!plotCleared(x,y);
  if(cover&&k===kind.orchid)e.hideUntil=time+2;
  e.covered=(cover&&k!==kind.logger)||e.hideUntil>time||
    k===kind.angler&&highTide(S.wave)||k===kind.smuggler&&e.hp>e.max/2;
  if(k===kind.litter&&!highTide(S.wave)||k===kind.trespasser&&cover)e.boost=15;
  if(k===kind.trailbike&&!cover&&!(e.slowT>time))e.boost=25;
  if(k===kind.logger&&storm(S.wave))e.boost=20;
  if(e.stunT>time){e.boost=0;return}
  if(e.cast){if(time>=e.cast.at)performCast(e)}
  else if(ready){
    if(k===kind.feeder||k===kind.blazer){
      e.nextMove=time+8;
      for(const o of S.en)if(o!==e&&insideField(o,x,y,150)){o.rally=time+3;o.bonus=20}
    }else if(k===kind.drone||k===kind.developer){
      e.nextMove=time+7;
      for(const t of S.towers)if(!row(t).pet&&row(t).a!=='t_belian'&&insideField(e,t.x,t.y,165))t.windUntil=time+3
    }else if(KIND[k].boss){
      e.nextMove=time+7;
      if(k===kind.baron||k===kind.foreman){
        const [a,b]=at(e.d+170);
        scheduleCast(e,'permit',a,b)
      }else{
        const trap=k===kind.trawler||k===kind.poacher&&!e.bait;
        e.bait=!e.bait;
        const t=trap&&S.towers.filter(t=>row(t).pet&&t.status!==2).sort((a,b)=>
          (a.x-x)**2+(a.y-y)**2-(b.x-x)**2-(b.y-y)**2)[0];
        if(t)scheduleCast(e,'trap',t.x,t.y,t.id);
        else if(k!==kind.trawler)scheduleCast(e,k===kind.crewman?'organiser':'bait',x,y)
      }
    }
  }
  e.boost=e.bound>time?0:Math.max(e.boost,e.rally>time?e.bonus:0)
}

/* ---------- Worlds 6 and 7: coral, ferries, mist and buckets ----------
   Four rules, each switched on by a field of the stage's row and absent everywhere else:
   coral      [[x,y,r],...]   living gardens. One ring is all there is to see: units with their base in it attack faster, humans walking in it bleach it
   landings   [way,...]       which ways of the lane begin at each landing. One entry per landing: a way's number, or a list of them
   mist       [[x,y,r],...]   where the mist stands, one step a wave, round and round. Or {bands:[[y0,y1],...]} for belts right across the map
   buckets   [[x,y,r],...]   splash buckets, and how far from each one the water reaches
   x and y are on the drawn map, as in `lane`; r is on the flat ground, like a unit's range. Bands are on the drawn map.
   Where the mist is and which ferry lands where follow from the stage and the wave, so every screen works them out by itself, also after the host
   changes. Only what has happened travels: S.reef, health of each garden from 0 to 1, and S.pit, {f: how full, w: the wave that last filled it}. */
const REEF={up:10,cap:40,grow:.4,wear:.5},              // percent faster per living garden, at most; health back per wave cleared; share of a wave that kills a garden by walking through
  FERRY={from:5,every:3},                              // from this wave a second boat brings every third human to another landing
  SIGHT=180,LAMP=110,SMOKE=130,                        // how far trees see into mist, how far a glowstick lights it up, the film crew's own patch
  PIT={fill:6,slide:400,time:1.2,tough:.4,calm:3,hurt:.25,resist:.25,slack:LANE+1,r:44};   // seconds to fill, distance down the lane, how long that takes, share of it for tough humans, seconds until the same human can slide again, share of full health it costs, share of that for tough humans, extra reach for a tap that travelled, ground nobody can build on
const wild=new Set([...Object.keys(FIELD[6]),...Object.keys(FIELD[7])].map(a=>kind[a]));
const onGround=([a,b,r],x,y,more=0)=>(a-x)**2+(b/K-y)**2<=(r+more)**2;
/* Coral. A human wears a garden down by walking r inside its ring, and no more than that however long it stays, so slows and stuns never cost coral.
   Everything is measured against the size of the wave: half of any wave walking through kills a garden, early or late in the game. */
const reefAlive=(reef=S?.reef)=>(M.coral||[]).reduce((n,_,i)=>n+((reef?.[i]??1)>0),0);
/* What touches the ring counts: a unit by its base (r), a human by the width of the lane */
const reefBonus=(x,y,r=0,reef=S?.reef)=>(M.coral||[]).some((c,i)=>(reef?.[i]??1)>0&&onGround(c,x,y,r))?Math.min(REEF.cap,REEF.up*reefAlive(reef)):0;
const waveSize=n=>8+n*2+2*pressure(n);
const bleaches=e=>({1:5,2:8}[KIND[e.k].boss]||KIND[e.k].lose)*(e.k===kind.sunscreen?2:e.k===kind.collector?3:1);
function bleach(i,n){S.reef[i]=Math.max(0,S.reef[i]-n);if(S.reef[i]<1e-6)S.reef[i]=0}
/* Called when a wave is cleared, however far waves overlap */
function regrow(waves=1){if(M.coral&&S.reef)S.reef=S.reef.map(h=>Math.min(1,h+waves*REEF.grow))}
/* Ferries. Every landing gets the big boat once before any gets it again, and never twice in a row. A stage keeps to its timetable, so a lost game is
   something to learn from and nobody loses to an unlucky draw. */
const landingsOf=()=>(M.landings||[]).map(l=>Array.isArray(l)?l:[l]);
function draw32(id,n){let h=2166136261;for(const c of id+'/'+n)h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>13;h=Math.imul(h,1540483477);return (h^h>>>15)>>>0}
function ferryOf(n,id=M.tag){
  const L=landingsOf().length;if(!L||n<1)return null;
  let last=-1,main=0;
  for(let c=0;c<=Math.floor((n-1)/L);c++){
    const order=Array.from({length:L},(_,i)=>i);
    for(let i=L-1;i>0;i--){const j=draw32(id,c*L+i)%(i+1);[order[i],order[j]]=[order[j],order[i]]}
    if(L>1&&order[0]===last)[order[0],order[1]]=[order[1],order[0]];
    last=order[L-1];main=order[(n-1)%L]
  }
  return {main,side:n>=FERRY.from&&L>1?(main+1+draw32(id,-n)%(L-1))%L:-1}   // -1: no second boat
}
/* What the board shows: the next few waves, with the landing of each boat and who leads. Bosses take the big one. */
const ferryBoard=(from,count=3,id)=>Array.from({length:count},(_,i)=>from+i).filter(n=>S?.free||n<=M.waves).map(n=>({wave:n,...ferryOf(n,id),bosses:bosses(n)}));
function boardWaves(q,n){
  const L=landingsOf();if(!L.length)return;
  const f=ferryOf(n),turn={};let i=0,skis=0;   // kinds take turns between a landing's ways, each on its own count, as in sendWave()
  for(const o of q){
    const boss=KIND[o.k].boss,at=o.k===kind.jetski?(n+skis++)%L.length:!boss&&f.side>=0&&++i%FERRY.every===0?f.side:f.main;
    const key=o.k+'/'+at,j=turn[key]=(turn[key]??n+Object.keys(turn).length)+1;
    o.way=L[at][j%L[at].length]
  }
}
/* Mist */
const mistSteps=()=>M.mist?Array.isArray(M.mist)?M.mist:M.mist.bands:[];
const mistAt=w=>{const q=mistSteps();return w>0&&q.length?q[(w-1)%q.length]:null};   // the next step is mistAt(w+1)
const inStep=(q,x,y)=>!!q&&(q.length===2?y*K>=q[0]&&y*K<=q[1]:onGround(q,x,y));
const misty=(x,y,wave=S.wave)=>inStep(mistAt(wave),x,y);
/* A Hexed human wears a mark that shows through the mist, like a glowstick's light but for that one alone.
   A tree can't aim at a human in the mist from afar, and what it throws at others does nothing to those. Shots already on their way to one human arrive,
   and what lies or rolls on the ground works as ever. Animals go and look for themselves. */
const tooFar=(x,y,e)=>(e.at[0]-x)**2+(e.at[1]-y)**2>SIGHT*SIGHT;
const unseen=(t,e)=>!!e.fog&&!PLANT[t.k].pet&&tooFar(t.x,t.y,e);
const veiled=(h,e)=>!!h.eye&&!!e.fog&&tooFar(...h.eye,e);
/* Sends one human sliding for so many seconds. Tough ones go a shorter way, and nobody slides twice within a few seconds. */
function washAway(e,secs){
  if(S.t<(e.slid||0))return;
  e.slid=S.t+secs+PIT.calm;e.stunT=0;
  extraDamage(e,e.max*PIT.hurt*(KIND[e.k].tough?PIT.resist:1));   // nobody's kill, but it pays as usual
  if(e.k===kind.overpacker){e.stunT=S.t+2;e.calm=e.stunT+CALM;return}
  e.back=Math.min(990,100+PIT.slide*(KIND[e.k].tough?PIT.tough:1)/PIT.time/KIND[e.k].sp*100);   // `held` above 1000 means something else
  e.backT=e.wash=S.t+secs;e.calm=Math.max(e.calm||0,e.backT)   // step() stops them where their way begins
}
/* Whoever is in the way of someone sliding goes along */
function sweepAlong(){
  const on=S.en.filter(e=>e.wash>S.t&&e.hp>0);if(!on.length)return;
  for(const o of S.en)if(!(o.wash>S.t)&&o.hp>0&&!o.aloft&&!o.drag&&!(S.t<(o.slid||0))){
    const e=on.find(e=>e.d>=o.d-4&&e.d-o.d<25&&Math.hypot(e.at[0]-o.at[0],e.at[1]-o.at[1])<30);
    if(e)washAway(o,e.wash-S.t)
  }
}
/* Buckets. Host only; a guest sends {k:'spill',i}. Returns why not, or nothing if it worked. */
function spill(p,i){
  const q=M.buckets?.[i],w=S?.pit?.[i];
  if(!q||!w||S.over||S.gold[p]==null)return 'Nothing to spill';
  if(w.f<1)return w.f>0?'Still filling':'Empty. Mist fills it again.';
  const on=S.en.filter(e=>e.hp>0&&e.at&&!e.aloft&&!e.drag&&onGround(q,...e.at,PIT.slack));
  if(!on.length)return 'Nobody to wash away';   // the water isn't wasted on a slip of the thumb
  w.f=0;
  for(const e of on)washAway(e,PIT.time);
  S.shots.push([0,-70,Math.round(q[0]),Math.round(q[1]/K),i]);
  return ''
}
const bucketAt=(x,y,slop=0)=>(M.buckets||[]).findIndex(([a,b])=>Math.hypot(a-x,b/K-y)<=PIT.r+slop);
/* Every tick, once everyone has moved and before anything is aimed */
function groundTick(){
  if(M.coral){
    S.reef||=M.coral.map(()=>1);
    const keep=S.towers.filter(t=>PLANT[t.k].keeper),tended=M.coral.map(c=>Math.min(1,...keep.filter(t=>onGround(c,t.x,t.y,reach(t))).map(t=>row(t).keeper)));   // the urchin's gardens
    for(const e of S.en){
      const went=e.d-(e.was??e.d);e.was=e.d;
      if(went<=0||e.hp<=0||e.aloft)continue;
      M.coral.forEach((c,i)=>{
        if(!onGround(c,...e.at,LANE))return;
        const had=(e.cor||=M.coral.map(()=>0))[i],n=Math.min(went/c[2],1-had);if(!(n>0))return;
        e.cor[i]=had+n;const hurt=n*bleaches(e)/(REEF.wear*waveSize(e.w))*tended[i],was=S.reef[i];
        bleach(i,hurt);if(e.k===kind.collector)(e.took||=M.coral.map(()=>0))[i]+=was-S.reef[i]
      })
    }
  }
  if(M.mist){
    const step=mistAt(S.wave),smoke=S.zones.filter(z=>z.type===2),lamps=S.en.filter(e=>e.k===kind.glowstick&&e.hp>0&&!e.aloft);
    for(const e of S.en)e.fog=!e.aloft&&(inStep(step,...e.at)||smoke.some(z=>Math.hypot(z.x-e.at[0],z.y-e.at[1])<=z.r))&&!hexed(e)&&!lamps.some(o=>Math.hypot(o.at[0]-e.at[0],o.at[1]-e.at[1])<=LAMP)
  }
  if(M.buckets){
    sweepAlong();
    S.pit||=M.buckets.map(()=>({f:0,w:0}));
    const rats=S.towers.filter(t=>PLANT[t.k].fills);
    M.buckets.forEach((q,i)=>{const w=S.pit[i],[x,y]=[q[0],q[1]/K];
      const rat=w.f<1&&S.wave&&rats.find(t=>Math.hypot(t.x-x,t.y-y)<=reach(t));if(rat&&(w.f+=TICK/row(rat).fills)>=1-1e-9)w.f=1;   // the hornet hoverfly's
      if(w.f<1&&w.w!==S.wave&&misty(x,y)&&(w.f+=TICK/PIT.fill)>=1-1e-9){w.f=1;w.w=S.wave}   // once each time the mist comes by
      if(w.f===1&&S.en.some(e=>e.k===kind.watergun&&e.hp>0&&!e.aloft&&Math.hypot(e.at[0]-x,e.at[1]-y)<=Math.max(75,q[2]*.4))){w.f=0;S.shots.push([0,-71,Math.round(x),Math.round(y),i])}
    })
  }
}
/* A defeated Coral Collector's bag goes back where it came from */
function giveBack(e){if(e.took&&S.reef)e.took.forEach((n,i)=>{S.reef[i]=Math.min(1,S.reef[i]+n)})}
/* For guests: [health of each garden, how full each bucket is], in percent. Left out where a stage has neither. A garden with any life left never shows as 0. */
const groundState=()=>M.coral||M.buckets?[(M.coral||[]).map((_,i)=>Math.ceil((S.reef?.[i]??1)*100)),(M.buckets||[]).map((_,i)=>Math.floor((S.pit?.[i].f||0)*100+1e-6))]:undefined;
/* The humans of Worlds 6 and 7 */
function wildEnemy(e,k,x,y,ready,time){
  if(e.born===undefined)e.born=time;
  if(k===kind.daytripper&&time<e.born+5)e.boost=30;
  if(k===kind.resortguest&&e.fog)e.boost=15;
  if(k===kind.lugeracer&&e.hp<e.max/2)e.boost=30;
  if(e.stunT>time){e.boost=0;return}
  if(e.cast){if(time>=e.cast.at)performCast(e)}
  else if(ready){
    if(k===kind.vlogger){e.nextMove=time+7;for(const t of S.towers)if(row(t).pet&&insideField(e,t.x,t.y,165))t.windUntil=time+3}
    else if(k===kind.peachaser){
      const t=S.towers.filter(t=>row(t).pet&&insideField(e,t.x,t.y,165)&&!(t.noise>time)).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
      if(t){e.nextMove=time+8;t.noise=time+3}
    }else if(k===kind.speedboat){if((e.trips||0)<3){e.nextMove=time+9;e.trips=(e.trips||0)+1;scheduleCast(e,'shuttle',x,y)}}
    else if(k===kind.yachtdj){e.nextMove=time+9;scheduleCast(e,'bass',x,y)}
    else if(k===kind.director){e.nextMove=time+10;scheduleCast(e,'smoke',x,y)}
    else if(k===kind.buggyboss){e.nextMove=time+9;scheduleCast(e,'tow',x,y)}
    else if(k===kind.reclaimer){
      e.nextMove=time+10;
      const near=(M.coral||[]).map((c,i)=>[Math.hypot(c[0]-x,c[1]/K-y),i,c]).filter(([,i])=>(S.reef?.[i]??1)>0).sort((a,b)=>a[0]-b[0])[0];
      if(near)scheduleCast(e,'sand',near[2][0],near[2][1]/K,near[1]);else scheduleCast(e,'permit',...at(keepOn(e.d+170,e.d)))
    }else if(k===kind.magnate){
      const d=e.d+350;   // never within the last stretch: everyone set down has to walk past something
      if(togo(d)>=450){e.nextMove=time+12;scheduleCast(e,'gondola',...at(d),d)}
    }
  }
  const rally=e.rally>time?e.bonus:0,s=e.slowT>time?e.slow:0;
  e.boost=Math.max(e.boost,rally);
  if(k===kind.floatie&&s&&s<100)e.boost+=s/2/(1-s/100);   // held() takes the boost off after the slow, so this leaves half of it
  if(e.bound>time)e.boost=0
}
function landing(e,key,d){const k=kind[key],hp=e.max*KIND[k].hp/KIND[e.k].hp/(KIND[e.k].boss===1?M.miniHp||1:1);S.en.push({id:nid++,k,w:e.w,d,hp,max:hp,at:at(d),owner:e.id})}
function wildCast(e,key,x,y,id,nearby){
  const units=(r,f)=>{for(const t of S.towers)if(insideField(e,t.x,t.y,r))f(t)};
  if(key==='sand'){if(S.reef)bleach(id,.5)}
  else if(key==='shuttle'){
    const L=landingsOf(),here=ways.indexOf(wayAt(e.d)),other=L.filter(l=>!l.includes(here)),to=(other.length?other:L)[(e.trips||0)%(other.length||L.length||1)];
    for(let i=0;i<2;i++)landing(e,'daytripper',ways[(to?to[i%to.length]:here)%ways.length][0]+(1-i)*30)
  }else if(key==='bass')units(200,t=>{t.noise=S.t+4});
  else if(key==='smoke')S.zones.push({x:Math.round(e.at[0]),y:Math.round(e.at[1]),r:SMOKE,type:2,end:S.t+4});
  else if(key==='tow')nearby(260,o=>{if(togo(o.d)>=togo(e.d)&&wayAt(o.d)===wayAt(e.d)){o.rally=S.t+2;o.bonus=100}});
  else if(key==='gondola')for(let i=0;i<3;i++)landing(e,'resortguest',keepOn(id-26*i,id));
  else return false;
  return true
}
/* The signs of these rules on the map. Whatever stays the same between waves is drawn once and kept as a picture. */
let signOf=null,signPics=new Map(),spills=new Map(),blindOf=new Map();
const SIGN_FONT='"Lilita One",sans-serif',signZoom=()=>Math.max(1,Math.min(1.7,.68/sc));   // bigger on a small screen that shows the whole map
/* A picture of w by h around 0,0, painted on first use */
function kept(key,w,h,paint){
  let c=signPics.get(key);if(c)return c;if(signPics.size>90)signPics.clear();
  c=document.createElement('canvas');c.width=w*3;c.height=h*3;c.w=w;c.h=h;const g=c.getContext('2d');g.scale(3,3);g.translate(w/2,h/2);g.lineJoin=g.lineCap='round';g.textAlign='center';paint(g);
  if(document.fonts?.check?.('20px "Lilita One"')!==false)signPics.set(key,c);return c
}
const putSign=(c,x,y,z=1)=>cx.drawImage(c,x-c.w*z/2,y-c.h*z/2,c.w*z,c.h*z);
const lettered=(g,s,x,y,size,c,w=4)=>{g.font='400 '+size+'px '+SIGN_FONT;g.lineWidth=w;g.strokeStyle='#2b2233';g.fillStyle=c;if(w)g.strokeText(s,x,y);g.fillText(s,x,y)};
/* Health of a garden: a sprig of coral and a bar on the edge of its ring, wherever that is furthest from the lane */
function reefMeter(i,h,z){
  const [x,y,r]=M.coral[i],spot=signPics.get('spot'+i)||(()=>{const q=[[x,y+r*K],[x,y-r*K]].map(([a,b])=>[Math.max(62,Math.min(W-62,a)),b]).sort((a,b)=>Math.min(90,laneDist(b[0],b[1]/K))-Math.min(90,laneDist(a[0],a[1]/K)))[0];signPics.set('spot'+i,q);return q})();
  putSign(kept('reef'+h,104,34,g=>{
    const c=h>50?'#ff6f91':h>25?'#ff9d3c':'#ff5238';box(g,'rgba(20,40,60,.3)',-47,-10,98,26,13);box(g,'#2b2233',-49,-13,98,26,13);
    if(h){box(g,'#5a4a63',-22,-8.5,66,17,8.5);box(g,c,-22,-8.5,Math.max(17,66*h/100),17,8.5);box(g,'rgba(255,255,255,.3)',-17,-6.6,Math.max(7,66*h/100-10),4,2)}
    for(const [C,w] of [['#fff6df',7.4],[h?c:'#aeb6bd',4.2]]){g.strokeStyle=C;g.lineWidth=w;g.beginPath();for(const q of [[[-35,8],[-35,-7]],[[-35,3],[-41,-1],[-41,-5]],[[-35,1],[-29,-3],[-29,-7]]]){g.moveTo(...q[0]);q.slice(1).forEach(p=>g.lineTo(...p))}g.stroke()}
    h?lettered(g,h+'%',11,5.6,16,'#fff6df'):lettered(g,'Bleached',12,5.4,15,'#e6eaee',0)
  }),...spot,z)
}
/* The ferry board at a landing: a boat and the next waves it brings. The coming wave is gold, a wave with a boss or miniboss red and crowned */
function ferrySign(list,next){
  const w=52+list.length*38;
  return kept('ferry'+next+'/'+list.map(b=>b.wave+(b.bosses.length?'!':'')),w+16,82,g=>{
    const L=-w/2;g.fillStyle='rgba(15,45,70,.3)';g.beginPath();g.ellipse(3,34,w*.42,5,0,0,7);g.fill();
    for(const x of [L+16,-L-16]){box(g,'#4a2f1c',x-4.5,-26,9,60,3);box(g,'#8a5c34',x-3,-26,3.4,58,2)}
    box(g,'#4a2f1c',L-2,-26,w+4,44,8);box(g,'#b57a45',L,-24,w,40,6.5);box(g,'#cd935a',L,-24,w,18,[6.5,6.5,2,2]);
    g.strokeStyle='rgba(90,52,24,.45)';g.lineWidth=1.3;g.beginPath();for(const [x,y,l] of [[L+8,-14,w*.4],[4,-18,w*.32],[L+12,9,w*.5],[10,12,w*.25]]){g.moveTo(x,y);g.lineTo(x+l,y+.8)}g.stroke();g.lineWidth=2.4;g.beginPath();g.moveTo(L+1,-4);g.lineTo(-L-1,-4);g.stroke();
    /* The boat */
    g.save();g.translate(L+25,-3);const p=(c,...q)=>{g.fillStyle=c;g.beginPath();q.forEach(e=>g.lineTo(...e));g.closePath();g.fill()};
    p('#2b2233',[-20,0],[21,0],[14,14],[-14,14]);box(g,'#2b2233',-14,-11,25,13,3);box(g,'#2b2233',-7,-19,10,10,2);
    p('#fffdf4',[-17,2],[17.6,2],[14.6,8],[-15.4,8]);p('#2a86c4',[-15,8],[14.4,8],[12.4,12],[-12.4,12]);box(g,'#fffdf4',-12,-9,21,11,2);box(g,'#e8503a',-5,-17,6,8,1);for(const x of [-9,-2.6,3.8])box(g,'#2a86c4',x,-6,4,4.4,1);g.restore();
    list.forEach((b,i)=>{const x=L+67+i*38,boss=b.bosses.length,soon=b.wave===next,y=boss?-1:-4;
      box(g,'#2b2233',x-17,y-14.5,34,29,9);box(g,boss?'#e23a34':soon?'#ffc93c':'#fff6df',x-14.6,y-12.1,29.2,24.2,7);
      if(boss){p('#2b2233',[x-13,y-10],[x-14,y-24],[x-6,y-19],[x,y-26],[x+6,y-19],[x+14,y-24],[x+13,y-10]);p('#ffc93c',[x-10,y-12],[x-11,y-20],[x-5.4,y-16],[x,y-22.6],[x+5.4,y-16],[x+11,y-20],[x+10,y-12])}
      lettered(g,b.wave,x,y+7,b.wave>99?15:20,boss?'#fff6df':'#2b2233',boss?3.4:0)})
  })
}
function boardsNow(v){
  const key='boards'+v.wave+(S?.free?'f':'');let all=signPics.get(key);if(all)return all;
  const next=v.wave+1,L=M.landings.length,ahead=ferryBoard(next,L*2+1);
  all=M.gates.slice(0,L).map(([x,y],i)=>{
    const list=ahead.filter(b=>b.main===i).slice(0,2),tall=(M.craft||[])[i]==='dredger',half=(68+list.length*38)/2+6;
    return {list,next,x:Math.max(half,Math.min(W-half,y<150?x+(x<W/2?165:-165):x)),y:y<150?y+6:y-(tall?152:94)}
  }).filter(b=>b.list.length);
  signPics.set(key,all);return all
}
/* Trees that lose a good part of the lane to the mist this wave. The answer only changes with the wave, the tree's place and its range */
function mistBlind(o,wave){
  if(PLANT[o.k].pet)return false;
  const r=reach(o),key=wave+'/'+o.x+'/'+o.y+'/'+Math.round(r);let yes=blindOf.get(key);if(yes!==undefined)return yes;
  if(blindOf.size>400)blindOf.clear();
  let all=0,lost=0;const step=mistAt(wave);
  for(const s of strips)for(let i=0;i<s.length;i+=4){const [x,y]=s[i],d=Math.hypot(x-o.x,y-o.y);if(d>r)continue;all++;if(d>SIGHT&&inStep(step,x,y))lost++}
  yes=lost>0&&lost>=all*.3;blindOf.set(key,yes);return yes
}
const blindEye=()=>kept('eye',44,38,g=>{
  g.fillStyle='rgba(43,34,51,.92)';g.beginPath();g.ellipse(0,0,19.5,16.5,0,0,7);g.fill();g.fillStyle='#fff6df';g.beginPath();g.moveTo(-15,0);g.quadraticCurveTo(0,-17,15,0);g.quadraticCurveTo(0,17,-15,0);g.fill();
  g.fillStyle='#4a9ccf';g.beginPath();g.arc(0,0,6,0,7);g.fill();g.fillStyle='#2b2233';g.beginPath();g.arc(0,0,2.5,0,7);g.fill();
  for(const [c,w] of [['#2b2233',5.6],['#ff5238',3]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(-13,11);g.lineTo(13,-11);g.stroke()}
});
const tapSign=()=>kept('tap',84,58,g=>{
  const path=()=>{g.beginPath();g.roundRect(-34,-23,68,34,13);g.moveTo(-9,9);g.lineTo(0,22);g.lineTo(9,9)};
  path();g.fillStyle=g.strokeStyle='#2b2233';g.lineWidth=7;g.stroke();g.fill();path();g.fillStyle='#35b6ee';g.fill();box(g,'rgba(255,255,255,.35)',-27,-20,54,6,3);lettered(g,'Tap!',0,3,24,'#ffffff',4.5)
});
/* First under everybody, then once more with `over` for what has to stay in sight */
function groundSigns(v,over){
  if(!M.scape)return;
  const t=now(),z=signZoom(),[reef=[],pit=[]]=v.ground||[],x0=-ox/sc-140,x1=(vw-ox)/sc+140,y0=-oy/sc-160,y1=(vh-oy)/sc+160,seen=(x,y)=>x>x0&&x<x1&&y>y0&&y<y1;
  if(signOf!==M){signOf=M;signPics.clear();spills.clear();blindOf.clear()}
  if(over){
    if(M.mist&&v.wave){
      SCAPE.mist(cx,v.wave-1,t);
      for(const o of v.towers)if(seen(o.x,o.y*K)&&mistBlind(o,v.wave))putSign(blindEye(),o.x,o.y*K-ART[PLANT[o.k].a][0][5]/2*size(o)-9,z)
    }
    for(const [i,q] of spills)if(q.pour)SCAPE.splash(cx,i,(t-q.t)/q.ms);
    (M.buckets||[]).forEach(([x,y],i)=>{if(pit[i]!==100||spills.has(i)||!seen(x,y))return;const b=Math.abs(Math.sin(t/260));putSign(tapSign(),x,y-88-b*13,z*(1+.05*b))});
    return
  }
  (M.coral||[]).forEach(([x,y],i)=>{const h=reef[i]??100;if(h>=100||!seen(x,y)&&!seen(x,y+90)&&!seen(x,y-90))return;SCAPE.bleached(cx,i,h);reefMeter(i,h,z)});
  if(M.mist&&v.wave)SCAPE.mistNext(cx,v.wave-1);
  if(M.buckets){
    for(const [a,b,,,i] of v.shots||[])if(a===0&&(b===-70||b===-71))spills.set(i,{t,pour:b===-70,ms:(b===-70?1150:700)/(v.speed||1)});
    for(const [i,q] of spills)if(t-q.t>q.ms)spills.delete(i);
    M.buckets.forEach(([x,y],i)=>{const q=spills.get(i);if(!seen(x,y))return;if(q?.pour)SCAPE.tipping(cx,i,(t-q.t)/q.ms);else SCAPE.water(cx,i,q?1-(t-q.t)/q.ms:(pit[i]||0)/100,t)})
  }
  if(M.landings)for(const b of boardsNow(v))if(seen(b.x,b.y))putSign(ferrySign(b.list,b.next),b.x,b.y,z)
}
const wildSpeed=t=>(1+(M.coral?reefBonus(t.x,t.y,PLANT[t.k].r):0)/100)*(t.noise>S.t?.7:1);
const locals={
  a_spider:'Snare — Webs cancel speed bonuses and reset Momentum.',
  a_heron:'Ambush bonus — Deal 50% more damage to enemies with a speed bonus.',
  t_belian:'Heartwood — Immune to range reduction.',
  t_avicennia:'Roots — Hits remove Shelter protection for 4s.',
  a_mudskipper:'Mud — Landings cancel speed bonuses for 2s and reset Momentum.',
  a_hawksbill:'Shell — Ignore Shelter, armour and bodyguards.'
};
const fieldStage=()=>stage-(STAGES.findIndex(q=>q.world===M.world));
// Display a single tactical cue in the stage picker. No modal during deployment.
const scoutTips={
  uncle:'Hex stops healing',dogwalker:'Releases a dog on defeat',scooter:'Speeds up on straights',
  blower:'Reduces nearby range',excavator:'Attack from behind',organiser:'Speeds up groups',
  zumba:'Summons dancers',swimmer:'Slow near water',blader:'Stun resets speed',
  camper:'Shelters nearby enemies',bbq:'Hex blocks healing',banana:'Releases 3 passengers',tycoon:'Watch marked bases'
};
function scoutButton(keys){
  const first=keys.filter(k=>FIELD[M.world][k][0]===fieldStage());
  const key=M.boss||(M.world>=4?keys[(fieldStage()-1)%keys.length]:first.at(-1))||keys[(fieldStage()-1)%keys.length];
  const btn=document.createElement('button');
  btn.className='pickb scouting';
  btn.innerHTML='<span>'+FIELD[M.world][key][1]+' ›</span><small>'+(scoutTips[key]|| ({4:'Even waves flood blue plots',6:'Protect the coral',7:'Mist hides humans from trees'}[M.world]||'Ridges extend tree range'))+'</small>';
  btn.onclick=()=>fieldBook(true,key);
  return btn
}
function activeField(){
  const roster=[...(M.cast||[]),...(M.minis||AREA[M.area].minis),M.boss];
  return Object.keys(FIELD[M.world]||{}).filter(key=>roster.includes(key)&&FIELD[M.world][key][0]<=fieldStage())
}
function fieldBook(current=false,featured){
  const worlds=current?[M.world]:Object.keys(FIELD).map(Number).filter(w=>WORLDS[w-1]);
  const pages=worlds.map(w=>{
    const keys=current?activeField():Object.keys(FIELD[w]);
    if(featured&&keys.includes(featured))keys.unshift(...keys.splice(keys.indexOf(featured),1));
    return '<h3>'+WORLDS[w-1].n+'</h3>'+(terrainGuide[w]?'<p>'+terrainGuide[w]+(w<6?' Shelter reduces damage by 30%.':'')+'</p>':'')+keys.map(key=>{
      const [,name,skill,rule]=FIELD[w][key];
      return '<article><canvas width="104" height="104" data-foe="'+key+'"></canvas><div><b>'+name+'</b><strong>'+skill+'</strong> — '+rule+'</div></article>'
    }).join('')
  }).join('');
  pop('<h2>'+(current?M.n:'Enemies')+'</h2><div class="scroll field">'+pages+'</div>',[['Done']],'tall');
  for(const c of $('sheet').querySelectorAll('[data-foe]')){
    const name=KIND[kind[c.dataset.foe]].a,[x,y,w,h]=ART[name][0],s=98/Math.max(w,h);
    if(sheet(name).naturalWidth)drawFrame(c.getContext('2d'),sheet(name),x,y,w,h,(104-s*w)/2,(104-s*h)/2,w*s,h*s)
  }
}
const CAST_NAMES={trap:'Animal Trap',bait:'Bait',zumba:'Double Time',tycoon:'Private Security',permit:'Construction Permit',seize:'Land Acquisition',bbq:'Cookout',organiser:'Rally',sand:'Sand Dump',shuttle:'Shuttle',bass:'Heavy Bass',smoke:'Smoke Machine',tow:'Tow Rope',gondola:'Gondola'};
const insideField=(e,x,y,r)=>Math.abs(e.at[0]-x)<r&&Math.abs(e.at[1]-y)<r&&(e.at[0]-x)**2+(e.at[1]-y)**2<r*r;
function reinforce(e,key,count){
  const k=kind[key],start=wayAt(e.d)[0];
  for(let i=0;i<count;i++){
    const d=Math.max(start,e.d-30*(i+1)),hp=e.max*KIND[k].hp/KIND[e.k].hp;
    S.en.push({id:nid++,k,w:e.w,d,hp,max:hp,at:at(d),owner:e.id})
  }
}
function worldHit(e,h,n){
  if(h.bind){e.bound=S.t+h.bind;e.boost=0;e.momentum=0}
  if(h.root)e.exposed=S.t+4;
  if(h.pierce||!n)return n;
  if(e.covered&&!(e.exposed>S.t))n*=.7;
  if(e.k===kind.excavator&&!hexed(e)&&h.by){
    const t=S.towers.find(t=>t.id===h.by);
    if(t){const [x,y]=at(e.d+5);if((x-e.at[0])*(t.x-e.at[0])+(y-e.at[1])*(t.y-e.at[1])>0)n*=.6}
  }
  if(e.k===kind.tycoon&&e.hp>0){
    if(e.finalOffer)n*=.75;
    const g=S.en.find(o=>o.k===kind.bodyguard&&o.owner===e.id&&o.hp>0&&Math.abs(o.d-e.d)<210);
    if(g){const part=Math.min(g.hp,n*.5);const hp=g.hp;g.hp-=part;if(S.report)damageLog(g,hp,h.credit);n-=part}
  }
  return n
}
function scheduleCast(e,key,x,y,id){
  e.cast={key,x:Math.round(x),y:Math.round(y),id,at:S.t+1.6};
}
function performCast(e){
  const {key,x,y,id}=e.cast;e.cast=null;
  const nearby=(r,apply)=>{for(const o of S.en)if(o!==e&&o.hp>0&&insideField(o,x,y,r))apply(o)};
  if(key==='zumba'||key==='organiser'||key==='bait'){
    const dance=key==='zumba';
    if(dance)reinforce(e,'dancer',3);
    nearby(250,o=>{o.rally=S.t+(dance?5:4);o.bonus=dance?40:20})
  }else if(S.hunt&&huntCast(e,key,x,y,id,nearby)||wildCast(e,key,x,y,id,nearby));
  else if(key==='bbq')nearby(235,o=>{if(!hexed(o))o.hp=Math.min(o.max,o.hp+o.max*.12)});
  else if(key==='tycoon')reinforce(e,'bodyguard',2);
  else if(key==='permit')S.zones.push({x,y,r:105,end:S.t+6,type:1});
  else if(key==='seize'||key==='trap'){const t=S.towers.find(t=>t.id===id);if(t)t.disabledUntil=S.t+3}
}
function worldTick(){
  const time=S.t,stageNo=fieldStage(),coast=M.world===3;
  S.zones=S.zones.filter(z=>z.end>time);
  for(const t of S.towers)t.status=t.disabledUntil>time?2:t.windUntil>time||M.world===5&&stormPenalty(S.wave,PLANT[t.k])?1:t.noise>time?3:0;
  // A cast can inspect later enemies, including ones spawned on this tick.
  for(const e of S.en)if(!e.at){e.at=at(e.d);if(KIND[e.k].boss)e.nextMove=time+3}
  const length=S.en.length;
  for(let i=0;i<length;i++){
    const e=S.en[i],k=e.k;
    e.covered=false;e.boost=0;
    if(e.hp<=0||e.aloft)continue;
    const [x,y]=e.at,ready=!(e.nextMove>time),stunned=e.stunT>time;
    if(M.world>=6&&wild.has(k)){wildEnemy(e,k,x,y,ready,time);continue}
    if(M.world>=4||M.run&&runReserve.has(k)){reserveEnemy(e,k,x,y,ready,time);continue}
    if(k===kind.tycoon&&!e.finalOffer&&e.hp<e.max*.25){e.finalOffer=true;reinforce(e,'bodyguard',3)}
    if(stunned||e.bound>time)e.momentum=0;
    if(stunned)continue
    if(k===kind.uncle&&!coast){
      if(!e.nextMove)e.nextMove=time+9;
      else if(ready){e.nextMove=time+9;e.restUntil=time+1;if(!hexed(e))e.hp=Math.min(e.max,e.hp+e.max*.08)}
    }else if(k===kind.scooter&&!coast&&stageNo>=3){
      const [a,b]=at(e.d+28),[c,d]=at(Math.max(wayAt(e.d)[0],e.d-28));
      e.momentum=Math.hypot(a-c,b-d)<55.9?0:Math.min(35,(e.momentum||0)+TICK*14)
    }else if(k===kind.blower&&!coast&&stageNo>=4&&ready){
      e.nextMove=time+6;
      for(const t of S.towers)if(row(t).a!=='t_belian'&&insideField(e,t.x,t.y,175))t.windUntil=time+3
    }else if(k===kind.swimmer&&!(e.slowT>time)&&(M.off||[]).some(o=>within(o,x,y,170)))e.boost=30;
    else if(k===kind.blader&&stageNo>=2)e.momentum=Math.min(40,(e.momentum||0)+TICK*8);
    else if(k===kind.camper&&stageNo>=3&&ready){
      if(e.nextMove)S.zones.push({x:Math.round(x),y:Math.round(y),r:135,type:0,end:time+5});
      e.nextMove=time+(e.nextMove?10:3)
    }else if(KIND[k].boss){
      const key=KIND[k].a.slice(2);
      if(key==='zumba'&&e.hp<e.max*.3&&!e.encore){e.encore=true;e.nextMove=Math.min(time+4,e.nextMove||time)}
      if(e.cast){if(time>=e.cast.at)performCast(e)}
      else if(ready&&CAST_NAMES[key]&&!(key==='organiser'&&stageNo<3)){
        e.nextMove=time+(e.encore?4:key==='bbq'?7:key==='tycoon'?6:8);
        if(key==='tycoon'){
          const turn=e.turn||0;e.turn=turn+1;
          if(turn%3===1){
            for(let j=0;j<20;j++){
              const a=j*2.4,X=x+Math.cos(a)*190,Y=y+Math.sin(a)*190;
              if(!blocked(X,Y,0,S.towers)){scheduleCast(e,'permit',X,Y);break}
            }
          }else if(turn%3===2&&S.towers.length){
            const t=S.towers.reduce((a,b)=>Math.hypot(a.x-x,a.y-y)<Math.hypot(b.x-x,b.y-y)?a:b);
            scheduleCast(e,'seize',t.x,t.y,t.id)
          }
        }
        if(!e.cast)scheduleCast(e,key,x,y)
      }
    }
    if(e.bound>time)e.momentum=0;
    e.boost=e.bound>time?0:Math.round(Math.max(e.boost,e.momentum||0,e.rally>time?e.bonus:0))
  }
  for(const z of S.zones)if(!z.type)for(const e of S.en)if(insideField(e,z.x,z.y,z.r)&&!(e.exposed>time))e.covered=true;
  if(S.run)runTick();
  if(S.hunt)huntTick()
}
// Sparse, transient visual state. A dropped snapshot self-corrects on the next one.
function fieldState(){
  if(!FIELD[M.world])return;
  const effects=[];
  for(const t of S.towers)if(t.status&&!(t.status===1&&stormPenalty(S.wave,PLANT[t.k])))effects.push([t.id,t.status]);
  for(const e of S.en)if(e.cast)effects.push([0,e.cast.key,e.cast.x,e.cast.y,e.id]);
  for(const z of S.zones)effects.push([0,z.type,z.x,z.y]);
  return effects.length?effects:undefined
}
const closedPlot=(effects,x,y)=>effects?.some(([id,type,a,b])=>!id&&type===1&&Math.hypot(a-x,b-y)<105)?'Construction zone':'';

// Flat scenery is baked into the map. Small moving details use local time only.
function petal(g,x,y,w,h,col,angle=0){
  g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,angle,0,7);g.fill()
}
const palms=[];
function wetlandRoots(g,rnd){
  // Knees and breathing roots at the water's edge.
  for(let j=0;j<8;j++){
    const x=rnd()*46-23,y=rnd()*13,h=4+rnd()*11;
    petal(g,x,y,5,2,'#174a4666');
    petal(g,x,y-h/2,2,h/2+1,'#755338',rnd()*.45);
    petal(g,x,y-h,1.5,2,'#cda970')
  }
}
function forestFloor(g,rnd){
  petal(g,0,2,33,16,'#26483440');
  g.rotate(rnd()*3);
  for(let i=0;i<7;i++){
    g.rotate(.91);
    for(let j=0;j<5;j++)for(const s of [-1,1])
      petal(g,6+5*j,3*s,6-j*.5,2.3,i%2?'#a4c957':'#598644',s*.65)
  }
}
function paintHabitat(g,rnd){
  palms.length=0;
  if(!FIELD[M.world])return;
  g.save();
  for(const [type,a,b,c,d] of M.off){
    if(type==='sea'){
      const wash=g.createLinearGradient(0,b,0,d);
      wash.addColorStop(0,M.night?'#f69782aa':'#83ebceac');wash.addColorStop(1,M.night?'#41477dd9':'#1879abc9');
      g.save();g.beginPath();g.rect(a,b+12,c-a,d-b);g.clip();g.fillStyle=wash;g.fill();
      for(let j=0;j<60;j++)petal(g,rnd()*W,b+15+rnd()*(d-b),5+rnd()*24,1.5,'#fffbe354');
      g.restore();
    }else if(M.world===4){
      for(let j=0;j<19;j++){
        g.save();g.translate(a+rnd()*(c-a),j%2?b-12:d-4);
        wetlandRoots(g,rnd);g.restore()
      }
    }else if(M.world===2){
      for(let j=0;j<10;j++){
        const angle=6.28*j/10,x=(a+c)/2+Math.cos(angle)*(c-a)*.34,y=(b+d)/2+Math.sin(angle)*(d-b)*.32;
        const r=10+rnd()*10;petal(g,x,y+3,r,r*.6,'#327579');
        g.fillStyle=j%2?'#7bbb51':'#92cc61';g.beginPath();g.moveTo(x,y);g.ellipse(x,y,r,r*.6,0,.35,6.18);g.fill();
        if(j%3)continue;
        for(let i=-2;i<=2;i++)petal(g,x+i*4,y-6,4,10,i%2?'#ff99b1':'#ffdee2',i*.57);
        petal(g,x,y-2,5,3,'#ffcd49')
      }
    }
  }
  if(M.world===3&&M.night){
    const dusk=g.createLinearGradient(0,0,0,MAP.h);
    dusk.addColorStop(0,'#713c8b55');dusk.addColorStop(.65,'#ff8a4b44');dusk.addColorStop(1,'#ffce7244');
    g.fillStyle=dusk;g.fillRect(0,0,W,MAP.h)
  }
  g.restore()
}
function palmShade(g){
  const m=g.getTransform();
  palms.push([m.e/BG,m.f/BG]);
  petal(g,5,4,39,21,'#79532a26');
  for(let i=0;i<7;i++){g.rotate(.898);petal(g,13,0,18,6,i%2?'#598852':'#48805a')}
  petal(g,0,0,6,6,'#a16e38')
}
function beachParasol(g){
  petal(g,8,8,44,25,'#87582840');
  g.save();g.scale(1,.64);
  for(let j=0;j<10;j++){
    g.rotate(Math.PI/5);g.fillStyle=j%2?'#f16c61':'#fff2cf';g.beginPath();g.moveTo(0,0);g.lineTo(42,0);g.quadraticCurveTo(44,15,34,25);g.fill()
  }
  petal(g,0,0,6,6,'#ffcd57');g.restore()
}
let coastSoundAt=0,coastCalls=0,fieldCues=new Set(),bossBeat=false;
const reducedScenery=matchMedia('(prefers-reduced-motion:reduce)');
function reserveScenery(v,t){
  const wet=M.world===4,high=wet&&highTide(v.wave),rain=!wet&&storm(v.wave);
  cx.save();
  for(let i=M.bands.length-1;i>=0;i--){
    const [x,y,r]=M.bands[i],ridge=i<2;
    const edge=wet?'#a7faff':ridge?'#ffe496':'#bef888';
    oval(x,y,r,wet?(high?'#2395c894':'#72e8eb38'):ridge?'#e3b25966':'#18583c70',edge,3);
    cx.save();cx.translate(x,y);cx.lineWidth=5;cx.strokeStyle=edge;cx.lineCap='round';
    for(let j=-1;j<=1;j++){
      cx.beginPath();
      if(wet){cx.moveTo(-25,j*12);cx.bezierCurveTo(-8,j*12-15,8,j*12+15,25,j*12)}
      else if(ridge){cx.moveTo(-15,10+j*12);cx.lineTo(0,j*12);cx.lineTo(15,10+j*12)}
      else{cx.ellipse(j*15,Math.abs(j)*12,7,16,j*.65,0,7)}
      cx.stroke()
    }
    cx.restore()
  }
  if(rain){
    cx.fillStyle='#27376533';cx.fillRect(0,0,W,MAP.h);
    if(save.set.fx&&!reducedScenery.matches){
      cx.strokeStyle='#dcf3ff91';cx.lineWidth=2;cx.beginPath();
      for(let i=0;i<95;i++){const y=(i*413+t*.66)%MAP.h,x=(i*331-y*.25+W)%W;cx.moveTo(x,y);cx.lineTo(x-7,y+28)}
      cx.stroke()
    }
  }
  cx.restore()
}
function worldScenery(v,t){
  if(!v||!FIELD[M.world]||v.over){bossBeat=false;return}
  const bay=M.world===3||M.world===4;
  if(t>coastSoundAt&&!document.hidden&&level()&&ears?.state==='running'){
    coastSoundAt=t+(bay?5800:7200);
    const call=++coastCalls%6;
    const cue=M.world===5&&storm(v.wave)?['thunder','brook','cicadas','thunder','brook','brook']:bay?['gull','surf','surf','bellPass','surf','surf']:['reedbird','brook','cicadas','brook','bellPass','brook'];
    sound(cue[call],0,call%3===0?.095:.15,.96+.012*call,true)
  }
  if(M.bands)return reserveScenery(v,t);
  if(!save.set.fx||reducedScenery.matches||v.en.length>65)return;
  const s=t/1000;
  cx.save();cx.lineCap='round';
  for(const [type,a,b,c,d] of M.off){
    if(type==='front'||type==='pit')continue;
    const w=c-a,h=d-b;
    if(type==='sea'){
      cx.lineWidth=4;cx.strokeStyle='#fffcebba';
      for(let i=0;i<2;i++){
        cx.beginPath();
        for(let x=0;x<=W;x+=10)cx.lineTo(x,b+13+i*25+Math.sin(x/47)*7+Math.sin(s*1.5+x/110+i)*8+Math.sin(x/17+s)*2);
        cx.stroke()
      }
      const x=95+((s*22)%780),y=b+9+5*Math.cos(s*2);
      petal(cx,x,y,11,6,'#e66f45');
      for(const dir of [-1,1]){
        petal(cx,x+dir*12,y-4+Math.sin(s*6),5,4,'#fa8350');
        petal(cx,x+dir*4,y-6,2,2,'#492e37')
      }
      if(h>200){
        const X=80+((s*6)%820),Y=d-75;
        cx.fillStyle='#375675';cx.fillRect(X-55,Y,110,10);
        for(let i=0;i<6;i++){cx.fillStyle=['#ffa53b','#c75d43','#ebf5dd'][i%3];cx.fillRect(X-51+17*i,Y-11,16,10)}
        cx.fillStyle='#fffcde';cx.fillRect(X+26,Y-23,18,22);cx.fillRect(X+18,Y-25,29,6)
      }
    }else{
      for(let i=0;i<5;i++){
        const f=((s*.065+i*.21)%1)-.5,x=a+w*(.5+(w>h?f*.83:.17*Math.cos(i*7))),y=b+h*(.5+(h>w?f*.81:.16*Math.sin(i*7)));
        cx.strokeStyle='#ffffff75';cx.lineWidth=2;cx.beginPath();cx.ellipse(x,y,11+5*Math.sin(s+i),3,0,0,5);cx.stroke()
      }
    }
  }
  if(bay){
    for(const [x,y] of palms){
      cx.save();cx.translate(x,y);
      cx.rotate(.07*Math.sin(s*1.7+x));
      for(let j=0;j<7;j++){
        cx.rotate(.898);
        cx.fillStyle=j%2?'#418267':'#669956';
        cx.beginPath();cx.moveTo(0,0);cx.quadraticCurveTo(13,-18,39,4);cx.quadraticCurveTo(22,-2,0,4);cx.fill()
      }
      petal(cx,0,0,6,5,'#b0803e');cx.restore()
    }
  }else{
    for(let i=0;i<5;i++){
      const x=105+i*195+Math.cos(s*.68+i)*36,y=260+(i*317)%1290+Math.sin(.83*s+i)*27;
      if(M.night){petal(cx,x,y,10,9,'#ffff893f');petal(cx,x,y,3,3,'#fff686')}
      else{
        for(const j of [-1,1])petal(cx,x+j*6,y-2,7,2.8,'#fffce1cc',j*Math.sin(s*13)*.6);
        petal(cx,x,y,2,7,'#317583',.4)
      }
    }
    const X=(s%42)*140-120;
    if(X<W+120){
      const Y=280+X*.32;
      for(const j of [-1,1])petal(cx,X,Y+j*3,7,29,'#e8e9d9',j*(.4+Math.sin(s*4)*.7));
      petal(cx,X,Y,19,7,'#faf3de');petal(cx,X+17,Y-4,8,5,'#eff0dc');petal(cx,X+29,Y-4,9,2,'#dd9328')
    }
  }
  cx.restore()
}
const fieldMark=e=>(e.covered&&!(e.exposed>S.t)?1:0)|(e.boost>0?2:0)|(e.finalOffer?4:0)|(e.restUntil>S.t?8:0)|(e.elite?16:0)|(S.hunt?huntMark(e):0);
function escortBadge(e,t){
  if(e.k===kind.bodyguard){
    const x=e.x+e.m*13,y=e.y-20;
    cx.fillStyle='#354568';cx.strokeStyle='#f4ce75';cx.lineWidth=2;
    cx.beginPath();cx.moveTo(x-10,y-10);cx.lineTo(x+10,y-10);cx.quadraticCurveTo(x+12,y+5,x,y+12);cx.quadraticCurveTo(x-12,y+5,x-10,y-10);cx.fill();cx.stroke()
  }
  if(e.k===kind.dancer){
    const y=e.y-66+Math.sin(t/95+e.id)*3;
    petal(cx,e.x,y,5,4,'#e44979');cx.fillStyle='#e44979';cx.fillRect(e.x+3,y-13,3,13);cx.fillRect(e.x+4,y-13,6,4)
  }
}
function enemyMark(e,w,t){
  if(e.mark&16){oval(e.x,e.y,w*.62,'#ffc93c66','#2b2233',7);oval(e.x,e.y,w*.62,null,'#ffc93c',4);star(e.x,e.y-ART[KIND[e.k].a][0][5]/2-20,8,cx)}
  if(e.mark&64)oval(e.x,e.y,w*.7,'#74dff24d','#d0faff',6);
  if(e.mark&128)oval(e.x,e.y,w*.62,'#ff8a1f55','#ffe07a',4);
  if(e.mark&1)oval(e.x,e.y,w*.77,'#74dff24d','#d0faff',3);
  if(e.mark&4)oval(e.x,e.y,w*.65,null,'#ffbf25',5);
  if(e.mark&2){
    const x=e.x-e.m*w*.55,y=e.y-10;
    cx.strokeStyle='#fff4bc';cx.lineWidth=3;cx.beginPath();
    for(let j=0;j<2;j++){const a=x-j*9*e.m;cx.moveTo(a,y-5);cx.lineTo(a+5*e.m,y);cx.lineTo(a,y+5)}cx.stroke()
  }
  if(e.mark&8){cx.fillStyle='#c2ff87';cx.fillRect(e.x-7,e.y-65,14,5);cx.fillRect(e.x-2,e.y-70,5,15)}
}
function fieldEffects(v,t,towers){
  if(!FIELD[M.world])return;
  bossBeat=v.en.some(e=>KIND[e.k].boss===2)&&!v.over;
  const next=new Set();
  cx.save();
  for(const [id,type,X,Y,source] of v.field||[]){
    const tower=id?towers.get(id):null;
    if(id&&!tower)continue;
    const x=id?tower.x:X,y=(id?tower.y:Y)*K,warn=typeof type==='string';
    const r=id?39:HUNT_RING[type]||(type===0?135:type===1||type==='permit'?105:type==='seize'||type==='trap'?53:type==='bbq'?235:type===2||type==='smoke'?SMOKE:type==='bass'?200:type==='sand'||type==='gondola'?70:type==='shuttle'?70:type==='tycoon'?70:250);
    const colour=id&&type===1?'#e8ffff':type===0?'#a0f9ff':warn?'#fff089':'#ff7555';
    cx.setLineDash(warn?[12,6]:[]);oval(x,y,r,colour+'24','#462b41aa',6);oval(x,y,r,null,colour,3);cx.setLineDash([]);
    if(warn){
      const token=source+type;next.add(token);
      if(!fieldCues.has(token))sound(M.world===2?'whistle':'works',0,.55,1,true);
      if(type==='seize')oval(x,y,33,null,'#fff8d7',4)
    }else if(!id&&type===0){
      cx.fillStyle='#288fa3';cx.beginPath();cx.moveTo(x-22,y);cx.lineTo(x,y-32);cx.lineTo(x+22,y);cx.fill();
      cx.fillStyle='#fff4bc';cx.beginPath();cx.moveTo(x-10,y);cx.lineTo(x,y-21);cx.lineTo(x+10,y);cx.fill()
    }else{
      cx.strokeStyle=colour;cx.lineWidth=6;cx.beginPath();cx.moveTo(x-12,y);cx.lineTo(x+12,y);cx.stroke()
    }
  }
  fieldCues=next;cx.restore()
}

// Render text after the actors, so large bosses and canopies cannot cover warnings.
function fieldLabels(v){
  if(!v.field)return;
  cx.save();cx.textAlign='center';cx.lineJoin='round';
  for(const [id,type,x,y] of v.field){
    if(id||typeof type!=='string')continue;
    const text=CAST_NAMES[type],size=Math.max(20,12/sc);
    cx.font='900 '+size+'px Nunito,sans-serif';
    const pad=cx.measureText(text).width/2+8;
    const X=Math.min(W-pad,Math.max(pad,x)),Y=Math.max(50,y*K-44);
    cx.lineWidth=6;cx.strokeStyle='#35273c';cx.fillStyle='#fff4b8';
    cx.strokeText(text,X,Y);cx.fillText(text,X,Y)
  }
  cx.restore()
}
