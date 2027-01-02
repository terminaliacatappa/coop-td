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
    save:{},done:0,prior:0,opens:n=>n+1,listing:false,loadout:()=>[],benchOf:()=>[],potsOf:()=>({}),rand:(a,b)=>(a+b)/2,
    document:{createElement:()=>({getContext:()=>new Proxy({},{get:(o,k)=>o[k]||(()=>{})})})},console};
  runInNewContext(src+'\nconst ART={};\n'+read('src/reserve-art.js')+'\n'+body,c)
}
test('reserve stage routes, guides, art and draw pools',()=>simulate(`
  for(const w of [4,5]){
    const all=PLANT.filter(p=>p.world===w);
    assert.equal(all.length,15);
    const myths=all.filter(p=>p.tier==='mythic');
    assert.equal(myths.length,1);assert.ok(myths[0].pet);
    for(const P of all){
      assert.ok(ART[P.a].length);
      const inPool=()=>pool(P.tier,sideOf(P)).includes(kOf(P.a));
      done=8*(w-1)-1;assert.ok(!inPool());done++;assert.ok(inPool())
    }
    for(let i=1;i<=8;i++){
      layout(8*(w-1)+i);assert.equal(M.tag,w+'-'+i);
      assert.equal(M.waves,i===8?25:20);
      for(const name of activeField())assert.ok(ART[KIND[kind[name]].a].length);
      for(const [start,end] of ways){
        assert.ok(end-start>2000);
        for(let d=start;d<end;d+=10)assert.ok(at(d).every(Number.isFinite))
      }
      if(w===4)assert.ok(ways[0][1]-ways[0][0]>ways[1][1]-ways[1][0])
    }
  }
`));
test('all reserve units damage enemies at P0 and P7 on 1-1',()=>simulate(`
  layout(1);
  for(const [k,P] of PLANT.entries())if(P.world>=4)for(const q of [0,7]){
    S=newGame();S.gold[0]=2000;crew[0]=[k];pots[0]={[k]:q};
    const [x,y]=at(400);
    let t;
    for(let a=0;!t&&a<6.28;a+=.2)t=place(0,x+Math.cos(a)*62,y+Math.sin(a)*62,k).t;
    if(!t&&P.swims){const w=[];for(let X=20;X<W;X+=10)for(let Y=70;Y<H;Y+=10)if(inWater(X,Y)&&!blocked(X,Y,k,[]))w.push([laneDist(X,Y),X,Y]);w.sort((a,b)=>a[0]-b[0]);for(const[,X,Y]of w){if(t)break;t=place(0,X,Y,k).t}}   // water animals: the water closest to the path
    assert.ok(t,P.a);
    S.wave=1;
    S.en=Array.from({length:15},(_,i)=>({id:nid++,k:kind.auntie,d:30+i*32,hp:1e5,max:1e5,w:1}));
    for(let i=0;i<270||P.swims&&i<3000&&S.en.every(e=>e.hp===1e5);i++)step();   // the water may lie beside a later stretch of the path
    const damage=S.en.reduce((n,e)=>n+1e5-e.hp,0);
    assert.ok(Number.isFinite(damage)&&damage>0,P.a+' P'+q+' damage '+damage);
    if(P.tier==='rare'&&q)assert.ok(row(t).trick)
  }
`));
test('tide shortcut and host and guest placement restrictions',()=>simulate(`
  layout(25);S=newGame();
  const k=kOf('a_pigeon');crew[0]=[k];S.gold[0]=2000;
  sendWave();assert.ok(S.queue.some(o=>o.way===1));
  const [x,b]=M.bands[0],y=b/K;
  assert.equal(flooded(S.wave,x,y),'');
  const t=place(0,x,y,k).t;assert.ok(t);
  sendWave();assert.ok(!S.queue.some(o=>o.w===2&&o.way===1));
  const ghost={x,y},v={field:fieldState(),wave:S.wave};
  `+part('const why=v=>','\n')+`
  assert.equal(why(v),'High tide');assert.equal(place(0,x,y,k).no,'High tide');
  assert.equal(habitatPower(t,row(t)),1.2);
  sendWave();assert.equal(habitatPower(t,row(t)),1);
`));
test('forest range, canopy and boss zones expire correctly',()=>simulate(`
  layout(40);S=newGame();const [x,b]=M.bands[0];
  const t={id:1,x,y:b/K,k:kOf('t_nipah'),l:1,q:0};
  S.towers=[t];yard=S.towers;S.wave=2;worldTick();
  assert.equal(reach(t),row(t).up*1.18);
  S.wave++;worldTick();assert.equal(t.status,1);assert.equal(fieldState(),undefined);
  assert.ok(stormPenalty(S.wave,row(t)));
  t.disabledUntil=2;worldTick();assert.deepEqual(fieldState()[0],[1,2]);
  const [a,c]=M.bands[2],pet={x:a,y:c/K},P=PLANT[kOf('a_sambar')];
  assert.equal(habitatPower(pet,P),1.2);
  performCast({cast:{key:'permit',...pet}});
  assert.equal(habitatPower(pet,P),1);
  assert.equal(closedPlot(fieldState(),pet.x,pet.y),'Construction zone');
  S.wave++;S.t+=7;worldTick();assert.equal(t.status,0);
  assert.equal(habitatPower(pet,P),1.2)
`));
test('finales telegraph traps and construction and recover after the effect ends',()=>simulate(`
  for(const [n,spell] of [[32,'trap'],[40,'permit']]){
    layout(n);S=newGame();S.wave=M.waves;
    const k=kOf('a_pigeon'),[x,y]=at(200);
    S.towers=[{id:32,k,x,y,q:0,l:1}];
    const boss={id:42,k:bosses(S.wave)[0],hp:1000,max:1000,d:200};
    S.en=[boss];worldTick();S.t=3.1;worldTick();
    const [,key,X,Y]=fieldState()[0];
    assert.equal(key,spell);assert.equal(S.towers[0].status,0);
    S.t+=1.7;worldTick();worldTick();
    if(spell==='trap')assert.equal(S.towers[0].status,2);
    else assert.equal(closedPlot(fieldState(),X,Y),'Construction zone');
    S.t+=6.1;worldTick();
    assert.equal(S.towers[0].status,0);assert.equal(S.zones.length,0);
    if(spell==='trap')assert.equal(boss.cast.key,'bait')
  }
`));

test('each reserve music loop contains complete bars and renders finite samples',()=>{
  const context={};
  runInNewContext(read('src/music.js').split('/* ---------- playing it')[0]+';Object.assign(this,{SONGS,compose})',context);
  for(const key of ['world4','world4b','world5','world5b']){
    const song=context.SONGS[key];
    for(const [bars,chords] of song.parts){
      assert.equal(bars.length,chords.length);
      for(const bar of bars)assert.equal(bar.split(' ').reduce((n,s)=>n+Number(s.split('.')[1]),0),16)
    }
    const g=context.compose(song,8000);let result;
    do{result=g.next()}while(!result.done);
    assert.ok(result.value.every(Number.isFinite)&&result.value.some(x=>x>.1))
  }
});
test('five additional campaign waves from 3-1, with the original health ramp and boss intact',()=>simulate(`
  for(let i=1;i<=STAGES.length;i++){
    layout(i);
    const base=M.boss?20:15,extended=M.world>=3;
    assert.equal(M.waves,base+(extended?5:0));
    S=newGame();
    for(let w=1;w<=M.waves;w++){
      S.queue=[];sendWave();
      const ordinary=S.queue.filter(o=>!KIND[o.k].boss);
      const leaders=S.queue.filter(o=>KIND[o.k].boss);
      assert.equal(S.wave,w);
      assert.equal(canSend(),w<M.waves);
      if(w<=base){
        const ramp=i>4&&w>base-5?1+.04*(w-base+5):1;
        assert.equal(late(w),ramp);
        assert.equal(ordinary.length,8+2*w);
        assert.equal(leaders.length,Number(w>=10&&w%5===0));
        if(M.boss&&w===base)assert.equal(leaders[0].k,kind[M.boss]);
      }else{
        assert.ok(late(w)>late(w-1));
        assert.ok(ordinary.length>8+2*w);
        assert.equal(leaders.length,w===M.waves?(M.boss?1+(M.finalMinis??3):M.finalMinis??4):w===base+3?M.duo??2:0);
        if(w===M.waves){
          assert.equal(leaders.filter(o=>KIND[o.k].boss===2).length,Number(!!M.boss));
          const minis=leaders.filter(o=>KIND[o.k].boss===1);
          assert.equal(minis.length,M.finalMinis??(M.boss?3:4));
          assert.equal(new Set(minis.map(o=>o.k)).size,Math.min(2,minis.length));
          for(const o of minis)assert.ok(Math.abs(o.hp/(KIND[o.k].hp*M.hp*S.hard*Math.pow(M.grow||GROW,w-1)*late(w))-(M.miniHp??1))<1e-9);
          assert.ok(S.queue.every(o=>Number.isFinite(o.hp)&&o.hp>0));
        }
      }
    }
    S.free=true;sendWave();assert.equal(S.wave,M.waves+1);
    assert.equal(late(S.wave),late(M.waves))
  }
`));

test('crowded targeting preserves range boundaries, original order and projected splash counts',()=>simulate(`
  S=newGame();
  const t={k:kOf('t_mangosteen'),x:420,y:800};
  S.en=Array.from({length:500},(_,id)=>({id,hp:100,d:id*3,at:[id*97%1000,id*41%2800]}));
  S.en[0].at=[-999,-999];
  S.en[1].at=[160,160];
  S.en[2].at=[163,164];
  for(const r of [0,5,160,360,3000]){
    const expected=S.en.filter(e=>Math.hypot(e.at[0]-160,e.at[1]-160)<=r);
    assert.deepEqual(inRadius(160,160,r),expected)
  }
  const spot=e=>[e.at[0]+e.id%9,e.at[1]-e.id%15],skip=e=>e.id%5===0;
  const hits=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<=60;
  const near=inRadius(t.x,t.y,400);
  const expected=swarm(t,near.slice(),spot,hits,skip);
  assert.deepEqual(swarm(t,near.slice(),spot,hits,skip,60),expected);
`));

test('four players can still start every wave immediately and advance automatically under load',()=>simulate(`
  links.push({pid:2},{pid:3});layout(32);S=newGame();
  for(let i=0;i<24;i++)sendWave();
  assert.equal(S.open.length,24);
  for(let i=0;i<300;i++)step();
  assert.ok(S.en.length>160);
  const waitFor=false;
  advanceWaves(BREAK);
  assert.equal(S.wave,25);assert.equal(S.open.length,25)
`));
