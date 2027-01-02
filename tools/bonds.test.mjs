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
  part('const team4=', '\n'),part('const pack=()', '\n'),part('const strayOf=', '\n'),'const size=t=>1+.1*(t.l-1);',
  part('function freeze(G,round)','function keepAll()')
].join('\n');
const ART=JSON.stringify(Object.assign({},...['sprites','animals','grove','isles','ketapang'].map(n=>JSON.parse(read('src/'+n+'.json')))));
function simulate(body){
  const c={Q:new URLSearchParams(),matchMedia:()=>({matches:false}),assert,TRY:false,mode:'host',me:0,hostP:0,here:[0,1],links:[{pid:1}],COPIES:8,potIn:q=>q|0,
    save:{},done:0,prior:0,opens:n=>n+1,listing:false,loadout:()=>[],benchOf:()=>[],potsOf:()=>({}),rand:(a,b)=>(a+b)/2,
    document:{createElement:()=>({getContext:()=>new Proxy({},{get:(o,k)=>o[k]||(()=>{})})})},console};
  runInNewContext(src+'\nconst ART='+ART+';\n'+read('src/reserve-art.js')+`
layout(1);
const K1=(...a)=>a.map(kOf),near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6*Math.abs(b)+1e-9,a+' is not '+b);
/* Health the unit takes off one kind of human standing still beside it, in so many seconds, and how many shots that took */
function deal(a,team,kindName,secs=30){let x=7;Math.random=()=>(x=(x*16807)%2147483647)/2147483647;nid=1;
  S=newGame();S.gold[0]=S.gold[1]=1e6;S.next=null;S.wave=1;crew=[team,[]];pots=[{},{}];
  const k=kOf(a);let r;for(let i=0;i<4000&&!r?.t;i++){const q=at(120+i%600);r=place(0,q[0]+(i%9-4)*22,q[1]+((i>>3)%9-4)*22,k)}assert.ok(r.t,a+' '+r.no);
  const e={id:nid++,k:kind[kindName],w:1,d:0,hp:1e9,max:1e9,at:[r.t.x+40,r.t.y]};S.en.push(e);const hold=()=>{let b=0,m=1e9;for(let d=0;d<1600;d+=5){const q=at(d),v=Math.hypot(q[0]-r.t.x,q[1]-r.t.y);if(v<m){m=v;b=d}}return b},d=hold();
  for(let i=0;i<secs/TICK;i++){e.d=d;step()}return 1e9-e.hp}
`+body,c)}

test('every unit but the hidden and Apotheotic ones has exactly one bond, and every bond can be filled',()=>simulate(`
  for(const P of PLANT){const n=BONDS.filter(B=>B.a.includes(P.a)).length;assert.equal(n,P.tier==='apo'?0:1,P.a)}
  for(const B of BONDS){assert.ok(B.a.filter(a=>kOf(a)>=0).length>=6,B.n);for(const a of B.a)assert.ok(kOf(a)>=0,a)}`));
test('steps at 2, 4 and 6 different units, for their owner and their own bond only',()=>simulate(`
  const p=K1('a_langur','a_pigtail','a_silver','a_dusky','a_loris','a_orang'),t={k:p[0],p:0};
  const want=[0,0,5,5,12,12,20];for(let n=1;n<=6;n++){crew=[p.slice(0,n),p];assert.equal(bondOf(t,'dmg'),want[n],n)}
  crew=[[p[0],p[0],p[0]],p];assert.equal(bondOf(t,'dmg'),0);
  crew=[p,[p[0]]];assert.equal(bondOf(t,'rate'),0);assert.equal(bondOf({k:kOf('a_kampung'),p:0},'rate'),0);assert.equal(bondOf({k:p[0],p:1},'dmg'),0);assert.equal(bondOf({k:p[0],p:3},'dmg'),0);
  /* A team that changes in place or as a whole counts anew */
  const T=[p[0]];crew=[T];assert.equal(bondOf(t,'dmg'),0);T.push(p[1]);assert.equal(bondOf(t,'dmg'),5)`));
test('the bench counts toward its owner’s bonds, and a bench swapped as a whole counts anew',()=>simulate(`
  const p=K1('a_langur','a_pigtail','a_silver','a_dusky','a_loris','a_orang'),t={k:p[0],p:0};
  crew=[p.slice(0,2),p];benches=[p.slice(2,4),null];assert.equal(bondOf(t,'dmg'),12);
  benches=[p.slice(2,6),null];assert.equal(bondOf(t,'dmg'),20);benches=[[p[0],p[1]],null];assert.equal(bondOf(t,'dmg'),5);
  benches=[null,p.slice(2,6)];assert.equal(bondOf(t,'dmg'),5);assert.equal(bondOf({k:p[0],p:1},'dmg'),20)`));
test('damage, boss damage, attack speed and range all reach the battle',()=>simulate(`
  const mates=(a,n)=>{const k=kOf(a),B=BONDS[BONDOF[k]];return[k,...B.a.map(kOf).filter(o=>o!==k&&PLANT[o].tier!=='secret')].slice(0,n)};
  near(deal('t_coconut',mates('t_coconut',6),'jogger')/deal('t_coconut',mates('t_coconut',1),'jogger'),1.2);
  near(deal('t_chengal',mates('t_chengal',4),'jogger')/deal('t_chengal',mates('t_chengal',1),'jogger'),1);
  const plain=deal('t_ramin',mates('t_ramin',1),'foreman');assert.ok(deal('t_ramin',mates('t_ramin',4),'foreman')/plain>1.15);
  const fast=deal('t_bakau',mates('t_bakau',6),'jogger',200)/deal('t_bakau',mates('t_bakau',1),'jogger',200);assert.ok(fast>1.12&&fast<1.25,fast);
  crew=[mates('t_angsana',1)];const t={k:kOf('t_angsana'),p:0,l:1,q:0,x:300,y:300},r=reach(t);crew=[mates('t_angsana',6)];near(reach(t)/r,1.25)`));
test('a boss bonus survives the hand-over to another host',()=>simulate(`
  deal('t_ramin',K1('t_ramin','t_camphor'),'foreman',2);for(let i=0;i<200&&!S.hits.some(h=>h.slay);i++)step();
  assert.ok(S.hits.some(h=>h.slay===15));const G=thaw(JSON.parse(JSON.stringify(freeze(S,1))));assert.ok(G.hits.some(h=>h.slay===15))`));
