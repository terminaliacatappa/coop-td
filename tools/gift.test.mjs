// node --test tools/gift.test.mjs
// The owner's gift, with the real lobby Worker behind it: who can send one, who is paid, and how often.
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import test from 'node:test';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8'),worker=read('directory/worker.js'),players=read('src/players.js');
const pinned=worker.match(/const developer='([0-9a-f]{64})'/)[1],hash=createHash('sha256').update('CT-DEV').digest('hex'),fake=s=>s.replace(pinned,hash);
const tick=()=>new Promise(r=>setTimeout(r,60));
/* A room of pages that share one Worker. ids: each player's account, the host first */
async function room(ids){
  const w={crypto,TextEncoder,URL,Response,Date,DurableObject:class{}};
  runInNewContext(fake(worker).replace(/^import .*/,'').replace('export default','this.worker=').replace('export class Rooms','this.Rooms=class Rooms'),w);
  const box=new w.Rooms(),store=new Map(),names=new Map(ids.map((id,i)=>[createHash('sha256').update(String(i).repeat(64)).digest('hex'),id]));
  box.ctx={storage:{transaction:f=>f(box.ctx.storage),put:(k,v)=>store.set(k,v),get:k=>store.get(k),getAlarm:()=>0,setAlarm(){}}};
  const env={ROOMS:{idFromName:v=>v,get:()=>({fetch:(u,o)=>box.fetch(new Request(u,o))})},DB:{prepare:()=>({bind:t=>({first:()=>({id:names.get(t),name:'Fern'})})})}};
  const net={down:0,calls:0},fetch=async(u,o={})=>{net.calls++;if(net.down-->0)throw Error();return w.worker.fetch(new Request(u,{...o,headers:{Origin:'https://terminaliacatappa.github.io',...o.headers}}),env)};
  const pages=ids.map((id,i)=>{const c={crypto,TextEncoder,fetch,AbortController,clearTimeout,setTimeout:(f,ms)=>ms>3000?setTimeout(f,ms).unref():setTimeout(f,1),directory:'https://x.test/rooms?v=97',gen:1,code:'BCDF',MAX:4,hostP:0,me:i,mode:i?'guest':'host',
      COL:[],NAME:[],localStorage:{},KEY:'s',account:id&&{player:{id},token:String(i).repeat(64)},drawLobby(){},links:[],save:{seeds:0},PULL:100,num:String,keep(){},chatLog:[],CHAT_KEEP:60,chatNew:0,chatFresh(){},chatBadge(){},chatOpen:()=>false,inRoom:()=>true,sound(){},purse:()=>'',$:n=>n==='veil'?{querySelectorAll:()=>[]}:null,chatTo:()=>c.links.length>0};
    runInNewContext(fake(players.slice(0,players.indexOf('function profile(')))+'\nconst now=()=>Date.now(),emoLeft=new Map();'+read('src/signals.js').match(/^function emoOK.*$/m)[0]+
      '\nconst send=(l,m)=>l.to(m);'+read('src/gift.js').replace('giftShow();','')+read('src/chat.js').match(/^function chatPut[^]*?chatBadge\(\)}$/m)[0]+'\npreference={name:"Fern",colour:0};Object.assign(this,{giftSend,giftHear,giftOK,chatPut,unread:()=>chatNew,giftSeen,mayGift,tagged,roster,grants,checking,free(){giftBusy=""}})',c);return c});
  pages.forEach((p,i)=>{if(!i)return;const H=pages[0],up={pid:0},down={pid:i};up.to=m=>{p.sent=m;H.giftHear(down,m)};down.to=m=>p.giftHear(up,m);p.links.push(up);H.links.push(down)});
  for(const[i,p]of pages.entries())await p.roomPlayer(i?'peer'+i:'host');
  return{pages,net,store,seeds:()=>pages.map(p=>p.save.seeds)}}
test('everyone in the room gets 1,000 Seeds, whether the owner hosts or joins',async()=>{
  const a=await room(['CT-DEV','CT-B','CT-C']);await a.pages[0].giftSend();await tick();assert.deepEqual(a.seeds(),[1000,1000,1000]);
  const b=await room(['CT-A','CT-DEV','','CT-D']);await b.pages[1].giftSend();await tick();assert.deepEqual(b.seeds(),[1000,1000,1000,1000]);
  b.pages[1].free();await b.pages[1].giftSend();await tick();assert.deepEqual(b.seeds(),[2000,2000,2000,2000])
});
test('nobody else has the button, and a page altered to show it gets nothing from the Worker',async()=>{
  const r=await room(['CT-A','CT-B']);assert.ok(r.pages.every(p=>!p.mayGift()));const before=r.store.size;
  const res=await r.pages[1].fetch('https://x.test/badge?v=97&code=BCDF&peer=gift-10',{method:'POST',headers:{Authorization:'Bearer '+'1'.repeat(64)}});
  assert.equal(res.status,403);assert.equal(r.store.size,before)
});
test('made-up numbers, the owner\'s name tag, other rooms and old notes pay nothing',async()=>{
  const r=await room(['CT-DEV','CT-B']),[h,g]=r.pages,hear=p=>g.giftHear({pid:0},{k:'gift',proof:p}),note=o=>{const id=crypto.randomUUID();r.store.set('badge:'+id,{code:'BCDF',peer:'gift-10',name:'Fern',until:Date.now()+6*3600000,...o});return id};
  await hear(crypto.randomUUID());await hear([...h.grants.keys()][0]);await hear('x');await hear(null);assert.equal(g.save.seeds,0);
  const s=await room(['CT-DEV','CT-B']);r.store=s.store;
  for(const o of [{code:'BCDG'},{peer:'host'},{until:Date.now()+5*3600000}])await s.pages[1].giftHear({pid:0},{k:'gift',proof:note(o)});
  assert.equal(s.pages[1].save.seeds,0);await s.pages[1].giftHear({pid:0},{k:'gift',proof:note({})});assert.equal(s.pages[1].save.seeds,1000)
});
test('a note pays once per page, and a flood of numbers stops at a few lookups',async()=>{
  const r=await room(['CT-A','CT-DEV']);await r.pages[1].giftSend();await tick();for(let i=0;i<3;i++)await r.pages[0].giftHear({pid:1},r.pages[1].sent);assert.deepEqual(r.seeds(),[1000,1000]);
  const n=r.net.calls;await Promise.all(Array.from({length:500},()=>r.pages[0].giftHear({pid:1},{k:'gift',proof:crypto.randomUUID()})));assert.ok(r.net.calls-n<=15,String(r.net.calls-n))
});
test('a note already paid pays nothing after a reload, in a second tab or with an older save',async()=>{
  const r=await room(['CT-A','CT-DEV','CT-C']),g=r.pages[2];await r.pages[1].giftSend();await tick();assert.equal(g.save.seeds,1000);
  const again=await room(['CT-A','CT-DEV','CT-C']),q=again.pages[2];for(const[k,v]of r.store)again.store.set(k,v);q.localStorage=g.localStorage;q.save.seeds=0;const n=again.net.calls;
  assert.equal(q.giftSeen.size,0);await q.giftHear({pid:0},r.pages[1].sent);assert.equal(q.save.seeds,0);assert.equal(again.net.calls,n);
  await again.pages[1].giftSend();await tick();assert.equal(q.save.seeds,1000)
});
test('a paid gift is one line in the chat, gifts in a row share it, and an unpaid one adds none',async()=>{
  const r=await room(['CT-A','CT-DEV']),[h,o]=r.pages,send=async()=>{o.free();await o.giftSend();await tick()};
  await h.giftHear({pid:1},{k:'gift',proof:crypto.randomUUID()});assert.equal(h.chatLog.length,0);
  await send();for(const p of r.pages){assert.equal(p.chatLog.length,1);assert.equal(p.chatLog[0].s,'Sent everyone 10 pulls · +1000 Seeds')}assert.equal(h.unread(),1);assert.equal(o.unread(),0);
  await send();await send();assert.equal(h.chatLog.length,1);assert.equal(h.chatLog[0].s,'Sent everyone 10 pulls × 3 · +3000 Seeds');
  h.chatPut({s:'hi'},true);await send();assert.equal(h.chatLog.length,3)
});
test('two tabs looking up the same note at once pay it once',async()=>{
  const r=await room(['CT-DEV','CT-B','CT-B']),[h,a,b]=r.pages;b.localStorage=a.localStorage;await h.giftSend();await tick();assert.equal(a.save.seeds+b.save.seeds,1000)
});
test('a lookup that fails is tried again; a gift that could not be written says so',async()=>{
  const r=await room(['CT-DEV','CT-B']),[h,g]=r.pages;r.net.down=1;await h.giftSend();assert.deepEqual(r.seeds(),[0,0]);
  h.free();const was=g.giftHear;h.links[0].to=m=>{r.net.down=2;was({pid:0},m)};await h.giftSend();await tick();assert.deepEqual(r.seeds(),[1000,1000])
});
test('a gift note never gives its bearer the owner\'s name tag',async()=>{
  const r=await room(['CT-DEV','CT-B']),h=r.pages[0];await h.giftSend();const proof=[...r.store.keys()].at(-1).slice(6);
  h.assignPlayer(1,{name:'Fern',proof},'gift-10');await h.checking.get(proof);assert.ok(h.grants.has(proof));assert.equal(h.tagged(1),false)
});
