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
  part('/* ---------- simulation','/* ---------- progress:').replace('/*WORLDS*/',read('src/worlds.js')),
  part('const team4=', '\n'),part('const pack=()', '\n'),part('const strayOf=', '\n'),
  part('function freeze(G,round)','function keepAll()')
].join('\n');
function simulate(body){
  const c={Q:new URLSearchParams(),matchMedia:()=>({matches:false}),assert,TRY:false,mode:'host',me:0,hostP:0,here:[0,1],links:[{pid:1}],COPIES:8,
    gen:1,done:0,prior:0,opens:n=>n+1,listing:false,loadout:()=>[],benchOf:()=>[],potsOf:()=>({}),potIn:n=>n|0,rand:(a,b)=>(a+b)/2,
    save:{seeds:0,sap:0,inv:{},pods:{log:[],my:0,ep:0,sec:0}}};
  runInNewContext(src+`
    S=newGame();
  `+body,c)
}
const setup=`
  const G=kOf('a_theket'),O=kOf('t_angsana'),spots=[];
  crew[0]=crew[1]=[G,O];S.gold[0]=S.gold[1]=99999;
  const put=(p,k)=>{for(let y=240;y<1500/K;y+=50)for(let x=100;x<900;x+=50){const r=place(p,x,y,k);if(r.t)return r.t}};
  const foe=(id,k,hp,d)=>({id,k,w:99,hp,max:hp,d,at:at(d)});
  /* Humans who stay where they are and can't be worn down */
  let mob=[];const hold=()=>{for(const e of mob){e.d=e.d0;e.hp=e.max;e.burnT=0}S.en=[...mob]};
  const add=(n,k=0)=>{mob=Array.from({length:n},(_,i)=>{const d=300+i*60,e=foe(9000+i,k,1e9,d);e.d0=d;return e});hold()};
  const run=(s,f)=>{for(let i=0;i<Math.round(s*30);i++){hold();const n=S.hits.length;step();S.shots=[];f?.(S.hits.slice(0))}};
  S.wave=1;S.open=[99];S.next=null;S.lives=20;
`;
test('two share one clock: a minute off, 45 seconds on, the same rite each time',()=>simulate(setup+`
  add(6);const a=put(0,G);run(70);assert.ok(!S.duet?.act);   // alone, nothing happens
  const b=put(1,G),t0=S.t,log=[];let was=null;
  for(let i=0;i<30*330;i++){hold();step();S.shots=[];const J=S.duet.act,k=J?J.kind:0;if(k!==was){log.push([k,Math.round((S.t-t0)*10)/10]);was=k}}
  assert.deepEqual(JSON.parse(JSON.stringify(log.map(q=>q[0]))),[0,1,0,1,0,1,0]);
  const on=log.filter(q=>q[0]).map(q=>q[1]+3),off=log.filter((q,i)=>i&&!q[0]).map(q=>q[1]);
  on.forEach((t,i)=>{assert.ok(Math.abs(t-(60+105*i))<.3,'begins '+t);assert.ok(Math.abs(off[i]-t-45)<.3,'ends '+off[i])});
  for(const t of[a,b])assert.ok(Number.isFinite(t.px+t.py))
`));
test('twin stars: four times the attacks, twice the damage, the pair itself holds back, both crash home',()=>simulate(setup+`
  add(6);const o=put(0,O),a=put(0,G),b=put(0,G);
  const count=s=>{let n=0,dmg=0;const seen=new Set();run(s,h=>{for(const q of h)if(!seen.has(q)){seen.add(q);if(q.credit===o.k*4){n++;dmg=q.dmg}}});return[n,dmg]};
  run(5);const[n0,d0]=count(20);while(!surging())run(.1);
  const[n1,d1]=count(20);assert.ok(Math.abs(n1/n0-4)<.4,n1+' against '+n0);assert.ok(Math.abs(d1/d0-2)<.001);
  assert.ok(!S.hits.some(h=>h.credit===a.k*4&&h.t>S.t));
  assert.ok(Math.abs(Math.hypot(a.px-S.duet.act.x,a.py-S.duet.act.y)-130)<1);
  while(S.duet.act)run(1/30);
  assert.ok(!surging());assert.equal(a.rite.kind,3);assert.equal(b.rite.kind,3);
  const big=S.hits.filter(h=>h.r===DUET.r);assert.equal(big.length,2);assert.deepEqual([big[0].x,big[0].y],[a.x,a.y]);
  assert.ok(S.hits.filter(h=>h.r===35).length>=20);   // the pillars
  run(1);assert.ok(Math.hypot(a.px-a.x,a.py-a.y)<2)
`));
test('each pulse takes a tenth of full health from everyone, bosses too, and ten are enough',()=>simulate(setup+`
  const boss=KIND.findIndex(q=>q.boss===2),mini=KIND.findIndex(q=>q.boss===1);
  add(3);mob[1].k=boss;mob[2].k=mini;put(0,G);put(1,G);run(1);S.duet.ready=S.t;run(DUET.meet-.1);
  const D=mob.map(()=>0);let first=0;
  const beat=s=>{for(let i=0;i<s*30;i++){for(const e of mob){e.d=e.d0;e.burnT=0}const was=mob.map(e=>e.hp);S.hits=S.hits.filter(h=>h.whole);step();S.shots=[];mob.forEach((e,j)=>D[j]+=was[j]-e.hp)}};
  hold();beat(2);for(const d of D)assert.ok(Math.abs(d/1e9-.1)<.001,D+'');
  beat(6);for(const d of D)assert.ok(Math.abs(d/1e9-.4)<.001,D+'');
  beat(12.5);assert.ok(!S.en.length)
`));
test('selling one ends it, a copy of the game carries it on',()=>simulate(setup+`
  add(4);const a=put(0,G),b=put(1,G);run(65);assert.ok(surging());
  const copy=thaw(JSON.parse(JSON.stringify(freeze(S,1))));assert.equal(copy.duet.act.ids[0],a.id);assert.equal(riteOf(a)[1],11);
  S=copy;mob=S.en;for(const e of mob)e.d0=e.d;run(2);assert.ok(surging());
  S.towers.pop();run(.1);assert.ok(!surging());assert.ok(!S.duet.act);run(70);assert.ok(!S.duet.act);
  const c=put(1,G);run(50);assert.ok(!S.duet.act);run(12);assert.ok(S.duet.act)
`));
test('a third circles along: pulses a third stronger, all crash home, a fourth fights on',()=>simulate(setup+`
  const four=p=>{const t=put(p,G);assert.ok(t);return t},boss=KIND.findIndex(q=>q.boss===2);
  PLANT[G].limit=9;add(3);mob[1].k=boss;const on=[four(0),four(1),four(0)],d=four(1);run(1);S.duet.ready=S.t;run(DUET.meet+.1);
  const J=S.duet.act;assert.equal(J.ids.join(),on.map(t=>t.id).join());assert.deepEqual([...riteOf(on[2])].slice(3),[2,3]);assert.ok(!duetOf(d));
  for(const i of[0,1,2]){const a=on[i],b=on[(i+1)%3];assert.ok(Math.abs(Math.hypot(a.px-b.px,a.py-b.py)-duetR(3)*Math.sqrt(3))<2)}
  const each=s=>{const D=mob.map(()=>0),by=new Set();for(let i=0;i<s*30;i++){for(const e of mob){e.d=e.d0;e.burnT=0;e.hp=e.max}S.hits=S.hits.filter(h=>h.whole);step();S.shots=[];for(const h of S.hits)by.add(h.credit);mob.forEach((e,j)=>D[j]+=e.max-e.hp)}return D.map(x=>x/1e9).concat(by.size)};
  run(1.8);hold();
  const three=each(6);for(const x of three.slice(0,3))assert.ok(Math.abs(x-.4)<.002,three+'');assert.equal(three[3],2);   // both players' get the credit
  const copy=thaw(JSON.parse(JSON.stringify(freeze(S,1))));assert.equal(copy.duet.act.ids.length,3);
  S.towers.splice(S.towers.indexOf(on[0]),1);const two=each(6);assert.ok(surging());for(const x of two.slice(0,3))assert.ok(Math.abs(x-.3)<.002,two+'');   // one sold: on as a pair
  while(S.duet.act)run(1/30);assert.equal(on[1].rite.kind,3);assert.equal(on[2].rite.kind,3);assert.notEqual(d.rite?.kind,3);
  while(!S.duet.act)run(1/30);assert.equal(S.duet.act.ids.length,3);assert.ok(duetOf(d));   // next time the fourth is the third
  while(S.duet.act)run(1/30);assert.equal([...S.towers].filter(t=>t.rite?.kind===3).length,3)
`));
