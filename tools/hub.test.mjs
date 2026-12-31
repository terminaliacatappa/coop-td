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
  for(const s of spots){assert.ok(plots[s.id],s.id);assert.match(scene,new RegExp('function '+s.id+'\\('),s.id)}
});
test('places stand apart',()=>{
  const a=Object.entries(plots);for(const[p,[x,y,rx,ry]]of a)for(const[q,[u,v,ru,rv]]of a)if(p<q)
    assert.ok(Math.hypot((x-u)/(rx+ru),(y-v)/(ry+rv))>1,p+' and '+q)
});
test('the files the hub fetches are there, and the page asks for the current ones',()=>{
  for(const f of ['src/freddie.glb','hub/hub.css','hub/cat.js','hub/scene.js','hub/hub.js','hub/worker.js'])assert.ok(existsSync(new URL('../'+f,import.meta.url)),f);
  assert.ok(!built.includes('/*HUBV*/'));assert.ok(!built.includes('/*HUB*/'))
});
