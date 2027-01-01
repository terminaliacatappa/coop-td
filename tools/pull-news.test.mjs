// node --test tools/pull-news.test.mjs
// Rare pulls told to the room: what is sent, what gets through, and what each player may read.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8'),code=read('src/pull-news.js'),sig=read('src/signals.js'),page=read('src/index.src.html');
const P=[['rare','r'],['epic','e'],['mythic','m'],['secret','s'],['infernal','i'],['apo','g']].map(([tier,a])=>({tier,a,n:'N'+a}));
const open=(mode,me,here,links,own=[])=>new Function('mode','me','here','links','PLANT','own',`let t=1e5;const emoLeft=new Map(),out=[],log=[],now=()=>t,send=(l,m)=>out.push([l.pid,m]),COL=[],document={hidden:true},playerHTML=p=>'P'+p,chatPut=(o,mine)=>log.push([o.n,o.s,mine]),chatTo=()=>links.length>0,
  kOf=a=>PLANT.findIndex(x=>x.a===a),owned=k=>own.includes(PLANT[k].a);${page.match(/^const TIERS=[^]*?\}\};/m)[0]}const RANK=Object.keys(TIERS);${sig.match(/^function emoOK.*$/m)[0]}${code}
  return{links,out,log,tell:a=>pullTell(a.map(x=>({k:kOf(x),tier:PLANT[kOf(x)].tier}))),hear:pullHear,wait:ms=>t+=ms}`)(mode,me,here,links.map(pid=>({pid})),P,own);
const host=(own)=>open('host',0,[0,1,2],[1,2],own),guest=(own)=>open('guest',1,[0,1,2],[0],own);
test('Rare and Epic pulls are not sent, Mythic and above are, rarest first',()=>{
  const g=guest();g.tell(['r','e','r']);assert.equal(g.out.length,0);assert.equal(g.log.length,0);
  g.tell(['m','r','s','m']);assert.deepEqual(g.out,[[0,{k:'pull',a:['s','m','m']}]]);assert.equal(g.log[0][2],true)
});
test('alone in a room nothing is sent or logged',()=>{const h=open('host',0,[0],[]);h.tell(['m']);assert.equal(h.out.length+h.log.length,0)});
test('the host passes it on under the sender\'s own number, not back to them',()=>{
  const h=host();h.hear(h.links[0],{k:'pull',p:2,a:['m']});assert.deepEqual(h.out,[[2,{k:'pull',p:1,a:['m']}]]);assert.deepEqual(h.log,[['P1','Pulled Mythic Nm',false]])
});
test('names above Mythic only for players who own the unit',()=>{
  const all={k:'pull',p:2,a:['m','s','i','g']},a=guest(),b=guest(['s','i','g']);a.hear({pid:0},all);b.hear({pid:0},all);
  assert.equal(a.log[0][1],'Pulled ??? × 2, a Secret, Mythic Nm');assert.equal(b.log[0][1],'Pulled Apotheotic Ng, Infernal Ni, Secret Ns, Mythic Nm')
});
test('bad messages and floods',()=>{
  const g=guest();for(const a of [null,'m',5,{},[],['r'],['x'],[5,null,{}]])g.hear({pid:0},{k:'pull',p:2,a});for(const p of [1,3,-1,'0',null])g.hear({pid:0},{k:'pull',p,a:['m']});assert.equal(g.log.length,0);
  g.hear({pid:0},{k:'pull',p:2,a:Array(1e4).fill('m')});assert.equal(g.log[0][1],'Pulled Mythic Nm × 10');
  const h=host();for(let i=0;i<1000;i++){h.hear({pid:1},{k:'pull',a:['m']});h.wait(10)}assert.ok(h.log.length<=12,String(h.log.length))
});
test('it is told from the cards, after the reveal',()=>{
  assert.equal(page.match(/pullTell\(/g).length,1);assert.match(page,/function cards\([^]*?onclick=shut;pullTell\(got\)\}/)
});
