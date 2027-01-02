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

test('from World 6 each player has 6 of each Mythic out at most, and earlier worlds have no such limit',()=>simulate(`
  const ks=PLANT.map((P,k)=>k).filter(k=>PLANT[k].tier==='mythic'&&PLANT[k].a.startsWith('t_')&&!PLANT[k].limit).slice(0,2),[k,k2]=ks;
  const fill=(p,k,n)=>{let got=0;for(let x=60;x<860&&got<n;x+=70)for(let y=700;y<1500&&got<n;y+=70)if(place(p,x,y,k).t)got++;return got};
  for(const w of [5,6]){stageOf({world:w});crew[0]=[k,k2];crew[1]=[k];S.gold[0]=S.gold[1]=1e7;
    assert.equal(fill(0,k,9),w===6?MYTHICS[1]:9,'world '+w)}
  let spot;for(let x=60;x<860&&!spot;x+=35)for(let y=700;y<1500&&!spot;y+=35)if(!blocked(x,y,k,S.towers))spot=[x,y];
  assert.match(place(0,...spot,k).no,/^Only 6 /);
  assert.ok(place(0,...spot,k2).t,'another Mythic has its own six');
  assert.equal(fill(1,k,3),3,'another player has their own six');
  const low=PLANT.findIndex(P=>P.tier==='mythic'&&P.limit&&P.limit<MYTHICS[1]);
  if(low>=0)assert.equal(enough(0,low,Array.from({length:PLANT[low].limit},()=>({k:low,p:0}))).startsWith('Only '+PLANT[low].limit),true,'a lower limit of its own stays')
`));
