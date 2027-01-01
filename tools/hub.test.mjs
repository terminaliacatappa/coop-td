// node --test tools/hub.test.mjs
// Every place in the hub has a plot, a drawing and room to stand in front of it, and the main menu keeps to its three buttons.
import {readFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const page=read('src/index.src.html'),hub=read('src/hub.js'),scene=read('hub/scene.js'),signals=read('src/signals.js'),built=read('index.html');
const spots=[...hub.matchAll(/\{id:'(\w+)',el:'(\w+)',n:'([^']+)'/g)].map(m=>({id:m[1],el:m[2],n:m[3]}));
const plots=Object.fromEntries([...scene.matchAll(/^  (\w+):\{x:(\d+),y:(\d+),rx:(\d+),ry:(\d+),height:(\d+)\}/gm)].map(m=>[m[1],m.slice(2).map(Number)]));
test('main menu: Play, Settings, Redeem code',()=>{
  const m=page.slice(page.indexOf('function menu(){'),page.indexOf('function playMenu(){'));
  assert.deepEqual([...m.matchAll(/<button[^>]*>([^<]*)</g)].map(q=>q[1]),['Play','Settings','Redeem code'])
});
test('each place has a plot and a drawing',()=>{
  assert.ok(spots.length>=12);assert.equal(new Set(spots.map(s=>s.el)).size,spots.length);
  for(const s of spots){assert.ok(plots[s.id],s.id);assert.ok(scene.includes('\n  '+s.id+'(g){'),s.id)}
});
test('Play asks Solo or Co-op, and hosting and joining are only under Co-op',()=>{
  const part=(a,b)=>page.slice(page.indexOf('function '+a+'('),page.indexOf('function '+b+'(')),names=m=>[...m.matchAll(/<button[^>]*>([^<']*)</g)].map(q=>q[1]);
  assert.deepEqual(names(part('playMenu','coop')),['Solo','Co-op','Back']);
  for(const n of ['Host','Join code','Find games','Friends'])assert.ok(names(part('coop','fight')).includes(n),n);
  for(const f of ['src/monsoon.js','src/hunt-screens.js'])assert.ok(!/newest\('host'/.test(read(f)),f)
});
test('Monsoon and Boss Hunt are places of their own: locked until stage 1-5, the host picks for a room, guests only look',()=>{
  for(const[id,file]of [['monsoon','src/monsoon.js'],['hunt','src/hunt-screens.js']]){
    const row=hub.split('\n').find(l=>l.includes("{id:'"+id+"'")),s=read(file),f=s.slice(s.indexOf('function '+id+'(){'),s.indexOf('\n}',s.indexOf('function '+id+'(){')));
    assert.match(row,/lock:\(\)=>mayRun\(done\)\?'':'Clear stage '/);
    assert.match(f,/if\(!roomy\(\)\)\{[^}]*stop\(\)/);assert.equal(f.split('stop()').length,2);   // never leaves the room
    assert.match(f,/mode==='guest'\?'<p class="hostWait">The host picks<\/p>':/);assert.match(f,/Choose for the room/);assert.match(f,/\$\('mB'\)\.onclick=hub/)
  }
});
test('Weekly challenges are a place of their own, closed in a room, and not a button under Fight',()=>{
  assert.match(hub,/\{id:'weekly',[^\n]*run:\(\)=>weekly\(\),lock:\(\)=>roomy\(\)\?'Solo only':''\}/);
  const fight=page.split('\n').find(l=>l.startsWith('function solo(){'));assert.ok(fight&&!/weekly/i.test(fight));
  const s=read('src/extras.js');assert.match(s.slice(s.indexOf('function weekly(){')),/\$\('mB'\)\.onclick=hub/)
});
test('the gate has room for four, and the start is not in it',()=>{
  const S=new Function('window',scene+';return window.HubScene')({})({SOFT:p=>p});S.open(spots.map(s=>s.id));
  for(const d of [0,-26,26,-50])assert.ok(S.gate(plots.fight[0]+d,plots.fight[1]+13));
  for(const d of [0,-24,24,48])assert.ok(!S.gate(S.spawn.x+d,S.spawn.y));
  for(const s of spots)if(s.id!=='fight')assert.ok(!S.gate(plots[s.id][0],plots[s.id][1]+13),s.id)
});
test('avatars: any owned animal, no trees, and the Kampung Cat otherwise',()=>{
  const code=hub.slice(hub.indexOf("const PAL0="),hub.indexOf('/* A unit of several animals')),PLANT=[{a:'a_kampung',pet:'chase'},{a:'t_angsana'},{a:'a_tiger',pet:'chase'},{a:'a_theket',pet:'god',tier:'apo'}];
  const f=new Function('PLANT','save','owned','me',"const kOf=a=>PLANT.findIndex(P=>P.a===a),sideOf=P=>P.pet&&P.tier!=='apo'?'lures':'pods';"+code+'return{myPal,palOK}'),has=new Set([0,1,3]),save={},A=f(PLANT,save,k=>has.has(k),0);
  assert.equal(A.myPal(),'a_kampung');for(const a of ['a_tiger','t_angsana','a_theket','nope','__proto__',5]){save.pal=a;assert.equal(A.myPal(),'a_kampung',String(a))}
  has.add(2);save.pal='a_tiger';assert.equal(A.myPal(),'a_tiger')
});
test('nothing made by people is drawn in the hub',()=>{
  assert.ok(!/LAY|FRONT|b_park|court|bench|roof|awning/.test(scene))
});
test('places stand apart',()=>{
  const a=Object.entries(plots);for(const[p,[x,y,rx,ry]]of a)for(const[q,[u,v,ru,rv]]of a)if(p<q)
    assert.ok(Math.hypot((x-u)/(rx+ru),(y-v)/(ry+rv))>1,p+' and '+q)
});
test('the files the hub fetches are there, and the page asks for the current ones',()=>{
  for(const f of ['hub/hub.css','hub/scene.js','hub/hub.js'])assert.ok(existsSync(new URL('../'+f,import.meta.url)),f);
  assert.ok(!built.includes('/*HUBV*/'));assert.ok(!built.includes('/*HUB*/'))
});
test('every place can be walked to from the start, and nobody gets stuck',()=>{
  const S=new Function('window',scene+';return window.HubScene')({})({SOFT:p=>p});S.open(spots.map(s=>s.id));
  const seen=new Map(),todo=[[S.spawn.x,S.spawn.y]],key=(x,y)=>Math.round(x/6)+','+Math.round(y/6);seen.set(key(...todo[0]),todo[0]);
  while(todo.length){const[x,y]=todo.pop();for(let i=0;i<8;i++){const q=S.move(x,y,Math.cos(i*Math.PI/4)*7,Math.sin(i*Math.PI/4)*7),k=key(q.x,q.y);assert.ok(Number.isFinite(q.x+q.y));if(!seen.has(k)){seen.set(k,[q.x,q.y]);todo.push([q.x,q.y])}}}
  for(const s of spots)assert.ok([...seen.values()].some(([x,y])=>Math.hypot(x-plots[s.id][0],y-plots[s.id][1]-13)<8),s.id)
});
/* The page's own hubLoad() and play(), with the files arriving, failing or still on their way when a battle starts */
async function battle(fate){
  const i=page.indexOf('function play(){'),play=page.slice(i,page.indexOf('\n',i)),load=hub.slice(hub.indexOf('let hubOn=false'),hub.indexOf('/* The hub as the backdrop'));
  const done=[];
  const run=new Function('fate','done','scene',`
    let HubScene,HubWalk;const brush=()=>{},save={set:{}},M={n:'Park',tag:'1-1',waves:15},stage=1;
    const box=brush,rim=brush,pkOval=brush,pkPic=brush,pkGlint=brush,dice=brush,trace=brush,away=brush,SOFT=p=>p,PKB={},LAY={},FRONT={},pod=brush,LURE={};
    const $=()=>({dataset:{is:'hub'},hidden:true}),console={warn(){}},hubAct=brush,hubCast=brush,herdOf=brush,palAt=brush,palDraw=brush,palCall=brush,palHeard=brush,calm=brush,sideOf=brush,owned=brush,PLANT=[],kOf=()=>-1,spots=()=>[{id:'fight'}],due=()=>true,toast=brush,on=true,mode='solo';
    const ascMenu={release(){}},rememberPlayers=brush,bar=()=>done.push('bar'),bars=v=>done.push('bars '+v),opening=()=>done.push('opening'),awake=brush;
    const document={createElement:()=>({remove(){}}),head:{appendChild(e){const f=e.src||e.href;Promise.resolve().then(()=>{if(/scene/.test(f)){const w={};new Function('window',scene)(w);HubScene=w.HubScene}if(/hub\\.js/.test(f))HubWalk=()=>({});fate.slow?0:fate.fail&&f.includes(fate.fail)?e.onerror():e.onload()})}}};
    ${load}
    ${play}
    return{load:hubLoad,play,get ready(){return!!stroll}}`)(fate,done,scene);
  const got=run.load().then(()=>true,()=>false);if(fate.slow)await new Promise(r=>setTimeout(r,20));else assert.equal(await got,!fate.fail);
  assert.equal(run.ready,!fate.fail&&!fate.slow);run.play();assert.deepEqual(done,['bar','bars true','opening'])
}
test('a battle starts with its unit bar whether the hub loaded or not',async()=>{
  await battle({});for(const fail of ['hub.css','scene.js','hub.js'])await battle({fail})
});
test('a battle starts while the hub is still loading',()=>battle({slow:true}));
test('the hub hides the battle, in a room as well as alone',()=>{
  const code=hub.slice(hub.indexOf('function hub(){'),hub.indexOf('/* Out of a room'));
  for(const room of [true,false]){const seen=[],no=()=>{};
    new Function('roomy','bars','syncTeam','stop','setStage','opens','parkDay','daily','show','hubLoad','ascMenu','let activeChallenge,tuneWave,mode,done,hubOn,stroll=null;'+code+';hub()')(()=>room,v=>seen.push(v),no,no,no,no,no,no,no,()=>new Promise(no),{release:no});
    assert.deepEqual(seen,[false],'room '+room)}
});
test('leaving a battle takes everything of it off the screen',()=>{
  const line=n=>{const i=page.indexOf('function '+n+'(');return page.slice(i,page.indexOf('\n',i))},els={},$=id=>els[id]??={hidden:false,setAttribute(){}};
  const stage=page.slice(page.indexOf('<div id="stage">'),page.indexOf('<div id="toast"')),ids=[...stage.replace(/<div id="tools"[^]*?<\/div>/,'<i id="tools">').matchAll(/<(?:canvas|button|i|div) id="(\w+)"/g)].map(m=>m[1]).filter(id=>!['stage','cv','hurt','symRead','aimT','aimB'].includes(id));
  assert.ok(ids.includes('mini')&&ids.includes('aims')&&ids.includes('boonB'));
  const bars=new Function('$','let sel=5,mode="menu";const focusPlayer=()=>{},supports=()=>false,hurt=()=>{},resize=()=>{},lagUI=()=>{},emoAsks=new Map(),cur=null;let emoAskNext=0;'+signals.slice(signals.indexOf('function emoTray('),signals.indexOf("$('emoB').onclick"))+signals.slice(signals.indexOf('function emoBars('),signals.indexOf('/* How many players'))+page.slice(page.indexOf('function panel('),page.indexOf('\n',page.indexOf('return}',page.indexOf('function panel(')))).split('return}')[0]+'return}}'+line('bars')+';return bars')($);
  bars(false);for(const id of [...ids,'huntB','sel','bot','info','players'])assert.equal(els[id]?.hidden,true,id)
});
test('no function of the page is declared twice at the top level',()=>{
  const js=built.slice(built.indexOf('const $=i=>')),seen=new Set(),twice=[];
  for(const[,n]of js.matchAll(/^(?:async )?function (\w+)\(/gm))seen.has(n)?twice.push(n):seen.add(n);
  assert.ok(seen.size>300);assert.deepEqual(twice.filter(n=>n==='rejoin'||/^(room|hub|gate|ask|back)/.test(n)),[]);
});
