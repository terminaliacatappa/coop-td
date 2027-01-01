import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
test('all inline scripts in the shipped page compile together',()=>{
  const page=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const scripts=Array.from(page.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi),m=>m[1]);
  assert.ok(scripts.length);
  new Script(scripts.join('\n;\n'))
})
import {runInNewContext} from 'node:vm';
const read=name=>readFileSync(new URL('../src/'+name,import.meta.url),'utf8');
const html=read('index.src.html'),extras=read('extras.js');
test('three weekly maps rotate, launch the chosen stage and pay only once',()=>{
  const ctx={tripReset:null,assert,Date,save:{stats:{},seeds:0,sap:0},queueAuto(){},keep(){},S:{},activeChallenge:null,
    STAGES:Array.from({length:7},(_,i)=>({tag:i+1})),team:[0],done:7,opens:n=>n+1,START:300,ruleBlock:()=>'',potOf:()=>0,qOf:()=>0,grown:()=>({cost:80}),
    pop(){},show(){},stop(){},bars(){},choose(){},hub(){},mode:'menu',toast(){},want:99,stage:99,setStage:n=>ctx.stage=n,soloGo:()=>ctx.stage=ctx.want,bar(){}};
  const btn={dataset:{week:1}};ctx.$=()=>({querySelectorAll:()=>[btn],firstChild:{classList:{add(){}}}});
  runInNewContext(html.slice(html.indexOf('function tripReset('),html.indexOf('// A weekly team'))+extras,ctx);
  const a=ctx.thisWeek(Date.now()),b=ctx.thisWeek(Date.now()+7*86400000);
  assert.equal(new Set(a.map(c=>c.stage)).size,3);
  assert.equal(new Set([...a,...b].map(c=>c.rule)).size,6);
  ctx.weekly();btn.onclick();assert.equal(ctx.stage,a[1].stage);
  ctx.S.challenge=ctx.activeChallenge;ctx.claimWeekly();ctx.claimWeekly();
  assert.equal(ctx.save.seeds,a[1].seeds);assert.equal(ctx.save.sap,a[1].sap);
  ctx.S.challenge=b[1];ctx.claimWeekly();assert.equal(ctx.save.seeds,a[1].seeds)
});
test('mastery uses existing distinct game totals',()=>{
  const ctx={save:{stats:{units:{cat:{g:0}}}},PLANT:[{a:'cat'}]};
  runInNewContext(extras,ctx);
  for(const [i,n] of [0,5,15,30,60,100].entries()){
    ctx.save.stats.units.cat.g=n;assert.equal(ctx.masterRank(0),i)
  }
})
test('guest reports show the current run only and group identical units by player',()=>{
  let view='',notice='';
  const ctx={mode:'guest',me:1,PLANT:[{n:'Cat'}],NAME:['Host','Guest'],gameNow:()=>({i:'current'}),
    playerName:n=>n,pop:html=>view=html,toast:t=>notice=t,guestReport:{id:'old',w:15}};
  runInNewContext(extras,ctx);ctx.battleReport({wave:15});assert.match(notice,/Waiting/);
  ctx.guestReport={id:'current',w:15,rows:[0,1].map(p=>({p,k:0,kills:2,damage:200,spent:100,income:20,time:4,active:3}))};
  ctx.battleReport({wave:15});assert.match(view,/Host/);assert.match(view,/You/);
  assert.match(view,/2.0 damage\/gold/);assert.match(view,/75%/);
  assert.equal(view.match(/<b>Cat<\/b>/g).length,2)
})
