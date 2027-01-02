// node --test accounts/cloudgift.test.mjs — the one-time gift for a save that is in the cloud with autosave on. Mocked networking and storage only.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../src/account.js',import.meta.url),'utf8');
const tick=async(n=5)=>{for(let i=0;i<n;i++)await new Promise(r=>setImmediate(r))};
function client({items=[],store={}}={}){
  const pops=[],up=[];
  const ls={getItem:k=>store[k],setItem:(k,v)=>{store[k]=String(v)}};
  const local=new Proxy(ls,{get:(o,k)=>k in o?o[k]:store[k],set:(o,k,v)=>{store[k]=String(v);return true}});
  const c=vm.createContext({location:{hostname:'127.0.0.1'},TRY:false,toast(){},queueMicrotask,navigator:{onLine:true},AbortController,setTimeout:(f,ms)=>ms>1000?0:setTimeout(f,0),clearTimeout,
    localStorage:local,addEventListener(){},packSave:()=>'S',PULL:100,seedPic:'',num:String,sound(){},keep(){},inHub:()=>true,tour:'',summary:()=>'',backupInfo:()=>'',stageCount:()=>3,done:3,
    $:()=>({hidden:true}),shut(){},put(){},save:{codes:[],seeds:0,inv:{}},pop:(h,b)=>pops.push({h,b}),accountURL:'https://x',
    accountAction:(op,p,after)=>{up.push(op);items=[{time:Date.now(),done:3,seeds:0,units:0}];after({})},
    fetch:async(url,opt)=>{if(url.endsWith('/history'))return{ok:true,status:200,json:async()=>({items,rev:items.length})};up.push('auto');return{ok:true,status:200,json:async()=>({saved:true})}}});
  vm.runInContext(source,c);vm.runInContext("account={token:'t',player:{id:'CT-AAA111'}};resumeAuto()",c);
  return {c,pops,up,store}
}
test('a save with no backup is offered the gift, and gets it once it is uploaded',async()=>{
  const {c,pops,up}=client();
  await c.backupNudge();await tick();
  assert.equal(pops.length,1);assert.match(pops[0].h,/500 pulls/);assert.equal(c.save.seeds,0);
  pops[0].b[0][1]();await tick();
  assert.ok(up.length,'it uploads');assert.equal(c.save.seeds,50000);assert.ok(c.save.codes.includes('cloud500'));assert.match(pops.at(-1).h,/500 pulls for backing up/);
  c.cloudAsked=false;vm.runInContext('cloudAsked=false',c);await c.backupNudge();await tick();assert.equal(c.save.seeds,50000,'only once')
});
test('a save that is already in the cloud and autosaving gets it at once, and only once per account on this device',async()=>{
  const store={};
  let {c,pops}=client({items:[{time:Date.now(),done:3,seeds:0,units:0}],store});
  await c.backupNudge();await tick();assert.equal(c.save.seeds,50000);assert.equal(pops.length,1);
  ({c,pops}=client({items:[{time:Date.now(),done:3,seeds:0,units:0}],store}));
  await c.backupNudge();await tick();assert.equal(c.save.seeds,0,'a fresh save on the same account gets none');
});
test('"Not now" offers it again the next time the game is opened, not twice in one visit',async()=>{
  const store={};let {c,pops}=client({store});
  await c.backupNudge();await tick();pops[0].b[1][1]?.();
  await c.backupNudge();await tick();assert.equal(pops.length,1);
  ({c,pops}=client({store}));await c.backupNudge();await tick();assert.equal(pops.length,1);assert.match(pops[0].h,/500 pulls/)
});
