import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const html=readFileSync(new URL('../src/index.src.html',import.meta.url),'utf8');
function part(start,end){
  const i=html.indexOf(start),j=html.indexOf(end,i);
  assert.ok(i>=0&&j>i,start);
  return html.slice(i,j)
}
const code=[
  part('/* ---------- tuning','/* ---------- what this player'),
  part('const TRY=','let save;'),
  part('const owned=k=>','/* Potential: 0'),
  part('const tripOf=a=>','/* What each level of potential'),
  part('const kin=P=>','const wantIcon='),
  'let save=freshSave();const four=[0,1,2,3];for(const P of PLANT)save.inv[P.a]={c:1};'
].join('\n');
function check(body){
  let clock=+new Date(2026,11,29,16);
  class Clock extends Date{static now(){return clock}}
  runInNewContext(code+body,{Date:Clock,advance:t=>clock=t,location:{hostname:'test'},Q:new URLSearchParams(),assert,any:list=>list[0]})
}
test('16 hours, five minute gaps, and seven days of average daily pay',()=>check(`
  assert.deepEqual(dailyTrips.map(t=>t.runs),[7,3,1]);
  assert.deepEqual(TRIPS.map(t=>tripPay(t,4)),[
    {seeds:105,sap:0},{seeds:135,sap:0},{seeds:0,sap:30},{seeds:560,sap:70}
  ]);
  for(let h=0;h<=4;h++)for(const key of ['seeds','sap']){
    const sum=dailyTrips.reduce((n,t)=>n+tripPay(t,h)[key],0);
    assert.equal(tripPay(TRIPS[3],h)[key],Math.round(sum*7/3))
  }
`));
test('weekly assignments survive daily reset and save reload, then pay once on Monday',()=>check(`
  assert.ok(dispatchTrip(3,save.trips[3],four));
  assert.equal(save.trips[3].end,+new Date(2027,0,4));
  save=mend(JSON.parse(JSON.stringify(save)));
  advance(+new Date(2026,11,30));
  assert.ok(!dispatchTrip(1,save.trips[1],[0,4,5,6]));
  assert.ok(dispatchTrip(1,save.trips[1],[4,5,6,7]));
  assert.equal(save.trips[1].end,+new Date(2026,11,31));
  assert.ok(!claimTrip(3));
  const before=save.seeds,expected=earned(save.trips[3],3);
  advance(save.trips[3].end);
  assert.ok(dispatchTrip(0,save.trips[0],four));
  assert.deepEqual(claimTrip(3),expected);
  assert.ok(!claimTrip(3));assert.equal(save.seeds,before+expected.seeds);
  assert.equal(save.sap,expected.sap);
  assert.ok(!dispatchTrip(3,save.trips[3],four));
  assert.equal(tripReset(TRIPS[3],Date.now()),+new Date(2027,0,11))
`));
test('old hourly errands preserve rewards and deadlines, then switch to daily',()=>check(`
  const end=Date.now()+3600000;
  const old={go:'hawker',units:four.map(k=>PLANT[k].a),end};
  save=mend({...save,trips:[old]});
  assert.equal(save.trips.length,4);assert.equal(save.trips[0].end,end);
  assert.ok(!claimTrip(0));advance(end);
  const reward=claimTrip(0);assert.ok(reward.seeds<=15&&reward.seeds>=5);
  assert.ok(!dispatchTrip(0,save.trips[0],[0,0,1,2]));
  assert.ok(dispatchTrip(0,save.trips[0],four));
  assert.equal(save.trips[0].end,+new Date(2026,11,30));
  assert.ok(earned(save.trips[0],0).seeds>=35)
`));
test('build 48 returns active teams and grants ten pulls once per existing save',()=>check(`
  const old={...save,seeds:321,sap:45};delete old.errands48;
  const now=Date.now();
  old.trips=old.trips.slice(0,3).map((t,i)=>({...t,units:four.map(k=>PLANT[k].a),end:now+(i-1)*1000}));
  save=mend(old);
  assert.equal(save.seeds,1321);assert.equal(save.sap,45);assert.ok(save.errandsNotice);
  assert.equal(save.trips[2].end,0);assert.deepEqual(save.trips[2].units,[]);
  assert.ok(claimTrip(0));assert.ok(claimTrip(1));assert.ok(!claimTrip(2));
  assert.ok(dispatchTrip(3,save.trips[3],four));
  const amount=save.seeds;
  save=mend(JSON.parse(JSON.stringify(save)));
  assert.equal(save.seeds,amount);assert.ok(save.trips[3].end>now);
  assert.equal(mend({}).seeds,500);assert.equal(mend(freshSave()).seeds,500);
  assert.equal(mend(old).seeds,1321)
`));
test('local save reload preserves prior Endless payout boundaries',()=>check(`
  save.stats.checkpoints=[{id:'lastRun',e:23,w:42,a:16,t:[20]}];
  const copy=mend(JSON.parse(JSON.stringify(save)));
  assert.deepEqual(copy.stats.checkpoints,save.stats.checkpoints)
`))
