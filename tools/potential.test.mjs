import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
const html=readFileSync(new URL('../src/index.src.html',import.meta.url),'utf8');
function section(a,b){
  const i=html.indexOf(a),j=html.indexOf(b,i);
  assert.ok(i>=0&&j>i,a);
  return html.slice(i,j)
}
function simulation(){
  const c={H:2800,COPIES:8,KIND:[{}],M:{world:1},FIELD:{},S:{t:1,hits:[],en:[],towers:[],shots:[]}};
  runInNewContext([
    section('const PLANT=[','const GANG='),
    section('const WAKE={','/* The team picker'),
    section('const LEVELS={','/* ---------- Seeds:'),
    section('function tagHits(', '/* The smell of an awakened'),
    section('function freeze(G,round)', 'function keepAll()'),
    'Object.assign(this,{PLANT,levelsOf,baseLevels,CLAN:[],TRIO:[]})'
  ].join('\n'),c);
  c.unit=(a,q)=>c.grown(c.PLANT.findIndex(p=>p.a===a),q);
  return c
}
test('all Potential levels render, P0 and Rare awakenings are preserved',()=>{
  const c=simulation();
  for(const [k,P] of c.PLANT.entries()){
    const path=c.levelsOf(P);
    assert.equal(path.length,7,P.n);
    assert.equal(c.grown(k,0),P);
    for(let q=1;q<=7;q++){
      const R=c.grown(k,q);
      assert.ok(Number.isFinite(R.dmg)&&Number.isFinite(R.cost),P.n);
      assert.doesNotMatch(c.levelText(P,path[q-1]),/undefined|NaN/);
      assert.equal(!!R.phase,q>=2&&['epic','mythic'].includes(P.tier),P.n);
      assert.equal(!!R.relay,q>=4&&['epic','mythic','secret'].includes(P.tier),P.n);
      assert.equal(!!R.skill,q===7&&P.tier!=='rare',P.n)
    }
    if(P.tier==='rare'){
      assert.equal(path,c.baseLevels(P));
      assert.equal(c.grown(k,7).trick,P.wake)
    }
  }
});
test('Relay survives host transfer, is consumed once and never compounds',()=>{
  const c=simulation(),tree=c.unit('t_durian',4),pet=c.unit('a_leopard',4);
  const e={id:1,k:0,hp:1000,max:1000};
  c.S.en=[e];c.S.hits=[{dmg:100,on:[e]}];c.tagHits(0,tree);
  c.struck(e,c.S.hits[0]);assert.equal(e.hp,884);
  c.struck(e,{source:tree,dmg:10});
  c.S=c.thaw(JSON.parse(JSON.stringify(c.freeze(c.S,false))));
  const target=c.S.en[0];
  assert.equal(c.S.hits[0].source,tree);
  const before=target.hp;
  c.struck(target,{source:pet,dmg:100});
  assert.ok(Math.abs(before-target.hp-113.92)<1e-6);
  assert.equal(target.relayDamage,12);
  assert.equal(c.relayHit(pet,target,1),0);
  c.S.t=4;assert.equal(c.relayHit(tree,target,1),0)
});
test('phase and mastery exclude percent damage and respect target conditions',()=>{
  const c=simulation(),e={k:0,hp:500,max:1000};
  c.struck(e,{source:c.unit('a_leopard',2),dmg:100,pct:5});
  assert.equal(e.hp,334);
  const P=c.unit('t_pulai',7);
  assert.equal(c.hitBonus(P,e),0);
  e.hexT=2;assert.equal(c.hitBonus(P,e),.06);
  assert.equal(c.hitBonus(c.unit('a_candy',7),{hp:500,max:1000}),.23)
})

// Sample flat hits at each integer HP percentage. This isolates Potential from
// cooldowns, overkill, enemy defences, damage over time and path geometry.
test('flat hit averages stay within -10% to +15% of the original paths',()=>{
  const c=simulation();
  for(const [k,P] of c.PLANT.entries()){
    if(P.tier==='rare')continue;
    const effects=['slow','stun','boost','haste','pride','hex','loot','luck','rent','beans'].some(f=>P[f]);
    let base=1,fx=1;
    for(let q=1;q<=7;q++){
      const L=c.baseLevels(P)[q-1],R=c.grown(k,q);
      base+=(L.dmg||0)+(L.fx&&!effects?L.or:0);fx=L.fx||fx;
      if(P.rent)P.rent.flat().forEach((g,i)=>assert.ok(R.rent.flat()[i]<=Math.round(g*fx)));
      if(P.luck)P.luck.forEach((v,i)=>v.slice(2).forEach((g,j)=>assert.ok(R.luck[i][j+2]<=Math.round(g*fx))));
      for(const combo of [false,true]){
        let damage=0;
        for(let hp=1;hp<=100;hp++){
          const hit=R.dmg*(1+c.hitBonus(R,{hp,max:100,slowT:combo?2:0}));
          damage+=hit*(1+(combo?R.relay||0:0)/100)
        }
        const ratio=damage/(100*base*P.dmg);
        assert.ok(ratio>=.9&&ratio<=1.15,P.n+' P'+q+' '+ratio)
      }
    }
  }
});
