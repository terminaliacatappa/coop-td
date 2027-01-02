// node --test tools/lobby.test.mjs
// Exercise the real lobby handlers in separate host and guest contexts.
// The ordered message queue is drained explicitly to model messages in flight.
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
const html=readFileSync(new URL('../src/index.src.html',import.meta.url),'utf8');
function section(a,b){
  const i=html.indexOf(a),j=html.indexOf(b,i);
  assert.ok(i>=0&&j>i,a);
  return html.slice(i,j)
}
const handlers=[
  section('function hear(l,m)','const pack=()=>'),
  section('function drop(l,bye)','async function host('),
  section('function fromHost(l,m)','/* ---------- host hand-over'),
  section('function lobby(){','function refreshInvite()'),
  section('function drawLobby(){','function ask(pre='),
  section('function over(v){','async function awake(')
].join('\n');
function room(){
  const queue=[];
  function client(me){
    const elements={},noop=()=>{};
    const $=id=>elements[id]??={dataset:{},setAttribute:noop,querySelector:noop,querySelectorAll:()=>[]};
    const ctx={fresh:0,now:Date.now,M:{waves:15,n:'Park'},STAGES:[{},{}],sound:noop,drawPaid:noop,restart:noop,me,mode:me?'guest':'host',MAX:4,NAME:['A','B','C','D'],COL:[],code:'TEST',stage:1,want:1,
      links:[],seats:new Map(),keepAll:noop,S:null,on:false,prog:[],done:2,roster:[],fxReset:()=>{},crew:[],benches:[],pots:[],team:[],bench:[],cleanBench:()=>[],hostP:0,
      V:{reset:noop},$,put:(id,text)=>$(id).textContent=text,show:(is,markup)=>{$('veil').dataset.is=is;ctx.markup=markup},
      close:()=>$('veil').dataset.is='',send:(l,msg)=>{const m=structuredClone(msg);queue.push(()=>l.deliver(m))},
      fit:()=>ctx.stage=ctx.want,setStage:n=>ctx.stage=n,newGame:()=>({lock:[]}),
      clean:t=>t,potsOf:noop,cleanPots:noop,strip:noop,playerHTML:p=>String(p),playerLabel:p=>String(p),merchantNote:()=>'',loads:noop,bar:noop,pace:noop,hub:()=>ctx.lobby(),hubBehind:noop,hubRoom:noop,leaveRoom:noop,hubHear:noop,chat:noop,chatBadge:noop,chatHear:noop,giftHear:noop,pullHear:noop,giftButton:()=>'',syncTeam:noop,hubHome:()=>ctx.home=true,gateCount:go=>ctx.go=!!go,hubGate:noop,askLeave:noop,HOST_WAIT:'',backHTML:()=>'',backWire:noop,hubBusy:()=>0,roomNews:noop,roomKept:noop,roomGone:noop,busyTold:-1,BUSY:['Not at the gate','In a menu','Pulling'],announceJoin:noop,playMenu:noop,coop:noop,
      activeChallenge:null,weekPick:null,claims:0,claimWeekly:()=>ctx.claims++,weeklyResult:noop,pickKey:()=>ctx.activeChallenge?ctx.stage+'w'+ctx.activeChallenge.i:ctx.stage,weekTag:()=>ctx.activeChallenge&&[ctx.activeChallenge.week,ctx.activeChallenge.i],weekFrom:a=>a?{week:a[0],i:a[1]}:null,
      pals:[],palOK:()=>true,myPal:()=>me?'a_oyen':'a_tiger',PAL0:'a_kampung',stop:noop};
    for(const name of ['drawStage','drawTeam','drawStages','wireLoads','refreshInvite','advertise','menu','wireListing',
      'flush','rememberPlayers','shareRoom','bars','awake','drop1','play','readRoster','toast'])ctx[name]=noop;
    runInNewContext(handlers+';this.canLaunch=canLaunch;this.gateOpen=gateOpen;this.isReady=isReady;this.stand=(yes=true)=>{if(mode==="guest")send(links[0],{k:"vote",yes,round:lobbyRound});else{gateHost=yes;tellVotes()}}',ctx);
    return ctx
  }
  const host=client(0);
  host.clearVotes();host.lobby();
  const flush=()=>{while(queue.length)queue.shift()()};
  function join(pid){
    const guest=client(pid),h={pid},g={pid:0};
    h.deliver=m=>guest.hear(g,m);g.deliver=m=>host.hear(h,m);
    host.links.push(h);guest.links.push(g);guest.lobby();host.shareLobby();flush();
    return guest
  }
  return {host,join,flush}
}
test('a battle needs every player at the gate, the host too',()=>{
  const {host,join,flush}=room(),a=join(1),b=join(2),c=join(3);
  host.startGame();assert.equal(host.S,null);
  for(const g of [a,b,c])g.stand();
  flush();assert.equal(host.canLaunch(),false);
  host.stand();flush();assert.ok(host.canLaunch());assert.ok(c.go);
  assert.match(c.$('who').innerHTML,/✓ At the gate/);assert.match(a.$('msg').textContent,/^4 \/ 4 at the gate/);
  b.stand(false);flush();assert.equal(host.canLaunch(),false);assert.ok(!a.go);
  b.stand();flush();host.startGame();flush();
  for(const g of [host,a,b,c])assert.ok(g.on);
  host.toLobby();flush();assert.equal(host.canLaunch(),false);
  for(const g of [host,a,b,c]){assert.ok(!g.on);assert.ok(g.home);assert.ok(!g.isReady(g.me))}
});
test('a saved avatar reaches everyone without being picked again, the host\'s too',()=>{
  const {host,join}=room(),guest=join(1);
  assert.equal(host.pals[0],'a_tiger');assert.equal(guest.pals[0],'a_tiger');assert.equal(guest.pals[1],'a_oyen')
});
test('a new stage asks again; pulls and team changes do not',()=>{
  const {host,join,flush}=room(),guest=join(1);
  host.stand();guest.stand();host.want=2;host.shareLobby();flush();
  assert.equal(host.canLaunch(),false);
  host.stand();guest.stand();flush();assert.ok(host.canLaunch());
  host.hear(host.links[0],{k:'team',t:[1]});flush();assert.ok(host.canLaunch());assert.deepEqual(host.crew[1],[1])
});
test('a weekly challenge reaches every player, asks again on the same stage, and ends with the next pick',()=>{
  const {host,join,flush}=room(),guest=join(1);
  host.fit=()=>{host.stage=host.want;host.activeChallenge=host.weekPick};
  host.stand();guest.stand();flush();assert.ok(host.canLaunch());
  host.weekPick={week:9,i:2};host.shareLobby();flush();
  assert.equal(host.canLaunch(),false);assert.deepEqual({...guest.activeChallenge},{week:9,i:2});
  assert.deepEqual({...join(2).activeChallenge},{week:9,i:2});flush();
  host.weekPick=null;host.shareLobby();flush();assert.equal(guest.activeChallenge,null)
});
test('new players are waited for, those who left or fell silent are not, and nobody starts with no one else there',()=>{
  const {host,join,flush}=room(),a=join(1);
  host.stand();a.stand();flush();assert.ok(host.canLaunch());
  const b=join(2);assert.equal(host.canLaunch(),false);
  host.links[1].seen=host.now()-5e3;assert.equal(host.canLaunch(),false);
  host.links[1].seen=host.now()-11e3;assert.ok(host.canLaunch());
  host.links[1].seen=host.now();host.drop(host.links[1]);flush();assert.ok(host.canLaunch());
  host.links[0].confirmed=false;host.links[0].seen=host.now()-11e3;assert.equal(host.canLaunch(),false);
  host.drop(host.links[0]);assert.ok(host.canLaunch());   // alone in the room: the Start button
  join(1);assert.equal(host.canLaunch(),false)
});

test('after a co-op battle everyone gathers again, while solo replay stays direct',()=>{
  for(const won of [true,false]){
    const {host,join,flush}=room(),guest=join(1);
    guest.stand();host.stand();flush();host.startGame();flush();assert.ok(host.on);
    host.S.over=true;host.S.won=won;
    host.over({won,wave:15});guest.over({won,wave:15});
    assert.match(host.markup,/Return to hub/);
    assert.doesNotMatch(guest.markup,/Play again|Next stage/);
    host.hear(host.links[0],{k:'again'});assert.ok(host.S.over);
    host.$('mC').onclick();flush();assert.ok(!host.on&&!host.canLaunch());
    const solo=room().host;solo.mode='solo';solo.over({won,wave:15});
    assert.match(solo.markup,won?/Next stage/:/Play again/)
  }
})

test('solo and co-op wait for wave 1, then advance on game time even with enemies left',()=>{
  for(const mode of ['solo','host']){
    const S={wave:0,speed:2,t:0,next:null,queue:[],en:[],open:[]};
    const c={mode,S,waitFor:false,document:{hidden:false},BREAK:30,stage:1,M:{waves:3,cast:['a'],early:0,hp:1,grow:1},
      kind:{a:0},KIND:[{hp:1,lose:1}],ways:[[]],crowd:()=>1,HARD:[1],bosses:()=>[]};
    runInNewContext(section('const canSend=', '/* Who leads wave'),c);
    c.advanceWaves(60);assert.equal(S.wave,0);
    c.sendWave();S.en.push({});c.advanceWaves(14);assert.equal(S.next,2);
    c.waitFor=true;c.advanceWaves(5);assert.equal(S.next,2);c.waitFor=false;
    c.advanceWaves(1);assert.equal(S.wave,2);assert.equal(S.next,30);
    c.sendWave();assert.equal(S.wave,3);assert.equal(S.next,null);
    c.advanceWaves(60);c.sendWave();assert.equal(S.wave,3)
  }
})

test('Endless rewards survive co-op results and the next battle needs everyone at the gate',()=>{
  const {host,join,flush}=room(),guest=join(1);
  guest.stand();host.stand();flush();host.startGame();flush();assert.ok(host.on);
  for(const c of [host,guest]){
    Object.assign(c,{save:{seeds:80,stats:{run:{},tens:{}}},PULL:100,seedPic:'',num:String,
      queueAuto:()=>{},gameNow:()=>({i:'run'})});
    Object.assign(c.M,{n:'Park',seeds:80});
    runInNewContext(section('const runOf=id','/* Every wave up to')+section('function haul(v)','function over(v)'),c);
    for(const d of [15,16,30,30])c.endless({i:'run',w:31,d});
    c.save.stats.run.c=80;
    assert.equal(c.save.seeds,2240);
    c.over({won:false,wave:31});
    assert.match(c.markup,/Endless results.*Seeds earned.*Waves 16–30 cleared.*Milestones × 2.*2000.*Waves 20, 30.*Total.*2240/);
    assert.doesNotMatch(c.markup,/Play again/);
  }
  host.S.over=true;host.$('mC').onclick();flush();assert.ok(!host.on&&!host.canLaunch())
})

function economy(mode,here){
  const PLANT=[{loot:[3],limit:4},{gifts:3,limit:4},{rent:[[40,10]],limit:2,n:'Gaharu'},{gifts:3,limit:4},{}];
  const c={mode,here,PLANT,M:{world:1},S:{gold:[0,0,0,0],zones:[],towers:[]},crew:[[],[0,1,2,3]],pots:[],grown:k=>PLANT[k],limitOf:k=>PLANT[k].limit||0};
  runInNewContext([
    section('const MERCHANT_CAP','const CLASS='),
    section('const merchantCount=', 'const OFF='),
    section('const team4=', '\n'),
    section('function merchantShare','function rentOf'),
    section('let activeChallenge=', 'function newGame()'),
    section('function place(p,x,y,k)', '/* You manage'),
    'this.check=enough'
  ].join('\n'),c);
  return c
}

test('Merchant owner keeps full earnings and active teammates split 25% without rounding loss',()=>{
  for(let n=1;n<=4;n++){
    const c=economy(n===1?'solo':'host',[0,1,2,3].slice(0,n));
    for(let i=0;i<12;i++)c.earn(0,1);
    assert.equal(c.S.gold[0],12);
    for(let i=1;i<4;i++)assert.equal(c.S.gold[i],i<n?3/(n-1):0)
  }
  const c=economy('host',[1,3]);c.S.gold[0]=null;
  c.earn(3,100);assert.deepEqual(c.S.gold,[null,25,0,100]);
  c.here.push(2);c.earn(1,100);assert.deepEqual(c.S.gold,[null,125,12.5,112.5])
});

test('mixed Merchant cap covers host validation and pending guest placements, preserves solo and unit limits',()=>{
  const c=economy('host',[0,1]);
  const list=c.S.towers=[0,1,2,3].map(k=>({k,p:1}));
  assert.match(c.place(1,100,100,0).no,/4 Merchants/);
  assert.equal(c.check(0,0,list),'');
  assert.equal(c.check(1,4,list),'');
  c.mode='solo';assert.equal(c.check(1,0,list),'');
  c.mode='guest';list.pop();assert.equal(c.check(1,0,list),'');
  assert.match(c.check(1,0,[...list,{k:3}]),/4 Merchants/);
  assert.match(c.check(1,2,[{k:2},{k:2}]),/2 Gaharu/)
});

test('Merchant hints only appear for co-op loadouts and selected Merchant cards',()=>{
  const c=economy('guest',[0,1]),counter={classList:{toggle(k,on){counter[k]=on}}};
  Object.assign(c,{team:[4],me:1,pick:0,from:{},v:{towers:[0,1,2].map(k=>({k,p:1}))},
    V:{pend:new Map([[1,{k:3}]])},$:()=>counter,put:(id,t)=>counter.text=t});
  runInNewContext('this.note=merchantNote;this.draw=()=>{'+section('  const deployed=[...v.towers','  team.forEach((k,i)=>{const b=')+'}',c);
  assert.equal(c.note(),'');
  c.team.push(0);assert.match(c.note(),/4 Merchants.*25%/);
  c.draw();assert.equal(counter.hidden,false);assert.match(counter.text,/4\/4 · Limit reached/);
  c.V.pend.clear();c.draw();assert.equal(counter.text,'Merchants 3/4');
  c.pick=4;c.draw();assert.ok(counter.hidden);
  c.pick=0;c.mode='solo';c.draw();assert.ok(counter.hidden);assert.equal(c.note(),'')
})

test('host halves snapshot rate under pressure and recovers after two quiet seconds',()=>{
  const c={SNAP_MS:50};
  runInNewContext(section('let busyUntil=','let acc=0,lastT='),c);
  assert.equal(c.snapshotPeriod(100,1,25),50);
  assert.equal(c.snapshotPeriod(150,1,160),100);
  assert.equal(c.snapshotPeriod(2050,12,12),100);
  assert.equal(c.snapshotPeriod(4049,1,12),100);
  assert.equal(c.snapshotPeriod(4050,1,12),50);
  for(const fallback of [false,true]){
    const ch={readyState:'open',bufferedAmount:25000};
    const link=fallback?{conn:{dataChannel:ch}}:{f:ch};
    assert.ok(c.snapshotReady(link,100));
    assert.ok(!c.snapshotReady(link,150));
    assert.ok(c.snapshotReady({},150));
    assert.ok(c.snapshotReady(link,200));
    ch.bufferedAmount=61000;
    assert.ok(!c.snapshotReady(link,300));
    ch.bufferedAmount=0;
    assert.ok(c.snapshotReady(link,400));
    assert.ok(!c.snapshotReady(link,450));
    assert.ok(c.snapshotReady(link,1800));
    assert.ok(c.snapshotReady(link,1850))
  }
});

function bulkGame(gold){
  const S={gold:[500,gold],towers:[{id:1,p:0,k:0,l:1},{id:2,p:1,k:0,l:1},
    {id:3,p:1,k:0,l:2},{id:4,p:1,k:1,l:1},{id:5,p:1,k:0,l:3}]};
  const replies=[],PLANT=[{cost:100},{deck:true}];
  const ctx={S,PLANT,TOP:3,row:t=>PLANT[t.k],send:(l,m)=>replies.push(m.no),shareTowers:()=>replies.push('shared')};
  runInNewContext('const M={};'+section('const upCost=', 'const sellFor=')+section('const canRaise=', 'function act(')+section('function fromGuest(', 'const pack=()=>'),ctx);
  const order={k:'upAll',cost:ctx.upgradeTotal(1,S.towers),batch:runInNewContext('upgradeBatch(1,S.towers)',ctx)};
  return {S,replies,order,submit:()=>ctx.fromGuest({pid:1},order)}
}
test('bulk upgrade charges exact gold once and skips allies, deck and capped units',()=>{
  const {S,replies,order,submit}=bulkGame(240);
  assert.equal(order.cost,240);
  submit();
  assert.deepEqual(S.gold,[500,0]);
  assert.deepEqual(S.towers.map(t=>t.l),[1,2,3,1,3]);
  assert.deepEqual(replies,['shared']);
});
test('bulk upgrade rejects insufficient funds, changed price and ended games atomically',()=>{
  const {S,order,submit}=bulkGame(239);
  submit();
  order.cost=1;
  submit();
  S.over=true;
  S.gold[1]=500;
  order.cost=240;
  submit();
  assert.deepEqual(S.gold,[500,500]);
  assert.deepEqual(S.towers.map(t=>t.l),[1,1,2,1,3]);
});
test('repeat guest request cannot buy a second level even at the same total price',()=>{
  const {S,order,submit}=bulkGame(800);
  S.towers.push({id:6,p:1,k:0,l:1});
  order.cost=320;
  order.batch='2.1,3.2,6.1';
  submit();
  submit();
  assert.equal(S.gold[1],480);
  assert.equal(S.towers[1].l,2);
});

test('after someone leaves, the countdown waits ten seconds, or until they are back',()=>{
  const {host,join,flush}=room(),a=join(1),b=join(2);let skip=0;host.now=()=>Date.now()+skip;
  host.stand();a.stand();flush();assert.equal(host.gateOpen(),false);
  host.drop(host.links[1]);flush();assert.ok(host.canLaunch());assert.equal(host.gateOpen(),false);
  skip=9e3;assert.equal(host.gateOpen(),false);skip=10100;assert.ok(host.gateOpen())
});
test('the room screen says what keeps someone from the gate',()=>{
  const {host,join,flush}=room(),a=join(1),b=join(2);
  a.links[0].deliver&&a.send(a.links[0],{k:'busy',n:2});flush();
  assert.match(host.$('who').innerHTML,/>Pulling</);assert.match(b.$('who').innerHTML,/>Pulling</);assert.ok(!/>Pulling</.test(a.$('who').innerHTML));
  a.stand();flush();assert.match(b.$('who').innerHTML,/✓ At the gate/)
});
