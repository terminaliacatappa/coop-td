import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const s=read('src/index.src.html');
function part(a,b){const i=s.indexOf(a),j=s.indexOf(b,i);assert.ok(i>=0&&j>i,a);return s.slice(i,j)}
const src=[
  part('/* ---------- tuning','/* ---------- what this player'),
  part('const LEVELS=','/* ---------- Seeds:'),part('const RATE=','/* ---------- simulation'),
  part('/* ---------- simulation','/* ---------- progress:').replace('/*WORLDS*/',read('src/worlds.js')),
  part('const team4=','\n'),part('const pack=()','\n'),part('const strayOf=','\n'),
  part('function freeze(G,round)','function keepAll()')
].join('\n');
function simulate(body){
  runInNewContext(src+`
    S=newGame();const K_=kOf('t_catappa'),A_=kOf('t_angsana'),C_=kOf('a_kampung');
    crew[0]=[K_,A_,C_];crew[1]=[K_];S.gold[0]=S.gold[1]=99999;
    const put=(p,k)=>{for(let y=240;y<1500/K;y+=50)for(let x=100;x<900;x+=50){const r=place(p,x,y,k);if(r.t)return r.t}};
    const run=n=>{for(let i=0;i<n;i++){S.lives=99;step()}},need=PLANT[K_].autumn.need;
  `+body,{Q:new URLSearchParams(),matchMedia:()=>({matches:false}),assert,TRY:false,mode:'host',me:0,hostP:0,here:[0,1],links:[{pid:1}],COPIES:8,
    gen:1,done:0,prior:0,opens:n=>n+1,listing:false,loadout:()=>[],benchOf:()=>[],potsOf:()=>({}),potIn:n=>n|0,rand:(a,b)=>(a+b)/2,
    save:{seeds:0,sap:0,inv:{},pods:{log:[],my:0,ep:0,sec:0}}})
}
test('kills redden the leaves, then the tree sheds, regrows, flowers and fruits, and the next autumn takes longer',()=>simulate(`
  redden(5);assert.equal(S.leaf[0],undefined,'nothing counts before it is planted');
  const t=put(0,K_);run(1);redden(need[0]/2);run(1);assert.equal(t.n,5);
  redden(need[0]/2);const seen=new Set();
  for(let i=0;i<300&&t.n!==14;i++){run(1);seen.add(t.n)}
  assert.deepEqual([...seen],[11,12,13,14]);
  redden(9);assert.equal(S.leaf[0].k,need[0],'kills count only while leaves turn');
  run(300);assert.equal(t.n,14,'it waits for company');
  for(let i=0;i<4000&&S.leaf[0].b<1;i++){
    if(!S.en.length){let d=0;for(let q=0;q<LEN;q+=20)if(Math.hypot(at(q)[0]-t.x,at(q)[1]-t.y)<Math.hypot(at(d)[0]-t.x,at(d)[1]-t.y))d=q;S.en=[{id:9,k:0,w:9,hp:1e9,max:1e9,d,at:at(d)}]}
    run(1)}
  assert.equal(S.leaf[0].b,1);assert.ok(S.en[0].hp<1e9);assert.equal(leafNeed(S.leaf[0],PLANT[K_]),need[0]+need[1])`));
test('selling keeps the season, and each player has their own',()=>simulate(`
  const a=put(0,K_);run(1);redden(need[0]/2);put(1,K_);redden(8);
  assert.equal(S.leaf[0].k,need[0]/2+8);assert.equal(S.leaf[1].k,8);
  S.towers=S.towers.filter(t=>t!==a);const b=put(0,K_);run(1);assert.equal(b.n,Math.floor(10*S.leaf[0].k/need[0]));assert.ok(b.n>0)`));
test('trees attack faster for every different tree in the team, more once it stands, and cats do not count',()=>simulate(`
  const g=row({k:K_,q:0,l:1}).grove;assert.equal(groveOf(0,[]),2*g[0]);
  put(0,K_);assert.equal(groveOf(0,S.towers),2*g[1]);assert.equal(groveOf(1,[]),g[0]);
  assert.equal(inGrove({k:C_}),false);assert.equal(inGrove({k:K_}),false);assert.equal(inGrove({k:A_}),true)`));
test('the old Mythic became the Seraya in every save',()=>{
  assert.match(s,/MOVED=\{[^}]*t_ketapang:'t_seraya'/);
  assert.ok(!/a:'t_ketapang'/.test(s));assert.match(s,/a:'t_seraya',tier:'mythic'/);assert.match(s,/a:'t_catappa',tier:'secret'/)
});
