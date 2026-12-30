import * as T from 'three'
const ui=id=>document.getElementById(id),canvas=ui('view'),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
const scene=new T.Scene(),cam=new T.PerspectiveCamera(38,1,2,14000)
const sun=new T.DirectionalLight(0xffefd0,2.05)
sun.position.set(-450,850,300)
scene.add(sun,new T.HemisphereLight(0xfffce9,0xb8e2ed,1.82))
const pi=Math.PI,tau=pi*2,{sin,cos}=Math,clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
let seed=326
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
// Static scenery and animated pieces use separate instanced batches per shape.
const shapes={ball:new T.DodecahedronGeometry(1),box:new T.BoxGeometry(2,2,2),disc:new T.CylinderGeometry(1,1,2,24),cone:new T.CylinderGeometry(.32,1,2,8),loop:new T.TorusGeometry(1,.042,5,48),gem:new T.OctahedronGeometry(1)}
shapes.range=new T.TorusGeometry(1,.005,4,100)
shapes.patch=new T.CylinderGeometry(1,1,2,7)
const mat=new T.MeshStandardMaterial({flatShading:true,roughness:1}),bright=new T.MeshBasicMaterial()
const obj=new T.Object3D(),root=new T.Object3D(),color=new T.Color(),moving={},fixed={}
let batches=moving
function origin(x=0,y=0,z=0,s=1,a=0){
 root.position.set(x,y,z);root.rotation.y=a;root.scale.setScalar(s);root.updateMatrix()
}
function part(type,c,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0){
 let m=batches[type]
 if(!m||m.count===m.instanceMatrix.count){
  const n=new T.InstancedMesh(shapes[type],type==='range'||type==='loop'||type==='gem'?bright:mat,m?m.count*2:64)
  n.frustumCulled=false;n.count=0
  if(m){n.instanceMatrix.array.set(m.instanceMatrix.array);n.setColorAt(0,color);n.instanceColor.array.set(m.instanceColor.array);n.count=m.count;scene.remove(m);m.dispose()}
  scene.add(n);m=batches[type]=n
 }
 obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,rz);obj.updateMatrix()
 m.setMatrixAt(m.count,obj.matrix.premultiply(root.matrix));m.setColorAt(m.count++,color.set(c))
}
const ball=(...a)=>part('ball',...a),box=(...a)=>part('box',...a),disc=(...a)=>part('disc',...a),ring=(x,z,r,c,y=5)=>part(r>90?'range':'loop',c,x,y,z,r,r,r,pi/2)
function limb(c,x,y,z,X,Y,Z,w){
 const v=new T.Vector3(X-x,Y-y,Z-z),len=v.length()
 const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
 part('cone',c,(x+X)/2,(y+Y)/2,(z+Z)/2,w,len/2,w,e.x,e.y,e.z)
}
function flush(){for(const m of Object.values(batches)){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}}
function clear(){for(const m of Object.values(moving))m.count=0;origin()}
const bark=0x84462b,cream=0xffeec0,dark=0x242237,gold=0xffc133
function tree(i,time=0){
 const holy=i===5,pal=[[0x246a46,0x469552,0x90c543],[0x165a47,0x278460,0x60b563],[0xa1aa25,0xffbc26,0xffde54],[0x207753,0x67aa37,0xc6cc39]][i-2]
 const wood=holy?0x803c28:bark
 limb(wood,0,0,0,-4,78,3,14)
 for(let j=0;j<7;j++){
  const a=j*2.4
  limb(wood,0,18,0,cos(a)*29,holy?-13:0,sin(a)*29,7)
 }
 if(holy){
  // Tiered, broad horizontal branches with individual paddle-shaped leaves.
  for(let j=0;j<16;j++){
   const a=j*2.4,y=35+j*4.6,r=47+11*cos(j*3.8)-(j>12?13:0),x=r*cos(a),z=r*sin(a)
   limb(wood,-3,y-16,0,x,y,z,5)
   ball(pal[j%2],x*.76,y,z*.76,27,9,23)
   for(let n=0;n<10;n++){
    const b=n*2.4+j,u=n*2.6
    ball((j*10+n)%17===0?0xe74e26:(n+j)%8===0?gold:pal[1+n%2],x+cos(b)*u,y+8-n*.55,z+sin(b)*u,12,3,6,0,-b,.24)
   }
  }
  ring(0,0,39,0xffd750,126)
  for(let j=0;j<8;j++){const a=time+j*pi/4;part('gem',0xffee87,54*cos(a),30+35*sin(a*3)+35,54*sin(a),3,8,3)}
  part('gem',0xfff2ae,0,134,0,8,17,8)
 }else{
  for(let j=0;j<10;j++){
   const a=j*2.4,y=49+j*3.5,r=(j===9?0:28)*(i===3?.8:1),x=cos(a)*r,z=sin(a)*r
   limb(wood,0,27,0,x,y,z,7);ball(pal[Math.floor(j/4)],x,y,z,29,18,27,0,a)
   if(i===3)ball(0x582657,x*1.65,y-11,z*1.65,8)
   if(i===2)ball(0xff9436,x*1.65,y-8,z*1.65,5)
  }
 }
}
function animal(i,t){
 const cat=i===0,fur=cat?0xf49a35:0x87959e,face=cat?cream:dark
 ball(fur,0,18,-4,15,14,20)
 for(let j=0;j<7;j++)ball(j%2||!cat?fur:cream,9*sin(j*.5),15+j*4,-18-11*sin(j*.48),5)
 ball(fur,0,31,13,20,18,16)
 if(!cat)part('cone',fur,0,45,10,9,9,9,0,0,-.4)
 for(const s of [-1,1]){
  if(cat)part('cone',fur,12*s,45,12,8,10,7,0,0,-s*.25)
  else ball(dark,18*s,32,12,5)
  ball(face,s*6,29,24,10,10,6)
  ball(0x151423,s*8,33,29,3,4,2)
  ball(0xffffff,s*8+1,34,31,1)
  for(const f of [-1,1])ball(face,s*9,7+3*sin(t*12)*s*f,f*12,5,7,6)
 }
 ball(cat?0xa65a44:0xbe9991,0,26,30,3,2,2)
}
function human(k,t){
 const c=[0xd94657,0x2986cc,0xf89725,0x923eba,0x087970][k]||0xee4428,skin=0xd58958
 for(const s of [-1,1]){
  const walk=s*sin(t*11)
  limb(0x33415d,5*s,20,0,5*s,3,walk*7,5)
  box(0x36263b,s*5,3,walk*7+2,4,3,6)
  limb(skin,s*10,30,0,s*13,17,-walk*7,4)
 }
 part('cone',c,0,24,0,14,11,11,pi)
 ball(skin,0,42,1,11,11,10)
 ball(k===0?0x533541:c,0,49,-1,12,7,12)
 if(!k)ball(0x533541,0,54,-7,6)
 else box(c,0,49,10,10,1,6)
 for(const s of [-1,1])ball(dark,4*s,43,10,1.5,2,1)
 if(k===2||k===4)box(k===2?bark:gold,0,24,-12,10,11,6)
 if(k===3||k===kind.mower){
  box(k===3?0x395563:0xf83d29,0,11,4,8,5,22)
  for(const s of [-1,1])disc(dark,0,10,4+s*18,10,3,10,0,0,pi/2)
 }
 if(k===4)limb(dark,12,17,0,12,8,26,6)
}
function world(){
 batches=fixed;origin()
 box(0x409e9e,500,-80,1400,9500,2,9500)
 for(let j=0;j<1600;j++)box(j%2?0x66bdb2:0x359590,rnd()*5300-2150,-77,rnd()*6100-1650,10+rnd()*40,.4,3)
 box(0x985941,500,-46,1400,499,39,1399)
 box(0x629540,500,-9,1400,500,8,1400)
 box(0x9ccb57,500,-1,1400,500,1,1400)
 for(let j=0;j<600;j++){
  const x=rnd()*1000,z=rnd()*2800
  part('patch',j%2?0x96c552:0xa3cf59,x,.05,z,15+rnd()*36,.05,13+rnd()*28)
  if(j%7===0&&laneDist(x,z)>50)for(let n=0;n<4;n++){
   const u=x+rnd()*24,v=z+rnd()*17
   part('cone',0x609838,u,5,v,3,7,3,.4)
   if(n===0)ball(j%3?cream:0xff7548,u,11,v,4)
  }
 }
 // Road ribbons follow the same rounded centerline used for combat.
 for(const [width,h,c] of [[36,.5,0x86ac46],[32,1,0xbb8352],[29,1.6,0xf1c281],[22,1.9,0xf8d295]]){
  const pos=[],idx=[]
  path.forEach(([x,z],j)=>{
   const a=path[j-1]||path[j],b=path[j+1]||path[j],ang=Math.atan2(b[1]-a[1],b[0]-a[0])
   for(const s of [-1,1])pos.push(x-s*width*sin(ang),h,z+s*width*cos(ang))
   const p=2*j;if(j)idx.push(p-2,p-1,p,p,p-1,p+1)
  })
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx)
  scene.add(new T.Mesh(g,new T.MeshBasicMaterial({color:c,side:T.DoubleSide})))
 }
 for(let j=0;j<path.length;j+=5){
  const [x,z]=path[j]
  part('patch',0xe9b778,x+rnd()*24-12,2,z+rnd()*24-12,2+rnd()*5,.1,3)
 }
 for(const d of [166,354,690,1050,1450]){
  const [x,z]=at(d),[u,v]=at(d+5);origin(x,3,z,1,Math.atan2(u-x,v-z))
  for(const s of [-1,1])box(0xfff2c5,6*s,0,0,3,1,10,0,-s*.74)
 }
 origin()
 for(const [w,h,c] of [[201,2,0x648e45],[191,3,0xf7d394],[182,4,0x48c7bf],[156,5,0x23a9b0],[125,6,0x19939d]])disc(c,500,h,800/K,w,.5,w*1.4)
 for(let j=0;j<38;j++){
  const a=j*2.4,r=65+rnd()*94,x=500+cos(a)*r,z=800/K+sin(a)*r*1.4
  disc(0x65bb64,x,7,z,12,1,10)
  if(j%3===0)ball(0xff8ca6,x,12,z,7,6,7)
  else box(0x89e2d3,x,7,z+14,12,.3,1)
 }
 for(let j=0;j<126;j++){
  const x=j<90?(j%2?4:996):rnd()*1000,z=j<90?rnd()*2800:(j%2?6:2794)
  if(laneDist(x,z)<86)continue
  origin(x,0,z,.42+rnd()*.6,j)
  ball(0x537e3b,0,1,0,56,3,49)
  if(j%3===0)tree(2)
  else for(let n=0;n<4;n++)ball([0x25684c,0x458e40,0x76af42,0x99be43][n],rnd()*45-22,n*6,rnd()*42-21,27,23,23)
 }
 origin(HOME[0],0,HOME[1],1.85);tree(2);ring(0,0,49,0xa0ffe2)
 origin(50,0,250/K)
 for(const s of [-1,1]){
  box(bark,0,46,s*48,8,46,8);box(cream,0,12,s*48,12,12,12)
  ball(0xff622b,0,66,s*31,9,13,9)
 }
 box(bark,0,85,0,22,6,70)
 for(const s of [-1,1])box(0xc7492d,s*14,100,0,19,5,77,0,0,-s*.5)
 box(0x763626,0,111,0,5,4,80)
 flush();batches=moving;origin()
}
function model(i,t){if(i<2)animal(i,t);else tree(i,t)}
const labels=['Kampung','Langur','Tembusu','Mangosteen','Angsana','Ketapang']
let choice=null,focus=null,preview=null,bonus=false,fx=[],elapsed=0,notice='',until=0
function select(k,t=null){
 choice=k;focus=t;preview=null;notice=''
 for(const [j,b] of [...ui('deck').children].entries())b.classList.toggle('active',team[j]===choice)
 controls()
}
function button(parent,label,fn,primary=false){
 const b=document.createElement('button');b.textContent=label;b.onclick=fn
 if(primary)b.className='primary'
 ui(parent).append(b);return b
}
function msg(s){notice=s;until=performance.now()+1850}
function controls(){
 ui('actions').replaceChildren()
 const t=focus
 if(t){
  const orders=ordersOf(row(t))
  if(orders.length)button('actions',AIM[t.o].n,()=>{act(0,t.id,'aim',orders[(orders.indexOf(t.o)+1)%orders.length]);controls()})
  button('actions',t.l<TOP?'Upgrade · '+upCost(t):'Max level',()=>{msg(act(0,t.id,'up'));controls()},true).disabled=t.l===TOP
  button('actions','Sell · '+sellFor(t),()=>{act(0,t.id,'sell');select(null)})
  button('actions','×',()=>select(null))
 }else if(choice!==null)button('actions','Cancel',()=>select(null))
 else if(!S.wave&&!bonus&&!S.towers.length)button('actions','Try The Ketapang  ·  +50 gold',()=>{bonus=true;S.gold[0]+=50;select(team[5])})
}
function deck(){
 renderer.setSize(144,144,false)
 for(const [i,k] of team.entries()){
  clear();model(i,0)
  const h=i<2?28:i===5?69:48,d=i<2?100:i===5?282:180
  cam.position.set(.38*d,h+.35*d,.87*d);cam.lookAt(0,h,0)
  flush();renderer.render(scene,cam)
  const b=button('deck','',()=>{});b.title=PLANT[k].n+' · '+PLANT[k].d
  b.innerHTML='<img draggable=false alt="" src="'+canvas.toDataURL()+'"><span>'+labels[i]+'</span><b>● '+PLANT[k].cost+'</b>'
  let start
  b.onpointerdown=e=>{if(points.size)return;start=[e.clientX,e.clientY];b.setPointerCapture(e.pointerId);select(k)}
  b.onpointermove=e=>{if(start)preview=ground(e.clientX,e.clientY)}
  b.onpointercancel=()=>{start=null;preview=null}
  b.onpointerup=e=>{if(start&&e.clientY<ui('deck').getBoundingClientRect().top-12)tap(e.clientX,e.clientY);start=null;preview=null}
  b.onclick=e=>{if(!e.detail)select(k)}
 }
 clear()
}
const camera={x:500,z:740,yaw:0,pitch:1.01,d:1500},ray=new T.Raycaster(),groundPlane=new T.Plane(new T.Vector3(0,1,0),0)
function updateCam(){
 const {x,z,yaw,pitch,d}=camera
 cam.position.set(x+sin(yaw)*cos(pitch)*d,sin(pitch)*d,z+cos(yaw)*cos(pitch)*d)
 cam.lookAt(x,0,z);cam.updateMatrixWorld()
}
function ground(x,y){
 ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},cam)
 const p=ray.ray.intersectPlane(groundPlane,new T.Vector3())
 return p&&[p.x,p.z]
}
function center(full=false){
 Object.assign(camera,{x:500,z:full?1620:innerWidth>innerHeight?560:860,yaw:0,pitch:full?1.32:.98,d:full?Math.max(5550,1850/cam.aspect):Math.max(1300,1540/cam.aspect)})
 updateCam()
}
function size(){
 renderer.setPixelRatio(Math.min(1.75,devicePixelRatio));renderer.setSize(innerWidth,innerHeight,false)
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();center()
}
function zoom(v){camera.d=clamp(camera.d*v,240,Math.max(5600,1900/cam.aspect));updateCam()}
function tap(x,y){
 const p=ground(x,y);if(!p)return
 if(choice!==null){
  const result=place(0,...p,choice)
  if(result.no)return msg(result.no)
  select(null,result.t);return
 }
 let nearest=null,min=Infinity
 for(const t of S.towers){
  for(const [u,v,h] of [[t.x,t.y,0],[t.px??t.x,t.py??t.y,row(t).pet==='god'?87:row(t).pet?28:54]]){
   const pt=new T.Vector3(u,h,v).project(cam)
   const dist=Math.hypot(x-(pt.x+1)*innerWidth/2,y-(1-pt.y)*innerHeight/2)
   if(pt.z<1&&dist<min&&dist<Math.max(23,innerHeight*55/camera.d)){nearest=t;min=dist}
  }
 }
 select(null,nearest)
}
const points=new Map()
let didPan=false,down
function gesture(){
 const [a,b]=points.values()
 if(!b)return [...a,0,0]
 return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(1,Math.hypot(b[0]-a[0],b[1]-a[1])),Math.atan2(b[1]-a[1],b[0]-a[0])]
}
canvas.onpointerdown=e=>{
 if(points.size>=2)return
 canvas.setPointerCapture(e.pointerId)
 down=[e.clientX,e.clientY];points.set(e.pointerId,down);didPan=points.size>1
}
canvas.onpointermove=e=>{
 if(!points.has(e.pointerId))return
 const [a,b,r,angle]=gesture()
 if(!didPan&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<5)return
 didPan=true;points.set(e.pointerId,[e.clientX,e.clientY])
 const [x,y,s,rot]=gesture()
 if(s){
  camera.yaw+=rot-angle;camera.pitch=clamp(camera.pitch+(y-b)*.005,.42,1.48);zoom(r/s)
 }else if(e.shiftKey||e.buttons===2){
  camera.yaw-=(x-a)*.008;camera.pitch=clamp(camera.pitch+(y-b)*.006,.42,1.48)
 }else{
  const p=ground(a,b),q=ground(x,y)
  if(p&&q){camera.x=clamp(camera.x+p[0]-q[0],0,W);camera.z=clamp(camera.z+p[1]-q[1],0,H)}
 }
 updateCam()
}
canvas.onpointerup=e=>{if(points.delete(e.pointerId)&&!didPan)tap(e.clientX,e.clientY)}
canvas.onpointercancel=e=>{points.delete(e.pointerId);didPan=true}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001))}
ui('reset').onclick=()=>center(camera.d<5300)
ui('plus').onclick=()=>zoom(.7);ui('minus').onclick=()=>zoom(1.42)
ui('speed').onclick=()=>{S.speed=SPEEDS[(SPEEDS.indexOf(S.speed)+1)%SPEEDS.length]}
ui('go').onclick=()=>{if(canSend()){sendWave();controls()}}
const sheet=ui('sheet')
function panel(){
 sheet.innerHTML='<small>Catappa 3D · Botanic Gardens</small><h2>'+(S.over?S.won?'Garden defended':'The banyan fell':'Tanglin Gate')+'</h2><p>'+(S.over?'Wave '+S.wave+' · '+S.lives+' lives remaining':'Defend the banyan through 15 waves. Drag a unit onto grass, or select it and tap. Tap a base to manage it.<br><br>Drag to pan. Pinch to zoom, twist to rotate and slide two fingers to tilt. On desktop, use the wheel and Shift-drag. Tap ⌖ for the full route.')+'</p>'
 if(!S.over)button('sheet','Resume',()=>sheet.close(),true)
 if(S.won)button('sheet','Endless',()=>{S.over=S.won=false;S.free=true;S.next=BREAK;sheet.close()},true)
 button('sheet','Restart',()=>{sheet.close();init()})
 sheet.showModal()
}
sheet.oncancel=e=>{if(S.over)e.preventDefault()}
ui('help').onclick=panel
function init(){S=newGame();bonus=false;fx=[];elapsed=0;select(null);center()}
function hud(){
 const put=(id,s)=>{if(ui(id).textContent!==s)ui(id).textContent=s}
 put('gold','● '+S.gold[0]);put('lives','♥ '+S.lives);put('speed',S.speed+'×')
 put('wave',S.wave+(S.free?' / ∞':' / 15'))
 put('go',!S.wave?'Start wave':S.next===null?'Final wave':'Next · '+Math.ceil(S.next))
 ui('go').disabled=!canSend()
 put('tip',notice&&performance.now()<until?notice:choice!==null?(choice===team[5]?'Apotheotic · ':'')+PLANT[choice].n+' · Tap grass to deploy':focus?row(focus).n+' · Lv '+focus.l:!S.wave?'Drag a unit onto grass · Pinch to zoom':'')
}
function shots(){
 for(const [id,target,x,z] of S.shots){
  const t=S.towers.find(o=>o.id===id);if(!t)continue
  const p=row(t),u=t.px??t.x,v=t.py??t.y
  fx.push({x,z,u,v,start:S.t,c:p.pet==='god'?gold:p.c,beam:target===-1,duration:p.pet==='god'?target===-1?.4:.95:p.pet?.22:air(p,Math.hypot(x-u,z-v)),h:p.pet&&p.pet!=='god'?24:80})
 }
 S.shots.length=0
}
function drawUnits(){
 clear()
 for(const t of S.towers){
  const i=team.indexOf(t.k),x=t.px??t.x,z=t.py??t.y,r=t.rite,age=r?S.t-r.t0:0
  origin()
  disc(0x577338,t.x,3,t.y,25,1,25);ring(t.x,t.y,24,t===focus?gold:0xcaffdf,7)
  if(t===focus)ring(t.x,t.y,reach(t),0xfff198,8)
  for(let j=0;j<t.l;j++)part('gem',gold,t.x+(j-(t.l-1)/2)*10,9,t.y+19,4,6,4)
  let h=0
  if(i===5){
   h=22+5*sin(S.t*2)
   if(r?.kind===1){
    if(age<GOD.impact)h+=140*sin(pi*age/GOD.impact)
    else if(age<1.8)ring(r.x,r.y,10+(age-GOD.impact)*225,0xffffb2,10)
    for(const p of pillars(row(t),t.l,r.d)){
     const f=(age-p.t)/.5;if(f>0&&f<1)part('gem',0xffdc56,p.x,65,p.y,16,130*sin(pi*f),16)
    }
   }else if(r){
    for(const p of husks(row(t),t.l,r.d)){
     if(age>p.rise&&age<p.land){
      const y=p.hang*Math.min(1,(age-p.rise)*2,(p.land-age)/.26)
      part('gem',0xffea8a,p.x,y,p.y,12,34,12,0,0,p.tilt)
     }
    }
   }
  }
  if(!row(t).pet)disc(0x74983d,x+7,1,z, i<2?17:35,.4,i<2?11:25)
  origin(x,h+5,z,(i<2?1.2:1)*(1+(t.l-1)*.1),i<2?t.m*.65:0)
  model(i,S.t)
 }
 for(const e of S.en){
  const [x,z]=e.at,[u,v]=at(e.d+3),s=KIND[e.k].w/28
  origin(x,4,z,s,Math.atan2(u-x,v-z))
  disc(0xb89661,0,0,0,14,1,10);human(e.k,S.t+e.id)
  if(e.hp<e.max){
   origin(x,67*s,z,s,camera.yaw)
   box(dark,0,0,0,18,3,2);box(0xff6448,0,1,2,18*e.hp/e.max,2,2)
  }
 }
 origin()
 fx=fx.filter(p=>{
  const f=(S.t-p.start)/p.duration
  if(f>=1){if(S.t-p.start>p.duration+.25)return false;ring(p.x,p.z,10+(S.t-p.start-p.duration)*90,0xfff7a2,9)}
  else if(p.beam)part('gem',0xffed74,p.x,190,p.z,20,350,20)
  else part('gem',p.c||gold,p.u+(p.x-p.u)*f,p.h*(1-f)+15+65*sin(pi*f),p.v+(p.z-p.v)*f,9,14,9)
  return true
 })
 if(preview&&choice!==null){
  ring(...preview,PLANT[choice].r,blocked(...preview,choice,S.towers)?0xff4338:0xffffff)
  ring(...preview,PLANT[choice].up,0xffea92)
 }
 flush()
}
let last=performance.now()
function render(time){
 const dt=clamp((time-last)*.001,0,.35);last=time
 if(!sheet.open&&!document.hidden){
  elapsed+=dt*S.speed
  while(elapsed>=TICK&&!S.over){if(S.wave){advanceWaves(TICK/S.speed);step();shots()}elapsed-=TICK}
  drawUnits();renderer.render(scene,cam);hud()
  if(S.over)panel()
 }
 requestAnimationFrame(render)
}
deck();world();size();init();addEventListener('resize',size);requestAnimationFrame(render)
