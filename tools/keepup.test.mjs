import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
const html=readFileSync(new URL('../src/index.src.html',import.meta.url),'utf8');
function part(a,b){const i=html.indexOf(a),j=html.indexOf(b,i);assert.ok(i>=0&&j>i,a);return html.slice(i,j)}
function game(save){
  const c={save,STAGES:[{seeds:80,waves:15},{seeds:400,waves:20}],COPIES:8,PLANT:[{a:'r',tier:'rare'},{a:'e',tier:'epic'},{a:'m',tier:'mythic'},{a:'s',tier:'secret'},{a:'x',tier:'epic'}],
    keep(){c.kept=(c.kept||0)+1},queueAuto(){},paid:null,owned:k=>!!save.inv[c.PLANT[k].a],potOf:k=>(save.inv[c.PLANT[k].a]?.c||1)-1};
  runInNewContext('var '+part('LOST=.5,','/* lost: this run').replace('const lostPay','var lostPay')+part('const COPY=','const RANK=').replace(/const /g,'var '),c);return c}
const fresh=()=>({seeds:0,sap:0,won:[],inv:{r:{c:1},e:{c:7},m:{c:8},s:{c:1}}});
test('a lost run pays half a win at most, by waves cleared, once per game',()=>{
  const c=game(fresh());
  assert.equal(c.lostPay(2,4),0);assert.equal(c.lostPay(2,5),50);assert.equal(c.lostPay(2,19),190);assert.equal(c.lostPay(1,14),37);
  c.consoled(2,'g1',10);assert.equal(c.save.seeds,100);c.consoled(2,'g1',12);assert.equal(c.save.seeds,100);
  c.save.won.push('g2');c.consoled(2,'g2',19);assert.equal(c.save.seeds,100);   // that game was already paid as a win
  c.consoled(2,'g3',3);c.consoled(2,'',9);c.consoled(2,'g4',NaN);c.consoled(9,'g5',9);assert.equal(c.save.seeds,100)
});
test('Sap buys a copy of an owned Rare, Epic or Mythic, up to full potential',()=>{
  const c=game(fresh());
  assert.equal(c.buyCopy(1),false);c.save.sap=700;
  assert.equal(c.buyCopy(1),true);assert.equal(c.save.inv.e.c,8);assert.equal(c.save.sap,400);
  for(const k of[1,2,3,4])assert.equal(c.buyCopy(k),false);   // full, full, a Secret, not owned
  assert.equal(c.buyCopy(0),true);assert.equal(c.save.sap,320);assert.equal(c.save.inv.x,undefined)
});
