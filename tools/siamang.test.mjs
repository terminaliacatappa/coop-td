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
  part('/* ---------- simulation','/* ---------- progress:').replace('/*WORLDS*/',()=>read('src/worlds.js')),
  part('const team4=','\n'),part('const pack=()','\n'),part('const strayOf=','\n'),
  part('function freeze(G,round)','function keepAll()')
].join('\n');
/* Humans stand still at chosen spots of the lane, with so much health that none dies */
function simulate(body){
  runInNewContext(src+`
    layout(1);S=newGame();const A=kOf('a_siamang');crew[0]=crew[1]=[A];S.gold[0]=S.gold[1]=1e6;S.next=null;S.wave=1;
    const put=(p,x,y)=>{const t={id:nid++,p,k:A,q:0,l:1,o:instinct(PLANT[A]),x,y,cd:0,since:0};settle(t);S.towers.push(t);return t};
    const dummy=(d,hp=1e9)=>{const e={id:nid++,k:kind.auntie,w:1,d,hp,max:hp,at:at(d)};S.en.push(e);return e};
    const pin=()=>{for(const e of S.en){e.stunT=0;e.slowT=1e9;e.slow=100}};
    const run=n=>{for(let i=0;i<n;i++){S.lives=99;step()}};
    const sung=()=>S.shots.filter(q=>q[1]===-70);
  `+body,{Q:new URLSearchParams(),matchMedia:()=>({matches:false}),assert,TRY:false,mode:'host',me:0,hostP:0,here:[0,1],links:[{pid:1}],COPIES:8,
    gen:1,done:0,prior:0,opens:n=>n+1,listing:false,loadout:()=>[],potsOf:()=>({}),potIn:n=>n|0,rand:(a,b)=>(a+b)/2,
    save:{seeds:0,sap:0,inv:{},pods:{log:[],my:0,ep:0,sec:0}}})
}
test('it costs 200 gold, two may stand, three with Doppelgänger',()=>simulate(`
  const P=PLANT[A];assert.equal(P.cost,200);assert.equal(P.tier,'secret');assert.equal(limitOf(A,7),2);
  const m=MODS.findIndex(m=>m?.twin);assert.equal(limitOf(A,7|m<<3),3);assert.ok(secrets().includes(A));assert.equal(groupOf(P),'Primates')
`));
test('alone, every fifth call is a great call that hits its whole range and turns humans round',()=>simulate(`
  const [x,y]=at(500),t=put(0,x+70,y),near=dummy(500);pin();
  let calls=0,at5=0;for(let i=0;i<2000&&!at5;i++){pin();S.lives=99;step();for(const q of S.shots){if(q[1]===-1)calls++;if(q[1]===-70){at5=calls;assert.equal(q[4],1)}}S.shots=[]}
  assert.equal(at5,4);const hp=near.hp;near.slowT=0;run(Math.ceil(.35/TICK));assert.ok(Math.abs(hp-near.hp-row(t).dmg*3)<1e-6);assert.ok(held(near)>100,'walks back')
`));
test('two sing together at the same moment, hit what lies between them, and overlap hurts twice',()=>simulate(`
  const P=PLANT[A],a=put(0,300,300),b=put(0,300,1100);layout(1);
  const mid={id:1,k:kind.auntie,w:1,d:100,hp:1e9,max:1e9,at:[330,700]},off={...mid,id:2,at:[420,700]},by={...mid,id:3,at:[300,350]};
  S.en=[mid,off,by];S.hits=[];S.shots=[];a.calls=6;b.calls=3;assert.ok(greatCall(a,P,P.dmg));
  assert.deepEqual(sung().map(q=>[q[0],q[4]]),[[a.id,2],[b.id,2]]);
  const got=e=>S.hits.filter(h=>h.on.includes(e)).reduce((n,h)=>n+h.dmg,0),one=P.dmg*3*2;
  assert.equal(got(mid),one);assert.equal(got(off),0);assert.equal(got(by),one);assert.equal(a.calls+b.calls,0);
  b.y=420;S.hits=[];a.calls=9;greatCall(a,P,P.dmg);assert.equal(got(by),2*one)
`));
test('three hit everything inside their triangle, whichever way round they stand',()=>simulate(`
  const P=PLANT[A];for(const at of [[[150,300],[750,300],[450,1300]],[[450,1300],[750,300],[150,300]]]){
    S.towers=[];S.hits=[];S.shots=[];const T=at.map(([x,y])=>put(0,x,y));
    const e=(id,x,y)=>({id,k:kind.auntie,w:1,d:100,hp:1e9,max:1e9,at:[x,y]}),inner=e(1,450,750),outer=e(2,800,900);S.en=[inner,outer];
    T[1].calls=14;assert.ok(greatCall(T[1],P,P.dmg));assert.equal(sung().length,3);
    const got=e=>S.hits.filter(h=>h.on.includes(e)).reduce((n,h)=>n+h.dmg,0);assert.equal(got(inner),P.dmg*3*3);assert.equal(got(outer),0)}
`));
test('a teammate sings alone, a stunned one sits it out, and a sold one leaves the count right',()=>simulate(`
  const P=PLANT[A],a=put(0,300,300),b=put(0,300,600),c=put(1,500,300);
  a.calls=4;assert.ok(!greatCall(a,P,P.dmg));c.calls=4;S.shots=[];assert.ok(greatCall(c,P,P.dmg));assert.equal(sung().length,1);
  b.status=2;a.calls=4;S.shots=[];assert.ok(greatCall(a,P,P.dmg));assert.deepEqual(sung().map(q=>[q[0],q[4]]),[[a.id,1]]);
  b.status=0;a.calls=4;S.towers=S.towers.filter(t=>t!==b);assert.ok(greatCall(a,P,P.dmg))
`));
test('without a tree it comes down beside a human at the rim of its range, and goes home after',()=>simulate(`
  const [x,y]=at(500);let t;for(const[u,v]of[[170,0],[-170,0],[0,170],[0,-170]]){const q=put(0,x+u,y+v);t=q;break}
  const e=dummy(500,1e9);let n=0;for(let i=0;i<400;i++){pin();S.lives=99;step();n+=S.shots.filter(q=>q[0]===t.id).length;S.shots=[]}
  assert.ok(n>=2);S.en=[];run(600);assert.ok(Math.hypot(t.px-t.x,t.py-t.y)<1)
`));
