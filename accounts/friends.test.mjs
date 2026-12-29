import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from './worker.js';
test('friends require reciprocal consent, expire invites and remove both sides',async()=>{
  const db=new DatabaseSync(':memory:');
  const schema=readFileSync(new URL('schema.sql',import.meta.url),'utf8');
  db.exec(schema);db.exec(schema);
  const env={LOCAL:'1',DB:{
    batch:queries=>queries.map(q=>q.run()),
    prepare(sql){const stmt=db.prepare(sql);return {bind(...args){return {
      first(key){const r=stmt.get(...args);return (key?r?.[key]:r)??null},
      run:()=>({meta:stmt.run(...args)}),all:()=>({results:stmt.all(...args)})
    }}}}
  }};
  async function call(user,data={},status=200){
    const body=JSON.stringify(data);
    const req=new Request('https://localhost/'+(user?'friends':'create'),{method:'POST',body,
      headers:{Origin:'http://127.0.0.1:8188','Content-Type':'application/json','Content-Length':String(body.length),Authorization:'Bearer '+user?.token}});
    const res=await worker.fetch(req,env);assert.equal(res.status,status);return res.json()
  }
  const a=await call(null,{name:'One',colour:1,key:'1'.repeat(48)});
  const b=await call(null,{name:'Two',colour:2,key:'2'.repeat(48)});
  const peer=b.player.friendCode,invite={action:'invite',peer,room:'BCDF'};
  await call(a,{action:'accept',peer},400);
  await call(a,{action:'showcase',unit:'a_kampung'});
  await call(a,{action:'request',peer});await call(a,invite,400);
  assert.equal((await call(b)).contacts[0].unit,null);
  await call(b,{action:'accept',peer:a.player.friendCode});
  assert.equal((await call(a,{action:'star',peer})).contacts[0].favorite,1);
  await call(a,invite);
  const profile=(await call(b)).contacts[0];
  assert.equal(profile.id,a.player.friendCode);assert.notEqual(profile.id,a.player.id);assert.equal(profile.invite,'BCDF');assert.equal(profile.unit,'a_kampung');assert.equal(profile.favorite,0);
  db.exec('UPDATE friends SET until_ms=1');
  assert.equal((await call(b)).contacts[0].invite,null);
  await call(a,{action:'remove',peer});
  assert.deepEqual((await call(b)).contacts,[]);
  await call(a,invite,400);
  db.close()
})
