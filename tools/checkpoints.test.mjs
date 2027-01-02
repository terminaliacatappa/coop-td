import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
const html=readFileSync(new URL('../src/index.src.html',import.meta.url),'utf8');
function part(a,b){
  const i=html.indexOf(a),j=html.indexOf(b,i);
  assert.ok(i>=0&&j>i);return html.slice(i,j)
}
function device(){
  const c={activeChallenge:null,M:{n:'Park',waves:15,seeds:80},PULL:100,links:[{}],
    S:{id:'run',free:true,wave:31},on:true,V:{run:'run',push(){}},save:{seeds:0,stats:{run:{},tens:{}}},
    writes:0,uploads:0,keep(){c.local=structuredClone(c.save);c.writes++},
    queueAuto(){c.uploads++},send(l,m){c.message=structuredClone(m)}};
  runInNewContext(part('let unsaved=false','const gameNow=')+part('function fromHost(l,m)','/* ---------- host hand-over'),c);
  c.saveCheckpoint({i:'run',w:15,d:15});
  return c
}
test('offline guest retains last confirmed reward with no results screen or five-wave backup',()=>{
  const host=device(),guest=device();
  for(let i=16;i<=28;i++){
    host.S.clearedWave=i;host.publishClear();
    guest.fromHost({},host.message);
    guest.fromHost({},{...host.message,k:'s'});
  }
  assert.equal(guest.local.seeds,1000+Math.floor(2*80*13/15));
  assert.equal(guest.local.stats.run.e,28);assert.equal(guest.uploads,1); // existing wave 20 milestone
  host.S.clearedWave=30;host.publishClear();
  guest.save=structuredClone(guest.local);
  assert.equal(guest.save.stats.run.e,28);
  guest.fromHost({},{...host.message,i:'another'});
  assert.equal(guest.save.stats.run.e,28);
  guest.fromHost({},host.message);guest.fromHost({},host.message);
  assert.equal(guest.local.seeds,2160);
  assert.equal(guest.uploads,2);assert.equal(guest.writes,15)
});
test('migration rollback and intervening games do not repeat payouts',()=>{
  const c=device(),clear=(i,d)=>c.saveCheckpoint({i,w:d+1,d});
  clear('run',28);clear('other',1);c.save=structuredClone(c.local);
  clear('run',25);clear('run',28);
  assert.equal(c.save.seeds,1138);
  clear('run',30);assert.equal(c.local.seeds,2160);
  assert.deepEqual(Array.from(c.local.stats.run.t),[20,30]);
  clear('late',35);clear('late',36);assert.equal(c.local.seeds,2171);
  clear('new',49);clear('new',50);assert.equal(c.local.seeds,3182)
});
