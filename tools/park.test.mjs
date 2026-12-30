import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
const read=n=>readFileSync(new URL('../src/'+n,import.meta.url),'utf8'),html=read('index.src.html');
const cut=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert.ok(i>=0&&j>i,a);return html.slice(i,j)};
/* The real park and the real save code, with a small made-up roster. World n is reached while n <= open. */
function game(open=5){
  const c=createContext({console,Math,Date,Path2D:class{},MOVED:{},STARTERS:['t_a'],TRIPS:[],ERRANDS:[],CREW:4,TEAM:8,LOADS:3,KEY:'k',localStorage:{},COPIES:8,TRY:false,text:0});
  runInContext(`let open=${open};const WORLDS=Array.from({length:5},()=>({n:'',all:{ground:[]}})),reached=w=>!w||w<=open,day=()=>'2026-1-1',keep=()=>{},potOf=()=>0,tripOf=()=>0,any=a=>a[Math.floor(Math.random()*a.length)];
    const PLANT=[...Array.from({length:45},(_,i)=>({a:'t_'+(i?i:'a'),tier:'rare'})),{a:'a_otter',kin:'Otters'},{a:'a_ray',kin:'Rays'},{a:'a_swan',kin:'Swans'},{a:'a_cat'},{a:'a_boar',kin:'Boars'}].map(P=>({tier:'rare',...P})),kOf=a=>PLANT.findIndex(P=>P.a===a),owned=()=>true,sideOf=P=>P.a[0]==='t'?'pods':'lures',groupOf=()=>'Cats';`+
    cut("const FEATS={","const EARLY=")+cut('const EARLY=','let save;')+'let save=mend({});'+read('park.js'),c);
  return s=>runInContext(s,c)}
const json=x=>JSON.parse(JSON.stringify(x));
test('every old park lands on the island with nothing lost, on free ground in its own part',()=>{
  const g=game();
  g(`save=mend({park:{day:'2026-1-1',fell:['t_3'],spots:[1,2,3,4,5].map(w=>['t_'+w*3,'pond','rocks','t_'+(w*3+1),'beach','']),vis:[['a_otter',1,1,0],['a_cat',2,-1,1]],ghost:['a_ray',3,4]}})`);
  const P=json(g('save.park'));assert.equal(P.put.length,25);assert.equal(g('placed().length'),25);
  assert.deepEqual(P.fell,['t_3']);assert.equal(P.vis.length,2);assert.equal(P.vis[1][3],1);assert.deepEqual(P.vis[0].slice(1,3),P.put[1].slice(1));
  assert.ok(g('save.park.put.every((q,i)=>regionAt(q[1],q[2])===Math.floor(i/5)+1&&pkFree(q[0],q[1],q[2],q))'));
  assert.ok(g('OLDLAWN.every((q,i)=>!wetAt(...q)&&regionAt(...q)===i+1)'));
  assert.deepEqual(json(g('mend(JSON.parse(JSON.stringify(save))).park')),P);
});
test('a save from anyone is made safe',()=>{
  const g=game();g(`save=mend({park:{put:[['t_1','<b>',-5],['t_1',3,3],['<img>',1,1],null,['pond',1e99,NaN]],vis:[['a_cat','x',{}]],ghost:['a_cat']}})`);
  const P=json(g('save.park'));assert.equal(P.put.length,2);
  for(const q of [...P.put,...P.vis,P.ghost])assert.ok(q[1]>=0&&q[1]<=1560&&q[2]>=0&&q[2]<=1900);
});
test('things only go on open, dry, free ground, and the limits grow with the island',()=>{
  const g=game(1);assert.equal(g('most(false)'),8);
  assert.equal(g("pkFree('t_1',1130,930)"),false);assert.equal(g("pkFree('t_1',420,980)"),false);
  const at=json(g("pkFit('t_1',420,1050)"));assert.ok(g(`regionAt(${at})===1&&!wetAt(${at})`));
  g(`pkGo=sound=pkCast=pkShelf=toast=()=>{};pkFill()`);
  assert.equal(g('used(false)'),8);assert.ok(g('save.park.put.every(q=>regionAt(q[1],q[2])===1&&pkFree(q[0],q[1],q[2],q))'));
  g(`open=5;pkFill()`);assert.equal(g('used(false)'),40);assert.ok(g('save.park.put.every(q=>pkFree(q[0],q[1],q[2],q))'));
});
test('animals belong where they are: swimmers in water, the rest on land, all in open parts',()=>{
  for(const n of [1,3,5]){const g=game(n);g('parkDay()');
    for(let i=0;i<300;i++)assert.ok(g(`(()=>{const P=PLANT[45+${i%5}],at=offers(),q=placeFor(P,at);return!q?!habOf(P).some(h=>at[h].length):openAt(...q)&&wetAt(...q)===SWIM.has(famOf(P))})()`),n+' '+i%5);
    assert.ok(g('pkFolk().every(v=>openAt(v[1],v[2]))'));assert.deepEqual(json(g('pkFolk()')),json(g('pkFolk()')));
    assert.ok(g('save.park.vis.every(v=>openAt(v[1],v[2]))'))}
});
test('an island survives an older page, which drops put and rebuilds the rest',()=>{
  /* What the page before the island did to the fields that matter here */
  const older=s=>{const o=JSON.parse(JSON.stringify(s)),seen=new Set();o.park={day:o.park.day,fell:o.park.fell,vis:[],ghost:[],spots:Array.from({length:5},(_,w)=>Array.from({length:6},(_,i)=>{const x=o.park.spots?.[w]?.[i];if(['pond','rocks','beach'].includes(x))return x;if(!/^\w{1,40}$/.test(x)||seen.has(x))return'';seen.add(x);return x}))};return o};
  const g=game();g(`localStorage={};pkGo=sound=pkCast=pkShelf=toast=()=>{};save.codes=['abc'];pkFill();notePark()`);
  const was=json(g('save')),old=older(was);assert.equal(was.park.put.length,46);assert.ok(old.park.spots.flat().filter(x=>x.startsWith('t_')).length>20);
  g(`save=mend(${JSON.stringify(old)})`);assert.deepEqual(json(g('save.park.put')),was.park.put);
  const free=json(g("save.park.put.find(q=>q[0].startsWith('t_'))"))[0];old.park.spots[0][5]='t_44';g(`save=mend(${JSON.stringify(old)})`);assert.ok(g("save.park.put.some(q=>q[0]==='t_44')"),free);
  g('notePark();notePark()');assert.equal(g("save.codes.filter(c=>c==='abc').length"),1);assert.equal(g("parkRead(save.codes).length"),g('save.park.put.length'));
  assert.equal(g("parkRead(save.codes.slice(0,-1))"),null);assert.deepEqual(json(g("parkRead(parkNote([]))")),[]);
});
