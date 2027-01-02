/* ---------- Lures: food laid out on a banana leaf, which animals come out of the bushes to take ----------
   draw(c, w, t, u) paints one frame in a box 300 by 290. w is what laid() made, t the seconds since the food was laid out,
   u the seconds since the player called the animals, or -1 while the food is still waiting. LURE.ends is when u is over.
   In order: the smell drifts off, eyes open in the bushes in the colour of each animal's rarity, paws and hands grab the food, and it lights up. */
const LURE=(()=>{
/* A colour part of the way to white, so that the light heats up instead of greying in. */
const pale=(h,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*(1-k)+255*k).toString(16).padStart(2,'0')).join('');
const PI=Math.PI,on=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a))),soft=x=>x*x*(3-2*x),mix=(a,b,f)=>a+(b-a)*f;
const oval=(c,x,y,a,b,f,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,PI*2);c.fillStyle=f;c.fill()};
const shape=(c,f,d)=>{c.fillStyle=f;c.fill(new Path2D(d))},line=(c,s,w,d)=>{c.strokeStyle=s;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke(new Path2D(d))};
const tone=(hex,a)=>hex+Math.round(Math.max(0,Math.min(1,a))*255).toString(16).padStart(2,'0');
/* The food, each about 56 wide around 0, 0 */
const FOOD={
  papaya:{kind:'fruit',draw(c){c.rotate(-.35);oval(c,0,0,29,17,'#5f8f35');oval(c,0,-1,27,15,'#e9a531');oval(c,0,-1,24,12.5,'#f47f35');oval(c,1,-.5,14,6,'#c9511f');
    for(let i=0;i<13;i++)oval(c,-10+(i%7)*3.6,i<7?-2.5:1.8,1.9,1.6,'#2b2a26');oval(c,-14,-7,6,1.6,'rgba(255,240,210,.55)',-.35)}},
  bananas:{kind:'fruit',draw(c){for(const[r,f,g]of[[.42,'#e0a91f','#c98f14'],[.12,'#f3c22e','#d9a01c'],[-.2,'#ffd84a','#e6b428']]){c.save();c.translate(-19,-15);c.rotate(r);shape(c,g,'M0 0C3 20 18 31 41 27 43 26 43 23 41 22 24 22 13 14 8 -1z');shape(c,f,'M2 0C6 17 20 27 41 25 43 24 42 22 41 22 24 22 13 14 8 -1z');oval(c,41.5,24.3,2.2,2.2,'#4a3a22');c.restore()}
    shape(c,'#7f7a2c','M-24 -25l7 -2 5 13 -9 4z')}},
  mangosteens:{kind:'fruit',draw(c){const cap=(x,y)=>{for(const r of[-1.2,-.4,.4,1.2])oval(c,x+Math.sin(r)*7,y-Math.cos(r)*2.5,5.5,3.2,'#6f9440',r);line(c,'#54702c',3,'M'+x+' '+(y-3)+'v-5')};
    oval(c,-13,-3,16,15,'#5a2145');oval(c,-14,-5,13,11,'#74305a');cap(-13,-16);oval(c,14,5,17,14,'#5a2145');oval(c,14,3,15,11,'#a63a5c');oval(c,14,3,11.5,8.5,'#fff8ee');
    for(let i=0;i<6;i++){const a=i*PI/3;line(c,'#e3d2c4',1.3,'M14 3L'+(14+Math.cos(a)*11)+' '+(3+Math.sin(a)*8))}oval(c,-19,-9,4,2.2,'rgba(255,230,245,.4)',-.5)}},
  melon:{kind:'fruit',draw(c){c.rotate(.12);shape(c,'#3f7d38','M-29 -8A30 30 0 0 0 29 -8z');shape(c,'#d6e8a8','M-26 -8A26.5 26.5 0 0 0 26 -8z');shape(c,'#ea4b4b','M-23.5 -8A23.5 23.5 0 0 0 23.5 -8z');shape(c,'#f67a6d','M-23.5 -8L23.5 -8 22.5 -4 -22.5 -4z');
    for(const[x,y]of[[-13,0],[-5,3],[4,0],[12,2],[-1,10],[7,9],[-9,8]])oval(c,x,y,1.5,2.3,'#33222a')}},
  drumstick:{kind:'meat',draw(c){c.rotate(-.5);line(c,'#fff3dc',7,'M8 1h17');oval(c,27,-3,5,4.5,'#fff3dc');oval(c,27,4,5,4.5,'#f1dfc0');shape(c,'#9a4f1e','M14 -4C5 -20 -25 -21 -28 0 -26 20 4 19 14 5z');shape(c,'#c4702c','M13 -4C4 -18 -22 -19 -25 -1 -23 13 3 14 13 3z');
    line(c,'rgba(255,226,170,.7)',3.2,'M-19 -7C-14 -13 -6 -14 0 -11');for(const[x,y]of[[-10,3],[-2,-2],[-17,2],[2,5]])oval(c,x,y,1.5,1.2,'#8a4419')}},
  fish:{kind:'meat',draw(c){c.rotate(.1);shape(c,'#4f7f9c','M17 0L31 -14C28 -5 28 5 31 13z');shape(c,'#4f7f9c','M-7 -11C0 -21 9 -19 12 -9z');shape(c,'#5f93b0','M-29 1C-21 -15 5 -17 20 -1 6 17 -20 15 -29 1z');shape(c,'#dbe9ee','M-28 3C-19 9 6 9 20 -1 6 17 -20 15 -28 3z');
    line(c,'#416f8a',2,'M-15 -8C-11 -3 -11 5 -15 10');oval(c,-21,-1,2.9,2.9,'#fff');oval(c,-21,-1,1.5,1.5,'#1d2730');for(const x of[-6,1,8])line(c,'rgba(255,255,255,.55)',1.5,'M'+x+' -6q3.5 4 0 8');shape(c,'#4f7f9c','M-6 3C-2 5 0 9 -1 13 -6 12 -9 8 -10 4z')}},
  satay:{kind:'meat',draw(c){for(const[y,r]of[[-9,-.1],[2,.04],[12,-.05]]){c.save();c.translate(0,y);c.rotate(r);line(c,'#d9b982',2.4,'M-31 0H31');for(let i=0;i<4;i++){const x=-17+i*11;c.beginPath();c.roundRect(x-5.5,-5.5,11,11,4);c.fillStyle=i%2?'#a4541f':'#8a4118';c.fill();line(c,'rgba(255,205,130,.75)',1.8,'M'+(x-2.5)+' -2.8h4');line(c,'#5a2a12',1.3,'M'+(x-2)+' 3l4 -2')}c.restore()}}},
  steak:{kind:'meat',draw(c){c.rotate(-.12);shape(c,'#8f2a2c','M-28 4C-30 -14 -9 -20 8 -17 24 -15 32 -4 27 8 21 20 4 15 -7 18 -18 21 -27 15 -28 4z');shape(c,'#f7dfca','M-28 0C-28 -15 -9 -21 8 -18 24 -16 31 -5 26 4 20 14 4 11 -7 14 -18 17 -27 10 -28 0z');shape(c,'#d14a45','M-23 0C-23 -11 -8 -16 7 -14 20 -12 26 -4 21 2 16 9 3 7 -8 10 -16 12 -22 8 -23 0z');
    oval(c,-11,-3,6,5,'#fff3dc');oval(c,-11,-3,2.8,2.2,'#d9b28c');line(c,'rgba(255,225,210,.75)',1.9,'M1 -9q6 3 5 9M10 -8q5 3 4 7')}}};
const KINDS={fruit:['papaya','bananas','mangosteens','melon'],meat:['drumstick','fish','satay','steak']};
/* Who eats what and takes it with which limb, by the family names of groupOf(). Any family not named here is a dark paw after fruit. */
const DINER={
  Pigeons:['fruit','beak',['#8ab851','#e694a5']],Weavers:['fruit','beak'],Bulbuls:['fruit','beak'],Drongos:['meat','beak'],
  Storks:['meat','beak'],Shorebirds:['meat','beak'],Fish:['meat','maw'],Frogs:['meat','web'],
  Treeshrews:['fruit','paw'],Boars:['fruit','maw'],Deer:['fruit','maw'],Porcupines:['fruit','dig'],
  Cats:['meat','paw'],Primates:['fruit','hand'],Otters:['meat','web'],Hornbills:['fruit','beak'],Pangolins:['meat','dig'],
  /* A third entry gives the family its own colours */
  Squirrels:['fruit','paw',['#8d7a55','#6d5c3e']],Civets:['fruit','paw',['#6f665e','#2e2a2c']],Colugos:['fruit','hand',['#8f7f6c','#5d5145']],Owls:['meat','beak',['#9a7450','#8b8274']],Kingfishers:['meat','beak',['#7c3a22','#e2392b']],
  Sunbirds:['fruit','beak',['#8d8f3e','#2a2630']],Fowl:['fruit','beak',['#e0872a','#d9b36a']],Swans:['fruit','beak',['#fffdf8','#ef7a2c']],Snakes:['meat','maw',['#c49a58','#6b4d28']],Lizards:['meat','maw',['#5f5d52','#e6d9a4']],
  Waterhens:['fruit','beak',['#434a52','#c3cf5a']],Mynas:['fruit','beak',['#33363e','#f0b428']],Koels:['fruit','beak',['#252a42','#b9cc8e']],Herons:['meat','beak',['#8f9bab','#f0a82e']],Eagles:['meat','beak',['#6e4e36','#5d626b']],
  Toads:['meat','maw',['#a3804e','#ecd9ae']],Spiders:['meat','maw',['#2b2733','#c3c8d2']],Turtles:['meat','maw',['#5f6650','#8a8f6c']],Snakeheads:['meat','maw',['#3f6f7c','#eef2ea']],Bats:['fruit','paw',['#a67b52','#4d3a35']],Dogs:['meat','paw',['#d29550','#a86d32']],
  Crabs:['meat','dig',['#d8442c','#f4efe2']],Isopods:['fruit','dig',['#f6bf9f','#6e2f79']],Mudskippers:['meat','maw',['#7d7358','#ddd0a4']],Crows:['meat','beak',['#2a2b36','#15161c']],'Sea cucumbers':['fruit','maw',['#8f8a78','#ece2c4']],'Horseshoe crabs':['meat','maw',['#94682f','#c99a55']],Porcupinefish:['meat','maw',['#d9b878','#fff6e2']],
  Rays:['meat','maw',['#c9a24a','#efe0b0']],'Sea turtles':['fruit','maw',['#5d4630','#d99a45']],Octopuses:['meat','hand',['#a8482f','#f2cdb0']],Dolphins:['meat','maw',['#f2a3ad','#fde3e0']],Crocodiles:['meat','maw',['#6f7446','#e6dba6']]},COAT={paw:[['#d98b45','#a85f27'],['#8f8a82','#5f5a55'],['#c9a26a','#7a5a32']],hand:[['#5d4536','#c99a7c'],['#33333c','#6f6a72'],['#b0733c','#e2b48f']],web:[['#8a664a','#5f4431'],['#6b5242','#48362b']],dig:[['#a08e70','#6a5b48']],maw:[['#5f5d52','#e6d9a4']],beak:[['#2c2a35','#f4dfa4'],['#2c2a35','#f7c564']],shade:[['#3b3340','#2b2233']]};
/* Lays out one piece of food per animal. guests is a list of [family, rarity colour]. */
function laid(guests){const many=guests.length>1,used={},pick=k=>{const a=KINDS[k];used[k]=(used[k]??(Math.random()*4|0))+1;return a[used[k]%4]};
  return{many,guests:guests.map(([family,glow],i)=>{const[k,limb,own]=DINER[family]||['fruit','shade'],coat=own?[own]:COAT[limb],row=i%2,n=Math.ceil(guests.length/2),j=(i>>1)-(n-1)/2;
    return{food:pick(k),limb,coat:coat[Math.random()*coat.length|0],glow,wait:many?i*.045:0,
      x:many?120+j*32+(row?7:-7):120,y:many?186+row*24:190,z:many?.78:1.55,tilt:many?(i*1.7%1-.5)*.5:0,
      ex:many?120+j*36+(row?9:-9):120,ey:many?84+row*31-Math.abs(j)*-5:98,e:many?.7:1.5}})}}
const wilds=Array.from({length:46},(_,i)=>{const a=PI*(1.04-(i%23)/22*1.08),r=i<23?104:84,h=(i*7.31)%1;return[120+Math.cos(a)*r*(1.02+h*.1),136-Math.sin(a)*(r-6+h*14),a,.85+h*.5,['#1f3d2a','#29502f','#18301f'][i%3],h]});
function bushes(c,t,u){oval(c,120,118,98,84,'#0d1812');const stir=u<0?0:Math.max(0,1-Math.abs(u-.7)/.7);
  for(const[x,y,a,z,f,h]of wilds){c.save();c.translate(x,y);c.rotate(-a+PI+Math.sin(t*(1.2+h)+h*9)*.05+Math.sin(u*34+h*20)*.1*stir);c.scale(z,z);shape(c,f,'M-16 0C-4 -16 22 -14 38 0 22 14 -4 16 -16 0z');line(c,'rgba(140,190,120,.2)',1.5,'M-10 0H32');c.restore()}}
function leaf(c,bob){c.save();c.translate(120,204+bob);oval(c,0,16,104,20,'rgba(0,0,0,.3)');shape(c,'#3d7a35','M-108 6C-80 -30 70 -38 110 -4 84 34 -64 42 -108 6z');shape(c,'#5fa347','M-104 4C-76 -28 66 -35 106 -5 80 27 -62 34 -104 4z');line(c,'#a9d679',3.5,'M-104 5Q0 -7 106 -4');
  for(let i=-7;i<8;i++){const x=i*13;line(c,'rgba(61,122,53,.55)',1.5,'M'+x+' -1L'+(x+10)+' '+(-24+Math.abs(i)*2.2)+'M'+x+' 1L'+(x+10)+' '+(26-Math.abs(i)*2.6))}c.restore()}
function eyes(c,g,u){if(['beak','maw'].includes(g.limb)&&reachAt(g,u)>0)return;   // its head is out of the bushes by then, eyes and all
  const o=on(u,.25+g.wait,.42+g.wait)*(1-Math.max(0,1-Math.abs(u-.78-g.wait)/.06));if(o<=0)return;c.save();c.translate(g.ex,g.ey);c.scale(g.e,g.e);
  for(const d of[-1,1]){const x=d*9;const h=c.createRadialGradient(x,0,1,x,0,17);h.addColorStop(0,tone(g.glow,.55*o));h.addColorStop(1,tone(g.glow,0));c.fillStyle=h;c.fillRect(x-17,-17,34,34);
    oval(c,x,0,6,5.5*o,g.glow,d*.2);if(['hand','web','beak','dig'].includes(g.limb)){oval(c,x,0,2.9,2.9*o,'#1a1418')}else oval(c,x,0,1.5,4.6*o,'#1a1418');oval(c,x-1.7,-1.7*o,1.1,1.1*o,'#fff')}c.restore()}
/* From the bushes to the food and back. at = how far along, 0 at the bushes and 1 at the food. */
const reachAt=(g,u)=>{const v=u-.95-g.wait;return v<0?0:v<.22?soft(v/.22):v<.32?1:1-soft(on(v,.32,.62))},took=(g,u)=>u-.95-g.wait>.24;
/* Limbs start out in the shade of the bushes. An animal on its own is big enough to use both, one from each side of its face. */
function limb(c,g,u,m){const k=reachAt(g,u);if(k<=0)return;if(g.limb==='beak'||g.limb==='maw')return bill(c,g,k,m);const x0=g.ex+m*(g.many?9:52),y0=g.ey+(g.many?12:34),x=mix(x0,g.x+m*(g.many?0:24),k),y=mix(y0,g.y-(g.many?10*g.z:8),k),w=g.many?15:25,a=Math.atan2(y-y0,x-x0+.01),[fur,dark]=g.coat;
  const f=c.createLinearGradient(x0,y0,mix(x0,x,.8),mix(y0,y,.8));f.addColorStop(0,tone(dark,0));f.addColorStop(1,fur);c.lineCap='round';c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(x0+m*w*.5,mix(y0,y,.55),x,y);c.stroke();
  c.save();c.globalAlpha=on(k,0,.3);c.translate(x,y);c.rotate(g.many?a-PI/2:m*.3);c.scale(w/27,w/27);
  if(g.limb==='hand'){for(const q of[-.75,-.27,.2,.62]){c.save();c.rotate(-q);line(c,dark,6.5,'M0 4V'+(20-Math.abs(q)*5));c.restore()}line(c,dark,6,m<0?'M11 0L19 9':'M-11 0L-19 9');oval(c,0,3,13,11,dark);oval(c,0,-3,14,9,fur)}
  else{if(g.limb==='paw')for(const q of[-26,-16])line(c,dark,4,'M-10 '+q+'Q0 '+(q+6)+' 10 '+q);for(const q of[-10,0,10])line(c,'#fff8ea',2.5,'M'+q+' 14v7');oval(c,0,4,18,14,fur);for(const q of[-10,0,10])oval(c,q,12,6.5,7,fur);for(const q of[-5,5])line(c,dark,2,'M'+q+' 10v6')}
  c.restore()}
/* A hornbill has no paws: its neck comes down once and the great bill picks the fruit up */
function bill(c,g,k,m){if(!g.many&&m<0)return;const x0=g.ex,y0=g.ey+4,x=mix(x0,g.x,k),y=mix(y0,g.y-(g.many?16:30),k),z=g.many?.5:1,a=Math.atan2(y-y0,x-x0+.01)-PI/2,[ink,horn]=g.coat;
  const f=c.createLinearGradient(x0,y0,x,y);f.addColorStop(0,tone(ink,0));f.addColorStop(.7,ink);c.lineCap='round';c.strokeStyle=f;c.lineWidth=34*z;c.beginPath();c.moveTo(x0,y0);c.lineTo(x,y-8*z);c.stroke();
  c.save();c.globalAlpha=on(k,0,.3);c.translate(x,y);c.rotate(a);c.scale(z,z);oval(c,0,-8,18,16,ink);if(g.limb==='maw'){shape(c,ink,'M-17 -8C-18 16 -9 34 0 34 9 34 18 16 17 -8z');shape(c,horn,'M-9 12C-8 26 -4 31 0 31 4 31 8 26 9 12 4 20 -4 20 -9 12z');for(const q of[-9,9]){oval(c,q,-6,4.4,4.4,'#f2b23c');oval(c,q,-6,1.3,3.8,'#1a1418');oval(c,q*.35,27,1.4,1.2,'#1a1418')}c.restore();return}
  if(horn==='#f7c564'||horn==='#f4dfa4')shape(c,horn==='#f7c564'?'#e8502a':'#e3bf6b','M10 -16C26 -14 24 8 12 16L4 4z');shape(c,horn,'M-13 -4C-15 18 -7 34 2 42 5 26 12 12 12 -4z');line(c,'rgba(90,60,20,.45)',2,'M-1 2Q-4 22 1 38');for(const q of[-10,9]){oval(c,q,-10,4.6,4.6,'#fff');oval(c,q,-9,2.4,2.6,'#1a1418')}c.restore()}
function dish(c,g,t,u){const k=reachAt(g,u),taken=took(g,u);if(taken&&k<.12)return;const land=on(t,g.wait*2,.32+g.wait*2),drop=(1-soft(land))*-190,hop=land<1?0:Math.abs(Math.sin(on(t,.32+g.wait*2,.52+g.wait*2)*PI))*-9;
  c.save();c.translate(taken?mix(g.ex,g.x,k):g.x,(taken?mix(g.ey+14*g.e,g.y,k):g.y+drop+hop)+(u<0?Math.sin(t*2.4+g.x)*.8:0));c.scale(g.z,g.z);c.rotate(g.tilt);oval(c,0,17,25,5,taken?'rgba(0,0,0,0)':'rgba(20,50,20,.32)');FOOD[g.food].draw(c);c.restore()}
function crumbs(c,g,u,i){const v=u-1.18-g.wait;if(v<0||v>.55)return;const n=g.many?6:16;for(let j=0;j<n;j++){const a=-PI*(.1+.8*((j*.618+i*.37)%1)),s=(g.many?55:95)*(.6+(j*.41)%1*.6);oval(c,g.x+Math.cos(a)*s*v*1.5,g.y+Math.sin(a)*s*v*1.5+190*v*v,2.4*(1-v),2.4*(1-v),FOOD[g.food].kind==='fruit'?j%2?'#ffb84a':'#f2604a':j%2?'#e8b27a':'#a4541f')}}
function smell(c,t,u){const a=.32*on(t,.5,1.1)*(u<0?1:1-on(u,.7,1))*(1+(u<0?0:1.3*on(u,0,.3)));if(a<=0)return;for(let i=0;i<3;i++){const x=88+i*32,l=[];for(let j=0;j<13;j++)l.push((j?'L':'M')+(x+Math.sin(t*2.6+i*2-j*.55)*(2+j*.75))+' '+(166-j*7-(u<0?0:on(u,0,.6)*14)));
    const f=c.createLinearGradient(0,166,0,78);f.addColorStop(0,'rgba(255,240,200,0)');f.addColorStop(.35,tone('#fff0c8',a));f.addColorStop(1,'rgba(255,240,200,0)');line(c,f,4.5,l.join(''))}}
function blaze(c,u,glow,ends){const k=soft(on(u,1.35,ends));if(k<=0)return;c.save();c.translate(120,150);c.save();c.rotate(u*.5);c.fillStyle=tone(glow,.4*k);for(let i=0;i<14;i++){c.rotate(PI/7);c.beginPath();c.moveTo(0,0);c.lineTo(-9,-150*k);c.lineTo(9,-150*k);c.fill()}c.restore();
  const f=c.createRadialGradient(0,0,4,0,0,125*k+5);f.addColorStop(0,tone(pale(glow,on(k,.45,1)),Math.min(1,1.3*k)));f.addColorStop(.3,tone(glow,.85*k));f.addColorStop(1,tone(glow,0));c.fillStyle=f;c.fillRect(-150,-162,300,290);c.restore()}
const ends=many=>many?2.25:1.95;
function draw(c,w,t,u,top){c.save();c.translate(30,12);bushes(c,t,u);for(const g of w.guests)eyes(c,g,u);const pull=u<0?0:Math.sin(on(u,1.1,1.5)*PI*3)*3;leaf(c,pull);
  for(const g of w.guests)dish(c,g,t,u);smell(c,t,u);w.guests.forEach((g,i)=>{for(const m of g.many?[i%4<2?1:-1]:[-1,1])limb(c,g,u,m);crumbs(c,g,u,i)});if(u>=0)blaze(c,u,top,ends(w.many));c.restore()}
/* The still picture on the Lures screen: some of everything */
function plate(c){leaf(c,0);const a=[['bananas',66,186,.95],['fish',120,176,1.05],['papaya',172,188,.95],['drumstick',84,212,.95],['mangosteens',130,214,.85],['satay',170,216,.7]];for(const[f,x,y,z]of a){c.save();c.translate(x,y);c.scale(z,z);oval(c,0,17,25,5,'rgba(20,50,20,.32)');FOOD[f].draw(c);c.restore()}}
return{FOOD,DINER,laid,draw,plate,ends}})();
