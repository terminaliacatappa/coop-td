// node --test tools/signals.test.mjs
// Calls and emotes: what gets through between host and guests, and how often.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const code=readFileSync(new URL('../src/signals.js',import.meta.url),'utf8'),core=code.slice(0,code.indexOf('/* Below the buttons'))+code.slice(code.indexOf('/* Something said'),code.indexOf('/* The choices'))+code.slice(code.indexOf('/* Another player called'),code.indexOf('function emoPlay('));
/* One page: its messages out, what it showed, and a clock of its own */
const page=(mode,me,here,links)=>new Function('mode','me','here','links',`let t=1e5,on=true,S={};const out=[],shown=[],calls=[],now=()=>t,send=(l,m)=>out.push([l.pid,m]),$=()=>null,emoTray=()=>{},emoPlay=(p,n)=>shown.push([p,n]),
  document={hidden:false},palCall=p=>calls.push(p),hubLive=()=>true,stroll={names:()=>[]};${core}
  return{out,shown,calls,hear:emoHear,say:emoSay,asks:emoAsks,heard:palHeard,FAST:EMO_FAST,wait:ms=>t+=ms,battle:v=>on=v}`)(mode,me,here,links);
const A={pid:1},B={pid:2},host=()=>page('host',0,[0,1,2],[A,B]),guest=()=>page('guest',1,[0,1,2],[{pid:0}]);
test('the host passes an emote on to everyone else, under the sender\'s own number',()=>{
  const h=host();h.hear(A,{k:'say',n:1,p:2});assert.deepEqual(h.out,[[2,{k:'say',p:1,n:1}]]);assert.deepEqual(h.shown,[[1,1]])
});
test('a flood of 1,000 messages in ten seconds is passed on at most eight times',()=>{
  const h=host();for(let i=0;i<1000;i++){h.hear(A,{k:'say',n:1+i%h.FAST});h.wait(10)}
  assert.ok(h.out.length<=8,String(h.out.length));h.hear(B,{k:'say',n:1});assert.deepEqual(h.shown.at(-1),[2,1])
});
test('a guest checks what the host passes on as well',()=>{
  const g=guest();for(let i=0;i<500;i++)g.hear({pid:0},{k:'say',p:2,n:1});assert.equal(g.shown.length,2)
});
test('anything else is dropped',()=>{
  const h=host(),g=guest();for(const n of [0,-1,1.5,99,'1',null,undefined,'<b>',{}])h.hear(A,{k:'say',n});assert.equal(h.out.length+h.shown.length,0);
  for(const p of [1,3,-1,'0',null,undefined])g.hear({pid:0},{k:'say',p,n:1});assert.equal(g.shown.length,0);
  h.battle(false);h.hear(A,{k:'say',n:1});assert.equal(h.shown.length,0)
});
test('sending: one every 2 s, "Faster!" every 8 s and only by guests',()=>{
  const g=guest();for(let i=0;i<400;i++){g.say(1);g.wait(50)}assert.equal(g.out.length,10);
  const f=guest();for(let i=0;i<400;i++){f.say(f.FAST);f.wait(50)}assert.equal(f.out.length,3);
  const h=host();h.say(h.FAST);assert.equal(h.out.length,0);h.say(2);assert.deepEqual(h.out.map(o=>o[0]),[1,2])
});
test('"Faster!" counts each asking player once, and honest timing always gets through',()=>{
  const h=host();for(let i=0;i<4;i++){h.hear(A,{k:'say',n:h.FAST});h.wait(8000)}assert.equal(h.shown.length,4);
  h.hear(B,{k:'say',n:h.FAST});assert.deepEqual([...h.asks.keys()],[1,2])
});
test('hub calls are held back on the receiving side too, and only from players in the room',()=>{
  const g=guest();g.battle(false);for(let i=0;i<100;i++){g.heard(2);g.wait(100)}assert.ok(g.calls.length<=8&&g.calls.length>=5,String(g.calls.length));
  assert.equal(g.heard(3),false);g.battle(true);g.wait(9e3);assert.equal(g.heard(2),false)
});
