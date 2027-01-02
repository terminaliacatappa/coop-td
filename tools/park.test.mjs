import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
const read=n=>readFileSync(new URL('../src/'+n,import.meta.url),'utf8'),html=read('index.src.html');
const cut=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert.ok(i>=0&&j>i,a);return html.slice(i,j)};
/* The real park and the real save code, with a small made-up roster. World n is reached while n <= open. */
function game(open=7){
  const c=createContext({console,Math,Date,Path2D:class{},MOVED:{},STARTERS:['t_a'],TRIPS:[],ERRANDS:[],CREW:4,TEAM:8,BENCH:4,LOADS:3,KEY:'k',localStorage:{},COPIES:8,TRY:false,text:0});
  runInContext(`let open=${open};const WORLDS=Array.from({length:7},()=>({n:'',all:{ground:[]}})),reached=w=>!w||w<=open,day=()=>'2026-1-1',keep=()=>{},potOf=()=>0,tripOf=()=>0,any=a=>a[Math.floor(Math.random()*a.length)];
    const PLANT=[...Array.from({length:45},(_,i)=>({a:'t_'+(i?i:'a'),tier:'rare'})),{a:'a_otter',kin:'Otters'},{a:'a_ray',kin:'Rays'},{a:'a_clam',kin:'Clams'},{a:'a_swan',kin:'Swans'},{a:'a_cat'},{a:'a_boar',kin:'Boars'},{a:'t_god',tier:'apo',pet:'god'}].map(P=>({tier:'rare',...P})),kOf=a=>PLANT.findIndex(P=>P.a===a),owned=()=>true,sideOf=P=>P.a[0]==='t'?'pods':'lures',groupOf=()=>'Cats',PULL=100;let week=10;const weekNo=()=>week,queueAuto=()=>{},num=String;`+
    cut("const TIERS=","/* r = ground")+cut("const FEATS={","const EARLY=")+cut('const EARLY=','let save;')+'let save=mend({});'+read('park.js'),c);
  return s=>runInContext(s,c)}
const json=x=>JSON.parse(JSON.stringify(x));
test('every old park lands on the island with nothing lost, on free ground in its own part',()=>{
  const g=game();
  g(`save=mend({park:{day:'2026-1-1',fell:['t_3'],spots:[1,2,3,4,5].map(w=>['t_'+w*3,'pond','rocks','t_'+(w*3+1),'beach','']),vis:[['a_otter',1,1,0],['a_cat',2,-1,1]],ghost:['a_ray',3,4]}})`);
  const P=json(g('save.park'));assert.equal(P.put.length,25);assert.equal(g('placed().length'),25);
  assert.deepEqual(P.fell,['t_3']);assert.equal(P.vis.length,2);assert.equal(P.vis[1][3],1);assert.deepEqual(P.vis[0].slice(1,3),P.put[1].slice(1));
  assert.ok(g('OLDLAWN.every((q,i)=>!wetAt(...q)&&regionAt(...q)===i+1)'));
  assert.deepEqual(json(g('mend(JSON.parse(JSON.stringify(save))).park')),P);
  assert.ok(g('save.park.put.every((q,i)=>regionAt(q[1],q[2])===Math.floor(i/5)+1)'));
  g('pkTidy()');assert.equal(g('placed().length'),25);assert.deepEqual(json(g('save.park.put.filter(q=>!pkFree(...q,q))')),[]);
});
test('a save from anyone is made safe',()=>{
  const g=game();g(`save=mend({park:{put:[['t_1','<b>',-5],['t_1',3,3],['<img>',1,1],null,['pond',1e99,NaN]],vis:[['a_cat','x',{}]],ghost:['a_cat']}})`);
  const P=json(g('save.park'));assert.equal(P.put.length,2);
  for(const q of [...P.put,...P.vis,P.ghost])assert.ok(q[1]>=0&&q[1]<=1560&&q[2]>=0&&q[2]<=2720);
});
test('things only go on open, dry, free ground, and the limits grow with the island',()=>{
  const g=game(1);assert.equal(g('payers()'),8);
  assert.equal(g("pkFree('t_1',1130,930)"),false);assert.equal(g("pkFree('t_1',420,980)"),false);
  const at=json(g("pkFit('t_1',420,1050)"));assert.ok(g(`regionAt(${at})===1&&!wetAt(${at})`));
  g(`pkGo=sound=pkCast=pkShelf=toast=()=>{};pkFill()`);
  assert.equal(g('used(false)'),45);assert.ok(g('save.park.put.every(q=>regionAt(q[1],q[2])===1&&pkFree(q[0],q[1],q[2],q))'));
  g(`open=7;save.park.put=[];pkFill()`);assert.equal(g('used(false)'),45);assert.ok(g('save.park.put.every(q=>pkFree(q[0],q[1],q[2],q))'));
});
test('animals belong where they are: swimmers in water, the rest on land, all in open parts',()=>{
  for(const n of [1,3,5,7]){const g=game(n);g('parkDay()');
    for(let i=0;i<300;i++)assert.ok(g(`(()=>{const P=PLANT[45+${i%6}],at=offers(),q=placeFor(P,at);return!q?!habOf(P).some(h=>at[h].length):openAt(...q)&&wetAt(...q)===SWIM.has(famOf(P))})()`),n+' '+i%5);
    assert.ok(g('pkFolk().every(v=>openAt(v[1],v[2]))'));assert.deepEqual(json(g('pkFolk()')),json(g('pkFolk()')));
    assert.ok(g('save.park.vis.every(v=>openAt(v[1],v[2]))'))}
});
test('"Plant for me" finds room for everything, however unlucky its first tries are',()=>{
  const g=game(),luck=Math.random;g(`pkGo=sound=pkCast=pkShelf=toast=()=>{};save.park.put=[]`);
  try{Math.random=()=>0;g('pkFill()')}finally{Math.random=luck}   // every try lands on the same spot, so only the search is left
  assert.equal(g('save.park.put.length'),52);assert.deepEqual(json(g('save.park.put.filter(q=>!pkFree(...q,q))')),[]);
});
test('an island survives an older page, which drops put and rebuilds the rest',()=>{
  /* What the page before the island did to the fields that matter here */
  const older=s=>{const o=JSON.parse(JSON.stringify(s)),seen=new Set();o.park={day:o.park.day,fell:o.park.fell,vis:[],ghost:[],spots:Array.from({length:5},(_,w)=>Array.from({length:6},(_,i)=>{const x=o.park.spots?.[w]?.[i];if(['pond','rocks','beach'].includes(x))return x;if(!/^\w{1,40}$/.test(x)||seen.has(x))return'';seen.add(x);return x}))};return o};
  const g=game();g(`localStorage={};pkGo=sound=pkCast=pkShelf=toast=()=>{};save.codes=['abc'];pkFill();notePark()`);
  const was=json(g('save')),old=older(was);assert.ok(was.park.put.length>45);assert.ok(old.park.spots.flat().filter(x=>x.startsWith('t_')).length>20);
  g(`save=mend(${JSON.stringify(old)})`);assert.deepEqual(json(g('save.park.put')),was.park.put);
  const free=json(g("save.park.put.find(q=>q[0].startsWith('t_'))"))[0];old.park.spots[0][5]='t_44';g(`save=mend(${JSON.stringify(old)})`);assert.ok(g("save.park.put.some(q=>q[0]==='t_44')"),free);
  g('notePark();notePark()');assert.equal(g("save.codes.filter(c=>c==='abc').length"),1);assert.equal(g("parkRead(save.codes).length"),g('save.park.put.length'));
  assert.equal(g("parkRead(save.codes.slice(0,-1))"),null);assert.deepEqual(json(g("parkRead(parkNote([]))")),[]);
});
test('nothing of the island stands on a path, in water or on its neighbour',()=>{
  const g=game();
  assert.deepEqual(json(g(`FIXED.filter(q=>q!==CLIFF&&!clearOf(...q)).map(String)`)),[]);
  assert.deepEqual(json(g(`FIXED.flatMap((a,i)=>FIXED.slice(i+1).filter(b=>meets(...a,...b,4)).map(b=>a+' '+b))`)),[]);
  /* Measured on the paths themselves, not on the grid */
  assert.deepEqual(json(g(`FIXED.filter(([n,x,y])=>n!=='cliff'&&[-1,-.5,0,.5,1].some(i=>[-FOOT[n][1],0,FOOT[n][2]].some(j=>pathAt(x+i*FOOT[n][0],y+j)<17))).map(String)`)),[]);
  assert.deepEqual(json(g(`pkScene().filter(([x,y,n])=>!clearOf(n,x,y)||FIXED.some(q=>!(q[0]===n&&q[1]===x&&q[2]===y)&&meets(n,x,y,...q))).map(String)`)),[]);
  assert.ok(g('pkScene().length')>350);
});
test('something planted before the scenery moved gets free ground next to it',()=>{
  const g=game();g(`save.park.put=[['t_1',1368,1148],['t_2',330,1250]];pkTidy()`);
  assert.ok(g('save.park.put.every(q=>pkFree(...q,q)&&Math.hypot(q[1]-(q[0]==="t_1"?1368:330),q[2]-(q[0]==="t_1"?1148:1250))<200)'));
  const was=json(g('save.park.put'));g('pkTidy()');assert.deepEqual(json(g('save.park.put')),was);
});
test('every tree can stand there, but only the best eight per open part pay, and swapping them brings nothing',()=>{
  const g=game(2);g(`pkGo=sound=pkCast=pkShelf=toast=pkPay=()=>{};pkFill()`);assert.equal(g('paying().length'),16);
  g('save.codes=["ketapang:10"];parkDay();pkAll()');assert.equal(g('save.park.fell.length'),16);assert.equal(g('paying().length'),0);
  g('save.park.put=save.park.put.filter(q=>!save.park.fell.includes(q[0]))');assert.ok(g('used(false)')>16);assert.equal(g('paying().length'),0);
});
test('The Ketapang is never planted, stays over open parts, and gives its pulls once a week',()=>{
  const g=game(2);g(`save.park.put=[['t_god',420,1050]]`);assert.equal(g('placed().length'),0);
  assert.ok(g(`(()=>{for(let i=0;i<20000;i++){godMove(1/30);if(!godMay(pkGod.x,pkGod.y))return false}return true})()`));
  /* A way that cuts through the clouds: it stops at their edge, it does not jump */
  assert.ok(g(`(()=>{pkGod={x:420,y:1050,tx:420,ty:300,wait:0,v:0};let far=0;for(let i=0;i<900;i++){const{x,y}=pkGod;godMove(1/30);far=Math.max(far,Math.hypot(pkGod.x-x,pkGod.y-y));if(!godMay(pkGod.x,pkGod.y))return false}return far<3})()`));
  assert.equal(g('godTake()'),1000);assert.equal(g('godTake()'),0);
  g('save=mend(JSON.parse(JSON.stringify(save)))');assert.equal(g('godTake()'),0);
  g('week=11');assert.equal(g('godTake()'),1000);assert.equal(g("save.codes.filter(c=>c.startsWith('ketapang')).length"),1);
  g('week=9');assert.equal(g('godTake()'),0);
});
test('every animal is about, each in the open',()=>{for(const n of [1,5,7]){const g=game(n);g('pkGo=sound=pkCast=pkShelf=toast=()=>{};pkFill();parkDay()');assert.equal(g('pkFolk().length+save.park.vis.length'),6);assert.ok(g('pkFolk().every(v=>openAt(v[1],v[2]))'))}});
test('a page from before Worlds 6 and 7 can not lose what stands there',()=>{
  const g=game();g(`save.park.put=[['t_1',420,2300],['t_2',1230,2540],['reef',500,2560]];pkTidy()`);const was=json(g('save.park.put'));assert.deepEqual(was.map(q=>g(`regionAt(${q[1]},${q[2]})`)),[7,6,7]);
  g(`save.park.put.forEach(q=>q[2]=Math.min(1900,q[2]));save=mend(JSON.parse(JSON.stringify(save)));pkTidy()`);
  assert.equal(g('placed().length'),3);assert.ok(g('save.park.put.every(q=>q[2]>1950&&pkFree(...q,q))'));
});
test('the whole map can be reached by The Ketapang, over the sea as well',()=>{
  const g=game();g('var seen=new Set();for(let i=0;i<90000;i++){godMove(1/30);seen.add(regionAt(pkGod.x,pkGod.y))}');assert.equal(g('seen.size'),7);
});
