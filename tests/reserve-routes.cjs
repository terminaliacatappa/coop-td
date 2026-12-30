// node tests/reserve-routes.cjs — exercise the real stage, combat and host save code without a DOM.
const fs=require('node:fs'),assert=require('node:assert/strict')
const src=fs.readFileSync('src/index.src.html','utf8')
function part(a,b){
 const start=src.indexOf(a),end=src.indexOf(b,start)
 assert.ok(start>=0&&end>start,a)
 return src.slice(start,end)
}
const code=part('/* ---------- tuning','/* ---------- what this player owns')+
part('const row=t=>grown','/* ---------- Seeds:')+
part('/* ---------- simulation','/* ---------- progress:').replace('/*WORLDS*/',fs.readFileSync('src/worlds.js','utf8').split('function fieldState()')[0])+
part('function freeze(G,round)','function keepAll()')
const ROWS=new Map(),Q=new URLSearchParams(),hostP=0,me=0,links=[],listing=false,waitFor=false,mode='solo',save={load:0}
eval(`
const grown=k=>PLANT[k],loadout=()=>FIRST,potsOf=()=>({})
`+code+`
for(let n=1;n<=STAGES.length;n++){
 layout(n)
 assert.ok(cum.every((d,i)=>Number.isFinite(d)&&(!i||d>cum[i-1])),M.tag)
 if(n<=24){assert.equal(W,1000);continue}
 assert.ok(W>=1600)
 assert.equal(banyans(M).length,2)
 assert.equal(entrances(M).length,3)
 for(const [x,y] of M.homes){
  assert.ok(x>50&&x<W-50&&y>70&&y<MAP.h-50,M.tag)
  assert.ok(nearHome(x,y/K,10))
  assert.ok(blocked(x,y/K,team[0],[]))
 }
 for(const [j,[start,end]] of ways.entries()){
  const [x,y]=at(end),[u,v]=M.homes[M.dest[j]]
  assert.ok(Math.hypot(u-x,v-y*K)<70)
  assert.equal(wayAt(start),ways[j]);assert.equal(wayAt(end),ways[j])
  for(let d=start;d<=end;d+=55)assert.ok(laneDist(...at(d))<12,M.tag+' road '+j)
  S=newGame()
  S.en=[{id:1,k:kind.litter,w:1,hp:50,max:50,d:end-.1}]
  step()
  assert.equal(S.breach,M.dest[j]);assert.equal(S.lives,LIVES-1)
 }
 for(const [x,y] of M.closures.map(g=>g.line).map(([[x,y],[u,v]])=>[(x+u)/2,(y+v)/2]))assert.ok(blocked(x,y/K,team[0],[]))
 const lengths=ways.map(([start,end])=>Math.round(end-start))
 console.log(M.tag,W,lengths.join(','))
 for(const party of [1,4]){
  links.length=0
  for(let p=1;p<party;p++)links.push({pid:p})
  S=newGame()
  for(let wave=1;wave<=M.waves+3;wave++){
   if(wave>M.waves)S.free=true
   sendWave()
   const batch=S.queue.filter(o=>o.w===wave)
   assert.equal(batch.length,8+wave*2+2*pressure(wave)+bosses(wave).length)
   const used=new Set(batch.map(o=>o.way))
   assert.equal(new Set(batch.map(o=>M.dest[o.way])).size,2)
   for(const b of M.branches){
    assert.equal(used.has(b.middle),wave>=6,M.tag+' middle '+wave)
    assert.equal(used.has(b.flank),wave>=12,M.tag+' flank '+wave)
   }
   if(M.world===4)for(const o of batch)assert.equal(M.branches.some(b=>o.way===b.tide),!!(wave%2&&(o.k===kind.sheller||o.k===kind.angler)))
   if(wave===5||wave===11){
    const snapshot=S.queue.map(o=>o.way)
    S=thaw(JSON.parse(JSON.stringify(freeze(S,true))))
    assert.deepEqual(S.queue.map(o=>o.way),snapshot)
   }
  }
 }
}
layout(1);assert.equal(W,1000);assert.equal(ways.length,1)
console.log('All routes passed')
`)
