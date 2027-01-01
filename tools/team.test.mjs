import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
const s=readFileSync(new URL('../src/index.src.html',import.meta.url),'utf8');
const i=s.indexOf('let out=-1,inn=-1;'),j=s.indexOf('/* Every tap counts at once',i);assert.ok(i>=0&&j>i);
/* Units are numbers that cost a hundred times as much; drawTeam() and tellTeam() are left out */
const run=body=>runInNewContext(`let team=[1,2,3,4,5,6,7,8],locked=false,left=0,msg='';const TEAM=8,START=250,save={load:0,loads:[[]]};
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
