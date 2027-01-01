/* The hub's ground, trees and places, in the look of the battle maps and the Park. It draws with the page's own brushes and
   pictures, which src/hub.js hands over.
   Nothing here is made by people: every place is a rock, a hollow, a nest or something that grows.
   Coordinates are the hub's: 600 by 640, and a place's x, y is the middle of its front edge on the ground.
   Places are drawn in units of BZ, close to those of the battle maps. */
window.HubScene=({box,rim,pkOval,pkPic,pkGlint,dice,trace,away,SOFT,PKB,pod,LURE})=>{
const W=600,H=640,RES=3,BZ=.8;
const spawn={x:300,y:322};
/* Where each place stands, the ground it takes to the sides and behind, and how high it reaches */
const PLOTS={
  reserve:{x:104,y:206,rx:44,ry:13,height:58},
  pods:{x:224,y:200,rx:24,ry:12,height:72},
  lures:{x:376,y:200,rx:33,ry:12,height:62},
  park:{x:498,y:206,rx:42,ry:15,height:48},
  team:{x:108,y:326,rx:38,ry:14,height:62},
  modify:{x:492,y:326,rx:33,ry:12,height:60},
  account:{x:218,y:392,rx:9,ry:7,height:40},
  guide:{x:388,y:404,rx:28,ry:9,height:57},
  errands:{x:106,y:452,rx:38,ry:12,height:54},
  hunt:{x:498,y:452,rx:33,ry:10,height:60},
  pin:{x:214,y:478,rx:15,ry:7,height:43},
  monsoon:{x:388,y:286,rx:27,ry:10,height:66},
  weekly:{x:212,y:286,rx:20,ry:9,height:64},
  fight:{x:300,y:462,rx:42,ry:10,height:82}
};
const CLEARING=[300,286,74,40],POND=[118,566,84,33],BANYAN=[300,196];
/* The lane out through the arch, then the trails */
const PATHS=[
  [[300,300],[300,700]],
  [[300,286],[240,262],[224,222],[104,222]],[[300,286],[360,262],[376,222],[498,222]],
  [[300,290],[230,300],[190,344],[108,344]],[[300,290],[370,300],[410,344],[492,344]],
  [[300,410],[240,412],[150,412],[52,412],[46,470],[106,472],[203,494],[300,492]],
  [[300,424],[400,424],[450,430],[498,470],[400,488],[300,492]]
].map(p=>SOFT(p,false,3));
const trees=[['t_angsana',26,300,.8],['t_tembusu',574,292,.62],['t_mangosteen',20,214,.95],['t_mangosteen',583,206,.95],['t_mangosteen',576,408,1],['t_angsana',570,520,.8],['t_mangosteen',24,392,1],['t_tembusu',14,528,.62],
  ['t_angsana',228,606,.78],['t_mangosteen',368,560,1],['t_tembusu',385,640,.62],['t_angsana',500,668,.8],['t_mangosteen',588,628,1],['t_tembusu',60,664,.62],['t_mangosteen',160,650,1]];
/* What nobody walks through: middle and half axes */
const SOLID=[[POND[0],POND[1],POND[2]+8,POND[3]+7],[BANYAN[0],BANYAN[1]-6,30,12],...trees.map(([,x,y])=>[x,y-2,11,7])];
let stations=[];
const open=ids=>stations=ids.filter(id=>PLOTS[id]).map(id=>({id,...PLOTS[id]}));
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
/* A step of at most 4 at a time, sliding round whatever is in the way */
function move(x,y,dx,dy){
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/4));
  for(let i=0;i<n;i++){
    x=clamp(x+dx/n,24,W-24);y=clamp(y+dy/n,122,540);
    for(const[a,b,rx,ry]of[...SOLID,...stations.map(s=>[s.x,s.y-s.ry+2,s.rx,s.ry])]){
      const u=(x-a)/rx,v=(y-b)/ry,d=Math.hypot(u,v);
      if(d<1){if(d<.01){y=b+ry;continue}
        /* out to the rim, and a little along it, so walking straight at something goes round it */
        const s=Math.sign(dx*-v*ry+dy*u*rx)||1,t=Math.min(.35,1-d);x=a+(u/d-s*v*t)*rx;y=b+(v/d+s*u*t)*ry}
    }
  }
  return{x:clamp(x,24,W-24),y:clamp(y,122,540)}
}
/* The ground that counts as at the gate, marked with petals and big enough for four */
const GATE=[300,472,80,40],gate=(x,y)=>((x-GATE[0])/GATE[2])**2+((y-GATE[1])/GATE[3])**2<1;
const gapTo=(p,x,y)=>away(p,x,y);
/* ---------- the ground, painted once ---------- */
let ground=null;
/* Trodden earth with a ragged edge: overlapping ovals along each trail, all of one colour before the next */
function trails(g){
  const[X,Y,A,B]=CLEARING,at=[];const r=dice(77);
  for(const p of PATHS){let run=0;for(let i=1;i<p.length;i++){const[x,y]=p[i-1],[u,v]=p[i],l=Math.hypot(u-x,v-y);if(!l)continue;for(;run<l;run+=5)at.push([x+(u-x)*run/l+(r()-.5)*3,y+(v-y)*run/l+(r()-.5)*2.4,11+r()*4]);run-=l}}
  for(let i=0;i<34;i++){const q=i/34*6.2832,k=.8+r()*.2;at.push([X+Math.cos(q)*A*k,Y+Math.sin(q)*B*k,13+r()*6])}
  for(const[c,d,o]of[['rgba(70,60,25,.2)',4,2.5],['#b08a5c',1.5,.8],['#cfa577',-1,0],['#dcb88a',-4.5,-.4]]){for(const[x,y,z]of at)pkOval(g,c.startsWith('rgba')?'#769f49':c,x,y+o,z+d,(z+d)*.78);pkOval(g,c.startsWith('rgba')?'#769f49':c,X,Y+o,A+d,B+d)}
  /* Pebbles, dents and fallen leaves on it */
  for(let i=0;i<210;i++){const q=at[r()*at.length|0],x=q[0]+(r()-.5)*15,y=q[1]+(r()-.5)*11;pkOval(g,['rgba(140,98,58,.4)','rgba(255,240,205,.45)','rgba(140,98,58,.28)'][i%3],x,y,1+r()*1.8,.7+r()*.9)}
  for(let i=0;i<46;i++){const a=r()*6.28,k=Math.sqrt(r()),x=X+Math.cos(a)*A*k,y=Y+Math.sin(a)*B*k,t=r()*3;pkOval(g,['#8fae4a','#c98a3c','#d8b04a','#7a9c42'][i%4],x,y,3.4,1.5,t);g.strokeStyle='rgba(80,60,25,.35)';g.lineWidth=.5;g.beginPath();g.moveTo(x-Math.cos(t)*3,y-Math.sin(t)*3);g.lineTo(x+Math.cos(t)*3,y+Math.sin(t)*3);g.stroke()}
  for(let i=0;i<64;i++){const q=i/64*6.2832,k=.95+r()*.06;pkOval(g,['#e8503c','#ffd447','#f58fb0','#fff3e0'][i%4],GATE[0]+Math.cos(q)*GATE[2]*k,GATE[1]+Math.sin(q)*GATE[3]*k,2.5,1.6,r()*3)}
  /* Tracks: paws out to the battles, and round the clearing */
  const paw=(x,y,a)=>{g.save();g.translate(x,y);g.rotate(a);for(const[u,v,w]of[[0,1.2,2],[-2.3,-1.4,.9],[-.8,-2.6,.9],[.8,-2.6,.9],[2.3,-1.4,.9]])pkOval(g,'rgba(122,82,46,.5)',u,v,w,w*.86);g.restore()};
  for(let i=0;i<13;i++)paw(300+(i%2?5:-5),500+i*11,Math.PI);
  for(const[x,y,a]of[[262,266,-1.2],[252,270,-1.2],[246,263,-1.2],[338,268,1.2],[348,264,1.2],[353,272,1.2],[262,306,-2],[253,309,-2],[340,308,2],[349,310,2]])paw(x,y,a)
}
/* The edge of the forest along the top: trunks in the dark, then crowns, each row lighter than the one behind */
function forest(g,r){
  box(g,'#23482f',0,0,W,96);
  for(let i=0;i<34;i++){const x=i*18+r()*10,w=4+r()*6;box(g,i%2?'#3a4a33':'#2f3f2c',x,20,w,80)}
  for(const[y,c,d,z]of[[6,'#2f6238','#3a7341',30],[36,'#3a7a3f','#4a8d49',27],[62,'#4d9148','#62a653',21]])for(let x=-12;x<W+30;x+=z*1.15){const v=y+(r()-.5)*13,k=z*(.85+r()*.3);pkOval(g,'rgba(18,42,22,.28)',x+2,v+k*.5,k,k*.7);pkOval(g,c,x,v,k,k*.8);pkOval(g,d,x-k*.18,v-k*.2,k*.68,k*.5);for(let i=0;i<4;i++)pkOval(g,'rgba(170,215,110,.28)',x+(r()-.6)*k,v-r()*k*.5,3,1.5,r()*3)}
  g.lineWidth=1.6;for(let i=0;i<15;i++){const x=16+i*41+r()*18,l=14+r()*20;g.strokeStyle='#3c6b34';g.beginPath();g.moveTo(x,66);g.quadraticCurveTo(x+5,66+l*.6,x+1,66+l);g.stroke();for(let k=.3;k<1;k+=.3)pkOval(g,'#6faa4c',x+3,66+l*k,2.6,1.5,k*4)}
  for(let x=-10;x<W+20;x+=15)pkOval(g,x%2?'#5b9142':'#6aa14a',x+r()*6,99+r()*4,14,9)
}
function paint(){
  if(ground)return ground;
  const c=document.createElement('canvas');c.width=W*RES;c.height=H*RES;const g=c.getContext('2d',{alpha:false}),r=dice(2027);g.scale(RES,RES);g.lineJoin=g.lineCap='round';
  g.fillStyle='#86b655';g.fillRect(0,0,W,H);
  /* Darker and lighter patches, blades of grass, clover */
  for(let i=0;i<90;i++){g.globalAlpha=.42;pkOval(g,['#74a446','#93c161','#7dae4d'][i%3],r()*W,100+r()*(H-100),26+r()*46,10+r()*17)}g.globalAlpha=1;
  g.lineWidth=1;for(let i=0;i<900;i++){const x=r()*W,y=110+r()*(H-110);g.strokeStyle=i%2?'#6b9a3e':'#a3cd6e';g.beginPath();g.moveTo(x-1.6,y-2.6);g.lineTo(x,y);g.lineTo(x+1.6,y-3);g.stroke()}
  for(let i=0;i<170;i++){const x=r()*W,y=112+r()*(H-112);pkOval(g,i%3?'#fff6e4':'#ffe07a',x,y,1.3,1.1)}
  forest(g,r);
  /* Pond, with a shore of mud and stones */
  const[x,y,a,b]=POND;pkOval(g,'#769f49',x,y+2,a+11,b+9);pkOval(g,'#a5865a',x,y,a+7,b+6);pkOval(g,'#c4a676',x,y-.5,a+4.5,b+3.6);pkOval(g,'#3f8fb0',x,y,a,b);pkOval(g,'#5fb2cf',x,y+2,a-1.5,b-2);pkOval(g,'rgba(150,220,235,.4)',x-14,y+8,a*.6,b*.42);
  for(const[u,v]of[[-46,-8],[-34,2],[38,12],[52,2],[4,-16]]){pkOval(g,'#3f7f3a',x+u,y+v+1,7,3.6);pkOval(g,'#69ab4a',x+u,y+v,7,3.4);pkOval(g,'#ffd9ea',x+u+2,y+v-2,2.6,2)}
  trails(g);
  /* Low plants, stones and mushrooms wherever they touch nothing */
  const taken=[[BANYAN[0],BANYAN[1],46],...trees.map(q=>[q[1],q[2],16])],put=[];
  const free=(x,y,d)=>!taken.some(q=>Math.hypot(q[0]-x,(q[1]-y)*1.4)<q[2]+d)&&!Object.values(PLOTS).some(s=>Math.abs(x-s.x)<s.rx+d+3&&y>s.y-s.ry*2-d*.6-3&&y<s.y+22)&&
    PATHS.every(p=>gapTo(p,x,y)>17+d)&&Math.hypot((x-CLEARING[0])/(CLEARING[2]+d+9),(y-CLEARING[1])/(CLEARING[3]+d+4))>1&&Math.hypot((x-POND[0])/(POND[2]+d+7),(y-POND[1])/(POND[3]+d*.7+8))>1;
  const add=(n,x,y,d,z)=>{taken.push([x,y,d]);put.push([y,n,x,z])};
  for(let x=4,i=0;x<W;x+=19,i++)add(['fern','bush','leaf','bloom'][i%4],x,117+r()*4,9,.62);
  for(let i=0;i<14;i++){const q=i/14*6.283+.2,u=BANYAN[0]+Math.cos(q)*44,v=BANYAN[1]-2+Math.sin(q)*17;if(Math.abs(Math.cos(q))>.3||Math.sin(q)>0)put.push([v,i%3?'fern':'bloom',u,.46])}
  for(let i=0;i<9;i++){const q=2.6+i*.5;put.push([POND[1]+Math.sin(q)*(POND[3]+3),i%3?'reed':'stones',POND[0]+Math.cos(q)*(POND[2]+4),.6])}
  /* A ring of mushrooms and a meadow of flowers in the southeast */
  for(let i=0;i<11;i++){const q=i/11*6.283;add('shroom',452+Math.cos(q)*30,566+Math.sin(q)*15,5,.8)}
  for(let i=0;i<7;i++)add(['stones','bed','bloom'][i%3],420+i*23,606+(i%2)*15,12,.72);
  for(let i=0;i<6000&&put.length<235;i++){const x=6+r()*(W-12),y=132+r()*(H-120),n=['bush','bloom','tuft','fern','bloom','stones','tuft','leaf','shroom','tuft','bed'][r()*11|0],d=n==='tuft'||n==='shroom'?6:13;if(free(x,y,d))add(n,x,y,d+(d<9?4:3),.6)}
  put.sort((a,b)=>a[0]-b[0]);for(const[y,n,x,z]of put){g.save();g.translate(x,y);g.scale(z,z);PKB[n](g,dice(1+(x*37+y*101|0)));g.restore()}
  return ground=c
}
/* ---------- the places, each standing on 0,0 ---------- */
const shade=(g,a,b=12)=>pkOval(g,'rgba(40,50,20,.26)',4,0,a,b);
const poly=(g,c,...p)=>{g.fillStyle=c;trace(g,p,true);g.fill()};
/* A line of the given widths and colours on top of each other: [width, colour, shift] */
const limb=(g,p,...k)=>{const P=new Path2D(p);for(const[w,c,o=0]of k){g.save();g.translate(o,o?-1:0);g.strokeStyle=c;g.lineWidth=w;g.stroke(P);g.restore()}};
const blob=(g,c,p)=>{g.fillStyle=c;g.fill(new Path2D(p))};
/* A leaf from x, y: length, width, turn, colour, midrib */
const leaf=(g,x,y,l,w,a,c,m='rgba(230,250,190,.55)')=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.45,-w,l,0);g.quadraticCurveTo(l*.45,w,0,0);g.fill();g.strokeStyle=m;g.lineWidth=1.2;g.beginPath();g.moveTo(1,0);g.lineTo(l*.88,0);g.stroke();g.restore()};
/* Leaves out of one point, like a bird's nest fern */
const rosette=(g,x,y,l,n=7,c=['#3f8a3c','#63ad4d'])=>{for(let i=0;i<n;i++)leaf(g,x,y,l*(.82+.18*Math.sin(i*9)),l*.2,-Math.PI*(i+.5)/n,c[i%2])};
const moss=(g,...q)=>{for(const[x,y,a,b]of q){pkOval(g,'#5b9142',x,y,a,b);pkOval(g,'#7fb85a',x-a*.15,y-b*.3,a*.7,b*.5)}};
const grass=(g,...q)=>{for(const[x,y,z]of q){g.save();g.translate(x,y);g.scale(z,z);PKB.tuft(g,dice(3+(x*7+90|0)));g.restore()}};
const PLACES={
  /* Two old roots grown together into an arch over the lane */
  fight(g){shade(g,60);
    for(const m of[-1,1]){g.save();g.scale(m,1);
      blob(g,'#5a3a24','M62 3C54 -4 54 -22 55 -40C56 -66 38 -88 0 -92L0 -77C27 -74 38 -60 38 -40C38 -22 36 -5 24 3Z');
      blob(g,'#7c5334','M56 2C50 -6 50 -24 51 -42C51 -64 34 -84 0 -89L0 -80C28 -77 41 -62 42 -40C42 -22 41 -6 33 2Z');
      limb(g,'M48 -4C46 -28 50 -54 32 -72',[2.4,'#a4764c']);limb(g,'M42 -8C41 -30 44 -48 30 -66',[1.6,'#5a3a24']);limb(g,'M58 1Q66 -3 73 3M27 2Q20 -1 15 4',[6,'#5a3a24'],[3,'#7c5334']);
      g.restore()}
    limb(g,'M-44 -58C-20 -74 16 -72 46 -60',[5,'#5a3a24'],[2.6,'#93663e']);
    moss(g,[-47,-50,9,6],[45,-38,8,6],[-20,-85,14,6],[24,-84,13,6],[52,-3,10,4],[-54,-2,9,4]);
    for(const[x,l]of[[-26,22],[-15,13],[18,16],[29,25]]){limb(g,'M'+x+' -74q3 '+l/2+' 0 '+l,[1.6,'#3f7a3a']);for(let k=5;k<=l;k+=5)pkOval(g,k%2?'#6fb257':'#4c9150',x+2,-74+k,3.2,1.8,k)}
    for(const[x,y,a]of[[-14,-90,-2.5],[-4,-92,-1.9],[6,-92,-1.2],[16,-90,-.6],[-36,-78,-2.8],[37,-78,-.3]])leaf(g,x,y,21,7,a,x%4?'#3f8a3c':'#63ad4d');
    for(const[x,y]of[[-8,-93],[4,-96],[12,-90],[-39,-68],[43,-62]]){for(let i=0;i<5;i++)pkOval(g,'#e8503c',x+Math.cos(i*1.257)*3.4,y+Math.sin(i*1.257)*3,2.7,2.5);pkOval(g,'#ffd447',x,y,1.8,1.7)}},
  /* A den with two holes, straw in front */
  team(g){shade(g,56);
    blob(g,'#6b4a2f','M-54 2C-54 -30 -34 -52 -4 -53C32 -54 53 -32 54 2Z');blob(g,'#8a6240','M-51 0C-50 -28 -34 -49 -6 -50C24 -50 44 -34 48 0Z');
    blob(g,'#5b9142','M-52 -16C-46 -40 -28 -57 -2 -57C28 -57 48 -38 53 -14C44 -24 38 -20 32 -31C24 -24 16 -34 6 -29C-4 -36 -12 -25 -22 -32C-30 -20 -42 -28 -52 -16Z');blob(g,'#7fb85a','M-44 -30C-34 -48 -20 -54 -3 -54C18 -54 34 -45 42 -32C30 -42 16 -43 0 -42C-18 -43 -32 -42 -44 -30Z');
    for(const x of[-22,23]){pkOval(g,'#5a3a24',x,-9,17.5,17.5);blob(g,'#2f1f18','M'+(x-14)+' 1C'+(x-15)+' -27 '+(x+15)+' -27 '+(x+14)+' 1Z');for(let i=0;i<16;i++){const q=(i/15-.5)*30;g.strokeStyle=i%2?'#e8c56a':'#c99a42';g.lineWidth=2;g.beginPath();g.moveTo(x+q,1+i%3);g.lineTo(x+q+(i%2?7:-7),-4-i%4);g.stroke()}}
    for(const[x,y]of[[0,-12],[-43,-8],[45,-10],[4,-3]]){pkOval(g,'#5a3a24',x,y,3.4,2.4);pkOval(g,'#b38a5c',x-.6,y-.8,2.2,1.3)}
    grass(g,[-30,-52,.6],[8,-55,.8],[34,-42,.6]);for(const[x,y]of[[-14,-46],[20,-47],[-36,-34],[29,-36]]){pkOval(g,'#fff6e4',x,y,2.6,2.2);pkOval(g,'#ffc93c',x,y,1,1)}},
  /* A great fallen trunk with something different growing on every part of it */
  reserve(g){shade(g,62,13);
    blob(g,'#54361f','M-56 0C-62 -10 -60 -28 -52 -32L44 -36C54 -36 58 -26 58 -17C58 -6 52 1 44 1Z');blob(g,'#7a5233','M-52 -4C-57 -12 -55 -26 -49 -29L44 -33C50 -32 54 -24 54 -18C54 -9 50 -4 44 -4Z');
    limb(g,'M-46 -11C-20 -8 12 -14 34 -10M-44 -20C-14 -18 6 -24 32 -20M-30 -26C-10 -24 0 -28 20 -27',[1.7,'#54361f']);
    pkOval(g,'#4a2f1c',46,-17,12,18);pkOval(g,'#c79a63',46,-17,10,15.5);pkOval(g,'#a5764a',46,-17,7.4,11.8);pkOval(g,'#3a2418',46,-16,5.2,8.6);
    moss(g,[-34,-30,17,6],[6,-34,16,5.5],[30,-34,9,4],[-52,-3,9,4]);
    rosette(g,-39,-31,28);rosette(g,-39,-32,17,5,['#7cc067','#9ad27c']);
    limb(g,'M-8 -34C-10 -48 -6 -58 -1 -63M-3 -34C0 -46 8 -50 13 -54',[2.2,'#4c8a42']);for(const[x,y]of[[-1,-65],[-8,-54],[14,-56],[6,-49]]){for(let i=0;i<5;i++)pkOval(g,i%2?'#d987e0':'#f2a7ea',x+Math.cos(i*1.257)*3.6,y+Math.sin(i*1.257)*3.2,3,2.4,i*1.257);pkOval(g,'#fff3a8',x,y,1.6,1.6)}
    for(const[x,y,z]of[[27,-35,1.15],[20,-34,.8],[34,-34,.75]]){box(g,'#f3e6cc',x-2*z,y-10*z,4*z,11*z,2);pkOval(g,'#d8593f',x,y-11*z,8*z,5*z);pkOval(g,'#fff3e0',x-2.6*z,y-12.4*z,1.6*z,1.2*z);pkOval(g,'#fff3e0',x+2.6*z,y-11*z,1.2*z,1*z)}
    for(const[x,y]of[[-24,-8],[-15,-6],[2,-9],[12,-7]]){pkOval(g,'#e8a04a',x,y,6,3);pkOval(g,'#ffd08a',x,y-1.2,4.6,1.4)}
    leaf(g,-18,0,17,6,-.5,'#4c9150');leaf(g,-18,0,16,6,-2.5,'#6fb257');leaf(g,-18,0,15,5,-1.5,'#5a9a4a')},
  /* A great pod sitting among its leaves */
  pods(g){shade(g,40);pkOval(g,'#6b4a2f',0,-3,31,10);pkOval(g,'#8a6240',0,-5,27,7.5);
    for(const[a,l]of[[-2.95,40],[-2.55,42],[-2.1,38],[-.2,40],[-.6,42],[-1.05,38]])leaf(g,0,-6,l,11,a,l>40?'#3f8a3c':'#4d9b48');
    limb(g,'M0 -7C-3 -14 2 -20 0 -26',[6,'#4c7a34'],[2.6,'#7cb052']);
    g.save();g.translate(0,-20);g.scale(1.55,1.55);pod(g,0,0,.55,.35,'mythic',0);g.restore();
    for(const[a,l]of[[-2.75,29],[-.4,29],[-3.05,22],[-.08,22]])leaf(g,0,-3,l,9,a,'#7cc067');for(const x of[-22,21,-9])pkOval(g,'#c9925a',x,1,3,2)},
  /* Fruit and fish on a banana leaf, on a flat rock */
  lures(g){shade(g,50);
    blob(g,'#5f5b66','M-44 1C-50 -8 -47 -24 -38 -28L38 -28C47 -24 49 -8 43 1Z');blob(g,'#8b8792','M-41 -5C-45 -12 -43 -23 -37 -26L36 -26C43 -23 44 -12 40 -5C20 -1 -22 -1 -41 -5Z');pkOval(g,'#b4b0ba',0,-28,43,9.5);limb(g,'M-26 -17l5 9M14 -16l-4 6l4 5M31 -18l-3 6',[1.6,'#5f5b66']);
    moss(g,[-38,-5,9,5],[36,-3,10,4.5]);leaf(g,-47,-29,94,15,0,'#3f8a3c');leaf(g,-44,-31,88,12,0,'#63ad4d');
    g.save();g.translate(0,-38);g.scale(.5,.5);g.translate(-120,-196);LURE.plate(g);g.restore();grass(g,[-46,2,.6],[46,2,.6])},
  /* Amber in a split rock */
  modify(g){shade(g,50);
    blob(g,'#56525d','M-47 2C-52 -16 -44 -38 -28 -42C-20 -44 -14 -36 -12 -26L14 -24C16 -40 24 -50 34 -46C46 -40 52 -18 47 2Z');blob(g,'#827e8a','M-44 -3C-46 -18 -40 -34 -28 -38C-20 -36 -18 -22 -16 -4ZM18 -4C18 -24 22 -42 33 -42C42 -36 46 -18 43 -3Z');blob(g,'#aaa6b1','M-41 -18C-39 -30 -34 -36 -28 -37C-25 -30 -30 -20 -41 -18ZM24 -30C26 -38 30 -42 34 -41C39 -36 40 -30 40 -26C34 -31 29 -32 24 -30Z');
    for(const k of[1,.8,.6])pkOval(g,'rgba(255,190,74,.13)',1,-22,29*k,30*k);
    const gem=(x,y,w,h,a)=>{g.save();g.translate(x,y);g.rotate(a);poly(g,'#c9741a',[-w,0],[-w,-h*.7],[0,-h],[w,-h*.7],[w,0]);poly(g,'#ffb23e',[-w,0],[-w,-h*.7],[0,-h],[0,-h*.58],[-w*.15,0]);poly(g,'#ffe09a',[-w,-h*.7],[0,-h],[0,-h*.58]);poly(g,'#e8932a',[0,-h],[w,-h*.7],[0,-h*.58]);g.restore()};
    gem(-9,-3,6,33,-.38);gem(12,-3,6,31,.4);gem(1,-2,9,56,0);gem(-7,0,4.5,17,-.7);gem(10,0,4.5,18,.65);pkOval(g,'rgba(90,50,16,.6)',1,-22,2.8,2);limb(g,'M-3 -25l-3 -3M5 -25l3 -3M-3 -20l-3 2M5 -20l3 2',[.9,'rgba(90,50,16,.6)']);
    moss(g,[-34,-40,10,4],[38,-3,10,4.5],[-40,0,9,4]);for(const[x,y]of[[-22,1],[25,2]]){pkOval(g,'#56525d',x,y,8,5);pkOval(g,'#aaa6b1',x-1,y-1.6,6,3)}},
  /* A stump with what the animals bring home on it, wrapped in leaves, and their tracks */
  errands(g){shade(g,50);
    for(const[x,y]of[[-46,-2],[-54,3],[-60,-4],[47,1],[55,-4],[61,2]]){pkOval(g,'rgba(94,62,34,.6)',x,y,2.7,2);for(const k of[-2.4,0,2.4])pkOval(g,'rgba(94,62,34,.6)',x+k,y-3+Math.abs(k)*.3,1,.9)}
    blob(g,'#54361f','M-38 3Q-30 -4 -30 -24L30 -24Q30 -4 40 3Q22 0 14 5Q0 0 -14 5Q-24 0 -38 3Z');blob(g,'#7a5233','M-32 0Q-26 -6 -27 -23L22 -23Q22 -5 30 0Q12 -4 6 1Q-14 -4 -32 0Z');limb(g,'M-17 -17V-5M-4 -16V-3M10 -17V-6',[1.7,'#54361f']);
    pkOval(g,'#54361f',0,-25,31,10);pkOval(g,'#d9ae76',0,-26,28.5,8.6);for(const k of[.74,.46,.18]){g.strokeStyle='#a5764a';g.lineWidth=1.2;g.beginPath();g.ellipse(0,-26,28*k,8.6*k,0,0,7);g.stroke()}
    const bundle=(x,y,z,c)=>{g.save();g.translate(x,y);g.scale(z,z);blob(g,c[0],'M-13 0C-17 -10 -10 -17 -2 -18L2 -18C10 -17 17 -10 13 0C6 3 -6 3 -13 0Z');blob(g,c[1],'M-10 -2C-13 -9 -8 -15 -2 -17C-4 -10 -3 -5 -1 -1Z');leaf(g,0,-17,13,5,-2.2,c[0]);leaf(g,0,-17,13,5,-.9,c[1]);limb(g,'M-14 -8Q0 -4 14 -8M0 -18Q2 -8 0 1',[1.6,'#e3c98a']);g.restore()};
    bundle(-13,-26,1,['#3f8a3c','#63ad4d']);bundle(14,-27,.86,['#5f8a36','#8dbb55']);bundle(1,-22,.78,['#2f7a4c','#4fa56a']);
    for(const[x,y,c]of[[-33,4,'#e2523c'],[-28,6,'#c93f33'],[31,5,'#8a5c36']]){pkOval(g,c,x,y,3.4,3.2);pkOval(g,'rgba(255,255,255,.45)',x-1,y-1,1,.9)}moss(g,[-26,-6,6,4],[24,-1,8,3.6])},
  /* A standing stone with prints of a leaf, a paw and a shell in it */
  guide(g){shade(g,42,10);
    blob(g,'#66605f','M-35 1C-38 -22 -36 -48 -24 -58C-10 -68 14 -68 25 -58C37 -46 37 -20 35 1Z');blob(g,'#a39c94','M-32 -2C-34 -22 -32 -45 -22 -54C-9 -63 10 -63 20 -56C30 -46 30 -20 29 -2Z');blob(g,'#bfb8ae','M-29 -14C-31 -32 -28 -46 -19 -52C-8 -60 6 -60 14 -56C-6 -52 -20 -40 -29 -14Z');
    g.save();g.translate(1,1);leaf(g,-22,-22,32,10,-.9,'#8d867e','#8d867e');g.restore();leaf(g,-22,-22,31,9,-.9,'#6d665f','#bfb8ae');limb(g,'M-17 -28l1 -8M-12 -34l1 -8M-15 -30l8 -1M-10 -37l7 -1',[1,'#bfb8ae']);
    for(const[x,y,a,b]of[[13,-41,5,4],[6.6,-46.5,2,2.4],[11,-50,2,2.5],[16,-50,2,2.5],[20,-46,2,2.4]])pkOval(g,'#6d665f',x,y,a,b);
    limb(g,'M12 -16c-7 0 -8 -10 0 -11c9 0 10 13 0 14c-13 0 -14 -18 -1 -19',[2.2,'#6d665f']);limb(g,'M-14 -8h2M-7 -10l3 -2M-22 -10l1 -4',[1.6,'#6d665f']);
    moss(g,[-22,-55,11,5],[27,-5,9,5],[-32,-3,8,4]);grass(g,[-37,2,.7],[37,2,.6]);rosette(g,31,1,13,5)},
  /* A boulder with fresh claw marks, and heavy tracks leading up to it */
  hunt(g){shade(g,48,11);
    blob(g,'#4f4651','M-42 2C-50 -20 -42 -44 -27 -56C-16 -72 14 -76 28 -60C44 -48 50 -18 42 2Z');blob(g,'#7a6d78','M-38 -3C-44 -22 -37 -42 -24 -52C-13 -66 12 -69 24 -56C37 -44 42 -20 37 -3Z');blob(g,'#978995','M-33 -28C-30 -44 -22 -50 -17 -54C-8 -64 6 -65 14 -60C0 -54 -8 -46 -14 -34C-20 -30 -28 -28 -33 -28Z');limb(g,'M30 -40l-6 8l5 8M-34 -14l8 4l2 7',[1.8,'#4f4651']);
    for(const[i,x]of[[0,-15],[1,-3],[2,9]]){const y=-52+i*3;blob(g,'#3a2028','M'+(x+8)+' '+y+'C'+(x+5)+' '+(y+18)+' '+(x-2)+' '+(y+30)+' '+(x-7)+' '+(y+38)+'C'+(x-5)+' '+(y+26)+' '+x+' '+(y+12)+' '+(x+8)+' '+y+'Z');blob(g,'#e2523c','M'+(x+7)+' '+(y+3)+'C'+(x+4)+' '+(y+18)+' '+(x-1)+' '+(y+27)+' '+(x-5)+' '+(y+34)+'C'+(x-3)+' '+(y+24)+' '+(x+1)+' '+(y+12)+' '+(x+7)+' '+(y+3)+'Z')}
    for(const[x,y,z]of[[-37,1,9],[35,2,8],[24,4,5]]){pkOval(g,'#4f4651',x,y,z,z*.66);pkOval(g,'#978995',x-1,y-1.6,z*.76,z*.42)}limb(g,'M-46 3l-6 -18M-46 3l-13 -9M-46 3l1 -14M47 3l7 -15M47 3l13 -6',[2,'#6b5a3a'])},
  /* Taro leaves round a pool, under a rain cloud of their own. rain() makes it fall */
  monsoon(g){shade(g,40,11);
    for(const[x,y,z]of[[-30,-3,7],[-22,3,6],[27,2,7],[33,-5,6],[4,5,5]]){pkOval(g,'#56525d',x,y,z,z*.62);pkOval(g,'#aaa6b1',x-1,y-1.5,z*.74,z*.4)}
    pkOval(g,'#a5865a',0,-3,30,10);pkOval(g,'#3f8fb0',0,-3.4,27.5,8.4);pkOval(g,'#5fb2cf',0,-2.6,26,7);
    for(const[x,y,u,v,z,a]of[[-25,-4,-31,-30,13,-.25],[26,-4,32,-26,12,.25],[-18,-8,-18,-20,8,-.1]]){limb(g,'M'+x+' '+y+'Q'+(x+u)/2+' '+(v-2)+' '+u+' '+v,[2.6,'#3f7a3a'],[1.2,'#6fb257']);g.save();g.translate(u,v);g.rotate(a);g.scale(z/10,z/10);blob(g,'#2f6f3c','M0 11C-9 7 -13 0 -9 -6C-6 -9 -2 -8 0 -5C2 -8 6 -9 9 -6C13 0 9 7 0 11Z');blob(g,'#4fa04e','M0 8.6C-7 5 -10.6 0 -7.6 -4.6C-5 -7 -2 -6 0 -3C2 -6 5 -7 7.6 -4.6C10.6 0 7 5 0 8.6Z');limb(g,'M0 -3V7M0 -1L-6 -3M0 -1L6 -3M0 2L-5 2.5M0 2L5 2.5',[1,'rgba(220,245,190,.6)']);g.restore()}
    for(const[c,o,k]of[['#3a4660',0,1],['#566684',-2.4,.9],['#8494b0',-6,.58]])for(const[x,y,a,b]of[[-20,-62,14,9],[-7,-70,15,13],[10,-68,16,12],[23,-61,12,8],[1,-60,25,8]])pkOval(g,c,x-(1-k)*5,y+o,a*k,b*k);
    poly(g,'#c98a18',[5,-55],[-4,-40],[2,-40],[-3,-27],[11,-44],[5,-44],[11,-55]);poly(g,'#ffd447',[5,-54],[-2,-41],[3.4,-41],[0,-32],[9,-43],[3.6,-43],[9,-54])},
  /* A tall flower with seven petals, one for each day of the week */
  weekly(g){shade(g,32,9);
    for(const[a,l]of[[-2.75,30],[-.4,30],[-2.35,25],[-.8,25]])leaf(g,0,-2,l,8,a,a<-1.5?'#2f6f3c':'#3f8a3c');
    limb(g,'M0 2Q-5 -18 0 -44',[6.5,'#2f6f3c'],[3,'#6fb257',-.6]);leaf(g,-2,-16,17,5.5,-2.7,'#63ad4d');leaf(g,-2,-22,17,5.5,-.45,'#63ad4d');
    g.save();g.translate(0,-54);
    for(const[c,l,w]of[['#4b3a8c',28,10.5],['#7d68d0',25.5,8.4],['#a897ee',17,4.6]])for(let i=0;i<7;i++){g.save();g.rotate(-Math.PI/2+i*Math.PI*2/7);blob(g,c,'M4 0C'+l*.4+' '+-w*1.15+' '+l*.85+' '+-w+' '+l+' 0C'+l*.85+' '+w+' '+l*.4+' '+w*1.15+' 4 0Z');g.restore()}
    pkOval(g,'#a8631a',0,.8,10,9.6);pkOval(g,'#ffc93d',0,-.4,8.6,8.2);for(let i=0;i<7;i++){const a=i*Math.PI*2/7;pkOval(g,'#c98a18',Math.cos(a)*5.2,-.4+Math.sin(a)*5,1.3,1.3)}pkOval(g,'#fff0a8',-2,-2.6,2.6,1.9);g.restore();
    grass(g,[-24,3,.6],[24,3,.6])},
  /* A hollow in an old trunk, with someone's store of nuts */
  account(g){shade(g,20,6);
    blob(g,'#54361f','M-21 3Q-13 -2 -13 -18L-14 -44L-7 -39L-2 -48L4 -41L12 -46L12 -16Q13 -2 22 3Q10 0 4 4Q-8 0 -21 3Z');blob(g,'#7a5233','M-14 0Q-10 -6 -10 -18L-11 -38L-6 -35L-2 -43L3 -37L8 -40L8 -14Q9 -4 13 0Q0 -3 -14 0Z');
    pkOval(g,'#54361f',-1,-23,8,10);pkOval(g,'#2a1a14',-1,-23,6,8);for(const[x,y]of[[-3.6,-17.6],[1.6,-17.6],[-1,-21]]){pkOval(g,'#c98a3c',x,y,2.4,2.7);pkOval(g,'#7a5233',x,y-1.8,2.4,1.2)}
    limb(g,'M10 -36Q18 -38 20 -45',[3,'#54361f']);leaf(g,20,-45,12,4.6,-.6,'#63ad4d');leaf(g,20,-45,12,4.6,-1.9,'#3f8a3c');moss(g,[-14,0,7,3])},
  /* A nest in the fork of a branch */
  pin(g){shade(g,20,6);limb(g,'M0 3Q-2 -10 0 -18Q-4 -30 -17 -42M0 -18Q6 -28 18 -41',[7.5,'#54361f'],[4,'#8a6240',-.6]);
    for(const[x,y,a,c]of[[-17,-42,-2.3,0],[-17,-42,-1.3,1],[18,-41,-.8,0],[18,-41,-1.9,1]])leaf(g,x,y,13,5,a,c?'#63ad4d':'#3f8a3c');
    for(const[x,c]of[[-6,'#cfe6ee'],[6,'#cfe6ee'],[0,'#e8f4f6']])pkOval(g,c,x,-35,4.6,5.6);
    blob(g,'#6b4a2f','M-17 -34Q-14 -19 0 -19Q14 -19 17 -34Q0 -26 -17 -34Z');for(let i=0;i<13;i++){const x=-14+i*2.3;g.strokeStyle=['#c99a42','#8a6240','#e8c56a'][i%3];g.lineWidth=1.5;g.beginPath();g.moveTo(x-3,-29+(i%3));g.lineTo(x+5,-25+(i*5%4));g.stroke()}},
  /* The Park's island, small: beach, hill, trees and blossom in blue water */
  park(g){pkOval(g,'#769f49',0,-13,56,21);pkOval(g,'#a5865a',0,-14,54,19.5);pkOval(g,'#3f8fb0',0,-14,51,17.6);pkOval(g,'#7fd0e4',0,-13.4,48,15.4);pkOval(g,'#ecd9a2',0,-15,37,11.6);pkOval(g,'#7aa94b',0,-17,32,9.6);pkOval(g,'#93c161',-3,-19,24,7);
    const tree=(x,y,z,a,b)=>{limb(g,'M'+x+' '+y+'q-2 '+-8*z+' 0 '+-17*z,[4*z,'#6b4a2f']);for(const[u,v,q]of[[-8,-20,9],[8,-20,9],[0,-28,11]])pkOval(g,a,x+u*z,y+v*z,q*z,q*z*.8);for(const[u,v,q]of[[-9,-23,6],[6,-23,6],[-2,-32,7]])pkOval(g,b,x+u*z,y+v*z,q*z,q*z*.66)};
    tree(-17,-19,.95,'#3f8a3c','#63ad4d');tree(18,-19,.9,'#4d8f4a','#7cc067');tree(1,-15,1.25,'#e77fa6','#ffb8d0');
    for(const[x,y,c]of[[-25,-11,'#ffd35a'],[-19,-9,'#fff3e0'],[14,-10,'#ff9a5a'],[24,-12,'#ffd35a'],[-8,-8,'#b98be8']])pkOval(g,c,x,y,2.6,2.2);for(const[x,y]of[[-42,-12],[41,-9]]){pkOval(g,'#3f7f3a',x,y+.8,5.6,2.8);pkOval(g,'#69ab4a',x,y,5.6,2.7)}grass(g,[-52,-3,.6],[51,-4,.6])}
};
const tiles=new Map(),TW=130,TH=126,TY=110;
function place(g,s){
  let c=tiles.get(s.id);
  if(!c){c=document.createElement('canvas');c.width=TW*RES;c.height=TH*RES;const q=c.getContext('2d');q.scale(RES,RES);q.translate(TW/2,TY);q.scale(BZ,BZ);q.lineJoin=q.lineCap='round';PLACES[s.id](q);tiles.set(s.id,c)}
  g.drawImage(c,s.x-TW/2,s.y-TY,TW,TH)
}
/* The monsoon's rain, and its rings in the pool */
function rain(g,s,t){g.save();g.translate(s.x,s.y);g.scale(BZ,BZ);g.strokeStyle='rgba(214,240,255,.9)';g.lineWidth=1.5;g.beginPath();
  for(let i=0;i<9;i++){const k=(t*1.5+i*.37)%1,x=-20+i*5-k*5,y=-54+k*50;g.moveTo(x,y);g.lineTo(x-.9,y+7)}g.stroke();
  for(let i=0;i<3;i++){const k=(t*.9+i*.33)%1;g.strokeStyle='rgba(255,255,255,'+.8*(1-k)+')';g.lineWidth=1.1;g.beginPath();g.ellipse(-14+i*13,-3+i%2*2,2+k*7,.7+k*2.2,0,0,7);g.stroke()}g.restore()}
/* Little yellow butterflies over the beds */
function flutter(g,t){for(const[x,y,k]of[[160,250,1],[440,140,2],[350,380,3],[60,500,4]]){const a=t*(.7+k*.06)+k*17,X=x+16*Math.cos(a)+4*Math.sin(3*a),Y=y+7*Math.sin(a*2),w=.6+2.6*Math.abs(Math.sin(t*11+k));pkOval(g,'rgba(40,50,20,.2)',X,Y+12,2.6,1.1);for(const m of[-1,1]){pkOval(g,k%2?'#ffd447':'#fff6e4',X+m*w*.9,Y-.9,w*.9,2.2,m*.5);pkOval(g,k%2?'#ff9a3c':'#f58fb0',X+m*w*.7,Y+1.3,w*.6,1.3,-m*.4)}pkOval(g,'#4a3428',X,Y,.5,2.2)}}
/* Draws what lies in view. g is already scaled to hub units with the view's corner at x0, y0. Whoever is behind something tall can still be seen: it turns see-through. */
function draw(g,x0,y0,w,h,time,actors=[]){
  const im=paint(),X=Math.max(0,x0),Y=Math.max(0,y0),w1=Math.min(W-X,x0+w-X),h1=Math.min(H-Y,y0+h-Y);
  g.drawImage(im,X*RES,Y*RES,w1*RES,h1*RES,X,Y,w1,h1);
  g.save();g.translate(POND[0],POND[1]);for(const[a,b]of[[-20,-14],[20,14],[-10,16],[40,-10]]){g.save();g.translate(a,b);g.scale(.5,.5);pkGlint(g,0,0,time*1000+a*90);g.restore()}g.restore();
  const hidden=(x,y,rx,tall)=>actors.some(a=>a.cat&&a.y<y-3&&a.y>y-tall&&Math.abs(a.x-x)<rx+8);
  const tall=(x,y,rx,high,f)=>({y,draw(){if(x+rx+30<x0||x-rx-30>x0+w||y+20<y0||y-high-20>y0+h)return;const veil=hidden(x,y,rx,high);if(veil)g.globalAlpha=.45;f();g.globalAlpha=1}});
  const list=[...stations.map(s=>tall(s.x,s.y,s.rx,s.height*.8,()=>{place(g,s);if(s.id==='monsoon')rain(g,s,time)})),
    tall(BANYAN[0],BANYAN[1],36,80,()=>{pkOval(g,'rgba(40,50,20,.26)',BANYAN[0]+4,BANYAN[1],40,11);pkPic(g,'b_plant',BANYAN[0],BANYAN[1],0,1,1.12)}),
    ...trees.map(([n,x,y,z],i)=>tall(x,y,n==='t_mangosteen'?18:44,78,()=>{pkOval(g,'rgba(40,50,20,.24)',x+3,y,24*z,7*z);pkPic(g,n,x,y,0,i%2?-1:1,z,Math.sin(time*.8+i*2)*.012)})),
    ...actors.map(a=>({y:a.y,draw(){if(a.x>x0-60&&a.x<x0+w+60&&a.y>y0-20&&a.y<y0+h+80)a.draw(g,a.x,a.y)}}))];
  list.sort((a,b)=>a.y-b.y);for(const o of list)o.draw();
  flutter(g,time)
}
/* Battles need the memory more */
function release(){ground=null;tiles.clear()}
return{W,H,spawn,open,move,gate,draw,release,plots:PLOTS,
  seats:[[62,346],[158,346],[84,362],[136,364]]}
};
