import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {EventEmitter} from 'node:events';
const src=readFileSync(new URL('../src/index.src.html',import.meta.url),'utf8');
function part(a,b){
  const i=src.indexOf(a),j=src.indexOf(b,i);assert.ok(i>=0&&j>i);
  return src.slice(i,j)
}
const noop=()=>{},same=x=>x;
function game(){
  const c={now:()=>500,pals:[],palOK:a=>!!a,PAL0:'a_kampung',myPal:()=>'a_kampung',gen:2,mode:'guest',me:1,ME:'B',on:true,stage:11,M:{},links:[],NAME:['A','B','C','D'],
    roster:[{colour:0},{colour:1},{colour:2}],nid:10,owedWin:new Map(),leftBy:new Set(),
    setTimeout:fn=>c.delayed.push(fn),delayed:[],V:{reset:noop},clearTimeout:noop,thaw:same,
    pack:()=>[],clean:same,cleanBench:()=>[],bench:[],benches:[],cleanPots:same,setStage:noop,shut:noop,bars:noop,toast:noop,opens:n=>n+1,
    assignPlayer:(p,o)=>c.roster[p]=o,link:(conn,pid)=>({conn,pid}),send:(l,m)=>l.conn.send(m),
    $:()=>({}),announceJoin:noop,shareLobby:noop,freeze:same,settled:()=>c.waitFor=null,
    weekFrom:()=>null,weekTag:()=>null,lastKf:null,peer:new EventEmitter(),mig:{kf:{hp:0,hme:'A',nid:11,stage:11,order:[1,2],
      seats:[['B',1],['C',2]],s:{lock:[true,true,true],gold:[120,130,140,null],towers:[{p:2}]},
      crew:[[0],[1],[2]],pots:[{}, {},{x:7}],prog:[12,12,12]}}};
  runInNewContext([part('function roomSlot(', 'async function join('),part('function keepAll()', 'const sleep=ms'),
    part('const expected=', 'function settled('),part('function rejoin(', '/* The host has lost')].join('\n'),c);
  return c
}
function connect(c,who){
  const conn=new EventEmitter();conn.metadata={me:who,team:[99],done:12,player:{colour:3}};
  conn.messages=[];conn.send=m=>conn.messages.push(m);conn.close=()=>conn.emit('close');
  c.peer.emit('connection',conn);conn.emit('open');return conn
}
test('three players migrate, old host and guest reconnect, delayed close cannot remove replacement',()=>{
  const c=game();c.takeOver(c.peer,2);
  const old=connect(c,'C'),host=connect(c,'A'),next=connect(c,'C');
  assert.equal(old.messages.at(-1).k,'duplicate');assert.equal(next.messages[0].pid,2);
  assert.equal(host.messages[0].pid,0);assert.equal(c.roster[2].colour,2);
  assert.equal(c.links.length,2);assert.equal(c.S.gold[2],140);assert.equal(c.S.towers[0].p,2);
  assert.equal(c.crew[2][0],2);assert.equal(c.pots[2].x,7);
  c.delayed.shift()();assert.equal(c.links.length,2);
  assert.equal(connect(c,'B').messages[0].k,'duplicate');
  assert.equal(connect(c,'D').messages[0].pid,3);
  c.links.splice(c.links.findIndex(l=>l.who==='C'),1);
  assert.equal(connect(c,'E').messages[0].k,'full');
  assert.equal(connect(c,'C').messages[0].pid,2);
  assert.equal(new Set(c.links.map(l=>l.pid)).size,3);
  c.links.splice(c.links.findIndex(l=>l.who==='C'),1);c.on=false;c.S=null;
  assert.equal(connect(c,'E').messages[0].pid,2);assert.equal(c.seats.has('C'),false)
});
test('same account keeps a room-specific seat across browser sessions',async()=>{
  const c={crypto,TextEncoder,account:{player:{id:'A'}},tabSeat:'old'};
  runInNewContext(part('async function roomSeat(', 'const PRE='),c);
  const key=await c.roomSeat('BCDF');c.tabSeat='new';
  assert.equal(await c.roomSeat('BCDF'),key);assert.notEqual(await c.roomSeat('BCDG'),key);
  c.account.player.id='B';assert.notEqual(await c.roomSeat('BCDF'),key)
});
test('large recovery copies replace the previous state only when complete',()=>{
  const c=game();c.takeOver(c.peer,2);c.S.large='x'.repeat(300000);
  const conn=connect(c,'C'),parts=conn.messages.slice(1),l={};
  assert.ok(parts.length>20);c.lastKf={nid:1};
  for(const m of parts.slice(0,-1))c.receivePart(l,m);
  assert.equal(c.lastKf.nid,1);c.receivePart(l,parts.at(-1));
  assert.equal(c.lastKf.s.large,c.S.large);assert.equal(c.lastKf.hme,'B')
});
test('rejoin sends actual campaign progress and waits for host acknowledgement',async()=>{
  const c=game(),p=new EventEmitter(),conn=new EventEmitter();
  Object.assign(c,{newPeer:()=>p,done:17,team:[],potsOf:noop,roomPlayer:async()=>({}),PRE:'test',code:'BCDF'});
  p.connect=(_,o)=>{assert.equal(o.metadata.done,17);return conn};p.destroy=noop;
  let finished=false;
  const result=c.rejoin(2,{}).then(ok=>{finished=true;return ok});
  p.emit('open','peer');await new Promise(setImmediate);conn.emit('open');await new Promise(setImmediate);
  assert.equal(finished,false);c.links[0].ready();assert.equal(await result,true)
});
