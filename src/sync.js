/* Manual snapshots. A local restore point survives a reload. Only an accepted latest account backup resumes autosave. */
const UNDO='coopTdBeforeSync',CLOUD='catappa_v3';
function syncMenu(){
  let undo;try{undo=localStorage[UNDO]}catch{}
  const buttons=[['Send save',()=>transfer()],['Receive save',receiveCode]];
  buttons.unshift([account?'Cloud saves':'Sign in for cloud saves',accountCloud]);
  if(supports('6.9')&&tg.CloudStorage)buttons.push(['Telegram backup',cloudMenu]);
  if(undo)buttons.push(['Undo last sync',()=>previewSave(undo)]);
  pop('<h2>Sync saves</h2><p>Open Settings → Sync saves on both devices. Send from the device you want to keep playing from. Keep both screens open until the transfer finishes.</p><p>This copies your progress once. Saves are never merged.</p>',[...buttons,['Cancel']],'tall')
}
function summary(o){return 'Stage '+STAGES[opens(o.done)-1].tag+' · '+num(o.save.seeds)+' Seeds · '+Object.keys(o.save.inv).length+' units'}
function syncError(){pop('<h2>Sync interrupted</h2><p>Check your connection and try again. You can also use Copy save and Load save.</p>',[['Done']])}
function previewSave(raw,cloudRev=null){
  const o=openSave(raw);if(!o)return syncError();
  try{o.save=mend(o.save)}catch{return syncError()}
  pop('<h2>Replace this save?</h2><p><b>Incoming</b><br>'+summary(o)+'</p><p><b>This device</b><br>'+summary({done,save})+'</p><p>We’ll keep a copy of your current save under Undo last sync.</p>',[['Keep this save'],['Replace save',()=>{
    try{
      localStorage[UNDO]=packSave();
      const previous=localStorage[KEY];
      localStorage[KEY]=JSON.stringify(o.save);
      try{localStorage[CAMPAIGN]=JSON.stringify({done:o.done,prior:o.prior})}
      catch(e){localStorage[KEY]=previous;throw e}
    }catch{return pop('<h2>Could not save</h2><p>Check free space and browser storage permissions.</p>',[['Done']])}
    resetAuto(cloudRev);location.reload()
  }]],'tall')
}
function receiveCode(){
  pop('<h2>Receive save</h2><p>Enter the 8 digits on your other device.</p><input id="pair" class="field" inputmode="numeric" maxlength="8" autocomplete="off">',[['Connect'],['Cancel']]);
  const input=$('pair');input.focus();
  $('sheet').querySelector('button').onclick=()=>{if(!/^\d{8}$/.test(input.value))return input.focus();shut();transfer(input.value)}
}
const digits=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>x%10).join('');
let endTransfer=null;
async function transfer(code){
  const sender=!code,id='catappa-save-'+(code||digits(8)),check=digits(6);
  let peer,conn,ended=false,phase='waiting',data='';
  const stop=()=>{if(ended)return;ended=true;clearTimeout(timer);endTransfer=null;peer?.destroy()};
  const fail=()=>{if(!ended){stop();syncError()}};
  const timer=setTimeout(fail,120000);
  endTransfer=stop;
  pop('<h2>Sync saves</h2><p id="pairStatus">Connecting…</p>',[['Cancel',stop]],'pairing');
  const status=msg=>{if(!ended)$('pairStatus').textContent=msg};
  function attach(c){
    if(ended||conn){c.close();return}conn=c;
    c.on('error',fail);c.on('close',fail);
    c.on('open',()=>{if(ended||sender)return;status('Check that both devices show '+check+'. Approve on your other device.');c.send({check})});
    c.on('data',m=>{
      if(ended)return;
      if(sender&&phase==='waiting'&&typeof m?.check==='string'&&/^\d{6}$/.test(m.check)){
        phase='confirm';
        pop('<h2>Send your save?</h2><p>Only approve if your receiving device shows</p><h2>'+m.check+'</h2><p>This shares your entire save.</p>',[['Cancel',stop],['Send now',()=>{
          if(ended)return;
          phase='sending';pop('<h2>Sending…</h2>',[['Cancel',stop]],'pairing');
          const raw=packSave();
          for(let i=0;i<raw.length;i+=8000)c.send({part:raw.slice(i,i+8000)});
          c.send({end:true})
        }]],'pairing')
      }else if(sender&&phase==='sending'&&m?.ok===true){
        stop();pop('<h2>Save sent</h2><p>Review the save on the other device.</p>',[['Done']])
      }else if(!sender&&typeof m?.part==='string'&&data.length+m.part.length<=2000000)data+=m.part;
      else if(!sender&&m?.end===true&&openSave(data)){
        c.send({ok:true});ended=true;clearTimeout(timer);endTransfer=null;setTimeout(()=>peer.destroy(),1500);previewSave(data)
      }else fail()
    })
  }
  try{
    const servers=await relays();if(ended)return;
    peer=newPeer(sender?id:null,servers);peer.on('error',fail);
    peer.on('connection',c=>sender?attach(c):c.close());
    peer.on('open',()=>{if(ended)return;if(sender)status('On the other device choose Receive save and enter '+id.slice(-8)+'. Expires in 2 minutes.');
      else attach(peer.connect(id,{reliable:true,serialization:'json'}))})
  }catch{fail()}
}
/* Publish the pointer only after every piece has been stored. */
function cloudCall(method,...args){
  return inTime(15000,new Promise((resolve,reject)=>tg.CloudStorage[method](...args,(err,v)=>err?reject(err):resolve(v))))
}
async function cloudMenu(){
  pop('<h2>Checking Telegram…</h2>',[],'cloud');
  try{
    const prev=await cloudCall('getItem',CLOUD),old=prev&&JSON.parse(prev);
    const choices=[['Back up this device',()=>pop('<h2>Save to Telegram?</h2><p>'+summary({done,save})+'</p><p>This replaces your backup for this Telegram account.</p>',[['Cancel'],['Back up',()=>cloudSave(prev,old)]])]];
    if(old)choices.push(['Restore backup',()=>cloudRestore(old)]);
    pop('<h2>Telegram backup</h2><p>'+(old?'Last backup on '+new Date(old.time).toLocaleString():'No backup yet.')+'</p><p>Use the same Telegram account on another device to restore it.</p>',[...choices,['Cancel']])
  }catch{syncError()}
}
async function cloudSave(prev,old){
  pop('<h2>Backing up…</h2>',[],'cloud');
  try{
    const parts=packSave().match(/.{1,4000}/g),id=digits(16),keys=parts.map((_,i)=>CLOUD+'_'+id+'_'+i);
    if(keys.length>480)throw Error();
    for(const [i,key] of keys.entries())if(!await cloudCall('setItem',key,parts[i]))throw Error();
    if((await cloudCall('getItem',CLOUD))!==prev)throw Error();
    if(!await cloudCall('setItem',CLOUD,JSON.stringify({id,n:keys.length,time:Date.now()})))throw Error();
    if(old)cloudCall('removeItems',cloudKeys(old)).catch(()=>{});
    pop('<h2>Backup saved</h2>',[['Done']])
  }catch{syncError()}
}
function cloudKeys(o){
  if(!/^\d{16}$/.test(o.id)||!Number.isInteger(o.n)||o.n<1||o.n>480)throw Error();
  return Array.from({length:o.n},(_,i)=>CLOUD+'_'+o.id+'_'+i)
}
async function cloudRestore(old){
  pop('<h2>Loading backup…</h2>',[],'cloud');
  try{const keys=cloudKeys(old),parts=await cloudCall('getItems',keys);previewSave(keys.map(k=>parts[k]).join(''))}catch{syncError()}
}
