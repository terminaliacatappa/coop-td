import test from 'node:test';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const read=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8'),src=read('src/index.src.html');
const part=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);assert.ok(i>=0&&j>i,a);return src.slice(i,j)};
const code=[part('/* ---------- tuning','/* ---------- what this player'),part('const LEVELS=','/* ---------- Seeds:'),part('const RATE=','/* ---------- simulation'),
  part('/* ---------- simulation','/* ---------- progress:').replace('/*WORLDS*/',()=>read('src/worlds.js')).replace('/*MONSOON*/',()=>read('src/monsoon.js').split('/* ---------- screens')[0]).replace('/*HUNT*/',()=>read('src/hunt.js').replace('const huntTraits','let huntTraits')),part('const strayOf=','\n'),part('function freeze(G,round)','function keepAll()')].join('\n');
function simulate(body,over={}){
  const c={assert,Q:new URLSearchParams(),matchMedia:()=>({matches:false}),TRY:false,mode:'host',me:0,hostP:0,here:[0,1],links:[{pid:1}],COPIES:8,potIn:q=>q|0,save:{},team4:()=>[0,1],
    done:0,prior:0,opens:n=>n+1,listing:false,loadout:()=>[],benchOf:()=>[],potsOf:()=>({}),rand:(a,b)=>(a+b)/2,document:{hidden:false,createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})},
    crew:[[0,4],[0,4],null,null],pots:[{},{},null,null],shareRun(){},send(){},toast(){},queueAuto(){},gameNow:()=>({i:'x'}),tripReset:(_,t)=>t,isMerchant:P=>P.gold,V:{},R0:{id:'x',units:['t'],w:0,f:false},...over};
  runInNewContext(code+'\nconst ART={};\n'+read('src/reserve-art.js')+`
  const go=(b,l,week=0)=>{layout(HUNT0+1+b*3+l);waitFor=null;S=newGame();S.hunt.week=week;for(let i=0;i<HUNT_IN;i++){S.queue=[];S.en=[];S.open=[];sendWave()}S.queue=S.queue.filter(q=>KIND[q.k].giant);while(!giantOf())step();return giantOf()};
  const withTraits=id=>{for(let w=0;w<30;w++)if(huntTraits(w).includes(id))return w;throw id};
  `+body,c)
}
test('every hunt lays out, with real escorts, a picture, and two different traits each week',()=>simulate(`
  for(let n=1;n<=HUNTS.length;n++){layout(HUNT0+n);assert.ok(ways[0][1]>2500);assert.ok(M.cast.every(a=>a in kind));assert.ok(KIND[kind[GIANTS[M.hunt.b][0]]].giant);assert.ok(AREA[M.area]);assert.equal(rowOf(HUNT0+n),HUNTS[n-1])}
  assert.equal(LAIR.length,GIANTS.length);const seen=new Set();for(let w=0;w<30;w++){const t=huntTraits(w);assert.ok(t.every(id=>TRAITS[id])&&t[0]!==t[1]);seen.add(huntOf(w)+t.join())}assert.equal(seen.size,30)`));
test('six sheets and their sizes',()=>{const J=JSON.parse(read('src/hunt.json'));assert.equal(Object.keys(J).length,6);for(const n in J)assert.ok(existsSync(new URL('../src/hunt/'+n.slice(2)+'.webp',import.meta.url)))});
test('it laps three times, takes seven lives each, and the third ends the game',()=>simulate(`
  const e=go(0,0);for(let i=1;i<=3;i++){e.d=ways[0][1]+5;e.under=0;step();assert.equal(S.lives,Math.max(0,20-7*i));if(i<3){assert.ok(S.en.includes(e));assert.ok(e.d<100)}}
  assert.ok(S.over&&!S.won)`));
test('defeat wins at once, and never records a stage',()=>simulate(`const e=go(1,2);e.hp=0;step();assert.ok(S.over&&S.won);assert.equal(huntDealt(),100)`));
test('traits do what they say',()=>simulate(`
  const h=(k,p=0)=>({credit:k*4+p}),tree=PLANT.findIndex(P=>!P.pet),pet=PLANT.findIndex(P=>P.pet),near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' '+b);
  const plain=(id,b=0)=>{const w=withTraits(id),e=go(b,0,w);huntTraits=()=>[id];S.hunt.hit=[];return e};
  const T0=huntTraits;for(const [id,t,p] of [['bark',65,100],['fur',100,65],['plated',60,60]]){huntTraits=T0;const e=plain(id);near(huntHit(e,h(tree),100),t);near(huntHit(e,h(pet),100),p)}
  huntTraits=T0;let e=plain('plated');e.hexT=S.t+9;near(huntHit(e,h(pet),100),100);
  near(huntHit(e,h(pet,1),100),110);near(huntHit(e,h(pet,0),100),110);S.t+=6;near(huntHit(e,h(pet,0),100),100);
  huntTraits=T0;e=plain('shield');e.hp=e.max*.74;huntTick();near(e.ward,e.max*.06);near(huntHit(e,h(pet),e.max*.05),0);near(huntHit(e,h(pet),e.max*.05),e.max*.04);
  huntTraits=T0;e=plain('calm');e.stunT=e.slowT=S.t+9;huntTick();assert.equal(e.stunT,0);
  huntTraits=T0;e=plain('toll');S.gold=[100,50,null,null];huntLap(e);assert.equal(S.gold.join(),'70,35,,');
  huntTraits=T0;e=plain('repair');e.hp=e.max/2;S.hunt.low=.5;for(let i=0;i<30;i++)step();near(e.hp/e.max,.503);assert.equal(huntDealt(),50)`));
test('each power reaches the units it should',()=>simulate(`
  for(let b=0;b<6;b++){const e=go(b,0,0);huntTraits=()=>['fur','toll'];const[x,y]=at(e.d+60);S.towers=[1,2,3].map(i=>({id:900+i,p:0,k:0,q:0,l:1,x:x+i*30,y:y+30,cd:99,since:0,px:x,py:y,o:0}));
    e.powerAt=0;huntTick();assert.ok(e.cast,'cast '+b);const n=S.en.length;e.cast.at=S.t;const c=e.cast;performCast(e);
    if(b===0){assert.ok(e.under>S.t);assert.equal(huntHit(e,{},50),0);step();assert.ok(e.at[0]<0)}
    if(b===1)assert.equal(S.towers.filter(t=>t.disabledUntil>S.t).length,2);
    if(b===2)assert.ok(S.towers.every(t=>t.windUntil>S.t));
    if(b===3)assert.equal(S.en.length,n+3);
    if(b===5)assert.ok(S.towers.some(t=>t.disabledUntil>S.t))}`));
test('prizes pay once a week, harder levels count for easier ones, wins again pay a little',()=>simulate(`
  let R={id:'a',units:['t'],w:0,f:false};runOf=()=>R;save={seeds:0,sap:0,hunt:freshHunt()};let hr=0;S={hunt:{week:weekNo(Date.now()),low:.4},won:false};layout(HUNT0+2);
  assert.ok(noteHunt({i:'a'}));assert.equal(save.seeds,100+200+150+250);noteHunt({i:'a'});assert.equal(save.seeds,700);
  S.won=true;noteHunt({i:'a'});const all=1200+1600;assert.equal(save.seeds,all);assert.equal(save.sap,60);noteHunt({i:'a'});assert.equal(save.seeds,all);
  R={id:'b',units:['t'],w:0,f:false};noteHunt({i:'b'});noteHunt({i:'b'});assert.equal(save.seeds,all+100);assert.equal(save.hunt.wins.borer,2);
  R={id:'c',units:[],w:0,f:false};assert.ok(!noteHunt({i:'c'}));
  const n=x=>Number.isFinite(x)&&x>0?Math.floor(x):0,obj=o=>o&&typeof o==='object'?o:{};save.codes=['abc'];const was=JSON.stringify(save.hunt);noteHunts();noteHunts();assert.equal(save.codes.length,3);
  assert.equal(JSON.stringify(mendHunt(undefined,n,obj,save.codes)),was);assert.equal(JSON.stringify(mendHunt({week:'x',best:7,got:-1,wins:{'<b>':3}},n,obj,['hunt1:zz'])),JSON.stringify(freshHunt()))`,{runOf:null}));
test('a hand-over keeps the hunt',()=>simulate(`const e=go(2,1,7);e.hp=e.max*.4;step();const G=thaw(JSON.parse(JSON.stringify(freeze(S,1))));assert.equal(G.hunt.week,7);assert.ok(Math.abs(G.hunt.low-S.hunt.low)<1e-3);assert.ok(G.en.some(o=>KIND[o.k].giant))`));
