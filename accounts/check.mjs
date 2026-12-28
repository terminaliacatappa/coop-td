// Local Miniflare integration check. Both Workers must share the same D1 binding.
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
const key=randomBytes(24).toString('hex');
const headers={Origin:'http://127.0.0.1:8188','Content-Type':'application/json'};
async function call(op,body={},token,status=200){
 const r=await fetch('http://127.0.0.1:8788/'+op,{method:'POST',headers:token?{...headers,Authorization:'Bearer '+token}:headers,body:JSON.stringify(body)});
 assert.equal(r.status,status,op);
 return r.json()
}
const {token:a}=await call('create',{name:'Tree',colour:1,key});
try{
 const {token:b}=await call('login',{key});
 const list=token=>fetch('http://127.0.0.1:8787/rooms?v=9998',{headers:{...headers,Authorization:'Bearer '+token}});
 assert.equal((await list(a)).status,200);
 assert.equal((await list(b)).status,429);
 const snapshot=i=>{
   const body=btoa(JSON.stringify({maps:3,done:i,save:{inv:{},seeds:i}}));
   const sum=[...body].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7);
   return 'COOPTD.'+body+'.'+sum.toString(36)
 };
 for(let i=0;i<4;i++)await call('upload',{rev:i,snapshot:snapshot(i)},a);
 await call('upload',{rev:3,snapshot:snapshot(0)},b,409);
 assert.deepEqual((await call('history',{},b)).items.map(i=>i.done),[3,2,1]);
 for(let slot=0;slot<3;slot++)assert.equal((await call('download',{rev:4,slot},b)).snapshot,snapshot(3-slot));
 console.log('Account cooldown, save history and conflict checks passed')
}finally{await call('delete',{key},a)}
