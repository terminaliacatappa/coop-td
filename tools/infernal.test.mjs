// node --test tools/infernal.test.mjs: Freddie, and that nothing gives him or other `own` units away before they are pulled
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
    const k=kOf('a_void');
    crew[0]=crew[1]=[k,kOf('a_kampung'),kOf('a_clowder')];
    const spots=[];
    for(let y=240;y<600;y+=60)for(let x=100;x<800;x+=60)if(!blocked(x,y,k,[]))spots.push([x,y]);
    const deploy=(p,i)=>place(p,...spots[i],k).t;
  `+body,c)
}

test('Infernal is a tier of its own, pulled as rarely as Candy',()=>simulate(`
  const f=kOf('a_fred3d'),c=kOf('a_candy'),P=PLANT[f];
  assert.equal(P.tier,'infernal');assert.equal(P.cost,500);assert.equal(P.limit,1);assert.equal(f,PLANT.length-3);
  assert.ok(ownRolls().includes(f)&&ownRolls().includes(c));assert.ok(!secrets().includes(f));
  for(const side of ['pods','lures'])for(const t of RANK)if(t!=='infernal')assert.ok(!pool(t,side).includes(f));
  /* the roll: past the Apotheotic one, then one chance of RATE.own per unit */
  const hit=n=>{let i=0;Math.random=()=>i++===n?0:.999999;return rollOne('pods').k},own=ownRolls(),skip=pool('apo','pods').length?1:0;
  own.forEach((k,i)=>assert.equal(hit(skip+i),k));
  assert.equal(SPARE.infernal>SPARE.secret&&SPARE.infernal<SPARE.apo,true);
  assert.ok(!levelsOf(P).some(L=>L.symbiosis))
`));
test('own units stay out of the Reserve and friends lists until pulled',()=>{
  const keys=part('const reserveKeys=','\n'),run=owned=>{const c={PLANT:[{a:'x'},{a:'y',own:1},{a:'z',own:1}],owned:k=>owned.includes(k)};return runInNewContext(keys+';JSON.stringify(reserveKeys())',c)};
  assert.equal(run([]),'[0]');assert.equal(run([2]),'[0,2]');
  assert.ok(!read('src/extras.js').includes("'???'"));
  assert.ok(!/Infernal/.test(part('function pullInfo','/* Choosing a spotlight')));
});
test('every step is a shockwave, and without steps there is none',()=>simulate(`
  layout(1);S=newGame();S.gold[0]=1e6;const f=kOf('a_fred3d');crew[0]=[f];S.wave=1;
  let t;for(const[x,y]of spots)if(!t)t=place(0,x,y,f).t;assert.ok(t);
  for(let i=0;i<100;i++)step();assert.equal(S.shots.length,0);assert.equal(t.px,t.x);assert.equal(t.pose,POSE.rest);
  const mid=along0(t.x,t.y);S.en=[{id:900,k:0,w:1,d:mid,hp:1e6,max:1e6}];
  let far=0;for(let i=0;i<6/TICK;i++){const x=t.px,y=t.py;step();far=Math.max(far,Math.hypot(t.px-x,t.py-y)/TICK);S.en[0].d=mid}
  const steps=S.shots.filter(s=>s[1]===-50).length;assert.ok(steps>=5&&steps<=7,String(steps));
  assert.ok(far<=43);for(const P of PLANT)if(CATS.includes(P.a)&&P.a!=='a_fred3d')assert.ok(P.run>43*2,P.a);
  assert.ok(S.en[0].hp<1e6)
`));
test('whims: groups most, then bosses, first, last, and now and then anyone',()=>simulate(`
  layout(1);S=newGame();const d0=ways[0][0]+100,mk=(id,d,k=0,max=100)=>({id,k,d,hp:max,max,at:at(d)});
  const boss=KIND.findIndex(q=>q.boss===1),L=[mk(1,d0+900),...[2,3,4,5].map(i=>mk(i,d0+400+i)),mk(6,d0+650,boss,900),mk(7,d0)];
  const n={};for(let i=0;i<20000;i++){const e=whim(L,60),w=e.id===1?'first':e.id===7?'last':e.id===6?'boss':'crowd';n[w]=(n[w]||0)+1}
  assert.ok(n.crowd>n.boss&&n.boss>n.first&&n.first>n.last&&n.last>1500,JSON.stringify(n))
`));

test('the tiny meow blows humans back through a stun, bosses for less, and never holds them for good',()=>simulate(`
  const P=PLANT[kOf('a_fred3d')],boss=KIND.findIndex(q=>q.boss===1);S=newGame();layout(1);S.t=100;
  const e={id:1,k:0,d:500,hp:1e6,max:1e6,at:[0,0],stunT:101,calm:103},b={...e,id:2,k:boss};
  for(const q of[e,b])struck(q,{dmg:0,mew:P.mew});
  assert.equal(held(e),300);assert.ok(speedOf(e.k,held(e))<0);assert.ok(Math.abs(b.backT-100-1.2*TOUGH.stun)<1e-9);
  S.t=105;struck(e,{dmg:0,mew:P.mew});assert.ok(e.backT<102,'hushed');S.t=113;struck(e,{dmg:0,mew:P.mew});assert.ok(e.backT>114);
  /* four Freddies on one human: it still gets through */
  S=newGame();layout(1);S.gold=S.gold.map(()=>1e6);const f=kOf('a_fred3d');crew=[[f],[f],[f],[f]];here=[0,1,2,3];S.wave=1;let n=0;
  for(const p of here)for(const[x,y]of spots)if(!S.towers.some(t=>t.p===p))place(p,x,y,f);
  assert.equal(S.towers.length,4);const L=ways[0];S.en=[{id:9,k:0,w:1,d:L[0]+.3*(L[1]-L[0]),hp:1e9,max:1e9}];S.lives=20;const from=S.en[0].d;
  for(let i=0;i<60/TICK&&S.en.length;i++){step();n+=S.shots.filter(s=>s[1]===-51).length;S.shots=[]}
  assert.ok(n>=3,'meows '+n);assert.ok(!S.en.length||S.en[0].d>from+100,'stuck at '+(S.en[0]&&S.en[0].d-from))
`));
