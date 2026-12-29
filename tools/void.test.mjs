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
    gen:1,done:0,prior:0,opens:n=>n+1,listing:false,loadout:()=>[],potsOf:()=>({}),potIn:n=>n|0,rand:(a,b)=>(a+b)/2,
    save:{seeds:0,sap:0,inv:{},pods:{log:[],my:0,ep:0,sec:0}}};
  runInNewContext(src+`
    S=newGame();
    const k=kOf('a_void');
    crew[0]=crew[1]=[k,kOf('a_kampung'),kOf('a_clowder')];
    const spots=[];
    for(let y=240;y<600;y+=60)for(let x=100;x<800;x+=60)if(!blocked(x,y,k,[]))spots.push([x,y]);
    const deploy=(p,i)=>place(p,...spots[i],k).t;
  `+body,c)
}
test('Rare draws ignore spotlights and check the current inventory on each roll',()=>simulate(`
  for(const side of ['pods','lures']){
    const all=pool('rare',side);
    assert.ok(all.every(k=>!PLANT[k].world||PLANT[k].world===1));
    const [a,b,c]=all;
    for(const k of all)save.inv[PLANT[k].a]={c:8};
    delete save.inv[PLANT[b].a];save.inv[PLANT[c].a].c=7;
    const pick=(x,y)=>{const sequence=[x,y];Math.random=()=>sequence.shift();return rareOf(side)};
    assert.equal(pick(.499,0),b);assert.equal(pick(0,.99),c);
    assert.equal(pick(.5,0),a);
    grant(c);assert.equal(pick(0,.99),b);
    save.inv[PLANT[b].a]={c:8};assert.equal(pick(0,0),a);
    assert.equal(grant(a).sap,5)
  }
  assert.ok(!ownRolls().includes(k));
  assert.ok(!secrets().includes(k));
  done=15;assert.ok(!secrets().includes(k));
  done=16;assert.ok(secrets().includes(k));
  done=0;prior=16;assert.ok(secrets().includes(k));
  assert.ok(secrets().includes(kOf('a_clowder')))
`));
test('shared pounces, Feeding Time, sale, handover and Endless',()=>simulate(`
  const a=deploy(0,0),b=deploy(1,1);
  assert.ok(a&&b);assert.equal(S.gold[0],150);
  assert.ok(place(0,...spots[2],k).no);assert.ok(act(0,a.id,'up'));
  sendWave();step();assert.equal(a.pals.length,1);
  const [start,end]=ways[0],line=start+.8*(end-start);
  const enemy=id=>({id,k:0,w:1,hp:1000,max:1000,d:line-.01});
  const e=enemy(300);S.en=[e];step();
  assert.equal(S.deckUsed,1);assert.equal(e.hp,888);assert.equal(e.stunT,S.t+3);
  e.stunT=0;e.d=line-.01;step();assert.equal(S.deckUsed,1);
  S.en=Array.from({length:10},(_,i)=>enemy(i+400));step();
  assert.equal(S.deckUsed,9);assert.equal(a.n,9);assert.equal(b.n,9);assert.equal(a.pals.length,0);
  assert.equal(S.nine.length,0);assert.equal(S.lives,20);
  const ally={...a,k:kOf('a_kampung'),x:a.x+50,id:500,nap:90,out:9};
  const far={...ally,x:a.x+750,id:501};
  S.towers.push(ally,far);deckTick([a,b],null);
  assert.equal(ally.nap,0);assert.equal(ally.out,0);assert.equal(far.nap,90);
  S.towers.splice(2);act(0,a.id,'sell');
  const c=deploy(0,0);assert.equal(c.n,9);
  S.free=true;S.wave=M.waves;sendWave();step();
  assert.equal(c.pals.length,1);assert.equal(c.n,9);
  const guest=unpack(pack()).find(t=>t.id===c.id);
  assert.equal(strayOf(guest,1).k,c.pals[0].k);
  S=thaw(JSON.parse(JSON.stringify(freeze(S,false))));
  assert.equal(S.deckUsed,9);sendWave();step();
  assert.ok(S.towers.every(t=>t.n===9&&t.pals.length===1&&t.pals[0].l===1))
`));
test('fosters use P0 combat rows and only Calico earns gift gold',()=>simulate(`
  const a=deploy(0,0);S.free=true;S.wave=1;S.open=[1];a.fosterWave=1;S.deckUsed=a.n=9;
  const gold=S.gold[0];
  for(const k of fosterPool){
    assert.ok(['rare','epic','mythic'].includes(PLANT[k].tier));
    if(PLANT[k].gifts)continue;
    S.en=[{id:300,k:0,w:1,hp:1e7,max:1e7,d:ways[0][0]+200}];
    const point=at(S.en[0].d);a.x=point[0]+65;a.y=point[1];
    changeFoster(a,k);assert.equal(a.pals[0].q,0);
    for(let i=0;i<220;i++){step();S.shots.length=0}
    assert.equal(S.gold[0],gold);assert.equal(a.pals[0].got,0);
    assert.ok(Number.isFinite(a.pals[0].px))
  }
`));

test('fostered Calico pays three level-one gifts with the shared co-op bonus',()=>simulate(`
  const a=deploy(0,0);
  S.wave=1;S.open=[1];a.fosterWave=1;a.x=500;a.y=600;
  Math.random=()=>.5;
  changeFoster(a,kOf('a_calico'));
  const [owner,mate]=S.gold;
  S.en=[{id:300,k:0,w:1,hp:1e7,max:1e7,d:ways[0][0]+200}];
  for(let i=0;i<1200;i++)step();
  assert.equal(a.pals[0].got,3);
  assert.equal(S.gold[0]-owner,24);assert.equal(S.gold[1]-mate,6);
  assert.equal(S.shots.filter(x=>x[0]===a.pals[0].id&&x[1]===0).length,3)
`));
test('the built sprite sheet can paint the box, resident and feeding frames',()=>{
  const page=read('index.html'),script=page.slice(page.indexOf('const deckSheet='),page.indexOf('const im=new Image()'));
  const g=new Proxy({},{get:(o,k)=>o[k]||(()=>{})});
  const c={ART:{},document:{createElement:()=>({getContext:()=>g})}};
  runInNewContext(script,c);
  assert.equal(c.ART.a_void.length,9);
  assert.equal(c.ART.d_meal.length,2);
  assert.ok(c.ART.d_resident&&c.ART.d_void)
});

test('a fed Python replaces the previously selected Clowder in the battle panel',()=>simulate(
  part('function under(x,y,slop)',"$('aimB').onclick=")+`
  const nodes={},$=id=>nodes[id]||={dataset:{},children:[]},put=()=>{},owed=()=>0,crest=()=>'',shape=()=>''
  const cats={id:1,p:0,k:kOf('a_clowder'),x:400,y:700,q:0,l:1,o:0};
  const snake={...cats,id:2,x:462,k:kOf('a_python'),n:1};
  S.towers=[cats,snake];yard=S.towers;
  for(const towers of [S.towers,unpack(pack())]){
    const curView={towers,gold:900};cur=curView;
    panel(cur,under(400,700,65));
    assert.match($('sName').innerHTML,/The Clowder/);
    panel(cur,under(462,700,65));
    assert.match($('sName').innerHTML,/Reticulated Python/);
    assert.match($('sName').innerHTML,/[+]3%/);
  }
  var cur;
`));
test('an escape costs a life and only an eligible awakened Mangosteen heals at wave end',()=>simulate(`
  const tree={id:1,k:kOf('t_mangosteen'),p:0,l:1,q:7,x:200,y:500,since:0,cd:100};
  S.towers=[tree,{...tree,id:2}];S.wave=1;S.open=[1];
  S.en=[{id:5,k:kind.auntie,hp:10,max:10,w:1,d:ways[0][1]-.1}];
  S.queue=[{t:100,w:1}];step();assert.equal(S.lives,LIVES-1);
  S.queue=[];step();assert.equal(S.lives,LIVES);
  assert.equal(S.shots.filter(a=>a[1]===-4).length,1);
  S.lives=15;tree.since=1;S.towers=[tree];feed(1);assert.equal(S.lives,15);
  tree.q=6;feed(2);assert.equal(S.lives,15);
  tree.q=7;S.lives=0;feed(2);assert.equal(S.lives,0);
`));

test('pull odds end at Mythic and independent Secret pulls stay off the Reserve until owned',()=>simulate(
  part('function pullInfo(', 'function pods(to)')+part('const reserveKeys=', 'function reserve()')+`
  const num=String,owned=k=>!!save.inv[PLANT[k].a];
  const html=pullInfo(save.pods);
  assert.ok(html.endsWith('Guaranteed at '+RATE.sure+'.</p></div></details>'));
  assert.doesNotMatch(html,/Candy|Fatty|Separate rolls|Duplicates|Void Deck Cat/);
  for(const k of [kOf('a_candy'),kOf('a_trio')]){
    assert.ok(!reserveKeys().includes(k));
    grant(k);assert.ok(reserveKeys().includes(k))
  }
`));

test('spotlights preview every eligible unit before committing a choice',()=>simulate(
  part('const dots=(r,...p)', 'let mug=[]')+part('function ruleText(', 'function reminders(')+
  part('function spotIcons(', '/* Everything is decided')+`
  done=39;
  let side,confirm,saved=0;
  const owned=k=>!!save.inv[PLANT[k].a],potOf=()=>7,img=()=>'',keep=()=>saved++,pods=()=>{};
  const grid={children:[],querySelector:()=>({focus(){}})},info={},apply={},scroll={scrollTop:100};
  const $=()=>({querySelector:s=>({'.spot':grid,'.spotInfo':info,'.main':apply,'.scroll':scroll})[s]});
  const pop=(html,buttons)=>{
    confirm=buttons[0][1];
    grid.children=Array.from(html.matchAll(/data-k="([0-9]+)"/g),m=>({dataset:{k:m[1]},setAttribute(){}}))
  };
  Object.assign(save.pods,{espot:{},spot:{},sure:{},esure:{}});
  for(side of ['pods','lures'])for(const t of ['epic','mythic']){
    const start=spotlight(side,t),before=saved;
    light(t);assert.ok(apply.disabled);
    for(const b of grid.children){
      const k=+b.dataset.k;
      assert.equal(PLANT[k].tier,t);
      grid.onclick({target:{closest:()=>b}});
      assert.ok(info.innerHTML.includes(PLANT[k].n));
      assert.ok(info.innerHTML.includes('Unowned'));
      assert.doesNotMatch(info.innerHTML,/undefined|NaN|[{]/);
      assert.equal(spotlight(side,t),start)
    }
    assert.equal(saved,before);
    const other=grid.children.find(b=>+b.dataset.k!==start);
    grid.onclick({target:{closest:()=>other}});
    confirm();assert.equal(spotlight(side,t),+other.dataset.k);
    assert.equal(saved,before+1);assert.equal(scroll.scrollTop,100)
  }
`));
