// node --test accounts/autosave.test.mjs — mocked networking and storage only.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../src/account.js',import.meta.url),'utf8');
const tick=()=>new Promise(resolve=>setImmediate(resolve));
function client(storage=new Map(),id='test'){
  const calls=[],handlers={};
  const c=vm.createContext({location:{hostname:'127.0.0.1'},TRY:false,toast(){},queueMicrotask,
    navigator:{onLine:true},AbortController,setTimeout,clearTimeout,
    localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
    addEventListener:(k,f)=>handlers[k]=f,
    packSave:()=>c.snapshot,
    fetch:async(url,opt)=>{
      assert.ok(url.endsWith('/upload'));
      calls.push(JSON.parse(opt.body));
      return c.reply?c.reply():{ok:true,status:200,json:async()=>({saved:true})}
    }
  });
  vm.runInContext(source,c);
  c.user=id;c.snapshot='A';
  vm.runInContext("account={token:'test',player:{id:user}};resumeAuto()",c);
  return {c,calls,handlers,storage}
}
test('new clears bypass repeat limit, which survives reload',async()=>{
  const {c,calls,storage}=client();
  c.queueAuto(true);await tick();
  c.queueAuto(true);await tick();
  c.snapshot='B';c.queueAuto();await tick();
  assert.deepEqual(calls,[{rev:0,snapshot:'A'},{rev:1,snapshot:'B'}]);
  const next=client(storage);
  next.c.queueAuto(true);await tick();assert.equal(next.calls.length,0);
  vm.runInContext('autoState.lastRepeat-=REPEAT_MS',next.c);
  next.c.queueAuto(true);await tick();assert.equal(next.calls[0].rev,2)
});
test('offline queue persists, never crosses accounts',async()=>{
  const {c,storage}=client();c.navigator.onLine=false;
  c.queueAuto();await tick();
  const other=client(storage,'another');other.c.queueAuto();await tick();
  assert.equal(other.calls.length,0);
  const next=client(storage);await tick();
  assert.deepEqual(next.calls,[{rev:0,snapshot:'A'}])
});
test('an older device cannot advance its revision after a conflict',async()=>{
  const {c,calls}=client();
  c.reply=()=>({ok:false,status:409});c.queueAuto();await tick();
  c.queueAuto();await tick();assert.equal(calls.length,1);assert.equal(c.autoReady(),false);
  c.resetAuto(9);c.queueAuto();await tick();assert.equal(calls[1].rev,9)
});
test('a newer event waits for an in-flight upload and uses the next revision',async()=>{
  const {c,calls}=client();let finish;
  c.reply=()=>new Promise(resolve=>finish=resolve);
  c.queueAuto();await tick();c.snapshot='B';c.queueAuto();await tick();
  assert.equal(calls.length,1);
  c.reply=null;finish({status:200,ok:true,json:async()=>({saved:true})});await tick();
  assert.deepEqual(calls[1],{rev:1,snapshot:'B'})
});
test('transient errors retry the queued snapshot and never upload later unrelated changes',async()=>{
  const {c,calls,handlers}=client();c.reply=()=>({ok:false,status:503});c.queueAuto();await tick();
  c.snapshot='unrelated';c.reply=null;await handlers.online();
  assert.deepEqual(calls,[{rev:0,snapshot:'A'},{rev:0,snapshot:'A'}])
});
