import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import test from 'node:test';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const worker=read('directory/worker.js'),client=read('src/players.js');
const pinned=worker.match(/const developer='([0-9a-f]{64})'/)[1];
assert.ok(client.includes(pinned));
const dev='CT-DEV',hash=createHash('sha256').update(dev).digest('hex');
const fake=s=>s.replace(pinned,hash);
function setup(){
  const w={crypto,TextEncoder,URL,Response,Date,DurableObject:class{}};
  runInNewContext(fake(worker).replace(/^import .*/,'').replace('export default','this.worker=').replace('export class Rooms','this.Rooms=class Rooms'),w);
  const doRoom=new w.Rooms(),store=new Map();
  doRoom.ctx={storage:{transaction:fn=>fn(doRoom.ctx.storage),put:(k,v)=>store.set(k,v),get:k=>store.get(k),list:()=>store,getAlarm:()=>0,setAlarm:()=>{},sql:{exec:()=>({toArray:()=>[]})}}};
  let calls=0;
  const env={ROOMS:{idFromName:v=>v,get:()=>({fetch:(url,opts)=>doRoom.fetch(new Request(url,opts))})},
    DB:{prepare:()=>({bind:()=>({first:()=>({id:env.id,name:'Fern'})})})},id:dev};
  const directory='https://example.test/rooms?v=44';
  async function fetch(url,opts={}){
    calls++;
    const req=new Request(url,{...opts,headers:{Origin:'https://terminaliacatappa.github.io',...opts.headers}});
    if(opts.body)req.headers.set('Content-Length',String(opts.body.length));
    return w.worker.fetch(req,env)
  }
  const c={directory,crypto,TextEncoder,fetch,AbortController,setTimeout,clearTimeout,gen:1,code:'BCDF',MAX:4,hostP:0,
    COL:['red','green','blue','orange'],NAME:['Red','Green','Blue','Orange'],account:{player:{id:dev},token:'a'.repeat(64)},drawLobby(){}};
  runInNewContext(fake(client.slice(0,client.indexOf('function profile(')))+
    "\npreference={name:'Fern',colour:0};Object.assign(this,{playerHTML,checking,grants,roster})",c);
  return {c,env,calls:()=>calls}
}
test('verified hosts get a boxed tag and a public badge, no account data enters the roster',async()=>{
  const {c}=setup(),host=await c.roomPlayer('host');
  assert.deepEqual(Object.keys(host).sort(),['badgePeer','colour','name','proof']);
  c.assignPlayer(0,host,'host');assert.match(c.playerHTML(0),/devBadge.*\[Catappa\].*Fern/);
  const data={code:c.code,token:'a'.repeat(32),name:'Fern',stage:1,players:1,wave:0,active:false,proof:host.proof};
  const post=()=>c.fetch(c.directory,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  assert.equal((await post()).status,200);
  const list=async()=> (await c.fetch(c.directory)).json();
  const [row]=await list();assert.equal(row.badged,true);assert.ok(!('proof' in row));
  data.proof=undefined;data.badged=true;await post();assert.equal((await list())[0].badged,false)
});
test('a guest badge is bound to the verified room, name and peer, and clears on seat reuse',async()=>{
  const {c}=setup(),guest=await c.roomPlayer('guest-1');
  c.grants.clear();c.assignPlayer(1,guest,'guest-1');await c.checking.get(guest.proof);
  assert.match(c.playerHTML(1),/devBadge/);
  c.code='BCDG';assert.equal(c.playerHTML(1),'Fern');c.code='BCDF';
  c.assignPlayer(1,guest,'guest-2');assert.equal(c.playerHTML(1),'Fern');
  c.assignPlayer(1,{...guest,name:'Other'},'guest-1');assert.equal(c.playerHTML(1),'Other');
  c.assignPlayer(1,{name:'Fern',badged:true},'guest-2');assert.equal(c.playerHTML(1),'Fern')
});
test('ordinary profiles skip registration, and a different signed-in account cannot obtain the tag',async()=>{
  const {c,env,calls}=setup();env.id=c.account.player.id='CT-OTHER';
  assert.equal((await c.roomPlayer('host')).proof,undefined);assert.equal(calls(),0);
  c.account.player.id=dev;
  assert.equal((await c.roomPlayer('host')).proof,undefined);assert.equal(calls(),1)
})
