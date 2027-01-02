// Cosmetic ranks reuse the lifetime distinct-battle counter, including old saves.
const ranks=['','Bronze','Silver','Gold','Platinum','Diamond'],targets=[0,5,15,30,60,100];
const battles=k=>save.stats.units[PLANT[k].a]?.g||0;
function masterRank(k){
  const n=battles(k);let i=5;while(i&&n<targets[i])i--;return i
}
function masterBadge(k){
  const i=masterRank(k);
  return i?' <span title="'+ranks[i]+'" style="position:absolute;left:5px;top:4px;font-size:17px;color:'+['','#a35329','#70798f','#b57a00','#17846e','#1069cb'][i]+'">◆</span>':''
}
function masterText(k){
  const i=masterRank(k);
  return '<details><summary>Mastery · '+(ranks[i]||'Unranked')+' · '+battles(k)+' battles</summary>'+
    targets.slice(1).map((n,j)=>'<p>'+(i>j?'✓ ':'')+n+' · '+ranks[j+1]+' · '+['Reserve badge','Silver base','Gold deployment pulse','Jade variant','Animated frame'][j]+'</p>').join('')+
    '<small>Deploy once per battle. Cosmetics only, visible to you.</small></details>'
}
let pulseRun='',pulses=new Map();
function masterBase(t,y,r){
  const i=masterRank(t.k);if(i<2)return;
  oval(t.x,y,r*.85,'#bbcce0','#f8ffff',1.5/sc);
  if(i<3)return;
  const time=now(),run=mode==='guest'?gameNow()?.i:S?.id;
  if(run!==pulseRun){pulseRun=run;pulses.clear()}
  if(!pulses.has(t.id))pulses.set(t.id,time);
  const f=(time-pulses.get(t.id))/800;
  if(f<1)oval(t.x,y,r*(1+f),'','rgba(255,196,20,'+(1-f)+')',4/sc);
  if(i===5){
    cx.save();cx.setLineDash([6/sc,4/sc]);cx.lineDashOffset=-time/90/sc;
    oval(t.x,y,r+4/sc,null,'#85faff',2/sc);cx.restore()
  }
}
function masterSprite(t,time){
  normalPlant(t,time);
  // Jade leaves follow the sprite even on mobile canvases without filter support.
  const pos=PLANT[t.k].pet?spotOf(t):t;
  cx.save();cx.translate(pos.x+8,pos.y*K-14);
  cx.strokeStyle='#164e4a';cx.lineWidth=1.4;cx.fillStyle='#61edaa';
  for(const d of [-1,1]){
    cx.beginPath();cx.ellipse(d*4,-3,6,3,-d*.7,0,7);cx.fill();cx.stroke()
  }
  cx.restore()
}
function battleReport(v){
  const game=gameNow(),guest=mode==='guest';
  const data=guest?(guestReport?.id===game?.i&&guestReport?.w===v.wave?guestReport.rows:null):S.report;
  if(!data)return toast('Waiting for battle stats');
  let html='';
  const num=n=>Math.round(Math.max(0,+n||0)).toLocaleString();
  for(let p=0;p<4;p++){
    const rows=Object.values(data).filter(a=>a?.p===p&&Number.isInteger(a.k)&&PLANT[a.k]).sort((a,b)=>b.damage-a.damage);
    if(!rows.length)continue;
    const sum=k=>num(rows.reduce((n,a)=>n+(+a[k]||0),0));
    html+='<details '+(p===me?'open':'')+'><summary><span><b>'+(p===me?'You':playerName(NAME[p])||'Player '+(p+1))+'</b> · '+sum('damage')+' damage · '+sum('kills')+' kills'+(sum('income')!=='0'?' · '+sum('income')+' gold earned':'')+'</span></summary>';
    for(const a of rows){
      html+='<p><b>'+PLANT[a.k].n+'</b> · '+num(a.damage)+' damage · '+num(a.kills)+' kills<br>'+num(a.spent)+' gold spent · '+(+a.spent>0?(a.damage/a.spent).toFixed(1):'—')+' damage/gold'+
        (a.income?'<br>Gold earned · '+num(a.income):'')+
        (a.stun||a.slow||a.hex?'<br>Stuns '+num(a.stun)+' · Slows '+num(a.slow)+' · Hexes '+num(a.hex):'')+
        (a.time?'<br>Symbiosis active · '+num(100*a.active/a.time)+'%':'')+'</p>'
    }
    html+='</details>'
  }
  pop('<h2>Battle stats</h2><div class="scroll">'+(html||'No units deployed.')+'<small>Includes upgrades. Excludes overkill and shared gold. Repeated hits can refresh effects.</small></div>',[['Close']],'tall')
}

const challenges=[
  ['rare','Rares only','Deploy Rare units only.'],
  ['trade','No Merchants','Merchants cannot deploy.'],
  ['crowd','Overpopulation','Double regular enemies at 60% HP each.'],
  ['night','Night Shift','Animals that nap work half as long between naps.'],
  ['one','Monoculture','One deployment per species at a time.'],
  ['life','Last Stand','One life. No healing.'],
  ['cost','Deflation','Each deployment adds 10 gold to future deployments.']
];
function challengeAt(week,i){
  const [rule,title,desc]=challenges[(week*3+i)%7];
  return {week,i,bit:1<<i,stage:1+(week+i*2)%7,rule,title,desc,seeds:250+i*125,sap:20+i*10}
}
function thisWeek(time){
  const week=weekNo(time);
  return [0,1,2].map(i=>challengeAt(week,i))
}
/* How a room's challenge travels: [week, which of the three] */
const weekTag=()=>activeChallenge&&[activeChallenge.week,activeChallenge.i];
const weekFrom=a=>Array.isArray(a)&&Number.isInteger(a[0])&&a[0]>0&&[0,1,2].includes(a[1])?challengeAt(a[0],a[1]):null;
/* These two count each player's own units */
const weekText=c=>c.desc+((c.rule==='one'||c.rule==='cost')&&(mode==='host'||mode==='guest')?' Per player.':'');
function claimed(c){return save.stats.week===c.week&&(save.stats.claims&c.bit)}
let weekPaid='';   // the game that last paid a challenge's reward
/* Runs on every player's own device once the challenge is won. Repeats do nothing. */
function claimWeekly(){
  const c=activeChallenge,T=save.stats;
  if(!c||claimed(c)||weekNo(Date.now())!==c.week||T.week>c.week)return;
  if(T.week!==c.week){T.week=c.week;T.claims=0}
  T.claims|=c.bit;save.seeds+=c.seeds;save.sap+=c.sap;weekPaid=gameNow()?.i;keep();queueAuto()
}
const prize=c=>c.seeds+' Seeds · '+c.sap+' Sap';
const WEEK_TEAM='Edit your team to include an eligible starting unit.';
/* Can this player deploy anything under the active rule? */
const weekReady=()=>team.some(k=>!ruleBlock(k,[])&&grown(k,qOf(k)).cost<=START);
/* The weekly challenges' screen, a place in the hub. In a room the host picks one and it starts at the gate like a stage */
function weekly(){
  const room=roomy(),guest=room&&mode==='guest';
  if(!room){activeChallenge=null;stop();mode='menu';bars(false)}
  const now=Date.now(),list=thisWeek(now),days=Math.max(1,Math.ceil((tripReset({weekly:true},now)-now)/864e5));
  const button=(c,i)=>{
    const low=room?team4().filter(p=>upTo(p)<c.stage):[],locked=c.stage>opens(done);
    if(guest)return '';
    return '<button class="pickb" data-week="'+i+'" '+(locked?'disabled>Clear stage '+STAGES[c.stage-2].tag:low.length?'disabled>Locked for '+whoIs(low):room?'>Choose for the room':claimed(c)?'>Replay':'>Play')+'</button>'
  };
  show('weekly','<div class="card" id="team"><h2><span>Weekly challenges</span><span>'+days+(days===1?' day':' days')+'</span></h2><div class="scroll">'+
    list.map((c,i)=>'<div class="trip"><b>'+STAGES[c.stage-1].tag+' · '+c.title+'</b><p>'+weekText(c)+'</p><small>'+prize(c)+(claimed(c)?' · Claimed':'')+'</small>'+button(c,i)+'</div>').join('')+
    '<small>One reward per challenge'+(room?' and player':'')+'. New ones on Monday at midnight.</small></div></div>'+(guest?'<p class="hostWait">The host picks</p>':'')+'<div class="row2"><button class="small" id="mT">Edit team</button><button class="small" id="mB">Back</button></div>');
  $('veil').firstChild.classList.add('wide');$('mT').onclick=()=>choose(weekly);$('mB').onclick=hub;
  for(const b of $('veil').querySelectorAll('[data-week]'))b.onclick=()=>{
    const c=list[b.dataset.week];
    if(weekNo(Date.now())!==c.week)return weekly();
    want=c.stage;
    if(room){
      weekPick=c;shareLobby();hub();
      if(!activeChallenge)toast(holdMsg(),4000);else if(!weekReady())toast(WEEK_TEAM,4000);
      return
    }
    activeChallenge=c;
    if(!weekReady()){activeChallenge=null;return toast(WEEK_TEAM)}
    setStage(c.stage);soloGo();bar()
  }
}
function weeklyResult(v){
  const c=activeChallenge,alone=mode==='solo';
  show('over','<h1>'+c.title+'</h1><div class="card">'+(v.won?weekPaid&&weekPaid===gameNow()?.i?prize(c):claimed(c)?'Reward already claimed':'Challenge expired':'Overrun on wave '+v.wave)+'</div><button id="recap">Battle stats</button>'+
    (alone?'<button id="retryWeekly">Retry</button><button id="backWeekly">Weekly challenges</button>':(mode==='guest'?HOST_WAIT:'<button class="main" id="mC">Return to hub</button>')+'<button class="small" id="mB">Leave room</button>'));
  $('recap').onclick=()=>battleReport(v);
  if(alone){$('retryWeekly').onclick=restart;$('backWeekly').onclick=weekly}
  else{if($('mC'))$('mC').onclick=toLobby;$('mB').onclick=hub}
}

// Only friend codes and display names are kept on this device. No background polling.
function recentPlayers(){
  try{return JSON.parse(localStorage['recent:'+account.player.id]||'[]').filter(p=>/^FC-[A-F0-9]{12}$/.test(p.id)).slice(0,12)}catch{return []}
}
function rememberPlayers(){
  if(!account||mode==='solo')return;
  const mine=account.player.friendCode,list=recentPlayers();
  for(const p of here){
    const id=roster[p]?.friendCode;
    if(!id||p===me||id===mine)continue;
    const i=list.findIndex(r=>r.id===id);if(i>=0)list.splice(i,1);
    list.unshift({id,name:playerName(NAME[p])})
  }
  try{localStorage['recent:'+mine]=JSON.stringify(list.slice(0,12))}catch{}
}
let socialCache=null;
function friendPanel(){
  if(!account)return toast('Sign in to use Friends.');
  const user=account,id=user.player.id,hosting=mode==='host';
  if(socialCache?.id!==id)socialCache={id,next:0};
  const cache=socialCache;
  pop('<h2>Friends</h2><div class="scroll" id="social"></div>',[['Close']],'tall');
  const box=$('social');
  const current=()=>account===user&&$('social')===box;
  async function request(action='list',peer,unit){
    if(cache.busy)return toast('Updating friends…');
    if(action==='list'&&Date.now()<cache.next)return toast('Refresh in '+Math.ceil((cache.next-Date.now())/1000)+'s');
    cache.busy=true;
    try{
      const res=await inTime(9000,fetch(accountURL+'/friends',{method:'POST',headers:{Authorization:'Bearer '+user.token,'Content-Type':'application/json'},
        body:JSON.stringify({action,peer,unit,room:action==='invite'?code:undefined})}));
      const data=await res.json();
      if(!res.ok)throw Error(data.error||'Could not update friends.');
      cache.data=data;cache.next=Date.now()+10000;
      if(current()&&action==='invite')toast('Invite sent for 10 minutes.')
    }catch(e){if(current())toast(e.message||'Could not update friends.')}
    finally{cache.busy=false;if(current())render()}
  }
  function render(){
    const contacts=cache.data?.contacts||[];
    box.replaceChildren();
    function add(tag,text,parent=box){
      const el=document.createElement(tag);el.textContent=text;parent.append(el);return el
    }
    function button(label,go,parent){
      const b=add('button',label,parent);b.className='pickb';b.onclick=go;return b
    }
    const label=p=>playerName(p.name)||shadeNames[p.colour]||'Player';
    add('b','Your code · '+(user.player.friendCode||'Sign in again'));
    add('small','Players in your room can see your friend code. Refresh to see requests and invites.');
    button('Refresh',()=>request());
    const field=add('input','');field.className='field';field.placeholder='FC-…';field.maxLength=15;
    button('Send request',()=>request('request',field.value.trim().toUpperCase()));
    if(!cache.data){add('small','Refresh to load friends.');return}
    for(const p of contacts){
      const both=p.sent&&p.received;
      const card=add('details','');card.open=!!p.invite||!p.sent;
      add('summary',(p.favorite?'★ ':'')+label(p)+(both?p.invite?' · Invited':'':p.sent?' · Sent':' · Request'),card);
      add('small',p.id,card);
      if(both){
        const k=kOf(MOVED[p.unit]||p.unit);if(k>=0&&(!PLANT[k].own||owned(k)))add('p','Favourite · '+PLANT[k].n,card);
        if(hosting)button('Invite',()=>request('invite',p.id),card);
        else if(p.invite)button('Join '+p.invite,()=>{shut();newest(p.invite,()=>join(p.invite))},card);
        button(p.favorite?'Unstar':'Star',()=>request('star',p.id),card)
      }else if(!p.sent)button('Accept',()=>request('accept',p.id),card);
      button(both?'Remove':p.sent?'Cancel request':'Decline',e=>{
        if(both&&e.target.textContent==='Remove'){e.target.textContent='Confirm removal';return}
        request('remove',p.id)
      },card)
    }
    if(!contacts.length)add('small','No friends yet.');
    add('b','Your favourite unit');
    const select=add('select','');select.className='field';select.add(new Option('None',''));
    PLANT.forEach((p,k)=>{if(owned(k))select.add(new Option(p.n,p.a))});
    select.value=cache.data.unit||'';button('Save favourite',()=>request('showcase',undefined,select.value));
    const recent=recentPlayers().filter(r=>!contacts.some(p=>p.id===r.id));
    if(recent.length)add('b','Recently played · This device');
    for(const r of recent)button('Add '+label(r)+' · '+r.id,()=>request('request',r.id))
  }
  render();if(!cache.data&&!cache.busy)request()
}
