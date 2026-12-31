// node --test tools/hub.test.mjs
// Every place in the hub has a plot, a drawing and room to stand in front of it, and the main menu keeps to its three buttons.
import {readFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const page=read('src/index.src.html'),hub=read('src/hub.js'),scene=read('hub/scene.js'),built=read('index.html');
const spots=[...hub.matchAll(/\{id:'(\w+)',el:'(\w+)',n:'([^']+)'/g)].map(m=>({id:m[1],el:m[2],n:m[3]}));
const plots=Object.fromEntries([...scene.matchAll(/^  (\w+):\{x:(\d+),y:(\d+),rx:(\d+),ry:(\d+),height:(\d+)\}/gm)].map(m=>[m[1],m.slice(2).map(Number)]));
test('main menu: Play, Settings, Redeem code',()=>{
  const m=page.slice(page.indexOf('function menu(){'),page.indexOf('function fight(){'));
  assert.deepEqual([...m.matchAll(/<button[^>]*>([^<]*)</g)].map(q=>q[1]),['Play','Settings','Redeem code'])
});
test('each place has a plot and a drawing',()=>{
  assert.ok(spots.length>=12);assert.equal(new Set(spots.map(s=>s.el)).size,spots.length);
  for(const s of spots){assert.ok(plots[s.id],s.id);assert.ok(s.id==='park'||scene.includes('\n  '+s.id+'(g){'),s.id)}
});
test('places stand apart',()=>{
  const a=Object.entries(plots);for(const[p,[x,y,rx,ry]]of a)for(const[q,[u,v,ru,rv]]of a)if(p<q)
    assert.ok(Math.hypot((x-u)/(rx+ru),(y-v)/(ry+rv))>1,p+' and '+q)
});
test('the files the hub fetches are there, and the page asks for the current ones',()=>{
  for(const f of ['src/freddie.glb','hub/hub.css','hub/cat.js','hub/scene.js','hub/hub.js','hub/worker.js'])assert.ok(existsSync(new URL('../'+f,import.meta.url)),f);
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
  const done=[],never=new Promise(()=>{});
  const run=new Function('fate','done','scene','fetch','self',`
    let HubScene,HubWalk;const brush=()=>{},save={set:{}},M={n:'Park',tag:'1-1',waves:15},stage=1;
    const box=brush,rim=brush,pkOval=brush,pkPic=brush,pkGlint=brush,dice=brush,trace=brush,away=brush,SOFT=p=>p,PKB={},LAY={},FRONT={},pod=brush,LURE={};
    const $=()=>({dataset:{is:'hub'},hidden:true}),console={warn(){}},hubAct=brush,hubCast=brush,coatOf=brush,spots=()=>[{id:'fight'}],due=()=>true,toast=brush,on=true,mode='solo';
    const ascMenu={release(){}},rememberPlayers=brush,bar=()=>done.push('bar'),bars=v=>done.push('bars '+v),opening=()=>done.push('opening'),awake=brush;
    const document={createElement:()=>({remove(){}}),head:{appendChild(e){const f=e.src||e.href;Promise.resolve().then(()=>{if(/scene/.test(f)){const w={};new Function('window',scene)(w);HubScene=w.HubScene}if(/hub\\.js/.test(f))HubWalk=()=>({});fate.fail&&f.includes(fate.fail)?e.onerror():e.onload()})}}};
    ${load}
    ${play}
    return{load:hubLoad,play,get ready(){return!!stroll}}`)(fate,done,scene,()=>fate.slow?never:Promise.resolve(fate.fail==='glb'?{ok:false}:{ok:true,arrayBuffer:async()=>null}),{});
  const got=run.load().then(()=>true,()=>false);if(fate.slow)await new Promise(r=>setTimeout(r,20));else assert.equal(await got,!fate.fail);
  assert.equal(run.ready,!fate.fail&&!fate.slow);run.play();assert.deepEqual(done,['bar','bars true','opening'])
}
test('a battle starts with its unit bar whether the hub loaded or not',async()=>{
  await battle({});for(const fail of ['glb','hub.css','cat.js','scene.js','hub.js'])await battle({fail})
});
test('a battle starts while the hub is still loading',()=>battle({slow:true}));
test('leaving a battle takes everything of it off the screen',()=>{
  const line=n=>{const i=page.indexOf('function '+n+'(');return page.slice(i,page.indexOf('\n',i))},els={},$=id=>els[id]??={hidden:false};
  const stage=page.slice(page.indexOf('<div id="stage">'),page.indexOf('<div id="toast"')),ids=[...stage.replace(/<div id="tools"[^]*?<\/div>/,'<i id="tools">').matchAll(/<(?:canvas|button|i|div) id="(\w+)"/g)].map(m=>m[1]).filter(id=>!['stage','cv','hurt','symRead','aimT','aimB'].includes(id));
  assert.ok(ids.includes('mini')&&ids.includes('aims')&&ids.includes('boonB'));
  const bars=new Function('$','let sel=5,mode="menu";const focusPlayer=()=>{},supports=()=>false,hurt=()=>{},resize=()=>{},lagUI=()=>{};'+page.slice(page.indexOf('function panel('),page.indexOf('\n',page.indexOf('return}',page.indexOf('function panel(')))).split('return}')[0]+'return}}'+line('bars')+';return bars')($);
  bars(false);for(const id of [...ids,'huntB','sel','bot','info','players'])assert.equal(els[id]?.hidden,true,id)
});
