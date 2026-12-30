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
const terrainGuide={
  4:'Odd waves open the shortcut. Even waves flood blue plots. Units already there stay and deal 20% more damage. Aquatic units can still be placed there and get their full water bonus instead.',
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
  btn.innerHTML='<span>'+FIELD[M.world][key][1]+' ›</span><small>'+(scoutTips[key]|| (M.world===4?'Even waves flood blue plots':'Ridges extend tree range'))+'</small>';
  btn.onclick=()=>fieldBook(true,key);
  return btn
}
function activeField(){
  const roster=[...(M.cast||[]),...(M.minis||AREA[M.area].minis),M.boss];
  return Object.keys(FIELD[M.world]||{}).filter(key=>roster.includes(key)&&FIELD[M.world][key][0]<=fieldStage())
}
function fieldBook(current=false,featured){
  const worlds=current?[M.world]:[2,3,4,5];
  const pages=worlds.map(w=>{
    const keys=current?activeField():Object.keys(FIELD[w]);
    if(featured&&keys.includes(featured))keys.unshift(...keys.splice(keys.indexOf(featured),1));
    return '<h3>'+WORLDS[w-1].n+'</h3>'+(terrainGuide[w]?'<p>'+terrainGuide[w]+' Shelter reduces damage by 30%.</p>':'')+keys.map(key=>{
      const [,name,skill,rule]=FIELD[w][key];
      return '<article><canvas width="104" height="104" data-foe="'+key+'"></canvas><div><b>'+name+'</b><strong>'+skill+'</strong> — '+rule+'</div></article>'
    }).join('')
  }).join('');
  pop('<h2>'+(current?M.n:'Field guide')+'</h2><div class="scroll field">'+pages+'</div>',[['Done']],'tall');
  for(const c of $('sheet').querySelectorAll('[data-foe]')){
    const name=KIND[kind[c.dataset.foe]].a,[x,y,w,h]=ART[name][0],s=98/Math.max(w,h);
    if(sheet(name).naturalWidth)drawFrame(c.getContext('2d'),sheet(name),x,y,w,h,(104-s*w)/2,(104-s*h)/2,w*s,h*s)
  }
}
const CAST_NAMES={trap:'Animal Trap',bait:'Bait',zumba:'Double Time',tycoon:'Private Security',permit:'Construction Permit',seize:'Land Acquisition',bbq:'Cookout',organiser:'Rally'};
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
  }else if(key==='bbq')nearby(235,o=>{if(!hexed(o))o.hp=Math.min(o.max,o.hp+o.max*.12)});
  else if(key==='tycoon')reinforce(e,'bodyguard',2);
  else if(key==='permit')S.zones.push({x,y,r:105,end:S.t+6,type:1});
  else if(key==='seize'||key==='trap'){const t=S.towers.find(t=>t.id===id);if(t)t.disabledUntil=S.t+3}
}
function worldTick(){
  const time=S.t,stageNo=fieldStage(),coast=M.world===3;
  S.zones=S.zones.filter(z=>z.end>time);
  for(const t of S.towers)t.status=t.disabledUntil>time?2:t.windUntil>time||M.world===5&&stormPenalty(S.wave,PLANT[t.k])?1:0;
  // A cast can inspect later enemies, including ones spawned on this tick.
  for(const e of S.en)if(!e.at){e.at=at(e.d);if(KIND[e.k].boss)e.nextMove=time+3}
  const length=S.en.length;
  for(let i=0;i<length;i++){
    const e=S.en[i],k=e.k;
    e.covered=false;e.boost=0;
    if(e.hp<=0||e.aloft)continue;
    const [x,y]=e.at,ready=!(e.nextMove>time),stunned=e.stunT>time;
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
  if(S.run)runTick()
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
  if(M.world>=4)return reserveScenery(v,t);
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
const fieldMark=e=>(e.covered&&!(e.exposed>S.t)?1:0)|(e.boost>0?2:0)|(e.finalOffer?4:0)|(e.restUntil>S.t?8:0)|(e.elite?16:0);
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
    const r=id?39:type===0?135:type===1||type==='permit'?105:type==='seize'||type==='trap'?53:type==='bbq'?235:type==='tycoon'?70:250;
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
