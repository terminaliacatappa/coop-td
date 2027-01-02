import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const s=read('src/index.src.html');
function part(a,b){const i=s.indexOf(a),j=s.indexOf(b,i);assert.ok(i>=0&&j>i,a);return s.slice(i,j)}
const src=[
  part('/* ---------- tuning','/* ---------- what this player'),
  part('const LEVELS=', '/* ---------- Seeds:'),part('const RATE=', '/* ---------- simulation'),
  part('/* ---------- simulation','/* ---------- progress:').replace('/*WORLDS*/',()=>read('src/worlds.js')),
  part('const team4=', '\n'),part('const pack=()', '\n'),part('const strayOf=', '\n'),
  part('function freeze(G,round)','function keepAll()')
].join('\n');
/* A plain test stage: one long straight lane, or two ways that meet, with whatever the test adds to its row */
function simulate(body){
  const c={Q:new URLSearchParams(),matchMedia:()=>({matches:false}),assert,TRY:false,mode:'host',me:0,hostP:0,here:[0,1],links:[{pid:1}],COPIES:8,potIn:q=>q|0,
    save:{},done:0,prior:0,opens:n=>n+1,listing:false,loadout:()=>[],benchOf:()=>[],potsOf:()=>({}),rand:(a,b)=>(a+b)/2,
    document:{createElement:()=>({getContext:()=>new Proxy({},{get:(o,k)=>o[k]||(()=>{})})})},console};
  runInNewContext(src+'\nconst ART={};\n'+read('src/reserve-art.js')+`
function stageOf(q){const n=STAGES.length+0;STAGES[0]={...STAGES[0],world:7,hp:1,early:0,grow:1.1,waves:20,baseWaves:15,off:[],home:[900,1500],site:[52,600],
  lane:[[-40,600],[900,600],[900,1400]],cast:['resortguest','lugeracer'],minis:['director','buggyboss'],branches:undefined,...q};layout(1);S=newGame();S.gold[0]=S.gold[1]=1e6;S.next=null}
const man=(k,d,o={})=>{const e={id:nid++,k:kind[k],w:S.wave,d,hp:1e6,max:1e6,at:at(d),...o};S.en.push(e);return e};
const run=secs=>{for(let i=0;i<Math.round(secs/TICK);i++)step()};
const put=(a,x,y,p=0)=>{const k=kOf(a);if(!crew[p])crew[p]=[];if(!crew[p].includes(k))crew[p].push(k);const was=M.off;if(PLANT[k].swims&&!inWater(x,y))M.off=[...(M.off||[]),['pond',x-45,y*K-45,x+45,y*K+45]];   // water animals only go on water: a puddle for the placing, gone after
  const r=place(p,x,y,k);M.off=was;assert.ok(r.t,a+' '+r.no);return r.t};
const wash=()=>thaw(JSON.parse(JSON.stringify(freeze(S,1))));
`+body,c)
}

test('a tree drops a free sapling every three whole waves, two at most, and saplings stay small',()=>simulate(`
  stageOf({world:1});const k=kOf('t_saga');crew[0]=[k];const t=put('t_saga',400,800);t.since=1;
  seedOut(SAPLING[0]);assert.equal(S.towers.length,1,'not yet');
  seedOut(1+SAPLING[0]);const s1=S.towers.filter(o=>o.seed===t.id);assert.equal(s1.length,1);const s=s1[0];
  assert.equal(s.k,k);assert.equal(s.p,0);assert.equal(s.l,1);assert.ok(S.fresh);
  const d=Math.hypot(s.x-t.x,(s.y-t.y)*K);assert.ok(d>=SAPLING[1]-1&&d<=SAPLING[2]+1,'d '+d);
  assert.equal(blocked(s.x,s.y,k,S.towers.filter(o=>o!==s)),'');
  assert.ok(Math.abs(reach(s)/reach(t)-SAPLING[4])<1e-9);
  assert.equal(sellFor(s),0);assert.equal(act(0,s.id,'up'),'Saplings stay small');assert.ok(!canRaise(0,s));
  assert.equal(enough(0,k,S.towers),enough(0,k,[t]),'no limit counts it');
  seedOut(1+2*SAPLING[0]);seedOut(1+3*SAPLING[0]);assert.equal(S.towers.filter(o=>o.seed===t.id).length,SAPLING[6]);
  assert.ok(!S.towers.some(o=>o.seed&&o.seed!==t.id),'saplings drop none');
  const back=unpack(JSON.parse(JSON.stringify(pack())));assert.equal(back.filter(o=>o.seed===t.id).length,SAPLING[6]);assert.ok(!back.find(o=>o.id===t.id).seed);
  assert.equal(thaw(JSON.parse(JSON.stringify(freeze(S)))).towers.filter(o=>o.seed).length,2);
  // a sapling hits, for SAPLING[3] of the damage
  const hurt=o=>{S.towers=[o];S.en=[];S.hits=[];S.wave=1;const[x,y]=laneSpot(o.x,o.y);let d=0;for(let q=0;q<3000&&!d;q+=5){const p=at(q);if(Math.hypot(p[0]-x,p[1]-y)<8)d=q}const e=man('jogger',d,{stunT:1e9});o.cd=0;run(6);return 1e6-e.hp};
  const small=hurt(s),big=hurt({...t,l:1});assert.ok(big>0&&Math.abs(small/big-SAPLING[3])<.05,small+' / '+big)
`));

test('animals drop no saplings, and trees near each other share roots',()=>simulate(`
  stageOf({world:1});const cat=put('a_kampung',400,760);cat.since=0;seedOut(SAPLING[0]);assert.equal(S.towers.length,1);
  const a=put('t_saga',300,1200),b=put('t_bungor',300+ROOT[0]-20,1200),c=put('t_saga',300,1200+260/K);
  const m=rootsOf(S.towers);assert.equal(rootBonus(m,a),ROOT[1]);assert.equal(rootBonus(m,b),ROOT[1]);assert.equal(rootBonus(m,c),0);assert.ok(!m.has(cat));
  for(const a of [1.9,2.7,3.5,4.3])put('t_saga',300+Math.cos(a)*95,1200+Math.sin(a)*95/K);
  assert.equal(rootBonus(rootsOf(S.towers),a),ROOT[1]*ROOT[2],'capped');
`));
