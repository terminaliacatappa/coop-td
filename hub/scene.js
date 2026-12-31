/* The hub's ground, trees and places, in the look of the battle maps and the Park. It draws with the page's own brushes and
   pictures, which src/hub.js hands over.
   Coordinates are the hub's: 600 by 640, and a place's x, y is the middle of its front edge on the ground.
   Buildings are drawn in units of BZ, close to those of the battle maps. */
window.HubScene=({box,rim,pkOval,pkPic,pkGlint,dice,trace,away,SOFT,PKB,LAY,FRONT,pod,LURE})=>{
const W=600,H=640,RES=3,BZ=.8;
const spawn={x:300,y:322};
/* Where each place stands, the ground it takes to the sides and behind, and how high it reaches */
const PLOTS={
  reserve:{x:104,y:206,rx:42,ry:15,height:62},
  pods:{x:224,y:200,rx:24,ry:12,height:72},
  lures:{x:376,y:200,rx:33,ry:12,height:62},
  park:{x:498,y:206,rx:37,ry:15,height:60},
  team:{x:108,y:326,rx:38,ry:14,height:62},
  modify:{x:492,y:326,rx:33,ry:12,height:60},
  account:{x:218,y:392,rx:9,ry:7,height:40},
  guide:{x:388,y:404,rx:28,ry:9,height:57},
  errands:{x:106,y:452,rx:38,ry:12,height:54},
  hunt:{x:498,y:452,rx:29,ry:9,height:67},
  pin:{x:214,y:478,rx:15,ry:7,height:43},
  fight:{x:300,y:462,rx:42,ry:10,height:86}
};
const PLAZA=[300,286,78,46],POND=[118,566,84,33],BANYAN=[300,196];
/* The lane out of the gate, then the paths */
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
const gapTo=(p,x,y)=>away(p,x,y);
/* ---------- the ground, painted once ---------- */
let ground=null;
function road(g){
  const each=f=>{for(const p of PATHS){trace(g,p);f()}},ring=(a,c,o=0)=>pkOval(g,c,PLAZA[0],PLAZA[1]+o,PLAZA[2]+a,PLAZA[3]+a*.8);
  for(const[w,c,o]of[[30,'#9a7a58',0],[26,'#a9714f',1],[26,'#d9a57c',0],[18,'#e4b790',0]]){g.strokeStyle=c;g.lineWidth=w;g.save();g.translate(0,o);each(()=>g.stroke());g.restore();ring(w/2-13,c,o)}
  /* Paving across the lane, as on the battle maps */
  g.strokeStyle='rgba(169,113,79,.34)';g.lineWidth=1;g.beginPath();
  for(const p of PATHS){let run=0;for(let i=1;i<p.length;i++){const[x,y]=p[i-1],[u,v]=p[i],l=Math.hypot(u-x,v-y);if(!l)continue;const a=(u-x)/l,b=(v-y)/l;
    for(;run<l;run+=7){const X=x+a*run,Y=y+b*run;if(((X-PLAZA[0])/(PLAZA[2]+2))**2+((Y-PLAZA[1])/(PLAZA[3]+2))**2<1)continue;g.moveTo(X-b*9,Y+a*9);g.lineTo(X+b*9,Y-a*9)}run-=l}}
  g.stroke();
  /* The square: rings of paving round a leaf of the banyan */
  const[x,y,a,b]=PLAZA;g.strokeStyle='rgba(169,113,79,.45)';g.lineWidth=1.3;for(const k of[.8,.6]){g.beginPath();g.ellipse(x,y,a*k,b*k,0,0,7);g.stroke()}
  g.beginPath();for(let i=0;i<28;i++){const q=i/28*6.2832,k=i%2?.8:.6;g.moveTo(x+Math.cos(q)*a*k,y+Math.sin(q)*b*k);g.lineTo(x+Math.cos(q)*a*.99,y+Math.sin(q)*b*.99)}g.stroke();
  pkOval(g,'#d0916a',x,y,a*.42,b*.42);pkOval(g,'#fff0d2',x,y,a*.38,b*.38);
  g.save();g.translate(x,y);g.scale(1,.6);g.rotate(-.6);g.fillStyle='#5a9a4a';g.beginPath();g.moveTo(-21,0);g.quadraticCurveTo(0,-19,23,0);g.quadraticCurveTo(0,19,-21,0);g.fill();g.strokeStyle='#d9edb0';g.lineWidth=2;g.beginPath();g.moveTo(-26,0);g.lineTo(17,0);for(const k of[-9,0,8]){g.moveTo(k,0);g.lineTo(k+6,-7);g.moveTo(k,0);g.lineTo(k+6,7)}g.stroke();g.restore();
  /* Arrows out of the gate, where the battles are */
  g.strokeStyle='#a9714f';g.lineWidth=2.6;for(const y0 of[526,574,622]){g.beginPath();for(const o of[0,6]){g.moveTo(294,y0+o);g.lineTo(300,y0+o+4);g.lineTo(306,y0+o)}g.stroke()}
}
function paint(){
  if(ground)return ground;
  const c=document.createElement('canvas');c.width=W*RES;c.height=H*RES;const g=c.getContext('2d',{alpha:false}),r=dice(2027);g.scale(RES,RES);g.lineJoin=g.lineCap='round';
  g.fillStyle='#86b655';g.fillRect(0,0,W,H);
  /* Mown stripes, darker and lighter patches, blades of grass */
  g.fillStyle='#7dae4d';g.globalAlpha=.6;for(let i=-5;i<9;i+=2){g.beginPath();g.moveTo(i*70,0);g.lineTo(i*70+70,0);g.lineTo(i*70+290,H);g.lineTo(i*70+220,H);g.fill()}
  for(let i=0;i<54;i++){g.globalAlpha=.45;pkOval(g,i%2?'#74a446':'#93c161',r()*W,110+r()*(H-110),24+r()*36,8+r()*11)}g.globalAlpha=1;
  g.lineWidth=1;for(let i=0;i<620;i++){const x=r()*W,y=110+r()*(H-110);g.strokeStyle=i%2?'#6b9a3e':'#a3cd6e';g.beginPath();g.moveTo(x-1.6,y-2.6);g.lineTo(x,y);g.lineTo(x+1.6,y-3);g.stroke()}
  /* Shophouses across the street */
  g.save();g.beginPath();g.rect(0,0,W,100);g.clip();g.scale(.6,.6);FRONT.houses(g,150,dice(7));g.restore();
  box(g,'#c9bfa6',0,90,W,13);box(g,'#e6dfcd',0,90,W,9);for(let x=0;x<W;x+=22)box(g,'#cfc6b0',x,90,1,9);
  /* Pond */
  const[x,y,a,b]=POND;pkOval(g,'rgba(80,65,35,.22)',x,y+3,a+7,b+6);pkOval(g,'#b9ad8c',x,y,a+5,b+4);pkOval(g,'#3f8fb0',x,y,a,b);pkOval(g,'#5fb2cf',x,y+2,a-1.5,b-2);
  for(const[u,v]of[[-46,-8],[-34,2],[38,12],[52,2],[4,-16]]){pkOval(g,'#3f7f3a',x+u,y+v+1,7,3.6);pkOval(g,'#69ab4a',x+u,y+v,7,3.4);pkOval(g,'#ffd9ea',x+u+2,y+v-2,2.6,2)}
  road(g);
  /* Lying about, then low plants wherever they touch nothing */
  const lay=(n,x,y,z)=>{g.save();g.translate(x,y);g.scale(z,z);LAY[n](g,dice(x|0));g.restore()};
  lay('court',470,566,.62);lay('mat',555,372,.6);lay('mat',160,268,.55);lay('bench',352,150,.7);lay('bench',248,150,.7);lay('bench',430,268,.7);lay('bench',242,350,.7);
  const taken=[[470,566,54],[555,372,24],[160,268,22],[352,150,20],[248,150,20],[430,268,20],[242,350,20],[BANYAN[0],BANYAN[1],46],...trees.map(q=>[q[1],q[2],16])],put=[];
  const free=(x,y,d)=>!taken.some(q=>Math.hypot(q[0]-x,(q[1]-y)*1.4)<q[2]+d)&&!Object.values(PLOTS).some(s=>Math.abs(x-s.x)<s.rx+d+3&&y>s.y-s.ry*2-d*.6-3&&y<s.y+22)&&
    PATHS.every(p=>gapTo(p,x,y)>17+d)&&Math.hypot((x-PLAZA[0])/(PLAZA[2]+d+4),(y-PLAZA[1])/(PLAZA[3]+d))>1&&Math.hypot((x-POND[0])/(POND[2]+d+5),(y-POND[1])/(POND[3]+d*.7+6))>1;
  const add=(n,x,y,d,z)=>{taken.push([x,y,d]);put.push([y,n,x,z])};
  for(let x=8;x<W;x+=22)add(x%3?'bush':'bloom',x,117+r()*3,10,.62);
  for(let i=0;i<14;i++){const q=i/14*6.283+.2,u=BANYAN[0]+Math.cos(q)*44,v=BANYAN[1]-2+Math.sin(q)*17;if(Math.abs(Math.cos(q))>.3||Math.sin(q)>0)put.push([v,'bed',u,.42])}
  for(let i=0;i<9;i++){const q=2.6+i*.5;put.push([POND[1]+Math.sin(q)*(POND[3]+3),'reed',POND[0]+Math.cos(q)*(POND[2]+3),.62])}
  for(let i=0;i<5000&&put.length<175;i++){const x=6+r()*(W-12),y=132+r()*(H-120),n=['bush','bed','tuft','tuft','bloom','stones','tuft','bed'][r()*8|0],d=n==='tuft'?6:14;if(free(x,y,d))add(n,x,y,d+(n==='tuft'?5:3),.6)}
  put.sort((a,b)=>a[0]-b[0]);for(const[y,n,x,z]of put){g.save();g.translate(x,y);g.scale(z,z);PKB[n](g,dice(1+(x*37+y*101|0)));g.restore()}
  return ground=c
}
/* ---------- the places, each standing on 0,0 ---------- */
const shade=(g,a,b=12)=>pkOval(g,'rgba(40,50,20,.26)',4,0,a,b);
const poly=(g,c,...p)=>{g.fillStyle=c;trace(g,p,true);g.fill()};
/* A roof seen from the front: eaves, ridge, and light on its upper edge */
const roof=(g,x,y,w,h,c,d,cut=.16)=>{poly(g,d,[x-w/2,y+4],[x+w/2,y+4],[x+w/2,y],[x-w/2,y]);poly(g,c,[x-w/2,y],[x-w/2+w*cut,y-h],[x+w/2-w*cut,y-h],[x+w/2,y]);g.strokeStyle='rgba(60,20,10,.16)';g.lineWidth=1.6;g.beginPath();for(let k=1;k<h/9;k++){const q=k*9/h*w*cut;g.moveTo(x-w/2+q,y-k*9);g.lineTo(x+w/2-q,y-k*9)}g.stroke();box(g,'rgba(255,255,255,.22)',x-w/2+w*cut,y-h,w-w*cut*2,3)};
const awning=(g,x,y,w,n,a,b='#fff6e4')=>{const q=w/n;for(let i=0;i<n;i++)box(g,i%2?b:a,x+i*q,y,q+.4,15,[0,0,q/2,q/2]);box(g,'rgba(60,20,10,.16)',x,y,w,3)};
const PLACES={
  /* The gate the lane leaves through */
  fight(g){shade(g,58);for(const x of[-44,44]){box(g,'#cbbf9f',x-11,-10,22,11,2);box(g,'#f3ead2',x-8,-78,16,70,2);box(g,'#ddd0b0',x+3,-78,5,70,1);box(g,'#b9564a',x-10,-82,20,6,2)}
    roof(g,0,-80,124,19,'#c4553f','#963c2b',.1);box(g,'#f3ead2',-38,-80,76,9,1);
    for(const x of[-27,27]){box(g,'#ffc93c',x-8,-70,16,3,1);poly(g,'#d9503f',[x-7,-68],[x+7,-68],[x+7,-42],[x,-36],[x-7,-42]);pkOval(g,'#fff0d2',x,-55,3.6,3.6)}
    g.fillStyle='#2b2233';g.beginPath();g.moveTo(-17,-104);g.quadraticCurveTo(0,-110,17,-104);g.quadraticCurveTo(19,-80,0,-68);g.quadraticCurveTo(-19,-80,-17,-104);g.fill();
    g.fillStyle='#ffc93c';g.beginPath();g.moveTo(-13,-101);g.quadraticCurveTo(0,-106,13,-101);g.quadraticCurveTo(14,-82,0,-73);g.quadraticCurveTo(-14,-82,-13,-101);g.fill();
    box(g,'#7a4a2c',-2,-90,4,12,1);pkOval(g,'#3f8a3c',0,-93,9,6);pkOval(g,'#63ad4d',-2,-95,5,3)},
  /* Two arches with cushions, for the animals */
  team(g){shade(g,54);box(g,'#c9b48c',-46,-7,92,8,2);box(g,'#f6ead0',-42,-44,84,39,2);box(g,'#e2d2ae',-42,-44,84,5);
    for(const x of[-20,20]){g.fillStyle='#4a3428';g.beginPath();g.roundRect(x-15,-35,30,30,[15,15,0,0]);g.fill();pkOval(g,x<0?'#d9503f':'#3f8fb0',x,-8,13,5);pkOval(g,'rgba(255,255,255,.3)',x-3,-10,7,2)}
    roof(g,0,-44,106,30,'#c4553f','#963c2b');pkOval(g,'#fff0d2',0,-58,11,10);g.fillStyle='#4a3428';pkOval(g,'#4a3428',0,-55.5,4.6,3.6);for(const[x,y]of[[-5.5,-60],[-2,-63],[2,-63],[5.5,-60]])pkOval(g,'#4a3428',x,y,1.6,2);
    box(g,'#7a5a3c',43,-74,3,70,1);poly(g,'#ffc93c',[46,-74],[64,-67],[46,-60])},
  /* A glasshouse full of plants */
  reserve(g){shade(g,58,13);box(g,'#c9bfa6',-52,-9,104,10,2);box(g,'#e9e1cc',-52,-11,104,6,2);
    g.save();g.beginPath();g.moveTo(-48,-10);g.lineTo(-48,-40);g.quadraticCurveTo(-46,-74,0,-76);g.quadraticCurveTo(46,-74,48,-40);g.lineTo(48,-10);g.closePath();g.fillStyle='#bfe6e4';g.fill();g.clip();
    for(const[x,y,z,c]of[[-33,-14,17,'#4d8f4a'],[-20,-22,13,'#6db15a'],[34,-15,18,'#4d8f4a'],[21,-24,12,'#7cc067'],[-36,-34,9,'#7cc067'],[37,-37,8,'#6db15a']]){box(g,'#7a5a3c',x-1.5,y,3,16);pkOval(g,c,x,y,z,z*.8);pkOval(g,'rgba(255,255,255,.16)',x-3,y-4,z*.55,z*.35)}
    for(const[x,y]of[[-28,-24],[30,-26],[38,-14],[-40,-16]])pkOval(g,'#ff9ab8',x,y,2.4,2.2);
    poly(g,'rgba(255,255,255,.34)',[-34,-80],[-20,-80],[-44,-8],[-58,-8]);poly(g,'rgba(255,255,255,.2)',[14,-80],[20,-80],[-4,-8],[-10,-8]);g.restore();
    g.strokeStyle='#f7fbf4';g.lineWidth=3;g.beginPath();g.moveTo(-48,-10);g.lineTo(-48,-40);g.quadraticCurveTo(-46,-74,0,-76);g.quadraticCurveTo(46,-74,48,-40);g.lineTo(48,-10);g.moveTo(-48,-40);g.lineTo(48,-40);for(const x of[-24,24]){g.moveTo(x,-10);g.lineTo(x,-40);g.quadraticCurveTo(x*.9,-62,x*.55,-73)}g.stroke();
    box(g,'#f7fbf4',-13,-39,26,34,2);box(g,'#5a9a78',-10,-36,9,30,1);box(g,'#5a9a78',1,-36,9,30,1);pkOval(g,'#ffc93c',-2.6,-20,1.4,1.4);pkOval(g,'#ffc93c',2.6,-20,1.4,1.4);box(g,'#5a9a78',-9,-82,18,7,3)},
  /* A great pod in a planter */
  pods(g){shade(g,38);box(g,'#8a5c36',-30,-17,60,18,3);box(g,'#a8744a',-30,-17,60,11,3);for(const x of[-15,0,15])box(g,'#8a5c36',x-.8,-17,1.6,17);pkOval(g,'#5b3b26',0,-17,27,7);for(const[x,z]of[[-20,8],[-11,7],[12,8],[21,7]]){pkOval(g,'#4d8f4a',x,-19,z,5);pkOval(g,'#7cc067',x-1,-21,z*.6,3)}
    g.save();g.translate(0,-18);g.scale(1.55,1.55);pod(g,0,0,.55,.35,'mythic',0);g.restore()},
  /* Food on a counter under an awning */
  lures(g){shade(g,50);for(const x of[-38,34])box(g,'#7a5230',x,-60,5,60,1);box(g,'#fff3dc',-40,-26,80,26,2);box(g,'#2a9a8a',-40,-12,80,12,2);for(let i=0;i<5;i++)pkOval(g,'#fff3dc',-30+i*15,-6,2.6,2.6);box(g,'#a8744a',-44,-31,88,7,2);
    g.save();g.translate(0,-38);g.scale(.46,.46);g.translate(-120,-196);LURE.plate(g);g.restore();
    box(g,'#b9402f',-48,-66,96,6,2);awning(g,-48,-61,96,8,'#e2523c')},
  /* A bench and a shelf of parts, with a gear for a sign */
  modify(g){shade(g,50);for(const x of[-38,34])box(g,'#6a4a30',x,-58,5,58,1);box(g,'#4e6a7a',-36,-52,72,26);g.strokeStyle='#d5dde0';g.lineWidth=2.6;g.beginPath();for(const x of[-25,-13]){g.moveTo(x,-45);g.lineTo(x,-33)}g.stroke();box(g,'#ffc93c',-28,-47,6,4,1);box(g,'#e2523c',-16,-47,6,4,1);
    box(g,'#a8744a',-42,-28,84,7,2);box(g,'#7a5230',-38,-21,76,21,2);box(g,'#93663e',-34,-18,32,15,1);box(g,'#93663e',2,-18,32,15,1);pkOval(g,'#ffc93c',-18,-10,1.8,1.8);pkOval(g,'#ffc93c',18,-10,1.8,1.8);
    poly(g,'#d9861f',[14,-28],[8,-37],[14,-46],[24,-46],[30,-37],[24,-28]);poly(g,'#ffbe4a',[14,-28],[8,-37],[14,-46],[20,-37]);poly(g,'#ffe2a0',[14,-46],[24,-46],[20,-37]);
    box(g,'#27707a',-46,-64,92,6,2);awning(g,-46,-59,92,8,'#3a9aa5');
    g.save();g.translate(0,-70);g.fillStyle='#8f98a2';for(let i=0;i<8;i++){g.rotate(Math.PI/4);g.fillRect(-2.6,-12,5.2,6)}pkOval(g,'#b8c0c8',0,0,9,9);pkOval(g,'#4e6a7a',0,0,3.6,3.6);g.restore()},
  /* A bus stop, with parcels waiting */
  errands(g){shade(g,56);box(g,'#c9bfa6',-50,-5,100,7,2);for(const x of[-40,34])box(g,'#6d7085',x,-54,5,50,1);box(g,'#cfe6ee',-34,-48,68,28,1);box(g,'rgba(255,255,255,.5)',-28,-48,10,28);box(g,'#fff3dc',8,-44,20,20,1);g.strokeStyle='#e2523c';g.lineWidth=2;g.beginPath();g.moveTo(11,-38);g.lineTo(18,-34);g.lineTo(17,-29);g.lineTo(25,-28);g.stroke();
    box(g,'#a8744a',-32,-17,44,5,2);box(g,'#80552f',-28,-13,4,9);box(g,'#80552f',4,-13,4,9);
    box(g,'#2f7a56',-54,-60,108,9,3);box(g,'#4fa078',-54,-60,108,4,3);
    for(const[x,y,w,h]of[[17,-18,17,15],[21,-29,12,11]]){box(g,'#d9a865',x,y,w,h,1);box(g,'#b98545',x+w/2-1.6,y,3.2,h)}
    box(g,'#6d7085',58,-66,4,66,1);box(g,'#d9503f',49,-76,22,17,4);box(g,'#fff',53,-72,14,7,2);box(g,'#d9503f',55,-70,10,3);pkOval(g,'#fff',56,-62.5,1.6,1.6);pkOval(g,'#fff',64,-62.5,1.6,1.6)},
  /* An open book on a stand */
  guide(g){shade(g,42,10);for(const x of[-31,26])box(g,'#76512f',x,-54,5,54,1);box(g,'#a8744a',-30,-14,60,6,2);box(g,'#8a5c36',-36,-48,72,34,3);
    poly(g,'#fff6e4',[0,-43],[-12,-46],[-31,-44],[-31,-19],[-12,-21],[0,-18]);poly(g,'#f3e6cc',[0,-43],[12,-46],[31,-44],[31,-19],[12,-21],[0,-18]);
    pkOval(g,'#5a9a4a',-16,-35,8,6);box(g,'#7a5230',-17,-31,2,7);g.strokeStyle='#b39a76';g.lineWidth=2;g.beginPath();for(let i=0;i<4;i++){g.moveTo(7,-38+i*5);g.lineTo(i===3?18:26,-39.5+i*5)}g.stroke();
    roof(g,0,-53,86,17,'#3f7a5c','#2c5a43')},
  /* This week's boss on a poster; hubCast() in src/hub.js puts its picture on */
  hunt(g){shade(g,44,10);for(const x of[-33,28])box(g,'#5b3b26',x,-66,5,66,1);box(g,'#7a4a2c',-37,-64,74,54,3);box(g,'#fff0d2',-28,-60,56,46,1);rim(g,'#d9503f',2.4,-25,-57,50,40,1);for(const[x,y]of[[-25,-57.5],[25,-57.5]])pkOval(g,'#d9503f',x,y,2.4,2.4);
    roof(g,0,-65,90,18,'#b8402c','#872b1d')},
  /* A letterbox */
  account(g){shade(g,16,6);box(g,'#8f2f22',-12,-7,24,8,2);box(g,'#d9503f',-10,-42,20,37,[9,9,1,1]);box(g,'rgba(255,255,255,.25)',-7,-38,4,30,2);box(g,'#8f2f22',-12,-44,24,5,3);box(g,'#3a2024',-6,-33,12,3,1);box(g,'#fff6e4',-6,-26,12,9,1);g.strokeStyle='#d9503f';g.lineWidth=1.3;g.beginPath();g.moveTo(-6,-26);g.lineTo(0,-21);g.lineTo(6,-26);g.stroke()},
  /* A house on a sign */
  pin(g){shade(g,20,6);for(const x of[-13,9])box(g,'#76512f',x,-26,4,26,1);box(g,'#2b2233',-19,-48,38,30,7);box(g,'#ffc93c',-16,-45,32,24,5);poly(g,'#fff6e4',[-9,-32],[-9,-24],[9,-24],[9,-32]);poly(g,'#d9503f',[-13,-32],[0,-42],[13,-32]);box(g,'#7a4a2c',-2.5,-30,5,6)}
};
const tiles=new Map(),TW=130,TH=126,TY=110;
function building(g,s){
  if(s.id==='park'){pkOval(g,'rgba(40,50,20,.26)',s.x+3,s.y,42,9);pkPic(g,'b_park',s.x,s.y,0,1,.82);return}
  let c=tiles.get(s.id);
  if(!c){c=document.createElement('canvas');c.width=TW*RES;c.height=TH*RES;const q=c.getContext('2d');q.scale(RES,RES);q.translate(TW/2,TY);q.scale(BZ,BZ);q.lineJoin=q.lineCap='round';PLACES[s.id](q);tiles.set(s.id,c)}
  g.drawImage(c,s.x-TW/2,s.y-TY,TW,TH)
}
/* Little yellow butterflies over the beds */
function flutter(g,t){for(const[x,y,k]of[[160,250,1],[440,140,2],[350,380,3],[60,500,4]]){const a=t*(.7+k*.06)+k*17,X=x+16*Math.cos(a)+4*Math.sin(3*a),Y=y+7*Math.sin(a*2),w=.6+2.6*Math.abs(Math.sin(t*11+k));pkOval(g,'rgba(40,50,20,.2)',X,Y+12,2.6,1.1);for(const m of[-1,1]){pkOval(g,k%2?'#ffd447':'#fff6e4',X+m*w*.9,Y-.9,w*.9,2.2,m*.5);pkOval(g,k%2?'#ff9a3c':'#f58fb0',X+m*w*.7,Y+1.3,w*.6,1.3,-m*.4)}pkOval(g,'#4a3428',X,Y,.5,2.2)}}
/* Draws what lies in view. g is already scaled to hub units with the view's corner at x0, y0. Whoever is behind something tall can still be seen: it turns see-through. */
function draw(g,x0,y0,w,h,time,actors=[]){
  const im=paint(),X=Math.max(0,x0),Y=Math.max(0,y0),w1=Math.min(W-X,x0+w-X),h1=Math.min(H-Y,y0+h-Y);
  g.drawImage(im,X*RES,Y*RES,w1*RES,h1*RES,X,Y,w1,h1);
  g.save();g.translate(POND[0],POND[1]);for(const[a,b]of[[-20,-14],[20,14],[-10,16],[40,-10]]){g.save();g.translate(a,b);g.scale(.5,.5);pkGlint(g,0,0,time*1000+a*90);g.restore()}g.restore();
  const hidden=(x,y,rx,tall)=>actors.some(a=>a.cat&&a.y<y-3&&a.y>y-tall&&Math.abs(a.x-x)<rx+8);
  const tall=(x,y,rx,high,f)=>({y,draw(){if(x+rx+30<x0||x-rx-30>x0+w||y+20<y0||y-high-20>y0+h)return;const veil=hidden(x,y,rx,high);if(veil)g.globalAlpha=.45;f();g.globalAlpha=1}});
  const list=[...stations.map(s=>tall(s.x,s.y,s.rx,s.height*.8,()=>building(g,s))),
    tall(BANYAN[0],BANYAN[1],36,80,()=>{pkOval(g,'rgba(40,50,20,.26)',BANYAN[0]+4,BANYAN[1],40,11);pkPic(g,'b_plant',BANYAN[0],BANYAN[1],0,1,1.12)}),
    ...trees.map(([n,x,y,z],i)=>tall(x,y,n==='t_mangosteen'?18:44,78,()=>{pkOval(g,'rgba(40,50,20,.24)',x+3,y,24*z,7*z);pkPic(g,n,x,y,0,i%2?-1:1,z,Math.sin(time*.8+i*2)*.012)})),
    ...actors.map(a=>({y:a.y,draw(){if(a.x>x0-60&&a.x<x0+w+60&&a.y>y0-20&&a.y<y0+h+80)a.draw(g,a.x,a.y)}}))];
  list.sort((a,b)=>a.y-b.y);for(const o of list)o.draw();
  flutter(g,time)
}
/* Battles need the memory more */
function release(){ground=null;tiles.clear()}
return{W,H,spawn,open,move,draw,release,plots:PLOTS,
  seats:[[62,346],[158,346],[84,362],[136,364]],poster:[PLOTS.hunt.x,PLOTS.hunt.y,-37*BZ]}
};
