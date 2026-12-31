import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
const read=n=>readFileSync(new URL('../src/'+n,import.meta.url),'utf8'),html=read('index.src.html');
function part(a,b){const i=html.indexOf(a),j=html.indexOf(b,i);assert.ok(i>=0&&j>i,a);return html.slice(i,j)}
const c={Q:new URLSearchParams(),matchMedia:()=>({matches:false}),COPIES:8,mode:'solo',me:0,save:{mods:{on:{},dry:0,amber:0,offer:[]},sap:0,codes:[]},owned:()=>true,keep(){},queueAuto(){},rnd:null};
c.Math=Object.create(Math);for(const k of Object.getOwnPropertyNames(Math))Object.defineProperty(c.Math,k,{value:Math[k],writable:true,configurable:true});
runInNewContext([part('/* ---------- tuning','/* ---------- what this player').replace('/*MAPS67*/',()=>read('maps67.js')),part('const potIn=','const potsOf='),part('const LEVELS=','/* ---------- Seeds:'),part("const MODNOTE='mod1:'",'/* Turns whatever was stored'),
  read('mods.js'),'Object.assign(this,{PLANT,MODS,GRADES,grown,soaked,qIn,limitOf,kOf,rollMod,buyRoll,takeMod,mendMods,noteMods,enough,ROLLS,SURE,H,reachesAll});this.setPots=p=>pots=p'].join('\n').replace(/const pots=/g,'let pots=')+';var pots=[]',c);
const no=n=>c.MODS.findIndex(m=>m?.n===n),near=(a,b,e=.02)=>assert.ok(Math.abs(a/b-1)<e,a+' is not '+b);
test('a modification changes the row, on every potential, and nothing without one',()=>{
  const k=c.kOf('a_tiger');for(const p of[0,3,7]){const a=c.grown(k,p),b=c.grown(k,p|no('Frenzied')<<3),d=c.grown(k,p|no('Kingslayer')<<3);near(a.cd/b.cd,1.5);near(b.up/a.up,.5);near(b.dmg,a.dmg);near(d.dmg/a.dmg,1.15);assert.equal(d.slay,60);assert.equal(a.slay,undefined);assert.equal(b.skill,a.skill)}
  const far=c.PLANT.findIndex(P=>P.pet==='gulp');near(c.grown(far,no('Frenzied')<<3).dmg/c.PLANT[far].dmg,.75);assert.equal(c.grown(far,no('Frenzied')<<3).up,c.PLANT[far].up);
  const m=c.kOf('a_calico');assert.ok(c.grown(m,7|no('Muse')<<3).luck[0][4]>c.grown(m,7).luck[0][4])
});
test('no two units share a row, whatever their potential and modification',()=>{
  const seen=new Set();for(let k=0;k<c.PLANT.length;k++)for(const q of[1,7,no('Doppelgänger')<<3,7|no('Doppelgänger')<<3]){const R=c.grown(k,q);assert.equal(R.a,c.PLANT[k].a);assert.ok(!seen.has(R));seen.add(R)}
  assert.ok(c.PLANT.length*256<1e5);assert.ok(c.MODS.length<=32)
});
test('Doppelgänger adds one, for Secrets and above only',()=>{
  const D=no('Doppelgänger')<<3;for(const P of c.PLANT)if(P.limit){const k=c.kOf(P.a);assert.equal(c.limitOf(k,D)-P.limit,['secret','infernal','apo'].includes(P.tier)?1:0);assert.equal(c.limitOf(k,7),P.limit)}
});
test('numbers from others are checked',()=>{assert.equal(c.qIn(7|5<<3),7|5<<3);assert.equal(c.qIn(31<<3|2),2);assert.equal(c.qIn(-5),c.qIn(-5)&7);assert.equal(c.qIn('x'),0);assert.equal(c.qIn(1e9)>>3,0)});
test('rolls cost, wait for a choice, follow the odds and are Perfect in time',()=>{
  const k=c.kOf('a_tiger'),G=c.save.mods;assert.equal(c.buyRoll(k,'sap'),0);c.save.sap=80;const a=c.buyRoll(k,'sap');assert.equal(G.on.a_tiger,a);const b=c.buyRoll(k,'sap');assert.equal(G.on.a_tiger,a);assert.deepEqual([...G.offer],['a_tiger',b]);assert.equal(c.save.sap,0);
  G.amber=20;assert.equal(c.buyRoll(c.kOf('a_kampung'),'amber'),0);c.takeMod(true);assert.equal(G.on.a_tiger,b);assert.ok(c.buyRoll(c.kOf('a_kampung'),'amber'));assert.equal(G.amber,0);
  for(const[of,w]of[['sap',[.6,.28,.1]],['amber',[.25,.4,.28]]]){const n=[0,0,0,0];for(let i=0;i<40000;i++){G.dry=0;n[c.MODS[c.rollMod(of)].g]++}w.forEach((x,i)=>near(n[i]/40000,x,.06))}
  G.dry=c.SURE-1;assert.equal(c.MODS[c.rollMod('sap')].g,3);assert.equal(G.dry,0)
});
test('modifications survive a page that does not know them, and nonsense does not',()=>{
  const n=x=>Math.max(0,Math.floor(+x)||0),now=a=>a;c.save.mods={on:{a_tiger:3,a_x:4,a_y:5,a_z:6,a_w:7},dry:12,amber:9,offer:['a_x',8]};c.save.codes=['abc'];c.noteMods();c.noteMods();assert.equal(c.save.codes.length,4);
  for(const x of c.save.codes)assert.match(x,/^[^<>&"]{1,170}$/);
  const back=c.mendMods(undefined,c.save.codes,n,now);assert.deepEqual({...back.on},c.save.mods.on);assert.equal(back.dry,12);assert.equal(back.amber,9);assert.deepEqual([...back.offer],['a_x',8]);
  const bad=c.mendMods({on:{__proto__:3,'<b>':2,a_ok:99,a_q:'2'},dry:'x',offer:['a_q',77]},[],n,now);assert.deepEqual({...bad.on},{a_q:2});assert.equal(bad.dry,0);assert.equal(bad.offer.length,0)
});
