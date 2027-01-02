import test from 'node:test';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8'),src=read('src/index.src.html');
const part=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);assert.ok(i>=0&&j>i,a);return src.slice(i,j)};
const rules=read('src/monsoon.js').split('/* ---------- screens')[0];
const code=[part('/* ---------- tuning','/* ---------- what this player'),part('const LEVELS=','/* ---------- Seeds:'),part('const RATE=','/* ---------- simulation'),
  part('/* ---------- simulation','/* ---------- progress:').replace('/*WORLDS*/',()=>read('src/worlds.js')).replace('/*MONSOON*/',()=>rules).replace('/*HUNT*/',()=>read('src/hunt.js')),part('const strayOf=','\n'),part('function freeze(G,round)','function keepAll()')].join('\n');
function simulate(body,over={}){
  const c={assert,Q:new URLSearchParams(),matchMedia:()=>({matches:false}),TRY:false,mode:'host',me:0,hostP:0,here:[0,1],links:[{pid:1}],COPIES:8,potIn:q=>q|0,save:{},team4:()=>[0,1],
    done:0,prior:0,opens:n=>n+1,listing:false,loadout:()=>[],benchOf:()=>[],potsOf:()=>({}),rand:(a,b)=>(a+b)/2,document:{hidden:false,createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})},
    crew:[[0,4],[0,4],null,null],pots:[{},{},null,null],shareRun(){},send(){},toast(){},queueAuto(){},gameNow:()=>({i:'x'}),tripReset:(_,t)=>t,isMerchant:P=>P.gold,...over};
  runInNewContext(code+'\nconst ART={};\n'+read('src/reserve-art.js')+'\nshareRun=()=>{};'+body,c)
}
test('every map lays out, opens its roads in time and keeps its units and crowds real',()=>simulate(`
  for(let i=1;i<=RUNS.length;i++){layout(RUN0+i);assert.equal(ways.length,3);assert.ok(M.cast.every(a=>a in kind));
    const last=ways.map(([a,b])=>b);assert.ok(last.every(n=>n>0));
    S=newGame();S.run.seed=5;for(const n of [1,10,11,20,21]){S.wave=n;S.queue=[];S.hard=1;runSend(n);assert.equal(new Set(S.queue.map(q=>q.way)).size,n<11?1:n<21?2:3);assert.ok(S.queue.every(q=>q.hp>0&&KIND[q.k]))}}
  for(const c of CROWDS)assert.ok([...c.cast,...c.minis].every(a=>a in kind),c.n);assert.ok(CHIEFS.every(a=>KIND[kind[a]].boss===2))`));
test('a leg waits for its fifth wave and for every pick, and only offered boons go through',()=>simulate(`
  layout(RUN0+1);S=newGame();waitFor=null;assert.equal(S.run.offers[0][0].length,3);
  S.run.offers=[[],[],[],[]];S.wave=5;S.open=[5];assert.ok(!canSend());S.open=[];runDraft();
  assert.ok(S.run.wait&&!canSend());assert.equal(pickBoon(0,'nope'),'That boon is gone.');
  assert.equal(pickBoon(0,S.run.offers[0][0][0]),'');runClock(1);assert.ok(S.run.wait,'player 2 is still picking');
  assert.equal(rerollBoons(1),'');assert.equal(rerollBoons(1),'');assert.ok(rerollBoons(1));
  runClock(RUN_HOLD);assert.ok(!S.run.wait&&canSend(),'the run goes on without a player who is away');assert.equal(S.run.offers[1].length,1)`));
test('boons change numbers for their owner only; second wind works once',()=>simulate(`
  layout(RUN0+1);S=newGame();const tree=PLANT.findIndex(P=>!P.pet),pet=PLANT.findIndex(P=>P.pet);
  S.run.boons=[{sap:2,nests:1,coins:1},{},{},{}];S.towers=[{id:1,p:0,k:tree,l:1,x:0,y:0,since:0},{id:2,p:0,k:pet,l:1,x:500,y:0,since:0},{id:3,p:1,k:tree,l:1,x:900,y:0,since:0}];
  assert.equal(runDmg(S.towers[0]),1.5);assert.equal(runDmg(S.towers[1]),1);assert.equal(runDmg(S.towers[2]),1);
  assert.ok(price(PLANT[tree],0)<price(PLANT[tree],1));S.gold=[0,0,null,null];pay(100);assert.equal(S.gold.join(),'112,100,,');
  S.lives=0;S.run.wind=1;assert.ok(runWind());assert.equal(S.lives,8);S.lives=0;assert.ok(!runWind())`));
test('waves, milestones and missions pay once',()=>simulate(`
  layout(RUN0+1);team=[0];const R={id:'x',e:0,a:0,w:0};runOf=()=>R;save={seeds:0,sap:0,mods:{amber:0},monsoon:freshMonsoon(),stats:{run:R,tens:{}}};
  noteRun({i:'x',w:6,d:0},20);noteRun({i:'x',w:6,d:5},20);const got=save.seeds;assert.ok(got>=5*5+50);noteRun({i:'x',w:6,d:5},20);noteRun({i:'x',w:6,d:4},20);assert.equal(save.seeds,got);assert.equal(save.mods.amber,2);
  assert.equal(save.monsoon.miles,1);assert.equal(save.monsoon.top['Marina Barrage'],5)`,{runOf:()=>null,team:[]}));
test('a damaged save is mended',()=>simulate(`
  const n=x=>Number.isFinite(x)&&x>0?Math.floor(x):0,obj=o=>o&&typeof o==='object'?o:{};
  const m=mendMonsoon({week:'x',best:-4,miles:999,prog:'no',got:99,top:{a:3,b:'z'}},n,obj);
  assert.equal(JSON.stringify(m),JSON.stringify({week:0,best:0,miles:231,prog:[0,0,0,0],got:3,top:{a:3,b:0}}));
  assert.equal(JSON.stringify(mendMonsoon(undefined,n,obj)),JSON.stringify(freshMonsoon()));
  for(let w=0;w<60;w++){const ids=missionsOf(w);assert.equal(new Set(ids).size,4);assert.ok(ids.every(id=>MISSIONS[id]&&!missionText(id,w).includes('{')))}`));
test('a run on stage rules leaves the campaign alone',()=>simulate(`
  layout(1);S=newGame();assert.equal(S.run,undefined);assert.equal(S.gold[0],START);assert.equal(rowOf(1),STAGES[0]);assert.ok(!mayRun(4)&&mayRun(5))`));
test('the record survives a page from before Monsoon, and is not paid twice',()=>simulate(`
  const n=x=>Number.isFinite(x)&&x>0?Math.floor(x):0,obj=o=>o&&typeof o==='object'?o:{};
  save={codes:['abc','park1:1:0:'],monsoon:{week:2974,best:12,miles:3,prog:[4,0,12,1],got:4,top:{'Marina Barrage':31}}};const was=JSON.stringify(save.monsoon);
  noteMonsoon();noteMonsoon();assert.equal(save.codes.length,4);assert.ok(save.codes.every(c=>/^[^<>&"]{1,80}$/.test(c)));
  assert.equal(JSON.stringify(mendMonsoon(undefined,n,obj,save.codes)),was,'dropped');
  assert.equal(JSON.stringify(mendMonsoon(freshMonsoon(),n,obj,save.codes)),was,'dropped, then saved empty');
  const later={week:2975,best:2,miles:0,prog:[1,0,0,0],got:0,top:{}},m=mendMonsoon(later,n,obj,save.codes);assert.equal(m.week,2975);assert.equal(m.miles,0);assert.equal(m.top['Marina Barrage'],31);
  assert.equal(JSON.stringify(mendMonsoon(undefined,n,obj,['mon1:x','mon1t:5:__proto__',7])),JSON.stringify(freshMonsoon()))`));
test('nothing in a run loops without end, even at wave 500 with every boon taken',{timeout:60000},()=>simulate(`
  for(let i=1;i<=RUNS.length;i++){layout(RUN0+i);S=newGame();for(let r=0;r<20;r++){S.run.seed=r*214748367+7;S.hard=1;
    for(let w=1;w<=500;w+=r?37:1){S.wave=w;S.queue=[];runSend(w);assert.ok(S.queue.length<400);runSky();crowdOf(S.run.seed,w)}}
    S.run.boons[0]=Object.fromEntries(Object.entries(BOONS).map(([id,B])=>[id,B.max]));assert.ok(drawBoons(S.run,0,500).length<3);assert.equal(drawBoons(S.run,1,500).length,3)}
  assert.equal(bitCount(-1),32)`));
test('first-time bonuses pay what Endless pays, once per map, and for waves reached before they existed',()=>simulate(`
  layout(RUN0+1);team=[0];const R={id:'x',e:0,a:0,w:0};runOf=()=>R;save={seeds:0,sap:0,mods:{amber:0},monsoon:freshMonsoon(),stats:{run:R,tens:{}}};
  noteRun({i:'x',w:1,d:0},20);noteRun({i:'x',w:20,d:19},20);assert.equal(save.stats.tens[M.n],undefined);
  let was=save.seeds;noteRun({i:'x',w:21,d:20},20);assert.equal(save.stats.tens[M.n],20);assert.equal(save.seeds-was-wavePay(20)-500,TEN);assert.equal(runGains.tens.join(),'20');
  was=save.seeds;noteRun({i:'x',w:21,d:20},20);assert.equal(payTens(M).length,0);assert.equal(save.seeds,was);
  save.monsoon.top[RUNS[1].n]=47;assert.equal(payTens(RUNS[1]).join(),'20,30,40');assert.equal(save.seeds-was,3*TEN);assert.equal(payTens(RUNS[1]).length,0);
  save.monsoon.top[RUNS[2].n]=19;assert.equal(payTens(RUNS[2]).length,0);
  const mate={id:'y',e:0,a:0,w:0};runOf=()=>mate;layout(RUN0+4);noteRun({i:'y',w:36,d:35},20);noteRun({i:'y',w:41,d:40},20);assert.equal(save.stats.tens[M.n],undefined,'joining late counts from nothing');
  assert.ok(!STAGES.some(q=>RUNS.some(r=>r.n===q.n)),'a map and a stage share a name')`,{runOf:()=>null,team:[],TEN:1000,num:String}));
