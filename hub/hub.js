/* The walkable hub: steering, the cat and the camera, taken over from the park in Rootbound After (play/game.js there).
   HubWalk(api) gives what src/hub.js needs. Everything is drawn into a small picture, which the page blows up without smoothing.
   Coordinates are the ground's own, 500 by 500, and a place's x, y is where it touches the ground. */
window.HubWalk=api=>{
'use strict';
const {buffer,ids,actors,version}=api;
const pic=document.createElement('canvas'),g=pic.getContext('2d',{alpha:false});
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const WALK=84,RUN=156,REST_DELAY=8,HOP_DURATION=.32;
const LOOK={pitch:31,scale:128,cx:0,cy:.65,headScale:1.34};
let places=HubScene.open(ids),{x,y}=HubScene.spawn,cameraX=x,cameraY=y,viewW=0,viewH=0,worker=null;
const cats=new Map();   // by player number: this player's own cat and, in a room, everyone else's
function noWorker(){worker?.terminate();worker=null;for(const c of cats.values())c.lost()}
if(window.Worker&&window.OffscreenCanvas)try{
  worker=new Worker('hub/worker.js?v='+version);
  worker.onerror=worker.onmessageerror=noWorker;
  worker.onmessage=({data})=>{const c=cats.get(data.id);if(c)c.got(data);else data.bitmap.close()};
  worker.postMessage({buffer})
}catch{noWorker()}
/* A cat: how it moves its legs, and its latest picture. The worker draws them; without one the page does. */
function makeCat(id,design){
  let rig=null,sprite=null,busy=false,bitmap=null,shown=null,dressed=false,painted=-Infinity;
  let yaw=-32,clip='Sit',time=0,from=null,blend=1,meow=-Infinity,idle=0,hop=1,runTime=0,runWeight=0,running=false,hasMoved=false,launch=0,heldFor=0,peak=0;
  const o={id,x,y,design,
    get yaw(){return yaw},set yaw(v){yaw=v},get run(){return runWeight},get meow(){return meow},set meow(t){meow=t},
    got(d){bitmap?.close();bitmap=d.bitmap;shown=d.pose;busy=false},
    lost(){bitmap?.close();bitmap=shown=null;busy=false;painted=-Infinity},
    gone(){bitmap?.close();bitmap=null;worker?.postMessage({id,drop:1})},
    turn(dx,dy,dt){const t=((-Math.atan2(dx,dy)*180/Math.PI-yaw+540)%360)-180;yaw=((yaw+clamp(t,-dt*950,dt*950)+540)%360)-180},
    step(now,dt,speed,velocity,thumb){
      const moving=speed>.001;
      running=moving&&speed>=(running?.66:.74);
      const rested=idle;idle=moving?0:idle+dt;
      const next=moving?'Walk':idle>=REST_DELAY?'Rest':'Sit';
      if(next!==clip){
        from=shown;
        if(moving){const settled=rested>.23||!hasMoved;hop=running&&settled?0:1;launch=settled&&!running&&thumb?.32:0;heldFor=peak=0;hasMoved=true;runTime=0}
        else{launch=0;hop=1;runWeight=0}
        clip=next;time=0;blend=from?0:1;painted=-Infinity
      }
      if(launch>0){
        if(!thumb||speed<peak-.1)launch=0;
        else if(running){hop=0;launch=0;painted=-Infinity}
        else{if(speed>peak+.025){peak=speed;heldFor=0}heldFor+=dt;launch=heldFor>=.12?0:launch-dt}
      }
      blend=Math.min(1,blend+dt/(clip==='Rest'?.72:moving?.13:1/6));hop=Math.min(1,hop+dt/HOP_DURATION);
      runWeight+=((moving?smooth((speed-.62)/.22):0)-runWeight)*(1-Math.exp(-dt*22));
      time+=dt*(moving?Math.min(1.72,velocity/50):1);runTime+=dt*velocity/106;
      const rate=id===own?30:18,period=1000/(hop<1||moving||blend<1||now-meow<500?rate:id===own?12:6);
      if(busy||now-painted<period-.5)return;
      const pose={...LOOK,clip,time,fromPose:blend<1?from:null,blend:clip==='Sit'?blend:smooth(blend),runWeight,runTime,hopWeight:smooth(hop*4)*smooth((1-hop)*3),hopTime:.28+.54*hop,
        lift:.64*hop*(1-hop),yaw,headLift:16+Math.max(0,1-(now-meow)/370)*17};
      if(worker){busy=true;worker.postMessage({id,pose,design:dressed?null:o.design});dressed=true}
      else{if(!rig){sprite=document.createElement('canvas');sprite.width=sprite.height=120;rig=HubCat.rig(sprite,buffer);rig.update(o.design)}rig.draw(pose);shown=rig.pose}
      painted=Number.isFinite(painted)&&now-painted<period*1.5?painted+period:now
    },
    draw(c,px,py,now){
      const im=bitmap||sprite;if(im)c.drawImage(im,px-49,py-61,98,98);
      const age=now-meow;if(age<520){const r=12+age*.065;c.strokeStyle='rgba(255,239,173,'+(1-age/520)+')';c.beginPath();c.ellipse(px,py,r,r*.61,0,0,7);c.stroke()}
    }};
  cats.set(id,o);return o
}
let own=0,cat=makeCat(own,api.coat(own));
/* Who is here. n is this player's number, list everyone else's. Each number has a coat of its own. */
function crowd(n,list){
  if(n!==own){for(const c of cats.values())c.gone();cats.clear();own=n;if(!walked)x=HubScene.spawn.x+[0,-24,24,48][n&3];cat=makeCat(own,api.coat(own))}
  for(const[id,c]of cats)if(id!==own&&!list.includes(id)){c.gone();cats.delete(id)}
  for(const id of list)if(id!==own&&!cats.has(id)){const c=makeCat(id,api.coat(id));c.x=c.tx=HubScene.spawn.x+[-42,42,-20,20][id&3];c.y=c.ty=HubScene.spawn.y+24}
}
/* Where another player is by now, as they last said */
function heard(id,u,v,yaw,meows,now){const c=cats.get(id);if(!c||id===own)return;c.tx=clamp(u,20,480);c.ty=clamp(v,200,460);c.look=yaw;if(c.meows!==undefined&&c.meows!==meows)c.meow=now;c.meows=meows}
/* ---------- steering ---------- */
const keys=new Set(),MOVES=['ShiftLeft','ShiftRight','KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
const down=(a,b)=>Number(keys.has(a)||keys.has(b));
let pad=null,knob=null,box=null,pointer=null,stickX=0,stickY=0,trip=null,eye=null,walked=0;
function moveStick(e){
  if(e.pointerId!==pointer)return;
  const radius=box.width*.32,u=e.clientX-box.left-box.width/2,v=e.clientY-box.top-box.height/2;
  const len=Math.hypot(u,v),gain=Math.max(0,(Math.min(1,len/radius)-.1)/.9)/(len||1),k=Math.min(1,radius/(len||1));
  stickX=u*gain;stickY=v*gain;if(gain)trip=eye=null;
  knob.style.transform='translate('+u*k+'px,'+v*k+'px)'
}
function release(e){if(e&&e.pointerId!==pointer)return;pointer=null;stickX=stickY=0;if(knob)knob.style.transform=''}
function letGo(){keys.clear();release();trip=null}
function wire(p,k){
  letGo();pad=p;knob=k;
  /* A finger the phone never reported as lifted must not block the next one */
  pad.onpointerdown=e=>{if(!api.live()||e.button)return;e.preventDefault();release();box=pad.getBoundingClientRect();pointer=e.pointerId;try{pad.setPointerCapture(pointer)}catch{}moveStick(e)};
  pad.onpointermove=moveStick;pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=release
}
for(const n of ['blur','pagehide'])addEventListener(n,letGo);
document.addEventListener('visibilitychange',letGo);
addEventListener('keydown',e=>{
  if(!api.live()||e.altKey||e.ctrlKey||e.metaKey)return;
  if(MOVES.includes(e.code)){e.preventDefault();keys.add(e.code);if(!e.code.startsWith('Shift'))trip=eye=null;return}
  if(e.code==='KeyE'||(e.code==='Space'||e.code==='Enter')&&!(e.target.closest&&e.target.closest('button'))){e.preventDefault();if(!e.repeat)api.act()}
});
addEventListener('keyup',e=>keys.delete(e.code));
/* ---------- walking ---------- */
const door=s=>s.y>430?[s.x,s.y-20]:[s.x,s.y+s.ry+6];
const gap=s=>{const[a,b]=door(s);return Math.min(Math.hypot(x-a,y-b),Math.hypot(x-s.x,y-s.y))};
function near(){let best=null,m=34;for(const s of places){const d=gap(s);if(d<m){m=d;best=s}}return best&&best.id}
const placeOf=id=>places.find(s=>s.id===id);
/* Walks to a place and calls then() there. If something is in the way for too long, it counts as there. */
function go(id,then){const s=placeOf(id);if(!s)return then();eye=null;trip={to:door(s),left:3.2,then}}
function step(now,dt){
  let dx=stickX,dy=stickY,arrived=null;
  if(pointer===null){dx=down('ArrowRight','KeyD')-down('ArrowLeft','KeyA');dy=down('ArrowDown','KeyS')-down('ArrowUp','KeyW')}
  let mag=Math.hypot(dx,dy),speed=pointer===null&&mag?(down('ShiftLeft','ShiftRight')?1:.68):Math.min(1,mag),boost=1;
  if(trip){
    dx=trip.to[0]-x;dy=trip.to[1]-y;mag=Math.hypot(dx,dy);speed=1;boost=1.35;trip.left-=dt;
    if(mag<5||trip.left<=0){arrived=trip.then;trip=null;speed=0}
  }
  const velocity=boost*(speed<=.68?WALK*speed/.68:WALK+(RUN-WALK)*(speed-.68)/.32);
  if(speed>.001){
    dx/=mag;dy/=mag;const d=Math.min(dt*velocity,trip?mag:1e9),was=[x,y];({x,y}=HubScene.move(x,y,dx*d,dy*d));walked+=Math.hypot(x-was[0],y-was[1]);cat.turn(dx,dy,dt)
  }
  cat.x=x;cat.y=y;cat.step(now,dt,speed,velocity,pointer!==null);
  /* The others glide to where they were last heard of */
  for(const c of cats.values())if(c!==cat){
    const u=c.tx-c.x,v=c.ty-c.y,d=Math.hypot(u,v);let sp=0;
    if(d>150){c.x=c.tx;c.y=c.ty}else if(d>1.2){sp=Math.min(230,Math.max(40,d/.16));const k=Math.min(1,sp*dt/d);c.x+=u*k;c.y+=v*k;c.turn(u,v,dt)}else if(Number.isFinite(c.look))c.yaw=c.look;
    c.step(now,dt,sp?clamp(sp<=WALK?.68*sp/WALK:.68+.32*(sp-WALK)/(RUN-WALK),.1):0,sp,false)}
  const to=eye||[x,y],ease=1-Math.exp(-dt*(4.6+cat.run*2));
  cameraX+=(to[0]-cameraX)*ease;cameraY+=(to[1]-cameraY)*ease;
  return arrived
}
/* ---------- drawing ---------- */
const corner=()=>[clamp(Math.round(cameraX-pic.width/2),0,Math.max(0,500-pic.width)),clamp(Math.round(cameraY-pic.height*.46),0,Math.max(0,500-Math.ceil(pic.height*.7)))];
function fit(w,h){
  if(w===viewW&&h===viewH)return;viewW=w;viewH=h;
  const s=Math.max(Math.max(w,h)/500,.9*Math.max(1.8,Math.min(3.5,Math.min(w,h)/180)));
  pic.width=Math.max(1,Math.min(500,Math.round(w/s)));pic.height=Math.max(1,Math.min(500,Math.round(h/s)))
}
function paint(now){
  const w=pic.width,h=pic.height,[left,top]=corner(),visible=Math.min(h,500-top);
  const list=actors(now).map(a=>({x:a.x,y:a.y,draw(c,px,py){if(px>-40&&px<w+40&&py>-10&&py<h+50){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium';a.draw(c,px,py);c.imageSmoothingEnabled=false}}}));
  for(const c of cats.values())list.push({x:c.x,y:c.y,draw(q,px,py){c.draw(q,px,py,now)}});
  HubScene.draw(g,left,top,w,visible,now*.001,list);
  if(visible<h){
    const q=g.createLinearGradient(0,visible-24,0,h);q.addColorStop(0,'transparent');q.addColorStop(24/(h-visible+24),'#112d26');q.addColorStop(1,'#091f20');
    g.fillStyle=q;g.fillRect(0,visible-24,w,h-visible+24)
  }
}
/* Where the name of each place goes, in screen pixels, or null while it's out of view */
function tags(){
  const w=pic.width,h=pic.height,[left,top]=corner();
  return places.map(s=>{const px=s.x-left,py=s.y-top-s.height-4,out=px<8||px>w-8||py<34||py>h*.86;
    return{id:s.id,x:out?0:clamp(px/w,.17,.83)*viewW,y:out?0:py/h*viewH,out}})
}
/* The place whose building is under a spot on the screen */
function at(px,py){const[left,top]=corner(),u=left+px/viewW*pic.width,v=top+py/viewH*pic.height;
  const s=places.filter(s=>Math.abs(u-s.x)<s.rx+6&&v>s.y-s.height-4&&v<s.y+10).sort((a,b)=>b.y-a.y)[0];return s&&s.id}
/* The same for the players' names */
function names(){const w=pic.width,h=pic.height,[left,top]=corner();
  return[...cats.values()].map(c=>{const px=c.x-left,py=c.y-top+9;return{id:c.id,x:px/w*viewW,y:py/h*viewH,out:px<0||px>w||py<0||py>h*.86}})}
return{
  pic,fit,paint,step,tags,names,at,near,go,wire,letGo,crowd,heard,
  get walked(){return walked},
  get where(){return[Math.round(x*10)/10,Math.round(y*10)/10,Math.round(cat.yaw)]},
  open(list){places=HubScene.open(list)},
  meow(now){cat.meow=now},
  /* Turns the view to a place, or back to the cat */
  look(id){const s=id&&placeOf(id);eye=s?[s.x,s.y+30]:null},
  /* Straight there, from the list of places or with less motion */
  jump(id){const s=placeOf(id);if(s){[x,y]=door(s);cameraX=x;cameraY=y;trip=null}}
}};
