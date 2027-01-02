// node --test tools/isopod.test.mjs: the Jupiter isopod, a Merchant that digs and rolls, and the Calico's luck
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
function simulate(body){
  const c={Q:new URLSearchParams(),matchMedia:()=>({matches:false}),assert,TRY:false,mode:'host',me:0,hostP:0,here:[0,1],links:[{pid:1}],COPIES:8,
    gen:1,done:0,prior:0,opens:n=>n+1,listing:false,loadout:()=>[],benchOf:()=>[],potsOf:()=>({}),potIn:n=>n|0,rand:(a,b)=>(a+b)/2,
    save:{seeds:0,sap:0,inv:{},pods:{log:[],my:0,ep:0,sec:0}}};
  runInNewContext(src+`
    layout(1);S=newGame();S.gold=[1e6,1e6,null,null];nid=1;
    const iso=kOf('a_isopod'),P=PLANT[iso];crew[0]=crew[1]=[iso,kOf('a_calico'),kOf('a_macaque')];
    const spots=[];for(let y=240;y<600;y+=60)for(let x=100;x<800;x+=60)if(!blocked(x,y,iso,[]))spots.push([x,y]);
    const put=(p=0)=>{for(const[x,y]of spots){const r=place(p,x,y,iso);if(r.t)return r.t}};
    const man=(id,d,o={})=>{const e={id,k:0,w:1,d,hp:1e6,max:1e6,at:at(d),...o};S.en.push(e);return e};
    const run=secs=>{for(let i=0;i<Math.round(secs/TICK);i++)step()};
  `+body,c)
}

test('an Infernal Merchant with its own pull roll, three to a player, 100 gold',()=>simulate(`
  assert.equal(P.tier,'infernal');assert.equal(P.cost,100);assert.equal(P.limit,3);assert.ok(P.own&&P.live);assert.ok(isMerchant(P));
  assert.ok(ownRolls().includes(iso));assert.equal(groupOf(P),'Small creatures');assert.ok(BONDOF[iso]>=0);
  for(const side of ['pods','lures'])for(const t of RANK)if(t!=='infernal')assert.ok(!pool(t,side).includes(iso));
  S.wave=1;const a=put(),b=put(),c=put();assert.ok(a&&b&&c);assert.match(place(0,...spots.at(-1),iso).no||'',/Only 3/)
`));
test('it turns up half as often as the Clowder, before and after World 3 adds a Secret',()=>simulate(`
  const one=1/SECRET_EVERY/secrets().length;assert.ok(Math.abs(ownOdds(iso)*2-one)<1e-12);assert.equal(ownOdds(kOf('a_fred3d')),RATE.own);
  assert.ok(SECRET_EVERY>150&&SECRET_EVERY<200,String(SECRET_EVERY));
  let n=0,x=5;Math.random=()=>(x=(x*16807)%2147483647)/2147483647;const N=4e6;for(let i=0;i<N;i++)if(Math.random()<ownOdds(iso))n++;
  assert.ok(Math.abs(n/N-one/2)<one/2*.1,n/N+' vs '+one/2)
`));
test('it digs every 5s while humans are about, for gold or nothing, and never when none are',()=>simulate(`
  S.wave=1;const t=put();run(30);assert.equal(S.report[iso*4].income||0,0,'nothing to dig for before the humans come');t.rollT=1e9;
  let x=3;Math.random=()=>(x=(x*16807)%2147483647)/2147483647;
  const L=ways[0],far=L[0]+.1*(L[1]-L[0]);man(1,far,{hp:1e12,max:1e12});S.en[0].speed=0;
  let digs=0,gold=0;for(let i=0;i<60/TICK;i++){S.en[0].d=far;step();for(const h of S.shots)if(h[0]===t.id&&h[1]===-80){digs++;gold+=h[4]}S.shots=[]}
  assert.ok(digs>=10&&digs<=12,'digs '+digs);assert.ok(gold>0);
  const[c,lo,hi]=P.dig[0];assert.ok(gold<=digs*hi&&gold>=lo);assert.equal(Math.round(S.report[iso*4].income),gold)
`));
test('every 30s it rolls up: ten hits, each on the furthest from the last, fresh ones first, gold on each',()=>simulate(`
  S.wave=1;const t=put();run(1);t.rollT=S.t+5;
  const d=togo,L=ways[0];let id=1;const near=along0(t.x,t.y);
  for(let i=0;i<P.roll[0];i++)man(id++,near+i*4);for(let i=0;i<2;i++)man(id++,L[0]+(L[1]-L[0])*(.15+i*.5));for(let i=0;i<4;i++)man(id++,L[0]+(L[1]-L[0])*(.05+i*.25));
  for(const e of S.en)e.hp=e.max=1e9;
  const hits=[];let rolled=false;for(let i=0;i<30/TICK&&hits.length<10;i++){const had=new Map(S.en.map(e=>[e.id,e.d]));step();for(const e of S.en)e.d=had.get(e.id)??e.d,e.at=at(e.d);
    for(const h of S.shots){if(h[0]===t.id&&h[1]===-81)rolled=true;if(h[0]===t.id&&h[1]>0)hits.push(h)}S.shots=[]}
  assert.ok(rolled);assert.equal(hits.length,10);
  assert.equal(new Set(hits.slice(0,9).map(h=>h[1])).size,9,'nine different humans before any twice');
  for(const h of hits)assert.equal(h[4],P.coin[0]);
  /* every hit goes to the human furthest from the one before, among those not hit yet */
  const pos=new Map(S.en.map(e=>[e.id,e.at]));let from=[t.x,t.y];const seen=new Set();
  for(const h of hits.slice(0,9)){const left=S.en.filter(e=>!seen.has(e.id)),far=left.reduce((a,b)=>Math.hypot(b.at[0]-from[0],b.at[1]-from[1])>Math.hypot(a.at[0]-from[0],a.at[1]-from[1])?b:a);
    assert.equal(h[1],far.id);seen.add(h[1]);from=pos.get(h[1])}
  assert.ok(Math.abs(S.report[iso*4].income-10*P.coin[0])<P.dig[0][2]*3+1);
  /* then it walks, and can't roll again for a while */
  assert.equal(t.ball,null);assert.ok(t.rollT>S.t+P.roll[0]-1)
`));
test('a roll goes on after a host hand-over, and a teammate gets a quarter of the gold',()=>simulate(`
  S.wave=1;const t=put();run(1);const near=along0(t.x,t.y);for(let i=0;i<9;i++)man(i+1,near+i*6-20,{hp:1e9,max:1e9});
  t.px=S.en[4].at[0];t.py=S.en[4].at[1]+40;t.rollT=S.t;for(let i=0;i<40&&!t.ball;i++)step();assert.ok(t.ball);for(let i=0;i<20;i++)step();const n=t.ball?.n|0;
  const g1=S.gold[1];S=thaw(JSON.parse(JSON.stringify(freeze(S,1))));const u=S.towers.find(o=>o.id===t.id);assert.ok(u.ball&&u.ball.hit instanceof Set&&u.ball.n===n);
  for(let i=0;i<10/TICK&&u.ball;i++)step();assert.equal(u.ball,null);assert.ok(S.gold[1]>g1)
`));
test('the Calico never finds two dead rats in a row, and fetches four gifts a wave',()=>simulate(`
  const k=kOf('a_calico'),C=PLANT[k];assert.equal(C.gifts,4);S.wave=1;let x=11;Math.random=()=>(x=(x*16807)%2147483647)/2147483647;
  const t=place(0,...spots[3],k).t;assert.ok(t);const L=ways[0];man(1,L[0]+5,{hp:1e12,max:1e12});
  const got=[];for(let w=0;w<40;w++){S.wave++;for(let i=0;i<30/TICK;i++){S.en[0].d=L[0]+5;S.en[0].at=at(S.en[0].d);step();for(const h of S.shots)if(h[0]===t.id&&h[1]===0)got.push(h[4]);S.shots=[]}}
  assert.ok(got.length>=150,'gifts '+got.length);for(let i=1;i<got.length;i++)assert.ok(got[i]||got[i-1],'two dead rats in a row');assert.ok(got.some(n=>!n))
`));
test('modifications reach its merchant work: ability grows the gold, range the swarm, speed the digs and the wait between rolls',()=>simulate(`
  const mod=n=>grown(iso,MODS.findIndex(m=>m?.n===n)<<3),base=PLANT[iso];
  const muse=mod('Muse'),keen=mod('Keen'),brisk=mod('Brisk'),far=mod('Far-sighted');
  assert.ok(muse.coin[0]>base.coin[0]&&muse.dig[0][2]>base.dig[0][2],'ability: more gold per hit and per dig');
  assert.ok(keen.swarm[3]>base.swarm[3]&&far.swarm[3]>keen.swarm[3],'range: wider swarm bumps');
  assert.ok(brisk.cd<base.cd&&brisk.roll[0]<base.roll[0],'speed: digs and rolls sooner');
  assert.equal(far.dmg,base.dmg*.75,'range no longer turns into damage for it');
  assert.equal(keen.roll[0],base.roll[0]);assert.equal(keen.roll[1],10);assert.equal(keen.swarm[0],base.swarm[0])
`));
test('the swarm: every isopod at once, whoever owns it, on the human with the most health, hitting those around it, for 20s, on a clock of its own',()=>simulate(`
  S.wave=1;const a=put(0),b=put(1),c=put(0);run(1);for(const t of [a,b,c])t.rollT=1e9;
  const L=ways[0],mid=L[0]+.4*(L[1]-L[0]);const big=man(1,mid,{hp:5e5,max:5e5}),near=man(2,mid+10,{hp:1e5,max:1e5}),next=man(3,mid+200,{hp:3e5,max:3e5});
  const still=()=>{for(const e of S.en)e.at=at(e.d)};
  let start=-1;for(let i=0;i<P.swarm[0]/TICK&&start<0;i++){const d=S.en.map(e=>e.d);step();S.en.forEach((e,j)=>e.d=d[j]);still();if(S.swarm?.until>S.t)start=S.t;S.shots=[]}
  assert.ok(start>0,'a swarm began');assert.ok(start<=P.swarm[0]*.5+1);assert.equal(S.swarm.on,big.id);assert.ok([a,b,c].every(t=>t.sw));
  const hits=new Map();let bumps=0,knocked=0;
  for(let i=0;i<8/TICK;i++){const d=S.en.map(e=>e.d);step();S.en.forEach((e,j)=>e.d=d[j]);still();
    for(const h of S.shots)if(h[1]>0&&[a.id,b.id,c.id].includes(h[0])){bumps++;hits.set(h[0],(hits.get(h[0])||0)+1)}S.shots=[];if(S.t<(near.backT||0))knocked++}
  assert.equal(hits.size,3,'all three bump');assert.ok(bumps>=20,'bumps '+bumps);assert.ok(near.hp<1e5,'the one beside it is hit too');assert.ok(knocked>0,'and knocked back');
  assert.ok(Math.abs((5e5-big.hp)/bumps-row(a).dmg*P.swarm[2])<row(a).dmg*P.swarm[2]*.6,'a bump hits hard '+(5e5-big.hp)/bumps+' vs '+row(a).dmg*P.swarm[2]);
  big.hp=0;S.en=S.en.filter(e=>e.hp>0);for(let i=0;i<3;i++)step();assert.equal(S.swarm.on,next.id,'on to the next with the most health');
  for(let i=0;i<(P.swarm[1]-8)/TICK;i++){const d=S.en.map(e=>e.d);step();S.en.forEach((e,j)=>e.d=d[j]);still()}
  run(.2);assert.ok(!(S.swarm.until>S.t),'it ends after 20s');assert.ok([a,b,c].every(t=>!t.sw));assert.ok(Math.abs(S.swarm.next-(start+P.swarm[1]+P.swarm[0]))<1);
  assert.equal(a.rollT,1e9,'the rolls keep their own clock');
  /* a host hand-over in the middle of one */
  S.swarm.next=S.t;step();assert.ok(S.swarm.until>S.t);const G=thaw(JSON.parse(JSON.stringify(freeze(S,1))));assert.ok(G.swarm.until>G.t&&G.towers.filter(t=>t.sw).length===3)
`));
test('one isopod alone never swarms',()=>simulate(`
  S.wave=1;const t=put();run(1);t.rollT=1e9;const L=ways[0];man(1,L[0]+.4*(L[1]-L[0]),{hp:1e9,max:1e9});run(P.swarm[0]*1.5);assert.ok(!t.sw&&!(S.swarm?.until>0))
`));
