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
    gen:1,done:0,prior:0,opens:n=>n+1,listing:false,loadout:()=>[],benchOf:()=>[],potsOf:()=>({}),potIn:n=>n|0,rand:(a,b)=>(a+b)/2,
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

test('fostered Calico pays four level-one gifts with the shared co-op bonus',()=>simulate(`
  const a=deploy(0,0);
  S.wave=1;S.open=[1];a.fosterWave=1;a.x=500;a.y=600;
  Math.random=()=>.5;
  changeFoster(a,kOf('a_calico'));
  const [owner,mate]=S.gold;
  S.en=[{id:300,k:0,w:1,hp:1e7,max:1e7,d:ways[0][0]+200}];
  for(let i=0;i<1200;i++)step();
  assert.equal(a.pals[0].got,4);
  assert.equal(S.gold[0]-owner,32);assert.equal(S.gold[1]-mate,8);
  assert.equal(S.shots.filter(x=>x[0]===a.pals[0].id&&x[1]===0).length,4)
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
    assert.equal((html.match(/class="spotName"/g)||[]).length,(html.match(/data-k="/g)||[]).length);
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
test('each Secret keeps to its limit per player including pending orders',()=>simulate(`
  for(const unit of PLANT.filter(P=>P.tier==='secret')){
    const id=kOf(unit.a);
    for(mode of ['solo','host','guest']){
      S=newGame();S.gold[0]=S.gold[1]=10000;crew[0]=crew[1]=[id];
      const add=p=>{for(const xy of spots){const r=place(p,...xy,id);if(r.t)return r.t}};
      const n=unit.limit,only=new RegExp('Only '+n);assert.equal(n,unit.a==='a_siamang'?2:1);
      assert.match(enough(0,id,Array(n).fill({k:id})),only);
      for(let i=0;i<n;i++)assert.ok(add(0));
      assert.match(place(0,...spots[0],id).no,only);
      for(let i=0;i<n;i++)assert.ok(add(1));assert.match(place(1,...spots[0],id).no,only);
    }
  }
`));
test('Clowders use strongest active Pride and share rescues',()=>simulate(`
  const a={k:kOf('a_clowder'),p:0,l:1},b={...a,l:3};
  S.towers=[a,b];assert.equal(prideOf(0,S.towers),40);
  b.status=2;assert.equal(prideOf(0,S.towers),20);
  rescue({k:0,d:ways[0][0],at:[0,0]});
  assert.equal(a.n,1);assert.equal(b.n,1);assert.equal(S.nine[0],1);
`));
test('Apotheotic damage doubles independently of Mythic trees',()=>simulate(`
  const P=PLANT[kOf('a_theket')];
  assert.equal(P.dmg,448);assert.equal(P.might,4);assert.equal(P.stun,4);
  assert.deepEqual(P.burn,[4.8,32,1e9]);assert.deepEqual(P.fall.most,[80,100,120]);
  assert.equal(PLANT[kOf('t_camphor')].dmg,152);
`));
test('summons pay each player once on defeat, never on escape',()=>simulate(`
  for(mode of ['solo','host']){
    links=mode==='solo'?[]:[{pid:1}];
    for(const [key,reward] of Object.entries({pup:2,dancer:3,passenger:4,bodyguard:8})){
      S=newGame();
      const [start,end]=ways[0],parent={id:100,k:kind.zumba,w:1,d:start+100,max:3000};
      reinforce(parent,key,2);
      assert.equal(S.gold[0],START);
      S.en[0].hp=0;S.en[1].d=end-.01;
      step();step();
      assert.equal(S.en.length,0);
      assert.equal(S.lives,LIVES-1);
      assert.equal(S.gold[0],START+reward);
      assert.equal(S.gold[1],mode==='solo'?null:START+reward);
      assert.equal(S.earned,START+reward)
    }
  }
`));
test('Worlds 3–5 ease into the full final waves and retain both boss fights',()=>simulate(`
  for(let i=0;i<STAGES.length;i++){
    layout(i+1);
    if(M.world<3||M.world>5)continue;
    const j=Number(M.tag.split('-')[1])-1;
    assert.equal(M.grow,[1.14,1.15,1.16,1.17,1.18,1.18,1.18,1.15][j]);
    assert.equal(M.waves,j===7?25:20);
    const soft=j>=5;   // the last three stages of each world have fewer minibosses
    assert.equal(bosses(M.waves).length,soft?2:[2,2,3,3,3][j]);
    assert.equal(bosses(M.baseWaves+3).length,soft?1:2);
    assert.equal(M.miniHp,soft||M.world>3?.5:undefined)   // at half health, as in all of Worlds 4 and 5;
    if(j===7)for(const w of [20,25])assert.equal(bosses(w)[0],kind[M.boss])
  }
`));
test('Symbiosis counts allied bases once with rarity weights and caps at eight',()=>simulate(`
  const base=(a,q=0)=>({id:nid++,k:kOf(a),q,l:1,x:400,y:400,p:1});
  const cat=base('a_candy',4),tree=base('t_durian',4);
  cat.p=0;cat.px=2000;
  const list=[cat,tree];yard=list;
  const points=t=>formation(list).get(t)||0;
  assert.equal(points(tree),4);assert.equal(points(cat),symWeight[row(tree).tier]);
  assert.equal(symSpeed(row(tree),4),1.12);
  assert.equal(symDamage(row(cat),8),1.32);
  assert.equal(symSpeed(row(cat),8),1);
  assert.equal(symSpeed(row(tree),8),1.24);
  list.pop();
  for(const [tier,value] of Object.entries(symWeight)){
    if(tier==="secret"||tier==="infernal")continue; // All of these are animals. Secrets are tested against Durian above.
    const t=base(PLANT.find(p=>p.tier===tier&&!symAnimal(p)).a);
    list.push(t);assert.equal(points(cat),value);assert.equal(points(t),0);list.pop()
  }
  const group=base('a_clowder');group.pals=Array(9).fill(cat);
  list.push(tree,group);assert.equal(points(tree),8);
  list.push(base('a_void'));assert.equal(points(tree),8);
  list.splice(2);assert.equal(points(tree),4);
  cat.status=2;assert.equal(points(tree),0);cat.status=0;
  cat.x=tree.x+reach(cat)+1;assert.equal(points(tree),0);
  cat.l=2;assert.equal(points(tree),4);
  cat.status=1;assert.equal(points(tree),0)
`));
test('Symbiosis speeds tree cooldowns, survives guest packing and ends on sale',()=>simulate(`
  const t={id:10,k:kOf('t_durian'),q:4,l:1,x:300,y:400,p:0,cd:1};
  const b={...t,id:11,k:kOf('a_candy'),p:1,x:380,q:0};settle(b);
  S.towers=[t,b];step();
  assert.ok(Math.abs(t.cd-(1-1.12*TICK))<1e-8);
  const guest=unpack(pack());assert.equal(formation(guest).get(guest[0]),4);
  assert.equal(act(1,11,'sell'),'');assert.equal(formation(S.towers).get(t),0)
`));
test('Symbiosis displays points and draws only mutual links on selection and preview',()=>simulate(
  part('function under(x,y,slop)',"$('aimB').onclick=")+part('const symVisual=', 'function frame()')+`
  const nodes={},$=id=>nodes[id]||={dataset:{},children:[]},put=()=>{},owed=()=>0,crest=()=>'',shape=()=>'';
  const cat={id:1,p:0,k:kOf('a_candy'),x:400,y:700,q:4,l:1,o:0};
  const tree={...cat,id:2,p:1,x:480,k:kOf('t_durian'),q:0};
  const far={...tree,id:3,x:690};
  const towers=[cat,tree,far];yard=towers;
  let lines=0;const sc=.4,oval=()=>{},cx=new Proxy({lineTo(){lines++}},{get:(o,k)=>o[k]||(()=>{})});
  panel({towers,gold:500},cat);
  assert.match($('symRead').innerHTML,/2[\/]8.*[+]8% damage/);
  drawSym(towers,null,1);assert.equal(lines,0);
  drawSym(towers,cat,2);assert.equal(lines,1);
  drawSym([tree,far],cat,3,true);assert.equal(lines,2);
  tree.q=4;panel({towers,gold:500},tree);
  assert.match($('symRead').innerHTML,/4[\/]8.*[+]12% attack speed/);
  panel({towers,gold:500},far);assert.ok($('symRead').hidden)
`));

test('combat report caps overkill, keeps sales and attributes delayed attacks',()=>simulate(`
  S.gold[0]=5000;
  const t=deploy(0,0),a=S.report[k*4];
  assert.equal(a.spent,5000-S.gold[0]);
  earn(0,30,t);assert.equal(a.income,30);
  const e={hp:100,max:100,k:0};
  S.hits.push({dmg:40,stun:1,slow:[10,1],hex:[15,2]});tagHits(0,PLANT[k],t);
  struck(e,S.hits.pop());assert.equal(a.stun,1);assert.equal(a.slow,1);assert.equal(a.hex,1);
  act(0,t.id,'sell');extraDamage(e,200,k*4);extraDamage(e,100,k*4);
  assert.equal(a.damage,100);assert.equal(a.kills,1)
`));
test('weekly rules change only the active solo run',()=>simulate(`
  mode='solo';links.length=0;
  activeChallenge={rule:'life'};S=newGame();assert.equal(S.lives,1);
  activeChallenge={rule:'rare'};assert.ok(ruleBlock(k,[]));assert.equal(ruleBlock(kOf('a_kampung'),[]),'');
  activeChallenge={rule:'one'};assert.ok(ruleBlock(k,[{k}]));assert.equal(ruleBlock(k,[{k,p:me+1}]),'');
  activeChallenge={rule:'cost'};S=newGame();S.placed[me]=2;assert.equal(price({cost:80}),100);
  activeChallenge={rule:'crowd'};S=newGame();sendWave();const q=S.queue;
  activeChallenge=null;S=newGame();sendWave();assert.equal(q.length,2*S.queue.length);
  assert.equal(q[0].hp,S.queue[0].hp*.6);assert.equal(S.lives,LIVES)
`));
test('sustained holds count once per grab, including on tough enemies',()=>simulate(`
  const a=deploy(0,0),c={},e={hp:30,k:KIND.findIndex(q=>!q.tough)};
  holdPrey(a,c,e);holdPrey(a,c,e);
  assert.equal(combatRow(a).stun,1);assert.ok(e.stunT>0);
  const b={},boss={hp:1000,k:KIND.findIndex(q=>q.tough)};
  holdPrey(a,b,boss);holdPrey(a,b,boss);
  assert.equal(combatRow(a).slow,1);assert.ok(boss.slowT>0)
`))

test('overlapping Endless waves preserve the last consecutive clear on defeat',()=>simulate(`
  S.wave=19;S.free=true;S.open=[16,17,18,19];S.clearedWave=15;
  S.queue=[{w:16,t:1000},{w:19,t:1000}];step();
  assert.equal(S.clearedWave,15);
  S.queue.shift();step();assert.equal(S.clearedWave,18);
  S.lives=0;step();assert.equal(S.over,true);assert.equal(S.clearedWave,18)
`))
