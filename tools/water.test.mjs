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
    save:{},done:0,prior:0,opens:n=>n+1,listing:false,loadout:()=>[],potsOf:()=>({}),rand:(a,b)=>(a+b)/2,
    document:{createElement:()=>({getContext:()=>new Proxy({},{get:(o,k)=>o[k]||(()=>{})})})},console};
  runInNewContext(src+'\nconst ART={};\n'+read('src/reserve-art.js')+`
function lagoon(){const [,x0,y0,x1,y1]=M.off.find(o=>o[0]==='pond');   // a spot in the pond, clear of its bridge
  for(let x=x0+40;x<x1;x+=20)for(let y=(y0+y1)/2/K;y<y1/K;y+=20)if(laneDist(x,y)>75&&within(M.off[0],x,y,-40))return [x,y]}
`+body,c)
}

test('only aquatic units stand on water, and three times as strong there',()=>simulate(`
  layout(21);S=newGame();S.gold[0]=1e6;   // 3-5, with a lagoon in the middle
  const [x,y]=lagoon();
  for(const [k,P] of PLANT.entries()){
    const no=blocked(x,y,k,[]);
    assert.equal(no,P.swims?'':'That is water',P.a);
    if(!P.swims)continue;
    for(const q of [0,4,7]){
      const dry=row({k,q,x:20,y:300}),wet=row({k,q,x,y});
      assert.equal(dry,grown(k,q));
      assert.equal(wet.dmg,dry.dmg*3);assert.equal(wet.up,dry.up*3);assert.equal(wet.cost,dry.cost);
      if(dry.slow){assert.ok(wet.slow[0]>dry.slow[0]&&wet.slow[0]<=90);assert.equal(wet.slow[1],dry.slow[1])}
      if(dry.hex)assert.equal(wet.hex[0],dry.hex[0]*3);
      for(const e of ['stun','bite','pct','drag'])if(dry[e])assert.ok(Math.abs(wet[e]-dry[e]*3)<.02)
    }
  }
  assert.ok(PLANT.filter(P=>P.swims).length>15);
`));
test('pits and buildings stay closed to aquatic units, and high tide does not stop them',()=>simulate(`
  layout(21);const k=kOf('a_puffer'),off=M.off;
  const L=lagoon();M.off=[['pit',...off[0].slice(1)]];assert.equal(blocked(...L,k,[]),'That is a deep pit');M.off=off;
  layout(25);S=newGame();crew[0]=[k,kOf('a_pigeon')];S.gold[0]=2000;S.wave=2;
  let x,y;for(const [a,b,r] of M.bands)for(let i=-r;i<r&&!x;i+=10)for(let j=-r;j<r&&!x;j+=10)   // a flooded plot that is land at low tide
    if(terrain(a+i,b/K+j)&&!blocked(a+i,b/K+j,kOf('a_pigeon'),[]))[x,y]=[a+i,b/K+j];
  assert.equal(place(0,x,y,kOf('a_pigeon')).no,'High tide');
  const t=place(0,x,y,k).t;assert.ok(t);assert.equal(row(t),grown(k,0))
`));
test('the Hermit Crab pays after full waves, three times as much on water, and survives a host change',()=>simulate(`
  layout(21);S=newGame();const k=kOf('a_hermit'),P=PLANT[k];
  assert.ok(isMerchant(P));assert.equal(P.tier,'rare');assert.equal(P.limit,4);
  const dry={k,q:0,l:1,since:0,x:20,y:300},wet={...dry,x:lagoon()[0],y:lagoon()[1]};
  assert.deepEqual([0,1,2,3].map(w=>rentOf(dry,w)),[0,5,6,7]);
  assert.deepEqual([0,1,2,3].map(w=>rentOf(wet,w)),[0,15,18,21]);
  crew[0]=[k];S.gold[0]=500;const t=place(0,wet.x,wet.y,k).t;assert.ok(t);
  t.held=row(t);const G=thaw(JSON.parse(JSON.stringify(freeze(S))));
  assert.equal(G.towers[0].held,row(t));assert.equal(reach(G.towers[0]),390)
`));
