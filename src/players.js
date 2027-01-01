/* Local preference, separate from progression. The host assigns distinct room colours. */
const shades=[...COL,'#17b69b','#ff7fa9','#e87921','#72c632'],shadeNames=[...NAME,'Teal','Pink','Orange','Lime'];
const playerName=s=>typeof s==='string'?Array.from(s.replace(/[^\p{L}\p{N} _-]/gu,'').trim()).slice(0,16).join(''):'';
const cleanPlayer=o=>({name:playerName(o?.name),colour:Number.isInteger(o?.colour)&&shades[o.colour]?o.colour:0});
let preference=cleanPlayer(null),roster=[],highlight=-1;
try{preference=cleanPlayer(JSON.parse(localStorage.coopTdPlayer))}catch{}
const badgeHTML='<span class="devBadge" aria-label="Catappa developer">[Catappa]</span>';
const grants=new Map(),checking=new Map();
const badgeProof=v=>typeof v==='string'&&/^[a-f0-9-]{36}$/.test(v)?v:'';
/* The signed-in account that is the game's owner, once roomPlayer() has looked. Only decides what is shown: the Worker checks the session. GIFT_NOTE: see src/gift.js */
let ownerId='';const GIFT_NOTE='gift-10',isOwner=()=>!!ownerId&&account?.player?.id===ownerId;
const badgeURL=()=>directory.replace('/rooms?', '/badge?');
async function badgeRequest(url,options){
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),3500);
  try{const r=await fetch(url,{...options,signal:abort.signal});return r.ok?await r.json():null}
  catch{return null}finally{clearTimeout(timer)}
}
// The local hint only avoids work for normal accounts. The Worker checks the full ID and session.
async function roomPlayer(peerId){
  const player=cleanPlayer(preference);
  const room=code,g=gen,user=account;
  if(!user?.player?.id)return player;
  if(user.player.friendCode)player.friendCode=user.player.friendCode;
  try{
    const idHash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(user.player.id));
    if([...new Uint8Array(idHash)].map(x=>x.toString(16).padStart(2,'0')).join('')!=='e05503a6de41f9e0a8f0c5d2d3bf79315057aa9f46246fc84751f1e1cd258664'||gen!==g)return player;
    ownerId=user.player.id
  }catch{return player}
  const result=await badgeRequest(badgeURL()+'&code='+room+'&peer='+encodeURIComponent(peerId),
    {method:'POST',headers:{Authorization:'Bearer '+user.token}});
  const proof=badgeProof(result?.proof);
  if(g===gen&&proof){
    player.name=result.name;player.proof=proof;player.badgePeer=peerId;
    grants.set(proof,{code:room,peer:peerId,name:player.name,until:result.until})
  }
  return player
}
function tagged(p){
  const o=roster[p],grant=grants.get(o?.proof);
  return !!(grant&&grant.peer!==GIFT_NOTE&&grant.until>Date.now()&&grant.code===code&&grant.name===o.name&&grant.peer===o.badgePeer&&
    (grant.peer==='host')===(p===hostP)&&roster.findIndex(x=>x?.proof===o.proof)===p)
}
const playerHTML=p=>(tagged(p)?badgeHTML+' ':'')+NAME[p];
const playerLabel=p=>(tagged(p)?'[Catappa] ':'')+NAME[p];
function verifyBadge(proof){
  if(!proof||checking.has(proof)||grants.has(proof)||checking.size>=MAX)return;
  const g=gen;
  const pending=badgeRequest(badgeURL()+'&proof='+proof).then(grant=>{
    if(g!==gen)return;
    checking.delete(proof);
    if(grant&&grant.code===code&&grant.until>Date.now()){
      grants.set(proof,grant);drawLobby();
      if(highlight>=0)focusPlayer(highlight)
    }
  });
  checking.set(proof,pending)
}
function announceJoin(p,back){
  const o=roster[p],showJoin=()=>{if(roster[p]===o&&here.includes(p))toast(playerLabel(p)+(back?' is back':' joined'))};
  Promise.resolve(checking.get(o.proof)).then(showJoin)
}
function assignPlayer(p,raw,peerId){
  const o=cleanPlayer(raw),used=new Set(roster.map((q,i)=>i===p?null:q?.colour));
  if(typeof raw?.friendCode==="string"&&/^FC-[A-F0-9]{12}$/.test(raw.friendCode))o.friendCode=raw.friendCode;
  if(used.has(o.colour))o.colour=shades.findIndex((_,i)=>!used.has(i));
  const proof=badgeProof(raw?.proof);
  if(proof&&typeof peerId==='string'&&peerId.length<=100){
    o.proof=proof;o.badgePeer=peerId;verifyBadge(proof)
  }
  roster[p]=o;COL[p]=shades[o.colour];NAME[p]=o.name||shadeNames[o.colour]
}
function readRoster(list){
  if(!Array.isArray(list))return;
  roster=[];for(let i=0;i<MAX;i++)if(list[i])assignPlayer(i,list[i],list[i].badgePeer)
}
function profile(back=coop){
  let chosen=preference.colour;
  pop('<h2>Your player</h2><label>Display name<input id="nickname" class="field" maxlength="16" placeholder="Use colour name" autocomplete="off"></label><div id="shades">'+shades.map((c,i)=>'<button aria-label="'+shadeNames[i]+'" style="background:'+c+'"></button>').join('')+'</div><small>Use letters, numbers, spaces, _ or -. Colour taken? This room assigns a free one.</small>',
    [['Save player',()=>{
      const next={name:playerName(value.value),colour:chosen};
      if(account)return accountAction('profile',{...next,rev:account.player.rev},back);
      preference=next;
      try{localStorage.coopTdPlayer=JSON.stringify(preference)}catch{toast('Saved for this session only')}
      back()
    }],['Cancel']]);
  const value=$('nickname');value.value=preference.name;
  const buttons=[...$('shades').children];
  buttons.forEach((b,i)=>b.onclick=()=>{chosen=i;buttons.forEach((el,j)=>{el.setAttribute('aria-pressed',i===j);el.textContent=i===j?'✓':''})});
  buttons[chosen].click()
}
function inspectPlayers(){
  if(highlight!==-1)return focusPlayer(-1);
  const towers=cur?.towers||[],players=[...new Set([me,...here,...towers.map(t=>t.p)])];
  pop('<h2>Deployments</h2><div class="scroll"><small>Tap to highlight units. Battle continues.</small>'+players.map(p=>{
    const counts=new Map();let n=0;
    for(const t of towers)if(t.p===p){n++;const key=PLANT[t.k].n+' Lv.'+t.l;counts.set(key,(counts.get(key)||0)+1)}
    return '<button class="owner" style="--owner:'+COL[p]+'"><b>'+playerHTML(p)+(p===me?' (you)':here.includes(p)?'':' (away)')+' · '+n+'</b><small>'+([...counts].map(([k,v])=>v>1?v+' × '+k:k).join(' · ')||'No units deployed')+'</small></button>'
  }).join('')+'</div>',[['Back to battle']],'tall');
  $('sheet').querySelectorAll('.owner').forEach((b,i)=>b.onclick=()=>{shut();focusPlayer(players[i])})
}
function focusPlayer(p){
  highlight=p;
  $('players').innerHTML=p<0?'Players':playerHTML(p)+' ×';
  $('players').style.borderColor=p<0?'':COL[p];
  $('players').setAttribute('aria-label',p<0?'Players':'Clear highlight for '+playerLabel(p))
}
function drawOwners(v){
  if(highlight===-1)return;
  cx.save();
  for(const t of v.towers)if(t.p===highlight){
    const r=PLANT[t.k].r+4/sc,y=t.y*K;
    oval(t.x,y,r,null,'#251f30',8/sc);oval(t.x,y,r,null,COL[t.p],5/sc);
    oval(t.x,y,r+3/sc,null,'#fff8dc',1.6/sc);
    const pos=spotOf(t),x=pos.x,top=pos.y*K-(pos.z||0)-25/sc;
    cx.beginPath();cx.moveTo(x,top);cx.lineTo(x-7/sc,top-10/sc);cx.lineTo(x+7/sc,top-10/sc);cx.closePath();
    cx.lineWidth=3/sc;cx.strokeStyle='#241d2d';cx.stroke();cx.fillStyle=COL[t.p];cx.fill()
  }
  cx.restore()
}
$('players').onclick=inspectPlayers;

/* Only opted-in rooms are advertised. Never publish device IDs, saves or relay details. */
const directory=(location.hostname==='127.0.0.1'?'http://127.0.0.1:8787':'https://catappa-lobbies.terminaliacatappa.workers.dev')+'/rooms?v='+VER;
let listing=null,listingBusy=false,again=false;
function listLabel(){
  if($('listRoom'))$('listRoom').textContent=!listing?'List publicly':listing.error?'Retrying · Make private':listing.live?'Make private':'Listing…'
}
function unlist(){
  const prev=listing;listing=null;listLabel();
  if(prev)removeListing(prev)
}
function removeListing({code,token}){
  fetch(directory,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code,token,remove:true}),keepalive:true}).catch(()=>{})
}
function toggleList(){
  if(listing)return unlist();
  pop('<h2>List this game?</h2><p>Shows your name, code, stage, wave and player count. Anyone with this stage unlocked can join. Hide the room anytime.</p>',
    [['List game',()=>{if(mode!=='host')return;
      listing={code,token:Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')};advertise()
    }],['Stay private']])
}
function wireListing(){
  if(!$('listRoom'))return;
  $('listRoom').onclick=toggleList;listLabel()
}
async function advertise(heartbeat=false){
  if(!listing||mode!=='host')return;
  if(listingBusy){again=true;return}
  const occupied=on?seats.size:links.length,hidden=!!S?.over||occupied>=MAX-1;
  const state=[stage,occupied,on,hidden,NAME[me]].join('/');
  if(!listing.error&&listing.state===state&&(!heartbeat||hidden))return;
  listingBusy=true;const item=listing;
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),8000);
  try{
    const data={code,token:item.token,stage,name:NAME[me],proof:roster[me]?.proof,players:1+occupied,active:!!on,wave:S?.wave||0,remove:hidden};
    const res=await fetch(directory,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:abort.signal});
    if(!res.ok)throw Error();
    item.state=state;item.live=true;item.error=false
  }catch{if(listing===item&&!item.error)toast('Directory unavailable. Share the code instead.',3500);item.error=true}
  finally{
    clearTimeout(timer);listingBusy=false;
    if(item!==listing)removeListing(item);
    listLabel();if(again){again=false;advertise()}
  }
}
setInterval(()=>{if(listing)advertise(true)},60000);
addEventListener('pagehide',e=>{if(!e.persisted)unlist()});
let gamesCache=null,nextBrowse=0,browsePending=null;
const browseKey='catappaNextBrowse';
function remainingBrowse(){
  try{nextBrowse=Math.max(nextBrowse,+localStorage[browseKey]||0)}catch{}
  return Math.max(0,Math.ceil((nextBrowse-Date.now())/1000))
}
function waitBrowse(ms){
  nextBrowse=Date.now()+ms;
  try{localStorage[browseKey]=nextBrowse}catch{}
}
let guestViewer=crypto.randomUUID();
try{guestViewer=localStorage.catappaViewer||guestViewer;localStorage.catappaViewer=guestViewer}catch{}
async function fetchGames(){
  waitBrowse(10000);
  try{
    const target=account?directory:directory+'&guest='+guestViewer;
    const headers=account?{Authorization:'Bearer '+account.token}:{};
    const res=await inTime(8000,fetch(target,{headers,cache:'no-store',redirect:'error'}));
    if(res.status===429){waitBrowse((await res.json()).retry);return}
    if(res.status===401){forgetAccount();loginScreen();toast('Session expired. Sign in again.');return}
    if(!res.ok)throw Error();
    gamesCache=await res.json()
  }catch{gamesCache='Directory unavailable. You can still join with a code.'}
  finally{browsePending=null}
}
function browse(){
  show('browse','<div class="card"><h2>Public games</h2><div id="games" class="scroll" role="status"></div></div><div class="row2"><button class="small" id="refresh">Refresh</button><button class="small" id="backGames">Back</button></div>');
  const box=$('games'),button=$('refresh');
  $('backGames').onclick=coop;
  function tick(){
    if(!button.isConnected)return;
    const n=remainingBrowse();
    button.disabled=!!browsePending||n>0;
    button.textContent=n?'Refresh ('+n+'s)':'Refresh';
    if(button.disabled)setTimeout(tick,250)
  }
  async function refresh(){
    if(!box.isConnected||button.disabled)return;
    if(!remainingBrowse()&&!browsePending)browsePending=fetchGames();
    tick();
    if(browsePending){box.textContent='Looking for games…';await browsePending}
    if(!box.isConnected)return;
    const rooms=gamesCache;
    if(!Array.isArray(rooms)){box.textContent=rooms||'Please wait before refreshing again.';return}
      box.replaceChildren();
      for(const r of rooms){
        const map=rowOf(r.stage);if(!map||r.players>=MAX||!/^[BCDFGHJKLMNPQRSTVWXZ]{4}$/.test(r.code))continue;
        const b=document.createElement('button'),locked=r.active&&!mayPlay(done,r.stage);
        b.className='roomEntry';b.disabled=locked;
        b.textContent=playerName(r.name)+' · '+r.players+'/'+MAX+' · '+(map.run?map.tag:'Stage '+map.tag)+'\n'+(r.active?(r.wave?'Wave '+r.wave:'Preparing'):'Lobby')+' · '+(locked?'Stage locked':'Join');
        if(r.badged===true)b.insertAdjacentHTML('afterbegin',badgeHTML+' ');
        b.onclick=()=>newest(r.code,()=>join(r.code));box.append(b)
      }
      if(!box.children.length)box.textContent='No open games right now. Host a game and list it publicly.'
  }
  button.onclick=refresh;refresh()
}
