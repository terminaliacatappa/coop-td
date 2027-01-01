// node --test tools/chat.test.mjs
// Room chat: what gets through between host and guests, what is cleaned and how often.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8'),code=read('src/chat.js'),sig=read('src/signals.js');
const core=sig.match(/^function emoOK.*$/m)[0]+code.slice(0,code.indexOf('/* The name and colour'));
const page=(mode,me,here,links)=>new Function('mode','me','here','links',`let t=1e5,on=false,code='ABCD';const emoLeft=new Map(),out=[],got=[],now=()=>t,send=(l,m)=>out.push([l.pid,m]),$=()=>({}),roomy=()=>!on,chatAdd=(p,s)=>got.push([p,s]);${core}
  return{out,got,hear:chatHear,say:chatSay,text:chatText,wait:ms=>t+=ms}`)(mode,me,here,links.map(pid=>({pid,conn:{open:true}})));
const A={pid:1},B={pid:2},host=()=>page('host',0,[0,1,2],[1,2]),guest=()=>page('guest',1,[0,1,2],[0]);
test('the host passes a message on to the others under the sender\'s own number',()=>{
  const h=host();h.hear(A,{k:'chat',s:'hi',p:2});assert.deepEqual(h.got,[[1,'hi']]);assert.ok(h.out.some(o=>o[0]===2&&o[1].p===1&&o[1].s==='hi'))
});
test('text is one cleaned line of at most 120 characters',()=>{
  const {text}=host();assert.equal(text(' a\n\u202eb\u0000c '),'a b c');assert.equal(Array.from(text('😀'.repeat(300))).length,120);assert.equal(text('<b>x</b>'),'<b>x</b>');
  for(const s of ['','  \n','\u200b',null,undefined,5,{},['a']])assert.equal(text(s),'');assert.equal(text('👨‍👩‍👧 好 é'),'👨‍👩‍👧 好 é')
});
test('a flood is cut to a burst and then about one a second, per player',()=>{
  const h=host();for(let i=0;i<1000;i++){h.hear(A,{k:'chat',s:'x'+i});h.wait(10)}assert.ok(h.got.length<=19,String(h.got.length));
  h.hear(B,{k:'chat',s:'mine'});assert.deepEqual(h.got.at(-1),[2,'mine'])
});
test('sending: five at once, then one a second, and honest sending always gets through',()=>{
  const g=guest(),h=host();let n=0;for(let i=0;i<300;i++){if(g.say('m'+i)){n++;h.hear(A,g.out.at(-1)[1])}g.wait(50);h.wait(50)}
  assert.ok(n>=18&&n<=20,String(n));assert.equal(h.got.length,n)
});
test('guests ignore strangers, themselves and bad numbers',()=>{
  const g=guest();for(const p of [1,3,-1,'0',null,undefined])g.hear({pid:0},{k:'chat',p,s:'x'});assert.equal(g.got.length,0);g.hear({pid:0},{k:'chat',p:2,s:'x'});assert.equal(g.got.length,1)
});
