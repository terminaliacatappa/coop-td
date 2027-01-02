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

test('coral bleaches by distance walked, once per human, and grows back when a wave is cleared',()=>simulate(`
  stageOf({world:6,coral:[[400,600,120],[900,1000,120]]});S.wave=1;S.open=[1];
  const e=man('jetski',250);run(.1);
  assert.deepEqual([...S.reef],[1,1]);run(6);
  const N=waveSize(1);assert.ok(Math.abs(S.reef[0]-(1-1/(.5*N)))<1e-6,'one human is one share: '+S.reef[0]);
  // held in the ring it does no more, walking through again neither
  e.d=440;e.stunT=S.t+5;const had=S.reef[0];run(5);e.d=300;run(3);assert.ok(Math.abs(S.reef[0]-had)<1e-9);
  // half a wave kills it, a dead garden gives nothing, and the bonus follows how much of the reef lives
  S.en=[];const t={x:400,y:1000-80};assert.equal(reefBonus(400,1000),20);
  for(let i=0;i<N/2;i++)man('jetski',250);run(6);assert.equal(S.reef[0],0);assert.equal(reefBonus(400,1000),0);assert.equal(reefBonus(900,1000/K+130),0);assert.equal(reefBonus(900,1000/K+130,18),10);assert.equal(reefBonus(900,1000/K),10);
  S.en=[];S.reef=[0,0];assert.equal(wildSpeed({k:0,x:400,y:1000}),1);step();assert.deepEqual([...S.reef],[.4,.4]);
  // sunscreen doubles it, a collector gives back what it took
  stageOf({world:6,coral:[[400,600,120]]});S.wave=1;man('sunscreen',250);run(8);assert.ok(Math.abs(S.reef[0]-(1-2/(.5*N)))<1e-6);
  S.en=[];const c=man('collector',250);run(8);const low=S.reef[0];assert.ok(low<.5);c.hp=0;step();assert.ok(Math.abs(S.reef[0]-.6)<1e-6)
`));

test('living coral makes units in its ring attack faster, up to the cap',()=>simulate(`
  const shots=(coral,world=6)=>{stageOf({world,coral});const t=put('t_nipah',400,1150);let n=0;S.wave=1;for(let i=0;i<20;i++)man('floatie',420,{stunT:1e9});
    for(let i=0;i<30/TICK;i++){step();n+=S.shots.filter(q=>q[0]===t.id).length;S.shots=[]}return n};
  const plain=shots(undefined),one=shots([[400,690,170]]),five=shots(Array(5).fill([400,690,170]));
  assert.ok(Math.abs(one/plain-1.1)<.05,one/plain);assert.ok(Math.abs(five/plain-1.4)<.05,five/plain)
`));

test('ferries: every landing in turn, never twice running, the same on every screen, and the fleet stays the same size',()=>simulate(`
  const lane=[{or:[[[-40,600]],[[-40,300]],[[-40,900]],[[-40,1200]]]},[500,600],[900,600],[900,1400]];
  stageOf({world:6,lane,landings:[0,[1,2],3],cast:['daytripper','jetski','collector'],minis:['speedboat','yachtdj']});
  for(const id of ['a1','zz9','q']){let last=-1;for(let c=0;c<30;c++){const got=[1,2,3].map(i=>ferryOf(c*3+i,id));
    assert.equal(new Set(got.map(f=>f.main)).size,3);for(const f of got){assert.notEqual(f.main,last);last=f.main;assert.notEqual(f.side,f.main)}}
    assert.ok([1,2,3,4].every(n=>ferryOf(n,id).side===-1)&&ferryOf(5,id).side>=0)}
  const board=JSON.stringify(ferryBoard(1,3));S=newGame();assert.equal(JSON.stringify(ferryBoard(1,3)),board);assert.equal(ferryBoard(19,3).length,2);
  for(let n=1;n<=12;n++){sendWave();const f=ferryOf(n),L=landingsOf(),q=S.queue.filter(o=>o.w===n),own=q.filter(o=>o.k!==kind.jetski);
    assert.equal(q.length,8+2*n+bosses(n).length);const main=own.filter(o=>L[f.main].includes(o.way)).length;
    if(n<5)assert.equal(main,own.length);else{assert.ok(main>own.length*.6);assert.ok(own.every(o=>L[f.main].includes(o.way)||L[f.side].includes(o.way)))}
    assert.ok(q.filter(o=>KIND[o.k].boss).every(o=>L[f.main].includes(o.way)));assert.ok(new Set(q.filter(o=>o.k===kind.jetski).map(o=>L.findIndex(l=>l.includes(o.way)))).size===3);S.queue=[]}
  stageOf({world:6,landings:[0]});assert.equal(ferryOf(9).side,-1);sendWave();assert.ok(S.queue.every(o=>o.way===0));
  // two ways from one landing, and an even number of kinds: every kind still takes turns
  stageOf({world:6,lane,landings:[[0,1]],cast:['daytripper','collector']});sendWave();
  for(const k of [kind.daytripper,kind.collector])assert.equal(new Set(S.queue.filter(o=>o.k===k).map(o=>o.way)).size,2)
`));

test('mist moves a step a wave and hides humans from far trees only',()=>simulate(`
  stageOf({mist:[[400,600,150],[700,600,150],{length:0}].slice(0,2)});
  assert.equal(mistAt(0),null);assert.equal(mistAt(1)[0],400);assert.equal(mistAt(2)[0],700);assert.equal(mistAt(3)[0],400);
  const hurt=(a,y,wave,x=400)=>{S.towers=[];S.en=[];S.hits=[];S.wave=wave;const e=man('overpacker',440,{stunT:1e9}),t=put(a,x,y);t.l=3;run(12);return 1e6-e.hp};
  for(const a of ['t_nipah','t_screwpine','t_sheoak']){assert.equal(hurt(a,1230,1),0,a+' from afar');assert.ok(hurt(a,1230,2)>0,a+' without mist');assert.ok(hurt(a,1100,1)>0,a+' close by')}
  for(const a of ['a_puffer','a_otter','a_octopus'])if(kOf(a)>=0)assert.ok(hurt(a,1100,1)>0,a);
  // aimed at someone outside, a splash leaves the one in the mist alone; a shot already on its way to one human arrives
  S.towers=[];S.en=[];S.hits=[];S.wave=1;const out=man('overpacker',595,{stunT:1e9}),inn=man('overpacker',585,{stunT:1e9}),t=put('t_screwpine',560,1270);
  run(8);assert.ok(out.hp<1e6);assert.equal(inn.hp,1e6);
  // a glowstick shows itself and whoever is beside it
  man('glowstick',580,{stunT:1e9});run(8);assert.ok(inn.hp<1e6);
  // so does a Hex, on that human alone and only while it lasts
  S.towers=[];S.en=[];S.hits=[];const marked=man('overpacker',440,{stunT:1e9,hexT:S.t+4,hex:20}),dim=man('overpacker',446,{stunT:1e9});put('t_nipah',400,1230).l=3;
  run(4.5);assert.ok(marked.hp<1e6);assert.equal(dim.hp,1e6);const left=marked.hp;assert.ok(marked.fog);run(1);const settled=marked.hp;run(6);assert.equal(marked.hp,settled);assert.ok(left>=settled);
  // belts right across
  stageOf({mist:{bands:[[500,700],[900,1100]]}});S.wave=1;assert.ok(misty(10,1000)&&!misty(10,1600));assert.ok(misty(10,1600,2));
  // bosses are hidden and hit by the same rule
  const b=man('magnate',440,{stunT:1e9});put('t_nipah',400,1230);run(5);assert.equal(b.hp,1e6);put('t_nipah',400,1100);run(5);assert.ok(b.hp<1e6)
`));

test('buckets fill once per visit of the mist, spill once, and wash humans back but not off the lane',()=>simulate(`
  stageOf({mist:[[400,600,150],[900,1200,100]],buckets:[[400,560,150]]});S.wave=1;
  assert.equal(blocked(400,560/K,kOf('t_nipah'),[]),'A splash bucket stands here');
  step();assert.equal(spill(0,0),'Still filling');run(6);assert.equal(S.pit[0].f,1);
  assert.equal(spill(0,0),'Nobody to wash away');assert.equal(S.pit[0].f,1);assert.equal(spill(0,3),'Nothing to spill');assert.equal(spill(2,0),'Nothing to spill');
  const far=man('resortguest',800),e=man('resortguest',560),boss=man('magnate',350),big=man('overpacker',450),behind=man('resortguest',230),early=man('resortguest',30);const ways0=ways[0][0];
  const was=[e,boss,big,far].map(o=>o.d);
  assert.equal(spill(1,0),'');assert.equal(spill(0,0),'Empty. Mist fills it again.');run(1.2);
  assert.ok(Math.abs(was[0]-e.d-400)<15,'slid '+(was[0]-e.d));assert.ok(Math.abs(was[1]-boss.d-160)<10,'boss '+(was[1]-boss.d));
  for(const [o,f] of [[e,.75],[behind,.75],[big,.75],[boss,.9375],[far,1]])assert.equal(o.hp/o.max,f);
  assert.ok(behind.d<210,'swept along: '+behind.d);
  assert.ok(Math.abs(was[2]-big.d)<2);assert.ok(far.d>was[3]);const d=e.d;run(1);assert.ok(e.d>d+40,'walks on');
  assert.ok(early.d>=ways0);
  // nobody is pushed off the start of their way
  S.en=[];S.pit[0].f=1;stageOf({mist:[[100,600,150]],buckets:[[100,560,200]]});S.wave=1;run(7);const n=man('resortguest',60),m=man('lugeracer',10);assert.equal(spill(0,0),'');let low=1e9;for(let i=0;i<30;i++){step();low=Math.min(low,n.d,m.d)}assert.equal(low,ways[0][0]);
  // no second helping in the same wave, one more when the mist is back, and two buckets can't wash the same human twice running
  S.en=[];run(20);assert.equal(S.pit[0].f,0);S.wave=2;run(7);assert.equal(S.pit[0].f,1);
  stageOf({mist:[[400,600,200]],buckets:[[400,560,150],[480,560,150]]});S.wave=1;run(7);const z=man('resortguest',500);spill(0,0);run(1.3);const dz=z.d;spill(1,1);step();assert.ok(z.d>dz);
  // a thief empties it
  stageOf({mist:[[400,600,150]],buckets:[[400,560,150]]});S.wave=1;run(7);man('watergun',300);run(2.5);assert.equal(S.pit[0].f,0)
`));

test('reef, buckets and ferries come through a host change, also in the middle of a slide',()=>simulate(`
  stageOf({coral:[[400,600,120]],mist:[[400,600,150]],buckets:[[400,560,150]],landings:[0]});sendWave();S.queue=[];run(6.2);
  const e=man('collector',300);run(1.5);S.zones.push({x:1,y:1,r:SMOKE,type:2,end:S.t+3});assert.equal(spill(1,0),'');run(.4);
  const G=wash(),A=S,round=x=>Math.round(x*100)/100;const see=()=>[S.reef,S.pit.map(p=>[p.f,p.w]),S.en.map(e=>[round(e.d),e.fog,Math.round(held(e))]),groundState()];
  const before=JSON.stringify(see().slice(1));S=G;assert.equal(JSON.stringify(see().slice(1)),before);
  run(3);const b=S;S=A;run(3);assert.ok(Math.abs(b.en[0].d-S.en[0].d)<.1);assert.ok(Math.abs(b.reef[0]-S.reef[0])<1e-3);
  assert.equal(spill(0,0),'Empty. Mist fills it again.')
`));

test('the humans of Worlds 6 and 7 do what the field guide says',()=>simulate(`
  for(const w of [6,7])for(const [a,[,n,skill,rule]] of Object.entries(FIELD[w])){assert.ok(kind[a]>=0,a);assert.ok(rule.split(' ').length<=25,a)}
  const land=[{or:[[[-40,600]],[[-40,300]]]},[500,600],[900,600],[900,1400]];
  stageOf({world:6,lane:land,landings:[0,1],coral:[[900,1300,100]]});S.wave=1;
  const v=(a,d=100,o)=>{S.en=[];const e=man(a,d,o);step();const x=e.d;step();return (e.d-x)/TICK/KIND[e.k].sp};
  assert.ok(Math.abs(v('daytripper')-1.3)<.01);assert.ok(Math.abs(v('daytripper',100,{born:-9})-1)<.01);
  assert.ok(Math.abs(v('floatie',100,{slow:40,slowT:99})-.8)<.01);assert.ok(Math.abs(v('floatie',100,{slow:90,slowT:99})-.55)<.02);assert.ok(Math.abs(v('jetski',100,{slow:40,slowT:99})-.6)<.01);
  S.en=[];const pet=put('a_puffer',450,1080),tree=put('t_nipah',300,1100);man('vlogger',480);run(.2);assert.equal(pet.status,1);assert.ok(!tree.status);
  S.en=[];S.t+=9;man('yachtdj',330,{nextMove:0});run(2);assert.equal(wildSpeed(tree),.7);run(4.2);assert.equal(wildSpeed(tree),1);
  S.en=[];const cap=man('speedboat',480);run(24);const trips=S.en.filter(e=>e.k===kind.daytripper);assert.equal(trips.length,6);assert.ok(trips.every(e=>wayAt(e.d)===ways[1]));run(20);assert.equal(cap.trips,3);
  S.en=[];S.reef=[1];man('reclaimer',400);run(5);assert.equal(S.reef[0],.5);run(10);assert.equal(S.reef[0],0);run(10);assert.ok(S.zones.some(z=>z.type===1));
  stageOf({mist:[[400,600,150]],buckets:[]});S.wave=1;
  assert.ok(Math.abs(v('lugeracer',100,{hp:4e5})-1.3)<.01);S.en=[];const h=man('resortguest',440);run(.1);assert.equal(h.boost,15);
  S.en=[];const p2=put('a_puffer',450,1090);man('peachaser',480);run(.2);assert.equal(wildSpeed(p2),.7);
  S.en=[];const dir=man('director',700,{nextMove:0});run(3);assert.ok(dir.fog);S.en=[];S.zones=[];
  const bug=man('buggyboss',800,{nextMove:0}),tail=man('resortguest',700),lead=man('resortguest',900);run(1.8);assert.equal(tail.boost,100);assert.ok(!lead.boost);
  S.en=[];const mag=man('magnate',500);run(4.8);const up=S.en.filter(e=>e.k===kind.resortguest);assert.equal(up.length,3);assert.ok(up.every(e=>e.d>mag.d+200));
  S.en=[];man('magnate',ways[0][1]-600);run(10);assert.equal(S.en.length,1,'nobody is set down beside the banyan')
`));

test('stages without the new fields carry nothing new',()=>simulate(`
  layout(30);S=newGame();sendWave();run(5);assert.ok(!('reef' in S)&&!('pit' in S));assert.equal(groundState(),undefined);assert.equal(spill(0,0),'Nothing to spill');
  assert.ok(S.en.every(e=>!('fog' in e)&&!('cor' in e)));assert.deepEqual([...ferryBoard(1)].map(b=>b.main),[undefined,undefined,undefined])
`));

test('the Park only counts worlds that have a part of the island, and every kind of animal has a home there',()=>{
  const park=read('src/park.js'),html=s;
  assert.ok(!/WORLDS\.map\(\(_,i\)=>i\+1\)/.test(park),'use PLACES, not WORLDS');
  const HAB=Function('return '+/const HAB=(\{[\s\S]*?\});/.exec(park)[1])();
  const kins=[...new Set([...html.matchAll(/world:[1-9]\d*,[^\n]*?\bkin:(?:'([^']+)'|"([^"]+)")/g)].map(m=>m[1]||m[2]))];
  assert.ok(kins.length>40);
  assert.deepEqual(kins.filter(k=>!HAB[k]),[])
})
