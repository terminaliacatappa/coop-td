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
  part('/* ---------- simulation','/* ---------- progress:').replace('/*WORLDS*/',read('src/worlds.js')),
  part('const strayOf=','\n')
].join('\n');
function simulate(body){
  const c={Q:new URLSearchParams(),matchMedia:()=>({matches:false}),assert,TRY:false,mode:'solo',me:0,hostP:0,here:[0],links:[],COPIES:8,
    gen:1,done:0,prior:0,opens:n=>n+1,listing:false,loadout:()=>[],benchOf:()=>[],potsOf:()=>({}),potIn:n=>n|0,rand:(a,b)=>(a+b)/2,
    save:{seeds:0,sap:0,inv:{},pods:{log:[],my:0,ep:0,sec:0}}};
  runInNewContext(src+`
    S=newGame();const stageOf=tag=>STAGES.findIndex(q=>q.tag===tag)+1;
    const human=(id,d)=>({id,k:0,w:99,hp:50,max:50,d,at:at(d)});
  `+body,c)
}

test('at a fork the python takes the road with more enemies ahead, both ways along',()=>simulate(`
  for(const tag of ['1-5','3-4','4-5','5-3']){
    layout(stageOf(tag));S=newGame();S.wave=13;
    /* Each road in turn holds the crowd, right where it is alone */
    let tried=0;
    ways.forEach(([a,b],w)=>{for(const dir of [1,-1]){
      const from=dir>0?a+60:b-60,twins=new Set();
      S.en=[];for(let i=0;i<30;i++)twins.add(ways.indexOf(wayAt(fork(from,dir)[0])));
      if(twins.size<2)continue;
      const alone=d=>{const [x,y]=at(d);return ways.every(([p,q],o)=>{if(o===w)return true;for(let i=p;i<=q;i+=12){const c=at(i);if(Math.hypot(c[0]-x,c[1]-y)<60)return false}return true})};
      const spots=[];for(let d=a+40;d<b-40&&spots.length<5;d+=15)if(alone(d))spots.push(d);
      if(spots.length<5)continue;
      tried++;S.en=spots.map((d,i)=>human(i+1,d));
      for(let i=0;i<6;i++)assert.equal(ways.indexOf(wayAt(fork(from,dir)[0])),w,tag+' way '+w+' dir '+dir)
    }});
    assert.ok(tried,tag)
  }
`));

test('with no enemies it still picks at random, and never a road that is closed',()=>simulate(`
  layout(stageOf('4-5'));S=newGame();
  const b=M.branches[0],end=ways[b.main][1]-60,seen=w=>{S.wave=w;const s=new Set();for(let i=0;i<200;i++)s.add(ways.indexOf(wayAt(fork(end,-1)[0])));return[...s].sort((a,b)=>a-b).join()};
  const list=(...a)=>a.sort((a,b)=>a-b).join();
  assert.equal(seen(1),list(b.main,b.tide));
  assert.equal(seen(2),list(b.main));
  assert.equal(seen(6),list(b.main,b.middle));
  assert.equal(seen(13),list(b.main,b.middle,b.flank,b.tide));
`));

test('it turns round only when nobody is ahead, and into a side road with more enemies',()=>simulate(`
  layout(stageOf('2-2'));S=newGame();S.wave=1;
  S.en=[human(1,900)];
  assert.deepEqual([...fork(1500,1,true)],[1500,-1]);
  assert.deepEqual([...fork(1500,1,false)],[1500,1]);
  S.en=[human(1,900),human(2,2000)];assert.deepEqual([...fork(1500,1,true)],[1500,1]);
  S.en=[];assert.deepEqual([...fork(1500,1,true)],[1500,1]);
  /* 4-1: up from the first base, past the crossing where the second base's road joins */
  layout(stageOf('4-1'));S=newGame();S.wave=1;
  const [a,b]=M.branches.map(q=>q.main),near=ways[b][1]-100;S.en=[1,2,3].map(i=>human(i,near-i*30));
  let d=ways[a][1]-60,turned=null;
  for(;d>ways[a][0]+100&&!turned;d-=24){const [e,dir]=fork(d,-1,true);if(dir>0)turned=e}
  assert.ok(turned&&M.dest[ways.indexOf(wayAt(turned))]===1);
`));

test('a python in a real battle reaches the enemies of both bases',()=>simulate(`
  layout(stageOf('4-1'));S=newGame();S.wave=1;
  const k=kOf('a_python');let x,y;do{x=Math.random()*W;y=60+Math.random()*(H-90)}while(blocked(x,y,k,[])||laneDist(x,y)>100);
  const t={id:1,k,p:0,x,y,l:3,q:0,o:0,cd:0};settle(t);S.towers.push(t);
  for(const side of [0,1]){
    const d=ways[M.branches[side].main][1]-250;S.en=[human(side+1,d)];let met=false;
    for(let i=0;i<30*90&&!met;i++){S.en[0].d=d;S.en[0].hp=S.en[0].max=1e9;S.lives=99;step();met=Math.hypot(S.en[0].at[0]-t.px,S.en[0].at[1]-t.py)<100}
    assert.ok(met,'base '+side)
  }
`));
