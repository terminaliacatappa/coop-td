import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
const s=readFileSync(new URL('../src/index.src.html',import.meta.url),'utf8');
const i=s.indexOf('let out=-1,inn=-1,bAt=-1;'),j=s.indexOf('/* Every tap counts at once',i);assert.ok(i>=0&&j>i);
/* Units are numbers that cost a hundred times as much; drawTeam() and tellTeam() are left out */
const run=body=>runInNewContext(`let team=[1,2,3,4,5,6,7,8],locked=false,left=0,msg='';const TEAM=8,BENCH=4,START=250,save={load:0,loads:[[]],bench:[[]]};let bench=[];const BONDOF=Array.from({length:20},(_,k)=>k===19?-1:k%5),BONDS=[{n:'A'},{n:'B'},{n:'C'},{n:'D'},{n:'E'}],cleanBench=(a,T)=>[...new Set(a)].filter(k=>BONDOF[k]>=0&&!T.includes(k)).slice(0,BENCH);
  const PLANT=Array.from({length:20},(_,k)=>({n:'U'+k,a:'u'+k})),byCost=a=>a.sort((x,y)=>x-y),grown=k=>({cost:k*100}),qOf=()=>0,keep=()=>{},tellTeam=()=>{},drawTeam=()=>{},fixed=()=>locked,put=(_,t)=>{msg=t};
  `+s.slice(i,j)+`const bar=k=>teamTap(k,true,()=>left++),list=k=>teamTap(k,false,()=>left++),is=(...a)=>{assert.equal(team.join(),a.join());assert.equal(out+','+inn,'-1,-1')};`+body,{assert});

test('a full team swaps in two taps, bar or list first',()=>run(`
  bar(3);assert.equal(out,3);list(12);is(1,2,4,5,6,7,8,12);assert.equal(save.loads[0].join(),'u1,u2,u4,u5,u6,u7,u8,u12');
  list(9);assert.equal(inn,9);bar(12);is(1,2,4,5,6,7,8,9);
  list(10);list(11);assert.equal(inn,11);list(9);is(1,2,4,5,6,7,8,11)`));
test('a second tap in the bar removes, a second tap in the list cancels, and the last unit stays',()=>run(`
  bar(3);bar(4);assert.equal(out,4);bar(4);is(1,2,3,5,6,7,8);list(4);is(1,2,3,4,5,6,7,8);
  list(9);list(9);is(1,2,3,4,5,6,7,8);list(8);is(1,2,3,4,5,6,7);
  team=[1];bar(1);bar(1);is(1);assert.equal(msg,'Keep at least one.');list(1);is(1);bar(1);list(2);is(2)`));
test('nothing changes once the team is locked, and a team without a starter says so',()=>run(`
  locked=true;bar(3);list(9);is(1,2,3,4,5,6,7,8);assert.equal(left,2);locked=false;
  team=[1,5];bar(1);list(6);is(5,6);assert.match(msg,/250 gold/)`));
test('the bench takes four units with a bond, from the list or the team, and gives them back',()=>run(`
  const seat=(i,k)=>{benchSpot(i,()=>left++);if(k!==undefined)list(k)};
  seat(0,9);seat(0,10);assert.equal(bench.join(),'10');seat(3,11);assert.equal(bench.join(),'10,11');
  seat(2,12);seat(3,13);assert.equal(bench.join(),'10,11,12,13');seat(3,14);assert.equal(bench.join(),'10,11,12,14');assert.equal(save.bench[0].join(),'u10,u11,u12,u14');
  seat(1,19);assert.match(msg,/no bond/);assert.equal(bench.join(),'10,11,12,14');
  seat(0);seat(0);assert.equal(bench.join(),'11,12,14');assert.equal(bAt,-1);
  seat(0,3);is(1,2,4,5,6,7,8);assert.equal(bench.join(),'3,12,14');
  list(12);is(1,2,4,5,6,7,8,12);assert.equal(bench.join(),'3,14');
  team=[1];seat(0,1);assert.equal(team.join(),'1');assert.match(msg,/at least one/);
  locked=true;seat(0,15);assert.equal(bench.join(),'3,14');assert.ok(left>0)`));
