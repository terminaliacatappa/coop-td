const accountURL=location.hostname==='127.0.0.1'?'http://127.0.0.1:8788':'https://catappa-accounts.terminaliacatappa.workers.dev';
let account=null;
try{const a=JSON.parse(localStorage.catappaAccount);if(!TRY&&a?.player?.id&&a.token){account=a;preference=cleanPlayer(a.player)}}catch{}
let accountGameStarted=false;
function loginScreen(){
  stop();mode='menu';bars(false);
  const telegram=!!tg?.initData;
  show('login','<h1>Catappa</h1><div class="card"><h2>Welcome</h2><p>Sign in to play. Stage wins and Apotheotic pulls save to the cloud.</p>'+(telegram?'<small>Telegram creates an account if you haven’t linked one. Already have a Catappa account? Use your key first, then link Telegram in Manage account.</small>':'')+'</div>'+
    (telegram?'<button class="main" id="tgLogin">Continue with Telegram</button>':'')+
    '<button id="register" class="'+(telegram?'small':'main')+'">Create account</button><button id="loginKey">Sign in with key</button>'+
    (account?'<button class="small" id="retrySession">Retry connection</button>':''));
  if(telegram)$('tgLogin').onclick=()=>accountAction('continue',{data:tg.initData,key:newPrivateKey(),...preference});
  $('register').onclick=()=>issueKey('create');
  $('loginKey').onclick=()=>enterKey('login');
  if(account)$('retrySession').onclick=verifySession
}
function verifySession(){
  if(!account)return loginScreen();
  show('login','<div class="card">Checking your account…</div>');
  accountAction('me',{},enterGame)
}
function forgetAccount(){
  clearTimeout(autoTimer);autoAbort?.abort();
  account=null;preference=cleanPlayer(null);
  try{localStorage.removeItem('catappaAccount');preference=cleanPlayer(JSON.parse(localStorage.coopTdPlayer))}catch{}
}
async function accountAction(op,p={},after=accountMenu){
  pop('<h2>Connecting…</h2>',[],'account');
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),12000);
  try{
    const headers={'Content-Type':'application/json'};
    if(account)headers.Authorization='Bearer '+account.token;
    const res=await fetch(accountURL+'/'+op,{headers,method:'POST',body:JSON.stringify(p),signal:abort.signal,redirect:'error'});
    const data=await res.json();
    if(res.status===401){forgetAccount();loginScreen();toast('Session expired. Sign in again.');return}
    if(!res.ok)return pop('<h2>Account</h2><p id="accError"></p>',[['Back',accountBack]]),put('accError',data.error);
    if(['history','download','upload'].includes(op)){shut();after(data);return}
    if(data.player){
      account={token:data.token||account.token,player:data.player};
      preference=cleanPlayer(data.player);
      try{localStorage.catappaAccount=JSON.stringify(account)}catch{toast('Signed in for this session only')}
    }else forgetAccount();
    shut();
    if(!account)return loginScreen();
    if(data.created&&op==='continue'){
      pop('<h2>Welcome to Catappa</h2><p>Keep this private key in a password manager to sign in outside Telegram. Never share it.</p><textarea readonly class="field" rows="3" id="privateKey"></textarea><button class="pickb" id="copyKey">Copy private key</button>',[['Continue',enterGame]],'account');
      return displayKey(p.key)
    }
    if(data.token)return enterGame();
    after()
  }catch{
    pop('<h2>Connection interrupted</h2><p>Check your connection. Check Last upload before retrying an upload. If you created or changed a key, keep it and try signing in. Your local save is untouched.</p>',[['Back',accountBack]])
  }finally{clearTimeout(timer)}
}
function accountBack(){if($('veil').dataset.is==='login'||!account)loginScreen();else accountMenu()}
function newPrivateKey(){return Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,'0')).join('')}
function issueKey(op){
  const key=newPrivateKey();
  pop('<h2>Save your private key</h2><p>Keep this in a password manager. Anyone with it can sign in. We can’t show it again.</p><textarea readonly class="field" rows="3" id="privateKey"></textarea><button class="pickb" id="copyKey">Copy private key</button>'+(op==='rotate'?'<p>This replaces your key and signs out other devices.</p>':''),
    [['I saved it · '+(op==='create'?'Create account':'Replace key'),()=>accountAction(op,{key,...preference})],['Cancel',accountBack]]);
  displayKey(key)
}
function displayKey(key){
  const field=$('privateKey');field.value=key;
  $('copyKey').onclick=async()=>{try{await navigator.clipboard.writeText(key);put('copyKey','Copied')}catch{field.select()}}
}
function enterKey(op){
  const label=op==='login'?'Sign in':op==='unlink'?'Unlink Telegram':'Delete account';
  pop('<h2>'+label+'</h2><p>'+(op==='delete'?'Permanently delete this identity, all cloud backups and all sessions. Your local game stays. ':op==='unlink'?'Other devices will be signed out. ':'')+'Enter your private key.</p><input id="enterKey" type="password" class="field" autocomplete="off" autocapitalize="none">',
    [[label,()=>accountAction(op,{key:input.value.trim().toLowerCase()})],['Cancel',accountBack]]);
  const input=$('enterKey');input.focus()
}
function accountMenu(){
  if(!account)return loginScreen();
  const p=account.player;
  pop('<h2>Your account</h2><p>Public player ID</p><b id="accountID"></b><button class="pickb" id="copyId">Copy ID</button><p id="accountName"></p><small>Sessions last 30 days. '+autoNotice()+'</small>',
    [['Cloud saves',accountCloud],['Edit player',()=>profile(accountMenu)],['Refresh profile',()=>accountAction('me')],['Manage account',manageAccount],['Sign out',()=>accountAction('logout',{},()=>toast('Signed out'))],['Done']]);
  put('accountID',p.id);put('accountName',(preference.name||shadeNames[preference.colour])+' · '+shadeNames[preference.colour]+(p.linked?' · Telegram linked':''));
  $('copyId').onclick=async()=>{try{await navigator.clipboard.writeText(p.id);put('copyId','Copied')}catch{toast(p.id)}}
}
function manageAccount(){
  const actions=[['Replace private key',()=>issueKey('rotate')]];
  if(account.player.linked)actions.push(['Unlink Telegram',()=>enterKey('unlink')]);
  else if(tg?.initData)actions.push(['Link Telegram',()=>accountAction('link',{data:tg.initData})]);
  pop('<h2>Manage account</h2><p>Share only your public player ID. Keep your key private.</p>',[...actions,['Delete account',()=>enterKey('delete')],['Back',accountMenu]])
}

// Opening this screen only reads metadata.
function backupInfo(item){
  return new Date(item.time).toLocaleString()+' · Stage '+STAGES[opens(stageCount(item.done))-1].tag+' · '+num(item.seeds)+' Seeds · '+item.units+' units'
}
function accountCloud(){
  if(!account)return accountMenu();
  accountAction('history',{},({items,rev})=>{
    const buttons=[['Upload save',()=>{
      const raw=packSave();
      pop('<h2>Upload this save?</h2><p>'+summary({done,save})+'</p><p>'+(items.length?'This becomes your latest cloud save. The two previous versions stay available.':'You can download it on another device after signing in.')+'</p>',[['Upload',()=>accountAction('upload',{snapshot:raw,rev},()=>{resetAuto(rev+1);if(!cloudGive())pop('<h2>Save uploaded</h2>',[['Done']])})],['Cancel']])
    }]];
    if(items.length)buttons.push(['Download save',()=>accountAction('download',{slot:0,rev},r=>previewSave(r.snapshot,rev))]);
    if(items.length>1)buttons.push(['Previous saves',()=>pop('<h2>Previous saves</h2><p>Choose a version to preview.</p>',[...items.slice(1).map((item,i)=>[backupInfo(item),()=>accountAction('download',{slot:i+1,rev},r=>previewSave(r.snapshot))]),['Cancel']])]);
    pop('<h2>Cloud saves</h2><p><b>This device</b><br>'+summary({done,save})+'</p><p><b>Last upload</b><br>'+(items.length?backupInfo(items[0]):'No backup yet')+'</p><small>'+autoNotice()+'</small>',[...buttons,['Back',accountMenu]])
  })
}

/* A one-time gift of CLOUD_GIFT[0] pulls for a save that is in the cloud with autosave on: after an upload, after taking the latest cloud save, or at once for
   one that already autosaves. Marked in the save (CLOUD_GIFT[1], so it travels with every backup) and on this device for this account. Until then, each
   time the game is opened the hub offers it in place of the daily nudge. */
const CLOUD_GIFT=[500,'cloud500'],cloudKey=()=>'catappaCloudGift:'+(account?.player?.id||'');
let cloudAsked=false;
function cloudClaimed(){if(save.codes.includes(CLOUD_GIFT[1]))return true;try{return localStorage[cloudKey()]==='1'}catch{return false}}
function cloudGive(){if(TRY||!account||cloudClaimed()||!autoReady())return false;
  save.seeds+=PULL*CLOUD_GIFT[0];save.codes.push(CLOUD_GIFT[1]);try{localStorage[cloudKey()]='1'}catch{}keep();queueAuto();sound('gift',0,.8);
  pop('<h2>'+CLOUD_GIFT[0]+' pulls for backing up</h2><p class="big">'+seedPic+'+'+num(PULL*CLOUD_GIFT[0])+' Seeds</p><p>Your save is in the cloud and autosave is on, so stage wins and Apotheotic pulls back up by themselves.</p>',[['Thanks']]);return true}
/* Once a day, the first time the hub opens, a nudge to upload this save. Only when the cloud's latest save is over a day old and this device has something new
   since, and never over a cloud save that is further along: then it points to Cloud saves instead. "Not today" or an upload puts it off until tomorrow. */
const NUDGE_KEY='catappaBackupNudge',DAY_MS=864e5,dayOf=()=>new Date().toDateString();
let nudging=false;
async function backupNudge(){
  if(nudging||TRY||!account||autoChangedTab||navigator.onLine===false)return;
  const gift=!cloudClaimed()&&!cloudAsked;
  if(!gift)try{if(localStorage[NUDGE_KEY]===dayOf())return}catch{return}
  nudging=true;const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),12000);let data;
  try{const res=await fetch(accountURL+'/history',{method:'POST',redirect:'error',signal:abort.signal,headers:{'Content-Type':'application/json',Authorization:'Bearer '+account.token},body:'{}'});
    if(res.ok)data=await res.json()}catch{}finally{clearTimeout(timer);nudging=false}
  if(!data||!account)return;
  const{items=[],rev}=data,top=items[0],units=Object.keys(save.inv).length,mark=()=>{try{localStorage[NUDGE_KEY]=dayOf()}catch{}};
  const wait=f=>{const go=()=>{if(!inHub()||account==null)return;if(!$('sheet').hidden||typeof tour==='string'&&tour)return void setTimeout(go,2500);f()};go()};
  if(gift){cloudAsked=true;
    if(autoReady()&&top)return wait(cloudGive);   // already backed up and autosaving
    const ahead=top&&(stageCount(top.done)>stageCount(done)||top.units>units);
    return wait(()=>{mark();pop('<h2>Back up your save for '+CLOUD_GIFT[0]+' pulls</h2><p>Upload this save to the cloud once and get <b>'+num(PULL*CLOUD_GIFT[0])+' Seeds</b>. Autosave then keeps it backed up.</p><p><b>This device</b><br>'+summary({done,save})+'</p><p><b>Last upload</b><br>'+(top?backupInfo(top):'No backup yet')+'</p>'+
      (ahead?'<p><b>Your cloud save is further along than this device.</b> Open Cloud saves and download it, or upload over it there. Either one earns the gift.</p>':''),
      ahead?[['Open Cloud saves',accountCloud],['Not now']]:[['Upload now',()=>accountAction('upload',{snapshot:packSave(),rev},()=>{resetAuto(rev+1);if(!cloudGive())pop('<h2>Save uploaded</h2>',[['Done']])})],['Not now']])})}
  if(!top&&!stageCount(done))return;   // nothing won yet, nothing uploaded: ask once there is
  if(top&&(Date.now()-top.time<DAY_MS||stageCount(top.done)===stageCount(done)&&top.seeds===save.seeds&&top.units===units))return mark();
  const ahead=top&&(stageCount(top.done)>stageCount(done)||top.units>units),ask=()=>{if(!inHub()||account==null)return;if(!$('sheet').hidden||typeof tour==='string'&&tour)return void setTimeout(ask,2500);mark();
    pop('<h2>Back up today’s progress?</h2><p>Upload your save so your units and Seeds are safe if this device is lost or cleared.</p><p><b>This device</b><br>'+summary({done,save})+'</p><p><b>Last upload</b><br>'+(top?backupInfo(top):'No backup yet')+'</p>'+
      (ahead?'<p><b>Your cloud save is further along than this device.</b> Check Cloud saves before you upload over it.</p>':''),
      ahead?[['Open Cloud saves',accountCloud],['Not today']]:[['Upload now',()=>accountAction('upload',{snapshot:packSave(),rev},()=>{resetAuto(rev+1);if(!cloudGive())pop('<h2>Save uploaded</h2><p>You’re backed up for today.</p>',[['Done']])})],['Not today']])};
  ask()
}

// One local save, one owning account. Only an upload or an accepted latest
// download establishes a known cloud revision. Reading history never does.
const AUTO_KEY='catappaAutoV1',REPEAT_MS=15*60*1000;
let autoState=null,autoBusy=false,autoTimer,autoRetry=0,autoAbort,autoChangedTab=false;
try{if(!TRY)autoState=JSON.parse(localStorage.getItem(AUTO_KEY))}catch{}
function storeAuto(){
  try{localStorage.setItem(AUTO_KEY,JSON.stringify(autoState))}
  catch{toast('Autosave queue is temporary. Keep this page open.')}
}
function resetAuto(rev){
  clearTimeout(autoTimer);autoAbort?.abort();autoRetry=0;
  if(TRY||!account)return;
  autoChangedTab=false;
  autoState={id:account.player.id,rev,lastRepeat:0,paused:rev==null};
  storeAuto()
}
function autoReady(){
  return !TRY&&account&&autoState?.id===account.player.id&&!autoState.paused&&Number.isSafeInteger(autoState.rev)
}
function autoNotice(){
  if(autoChangedTab)return 'Save changed in another tab. Reload to resume autosave.';
  if(!autoReady())return 'Autosave paused. Upload this save or download the latest backup to resume.';
  if(autoState.expired)return 'Backup pending. Sign in again to resume.';
  if(autoState.pending)return 'Backup pending. Keep playing while we retry.';
  return 'Autosave on · Stage wins and Apotheotic pulls. Repeat wins save once per 15 min.'
}
function resumeAuto(){
  if(TRY||!account)return;
  if(autoChangedTab){toast(autoNotice());return}
  if(!autoState){
    resetAuto(0);
    toast('Cloud autosave on · Stage wins and Apotheotic pulls',4000)
  }
  if(!autoReady())toast('Autosave paused · Check Account → Cloud saves',4000);
  else {delete autoState.expired;if(autoState.pending)flushAuto()}
}
function queueAuto(repeat=false){
  if(!autoReady()){if(autoChangedTab)toast(autoNotice());return}
  const now=Date.now();
  if(repeat&&autoState.lastRepeat&&now>=autoState.lastRepeat&&now-autoState.lastRepeat<REPEAT_MS)return;
  if(repeat)autoState.lastRepeat=now;
  // Wait for record() and reconnect awards. Save only completed events.
  const state=autoState;
  queueMicrotask(()=>{
    if(state!==autoState||!autoReady())return;
    state.pending=packSave();storeAuto();flushAuto()
  })
}
function retryAuto(){
  clearTimeout(autoTimer);
  autoTimer=setTimeout(flushAuto,Math.min(300000,5000*2**autoRetry++))
}
async function flushAuto(){
  if(!autoReady()||autoState.expired||autoBusy||!autoState.pending||navigator.onLine===false)return;
  const state=autoState,token=account.token,snapshot=state.pending;
  const current=()=>state===autoState&&account?.token===token;
  clearTimeout(autoTimer);autoBusy=true;
  const abort=autoAbort=new AbortController(),timer=setTimeout(()=>abort.abort(),12000);
  try{
    const res=await fetch(accountURL+'/upload',{method:'POST',redirect:'error',signal:abort.signal,
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},
      body:JSON.stringify({rev:state.rev,snapshot})});
    if(!current())return;
    if(res.status===401){state.expired=true;toast('Backup pending · Sign in again');return}
    if(res.status===429||res.status>=500){retryAuto();return}
    if(!res.ok){
      state.paused=true;delete state.pending;storeAuto();
      toast('Autosave paused · Check Account → Cloud saves',4000);return
    }
    const data=await res.json();
    if(!current())return;
    if(!data.saved){retryAuto();return}
    state.rev++;autoRetry=0;
    if(state.pending===snapshot)delete state.pending;
    storeAuto()
  }catch{if(current())retryAuto()}
  finally{
    clearTimeout(timer);autoBusy=false;autoAbort=null;
    if(autoReady()&&autoState.pending&&(!current()||state.pending!==snapshot))flushAuto()
  }
}
addEventListener('online',flushAuto);
addEventListener('storage',e=>{
  if(!TRY&&(e.key===AUTO_KEY||e.key==='catappaAccount'||e.key===null)){
    // A second tab may have changed the local save or signed in as someone else.
    clearTimeout(autoTimer);autoAbort?.abort();autoState=null;autoChangedTab=true
  }
});
