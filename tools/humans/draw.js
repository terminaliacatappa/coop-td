/* Draws the worlds' humans and their buildings for coop-td, in the style of Rootbound's: round heads, cross little eyes, layered paper.
   Facing right, feet at 0,0, 1 unit = 1 map unit. t runs through one walk cycle: legs swing with sin(12t). No writing on humans, since they get mirrored. */
const PX=2,PI=Math.PI,TAU=PI*2;
function paper(c,k=1){c.shadowColor='rgba(70,45,15,.33)';c.shadowOffsetX=1.1*k;c.shadowOffsetY=1.6*k;c.shadowBlur=1.8*k}
function flat(c){c.shadowColor='transparent';c.shadowBlur=c.shadowOffsetX=c.shadowOffsetY=0}
const ell=(c,x,y,a,b,f,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,r,0,7);c.fill()};
const rr=(c,x,y,w,h,r,f)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
const poly=(c,f,...p)=>{c.fillStyle=f;c.beginPath();p.forEach(q=>c.lineTo(...q));c.closePath();c.fill()};
const line=(c,f,w,...p)=>{c.strokeStyle=f;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();p.forEach(q=>c.lineTo(...q));c.stroke()};
const dome=(c,x,y,a,b,f,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,r,PI,TAU);c.fill()};
const still=(c,f)=>{c.save();flat(c);f();c.restore()};
function eyes(c,x,y,r,gap){still(c,()=>{for(const s of[-1,1]){ell(c,x+s*gap/2+r*.3,y,r*.55,r*.75,'#2a2018');c.save();c.translate(x+s*gap/2+r*.3,y-r*1.25);c.rotate(s*.35);c.fillStyle='#2a2018';c.fillRect(-r*.8,-r*.22,r*1.6,r*.44);c.restore()}})}
function legs(c,t,col,x1,x2,len,shoe,w=4,k=5){k*=Math.sin(t*12);line(c,col,w,[x1,-len],[x1+k,-1]);line(c,col,w,[x2,-len],[x2-k,-1]);ell(c,x1+k+2,-.4,w,w*.55,shoe);ell(c,x2-k+2,-.4,w,w*.55,shoe)}
const wheel=(c,x,y,r,t,hub='#9aa0a8')=>{ell(c,x,y,r,r,'#2a2a2e');still(c,()=>{ell(c,x,y,r*.5,r*.5,hub);for(let i=0;i<3;i++){const a=t*12/2+i*PI/3;line(c,'#5a5a60',r*.12,[x-Math.cos(a)*r*.45,y-Math.sin(a)*r*.45],[x+Math.cos(a)*r*.45,y+Math.sin(a)*r*.45])}})};
const spokes=(c,x,y,r,t)=>{c.strokeStyle='#2a2a2e';c.lineWidth=2.2;c.beginPath();c.arc(x,y,r,0,7);c.stroke();still(c,()=>{for(let i=0;i<4;i++){const a=t*6+i*PI/4;line(c,'#aeb4bc',.6,[x-Math.cos(a)*r,y-Math.sin(a)*r],[x+Math.cos(a)*r,y+Math.sin(a)*r])}})};
const helmet=(c,x,y,r,f)=>{dome(c,x,y,r*1.08,r*.95,f);rr(c,x-r*1.2,y-1.4,r*2.4,2.8,1.2,f)};
const swing=(t,k=1)=>Math.sin(t*12)*k,bob=(t,k=1)=>-Math.abs(Math.sin(t*12))*k;
const bag=(c,x,y,w,h,f,band)=>{still(c,()=>{c.strokeStyle='#4a3a2a';c.lineWidth=1.1;c.beginPath();c.arc(x,y,w*.28,PI,TAU);c.stroke()});rr(c,x-w/2,y,w,h,1.2,f);still(c,()=>rr(c,x-w/2,y+h*.35,w,h*.26,0,band))};

const HUMANS={
/* ---------- the parks ---------- */
/* Out for a morning walk: big sun visor, floral blouse, arms pumping */
auntie(c,t){legs(c,t,'#4a3a6a',-4,4,11,'#f4f4f4');rr(c,-10,-33,20,23,7,'#e8609a');still(c,()=>{for(const[x,y,q]of[[-5,-28,0],[3,-25,1],[-3,-19,1],[6,-17,0],[-7,-14,0],[1,-13,1]])ell(c,x,y,2,2,q?'#ffe07a':'#fff')});
 ell(c,-1,-45,10,9.6,'#2a2226');ell(c,1,-42.5,9,9,'#e9bd92');still(c,()=>{for(const x of[-8,-3,3])ell(c,x,-50,4,3.6,'#2a2226')});eyes(c,4,-42,2,5);
 c.globalAlpha=.88;poly(c,'#7a4aa8',[-9,-47],[9,-49],[19,-43],[17,-41],[6,-45],[-9,-44.6]);c.globalAlpha=1;
 const s=swing(t,6);line(c,'#e9bd92',3.4,[4,-29],[10,-23],[13+s*.4,-29-s*.5]);ell(c,13+s*.4,-29-s*.5,2.2,2.2,'#e9bd92')},
/* Earphones in, singlet, headband */
jogger(c,t){c.save();c.translate(0,bob(t,2.4));c.rotate(.1);legs(c,t,'#c9895c',-3.4,3.4,13,'#ff5a4a',4,9);rr(c,-7.4,-20,14.8,9,3,'#26304e');rr(c,-7,-34,14,18,5,'#2ed0b4');still(c,()=>rr(c,-2,-30,5,7,.8,'#fff'));
 ell(c,1,-43,8.6,8.6,'#c9895c');dome(c,.4,-46,8.8,6.4,'#2a1c14');rr(c,-7.8,-47.6,17,3,1,'#ffd23c');eyes(c,4,-42.4,2,5);still(c,()=>{ell(c,-2.4,-42,1.6,1.8,'#fff');line(c,'#fff',.8,[-2.4,-40],[-1,-33])});
 const s=swing(t,7);line(c,'#c9895c',3.4,[2,-30],[-2+s,-24],[6+s,-23]);c.restore()},
/* Weekend cyclist in full kit */
cyclist(c,t){spokes(c,-14,-9.5,9,t);spokes(c,15,-9.5,9,t);line(c,'#e8452f',2.6,[-14,-9.5],[-4,-24],[10,-24],[1,-9.5],[-4,-24]);line(c,'#e8452f',2.6,[-14,-9.5],[1,-9.5]);line(c,'#2a2a2e',2.2,[15,-9.5],[10,-28],[15,-29]);rr(c,-9,-26.4,10,3,1.4,'#2a2a2e');
 const a=t*12;for(const p of[PI,0]){const x=1+Math.cos(a+p)*4.4,y=-9+Math.sin(a+p)*4.4;line(c,p?'#1c2438':'#26304e',4.4,[-3,-28],[5,-20+Math.sin(a+p)*2],[x,y]);ell(c,x+1.6,y+.6,3.6,1.9,'#fff')}
 c.save();c.translate(-3,-28);c.rotate(.72);rr(c,-6,-19,12,21,5,'#f2c021');still(c,()=>rr(c,-6,-10,12,3.4,0,'#2f73de'));c.restore();line(c,'#e0a77c',3.2,[7,-40],[11,-33],[15,-30]);
 ell(c,12,-48,8.2,8.2,'#e0a77c');c.fillStyle='#fff';c.beginPath();c.ellipse(10.6,-51,10.6,6.8,-.12,PI,TAU);c.fill();still(c,()=>{for(const x of[5,10,15])line(c,'#e8452f',1.6,[x,-55.4],[x-2.4,-52])});rr(c,10.6,-50,9.4,3.6,1.8,'#26304e')},
/* Drags an icebox and carries a rolled mat */
picnicker(c,t){const b=bob(t,1);wheel(c,-24,-3.4,3.4,t);wheel(c,-11,-3.4,3.4,t);rr(c,-32,-25+b*.3,27,20,2.4,'#2f8fd8');rr(c,-33,-29+b*.3,29,6,2,'#f6f6f2');line(c,'#8a9098',2,[-7,-26],[4,-25]);
 c.save();c.translate(-19,-33+b*.3);still(c,()=>{});rr(c,-13,-6,26,8,4,'#e0503c');still(c,()=>{for(const x of[-8,-2,4])rr(c,x,-6,2.6,8,0,'#fff3dc');ell(c,12,-2,2,3.4,'#fff3dc')});c.restore();
 legs(c,t,'#d8c08c',5,13,11,'#8a5a34');rr(c,-1,-35,21,25,8,'#6aa84f');still(c,()=>{rr(c,-1,-27,21,3.4,0,'#fff3dc');rr(c,-1,-20,21,3.4,0,'#fff3dc')});ell(c,10,-44,9.6,9.6,'#d8a274');eyes(c,13,-43.4,2,5);dome(c,9,-47.4,11,8,'#f4e2b0');rr(c,-6,-48.6,31,2.8,1.4,'#f4e2b0');still(c,()=>rr(c,-2,-50.6,22,2.2,0,'#6b4a2c'));line(c,'#d8a274',3.6,[7,-30],[4,-25])},
/* Leaf blower crew: green overalls, ear defenders */
blower(c,t){legs(c,t,'#3a4a3a',-5,5,12,'#2a2a2a',4.6);rr(c,-17,-37,11,20,3,'#e8742c');still(c,()=>rr(c,-15,-33,7,5,1,'#4a4a50'));rr(c,-10,-35,21,24,6,'#3f8a4a');still(c,()=>{rr(c,-10,-26,21,3,0,'#e8f25a');rr(c,-3,-35,2.6,24,0,'#e8f25a')});
 ell(c,1,-45,9.8,9.8,'#b97c50');eyes(c,5,-44.6,2.1,5.2);dome(c,0,-48,10.4,8,'#3f8a4a');rr(c,6,-49.4,10,2.6,1.2,'#3f8a4a');ell(c,-3.4,-44.6,3.2,4.2,'#e8452f');
 const s=swing(t,.08);c.save();c.translate(5,-24);c.rotate(.22+s);rr(c,-6,-3,14,7,3,'#e8742c');poly(c,'#4a4a50',[8,-2.6],[29,-4.4],[29,4.4],[8,3]);line(c,'#b97c50',3.8,[-5,-6],[2,-3]);c.restore();
 still(c,()=>{c.globalAlpha=.7;const k=(t*12/TAU)%1;for(const[y,q]of[[-16,0],[-9,.5]]){const x=34+((k+q)%1)*9;line(c,'#fffdf2',1.6,[x,y],[x+6,y+1.4])}c.globalAlpha=1})},
/* Miniboss: the head groundskeeper on a ride-on mower */
mower(c,t){const b=swing(t*2,.7);c.save();c.scale(1.28,1.28);rr(c,-40,-26+b*.4,17,17,3,'#5a5f66');still(c,()=>{for(const x of[-37,-32,-27])rr(c,x,-23,2,12,0,'#7a8088')});
 rr(c,-12,-13+b*.3,34,7,3,'#ffc93c');poly(c,'#2f8a3c',[-26,-14+b],[-24,-27+b],[8,-27+b],[12,-33+b],[33,-31+b],[37,-14+b]);still(c,()=>{rr(c,14,-25+b,19,3,1,'#ffc93c');ell(c,34.4,-23+b,2,3.2,'#fff3b0')});rr(c,-19,-41+b,6,16,2.4,'#2a2a2e');rr(c,-19,-30+b,18,5,2,'#2a2a2e');
 wheel(c,-15,-10,10,t,'#ffc93c');wheel(c,27,-7,7,t,'#ffc93c');line(c,'#2a2a2e',2,[14,-32+b],[9,-41+b]);line(c,'#2a2a2e',2.4,[5,-41+b],[13,-40+b]);line(c,'#3a4a6a',5.4,[-8,-32+b],[3,-31+b],[5,-24+b]);rr(c,-17,-54+b,18,23,6,'#7a5a3a');still(c,()=>rr(c,-17,-46+b,18,3,0,'#e8f25a'));line(c,'#7a5a3a',4.4,[-3,-48+b],[3,-42+b],[8,-41+b]);
 ell(c,-6,-65+b,10.6,10.6,'#d8a078');ell(c,-2,-58.6+b,7,3.4,'#efe9df');eyes(c,-1.4,-65+b,2.3,5.6);dome(c,-7,-69+b,12,9,'#d8b868');rr(c,-24,-70+b,35,3,1.4,'#d8b868');still(c,()=>rr(c,-18,-72.4+b,22,2.6,0,'#a8452f'));c.restore()},
/* Miniboss: brings a festival to the park. Megaphone, lanyard, a trolley stacked with speakers */
organiser(c,t){c.save();c.scale(1.34,1.34);const b=bob(t,1),p=1+.1*Math.abs(Math.sin(t*12));wheel(c,-36,-4,4,t);wheel(c,-13,-4,4,t);rr(c,-43,-11,38,4,1,'#7a8088');
 for(const[x,y,w,h]of[[-41,-39,33,28],[-37,-63,26,24]]){rr(c,x,y+b*.4,w,h,2.4,'#26242e');still(c,()=>{ell(c,x+w/2,y+h*.58+b*.4,h*.32*p,h*.32*p,'#5a5668');ell(c,x+w/2,y+h*.58+b*.4,h*.15*p,h*.15*p,'#17151c');ell(c,x+w*.22,y+h*.17+b*.4,2,2,'#ff5a8a');ell(c,x+w*.78,y+h*.17+b*.4,2,2,'#3ad0e8')})}
 line(c,'#8a9098',2,[-6,-12],[-1,-27],[5,-27]);legs(c,t,'#26304e',4,12,13,'#fff');rr(c,-2,-37,20,25,6,'#f0f0ea');rr(c,-2,-37,6,25,3,'#ff5a8a');rr(c,12,-37,6,25,3,'#ff5a8a');still(c,()=>{line(c,'#2f73de',1.2,[4,-37],[8,-25],[12,-37]);rr(c,5.4,-26,5.4,7,.8,'#ffc93c')});
 ell(c,8,-47,10,10,'#e9bd92');dome(c,7,-50,10.6,8.4,'#3a2a22');ell(c,-1.4,-52,4.6,4.6,'#3a2a22');eyes(c,11.4,-46.6,2.1,5.2);line(c,'#e9bd92',3.8,[13,-32],[20,-34],[21,-39]);c.save();c.translate(20,-41);c.rotate(-.12);poly(c,'#ff5a8a',[-1,-3],[3,-3.4],[17,-10],[17,10],[3,3.4],[-1,3]);ell(c,17,0,2.6,10,'#ffd0de');c.restore();c.restore()},

/* ---------- the construction sites ---------- */
/* Measures everything twice */
surveyor(c,t){legs(c,t,'#4a5a7a',-4,4,12,'#6b4a2c');c.save();c.translate(-7,-34);c.rotate(-.5);for(const a of[-.16,0,.16]){c.save();c.rotate(a);line(c,'#e8a03c',2.4,[0,0],[0,25]);c.restore()}rr(c,-5,-10,10,10,2,'#ffc93c');ell(c,5.4,-5,2.2,3.2,'#26304e');c.restore();
 rr(c,-9,-34,18,22,5,'#eef0f2');rr(c,-9,-34,6,22,3,'#b6e03a');rr(c,3,-34,6,22,3,'#b6e03a');ell(c,0,-44,9.4,9.4,'#e9bd92');still(c,()=>{c.strokeStyle='#2a2a2e';c.lineWidth=1.1;for(const x of[1.4,6.8]){c.beginPath();c.arc(x,-43.4,2.7,0,7);c.stroke()}});eyes(c,3.4,-43.4,1.8,5.2);helmet(c,0,-47,9.4,'#fff');
 line(c,'#eef0f2',4,[4,-29],[9,-23]);rr(c,6,-29,13,10,1,'#fdfdf6');still(c,()=>{line(c,'#2f73de',1,[8,-26],[16,-26]);line(c,'#2f73de',1,[8,-23],[13,-23])})},
/* Pushes a barrow heaped with concrete */
barrow(c,t){const b=swing(t*2,.5);legs(c,t,'#3f5478',-9,-1,12,'#6b4a2c',4.6);wheel(c,26,-5.4,5.4,t);line(c,'#8a5a34',2.6,[-1,-22+b],[14,-13+b],[26,-5.4]);line(c,'#4a4a50',2.4,[11,-14+b],[9,-2+b]);
 ell(c,18,-25+b,14,6.4,'#a8a59c');ell(c,14,-28+b,7,4,'#b8b5ac');poly(c,'#e0503c',[2,-25+b],[35,-25+b],[28,-11+b],[10,-11+b]);
 rr(c,-17,-37,22,26,8,'#ff8a1f');still(c,()=>{rr(c,-17,-29,22,3,0,'#fff27a');rr(c,-17,-21,22,3,0,'#fff27a')});ell(c,-5,-47,10,10,'#9c6340');eyes(c,-1.4,-46.4,2.1,5.2);still(c,()=>line(c,'#2a1c14',1.8,[-1,-41.4],[4,-41.8]));helmet(c,-5,-50,10,'#2f73de');line(c,'#ff8a1f',4.6,[-6,-32],[-2,-26],[1,-23+b])},
/* Nips through the site on a forklift */
forklift(c,t){const b=swing(t*2,.6);wheel(c,-14,-6,6,t);wheel(c,9,-6,6,t);rr(c,-22,-24+b,36,17,4,'#f06a2a');still(c,()=>{for(let i=0;i<3;i++)poly(c,'#2a2a2e',[-20+i*5,-9+b],[-17.6+i*5,-9+b],[-14.6+i*5,-14+b],[-17+i*5,-14+b])});rr(c,-23,-32+b,11,12,3,'#d9541c');
 line(c,'#3a3a40',2.4,[-14,-30+b],[-11,-55+b],[9,-55+b],[12,-24+b]);rr(c,17,-50+b,3.6,46,1,'#3a3a40');rr(c,19,-7+b,18,3,1,'#5a5f66');rr(c,22,-21+b,14,14,1,'#c99a5c');still(c,()=>line(c,'#a87a40',1.4,[29,-21+b],[29,-7+b]));
 rr(c,-9,-38+b,14,17,5,'#b6e03a');still(c,()=>rr(c,-9,-32+b,14,2.6,0,'#fff'));line(c,'#b6e03a',3.6,[2,-33+b],[9,-29+b]);ell(c,-1,-44+b,7.8,7.8,'#b97c50');eyes(c,2,-43.6+b,1.9,4.6);helmet(c,-1,-46.6+b,7.8,'#ffc93c')},
/* Miniboss: excavator, its arm reaching ahead */
excavator(c,t){c.save();c.scale(1.12,1.12);const s=swing(t,.05),b=swing(t*2,.6);rr(c,-38,-19,66,19,9.5,'#33323a');still(c,()=>{for(let i=0;i<5;i++)ell(c,-28.6+i*11.6,-9.5,5.4,5.4,'#6a6a74');const o=(t*12/TAU*8)%8;for(let i=0;i<7;i++){rr(c,-31+i*8+o,-18.6,3,2,0,'#55545e');rr(c,-23+i*8-o,-2.4,3,2,0,'#55545e')}});
 rr(c,-14,-25+b,22,8,1,'#4a4a54');rr(c,-40,-51+b,40,29,6,'#f2a51e');still(c,()=>{rr(c,-40,-34+b,28,4,0,'#2a2a2e');for(const y of[-47,-43,-39])rr(c,-37,y+b,11,1.8,.8,'#b87410')});rr(c,-10,-68+b,29,45,6,'#ffb92e');rr(c,-5,-63+b,20,22,3,'#bfe6f2');
 ell(c,6,-50+b,7,7,'#d8a078');eyes(c,8.6,-49.6+b,1.8,4.2);helmet(c,6,-53+b,7,'#fff');still(c,()=>eyes(c,2,-33+b,3.6,11));
 c.save();c.translate(17,-34+b);c.rotate(s);line(c,'#d98a12',11,[0,0],[20,-37],[44,-31]);line(c,'#f2a51e',7.6,[0,0],[20,-37],[44,-31]);line(c,'#f2a51e',7.6,[44,-31],[47,-2]);line(c,'#9aa0a8',3,[8,-7],[25,-27]);ell(c,20,-37,3.4,3.4,'#4a4a54');ell(c,44,-31,3,3,'#4a4a54');
 poly(c,'#6a6a74',[39,-5],[55,-5],[57,8],[47,17],[36,12]);still(c,()=>{for(const x of[37,42,47])poly(c,'#c8ccd4',[x,12+(x-37)*.4],[x+4,13.6+(x-37)*.4],[x,18+(x-37)*.3])});c.restore();c.restore()},
/* Miniboss: concrete mixer, drum turning */
mixer(c,t){c.save();c.scale(1.2,1.2);const b=swing(t*2,.6),k=(t*12/TAU)%1;rr(c,-48,-16,88,6,2,'#4a4a54');
 c.save();c.translate(-15,-39+b);c.rotate(-.16);c.beginPath();c.moveTo(-34,-9);c.quadraticCurveTo(-14,-25,8,-21);c.lineTo(26,-12);c.lineTo(26,12);c.lineTo(8,21);c.quadraticCurveTo(-14,25,-34,9);c.closePath();c.fillStyle='#f4f4ee';c.fill();c.clip();still(c,()=>{for(let i=-1;i<4;i++){const x=-40+(i+k)*20;poly(c,i%2?'#e8452f':'#e8452f',[x,-28],[x+8,-28],[x+20,28],[x+12,28])}});c.restore();
 poly(c,'#6a6a74',[-52,-55+b],[-42,-52+b],[-44,-43+b],[-54,-42+b]);rr(c,-44,-28+b,6,14,1,'#5a5f66');rr(c,8,-30+b,6,16,1,'#5a5f66');
 rr(c,15,-55+b,30,45,6,'#2f73de');rr(c,23,-50+b,19,19,3,'#bfe6f2');ell(c,32,-38+b,7,7,'#c98d60');eyes(c,34.6,-37.8+b,1.8,4.2);helmet(c,32,-41+b,7,'#ff8a1f');rr(c,15,-30+b,30,4,0,'#2f73de');still(c,()=>{rr(c,15,-27+b,30,3,0,'#fff');eyes(c,34,-19.6+b,2.8,9)});rr(c,40,-14+b,9,5,2,'#c8ccd4');
 for(const x of[-37,-22,30])wheel(c,x,-8,8,t);c.restore()},

/* ---------- the shopping streets ---------- */
/* Four bags and still going */
shopper(c,t){const s=swing(t,2.4);bag(c,-13+s*.4,-22,13,15,'#3aa0c8','#fff');legs(c,t,'#e8c9a4',-3.6,3.6,11,'#e8452f',3.6);poly(c,'#ffb52e',[-7,-34],[7,-34],[12,-10],[-12,-10]);ell(c,-2,-44,10.4,11,'#5a3018');rr(c,-12,-44,8,16,4,'#5a3018');ell(c,1,-43,8.8,8.8,'#f0c8a0');still(c,()=>dome(c,0,-46,9.4,6,'#5a3018'));eyes(c,4,-42.6,2,5);still(c,()=>{rr(c,-6,-51,14,3.4,1.6,'#26242e')});
 line(c,'#f0c8a0',3.2,[3,-31],[11,-23]);bag(c,10-s*.5,-22,12,14,'#e8408a','#ffd0e2');bag(c,18-s*.7,-20,11,13,'#7ac04a','#fff')},
/* Lunch hour: lanyard, sleeves rolled, bubble tea */
office(c,t){legs(c,t,'#2e3550',-4,4,12,'#1c1a20');rr(c,-8.4,-34,17,22,5,'#cfe2f6');still(c,()=>{line(c,'#e8452f',1.2,[-4,-34],[0,-24],[4,-34]);rr(c,-2.4,-25,5,6.4,.8,'#fff')});ell(c,0,-43.6,9,9,'#e9bd92');dome(c,-.6,-46,9.6,7.4,'#1f1a1c');ell(c,-7.4,-45,2.6,4.4,'#1f1a1c');eyes(c,3.6,-43,2,5);
 const s=swing(t,.7);line(c,'#cfe2f6',3.8,[4,-30],[10,-25]);line(c,'#e9bd92',3.2,[10,-25],[13,-29+s]);poly(c,'#c98d5c',[9.4,-38+s],[17.4,-38+s],[16.2,-26+s],[10.6,-26+s]);still(c,()=>{for(const[x,y]of[[12,-28],[14.4,-28.4],[13,-30.4]])ell(c,x,y+s,1.1,1.1,'#2a1810')});rr(c,8.8,-40+s,9.2,2.6,1,'#fff');line(c,'#ff5a8a',1.6,[14,-40+s],[15.6,-46+s])},
/* Live-streaming the whole street: ring light on a stick */
influencer(c,t){legs(c,t,'#f4f0ea',-3.6,3.6,12,'#ff8fb8');rr(c,-7.6,-34,15.2,16,5,'#b48af0');rr(c,-8,-20,16,9,3,'#f4f0ea');ell(c,-5,-43,8,11,'#ff8fb8');rr(c,-13,-43,9,20,4.4,'#ff8fb8');ell(c,1,-43,8.8,8.8,'#f0c8a0');still(c,()=>dome(c,.4,-45.4,9.4,6.6,'#ff8fb8'));rr(c,-1.6,-45.4,11.6,4.4,2,'#26242e');
 const s=swing(t,.05);c.save();c.translate(5,-29);c.rotate(.2+s);line(c,'#f0c8a0',3.2,[0,0],[7,-6]);line(c,'#5a5668',1.8,[7,-6],[16,-21]);c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(18.6,-27.4,7.4,0,7);c.stroke();still(c,()=>{c.globalAlpha=.35;ell(c,18.6,-27.4,7,7,'#fff8d0');c.globalAlpha=1});rr(c,16.2,-32,4.8,9,1,'#26242e');c.restore()},
/* Miniboss: chief of mall security on a segway */
guard(c,t){c.save();c.scale(1.5,1.5);const b=swing(t*2,.5);c.save();c.rotate(.07);wheel(c,0,-9,9,t,'#ffc93c');rr(c,-13,-12+b,27,5,2,'#3a3a44');line(c,'#5a5a66',2.6,[12,-10+b],[17,-42+b]);line(c,'#2a2a2e',3.2,[13,-42+b],[21,-41+b]);
 line(c,'#1e2438',5,[-4,-26+b],[-4,-13+b]);line(c,'#1e2438',5,[4,-26+b],[4,-13+b]);ell(c,-2,-12.6+b,4.6,2.4,'#111');ell(c,6,-12.6+b,4.6,2.4,'#111');rr(c,-13,-49+b,26,27,9,'#2c3a66');still(c,()=>{rr(c,-13,-29+b,26,4,0,'#111522');rr(c,-1.4,-29+b,5,4,.6,'#ffc93c');poly(c,'#ffc93c',[5,-44+b],[10,-44+b],[10,-40+b],[7.5,-37.4+b],[5,-40+b])});
 line(c,'#2c3a66',5,[2,-43+b],[11,-37+b],[16,-41+b]);ell(c,1,-59+b,10.4,10.4,'#c98d60');rr(c,1.4,-54.4+b,9.6,2.8,1.4,'#2a1c14');rr(c,-1,-62.4+b,13,4.8,2.4,'#17151c');dome(c,0,-64+b,11.4,7,'#2c3a66');rr(c,-12,-66+b,25,3.4,1.4,'#111522');rr(c,8,-65.4+b,9,2.4,1.2,'#111522');still(c,()=>ell(c,3,-69+b,2,2,'#ffc93c'));c.restore();c.restore()},
/* Miniboss: the tai-tai, with a tower of boxes on a trolley and a big hat */
taitai(c,t){c.save();c.scale(1.42,1.42);const b=bob(t,.8);wheel(c,-34,-3.4,3.4,t);wheel(c,-12,-3.4,3.4,t);rr(c,-40,-9,36,3,1,'#c8a03c');line(c,'#c8a03c',2,[-5,-8],[-1,-27],[4,-26]);
 for(const[x,y,w,h,f,g]of[[-39,-27,32,18,'#e8408a','#ffd0e2'],[-36,-42,26,15,'#2a9a8a','#ffe07a'],[-33,-55,19,13,'#7a4aa8','#fff']]){rr(c,x,y+b*.3,w,h,1.4,f);still(c,()=>{rr(c,x+w/2-1.6,y+b*.3,3.2,h,0,g);rr(c,x,y+h*.4+b*.3,w,2.6,0,g)})}still(c,()=>{for(const s of[-1,1])ell(c,-23.5+s*3.6,-57+b*.3,3.8,2.2,'#fff',s*.4)});
 legs(c,t,'#f0c8a0',4,11,12,'#c8281e',3.6);poly(c,'#c8281e',[1,-37],[14,-37],[20,-10],[-4,-10]);still(c,()=>{for(let i=0;i<5;i++)ell(c,2.4+i*2.6,-35.6+Math.sin(i/4*PI)*2.4,1.5,1.5,'#fff8ea')});ell(c,5,-46,10,10.6,'#26202a');ell(c,8,-45,9,9,'#f0c8a0');rr(c,4,-48.6,13.6,5.4,2.6,'#26202a');still(c,()=>ell(c,13,-39.4,2.2,1.1,'#c8281e'));
 dome(c,7,-50.6,9.4,8.6,'#fff3dc');ell(c,7,-51,21,3.8,'#fff3dc',.05);still(c,()=>rr(c,-2.4,-53.6,19,2.8,0,'#c8281e'));line(c,'#f0c8a0',3.4,[11,-33],[17,-28]);bag(c,18,-27,12,12,'#c8a03c','#fff3dc');c.restore()},
/* The Botanic Gardens' boss: the Wedding Planner. Headset, clipboard, and a cake as tall as a house on a trolley */
planner(c,t){c.save();c.scale(2.5,2.5);const b=bob(t,.7),w=swing(t,.022);wheel(c,-45,-4,4,t,'#ffc93c');wheel(c,-20,-4,4,t,'#ffc93c');rr(c,-53,-11,42,4,1.4,'#c8a03c');line(c,'#c8a03c',2.4,[-12,-10],[-4,-24],[4,-26+b]);
 c.save();c.translate(-32,-11);c.rotate(w);for(const[x,y,W,h,f,g]of[[-19,-17,38,17,'#fff6ea','#f4a6c0'],[-15,-32,30,15,'#ffd9e4','#fff'],[-11,-45,22,13,'#fff6ea','#f4a6c0'],[-7,-56,14,11,'#ffd9e4','#fff']]){rr(c,x,y,W,h,2.4,f);still(c,()=>{rr(c,x,y+h-2.6,W,2.6,1,'#ffc93c');for(let q=x+2.6;q<x+W-1;q+=5)ell(c,q,y+2.2,2.9,3,g);for(let q=x+5;q<x+W-3;q+=8)ell(c,q,y+h*.62,1.2,1.2,g)})}
 still(c,()=>{ell(c,-2.4,-58.4,2.6,2.4,'#e8452f');ell(c,2.4,-58.4,2.6,2.4,'#e8452f');poly(c,'#e8452f',[-4.8,-57.6],[4.8,-57.6],[0,-52])});c.restore();
 legs(c,t,'#26202a',3,13,14,'#d9a21f',5,4.4);poly(c,'#e8609a',[-3,-41+b],[19,-41+b],[22,-12],[-6,-12]);poly(c,'#c8407c',[-3,-41+b],[4,-41+b],[5,-12],[-6,-12]);still(c,()=>{poly(c,'#fff',[4,-41+b],[14,-41+b],[9.6,-29+b]);ell(c,9.6,-24+b,1.2,1.2,'#ffc93c');ell(c,9.8,-19+b,1.2,1.2,'#ffc93c');line(c,'#ffe07a',1.6,[2,-40+b],[8,-26+b],[15,-40+b])});
 line(c,'#e8609a',6,[2,-37+b],[-1,-29+b],[4,-26+b]);ell(c,4.6,-26+b,3,3,'#d8a274');ell(c,8,-53+b,11.6,11.4,'#d8a274');dome(c,6.6,-56+b,12.4,10,'#3a2230');ell(c,-4,-62+b,5.4,5.4,'#3a2230');rr(c,-5.4,-57+b,6,9,3,'#3a2230');eyes(c,12,-52.6+b,2.5,6.2);still(c,()=>line(c,'#8a2d3a',1.6,[10,-46.4+b],[15,-47.4+b]));
 still(c,()=>{c.strokeStyle='#26242e';c.lineWidth=2;c.beginPath();c.arc(6.4,-55+b,13,PI*1.06,PI*1.72);c.stroke();line(c,'#26242e',1.4,[1,-50+b],[6,-44+b],[12,-43.6+b]);ell(c,12.4,-43.6+b,1.9,1.4,'#26242e')});ell(c,.6,-52+b,3.4,4.2,'#26242e');
 line(c,'#e8609a',6,[17,-37+b],[21,-29+b],[26,-31+b]);c.save();c.translate(29,-34+b);c.rotate(.14+swing(t,.05));rr(c,-6.4,-9,14,19,1.4,'#8a5a34');still(c,()=>{rr(c,-5,-6.6,11.2,15,.6,'#fffdf4');rr(c,-2.4,-10.6,6,3.4,1,'#aeb4bc');for(let i=0;i<4;i++){line(c,'#4aa35a',1.2,[-3.6,-3+i*3],[-2.8,-2.2+i*3],[-1.4,-4.2+i*3]);line(c,'#9a94a4',1,[.4,-3+i*3],[4.6,-3+i*3])}});c.restore();ell(c,26,-30.4+b,3,3,'#d8a274');c.restore()},
/* A boss: the En Bloc Tycoon. Gold helmet, gold shovel, a condo under his arm */
tycoon(c,t){c.save();c.scale(2.5,2.5);const b=bob(t,.7),s=swing(t,.05);legs(c,t,'#2a2440',-6,6,14,'#0f0d14',6,4.4);poly(c,'#8a1f2c',[-15,-41+b],[-24-swing(t,1.6),-6],[-4,-8],[2,-39+b]);
 rr(c,-15,-43+b,30,31,11,'#3a3158');still(c,()=>{for(const x of[-11,-6.4,9,13])line(c,'#4c4270',.8,[x,-38+b],[x,-15+b]);poly(c,'#fff',[-3.4,-43+b],[9.4,-43+b],[3.4,-27+b]);poly(c,'#ffc93c',[1.4,-42+b],[5,-42+b],[5.6,-30+b],[3.2,-27+b],[1,-30+b]);ell(c,5,-19+b,1.2,1.2,'#ffc93c')});
 c.save();c.translate(-12,-26+b);c.rotate(-.12);rr(c,-9,-22,13,25,1,'#eef0f2');rr(c,-3,-28,9,31,1,'#d6dde6');still(c,()=>{for(let i=0;i<6;i++)for(const x of[-7,-4,-.6,2.6])if(i>1||x>-3)rr(c,x,-25+i*4.2,2,2.4,0,'#4a90c8')});c.restore();line(c,'#3a3158',7,[-11,-37+b],[-16,-26+b],[-6,-22+b]);ell(c,-5,-22+b,3.2,3,'#e9b48c');
 ell(c,3,-53+b,12,11.6,'#e9b48c');ell(c,5,-45.6+b,8,4,'#dca27a');still(c,()=>{line(c,'#5a3a2a',2.2,[4,-48.6+b],[9,-50+b],[14,-48.4+b]);line(c,'#7a2d2d',1.3,[7,-45.4+b],[12,-46+b])});rr(c,1.6,-56.4+b,7.4,5,2,'#17151c');rr(c,9.8,-56.4+b,6.6,5,2,'#17151c');still(c,()=>line(c,'#17151c',1.2,[-7,-55+b],[10,-55+b]));helmet(c,2,-58+b,12.4,'#ffc93c');rr(c,-1,-71+b,5.4,10,2,'#ffe07a');
 c.save();c.translate(17,-27+b);c.rotate(.1+s);line(c,'#8a5a34',2.6,[0,-22],[0,16]);rr(c,-4,-25,8,3.4,1.6,'#8a5a34');poly(c,'#ffc93c',[-5,13],[5,13],[5.4,23],[0,28],[-5.4,23]);still(c,()=>line(c,'#fff1b0',1.2,[-2.6,16],[-2.6,22]));c.restore();line(c,'#3a3158',6.4,[11,-37+b],[17,-31+b]);ell(c,17.4,-29+b,3.2,3.2,'#e9b48c');c.restore()}};

/* ---------- where they come from ---------- */
function word(c,s,x,y,z,f){still(c,()=>{c.font='400 '+z+'px "Lilita One",sans-serif';c.textAlign='center';c.fillStyle=f;c.fillText(s,x,y)})}
const BUILDINGS={
/* A park's visitor centre with a pitched roof */
b_park(c){rr(c,-36,-46,72,46,2,'#f2ead6');rr(c,-36,-6,72,6,0,'#b0a58c');for(const x of[-28,14]){rr(c,x,-33,14,16,1.4,'#a9d8e8');still(c,()=>{line(c,'#fff',1.4,[x+7,-33],[x+7,-17]);line(c,'#fff',1.4,[x,-25],[x+14,-25])})}rr(c,-9,-31,18,31,1.4,'#7a5232');still(c,()=>ell(c,5,-15,1.4,1.4,'#ffc93c'));
 poly(c,'#b8543a',[-44,-44],[-26,-72],[26,-72],[44,-44]);still(c,()=>{for(const q of[.33,.66])line(c,'#9a4029',1.2,[-44+18*q,-44-28*q],[44-18*q,-44-28*q])});rr(c,-25,-63,50,13,2,'#2f7a4a');word(c,'PARK',0,-52.4,11.5,'#fff6df')},
/* An MRT station entrance */
b_mall(c){rr(c,-38,-60,76,60,3,'#d9dee6');rr(c,-32,-40,64,40,1,'#5a6a80');still(c,()=>{poly(c,'#8a9ab0',[-32,0],[-32,-40],[-6,-40],[-22,0]);for(let i=0;i<6;i++)rr(c,-20+i*1.6,-5-i*5,40-i*3.2,2.4,0,i%2?'#c4ccd8':'#aab4c4')});line(c,'#e8452f',2,[-21,-1],[-10,-33]);line(c,'#e8452f',2,[21,-1],[10,-33]);
 rr(c,-43,-65,86,18,3,'#26304e');still(c,()=>{ell(c,-29,-56,6,6,'#e8452f');rr(c,-37,-57.4,16,2.8,0,'#fff')});word(c,'STATION',9,-51.6,12.5,'#fff6df');rr(c,-1.6,-82,3.2,17,0,'#7a8088');rr(c,-9,-92,18,14,2,'#e8452f');rr(c,-6,-89,12,8,1,'#fff')}};
