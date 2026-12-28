// Run against the local Worker with LOCAL=1. Use a separate directory version for this test.
import assert from 'node:assert/strict';
const url='http://127.0.0.1:8787/rooms?v=9999';
const headers={Origin:'http://127.0.0.1:8191','Content-Type':'application/json'};
const viewer=url+'&guest='+crypto.randomUUID();
assert.equal((await fetch(viewer,{headers})).status,200);
assert.equal((await fetch(viewer,{headers})).status,429);
const list=async()=>{const r=await fetch(url+'&guest='+crypto.randomUUID(),{headers});assert.equal(r.status,200);return r.json()};
const post=async fields=>(await fetch(url,{headers,method:'POST',body:JSON.stringify(fields)})).status;
const row={name:'Plant 1',token:crypto.randomUUID().replaceAll('-',''),code:'BCDF',stage:2,players:1,wave:0,active:false};
assert.equal(await post(row),200);
const [publicRow]=await list();
assert.equal(publicRow.code,row.code);
assert.ok(!('token' in publicRow));
assert.equal(await post({...row,players:4}),200);
assert.deepEqual(await list(),[]);
assert.equal(await post({...row,active:true,wave:8,players:2}),200);
assert.equal((await list())[0].wave,8);
assert.equal(await post({...row,remove:true}),200);
assert.deepEqual(await list(),[]);
if(process.argv.includes('--expiry')){
  assert.equal(await post(row),200);
  await new Promise(resolve=>setTimeout(resolve,151000));
  assert.deepEqual(await list(),[])
}
console.log('Room directory checks passed');
