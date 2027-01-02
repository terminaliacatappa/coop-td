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
  const c={Q:new URLSearchParams(),matchMedia:()=>({matches:false}),assert,TRY:false,mode:'host',me:0,hostP:0,here:[0,1],links:[{pid:1}],COPIES:8,potIn:q=>q|0,
    save:{},done:0,prior:0,opens:n=>n+1,listing:false,loadout:()=>[],benchOf:()=>[],potsOf:()=>({}),rand:(a,b)=>(a+b)/2,
    document:{createElement:()=>({getContext:()=>new Proxy({},{get:(o,k)=>o[k]||(()=>{})})})},console};
  runInNewContext(src+'\nconst ART={};\n'+read('src/reserve-art.js')+`
function lagoon(){const [,x0,y0,x1,y1]=M.off.find(o=>o[0]==='pond');   // a spot in the pond, clear of its bridge
  for(let x=x0+40;x<x1;x+=20)for(let y=(y0+y1)/2/K;y<y1/K;y+=20)if(laneDist(x,y)>75&&within(M.off[0],x,y,-40))return [x,y]}
`+body,c)
}

test('only aquatic units stand on water, and they are stronger there',()=>simulate(`
  layout(21);S=newGame();S.gold[0]=1e6;   // 3-5, with a lagoon in the middle
  const [x,y]=lagoon();
  for(const [k,P] of PLANT.entries()){
    const no=blocked(x,y,k,[]);
    assert.equal(no,P.swims?'':'That is water',P.a);
    if(!P.swims)continue;
    for(const q of [0,4,7]){
      const dry=row({k,q,x:20,y:300}),wet=row({k,q,x,y});
      assert.equal(dry,grown(k,q));
      assert.equal(wet.dmg,dry.dmg*1.5);assert.equal(wet.up,dry.up*3);assert.equal(wet.cost,dry.cost);
      if(dry.slow){assert.ok(wet.slow[0]>dry.slow[0]&&wet.slow[0]<=90);assert.equal(wet.slow[1],dry.slow[1])}
      if(dry.hex)assert.equal(wet.hex[0],dry.hex[0]*3);
      if(dry.pct)assert.equal(wet.pct,dry.pct*1.5);
      for(const e of ['stun','bite','drag'])if(dry[e])assert.ok(Math.abs(wet[e]-dry[e]*3)<.02)
    }
  }
  assert.ok(PLANT.filter(P=>P.swims).length>15);
`));
test('pits and buildings stay closed to aquatic units, and high tide does not stop them',()=>simulate(`
  layout(21);const k=kOf('a_puffer'),off=M.off;
  const L=lagoon();M.off=[['pit',...off[0].slice(1)]];assert.equal(blocked(...L,k,[]),'That is a deep pit');M.off=off;
  layout(25);S=newGame();crew[0]=[k,kOf('a_pigeon'),kOf('a_hermit')];S.gold[0]=2000;S.wave=2;
  let x,y;for(const [a,b,r] of M.bands)for(let i=-r;i<r&&!x;i+=10)for(let j=-r;j<r&&!x;j+=10)   // a flooded plot that is land at low tide
    if(terrain(a+i,b/K+j)&&!inWater(a+i,b/K+j,1)&&!blocked(a+i,b/K+j,kOf('a_pigeon'),[]))[x,y]=[a+i,b/K+j];
  assert.equal(place(0,x,y,kOf('a_pigeon')).no,'High tide');
  const t=place(0,x,y,k).t;assert.ok(t);
  // the full bonus while flooded, in place of the usual 20%, and land again at low tide
  assert.equal(row(t),soaked(k,0));assert.equal(habitatPower(t,row(t)),1);assert.equal(reach(t),480);
  const tree={k:kOf('t_nipah'),id:99,p:0,q:4,l:1,x:x+200,y};t.q=4;S.towers=[t,tree];const far=formation(S.towers);
  S.wave=3;assert.equal(row(t),grown(k,4));assert.equal(habitatPower(t,row(t)),1);assert.notEqual(formation(S.towers),far);
  assert.equal(habitatPower({...tree,x,y},PLANT[tree.k]),1);S.wave=4;assert.equal(habitatPower({...tree,x,y},PLANT[tree.k]),1.2);
  // a Merchant is paid by the tide of the wave that just ended, even once the next one has begun
  const h={k:kOf('a_hermit'),q:0,l:1,since:0,x,y};S.wave=3;assert.equal(rentOf(h,2),21);S.wave=2;assert.equal(rentOf(h,1),6)
`));
test('the Hermit Crab pays after full waves, three times as much on water, and survives a host change',()=>simulate(`
  layout(21);S=newGame();const k=kOf('a_hermit'),P=PLANT[k];
  assert.ok(isMerchant(P));assert.equal(P.tier,'rare');assert.equal(P.limit,4);
  const dry={k,q:0,l:1,since:0,x:20,y:300},wet={...dry,x:lagoon()[0],y:lagoon()[1]};
  assert.deepEqual([0,1,2,3].map(w=>rentOf(dry,w)),[0,6,7,8]);
  assert.deepEqual([0,1,2,3].map(w=>rentOf(wet,w)),[0,18,21,24]);
  crew[0]=[k];S.gold[0]=500;const t=place(0,wet.x,wet.y,k).t;assert.ok(t);
  t.held=row(t);const G=thaw(JSON.parse(JSON.stringify(freeze(S))));
  assert.equal(G.towers[0].held,row(t));assert.equal(reach(G.towers[0]),390)
`));

test('an awakened Hermit Crab becomes a giant after five moults, others never do',()=>simulate(`
  layout(21);const k=kOf('a_hermit');
  const wait=(q,x,y)=>{S=newGame();S.gold[0]=500;crew[0]=[k];pots[0]={[k]:q};const t=place(0,...lagoon(),k).t;assert.ok(t);Object.assign(t,{x,y,px:x,py:y,ox:x,oy:y});S.wave=0;   // it can only be placed on water, so a land one is moved there, as when a World 4 tide goes out
    const forms=[];for(let w=1;w<=7;w++){S.wave=w;collect(w);forms.push(isGiant(t))}return [t,forms]};
  const [lx,ly]=lagoon();let land;for(let x=40;x<W&&!land;x+=20)for(let y=200;y<H&&!land;y+=20)if(blocked(x,y,k,[])==='Water only'&&laneDist(x,y)<80)land=[x,y];
  const [t,forms]=wait(7,...land),before=grown(k,7),big=row(t);
  assert.deepEqual(forms,[false,false,false,false,true,true,true]);assert.equal(t.n,5);
  assert.ok(Math.abs(big.dmg/before.dmg-1.5)<1e-9&&big.run>2*before.run&&big.cd<before.cd);assert.deepEqual(big.slow,[25,1.5]);
  assert.equal(big.rent,before.rent);assert.equal(ordersOf(big).length,0);assert.ok(ordersOf(PLANT[k]).length);
  assert.ok(wait(6,...land)[1].every(f=>!f));
  const wet=wait(7,lx,ly)[0],R=row(wet);
  assert.ok(Math.abs(R.dmg/big.dmg-1.5)<1e-9);assert.equal(R.up,big.up*3);assert.equal(R.slow[0],75);
  for(const t of [wet,wait(7,...land)[0]]){S.towers=[t];t.held=row(t);assert.equal(thaw(JSON.parse(JSON.stringify(freeze(S)))).towers[0].held,row(t))}
  assert.ok(unpack(pack()).every(isGiant));
  // it hits a crowd and slows it
  const [g]=wait(7,...land);g.l=1;const d=along0(...land);
  S.en=[0,1,2,3].map(i=>({id:nid++,k:kind.auntie,d:d-30+i*20,hp:1e6,max:1e6,w:1}));S.t=100;
  let slowed=0;for(let i=0;i<240;i++){step();slowed=Math.max(slowed,S.en.filter(e=>S.t<(e.slowT||0)&&e.slow===25).length)}
  assert.ok(slowed>1,'slowed '+slowed);assert.ok(S.en.filter(e=>e.hp<1e6).length>1)
`));

test('every pond, river and sea in every world takes aquatic units and strengthens them',()=>simulate(`
  const small=kOf('a_hermit'),big=kOf('a_croc');let n=0;
  for(let i=1;i<=STAGES.length;i++){
    layout(i);S=newGame();
    for(const o of M.off||[])for(const k of [small,big]){
      assert.ok(WATER.includes(o[0]));let found=0;n++;
      for(let x=o[1]+15;x<o[3]&&found<3;x+=40)for(let y=o[2]/K+15;y<o[4]/K&&found<3;y+=30)
        if(wetSpot(o,x,y)&&!blocked(x,y,k,[])){found++;assert.equal(row({k,q:0,x,y}),soaked(k,0))}
      assert.equal(found,3,M.tag+' '+o[0])
    }
  }
  assert.ok(n>70,'checked '+n)
`));
