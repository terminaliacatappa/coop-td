/* The walkable hub: steering, the animals' walk and the camera. HubWalk(api) gives what src/hub.js needs, and src/hub.js draws the animals.
   Everything is drawn at the screen's own sharpness. Coordinates are the ground's own, see hub/scene.js, and a place's x, y is where it touches the ground. */
window.HubWalk=api=>{
'use strict';
const {ids,actors}=api;
const pic=document.createElement('canvas'),g=pic.getContext('2d',{alpha:false});
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const WALK=84,RUN=156,GAP=19;   // units a second, and between the animals of a herd
const{W:GW,H:GH}=HubScene;
let zoom=1,wide=1,high=1;   // CSS pixels per unit, and how many units fit on the screen
let places=HubScene.open(ids),{x,y}=HubScene.spawn,cameraX=x,cameraY=y,viewW=0,viewH=0,dense=1;
/* A call: rings in the player's colour over the ground and notes rising from the animal */
const CALL=1300;
function callArt(c,x,y,age,tint){
  c.save();const still=api.calm();
  for(let i=0;i<3;i++){const t=still?.35+i*.25:(age-i*170)/900;if(t<=0||t>=1)continue;const r=14+t*62;c.globalAlpha=1-t;
    c.beginPath();c.ellipse(x,y,r,r*.42,0,0,7);c.strokeStyle='#2b2233';c.lineWidth=5*(1-t)+1.4;c.stroke();c.strokeStyle=tint;c.lineWidth=3.4*(1-t)+.8;c.stroke()}
  for(let i=0;i<3;i++){const t=still?.4:(age-i*150)/1000;if(t<=0||t>=1)continue;
    const u=x+(i-1)*17+(still?0:Math.sin(t*6+i)*3),v=y-38-t*30-(i===1?9:0);c.globalAlpha=Math.min(1,t*6,(1-t)*2.5);
    for(const[col,w]of[['#2b2233',5],[tint,2.2]]){c.strokeStyle=c.fillStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(u+2.6,v);c.lineTo(u+2.6,v-10);c.lineTo(u+7,v-7.5);c.stroke();c.beginPath();c.ellipse(u,v,w>3?4.6:3.2,w>3?3.8:2.4,-.4,0,7);c.fill()}}
  c.restore()}
/* By player number: this player's own animals and, in a room, everyone else's. x, y is where the first one stands. */
const pals=new Map();
function makePal(id){
  let m=1,meow=-Infinity,going=-Infinity,tail=[],arts='';
  const o={id,x,y,get yaw(){return m*90},set yaw(v){if(Math.abs(v)>1)m=v<0?-1:1},get meow(){return meow},set meow(t){meow=t},
    turn(dx){if(Math.abs(dx)>.12)m=dx<0?-1:1},
    step(now,dt,speed){if(speed>.001)going=now;
      const herd=api.herd(id);if(arts!==herd.join()){arts=herd.join();tail=herd.slice(1).map((_,i)=>({x:o.x-m*GAP*(i+1),y:o.y,m,going:0}))}
      let a=o;for(const b of tail){const u=a.x-b.x,v=a.y-b.y,d=Math.hypot(u,v);if(d>400){b.x=a.x-m*GAP;b.y=a.y}else if(d>GAP+.2){b.x+=u*(1-GAP/d);b.y+=v*(1-GAP/d);b.going=now;if(Math.abs(u)>4)b.m=u<0?-1:1}a=b}},
    /* Everything of theirs to draw, each with its own depth */
    list(now){const herd=api.herd(id),one=(b,art,i)=>({x:b.x,y:b.y,cat:true,draw(c,px,py){
      api.draw(c,id,{art,walk:now-(i?b.going:going)<110,m:i?b.m:m,j:id*1.7+i,first:!i},px,py,now);
      if(!i&&now-meow<CALL)callArt(c,px,py,now-meow,api.tint(id))}});
      return[one(o,herd[0],0),...tail.map((b,i)=>one(b,herd[i+1]||herd[0],i+1))]}};
  pals.set(id,o);return o
}
let own=0,pal=makePal(own);
/* Who is here. n is this player's number, list everyone else's. */
function crowd(n,list){
  if(n!==own){pals.clear();own=n;x=HubScene.spawn.x+[0,-24,24,48][n&3];y=HubScene.spawn.y;pal=makePal(own)}
  for(const id of pals.keys())if(id!==own&&!list.includes(id))pals.delete(id);
  for(const id of list)if(id!==own&&!pals.has(id)){const c=makePal(id);c.x=c.tx=HubScene.spawn.x+[-42,42,-20,20][id&3];c.y=c.ty=HubScene.spawn.y+24}
}
/* Where another player is by now, as they last said */
function heard(id,u,v,yaw,meows,now){const c=pals.get(id);if(!c||id===own)return;c.tx=clamp(u,20,GW-20);c.ty=clamp(v,120,GH-90);c.look=yaw;if(c.meows!==undefined&&c.meows!==meows){if(api.called(id))c.meow=now}c.meows=meows}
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
/* In front of a place. At the gate each player of a room has a spot of their own. */
const door=s=>[s.x+(s.id==='fight'?[0,-26,26,-50][own&3]:0),s.y+13];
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
    dx/=mag;dy/=mag;const d=Math.min(dt*velocity,trip?mag:1e9),was=[x,y];({x,y}=HubScene.move(x,y,dx*d,dy*d));walked+=Math.hypot(x-was[0],y-was[1]);pal.turn(dx)
  }
  pal.x=x;pal.y=y;pal.step(now,dt,speed);
  /* The others glide to where they were last heard of */
  for(const c of pals.values())if(c!==pal){
    const u=c.tx-c.x,v=c.ty-c.y,d=Math.hypot(u,v);let sp=0;
    if(d>150){c.x=c.tx;c.y=c.ty}else if(d>1.2){sp=Math.min(230,Math.max(40,d/.16));const k=Math.min(1,sp*dt/d);c.x+=u*k;c.y+=v*k;if(Math.abs(u)>1)c.turn(u)}else if(Number.isFinite(c.look))c.yaw=c.look;
    c.step(now,dt,sp)}
  const to=eye||[x,y],ease=1-Math.exp(-dt*5.4);
  cameraX+=(to[0]-cameraX)*ease;cameraY+=(to[1]-cameraY)*ease;
  return arrived
}
/* ---------- drawing ---------- */
const corner=()=>{const k=zoom*dense,at=(c,size,part,all)=>size>=all?(all-size)/2:clamp(c-size*part,0,all-size);
  return[Math.round(at(cameraX,wide,.5,GW)*k)/k,Math.round(at(cameraY,high,.46,GH)*k)/k]};
/* w, h: the screen in CSS pixels. d: device pixels for each */
function fit(w,h,d){
  if(w===viewW&&h===viewH&&d===dense)return;viewW=w;viewH=h;dense=d;
  zoom=Math.max(w/GW,h/GH,.9*Math.max(1.8,Math.min(3.5,Math.min(w,h)/180)));wide=w/zoom;high=h/zoom;
  pic.width=Math.max(1,Math.round(w*d));pic.height=Math.max(1,Math.round(h*d))
}
function paint(now){
  const[left,top]=corner(),k=zoom*dense,list=actors(now);
  for(const c of pals.values())list.push(...c.list(now));
  g.setTransform(k,0,0,k,-left*k,-top*k);g.imageSmoothingEnabled=true;g.lineCap=g.lineJoin='round';
  HubScene.draw(g,left,top,wide,high,now*.001,list)
}
/* Where the name of each place goes, in screen pixels: over it, or as high as the buttons at the top allow */
function tags(){
  const[left,top]=corner();
  return places.map(s=>{const px=s.x-left,py=s.y-top-s.height-4,out=px<8||px>wide-8||(s.y-top)*zoom<104||py>high*.86;
    return{id:s.id,x:out?0:px*zoom,y:out?0:Math.max(96,py*zoom),out}})
}
/* The place whose drawing is under a spot on the screen */
function at(px,py){const[left,top]=corner(),u=left+px/zoom,v=top+py/zoom;
  const s=places.filter(s=>Math.abs(u-s.x)<s.rx+6&&v>s.y-s.height-4&&v<s.y+10).sort((a,b)=>b.y-a.y)[0];return s&&s.id}
/* Where a place is, in screen pixels, on the screen or off it */
function spot(id){const s=placeOf(id),[left,top]=corner();return s&&{x:(s.x-left)*zoom,y:(s.y-20-top)*zoom}}
/* The same for the players' names */
function names(){const[left,top]=corner();
  return[...pals.values()].map(c=>{const px=c.x-left,py=c.y-top+9;return{id:c.id,x:px*zoom,y:py*zoom,out:px<0||px>wide||py<0||py>high*.86}})}
return{
  pic,fit,paint,step,tags,names,at,spot,near,go,wire,letGo,crowd,heard,
  get walked(){return walked},
  get where(){return[Math.round(x*10)/10,Math.round(y*10)/10,pal.yaw]},
  open(list){places=HubScene.open(list)},
  meow(now){pal.meow=now},
  /* Turns the view to a place, or back to the player */
  look(id){const s=id&&placeOf(id);eye=s?[s.x,s.y+30]:null},
  home(){x=HubScene.spawn.x+[0,-24,24,48][own&3];y=HubScene.spawn.y;cameraX=x;cameraY=y;trip=eye=null;pal.x=x;pal.y=y},
  /* Straight there, from the list of places or with less motion */
  jump(id){const s=placeOf(id);if(s){[x,y]=door(s);cameraX=x;cameraY=y;trip=null}}
}};
