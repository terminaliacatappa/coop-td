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
  part('const team4=', '\n'),part('const pack=()', '\n'),part('const strayOf=', '\n'),part('const num=','\n'),'const size=t=>1+.1*(t.l-1);',part('function ruleText(R)','function reminders('),
  part('function freeze(G,round)','function keepAll()')
].join('\n');
const ART=JSON.stringify(Object.assign({},...['sprites','animals','grove','isles','ketapang'].map(n=>JSON.parse(read('src/'+n+'.json')))));
/* Checks that a modification that changes a unit's ability is felt in battle and shown in the Reserve, for every unit that has one.
   A plain test stage: one long straight lane, or two ways that meet, with whatever the test adds to its row */
function simulate(body){
  const c={Q:new URLSearchParams(),matchMedia:()=>({matches:false}),assert,TRY:false,mode:'host',me:0,hostP:0,here:[0,1],links:[{pid:1}],COPIES:8,potIn:q=>q|0,
    save:{},done:0,prior:0,opens:n=>n+1,listing:false,loadout:()=>[],benchOf:()=>[],potsOf:()=>({}),rand:(a,b)=>(a+b)/2,
    document:{createElement:()=>({getContext:()=>new Proxy({},{get:(o,k)=>o[k]||(()=>{})})})},console};
  runInNewContext(src+'\nconst ART='+ART+';\n'+read('src/reserve-art.js')+`
function stageOf(q){const n=STAGES.length+0;STAGES[0]={...STAGES[0],world:7,hp:1,early:0,grow:1.1,waves:20,baseWaves:15,off:[],home:[900,1500],site:[52,600],
  lane:[[-40,600],[900,600],[900,1400]],cast:['resortguest','lugeracer'],minis:['director','buggyboss'],branches:undefined,...q};layout(1);S=newGame();S.gold[0]=S.gold[1]=1e6;S.next=null}
const man=(k,d,o={})=>{const e={id:nid++,k:kind[k],w:S.wave,d,hp:1e6,max:1e6,at:at(d),...o};S.en.push(e);return e};
const run=secs=>{for(let i=0;i<Math.round(secs/TICK);i++)step()};
const put=(a,x,y,p=0)=>{const k=kOf(a);if(!crew[p])crew[p]=[];if(!crew[p].includes(k))crew[p].push(k);const r=place(p,x,y,k);assert.ok(r.t,a+' '+r.no);if(wet)assert.ok(isWet(r.t),a+' stands on water');return r.t};
const wash=()=>thaw(JSON.parse(JSON.stringify(freeze(S,1))));
`+body,c)
}

const MOD=`MODS.push({n:'Test',g:0,w:0,fx:.5},{n:'Least',g:0,w:0,fx:.08});const BUFF=MODS.length-2<<3,LEAST=MODS.length-1<<3;`;
/* The same battle with the same luck: whatever differs at its end comes from the ability */
const battle=`${MOD}
const rnd=()=>{let x=7;Math.random=()=>(x=(x*16807)%2147483647)/2147483647};
function fight(a,q,world,waves=2,wet=0){
  rnd();stageOf({world,off:wet||PLANT[kOf(a)].swims?[['pond',250,470,350,592]]:[],coral:world===6?[[300,600,150]]:undefined,mist:world===7?[[[200,600,250]]]:undefined,buckets:world===7?[[330,500,90]]:undefined});nid=1;
  const k=kOf(a);crew=[[k],[]];pots=[{[k]:q},{}];S.wave=1;S.lives=1e6;S.hard=1;
  const y=600/K,r=place(0,300,y-85,k);assert.ok(r.t,a+' '+r.no);if(wet)assert.ok(isWet(r.t),a+' stands on water');
  for(const[b,x,v]of[['t_saga',370,y-85],['t_bungor',230,y-85],['a_kampung',440,y-85],['a_swiftlet',270,y-150]])if(b!==a||b==='a_swiftlet'){crew[0].push(kOf(b));const o=place(0,x,v,kOf(b));if(o.t)o.t.l=2}
  if(P0(a).autumn)redden(80);
  const log=[];
  for(let w=0;w<waves;w++){S.wave++;S.open.push(S.wave);
    for(let i=0;i<14;i++)man(i===5?(world===7?'director':'foreman'):'jogger',60+i*24,{hp:i%4?1e5:2e4,max:i===5?1.2e5:1e5});
    for(let i=0;i<8;i++)man('jogger',40+i*30,{hp:20,max:900});
    for(let i=0;i<Math.round(14/TICK);i++){step();if(i%15===0)log.push(S.en.reduce((t,e)=>t+e.hp+e.d,0),S.gold[0],S.reef?.[0],S.pit?.[0].f,S.leaf[0]?.k)}
    for(const e of S.en)e.hp=0;step()}
  return JSON.stringify(log)}
const P0=a=>PLANT[kOf(a)];`;
test('a modified ability is felt in battle by every unit that has one, and by no other',()=>simulate(battle+`
  const bad=[];
  /* Fresh, at full potential, and on water, where a slow may already be at its cap. A second wave only where the first shows nothing */
  for(const P of PLANT)for(const[q,wet]of[[0],[7],...(P.swims?[[7,1]]:[])]){const w=P.keeper?6:P.fills||P.drinks?7:1,same=[1,2].every(n=>fight(P.a,q,w,n,wet)===fight(P.a,BUFF|q,w,n,wet));
    if(same===hasAbility(P))bad.push(P.a+' P'+q+(wet?' on water':'')+(same?' feels nothing':' has none, yet changes'))}
  assert.deepEqual(bad.join(),'')
`));
test('the Reserve shows the modified numbers, and every unit a basic attack',()=>simulate(MOD+`
  const bad=[];
  /* With the smallest buff there is, so that none is lost in rounding or to a cap */
  for(let k=0;k<PLANT.length;k++)for(const[q,f]of[[0,grown],[7,grown],...(PLANT[k].swims?[[0,soaked],[7,soaked]]:[])]){const P=PLANT[k],luck=R=>P.luck?JSON.stringify(R.luck):'',A=f(k,q),B=f(k,LEAST|q),a=ruleText(A)+luck(A),b=ruleText(B)+luck(B);
    if(/undefined|NaN|\\{/.test(a+b)||!a.startsWith('<h3>Basic attack'))bad.push(P.a+' '+a);
    if((a!==b)!==hasAbility(P))bad.push(P.a+' P'+q+' shows the same');
    if(/<h3>Abilit/.test(a)!==hasAbility(P))bad.push(P.a+' lists the wrong thing')}
  assert.equal(bad.join(),'')
`));
