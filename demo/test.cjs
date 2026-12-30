const {execFileSync}=require('node:child_process')
const engine=execFileSync('python3',['-c','from build import engine;print(engine)'],{encoding:'utf8'})
global.document={hidden:false}
eval(engine+`
S=newGame()
for(const k of team){
 S.gold[0]+=1000
 let r=place(0,90+team.indexOf(k)*140,320,k)
 if(!r.t)throw Error(r.no)
 act(0,r.t.id,'up');act(0,r.t.id,'up')
}
sendWave()
for(let i=0;i<60000&&!S.over;i++){advanceWaves(TICK);step()}
console.log(S.wave,S.lives,S.won,S.t,S.shots.length)
if(!S.won) throw Error('failed')
`)
eval(engine+`
const assert=require('node:assert/strict')
S=newGame()
assert.equal(team.length,6)
assert.equal(S.gold[0],250)
assert.ok(place(0,500,1300,team[0]).no)
assert.ok(place(0,500,560,team[0]).no)
assert.ok(place(0,210,320,team[5]).no)
assert.equal(S.gold[0],250)
const cat=place(0,210,320,team[0]).t
assert.equal(S.gold[0],200)
act(0,cat.id,'up')
assert.equal(cat.l,2)
act(0,cat.id,'sell')
assert.equal(S.towers.length,0)
sendWave()
for(let i=0;i<30000&&!S.over;i++){advanceWaves(TICK);step()}
assert.ok(S.over&&!S.won)
console.log("Economy, placement and loss passed")
`)
