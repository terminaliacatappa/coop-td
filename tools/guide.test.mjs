import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const html=read('src/index.src.html'),facts=JSON.parse(read('src/guide.json'));
function part(a,b){const i=html.indexOf(a),j=html.indexOf(b,i);assert.ok(i>=0&&j>i,a);return html.slice(i,j)}
const fresh=()=>({clr:[],inv:{},monsoon:{best:0,top:{}},stats:{time:0,co:0,units:{}}});
function game(save){
  const c={save,Q:new URLSearchParams(),matchMedia:()=>({matches:false}),COPIES:8,document:{createElement:()=>({getContext:()=>({})})}};
  runInNewContext(part('/* ---------- tuning','/* ---------- what this player').replace('/*MAPS67*/',()=>read('src/maps67.js'))+'\n'+part('const above=','\n')+'\nconst owned=k=>!!save.inv[PLANT[k].a],potOf=k=>(save.inv[PLANT[k].a]?.c||1)-1;\n'+read('src/guide.js')+
    '\nObject.assign(this,{PLANT,STAGES,GOALS,THREATENED,IUCN,medalsNow,badgeCount,pageKeys,kindOf,hasPage,above})',c);return c}
test('every unit with a page has complete, plain facts',()=>{
  const c=game(fresh());
  for(const P of c.PLANT.filter(c.hasPage)){
    const f=facts[P.a];assert.ok(f,'no facts for '+P.a);assert.equal(f.length,8,P.a);
    for(const i of[0,1,2,3,6,7])assert.ok(f[i],P.a+' '+i);
    assert.ok(!f[5]||c.IUCN[f[5]],P.a);assert.ok(f.every(x=>!/[<>&"]/.test(x)),P.a);
    assert.equal(c.THREATENED.includes(P.a),['VU','EN','CR'].includes(f[5]),P.a)
  }
  for(const a of Object.keys(facts))assert.ok(c.PLANT.some(P=>P.a===a&&c.hasPage(P)),a+' is no unit')
});
test('a new save has no badges, a full one has them all, and every target can be reached',()=>{
  const none=game(fresh());assert.equal(none.badgeCount()[0],0);
  const all=fresh();for(const P of none.PLANT){all.inv[P.a]={c:8};all.stats.units[P.a]={g:200,n:200}}
  all.clr=[...none.STAGES.map(q=>q.n)];all.stats.time=4e5;all.stats.co=60;all.monsoon.top.x=50;
  const c=game(all),[got,of]=c.badgeCount();
  assert.equal(got,of,JSON.stringify(c.medalsNow().filter(b=>b.got<3).map(b=>[b.n,b.v,b.at])));
  for(const b of c.medalsNow())assert.ok(b.at[0]<b.at[1]&&b.at[1]<b.at[2],b.n)
});
test('units above Mythic stay out of the guide until owned',()=>{
  const c=game(fresh());assert.ok(c.pageKeys().every(k=>!c.above(c.PLANT[k])));
  const s=fresh();s.inv.t_catappa={c:1};const d=game(s);assert.ok(d.pageKeys().some(k=>d.PLANT[k].a==='t_catappa'))
});
