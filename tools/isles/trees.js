/* The seven trees of Worlds 6 and 7. TREES: name -> [painter(g, sway 0 to 1), canvas size, anchor x, anchor y, scale]. Foot at 0,0. */
const bend=(k,a)=>(x,y)=>[x-y*k*a,y];
/* One leaf from its stalk outwards. v: colour of the midrib; three: the two long side veins of the cinnamon; ribs: short side veins; gloss: a shine along the upper half */
function leafAt(g,[x,y],r,L,W,c,v,o={}){g.save();g.translate(x,y);g.rotate(r);paper(g,PX*(o.lift??.45));const e=o.blunt?.72:.5;
  const shape=()=>{g.beginPath();g.moveTo(0,0);g.bezierCurveTo(L*.22,-W*1.05,L*e,-W*1.05,L,0);g.bezierCurveTo(L*e,W*1.05,L*.22,W*1.05,0,0)};shape();g.fillStyle=c;g.fill();flat(g);
  if(o.half){g.save();shape();g.clip();g.fillStyle=o.half;g.fillRect(0,0,L,W*1.2);g.restore()}
  if(o.gloss){g.save();shape();g.clip();limb(g,[[L*.18,-W*.42],[L*.5,-W*.72],[L*.8,-W*.3]],W*.24,o.gloss);g.restore()}
  if(v)limb(g,[[L*.04,0],[L*.92,0]],o.rib||.8,v);
  if(o.three)for(const s of[-1,1])limb(g,[[L*.06,0],[L*.36,s*W*.62],[L*.88,s*W*.08]],(o.rib||.8)*.9,v);
  if(o.ribs)for(let i=1;i<=o.ribs;i++)for(const s of[-1,1]){const u=i/(o.ribs+1);limb(g,[[L*u*.86,0],[L*(u*.86+.14),s*W*.62*Math.sin(Math.PI*(.18+u*.7))]],(o.rib||.8)*.7,v)}
  g.restore()}
const clump=(g,at,rows)=>{for(const[x,y,w,h,c]of rows){paper(g,PX);el(g,...at(x,y),w,h,0,c)}};
/* A trunk with soft sides through [half width, x, y] from the foot up, with a lit stripe */
function bole(g,at,p,c,l){paper(g,PX);const side=s=>p.map(([w,x,y])=>at(x+s*w,y)),run=(q,first)=>{q.forEach((b,i)=>{if(!i)return first?g.moveTo(...b):g.lineTo(...b);const a=q[i-1],m=(a[1]+b[1])/2;g.bezierCurveTo(a[0],m,b[0],m,...b)})};
  g.fillStyle=c;g.beginPath();run(side(-1),1);run(side(1).reverse());g.closePath();g.fill();flat(g);if(!l)return;g.fillStyle=l;g.beginPath();const lit=(u)=>p.map(([w,x,y],i)=>at(x+w*u,y-(i?0:1)));run(lit(-.66),1);run(lit(-.16).reverse());g.closePath();g.fill()}
const roots=(g,at,c,rows)=>{paper(g,PX);for(const[x,w]of rows)limb(g,[at(x*.25,-11),[x*.6,-4],[x,-.8]],w,c)};
const star=(g,[x,y],R,c,turn=0,w=.52)=>{paper(g,PX*.45);for(let i=0;i<5;i++){const r=turn+i*1.2566;el(g,x+Math.cos(r)*R*.56,y+Math.sin(r)*R*.5,R*.56,R*w*.6,r,c)}flat(g)};

/* ---------- Pong Pong: a round glossy crown of long leaves in rosettes, big white pinwheel flowers with a yellow and pink eye, and green fruit like tennis balls ---------- */
function pongpong(g,a){const at=bend(.045,a),B='#8f7d6c',L='#b5a28e';
  roots(g,at,B,[[-13,5],[13,5]]);bole(g,at,[[7.4,0,0],[4.6,0,-16],[4.4,1,-36]],B,L);for(const[x,y]of[[2,-10],[-1,-22],[2.4,-30]])limb(g,[at(x-1.6,y),at(x+1.6,y-.6)],1,'#6c5b4d');
  paper(g,PX);for(const[X,Y,w]of[[-27,-58,4.4],[28,-59,4.4],[-9,-70,4],[12,-72,4]])limb(g,[at(1,-32),at(X*.55,-44),at(X,Y)],w,B);
  clump(g,at,[[-27,-60,17,13,'#1f5b38'],[28,-61,17,13,'#1f5b38'],[0,-62,24,14,'#1f5b38'],[-15,-76,18,12,'#2c7446'],[16,-78,18,12,'#2c7446'],[0,-87,15,9,'#36864f']]);
  const rose=(x,y,z,l)=>{const q=at(x,y);for(const r of[2.95,.2,2.45,.7,-2.75,-.4,-2.2,-.95,-1.57])leafAt(g,q,r,14*z,3.2*z,l?'#4fa35a':'#358a4c',l?'#b9e59a':'#8fd08a',{blunt:1,gloss:l?'#8bd07c':'#62b56a',lift:.35})};
  for(const[x,y,z,l]of[[-34,-56,.95,0],[35,-57,.95,0],[-12,-56,.95,0],[14,-58,.95,0],[-25,-72,1,1],[26,-74,1,1],[1,-72,1,0],[-9,-87,.95,1],[11,-89,.95,1]])rose(x,y,z,l);
  /* Fruit on stalks */
  for(const[x,y,r]of[[-31,-45,6.6],[-18,-48,5.6],[24,-46,6.8],[38,-49,5.4],[4,-51,5.8]]){const q=at(x,y+Math.abs(x)*.02);q[0]+=a*2;flat(g);limb(g,[[q[0]-a*2,q[1]-r-6],[q[0],q[1]-r+1]],1.5,'#4b7a34');paper(g,PX*.7);el(g,q[0],q[1],r,r*1.04,0,'#6fbf3a');flat(g);el(g,q[0]+r*.1,q[1]+r*.35,r*.74,r*.55,0,'#5aa830');el(g,q[0]-r*.34,q[1]-r*.36,r*.34,r*.26,-.6,'#dff5a8')}
  for(const[x,y,z]of[[-37,-64,1],[-16,-64,1.08],[14,-68,1.12],[37,-68,1],[-24,-81,1.05],[24,-85,1.05],[-1,-80,1.1],[1,-96,.95]]){const q=at(x,y);star(g,q,7.4*z,'#ffffff',x*.3,.62);el(g,...q,2.5*z,2.3*z,0,'#ff7fa6');el(g,...q,1.5*z,1.4*z,0,'#ffd23a')}
  paper(g,PX*.7);el(g,18,-2.4,5.2,5,0,'#6fbf3a');flat(g);el(g,16.4,-4.2,1.7,1.3,-.6,'#dff5a8')}

/* ---------- Noni: a small, open bush of very big shiny leaves with deep veins, and lumpy pale fruit covered in eyes ---------- */
function noni(g,a){const at=bend(.055,a),B='#a08a63',L='#c6b084';
  roots(g,at,B,[[-9,4],[9,4]]);bole(g,at,[[5.4,0,0],[3.4,0,-10],[3,-1,-24]],B,L);
  paper(g,PX);for(const[X,Y,w]of[[-22,-42,3.4],[21,-44,3.4],[-1,-60,3.2]])limb(g,[at(-1,-20),at(X*.5,-29),at(X,Y)],w,B);
  const big=(x,y,r,z,l)=>leafAt(g,at(x,y),r-(x>0?-1:1)*a*.06,31*z,10.6*z,['#1f6b3a','#2f8a45','#4aa950'][l],['#7cc46c','#a3dc7e','#cdf29a'][l],{ribs:4,rib:1.1,gloss:['#3c8a4e','#57ac5c','#83cf72'][l],lift:.8});
  for(const q of[[-14,-34,2.75,1,0],[13,-36,.4,1,0],[-17,-43,-2.8,1.02,0],[17,-45,-.3,1.02,0],[-4,-40,2.2,.8,0],[5,-41,.95,.8,0],[-12,-50,-2.35,1,1],[13,-52,-.75,1,1],[-19,-39,3,.86,1],[19,-41,.12,.86,1],[-5,-54,-1.95,1.02,1],[6,-55,-1.15,1.02,1],[0,-54,-1.57,1.04,2]])big(...q);
  const fruit=(x,y,z,r)=>{const q=at(x,y);g.save();g.translate(q[0]+a*1.5,q[1]);g.rotate(r);g.scale(z,z);flat(g);limb(g,[[0,-10],[0,-6]],2.2,'#6f9a3e');paper(g,PX*.7);const n=[[0,-5.4,4.2],[-3.6,-2.6,4],[3.6,-2.8,4],[-4.2,1.8,4],[4.2,1.6,4],[-2,5.4,3.9],[2.4,5.2,3.8],[0,0,5.4]];for(const[X,Y,R]of n)el(g,X,Y,R,R,0,'#eef0b4');flat(g);for(const[X,Y,R]of n)el(g,X-.7,Y-.9,R*.62,R*.55,0,'#fbfbdc');for(const[X,Y]of[[0,-5.2],[-4,-2.4],[3.8,-2.8],[-.2,-.6],[-4.6,2.4],[4.4,2],[-1.8,5.6],[2.6,5],[.6,2.8]]){el(g,X,Y,1.35,1.25,0,'#a08a3c');el(g,X,Y,.6,.55,0,'#5e4c1f')}g.restore()};
  fruit(-18,-29,1.2,.12);fruit(14,-32,1.28,-.12);fruit(-3,-45,1.18,.05);fruit(29,-45,.95,-.1);
  /* One fruit still in flower */
  const q=at(-27,-49);paper(g,PX*.5);el(g,...q,4,4.4,0,'#b7cf63');for(const[x,y]of[[-3,-3.4],[2.6,-3.6],[4,.8],[-4,1.2]])star(g,[q[0]+x,q[1]+y],2.9,'#fff',x)}

/* ---------- Penaga Laut: a grand seaside tree that leans out over the beach, its dark crown far wider than it is tall, white flowers around a gold brush of stamens, round green nuts ---------- */
function penaga(g,a){const at=bend(.03,a),B='#5d4a3e',L='#85705f',D='#3b2d26';
  flat(g);el(g,-3,2,38,6.4,0,'rgba(214,180,120,.85)');el(g,-10,1,24,3.6,0,'rgba(240,214,158,.9)');
  roots(g,at,B,[[-32,7],[-20,7],[8,6],[17,6]]);
  paper(g,PX);limb(g,[at(6,-34),at(40,-40),at(66,-58)],7,B);limb(g,[at(2,-40),at(-30,-46),at(-46,-64)],7,B);
  bole(g,at,[[13,-8,0],[9,-4,-16],[8.4,8,-44],[7,20,-64]],B,L);limb(g,[at(12,-48),at(6,-66),at(-10,-84)],7,B);limb(g,[at(17,-58),at(28,-70),at(38,-84)],6.4,B);
  flat(g);for(const[x,y,h,m]of[[-13,-4,12,2],[-6,-3,13,3],[0,-10,12,3.4],[-7,-20,13,4],[1,-26,14,5],[8,-34,12,4.4],[3,-44,10,3.6],[13,-48,10,3.4]])limb(g,[at(x,y),at(x+m*.3,y-h*.5),at(x+m,y-h)],1.5,D);
  limb(g,[at(12,-37),at(38,-42),at(58,-54)],1.6,L);
  clump(g,at,[[-48,-66,22,14,'#173f2c'],[72,-62,22,13,'#173f2c'],[-22,-70,25,14,'#173f2c'],[42,-68,27,14,'#173f2c'],[10,-74,28,14,'#173f2c'],[-36,-83,24,14,'#20543a'],[58,-79,24,14,'#20543a'],[-8,-91,27,15,'#20543a'],[30,-91,27,15,'#20543a'],[11,-101,26,12,'#2b6a48']]);
  /* Stiff oval leaves in opposite pairs, finely and evenly veined */
  const pair=(x,y,l,r=0)=>{const q=at(x,y),c=['#256247','#317a55','#439566'][l],v=['#5fa67c','#83c596','#aee0ae'][l];for(const d of[-2.75,-.4,-2.05,-1.1])leafAt(g,q,d+r,16,5.4,c,v,{ribs:3,rib:.55,gloss:['#367a5a','#4a9a6e','#62b585'][l],blunt:1,lift:.35})};
  for(const[x,y,l,r]of[[-60,-60,0,-.2],[-42,-56,0,0],[-24,-60,0,.1],[-5,-63,0,0],[15,-64,0,.1],[35,-58,0,0],[54,-55,0,.1],[76,-56,0,.2],[-52,-72,1,-.2],[-32,-73,1,0],[-12,-77,1,.1],[10,-79,1,0],[32,-77,1,0],[52,-71,1,.1],[72,-69,1,.2],[-37,-87,2,-.1],[-17,-93,2,0],[5,-95,2,0],[26,-97,2,.1],[46,-88,2,.1],[13,-106,2,0]])pair(x,y,l,r);
  for(const[x,y]of[[-50,-51],[-28,-51],[31,-50],[63,-49]]){const q=at(x,y);q[0]+=a*1.6;flat(g);for(const s of[-3.4,3.4,0])limb(g,[[q[0],q[1]-7],[q[0]+s,q[1]+(s?0:4)]],1.1,'#5f8a3c');paper(g,PX*.6);for(const[u,v]of[[-3.8,0],[3.8,.4],[0,5]]){el(g,q[0]+u,q[1]+v,4,4,0,'#9ccb4f');el(g,q[0]+u-1.1,q[1]+v-1.2,1.3,1.1,0,'#e4f5ae')}}
  for(const[x,y,z]of[[-61,-69,1],[-43,-79,1.1],[-24,-68,1],[-21,-86,1],[-2,-85,1.1],[18,-72,1.05],[20,-89,1.05],[42,-81,1.1],[61,-64,1],[66,-77,1],[2,-101,1],[34,-101,1]]){const q=at(x,y);paper(g,PX*.45);for(let i=0;i<6;i++){const r=i*1.047+x;el(g,q[0]+Math.cos(r)*4*z,q[1]+Math.sin(r)*3.6*z,3.3*z,2.4*z,r,'#fffdf4')}flat(g);el(g,...q,3.1*z,2.9*z,0,'#ffc928');for(let i=0;i<6;i++)el(g,q[0]+Math.cos(i*1.05)*2.3*z,q[1]+Math.sin(i*1.05)*2.1*z,.75,.75,0,'#e8890f');el(g,...q,1.05,1.05,0,'#ff8fa8')}}

/* ---------- Tiup Tiup: a slim little tree in narrow storeys, dark leaves with a flame of red young ones at every tip, creamy buds and small pointed berries that drop all year ---------- */
function tiup(g,a){const at=bend(.05,a),B='#7a5644',L='#a27a62';
  roots(g,at,B,[[-8,3.6],[8,3.6]]);bole(g,at,[[4.8,0,0],[3,0,-14],[2.6,0,-50],[1.8,0,-96]],B,L);for(const y of[-9,-19,-27])limb(g,[at(-1,y),at(1.8,y-1)],.9,'#523629');
  const tier=(y,w,n,l)=>{paper(g,PX*.8);for(const s of[-1,1])limb(g,[at(0,y+9),at(s*w*.5,y+4),at(s*w,y)],2.2,B);clump(g,at,[[-w*.5,y+1,w*.55,7,'#1c4733'],[w*.5,y,w*.55,7,'#1c4733'],[0,y-3,w*.6,8,'#265a40']]);
    for(let i=0;i<n;i++){const u=n>1?i/(n-1)*2-1:0,q=at(u*w,y-4*(1-u*u)),r=-1.57+u*1.05;for(const d of[-1.35,1.35,-.85,.85])leafAt(g,q,r+d,11,3.1,l?'#3b8156':'#2b6a48',l?'#94cfa0':'#6fb088',{lift:.35,gloss:l?'#5fa577':'#458661'});
      for(const d of[-.42,.42,0])leafAt(g,[q[0]+Math.cos(r)*2.6,q[1]+Math.sin(r)*2.6],r+d,d?11:14,2.7,d?'#e2402f':'#ff6a48',d?'#ffa48c':'#ffd0b4',{lift:.35})}};
  clump(g,at,[[0,-56,17,17,'#1c4733'],[0,-78,16,18,'#1c4733']]);tier(-42,15,3,0);tier(-55,22,4,0);tier(-69,23,4,0);tier(-82,18,4,1);tier(-92,9,2,1);tier(-97,0,1,1);
  /* Berries on short stalks under each storey */
  for(const[x,y]of[[-13,-31],[-1,-33],[12,-31],[-20,-45],[-7,-47],[7,-47],[20,-45],[-14,-60],[1,-62],[15,-60],[-7,-75],[9,-75]]){const q=at(x,y);q[0]+=a*1.4;flat(g);limb(g,[[q[0],q[1]-6],q],.9,'#8a5a3c');el(g,q[0],q[1]-.6,3,1.6,0,'#a9c46a');paper(g,PX*.5);poly(g,[[q[0]-2.2,q[1]+3],[q[0],q[1]+7.8],[q[0]+2.2,q[1]+3]],'#6d3a52');el(g,q[0],q[1]+2.4,3.1,3,0,'#6d3a52');flat(g);el(g,q[0]-1,q[1]+1.4,.95,.8,0,'#d59ab4')}
  for(const[x,y]of[[-24,-57],[24,-58],[0,-54],[-1,-83]]){const q=at(x,y);paper(g,PX*.4);el(g,...q,3,3.3,0,'#fff3cf');flat(g);el(g,q[0],q[1]+1.8,1.6,1.1,0,'#e9b94c')}
  flat(g);for(const[x,y]of[[-12,1.6],[13,2],[5,3.6]])el(g,x,y,2.1,1.9,0,'#6d3a52')}

/* ---------- Leban: a crooked pale trunk that sheds its bark in flakes, leaves like open hands, sprays of violet flowers ---------- */
function leban(g,a){const at=bend(.045,a),B='#c3ab86',L='#e4d2ae',D='#8a7050';
  roots(g,at,B,[[-14,5.4],[13,5.4]]);bole(g,at,[[8,0,0],[5.4,-1,-13],[5.2,-7,-28],[5,3,-46],[4,1,-58]],B,L);
  paper(g,PX);limb(g,[at(-6,-28),at(-22,-34),at(-24,-52),at(-34,-62)],4.6,B);limb(g,[at(3,-44),at(20,-46),at(22,-60),at(34,-68)],4.6,B);limb(g,[at(1,-54),at(-8,-66),at(0,-84)],4.2,B);
  for(const[x,y,z]of[[-4,-7,1],[3,-14,1.1],[-6,-20,1],[-8.6,-31,1],[-1,-27,.9],[1,-39,1.05],[5,-49,.9]]){const q=at(x,y);paper(g,PX*.5);poly(g,[[q[0]-2.6*z,q[1]-4*z],[q[0]+1.9*z,q[1]-4.8*z],[q[0]+2.8*z,q[1]+3*z],[q[0]+.2,q[1]+4.6*z],[q[0]-1.9*z,q[1]+2*z]],D);flat(g);limb(g,[[q[0]-2*z,q[1]-3.6*z],[q[0]+1.4*z,q[1]-4.2*z]],1,'#f6ead0')}
  clump(g,at,[[-31,-62,14,9,'#4f7d2b'],[32,-68,14,9,'#4f7d2b'],[0,-72,19,11,'#4f7d2b'],[-1,-86,14,9,'#5f9433']]);
  const hand=(x,y,z,r,l)=>{const q=at(x,y),c=['#5d9130','#79ae3c','#97c94c'][l],v=['#a9d068','#c9e884','#e4f7a4'][l];for(const[d,k]of[[1.95,.6],[-1.95,.6],[1.05,.86],[-1.05,.86],[0,1]])leafAt(g,q,r+d,21*z*k,5.3*z*k**.5,c,v,{lift:.7,rib:1.1,blunt:1});flat(g);el(g,...q,1.5,1.4,0,v)};
  for(const q of[[-34,-54,.95,2.2,0],[-8,-60,.95,1.8,0],[17,-61,.95,1.3,0],[38,-60,.95,.9,0],[-42,-65,1.05,3,1],[43,-71,1.05,.15,1],[-22,-70,1.05,-2.3,1],[23,-75,1.05,-.85,1],[0,-73,1.05,1.57,1],[-10,-88,1.1,-2.2,2],[11,-89,1.1,-.9,2]])hand(...q);
  const spray=(x,y,r,z=1)=>{const q=at(x,y);g.save();g.translate(...q);g.rotate(r+a*.06);g.scale(z,z);flat(g);limb(g,[[0,4],[0,-17]],1.3,'#7d8a4a');for(const[u,v]of[[-6.4,-3],[6.4,-4],[-5.2,-9],[5.2,-10],[-3,-15],[3,-15.6],[0,-20],[0,-6.4],[0,-13]]){limb(g,[[0,v+3],[u,v]],.9,'#7d8a4a');paper(g,PX*.35);for(const[X,Y]of[[-1.7,-.8],[1.7,-.8],[0,-2.3]])el(g,u+X,v+Y,2,1.8,0,'#a273e8');el(g,u,v+1.2,2.4,2,0,'#7440cc');flat(g);el(g,u,v,.9,.8,0,'#fff3b8')}g.restore()};
  spray(-34,-70,-.5,1.1);spray(35,-77,.45,1.1);spray(0,-101,0,1.15);spray(-16,-78,-.25,.95);spray(18,-83,.2,.95)}

/* ---------- Wild Cinnamon: a neat dome on a smooth grey trunk, every leaf with three long veins, the whole top flushed pink and red with hanging young leaves; curls of bark at its foot ---------- */
function cinnamon(g,a){const at=bend(.035,a),B='#8d7a70',L='#b8a498';
  roots(g,at,B,[[-17,6],[17,6],[-8,5]]);bole(g,at,[[9.4,0,0],[6.2,0,-16],[6,0,-44]],B,L);
  /* A peeled patch, warm brown inside */
  paper(g,PX*.5);poly(g,[at(-3,-14),at(3.6,-15),at(3.2,-29),at(-2.6,-28)],'#c9713a');flat(g);limb(g,[at(-1,-16),at(-.8,-27)],1,'#e9a066');paper(g,PX*.6);limb(g,[at(4,-15),at(7.4,-21),at(4.2,-29)],2.4,'#8a4a26');
  paper(g,PX);for(const[X,Y,w]of[[-36,-64,5],[37,-65,5],[-16,-80,4.6],[17,-81,4.6]])limb(g,[at(0,-38),at(X*.5,-50),at(X,Y)],w,B);
  clump(g,at,[[-37,-64,19,14,'#2a5f34'],[38,-65,19,14,'#2a5f34'],[-13,-60,22,13,'#2a5f34'],[14,-61,22,13,'#2a5f34'],[-28,-82,21,15,'#37763d'],[29,-83,21,15,'#37763d'],[0,-80,28,18,'#37763d'],[-15,-97,20,13,'#d9506a'],[16,-98,20,13,'#d9506a'],[0,-104,20,11,'#ee6f80']]);
  const tuft=(x,y,c,v,z=1,o={})=>{const q=at(x,y);for(const d of[.86,-.86,0])leafAt(g,q,Math.PI/2-d-x*.014,19*z,6.6*z,c,v,{three:1,rib:1,lift:.4,...o})};
  for(const[x,y,l]of[[-46,-63,0],[-29,-59,0],[-11,-57,0],[10,-57,0],[29,-60,0],[47,-64,0],[-40,-76,1],[-20,-73,1],[1,-73,1],[22,-74,1],[41,-77,1]])tuft(x,y,l?'#57a14c':'#3f8743',l?'#d3f0a0':'#aedc8a');
  for(const[x,y,c,v]of[[-41,-88,'#f58a76','#ffe0c8'],[41,-89,'#f58a76','#ffe0c8'],[-24,-88,'#ef5f78','#ffd0d2'],[24,-89,'#ef5f78','#ffd0d2'],[0,-88,'#f7937c','#ffe6cc'],[-29,-101,'#e2415f','#ffc4cc'],[30,-102,'#e2415f','#ffc4cc'],[-10,-101,'#fb8f8f','#fff0e0'],[12,-102,'#ef5f78','#ffd0d2'],[-13,-114,'#ffab8c','#fff3dc'],[13,-115,'#e2415f','#ffc4cc'],[0,-118,'#ff7f8c','#ffe6e0']])tuft(x,y,c,v,.92);
  const quill=(x,y,r)=>{g.save();g.translate(x,y);g.rotate(r);paper(g,PX*.7);g.fillStyle='#a85a2c';g.beginPath();g.roundRect(-11,-3.4,22,6.8,2.4);g.fill();flat(g);limb(g,[[-9,-1.4],[8,-1.4]],1.4,'#d98a50');el(g,11,0,2.2,3.5,0,'#e5a468');limb(g,[[11,1.6],[12,0],[11,-1.4],[10.2,0]],.9,'#7a3c1a');g.restore()};quill(-23,1,-.12);quill(-15,5,.1);quill(23,3,.16)}

/* ---------- Nyatoh Puteh: the tall one. Buttresses, a straight red-brown trunk weeping white sap, storeys of leaves that show their coppery gold undersides, more of them as the wind lifts the crown ---------- */
function nyatoh(g,a){const at=bend(.04,a),B='#8a4f38',L='#b57557',D='#5f3223';
  for(const[x,h,c]of[[-29,36,'#6f3d2b'],[29,34,'#6f3d2b'],[-15,44,'#7d4632'],[16,42,'#7d4632']]){paper(g,PX);g.fillStyle=c;g.beginPath();g.moveTo(x<0?-5:5,-h);g.quadraticCurveTo(x*.36,-10,x,.6);g.lineTo(x*.2,2);g.lineTo(0,-6);g.fill();flat(g);limb(g,[[x*.24,-h*.62],[x*.42,-h*.24],[x*.84,-.6]],1.1,L)}
  bole(g,at,[[9,0,1],[6.6,0,-34],[5.4,0,-90],[4,0,-138]],B,L);for(const[x,y,h]of[[2,-20,12],[4,-40,14],[1.4,-56,12],[3.4,-76,12],[0,-34,9]])limb(g,[at(x,y),at(x+.5,y-h)],1.1,D);
  /* A cut with white sap running from it */
  limb(g,[at(-4.6,-55),at(4.6,-59)],3,D);paper(g,PX*.4);limb(g,[at(-1,-56),at(-1.4,-40)],3,'#fffdf2');limb(g,[at(2.6,-57),at(2.6,-47)],2.4,'#fffdf2');el(g,...at(-1.4,-39),2.2,2.9,0,'#fffdf2');flat(g);
  paper(g,PX);for(const[y,X,Y,w]of[[-74,-34,-92,4.4],[-78,36,-98,4.4],[-92,-42,-116,4],[-96,43,-122,4],[-112,-26,-142,3.4],[-116,24,-146,3.4]])limb(g,[at(0,y),at(X*.5,y-5),at(X,Y)],w,B);
  clump(g,at,[[-30,-95,17,9,'#234f2e'],[32,-101,17,9,'#234f2e'],[0,-100,20,10,'#234f2e'],[-40,-117,18,10,'#234f2e'],[41,-122,18,10,'#234f2e'],[-14,-120,20,13,'#2e653a'],[17,-124,20,13,'#2e653a'],[-26,-140,18,11,'#2e653a'],[26,-144,18,11,'#2e653a'],[0,-145,20,13,'#3b7a45'],[-9,-157,14,8,'#3b7a45'],[12,-159,14,8,'#3b7a45']]);
  /* Rosettes: green faces above, gold backs hanging below */
  const rose=(x,y,l,z=1)=>{const q=at(x,y),lift=a*.3;for(const d of[2.62,.52,2.1,1.04,1.57])leafAt(g,q,d+(d>1.57?lift:d<1.57?-lift:0),14.6*z,4.5*z,d===1.57?'#dc9440':d>2.5||d<.5?'#a9571f':'#c4742b',d===1.57?'#ffdc92':'#f2b566',{lift:.5,rib:1,blunt:1});
    for(const d of[-2.85,-.3,-2.2,-.95,-1.57])leafAt(g,q,d,15.5*z,4.7*z,['#357a42','#479150','#62ab5c'][l],['#8ccb85','#aadf94','#cdf0a8'][l],{lift:.4})};
  for(const q of[[-37,-90,0],[-17,-88,0],[5,-91,0],[24,-94,0],[42,-99,0],[-52,-111,0],[-31,-109,1],[-9,-108,1],[13,-111,1],[34,-114,1],[54,-118,0],[-41,-128,1],[-20,-127,1],[2,-129,1],[24,-131,1],[43,-135,1],[-29,-146,2],[-8,-147,2],[14,-149,2],[32,-151,2,.95],[-14,-162,2,.95],[8,-165,2,.95]])rose(...q);
  for(const[x,y]of[[-26,-101],[15,-103],[-10,-121],[34,-126],[3,-142]]){const q=at(x,y);flat(g);for(const[u,v]of[[-3,1],[0,-2],[2.8,1.4],[-.4,3]])el(g,q[0]+u,q[1]+v,1.7,1.6,0,'#fff3d6')}
  flat(g);for(const[x,y,r]of[[-22,3,.3],[22,3,-.4],[8,5,.1]])leafAt(g,[x,y],r,9,2.6,'#de9236','#ffd98a',{lift:.3})}
Object.assign(TREES,{t_pongpong:[pongpong,340,160,260,2.1],t_noni:[noni,300,150,230,2.15],t_penaga:[penaga,460,215,290,2.25],t_tiup:[tiup,320,150,280,2.05],t_leban:[leban,360,175,290,2.1],t_cinnamon:[cinnamon,400,190,310,2.2],t_nyatoh:[nyatoh,460,215,400,2]});
