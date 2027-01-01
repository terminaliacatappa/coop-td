import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
const html=readFileSync(new URL('../src/index.src.html',import.meta.url),'utf8');
function part(a,b){const i=html.indexOf(a),j=html.indexOf(b,i);assert.ok(i>=0&&j>i,a);return html.slice(i,j)}
const PLANT=[{a:'r',n:'R',tier:'rare'},{a:'e',n:'E',tier:'epic'},{a:'m',n:'M',tier:'mythic',pet:'x'},{a:'s',n:'S',tier:'secret',pet:'x'},{a:'c',n:'C',tier:'secret',own:1,pet:'x'},{a:'f',n:'F',tier:'infernal',own:1,pet:'x'},{a:'g',n:'G',tier:'apo',pet:'god'},{a:'r2',n:'R2',tier:'rare',pet:'x'},{a:'e2',n:'E2',tier:'epic',pet:'x'},{a:'m2',n:'M2',tier:'mythic'}];
const c={PLANT,TRY:false,COPIES:8,done:0,prior:0,STAGES:[{world:1}],opens:()=>1,kOf:a=>PLANT.findIndex(P=>P.a===a),num:x=>x.toLocaleString('en'),Date,
  save:{sap:0,inv:{},codes:[],pods:{my:0,ep:0,sec:0,spot:{},sure:{},espot:{},esure:{},log:[]}}};
runInNewContext(part('const TIERS=','/* r = ground').replace('const','var')+part("const PULLNOTE=",'/* Turns whatever was stored')+part('const RATE=','/* ---------- simulation')+part('function pullTotals','function pods(to)')+
  'Object.assign(this,{RATE,rollOne,average,luck,mendTally,noteTally,pullInfo})',c);
const n=x=>Math.max(0,Math.min(1e13,Math.floor(+x)||0)),json=x=>JSON.parse(JSON.stringify(x)),mend=(t,log=[],codes=[])=>c.mendTally(t,log,codes,n);
const sum=T=>T.n.reduce((a,b)=>a+b,0);
const reset=()=>{c.save.pods={...c.save.pods,my:0,ep:0,sec:0,sure:{},esure:{},log:[],tally:mend(null)};c.save.codes=[]};
test('the average is what rollOne() gives, from the first pull on and in the long run',()=>{
  for(const[pulls,saves]of[[10,8000],[60,3000],[200,1000],[500,500],[2000,60]]){const got=[0,0,0];
    for(let i=0;i<saves;i++){reset();for(let j=0;j<pulls;j++)c.rollOne(j%2?'pods':'lures');assert.equal(sum(c.save.pods.tally),pulls);[1,2,3].forEach((t,q)=>got[q]+=c.save.pods.tally.n[t])}
    c.average(pulls).forEach((v,i)=>{const g=got[i]/saves,slack=4.5*Math.sqrt(v/saves)+.01*v;assert.ok(Math.abs(g-v)<slack,pulls+' pulls, '+['Epic','Mythic','Secret'][i]+': '+g+' against '+v)})}
  const r=c.average(1000,true);assert.ok(Math.abs(r[2]-1000/178)<.1,r[2]);assert.ok(Math.abs(c.average(4000)[1]-c.average(3000)[1]-r[1])<1e-6)
});
test('old saves start from their log, and say when it is not everything',()=>{
  const log=k=>Array.from({length:k},(_,i)=>[i%10?'r':'m',1000+k-i]);
  let T=mend(undefined,log(40));assert.deepEqual(json(T),{at:1040,from:1001,whole:1,trees:36,n:[36,0,4,0,0,0]});
  T=mend(undefined,log(100));assert.equal(T.whole,0);assert.equal(sum(T),100);
  assert.deepEqual(json(mend(json(T),log(100))),json(T));   // never counted twice
});
test('the tally survives a page that drops it, with what was pulled there',()=>{
  reset();for(let i=0;i<30;i++)c.rollOne('pods');const P=c.save.pods,was=json(P.tally);c.save.codes=['abc'];c.noteTally();c.noteTally();
  assert.equal(c.save.codes.length,2);assert.match(c.save.codes[1],/^[^<>&"]{1,80}$/);
  assert.deepEqual(json(mend(undefined,P.log,c.save.codes)),was);
  const T=mend(undefined,[['m',was.at+5],['zzz',was.at+4],...P.log],c.save.codes);assert.equal(sum(T),31);assert.equal(T.n[2],was.n[2]+1);assert.equal(T.whole,1);
  assert.equal(mend(undefined,Array.from({length:100},(_,i)=>['r',was.at+200-i]),c.save.codes).whole,0)
});
test('nonsense in a save becomes numbers',()=>{
  const T=mend({at:'<b>',from:{},whole:'x',trees:9e99,n:['<img>',-4,2.7,null]});assert.deepEqual(json(T),{at:0,from:0,whole:0,trees:2,n:[0,0,2,0,0,0]});
  for(const o of[null,3,'x',[],{n:5}])assert.equal(sum(mend(o,[],['pulls1:<b>.x'])),0)
});
test('what is not discovered stays out of sight',()=>{
  const show=n=>c.pullInfo({my:0,ep:0,sec:0,tally:{at:9,from:9,whole:0,trees:1,n}});
  let h=show([300,40,6,0,0,0]);assert.ok(!/Infernal|Apotheotic/.test(h));assert.match(h,/Secret<\/td><td>0<\/td><td>–<\/td><td>–/);assert.match(h,/Earlier pulls not recorded/);
  h=show([300,40,6,2,1,0]);assert.match(h,/Infernal/);assert.ok(!/Apotheotic/.test(h));assert.match(h,/Secret<\/td><td>2<\/td><td>2\.0/);
  assert.ok(!/NaN|undefined|Infinity/.test(h+show([0,0,0,0,0,0])+show([0,0,0,0,0,1])))
});
