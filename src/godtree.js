/* The Ketapang's own music: four recordings in music/, one piece in all, 60 beats a minute with a big gong every 16 s.
   neutral   plays, quietly, for as long as one stands on the map, in place of the world's tune
   rising    a joint rite. It is entered wherever it has to be for its 64th second, where peak takes over, to fall on the end of the rite, at any game speed
   peak      from there for one gong cycle, then settling, which leads back to neutral
   Nothing is loaded before someone brings The Ketapang into a stage, and the last three only once two are there. A phone that can't read .ogg gets the .mp3,
   which has PAD seconds of the loop's other end on both sides, so that the gap an .mp3 begins with doesn't matter. */
const GODTREE={gain:.62,pad:.5,neutral:{f:'neutral',len:64,loop:1},rising:{f:'rising',len:64},peak:{f:'peak-loop',len:64,loop:1},settling:{f:'settling',len:32}};
const godReels={};let godNow=null,godNext=null,godAmp=null,godMoved=0;   // godNow, godNext: {name, src, fade, at: when its second 0 is or would have been}
async function godLoad(name){const G=GODTREE[name];if(G.asked)return;G.asked=1;
  for(const kind of['ogg','mp3'])try{const r=await fetch('music/godtree-'+G.f+'.'+kind);if(!r.ok)continue;const raw=await r.arrayBuffer(),b=await new Promise((ok,no)=>ears.decodeAudioData(raw,ok,no)?.catch?.(no));
    if(G.asked)godReels[name]={b,pad:kind==='mp3'?GODTREE.pad:0};return}catch{}
  setTimeout(()=>G.asked=0,20000)}   // perhaps the connection is back by then
/* Starts a piece `off` seconds in, at time `at`, fading in over s seconds */
function godPlay(name,at,off,s){const R=godReels[name],G=GODTREE[name],src=ears.createBufferSource(),fade=ears.createGain();src.buffer=R.b;
  if(G.loop){src.loop=true;src.loopStart=R.pad;src.loopEnd=R.pad+G.len}
  fade.gain.setValueAtTime(0,at);fade.gain.linearRampToValueAtTime(1,at+s);src.connect(fade);fade.connect(godAmp);src.start(at,R.pad+off);return{name,src,fade,at:at-off}}
function godStop(p,at,s){if(!p)return;const g=p.fade.gain;g.cancelScheduledValues(at);g.setValueAtTime(1,at);g.linearRampToValueAtTime(0,at+s);try{p.src.stop(at+s+.05)}catch{}}
/* From godNow to another piece right away */
function godTurn(name,off,s=.6){const t=ears.currentTime+.03;if(godNext){try{godNext.src.stop()}catch{}godNext=null;if(godNow){godNow.fade.gain.cancelScheduledValues(t)}}const p=godPlay(name,t,off,s);godStop(godNow,t,s);godNow=p}
/* The next piece at an exact time, so the beat goes on. Scheduled a moment ahead. */
function godAfter(name,at,s=.05){if(godNext||!godReels[name]||at-ears.currentTime>1)return;at=Math.max(at,ears.currentTime+.02);godNext=godPlay(name,at,0,s);godStop(godNow,at,s)}
/* Every frame, from jam(). True while this music is the one to hear. */
function godMusic(stage){const v=stage&&loud()?cur:null,gods=v&&!v.over?v.towers.filter(o=>PLANT[o.k].pet==='god'):[];
  if(stage&&loud()&&crew.some(c=>c?.some(k=>PLANT[k]?.pet==='god'))||gods.length)godLoad('neutral');
  if(gods.length>1)for(const n of['rising','peak','settling'])godLoad(n);
  if(!gods.length||!godReels.neutral){if(godNow){godNext?.src.stop();godStop(godNow,ears.currentTime,.8);godNow=godNext=null;rest=Math.max(rest,now()+1200)}
    if(!stage)for(const n in godReels){delete godReels[n];GODTREE[n].asked=0}   // they take a lot of memory
    return false}
  if(!godAmp){godAmp=ears.createGain();godAmp.gain.value=GODTREE.gain;godAmp.connect(amp)}
  if(!godNow){godNow=godPlay('neutral',ears.currentTime+.03,0,1.5);ears.resume().catch(()=>{})}
  const t=ears.currentTime,joint=gods.map(o=>v.pets?.get(o.id)?.fx).find(f=>f&&f[1]>10),left=joint?(DUET.end-joint[2])/v.speed:0;
  if(godNext&&t>=godNext.at){godNow=godNext;godNext=null}
  const n=godNow.name,since=t-godNow.at;
  if(joint&&left>.8&&godReels.rising&&!(godNext&&godNext.name==='peak')){
    /* On its way already? Then only a change of speed, or a phone that lags behind, moves it. */
    if(n!=='rising'||Math.abs(64-since-left)>1.2&&t-godMoved>4){godMoved=t;godTurn('rising',Math.max(0,64-left))}
    else godAfter('peak',godNow.at+64)}
  else if(n==='rising'){if(since>62.5&&(godReels.peak||godNext))godAfter('peak',godNow.at+64);else if(!joint||since>66)godTurn('neutral',0,1.2)}   // cut short: one of the two was sold
  else if(n==='peak'){const gong=16*Math.max(1,Math.ceil((since-.1)/16));godAfter('settling',godNow.at+gong)}
  else if(n==='settling')godAfter('neutral',godNow.at+32);
  return true}
