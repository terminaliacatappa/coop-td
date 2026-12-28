import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';

test('2-8 Double Time can reach an enemy spawned later in the same tick',()=>{
  const src=readFileSync(new URL('../src/worlds.js',import.meta.url),'utf8');
  const boss={id:1,k:0,w:20,d:100,at:[100,0],hp:100,max:100,cast:{key:'zumba',x:100,y:0,at:5}};
  const arrival={id:2,k:1,d:0,hp:10,max:10};
  const S={t:5,en:[boss,arrival],towers:[],zones:[]};
  const c={S,M:{world:2},fieldStage:()=>8,wayAt:()=>[0,500],at:d=>[d,0],nid:3,
    KIND:[{a:'h_zumba',boss:2,hp:100},{hp:10},{hp:5}],kind:{zumba:0,dancer:2}};
  runInNewContext(src.slice(src.indexOf('const CAST_NAMES='),src.indexOf('function fieldState(')),c);
  c.worldTick();
  assert.equal(arrival.boost,40);
  assert.equal(S.en.filter(e=>e.k===2).length,3);
  assert.equal(boss.cast,null)
});
