/* ---------- the ground of Worlds 6 and 7 ----------
   A stage with a `scape` is painted here instead of by paint(): 'reef' for the islands, 'isle' for Sentosa. Everything is flat and only for show,
   except the buckets, which players tap. What is wet follows wetSpot() exactly, so what looks wet is wet. */
const SCAPE=(()=>{
const hashAt=(i,j)=>{let n=Math.imul(i,374761393)+Math.imul(j,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
/* noise() is asked millions of times for one stage, so its random numbers come from a table */
let HASH=null;
function noise(x,y){const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);
  if(!HASH){HASH=new Float32Array(512*512);for(let b=0,k=0;b<512;b++)for(let a=0;a<512;a++)HASH[k++]=hashAt(a,b)}
  const a=i&511,c=i+1&511,p=(j&511)<<9,q=(j+1&511)<<9;return(HASH[p+a]*(1-u)+HASH[p+c]*u)*(1-v)+(HASH[q+a]*(1-u)+HASH[q+c]*u)*v}
const cloudy=(x,y)=>noise(x,y)*.6+noise(x*2.1+7,y*2.1+3)*.28+noise(x*4.3,y*4.3+9)*.12;
/* cloudy(x/sx+ox, y/sy+oy) over the whole map, worked out every third unit and read off in between: f(x, y) */
function clouds(sx,sy,ox=0,oy=0){const w=Math.ceil(W/3)+3,h=Math.ceil(MAP.h/3)+3,a=new Float32Array(w*h);for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++)a[k++]=cloudy(i*3/sx+ox,j*3/sy+oy);
  return(x,y)=>{const u=x/3,v=y/3,i=u|0,j=v|0,f=u-i,g=v-j,k=j*w+i;return(a[k]*(1-f)+a[k+1]*f)*(1-g)+(a[k+w]*(1-f)+a[k+w+1]*f)*g}}
/* laneDist(), but quick: the lane's pieces are kept as numbers for as long as the stage is the same */
let pieces=null,piecesOf=null;
function laneFrom(x,y){
  if(piecesOf!==strips[0]){piecesOf=strips[0];const o=[];for(const s of strips)for(let i=1;i<s.length;i++){const[a,b]=s[i-1],X=s[i][0]-a,Y=s[i][1]-b,l=X*X+Y*Y;o.push(a,b,X,Y,l?1/l:0)}pieces=new Float64Array(o)}
  const q=pieces;let m=1e18;for(let i=0;i<q.length;i+=5){const u=x-q[i],v=y-q[i+1],X=q[i+2],Y=q[i+3];let t=(u*X+v*Y)*q[i+4];t=t<0?0:t>1?1:t;const a=u-t*X,b=v-t*Y,d=a*a+b*b;if(d<m)m=d}
  return Math.sqrt(m)}
/* mixed() for the rules of flood(): the result only lasts for the spot being coloured, so nothing is left behind to clean up */
const RING=Array.from({length:32},()=>[0,0,0]);let turn=0;
const mix=(a,b,t)=>{const o=RING[turn=turn+1&31];o[0]=a[0]+(b[0]-a[0])*t;o[1]=a[1]+(b[1]-a[1])*t;o[2]=a[2]+(b[2]-a[2])*t;return o};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mixed=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),step01=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
/* How far each spot is from the nearest shore, on flat ground: above 0 in water, below 0 on land. One number per 2 map units. */
function shoreMap(){
  const w=Math.ceil(W/2)+1,h=Math.ceil(MAP.h/2)+1,wet=new Uint8Array(w*h),a=new Float32Array(w*h).fill(1e4),b=new Float32Array(w*h).fill(1e4);
  for(const o of M.off||[]){if(!WATER.includes(o[0]))continue;const[,x0,y0,x1,y1]=o,m=24;   // a river's edge waves up to 18 past its box
    for(let j=Math.max(0,(y0-m)/2|0);j<h&&j*2<=y1+m;j++)for(let i=Math.max(0,(x0-m)/2|0);i<w&&i*2<=x1+m;i++)if(!wet[j*w+i]&&wetSpot(o,i*2,j*2/K))wet[j*w+i]=1}
  for(let k=0;k<w*h;k++)(wet[k]?b:a)[k]=0;
  const V=2/K,D=Math.hypot(2,V);
  for(const f of[a,b]){
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=j*w+i;let m=f[k];if(i)m=Math.min(m,f[k-1]+2);if(j){m=Math.min(m,f[k-w]+V);if(i)m=Math.min(m,f[k-w-1]+D);if(i<w-1)m=Math.min(m,f[k-w+1]+D)}f[k]=m}
    for(let j=h-1;j>=0;j--)for(let i=w-1;i>=0;i--){const k=j*w+i;let m=f[k];if(i<w-1)m=Math.min(m,f[k+1]+2);if(j<h-1){m=Math.min(m,f[k+w]+V);if(i)m=Math.min(m,f[k+w-1]+D);if(i<w-1)m=Math.min(m,f[k+w+1]+D)}f[k]=m}
  }
  return(x,y)=>{const u=Math.max(0,Math.min(w-1.01,x/2)),v=Math.max(0,Math.min(h-1.01,y/2)),i=u|0,j=v|0,f=u-i,g=v-j,q=k=>a[k]-b[k],k=j*w+i;
    return(q(k)*(1-f)+q(k+1)*f)*(1-g)+(q(k+w)*(1-f)+q(k+w+1)*f)*g}
}
/* Colours the ground by a rule. Every second unit each way is asked first; where four neighbours agree, the ones between are blended, and only
   the rest are asked too. The stage painted last is kept, since it's often painted again, such as when the lettering has loaded. */
let kept=null;
function flood(g,rule){
  if(kept?.n!==stage){
    const w=W+2&~1,h=MAP.h+2&~1,d=new ImageData(w,h),o=d.data,R=w*4,put=(k,q)=>{o[k]=q[0];o[k+1]=q[1];o[k+2]=q[2];o[k+3]=255};
    for(let y=0;y<h;y+=2)for(let x=0,k=y*R;x<w;x+=2,k+=8)put(k,rule(x,y));
    for(let y=0;y<h;y+=2)for(let x=0,a=y*R;x<w;x+=2,a+=8){
      const b=x<w-2?a+8:a,c=y<h-2?a+R*2:a,e=c+b-a;let even=true;
      for(let i=0;i<3&&even;i++){const p=o[a+i],q=o[b+i],r=o[c+i],s=o[e+i];even=Math.max(p,q,r,s)-Math.min(p,q,r,s)<9}
      if(even){for(let i=0;i<4;i++){const p=o[a+i],q=o[b+i],r=o[c+i];o[a+4+i]=p+q>>1;o[a+R+i]=p+r>>1;o[a+R+4+i]=p+q+r+o[e+i]>>2}}
      else{put(a+4,rule(x+1,y));put(a+R,rule(x,y+1));put(a+R+4,rule(x+1,y+1))}}
    const c=document.createElement('canvas');c.width=W;c.height=MAP.h;c.getContext('2d').putImageData(d,0,0);kept={n:stage,c}
  }
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(kept.c,0,0)
}
const ramp=(stops,v)=>{let i=1;while(i<stops.length-1&&v>stops[i][0])i++;const[a,A]=stops[i-1],[b,B]=stops[i];return mix(A,B,Math.max(0,Math.min(1,(v-a)/(b-a))))};
const scenic=()=>{let s=11+stage*97;return()=>(s=s*16807%2147483647)/2147483647};
const boxed=(g,r)=>{g.beginPath();for(const[x0,y0,x1,y1]of r)g.rect(x0,y0,x1-x0,y1-y0);g.clip()};
const blob=(g,x,y,r,c,rnd,n=9,sq=K)=>{g.fillStyle=c;g.beginPath();const q=Array.from({length:n},(_,i)=>{const a=i/n*6.283,R=r*(.8+rnd()*.35);return[x+Math.cos(a)*R,y+Math.sin(a)*R*sq]});q.forEach((p,i)=>{const e=q[(i+1)%n],m=[(p[0]+e[0])/2,(p[1]+e[1])/2];i?g.quadraticCurveTo(...p,...m):g.moveTo((q[n-1][0]+p[0])/2,(q[n-1][1]+p[1])/2)||g.quadraticCurveTo(...p,...m)});g.closePath();g.fill()};
/* Where nothing else is: off the lane, clear of banyans, landings, corals and buckets */
function roomFor(put){
  return(x,y,r,lane=6)=>laneFrom(x,y/K)>LANE+lane+r&&!nearHome(x,y/K,r+14)&&!entrances(M).some(([u,v])=>Math.hypot(x-u,(y-v)/K)<r+80)
  &&!(M.buckets||[]).some(([u,v])=>Math.hypot(x-u,(y-v)/K)<r+34)&&!put.some(o=>Math.hypot(o[0]-x,(o[1]-y)/K)<o[2]+r)
}
/* Chevrons along the lane, as paint() draws them */
function wayMarks(g,colour){
  const spots=[];
  for(const s of strips)for(let i=30;i<s.length-14;i+=6){const[x,y]=s[i],a=Math.atan2(s[i+2][1]-s[i-2][1],s[i+2][0]-s[i-2][0]),b=Math.atan2(s[i-8][1]-s[i-12][1],s[i-8][0]-s[i-12][0]);
    if(Math.abs(Math.sin(a-b))>.05||spots.some(p=>Math.hypot(p[0]-x,p[1]-y)<250)||strips.some(o=>o!==s&&o.some(p=>Math.hypot(p[0]-x,p[1]-y)<62)))continue;spots.push([x,y]);
    g.save();g.scale(1,K);g.translate(x,y);g.rotate(a);g.lineCap=g.lineJoin='round';
    for(const[c,w]of colour){g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(const q of[-9,7]){g.moveTo(q-6,-12);g.lineTo(q+6,0);g.lineTo(q-6,12)}g.stroke()}g.restore()}
}
/* Runs along every strip of lane, `gap` apart: f(x, y on the drawn map, angle on flat ground, count) */
function along(gap,f){for(const s of strips){let left=gap/2,n=0;for(let i=1;i<s.length;i++){const[a,b]=s[i-1],[c,d]=s[i],l=Math.hypot(c-a,d-b);if(l>40)continue;left-=l;if(left<=0){left+=gap;f(c,d*K,Math.atan2(d-b,c-a),n++)}}}}
const flat=(g,x,y,a,draw)=>{g.save();g.translate(x,y);g.scale(1,K);g.rotate(a);draw(g);g.restore()};

/* ---------- World 6 ---------- */
const CORALS=['#ff7a9c','#ff9a5c','#b57be8','#ffd05a','#f2618a','#7fe0b0','#ff8f7a','#8f9cf5'];
function coralPiece(g,x,y,r,c,kind,rnd){
  const dark='rgba(20,60,90,.35)',lite='rgba(255,255,255,.5)';g.save();g.translate(x,y);g.lineCap='round';
  petal(g,2,r*.3,r*1.02,r*.62,dark);
  if(kind===0){   // brain coral
    petal(g,0,0,r,r*.72,c);petal(g,-r*.12,-r*.14,r*.78,r*.5,'rgba(255,255,255,.18)');g.strokeStyle='rgba(120,30,70,.38)';g.lineWidth=1.8;
    for(let i=-2;i<=2;i++){const w=r*Math.sqrt(1-(i/3)**2)*.82;g.beginPath();for(let q=-1;q<=1;q+=.1)g.lineTo(q*w,i*r*.22+Math.sin(q*9+i*2)*r*.06);g.stroke()}
  }else if(kind===1){   // table coral
    petal(g,0,0,r*1.15,r*.7,c);petal(g,0,-r*.05,r*.86,r*.5,'rgba(255,255,255,.22)');g.strokeStyle=lite;g.lineWidth=1.5;for(let i=0;i<9;i++){const a=i/9*6.283;g.beginPath();g.moveTo(Math.cos(a)*r*.25,Math.sin(a)*r*.15);g.lineTo(Math.cos(a)*r,Math.sin(a)*r*.6);g.stroke()}
  }else if(kind===2){   // branching coral, seen from above
    for(const[w,q]of[[r*.34,c],[r*.12,lite]]){g.strokeStyle=q;g.lineWidth=w;g.beginPath();for(let i=0;i<7;i++){const a=i/7*6.283+.3,m=r*.55;g.moveTo(0,0);g.lineTo(Math.cos(a)*m,Math.sin(a)*m*.7);g.lineTo(Math.cos(a+.35)*r,Math.sin(a+.35)*r*.7);g.moveTo(Math.cos(a)*m,Math.sin(a)*m*.7);g.lineTo(Math.cos(a-.4)*r*.95,Math.sin(a-.4)*r*.66)}g.stroke()}
  }else{   // a cluster of tubes
    for(let i=0;i<7;i++){const a=i*2.4,m=r*.62*Math.sqrt(i/6.5),X=Math.cos(a)*m,Y=Math.sin(a)*m*.7;petal(g,X,Y,r*.33,r*.25,c);petal(g,X,Y-r*.02,r*.17,r*.12,'rgba(70,20,80,.45)')}
  }
  g.restore()
}
/* Bleaching. Each garden remembers its corals; they turn white in patches, neighbours together, the first at 98% health and the last at 0.
   The white layer is a picture of its own that is only painted again when the health has moved, so a frame costs one drawImage per garden. */
const GARDENS=[];
function rememberGarden(p){
  if(!p.length)return GARDENS.push(null);
  const x0=Math.min(...p.map(q=>q[0]-q[2]*1.4)),y0=Math.min(...p.map(q=>q[1]-q[2]*1.2)),x1=Math.max(...p.map(q=>q[0]+q[2]*1.4)),y1=Math.max(...p.map(q=>q[1]+q[2]*1.4));
  const order=p.map(q=>[noise(q[0]/52+3,q[1]/32+8)+hashAt(q[0]|0,q[1]|0)*.18,q]).sort((a,b)=>a[0]-b[0]).map(o=>o[1]);
  GARDENS.push({p:p.map(q=>[...q,order.indexOf(q)/Math.max(1,p.length-1)]),x0,y0,w:x1-x0,h:y1-y0,at:100,c:null})
}
function bleached(g,i,health){
  const G=GARDENS[i];if(!G||health>=99)return;
  const h=health<=0?0:Math.max(1,Math.round(health/3)*3);
  if(G.at!==h||!G.c){
    G.at=h;const c=G.c||=document.createElement('canvas');c.width=Math.ceil(G.w*BG);c.height=Math.ceil(G.h*BG);const q=c.getContext('2d');q.scale(BG,BG);q.translate(-G.x0,-G.y0);
    for(const[x,y,r,kind,k]of G.p){const a=Math.max(0,Math.min(1,(.98-k*.8-h/100)/.18));if(!a)continue;q.globalAlpha=a;petal(q,x,y+1,r*1.12,r*.78,M.night?'#d9c3c4':'#cfd8d6');coralPiece(q,x,y,r,M.night?'#fff1e6':'#fbfaf4',kind)}
    q.globalAlpha=1
  }
  g.drawImage(G.c,G.x0,G.y0,G.w,G.h)
}
function reefFish(g,x,y,c,m,s=1){g.save();g.translate(x,y);g.scale(m*s,s);petal(g,1,5,8,2.6,'rgba(10,50,80,.25)');g.fillStyle=c;g.beginPath();g.moveTo(-6,0);g.lineTo(-13,-5);g.lineTo(-12,5);g.fill();petal(g,0,0,8.5,4.6,c);box(g,'rgba(255,255,255,.85)',-1,-4.2,2.6,8.4,1);petal(g,5,-1,1.2,1.2,'#22304a');g.restore()}
function starfish(g,x,y,r,c,a){g.save();g.translate(x,y);g.scale(1,.72);g.rotate(a);g.strokeStyle='rgba(90,60,30,.25)';g.lineCap='round';for(const[q,w,o]of[['rgba(100,70,40,.28)',r*.62,2.5],[c,r*.55,0]]){g.strokeStyle=q;g.lineWidth=w;g.beginPath();for(let i=0;i<5;i++){const b=i*1.2566;g.moveTo(o,o);g.lineTo(Math.cos(b)*r+o,Math.sin(b)*r+o)}g.stroke()}g.fillStyle='rgba(255,255,255,.6)';for(let i=0;i<5;i++){const b=i*1.2566;g.beginPath();g.arc(Math.cos(b)*r*.6,Math.sin(b)*r*.6,1.1,0,7);g.fill()}g.restore()}
function reefTurtle(g,x,y,a,s=1){g.save();g.translate(x,y);g.rotate(a);g.scale(s,s*.8);petal(g,3,9,25,17,'rgba(10,60,90,.28)');for(const[X,Y,q]of[[13,-14,.8],[13,14,-.8],[-15,-11,2.3],[-15,11,-2.3]])petal(g,X,Y,11,4.8,'#7fa06a',q+(X>0?-1.7*Math.sign(Y):0));petal(g,25,0,8,6,'#8fae74');petal(g,0,0,21,16.5,'#7d6a45');petal(g,0,0,17.5,13.5,'#a88f58');g.strokeStyle='#6f5c3a';g.lineWidth=1.8;g.beginPath();g.moveTo(-17,0);g.lineTo(17,0);for(const X of[-8,1,10]){g.moveTo(X,-12);g.lineTo(X-3,0);g.lineTo(X,12)}g.stroke();g.restore()}
function hullAt(g,x,y,m,draw){g.save();g.translate(x,y);g.scale(m,1);g.lineJoin='round';draw();g.restore()}
const poly=(g,c,...p)=>{g.fillStyle=c;g.beginPath();p.forEach(q=>g.lineTo(...q));g.closePath();g.fill()};
/* The boats, moored where their passengers get off. m = which way the bow points. */
const CRAFT={
  ferry(g){poly(g,'#1d6f94',[-74,-8],[66,-8],[84,-16],[70,16],[-68,16]);poly(g,'#f7fbff',[-76,-20],[88,-20],[80,-3],[-74,-3]);box(g,'#e8503a',-75,-9,155,5);box(g,'#e9f0f4',-62,-46,112,27,[6,14,0,0]);box(g,'#fff',-66,-50,122,6,3);for(let i=0;i<7;i++)box(g,'#3c6f8e',-56+i*15,-39,10,12,2);box(g,'#fff',8,-68,34,20,[4,10,0,0]);box(g,'#2f5f80',16,-64,24,9,2);box(g,'#e8503a',-34,-66,17,17,2);box(g,'#fff',-34,-61,17,4);for(const x of[-52,-20,14])g.fillStyle='#ff8f3a',g.beginPath(),g.arc(x,-13,4.4,0,7),g.fill()},
  bumboat(g){poly(g,'#5e2f22',[-66,-10],[58,-10],[80,-24],[66,14],[-56,14]);poly(g,'#2e8f6e',[-68,-18],[60,-16],[84,-31],[80,-18],[60,-5],[-66,-5]);box(g,'#ffd05a',-66,-7,126,3);for(const x of[-46,-20,6,30]){g.strokeStyle='#2b2b33';g.lineWidth=5;g.beginPath();g.arc(x,1,6,0,7);g.stroke()}petal(g,66,-13,6,5,'#fff');petal(g,68,-13,2.6,3,'#222');for(const x of[-50,-14,24])box(g,'#8a5a34',x,-42,4,26);poly(g,'#e8603c',[-62,-40],[40,-40],[32,-54],[-54,-54]);g.fillStyle='#fff3da';for(let i=0;i<4;i++)poly(g,'#fff3da',[-50+i*24,-40],[-40+i*24,-40],[-36+i*22,-54],[-46+i*22,-54])},
  speedboat(g){poly(g,'#c22f45',[-54,-6],[40,-6],[78,-22],[52,12],[-50,12]);poly(g,'#fff',[-56,-17],[30,-17],[80,-26],[46,-3],[-54,-3]);poly(g,'#7fd0ea',[2,-17],[10,-34],[16,-34],[30,-18]);box(g,'#ff8f3a',-34,-24,14,9,3);box(g,'#ff8f3a',-14,-24,14,9,3);box(g,'#333a4a',-66,-22,13,22,3);g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=3;for(const y of[8,15]){g.beginPath();g.moveTo(-70,y);g.quadraticCurveTo(-92,y+3,-112,y-3);g.stroke()}},
  yacht(g){poly(g,'#2c3866',[-82,-8],[64,-8],[92,-20],[72,16],[-76,16]);poly(g,'#fff',[-84,-20],[96,-24],[84,-4],[-82,-4]);poly(g,'#f4f7fb',[-70,-20],[50,-20],[28,-42],[-64,-42]);poly(g,'#27405e',[-60,-25],[36,-25],[24,-37],[-60,-37]);poly(g,'#fff',[-50,-42],[14,-42],[2,-58],[-46,-58]);poly(g,'#c04be0',[-48,-46],[6,-46],[0,-54],[-46,-54]);for(let i=0;i<8;i++){g.fillStyle=['#ffd447','#ff6a9c','#6af0d0','#8fb0ff'][i%4];g.beginPath();g.arc(-62+i*19,-62-Math.sin(i/7*3.14)*-9,4,0,7);g.fill()}g.strokeStyle='#e8e0ff';g.lineWidth=1.4;g.beginPath();for(let i=0;i<8;i++)g.lineTo(-62+i*19,-65-Math.sin(i/7*3.14)*-9);g.stroke()},
  dredger(g){poly(g,'#7a2f22',[-150,-10],[146,-10],[136,26],[-138,26]);poly(g,'#d9702e',[-154,-24],[152,-24],[146,-4],[-150,-4]);box(g,'#ffd05a',-152,-7,300,4);poly(g,'#efd49a',[-104,-24],[36,-24],[4,-48],[-28,-56],[-66,-46]);poly(g,'#dcb978',[-104,-24],[36,-24],[4,-32],[-60,-34]);box(g,'#fff3da',70,-74,58,50,4);box(g,'#36516b',76,-66,46,14,3);box(g,'#c9563a',66,-80,66,8,3);box(g,'#444a58',92,-104,12,26);g.strokeStyle='#ffb92e';g.lineWidth=7;g.beginPath();g.moveTo(52,-24);g.lineTo(40,-112);g.lineTo(-40,-86);g.stroke();g.strokeStyle='#8a5a1e';g.lineWidth=2;g.beginPath();g.moveTo(-40,-86);g.lineTo(-40,-60);for(let i=0;i<6;i++){g.moveTo(51-i*2,-34-i*13);g.lineTo(44-i*2,-40-i*13)}g.stroke();poly(g,'#555c6b',[-50,-60],[-30,-60],[-34,-46],[-46,-46]);box(g,'#333a4a',-128,-86,9,66);box(g,'#333a4a',-142,-86,9,66);for(const x of[-120,-70,-20,30,80]){g.strokeStyle='#2b2b33';g.lineWidth=6;g.beginPath();g.arc(x,8,8,0,7);g.stroke()}}
};
function moor(g,kind,x,y){
  const m=x<W/2?1:-1,big=kind==='dredger'?1:.95;
  g.save();petal(g,x,y+16,(kind==='dredger'?165:96),18,'rgba(12,60,95,.35)');g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2.6;for(let i=0;i<3;i++){g.beginPath();g.ellipse(x,y+17+i*2,(kind==='dredger'?160:88)+i*9,14+i*5,0,.25,2.9);g.stroke()}g.restore();
  hullAt(g,x,y,m*big,()=>{g.scale(1,1);CRAFT[kind](g)})
}
/* The lane over water, by box: wading, jetty boards, floating pontoons, or a causeway of stones */
const DECK={
  wade(g){const n=M.night;lane(g,[[LANE*2+18,n?'rgba(255,225,190,.35)':'rgba(235,255,245,.42)',0],[LANE*2+4,n?'#e2a98f':'#a5e6d2',0],[LANE*2-10,n?'#f0c3a2':'#cdf3dc',0]]);
    along(26,(x,y,a,i)=>flat(g,x,y,a,g=>{g.strokeStyle=i%2?'rgba(255,255,255,.85)':n?'rgba(170,95,100,.45)':'rgba(60,175,175,.5)';g.lineWidth=2.4;g.lineCap='round';g.beginPath();const o=(i*37%23)-11;g.moveTo(-3,o-11);g.quadraticCurveTo(5,o,-3,o+11);g.stroke()}))},
  jetty(g){lane(g,[[LANE*2+20,'rgba(12,60,90,.4)',10],[LANE*2+16,'#6b4a2c',4],[LANE*2+14,'#a87a4c',0],[LANE*2+2,'#ddb277',0],[LANE*2+2,'rgba(110,70,35,.55)',0,[2.4,12]],[LANE*2-30,'rgba(255,240,205,.22)',0]]);
    along(74,(x,y,a)=>flat(g,x,y,a,g=>{for(const s of[-1,1]){g.fillStyle='#5c3d24';g.beginPath();g.arc(0,s*(LANE+5),6,0,7);g.fill();g.fillStyle='#c99a66';g.beginPath();g.arc(-1,s*(LANE+5)-2,3.6,0,7);g.fill()}}))},
  pontoon(g){lane(g,[[LANE*2+18,'rgba(10,50,85,.45)',11],[LANE*2+10,'#5d6b7a',5],[LANE*2+10,'#8f9dab',0],[LANE*2+4,'#eef3f6',0]]);
    along(30,(x,y,a,i)=>flat(g,x,y,a,g=>{for(const s of[-1,1]){box(g,i%5===0?'#ff9d4d':s>0===i%2>0?'#d5dfe6':'#e6edf1',-13,s>0?1.5:-LANE+.5,26,LANE-2,4);g.fillStyle='rgba(90,110,130,.4)';g.beginPath();g.arc(0,s*LANE/2,2.4,0,7);g.fill()}}));
    along(96,(x,y,a)=>flat(g,x,y,a,g=>{for(const s of[-1,1]){petal(g,0,s*(LANE+7),7,5,'#f05a45');petal(g,-1,s*(LANE+7)-1.5,3,2,'#ffc2b4')}}))},
  stones(g){lane(g,[[LANE*2+30,'rgba(255,255,255,.55)',3],[LANE*2+24,'#8d8574',6],[LANE*2+22,'#b8ae98',0],[LANE*2+2,'#e4d9bd',0]]);
    const r=scenic();along(27,(x,y,a,i)=>flat(g,x,y,a,g=>{for(const s of[-1,0,1])box(g,['#efe6cd','#dccfb0','#e6dcc2','#d3c8ae'][r()*4|0],-12,s*19-8.5+(i%2),24,17,5)}));
    along(40,(x,y,a)=>flat(g,x,y,a,g=>{for(const s of[-1,1])blob(g,r()*14,s*(LANE+9),9+r()*5,['#a59b86','#c6bca6','#938a78'][r()*3|0],r,7,1)}))},
  bridge(g){DECK.jetty(g);lane(g,[])},
  steps(g){lane(g,[[LANE*2+12,'rgba(40,40,25,.35)',6],[LANE*2+8,'#6e5236',2],[LANE*2+2,'#a47c52',0]]);
    along(21,(x,y,a)=>flat(g,x,y,a,g=>{box(g,'#5b412a',-9,-LANE,19,LANE*2,2);box(g,'#b98d5f',-9,-LANE,14,LANE*2,2);box(g,'#d2a878',-9,-LANE,4,LANE*2,2)}));
    along(63,(x,y,a)=>flat(g,x,y,a,g=>{for(const s of[-1,1]){g.fillStyle='#4a3524';g.beginPath();g.arc(0,s*(LANE+4),5,0,7);g.fill();g.fillStyle='#d8b184';g.beginPath();g.arc(-1,s*(LANE+4)-2,3,0,7);g.fill()}}))}
};
/* Nothing of the lane shows behind a moored boat, between it and the edge of the map */
function behindBoats(g){g.beginPath();g.rect(-50,-50,W+100,MAP.h+100);for(const[x,y]of entrances(M)){const[a,b,c,d]=y>MAP.h-160?[x-48,y+8,96,300]:y<130?[x-48,-300,96,300+y-8]:x<W/2?[-300,y-60,300+x-22,140]:[x+22,y-60,300,140];g.rect(a,b,c,d)}g.clip('evenodd')}
function deckIn(g,kind,rects,mask){g.save();boxed(g,rects);if(mask)mask(g);DECK[kind](g);g.restore()}
function wetPath(g){g.beginPath();for(const[k,x0,y0,x1,y1]of M.off||[]){if(k==='pond'){g.moveTo(x1+4,(y0+y1)/2);g.ellipse((x0+x1)/2,(y0+y1)/2,(x1-x0)/2+4,(y1-y0)/2+3,0,0,7)}
  else if(k==='sea'){g.moveTo(x0-9,y1+9);for(let x=x0-9;x<=x1+9;x+=8)g.lineTo(x,y0+Math.sin(x/47)*7-3);g.lineTo(x1+9,y1+9);g.closePath()}
  else if(k==='river'){const up=y1-y0>x1-x0,L=up?y1-y0:x1-x0,w=up?x1-x0:y1-y0,at=(d,o)=>up?g.lineTo(x0+o,y0+d):g.lineTo(x0+d,y0+o);g.moveTo(up?x0+4:x0,up?y0:y0+4);for(let d=0;d<=L;d+=10)at(d,Math.sin(d/90)*9+1);for(let d=L;d>=0;d-=10)at(d,w+Math.sin(d/90+.8)*9+3);g.closePath()}}g.clip()}
function reefGround(g,rnd){
  const C=M.ground.map(rgb),n=M.night,far=shoreMap(),deep=M.deep||1;
  const sea=(n?[[0,'#ffe3c4'],[14,'#f6c3a6'],[60,'#e79a94'],[140,'#b5789c'],[260,'#7a5f9c'],[420,'#4c4a86']]:[[0,'#d6f7e6'],[12,'#b4f0de'],[55,'#7fe3d5'],[130,'#48cdcf'],[250,'#28a9c6'],[420,'#1a7fae']]).map(([a,b])=>[a/deep,rgb(b)]);
  const foam=rgb(n?'#fff0dc':'#ffffff'),damp=mixed(C[3],C[0],.45),vine=C[5],vine2=mixed(C[5],rgb(n?'#f6d9a0':'#d8ec9a'),.35),bed=rgb(n?'#86628f':'#1f9fae');
  const F=M.newland;
  const broad=clouds(170,105),under=clouds(95,60,40),growth=clouds(120,74,80,31);
  flood(g,(x,y)=>{const s=far(x,y),q=broad(x,y);
    if(s>0){let c=ramp(sea,s+(q-.5)*110*step01(20,90,s));
      const r=Math.abs(noise(x/34+q*3,y/19)-.5);if(s<230&&r<.035)c=mix(c,foam,(.035-r)/.035*.34*(1-s/260));   // light dancing on the bottom
      const b=under(x,y);if(b>.61&&s>45)c=mix(c,bed,Math.min(.38,(b-.61)*5));   // reef showing through
      const w=9+Math.sin(x/31+y/17)*3;if(s<w)c=mix(foam,c,step01(w*.55,w,s));else if(Math.abs(s-w-13)<2.4)c=mix(c,foam,.55);return c}
    let c=mix(C[0],q>.5?C[1]:C[2],Math.min(1,Math.abs(q-.5)*3.2));
    if(s>-26)c=mix(damp,c,step01(3,26,-s));
    else if(!(F&&x>F[0]&&x<F[2]&&y>F[1]&&y<F[3])){const v=growth(x,y)+Math.min(0,(-s-150)/420);if(v>.5){c=mix(c,q>.5?vine2:vine,step01(.5,.535,v)*.92);if(Math.abs(v-.512)<.008)c=mix(c,C[3],.25)}}
    return c})
  return far
}
/* Land that was sea last week: bare sand, wheel tracks, heaps and cones, and the pipe that brings it from the dredger */
function freshSand(g,rnd){
  const[x0,y0,x1,y1]=M.newland,ok=(x,y,r)=>laneFrom(x,y/K)>LANE+r+8&&!(M.off||[]).some(o=>within(o,x,y/K,r));
  for(let i=0,n=0;i<900&&n<16;i++){const x=x0+45+rnd()*(x1-x0-90),y=y0+40+rnd()*(y1-y0-80);if(!ok(x,y,24))continue;n++;const h=9+rnd()*9;petal(g,x+7,y+5,30,12,'rgba(120,70,60,.3)');poly(g,'#d7a47c',[x-27,y+5],[x-9,y-h*1.5],[x+5,y-h*1.9],[x+27,y+5],[x,y+11]);poly(g,'#ffe0b4',[x-27,y+5],[x-9,y-h*1.5],[x+5,y-h*1.9],[x-3,y+8])}
  for(let i=0,n=0;i<400&&n<7;i++){const x=x0+50+rnd()*(x1-x0-100),y=y0+45+rnd()*(y1-y0-90);if(!ok(x,y,26))continue;n++;g.save();g.translate(x,y);g.scale(.8,.8);LAY.cones(g);g.restore()}
  const pipe=[[812,1575],[850,1500],[835,1420],[850,1335],[845,1290]];
  for(const[c,w,o]of[['rgba(50,25,70,.35)',19,7],['#8c3f2e',17,0],['#e07a42',11,-2],['#ffc089',3.5,-5]]){g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();pipe.forEach((p,i)=>i?g.quadraticCurveTo(pipe[i-1][0]+(i%2?14:-14),(pipe[i-1][1]+p[1])/2+o,p[0],p[1]+o):g.moveTo(p[0],p[1]+o));g.stroke()}
  for(let i=0;i<pipe.length-1;i++){const x=(pipe[i][0]+pipe[i+1][0])/2,y=(pipe[i][1]+pipe[i+1][1])/2;petal(g,x,y+3,15,9,'#3c3f55');petal(g,x,y-1,14,8,'#ffd05a')}
}
function paintReef(g){
  GARDENS.length=0;const rnd=scenic(),far=reefGround(g,rnd),n=M.night,put=[],room=roomFor(put),wetAt=(x,y,m=0)=>far(x,y)>m,ink=n?'rgba(255,240,220,':'rgba(255,255,255,';
  g.lineCap='round';
  for(let i=0;i<W*1.1;i++){const x=rnd()*W,y=rnd()*MAP.h,s=far(x,y);
    if(s<-30){g.fillStyle=i%2?M.ground[3]:M.ground[4];g.globalAlpha=.7;g.beginPath();g.ellipse(x,y,1.2+rnd()*2.2,1+rnd()*1.1,0,0,7);g.fill();g.globalAlpha=1}
    else if(s>40&&i%3===0){const l=8+rnd()*16;g.strokeStyle=ink+(.25+rnd()*.3)+')';g.lineWidth=2.2;g.beginPath();g.moveTo(x-l,y);g.quadraticCurveTo(x,y-4,x+l,y);g.stroke()}}
  /* Seagrass: meadows where `grass` says so, small tufts elsewhere */
  const blades=(x,y,k)=>{for(let j=0;j<7;j++){const a=(rnd()-.5)*1.1,h=9+rnd()*13;g.strokeStyle=n?['#5b4a7a','#77608c','#93769a'][j%3]:['#1f8f76','#2fae84','#6fcf8e'][j%3];g.lineWidth=2.5;g.beginPath();const X=x+(rnd()-.5)*22*k,Y=y+(rnd()-.5)*10*k;g.moveTo(X,Y);g.quadraticCurveTo(X+a*4,Y-h*.6,X+a*16,Y-h*.8);g.stroke()}};
  const tufts=[];for(let i=0;i<W*(M.meadow?5:1.1);i++){const x=rnd()*W,y=rnd()*MAP.h;if(far(x,y)<24||laneFrom(x,y/K)<LANE+22||cloudy(x/130+9,y/80+50)<(M.meadow?.42:.57))continue;tufts.push([x,y])}
  tufts.sort((a,b)=>a[1]-b[1]).forEach(([x,y])=>blades(x,y,1));
  /* The living coral gardens, thick in the middle, each inside the ring it works in */
  for(const[X,Y,R]of M.coral||[]){
    oval2(g,X,Y,R,n?'rgba(255,214,190,.13)':'rgba(255,255,255,.13)',null);
    const pieces=[],Z=Math.max(64,R*.74);for(let i=0;i<900&&pieces.length<34;i++){const a=rnd()*6.283,m=Z*Math.sqrt(rnd()),x=X+Math.cos(a)*m,y=Y+Math.sin(a)*m*K,r=(8+rnd()*11)*(1.15-m/Z*.45);
      if(!wetAt(x,y,12+r)||entrances(M).some(([u,v])=>Math.abs(u-x)<100+r&&y>v-75&&y<v+34)||laneFrom(x,y/K)<LANE+r+4||pieces.some(q=>Math.hypot(q[0]-x,(q[1]-y)/K)<(q[2]+r)*.93))continue;pieces.push([x,y,r])}
    for(const[x,y,r]of pieces)petal(g,x,y+2,r*1.9,r*1.35,n?'rgba(110,60,110,.28)':'rgba(20,110,135,.24)');
    pieces.sort((a,b)=>a[1]-b[1]).forEach(q=>{const c=CORALS[rnd()*CORALS.length|0],k=rnd()*4|0;coralPiece(g,q[0],q[1],q[2],c,k);q.push(k)});rememberGarden(pieces);
    for(let i=0;i<5;i++){const x=X+(rnd()-.5)*Z*1.7,y=Y+(rnd()-.5)*Z*.95;if(wetAt(x,y,20)&&laneFrom(x,y/K)>44)reefFish(g,x,y,['#ffb02e','#4f8df0','#ff6a4a'][i%3],i%2?1:-1,.85)}
    g.save();g.setLineDash([3,11]);g.lineCap='round';oval2(g,X,Y,R,null,n?'rgba(255,240,215,.95)':'rgba(255,255,255,.95)',4.2);g.restore();put.push([X,Y,Z])}
  /* The lane: sand on land, then whatever lies over the water */
  g.save();behindBoats(g);
  g.lineCap='round';lane(g,(n?[[10,'#9d6a55',0],[2,'#b67e63',2],[0,'#eec39b',0],[-16,'#f8d8b0',0]]:[[10,'#b98f5a',0],[2,'#cfa36a',2],[0,'#f3d296',0],[-16,'#fbe4b4',0]]).map(([w,c,dy])=>[LANE*2+w,c,dy]));g.lineCap='butt';
  along(17,(x,y,a,i)=>{if(far(x,y)>-10||(i*7)%5>2)return;flat(g,x,y,a,g=>petal(g,0,i%2?8:-8,4.6,2.8,n?'rgba(150,85,65,.35)':'rgba(170,120,60,.38)'))});
  if(M.newland)freshSand(g,rnd,far);
  g.save();wetPath(g);g.lineCap='round';DECK.wade(g);g.restore();
  for(const[k,...r]of M.deck||[]){g.lineCap='butt';deckIn(g,k,[r])}
  wayMarks(g,[['rgba(110,60,30,.6)',6]]);g.restore();
  /* Lying about on the sand and in the water */
  const drop=(n,r,m,f,lane)=>{const F=M.newland;for(let i=0;i<n;i++)for(let q=0;q<50;q++){const x=30+rnd()*(W-60),y=70+rnd()*(MAP.h-110),s=far(x,y);if(F&&m<0&&x>F[0]&&x<F[2]&&y>F[1]&&y<F[3])continue;if(m>0?s<m+r:s>m-r*.7||!room(x,y,r,lane))continue;if(m>0&&(!room(x,y,r,lane)))continue;put.push([x,y,r]);f(x,y);break}};
  const A=W/1000;
  drop(5*A,34,-20,(x,y)=>{g.save();g.translate(x,y);beachParasol(g);g.restore()});
  drop(9*A,22,-14,(x,y)=>{g.save();g.translate(x,y);LAY.towel(g,rnd);g.restore()});
  drop(4*A,18,-14,(x,y)=>{g.save();g.translate(x,y);LAY.castle(g,rnd);g.restore()});
  drop(12*A,9,-6,(x,y)=>starfish(g,x,y,7+rnd()*3,['#ff8a5c','#f26d85','#ffb84a'][rnd()*3|0],rnd()*6));
  drop(14*A,7,-6,(x,y)=>{petal(g,x+2,y+2,6,3.6,'rgba(110,80,40,.25)');petal(g,x,y,5.6,4,rnd()<.5?'#fff3e6':'#ffd3c4');g.strokeStyle='rgba(200,130,110,.6)';g.lineWidth=1;g.beginPath();for(const q of[-3,0,3]){g.moveTo(x,y+3.4);g.lineTo(x+q,y-3)}g.stroke()});
  drop((M.turtles??2),30,45,(x,y)=>reefTurtle(g,x,y,rnd()*6.28,1.15));
  drop(7*A,16,30,(x,y)=>{const m=rnd()<.5?1:-1,c=['#ffb02e','#4f8df0','#ff6a4a','#ffe45c'][rnd()*4|0];for(const[a,b]of[[0,0],[-17,7],[-15,-8]])reefFish(g,x+a*m,y+b,c,m,.8)});
  if(n){const q=g.createLinearGradient(0,0,0,MAP.h);q.addColorStop(0,'rgba(255,205,120,.24)');q.addColorStop(.45,'rgba(255,140,100,.05)');q.addColorStop(1,'rgba(90,50,130,.2)');g.fillStyle=q;g.fillRect(0,0,W,MAP.h);
    for(let i=0;i<170;i++){const x=W*.5+(rnd()-.5)*(140+i*2.2),y=1250+rnd()*430;if(wetAt(x,y,25)&&laneFrom(x,y/K)>40){g.strokeStyle='rgba(255,226,150,.55)';g.lineWidth=2.4;g.beginPath();g.moveTo(x-12,y);g.lineTo(x+12,y);g.stroke()}}}
  entrances(M).forEach(([x,y],i)=>moor(g,(M.craft||[])[i]||'ferry',x,y))
}
function oval2(g,x,y,r,fill,line,w=2.5){g.beginPath();g.ellipse(x,y,r,r*K,0,0,7);if(fill){g.fillStyle=fill;g.fill()}if(line){g.strokeStyle=line;g.lineWidth=w;g.stroke()}}
/* ---------- World 7 ---------- */
/* Lines beside the middle of the lane, `o` to its left, broken wherever another stretch of lane runs across */
function beside(g,o,rows,keep){for(const s of strips){const pts=s.map((p,i)=>{const a=s[Math.max(0,i-2)],b=s[Math.min(s.length-1,i+2)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[p[0]-(b[1]-a[1])/l*o,p[1]+(b[0]-a[0])/l*o]}).map(p=>laneFrom(...p)>Math.abs(o)-2&&(!keep||keep(p[0],p[1]*K))?p:null);
  for(const[c,w,dy,dash]of rows){g.save();if(dash)g.setLineDash(dash);g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.beginPath();pts.forEach((p,i)=>{if(!p)return;const j=pts[i-1];j&&Math.hypot(p[0]-j[0],p[1]-j[1])<26?g.lineTo(p[0],p[1]*K+dy):g.moveTo(p[0],p[1]*K+dy)});g.stroke();g.restore()}}}
/* Spots along both edges of the lane: f(x, y on the drawn map, count, side, how hard the lane turns there, angle) */
function edges(gap,o,f){let was=null;along(gap,(x,y,a,i)=>{const t=i&&was!==null?Math.sin(a-was):0;was=a;for(const s of[-1,1]){const X=x-Math.sin(a)*o*s,Y=y/K+Math.cos(a)*o*s;if(laneFrom(X,Y)>o-3)f(X,Y*K,i,s,t,a)}})}
const LAMPS=['#ff6a8a','#ffd447','#6af0d0','#8fb0ff','#ff9d4d','#d58bff'];
const line=(g,c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();p.forEach(q=>g.lineTo(...q));g.stroke()};
const shade=(g,x,y,rx,ry)=>petal(g,x,y,rx,ry,M.night?'rgba(8,8,35,.45)':'rgba(20,40,30,.28)');
const glowAt=(g,x,y,r,c,a=.5)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(0,0,0,0)');g.save();g.globalAlpha=a;g.globalCompositeOperation='lighter';g.translate(0,y*(1-K));g.scale(1,K);g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.restore()};
/* An arch over the lane with the name of the place */
function arch(g,t,c,c2,w=62){shade(g,0,6,w+14,11);for(const s of[-1,1]){box(g,c2,s*w-7,-66,14,74,3);box(g,'rgba(255,255,255,.35)',s*w-5,-64,4,70,2);box(g,'#e9e4d6',s*w-11,2,22,9,3)}box(g,c2,-w-16,-94,2*w+32,34,9);box(g,c,-w-13,-92,2*w+26,28,7);rim(g,'rgba(255,255,255,.75)',2,-w-9,-88,2*w+18,20,5);say(g,t,0,-72,16,'#fff',2*w+8)}
const booth=(g,a,b)=>{shade(g,4,6,48,13);box(g,'#fff6e4',-34,-42,68,48,3);box(g,'#3f5f78',-27,-33,54,20,2);box(g,'#ffe6a0',-24,-31,22,16);box(g,a,-34,-9,68,15,2);for(let i=0;i<8;i++)box(g,i%2?'#fff':b,-44+i*11,-56,11,19,[0,0,5,5]);box(g,a,-44,-61,88,8,3)};
const GATE={
  station(g){arch(g,'BEACH STATION','#f0713c','#2a8f9c',74)},
  booth(g){booth(g,'#2a9a8a','#ff8f4d')},
  luge(g){arch(g,'LUGE RUN','#e23f4f','#333a52',66);for(let i=0;i<16;i++)for(let j=0;j<2;j++)box(g,(i+j)%2?'#22283a':'#fff',-64+i*8,-60+j*7,8,7)},
  splash(g){arch(g,'SPLASH!','#ff5f8f','#2f9fd8',52);for(const[x,r,c]of[[-46,9,'#ffd447'],[0,12,'#6fe0ff'],[44,9,'#8be07a']])petal(g,x,-100,r,r,c),petal(g,x-3,-104,r*.35,r*.3,'#fff')},
  fort(g){shade(g,4,7,72,14);for(const s of[-1,1]){box(g,'#8c8674',s*47-17,-62,34,72,2);for(let j=0;j<5;j++)for(let i=0;i<2;i++)box(g,(i+j)%2?'#a8a18b':'#9a937e',s*47-15+i*15,-59+j*13,14,11.5,2)}box(g,'#77715f',-66,-88,132,28,2);box(g,'#a8a18b',-64,-86,128,13,2);for(let i=0;i<6;i++)box(g,'#a8a18b',-64+i*23.4,-98,14,14,2);say(g,'FORT SILOSO',0,-66,15,'#fff3cf',112)},
  walk(g){shade(g,4,6,60,12);for(const x of[-50,44])box(g,'#6c7a80',x,-70,7,76),box(g,'#a9b8bd',x,-70,3,76);poly(g,'#47646b',[-66,-66],[66,-66],[50,-84],[-50,-84]);poly(g,'#6d9099',[-62,-68],[62,-68],[48,-82],[-48,-82]);box(g,'#2f6b46',-44,-60,88,19,4);say(g,'TREETOP WALK',0,-46,13,'#fff',80)},
  trail(g){shade(g,3,6,60,12);for(const x of[-50,42])box(g,'#5b3d24',x,-66,9,72,2),box(g,'#8a6038',x,-66,4,72,2);box(g,'#5b3d24',-60,-84,120,30,5);box(g,'#a5733f',-57,-82,114,25,4);box(g,'#bd8a52',-57,-82,114,6,4);say(g,'IMBIAH TRAIL',0,-63,15,'#fff3cf',104)},
  golf(g){arch(g,'GOLF GREENS','#2f7a56','#efe7d4',70)},
  cable(g){arch(g,'CABLE CAR','#e8436a','#ffd447',56);for(let i=0;i<13;i++)petal(g,-66+i*11,-96,3.4,3.4,LAMPS[i%6]);glowAt(g,0,-70,120,'#ff9ac0',.4)},
  lights(g){booth(g,'#6a4bd0','#ffd447');glowAt(g,0,-24,90,'#ffe09a',.55)}
};
function tramCars(g,n=3){for(let i=0;i<n;i++){const x=i*64-(n-1)*32,c=['#ff7a3d','#2aa7b8','#ffc93c'][i%3];shade(g,x+2,9,33,8);for(const q of[-18,18]){petal(g,x+q,5,6.5,6.5,'#2b2b33');petal(g,x+q,5,2.6,2.6,'#c9ced6')}
  box(g,c,x-29,-11,58,14,[3,3,5,5]);box(g,'rgba(255,255,255,.5)',x-29,-7,58,3);for(let q=0;q<4;q++)box(g,'#fff3da',x-24+q*13,-21,9,11,2);for(const q of[-28,-1,25])box(g,'#e9eef2',x+q,-38,3,28);box(g,c,x-32,-46,64,9,[5,5,2,2]);box(g,'rgba(255,255,255,.55)',x-30,-45,60,3,2);if(i<n-1)box(g,'#444a58',x+28,-5,8,4)}
  const X=(n-1)*32;box(g,'#bfe9f5',X+17,-36,12,18,[2,7,2,2]);petal(g,X+29,-3,3,3,'#fffbd0')}
/* What stands or lies at a place of its own. Drawn around 0,0. None of it looks like a unit: no trees and no animals. */
const PROP={
  stop(g){box(g,'rgba(30,50,40,.3)',-120,-66,250,74,8);box(g,'#c9c2b4',-124,-72,248,70,6);box(g,'#e6e0d2',-124,-74,248,64,6);for(let i=0;i<12;i++)box(g,'#ffd447',-120+i*20.4,-17,14,4,1);g.save();g.translate(0,-18);tramCars(g,3);g.restore();
    for(const x of[-96,0,92])box(g,'#5c6f7a',x,-104,6,52);poly(g,'#1f7482',[-128,-98],[128,-98],[108,-134],[-108,-134]);poly(g,'#36a3b2',[-124,-102],[124,-102],[106,-132],[-106,-132]);for(let i=-7;i<8;i++)line(g,'rgba(255,255,255,.35)',2,[i*15,-131],[i*17,-103]);box(g,'#f0713c',-58,-128,116,21,5);say(g,'TRAM',0,-111.5,17,'#fff')},
  tramcar(g){g.scale(1.15,1.15);tramCars(g,2)},
  volley(g){g.save();g.scale(1.15,1.05);petal(g,0,2,92,46,'#e2c687');petal(g,0,0,88,43,'#f5dfa6');LAY.volley(g);g.restore();for(const y of[-37,34])box(g,'#e0563f',-2,y-20,4,24,2);line(g,'rgba(255,255,255,.9)',2,[0,-54],[0,16]);line(g,'rgba(255,255,255,.6)',1.4,[0,-46],[0,24])},
  parasols(g,r){for(const[x,y,c]of[[-30,-6,'#ff6f61'],[30,8,'#2aa7b8']]){box(g,'rgba(60,50,30,.25)',x-13,y+8,34,11,3);box(g,'#fff',x-16,y+4,34,11,4);box(g,c,x-16,y+4,10,11,4);petal(g,x+4,y+7,26,13,'rgba(40,40,30,.25)');for(let i=0;i<8;i++){g.fillStyle=i%2?'#fff':c;g.beginPath();g.moveTo(x,y-10);g.ellipse(x,y-8,24,14,0,i*.785,i*.785+.79);g.fill()}petal(g,x,y-10,3,2.4,'#fff6d0')}},
  bed(g,r){petal(g,3,5,58,29,'rgba(20,40,30,.3)');petal(g,0,0,56,27,'#f0ead8');petal(g,0,0,50,23,M.night?'#2c4a58':'#4c8a3f');const c=[['#ff5f8f','#ffd447','#fff3e0'],['#ff8a3d','#d58bff','#fff'],['#ffd447','#ff6a5c','#ffc2e0']][r()*3|0];for(let k=0;k<3;k++)for(let i=0,n=[20,13,6][k];i<n;i++){const a=i/n*6.283,R=[42,26,10][k];petal(g,Math.cos(a)*R,Math.sin(a)*R*.46,4.6,3.4,c[k]);petal(g,Math.cos(a)*R,Math.sin(a)*R*.46,1.6,1.2,'rgba(120,60,40,.6)')}},
  kiosk(g){booth(g,'#e0508a','#ffb84a');say(g,'ICE CREAM',0,2.5,11,'#fff',62)},
  tower(g){shade(g,6,8,52,15);for(const x of[-32,26]){box(g,'#5b3d24',x,-78,8,84,2);box(g,'#8a6038',x,-78,3,84,2)}line(g,'#7a5230',4,[-28,0],[28,-46]);line(g,'#7a5230',4,[28,0],[-28,-46]);box(g,'#a5733f',-42,-58,84,9,2);box(g,'#c9955a',-42,-61,84,5,2);poly(g,'#8a6a3a',[-54,-78],[54,-78],[24,-112],[-24,-112]);poly(g,'#c4a05a',[-50,-81],[50,-81],[23,-110],[-23,-110]);for(let i=-4;i<5;i++)line(g,'rgba(110,75,30,.5)',2,[i*5,-109],[i*11,-82])},
  board(g){shade(g,3,5,40,9);for(const x of[-28,22])box(g,'#5b3d24',x,-36,6,40,1);box(g,'#5b3d24',-38,-58,76,34,3);box(g,'#e9dcb8',-34,-55,68,28,2);poly(g,'#8cc06a',[-30,-32],[-22,-48],[-6,-50],[4,-38],[-8,-30]);line(g,'#e8603c',2.4,[-26,-36],[-14,-44],[-4,-36]);for(let i=0;i<4;i++)box(g,'#a08a60',10,-50+i*6,20-i%2*6,2.4)},
  kayaks(g){[['#ff7a3d',-12],['#ffd447',2],['#e0508a',16]].forEach(([c,y])=>{petal(g,3,y+5,50,7,'rgba(20,40,30,.3)');petal(g,0,y,50,7,c);petal(g,0,y-2,44,3,'rgba(255,255,255,.45)');petal(g,0,y,11,4,'#3a3344')})},
  carts(g){[['#e23f4f',-44,-6],['#ffd447',0,6],['#2aa7e0',44,-4]].forEach(([c,x,y])=>{shade(g,x+2,y+9,21,8);for(const s of[-13,13])petal(g,x+s,y+7,5,5,'#2b2b33');poly(g,c,[x-20,y+5],[x-17,y-9],[x+6,y-4],[x+21,y-8],[x+19,y+5]);poly(g,'rgba(255,255,255,.45)',[x-17,y-9],[x+6,y-4],[x+21,y-8],[x+6,y-1]);line(g,'#333a52',3.4,[x+4,y-4],[x+9,y-19]);line(g,'#333a52',3.4,[x+2,y-19],[x+16,y-19])})},
  bales(g){for(const[x,y]of[[-32,4],[0,-6],[32,4],[-14,14],[18,14]]){box(g,'rgba(30,50,20,.3)',x-15,y-3,36,17,4);box(g,'#c99a3f',x-17,y-10,34,20,4);box(g,'#f0ca6a',x-17,y-10,34,11,4);for(const s of[-7,7])box(g,'#e23f4f',x+s-1.4,y-10,2.8,20)}},
  finish(g){for(let i=0;i<12;i++)for(let j=0;j<3;j++)box(g,(i+j)%2?'#22283a':'#fff',-30+i*5,-9+j*6,5,6)},
  stand(g){shade(g,4,26,72,12);for(let j=0;j<4;j++){box(g,'#5a6478',-66,-28+j*13,132,13,1);box(g,'#aab4c6',-66,-28+j*13,132,7,1);for(let i=0;i<9;i++)box(g,LAMPS[(i*2+j)%6],-61+i*14,-26+j*13,10,5,2)}poly(g,'#c22f45',[-74,-28],[74,-28],[62,-52],[-62,-52]);for(let i=0;i<5;i++)poly(g,'#fff',[-62+i*28,-28],[-48+i*28,-28],[-42+i*24,-52],[-54+i*24,-52])},
  skylift(g){for(const y of[-60,420,900]){shade(g,4,y+7,22,8);box(g,'#5b6884',-4,y-86,8,92,2);box(g,'#93a1bd',-4,y-86,3,92,2);box(g,'#5b6884',-24,y-90,48,8,3)}for(const s of[-20,20]){line(g,'rgba(40,46,66,.75)',2.4,[s,-400],[s,1300]);for(let y=-330+(s>0?90:0);y<1250;y+=210){shade(g,s+16,y+62,17,6);line(g,'#3a4460',2.4,[s,y],[s,y+20]);box(g,s>0?'#ffb02e':'#e23f4f',s-15,y+26,30,10,3);box(g,'rgba(255,255,255,.5)',s-15,y+26,30,3,2);rim(g,'#3a4460',2.4,s-15,y+17,30,20,4)}}},
  slide(g){const run=[[0,-24],[58,40],[52,96],[-56,150],[-50,210],[54,262],[48,330],[0,420],[0,500]],run2=[[-34,-24],[-62,60],[-64,330],[-26,500]];
    for(const[P,c,c2]of[[run2,'#8b3fd0','#c98bff'],[run,'#e8452f','#ff9a5c']]){const go=(w,q,o=0)=>{g.strokeStyle=q;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();P.forEach((p,i)=>{const n=P[i+1];if(!i)g.moveTo(p[0]+o,p[1]);else if(n)g.quadraticCurveTo(p[0]+o,p[1],(p[0]+n[0])/2+o,(p[1]+n[1])/2);else g.lineTo(p[0]+o,p[1])});g.stroke()};g.save();g.translate(8,14);go(36,'rgba(30,60,80,.25)');g.restore();go(36,c);go(28,c2);go(19,'#aeeaff');g.setLineDash([12,16]);go(5,'rgba(255,255,255,.9)',3);g.setLineDash([])}
    for(const x of[-46,40])box(g,'#3a6f9a',x,-86,8,100,2),box(g,'#7fc0e8',x,-86,3,100,2);box(g,'#ffd447',-56,-34,112,14,4);for(let i=0;i<5;i++)box(g,'#3a6f9a',-44+i*20,-54,4,22);box(g,'#3a6f9a',-50,-57,100,5,2);poly(g,'#e0508a',[-64,-82],[64,-82],[0,-124]);poly(g,'#ff8ab8',[-64,-82],[-20,-82],[0,-124]);poly(g,'#fff',[-20,-82],[14,-82],[0,-124]);
    for(let i=0;i<26;i++){const a=hashAt(i,4)*6.28,d=hashAt(i,9);petal(g,-10+Math.cos(a)*d*52,505+Math.sin(a)*d*20,7+d*8,4+d*4,'rgba(255,255,255,.75)')}},
  spray(g,r){petal(g,0,2,44,24,'#5aa8c4');petal(g,0,0,41,22,'#8fdcf0');const c=LAMPS[r()*6|0];for(let i=0;i<7;i++){const a=i*.9,x=Math.cos(a)*28,y=Math.sin(a)*14;petal(g,x,y,4,3,c);for(const s of[-1,1])line(g,'rgba(255,255,255,.85)',2.4,[x,y],[x+s*3,y-20],[x+s*9,y-17],[x+s*12,y-6])}line(g,'#fff',4,[0,0],[0,-32]);for(const s of[-1,1])line(g,'rgba(255,255,255,.9)',3,[0,-32],[s*10,-36],[s*17,-20])},
  wall(g,y0,y1){const h=y1-y0;box(g,'rgba(30,40,20,.35)',-26,0,66,h+16,6);box(g,'#6f6a59',-30,20,60,h-4,3);box(g,'#b3ab94',-30,0,60,h,3);for(let j=0;j*21<h-8;j++)for(let i=0;i<3;i++)box(g,['#a79f88','#bdb59d','#9d957f'][(i*2+j*3+(j>>1))%3],-28+i*19.3-(j%2?4:0)*(i>0),3+j*21,18,19,2);
    for(const s of[-1,1])for(let y=4;y<h-10;y+=38){box(g,'#857e69',s*27-7,y,14,26,2);box(g,'#d2cab2',s*27-7,y-4,14,22,2)}for(let i=0;i<h/80;i++)petal(g,-8+hashAt(i,2)*20,30+i*78,9,5,'#84a45a');
    for(const y of[-6,h-4]){box(g,'rgba(30,40,20,.35)',-38,y-20,88,60,6);box(g,'#77715f',-42,y-16,84,52,4);box(g,'#c4bca4',-42,y-24,84,48,4);petal(g,0,y,32,18,'#a79f88');petal(g,0,y,25,14,'#8c8674');gun(g,0,y+4,this.m||1)}},
  cannon(g,m){petal(g,5,9,64,33,'rgba(30,40,20,.35)');petal(g,0,4,62,32,'#77715f');petal(g,0,-2,62,31,'#c4bca4');petal(g,0,-2,50,24,'#9d957f');for(let i=0;i<14;i++){const a=i/14*6.283;line(g,'rgba(90,84,66,.5)',2,[Math.cos(a)*50,Math.sin(a)*24-2],[Math.cos(a)*62,Math.sin(a)*31-2])}g.save();g.scale(1.35,1.35);gun(g,0,0,m);g.restore();for(const[x,y]of[[0,20],[8,20],[4,15]])petal(g,x-m*34,y-6,5,4.6,'#2f333d'),petal(g,x-m*34-1.4,y-7.6,1.6,1.3,'#8d95a5')},
  bunker(g){shade(g,6,26,150,22);poly(g,'#5f8a45',[-170,24],[-130,-34],[130,-34],[170,24]);poly(g,'#7da858',[-150,0],[-122,-38],[122,-38],[150,0]);box(g,'#8c8674',-110,-20,220,46,3);box(g,'#b9b199',-114,-26,228,14,3);for(const x of[-72,0,72]){box(g,'#3d3b36',x-17,-6,34,32,[16,16,0,0]);box(g,'#5b574c',x-12,-1,24,27,[12,12,0,0]);box(g,'#2b2a28',x-12,4,24,22,[10,10,0,0])}say(g,'FORT SILOSO 1880',0,-14.5,11,'#4a463a')},
  shells(g){for(const[x,y]of[[-16,4],[-4,6],[8,4],[-10,-2],[2,-2],[-4,-9]]){petal(g,x+2,y+4,7,4,'rgba(30,35,20,.35)');petal(g,x,y,7,6.6,'#343944');petal(g,x-2,y-2.4,2.2,1.8,'#9098a8')}box(g,'#7a5230',22,-10,28,20,2);box(g,'#a5733f',22,-12,28,14,2);line(g,'#5b3d24',2,[24,-5],[48,-5])},
  log(g,r){g.rotate((r()-.5)*.6);petal(g,3,9,60,9,'rgba(15,30,20,.35)');box(g,'#5b4230',-54,-10,108,20,9);box(g,'#80603f',-54,-10,106,9,7);petal(g,-50,0,6,10,'#d0a877');petal(g,-50,0,3,5.4,'#8f6a45');for(let i=0;i<6;i++)petal(g,-32+i*15,-8,9,4,i%2?'#86b85a':'#a5cc6c')},
  steps(g){for(let i=0;i<7;i++){const x=-48+i*16,y=Math.sin(i*1.1)*13;petal(g,x+2,y+4,11,6,'rgba(15,30,20,.35)');petal(g,x,y,11,6,'#8f968a');petal(g,x-1,y-1.4,8.4,4,'#b9bfae')}},
  deckview(g){box(g,'rgba(15,30,20,.35)',-52,-30,112,70,4);box(g,'#6b4a2c',-56,-32,112,68,4);for(let i=0;i<9;i++)box(g,i%2?'#c08e58':'#cf9f68',-54+i*12.1,-32,11,62,1);for(const[x,y]of[[-54,-34],[50,-34],[-54,30],[50,30],[-2,-34]])box(g,'#5b3d24',x-2,y-20,6,24,1);line(g,'#8a6038',4,[-54,-50],[52,-50]);line(g,'#8a6038',4,[-54,14],[-54,-50]);line(g,'#8a6038',4,[52,14],[52,-50]);for(const x of[-24,14])box(g,'#7a5230',x,-14,26,10,2),box(g,'#e0b27a',x,-17,26,7,2)},
  green(g){petal(g,3,7,82,43,'rgba(20,30,40,.3)');petal(g,0,0,82,42,'#7fae5e');petal(g,0,0,71,35,'#a8d276');for(let i=-2;i<3;i++){g.save();g.beginPath();g.ellipse(0,0,71,35,0,0,7);g.clip();box(g,'rgba(255,255,220,.16)',i*30-7,-40,15,80);g.restore()}petal(g,16,4,5.5,3.2,'#22301f');line(g,'rgba(20,30,30,.35)',3,[16,4],[44,14]);line(g,'#fff8ea',3.4,[16,3],[16,-58]);poly(g,'#e8452f',[17,-58],[48,-48],[17,-37]);poly(g,'#ff7a5c',[17,-58],[48,-48],[17,-48]);petal(g,-22,10,3.6,3,'#fff')},
  bunker2(g,r){blob(g,2,4,48,'rgba(20,35,30,.35)',r,8,.5);blob(g,0,0,46,'#c49a6a',r,8,.5);blob(g,0,2,39,'#f3d9a4',r,8,.46);for(let i=0;i<5;i++)line(g,'rgba(190,145,90,.55)',1.8,[-22,-8+i*4],[0,-5+i*4],[22,-9+i*4])},
  buggy(g){shade(g,3,9,38,9);for(const x of[-19,19])petal(g,x,6,7.4,7.4,'#2b2b33'),petal(g,x,6,3,3,'#d9dee6');box(g,'#fff8ea',-30,-13,60,17,[4,8,4,4]);box(g,'#2f7a56',-30,-5,60,4);box(g,'#c98a5a',-14,-24,20,12,3);for(const x of[-25,17])box(g,'#6d7480',x,-46,3,34);box(g,'#fff8ea',-32,-53,60,8,4);box(g,'#d8d0bc',-32,-47,60,2);box(g,'#a03f5a',-38,-24,9,18,2);line(g,'#d9dee6',2,[-35,-24],[-39,-37]);line(g,'#d9dee6',2,[-32,-24],[-31,-39])},
  tiles(g){for(const[r,c]of[[86,'#5b69a8'],[76,'#7482c4'],[60,'#5b69a8'],[52,'#f2b84a'],[44,'#6a78ba']])petal(g,0,0,r,r*K,c);g.fillStyle='#ffe09a';g.beginPath();for(let i=0;i<16;i++){const a=i/16*6.283,q=i%2?17:42;g.lineTo(Math.cos(a)*q,Math.sin(a)*q*K)}g.fill()},
  pylon(){},
  stage(g){glowAt(g,0,-10,150,'#ff7ac0',.5);box(g,'rgba(5,5,30,.4)',-66,-10,140,34,4);box(g,'#3a2f6a',-70,-14,140,34,4);box(g,'#8a6af0',-70,-20,140,28,4);for(let i=0;i<10;i++)petal(g,-62+i*13.8,14,3.4,3.4,LAMPS[i%6]);for(const x of[-66,58])box(g,'#c9cfe6',x,-86,8,78,1);box(g,'#c9cfe6',-70,-92,140,8,2);for(let i=0;i<5;i++){const x=-50+i*25,c=LAMPS[i];g.save();g.globalAlpha=.3;poly(g,c,[x-3,-84],[x+3,-84],[x+(i-2)*9+15,-10],[x+(i-2)*9-15,-10]);g.restore();petal(g,x,-83,5,5,c)}for(const x of[-54,38])box(g,'#22264a',x,-44,18,34,2),petal(g,x+9,-20,6,6,'#6a78ba'),petal(g,x+9,-35,4,4,'#6a78ba')}
};
function gun(g,x,y,m){g.save();g.translate(x,y);g.scale(m,1);petal(g,2,5,25,8,'rgba(20,25,20,.35)');poly(g,'#6b4527',[-22,2],[-16,-10],[12,-10],[16,2]);for(const q of[-13,9])petal(g,q,2,6.4,6.4,'#3f2a18'),petal(g,q,2,3,3,'#9a6a3c');g.rotate(-.12);poly(g,'#2b303b',[-20,-21],[30,-18],[30,-8],[-20,-8]);poly(g,'#5d6678',[-20,-21],[30,-18],[30,-15],[-20,-17]);box(g,'#2b303b',28,-19.5,6,13,2);petal(g,-22,-14.5,4,4,'#2b303b');petal(g,34,-13,2,4.6,'#0f1116');g.restore()}
/* A tipping bucket as in a water park, twice as tall as a person, on its frame. Its mouth lies 26 above the spot, where groundSigns() pours the water in.
   The dotted ring is the lane it washes, the wet streak shows which way. */
const POUR=[];
function tipBucket(g,x,y,r,i=0){
  let best=1e9,to=[x,y];for(const s of strips)for(const p of s){const d=Math.hypot(p[0]-x,p[1]-y/K);if(d<best){best=d;to=[p[0],p[1]*K]}}
  const n=M.night;g.save();g.setLineDash([3,11]);g.lineCap='round';oval2(g,...to,r,'rgba(120,215,255,.13)','rgba(215,247,255,.95)',4);g.setLineDash([]);
  for(const[c,w]of[['rgba(60,150,200,.35)',30],['rgba(225,250,255,.6)',9]]){g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(x,y+8);g.quadraticCurveTo((x+to[0])/2+8,(y+to[1])/2,...to);g.stroke()}
  g.translate(x,y);if(n)glowAt(g,0,-20,110,'#ffd98a',.5);petal(g,4,14,52,20,'rgba(15,35,45,.32)');petal(g,0,12,48,18,'#5f9fb8');petal(g,0,10,45,16,'#a5e2f2');
  for(const s of[-1,1]){line(g,'#1d4f86',9,[s*43,-66],[s*48,16]);line(g,'#3f8fdc',5.5,[s*43,-66],[s*48,16]);line(g,'#1d4f86',6,[s*44,-34],[s*26,14]);petal(g,s*48,16,8,5,'#e9e4d6')}
  /* The empty frame, kept to lay over the still bucket while it tips */
  const c=document.createElement('canvas');c.width=PATCH[2]*BG;c.height=PATCH[3]*BG;c.getContext('2d').drawImage(g.canvas,-(x+PATCH[0])*BG,-(y+PATCH[1])*BG);POUR[i]={x,y,r,to,c};
  pail(g);yoke(g);g.restore()
}
const PATCH=[-62,-64,124,88];   // left, top, width, height of that piece around a bucket
/* The bucket: striped, wide at the top, with a dark empty mouth until it fills */
function pail(g){
  const body=c=>{g.fillStyle=c;g.beginPath();g.moveTo(-34,-26);g.lineTo(-23,10);g.quadraticCurveTo(0,20,23,10);g.lineTo(34,-26);g.closePath();g.fill()};
  g.save();body('#ff5a3c');g.clip();for(const[a,b,c]of[[-36,-25,'#d93c28'],[-13,13,'#ffd447'],[25,36,'#c22f22'],[-20,-14,'#ff8a66']])poly(g,c,[a,-30],[b,-30],[b*.68,18],[a*.68,18]);box(g,'rgba(0,0,0,.12)',-34,2,68,20);g.restore();
  g.lineWidth=3;g.strokeStyle='#7a1f1a';g.lineJoin='round';g.beginPath();g.moveTo(-34,-26);g.lineTo(-23,10);g.quadraticCurveTo(0,20,23,10);g.lineTo(34,-26);g.stroke();
  petal(g,0,-26,36,20,'#7a1f1a');petal(g,0,-26,34,18.5,'#ffe9b8');petal(g,0,-26,30,16,'#4b2430');petal(g,0,-22,26,11.5,'#6a3340');petal(g,0,-17,17,6,'#35708c')
}
function yoke(g){
  line(g,'#1d4f86',11,[-52,-68],[52,-68]);line(g,'#5fb0f5',6.5,[-52,-69],[52,-69]);for(const s of[-1,1]){line(g,'#3a3f52',4.4,[s*35,-28],[s*43,-34]);petal(g,s*43,-34,6,6,'#ffd447');petal(g,s*43,-34,2.6,2.6,'#8a5a1e')}
  line(g,'#8fa3b5',5,[0,-70],[0,-58]);petal(g,0,-55,7,4,'#8fa3b5');for(const s of[-3,3])line(g,'rgba(190,240,255,.9)',2,[s,-52],[s,-44])
}
/* Water in bucket i, f from 0 to 1: it rises in the mouth and in the glass on the bucket's side, and brims over when full */
function water(g,i,f,t){
  const o=POUR[i];if(!o)return;g.save();g.translate(o.x,o.y);
  box(g,'#7a1f1a',-7,-7,14,20,7);box(g,'#3b2a44',-5,-5,10,16,5);if(f>0){const h=Math.max(3,16*f);box(g,'#4cc6f5',-5,11-h,10,h,[f>.8?5:1,f>.8?5:1,5,5]);box(g,'#c9f3ff',-3.4,12-h,2.4,Math.max(1,h-4),1.2)}
  if(f>0){const e=1-(1-f)**1.6,w=15+15*e,h=5.5+10.5*e,y=-15-11*e,b=Math.sin(t/330+i);
    petal(g,0,y,w,h,'#2196cf');petal(g,b,y+.8,w*.9,h*.84,'#53cdf6');petal(g,-w*.3+b*2,y-h*.3,w*.36,h*.2,'rgba(255,255,255,.85)');petal(g,w*.36-b*2,y+h*.32,w*.24,h*.13,'rgba(255,255,255,.6)');
    if(f>=1){g.lineCap='round';for(const[x,l,q]of[[-27,19,0],[-18,11,.4],[21,22,.7],[29,10,.2]]){const k=(t/900+q)%1;line(g,'#53cdf6',5,[x,-20+Math.abs(x)*-.1],[x*.94,-20+l]);petal(g,x*.92,-16+l+k*18,2.6,3.6*(1-k*.6),'rgba(140,225,250,'+(1-k).toFixed(2)+')')}}}
  g.restore()
}
/* One bucket tipping, k from 0 to 1: it swings over towards the lane and swings back while its water lands in the ring and runs down the lane */
function tipping(g,i,k){
  const o=POUR[i];if(!o)return;const m=o.to[0]<o.x?-1:1,q=k<.22?1-(1-k/.22)**3:k<.55?1:Math.max(0,1-(k-.55)/.4),turn=m*(1.95*q+.12*Math.sin(k*38)*(k>.22?1-k:0));
  g.save();g.translate(o.x,o.y);g.drawImage(o.c,...PATCH);g.save();g.translate(0,-30);g.rotate(turn);g.translate(0,30);pail(g);g.restore();yoke(g);g.restore()
}
function splash(g,i,k){
  const o=POUR[i];if(!o)return;const m=o.to[0]<o.x?-1:1,[X,Y]=o.to,sx=o.x+m*34,sy=o.y-36;g.save();g.lineCap='round';
  if(k>.1&&k<.62){const a=Math.min(1,(k-.1)/.14),z=Math.max(0,(k-.4)/.22),p=u=>[(1-u)**2*sx+2*u*(1-u)*(sx+X+m*14)/2+u*u*X,(1-u)**2*sy+2*u*(1-u)*(Math.min(sy,Y)-26)+u*u*Y];
    for(const[c,w]of[['#1f86bd',34],['#4cc6f5',26],['rgba(230,250,255,.9)',7]]){g.strokeStyle=c;g.lineWidth=w*(1-z*.6);g.beginPath();for(let u=z;u<=a+.001;u+=.1)g.lineTo(...p(u));g.stroke()}}
  if(k>.22){const q=(k-.22)/.78,e=1-(1-q)**2.4,R=o.r*e,A=1-q;g.globalAlpha=A;oval2(g,X,Y,R,'rgba(76,198,245,.42)','#ffffff',11*A+2);oval2(g,X,Y,R*.72,null,'rgba(200,242,255,.9)',7*A+1);
    for(let j=0;j<14;j++){const a=j*.449*2+hashAt(j,i),d=o.r*(.3+.75*hashAt(j,7))*e,h=Math.sin(Math.min(1,q*1.25)*Math.PI)*(34+44*hashAt(j,3));petal(g,X+Math.cos(a)*d,Y+Math.sin(a)*d*K-h,5+4*hashAt(j,5),6+5*hashAt(j,5),j%3?'#53cdf6':'#ffffff')}}
  g.restore()
}
/* What the lane is made of at each place */
const WAY={
  station(g){lane(g,[[14,'#6f7a5a',4],[8,'#b9a98c',0],[0,'#e8dcc2',0],[-14,'#d8c9aa',0]].map(([w,c,y])=>[58+w,c,y]));along(15,(x,y,a,i)=>flat(g,x,y,a,g=>{box(g,'#b39c78',-3,-21,6,42,1);box(g,i%2?'#efe4cc':'#e2d4b6',5,-27,8,54,1)}));for(const s of[-14,14])beside(g,s,[['rgba(70,55,40,.5)',7,1.5],['#6d7480',5,0],['#e8edf2',2,-1]],(x,y)=>1)},
  bridge(g){lane(g,[[72,'#3d6b34',3],[66,'#c49a5e',2],[58,'#ecd29a',0],[42,'#f5e2b2',0]]);along(17,(x,y,a,i)=>(i*7)%5>2||flat(g,x,y,a,g=>petal(g,0,i%2?8:-8,4.6,2.8,'rgba(160,115,60,.35)')))},
  luge(g){lane(g,[[80,'rgba(35,60,35,.35)',6],[74,'#59606f',3],[68,'#eef1f4',0],[58,'#8c93a3',0],[40,'#9ba2b1',0],[18,'#a8afbd',0]]);
    edges(13,33,(x,y,i,s,t,a)=>Math.abs(t)>.05&&flat(g,x,y,a,g=>box(g,i%2?'#e23f4f':'#fff',-7,-5,14,10,1)));
    edges(17,49,(x,y,i,s,t)=>{if(t*s>=-.07)return;petal(g,x+2,y+4,10,7,'rgba(20,35,25,.35)');petal(g,x,y,9.5,7.4,i%3?'#2f3442':'#e23f4f');petal(g,x,y-1,4,2.8,i%3?'#6d7486':'#ffb2ba')});
    along(120,(x,y,a)=>flat(g,x,y,a,g=>{for(const s of[-13,13]){g.strokeStyle='rgba(50,55,70,.3)';g.lineWidth=3.4;g.beginPath();g.moveTo(-40,s);g.lineTo(26,s*.9);g.stroke()}}))},
  splash(g){lane(g,[[78,'rgba(40,90,110,.3)',5],[72,'#ff9d4d',2],[70,'#ffd86a',0],[58,'#f3fcff',0]]);along(20,(x,y,a,i)=>flat(g,x,y,a,g=>{for(let j=0;j<3;j++)box(g,(i+j)%2?'#c4ecf5':'#e3f7fb',-9,-28+j*19,18.5,17.5,3)}));edges(58,37,(x,y,i)=>{petal(g,x,y,5,3.6,'#fff');petal(g,x,y,3.2,2.2,LAMPS[i%6])})},
  fort(g){lane(g,[[74,'#46592f',4],[68,'#8d8167',2],[58,'#cbbd9b',0]]);const r=scenic();along(16,(x,y,a,i)=>flat(g,x,y,a,g=>{for(let j=0;j<4;j++)box(g,['#d9ccaa','#c2b38f','#d0c19d','#b8a985'][r()*4|0],-7,-28+j*14+(i%2)*3-1.5,14,12.4,3)}))},
  trail(g){lane(g,[[72,'#23401f',4],[66,'#5e452b',2],[58,'#a97f50',0],[40,'#bb9160',0]]);along(18,(x,y,a,i)=>flat(g,x,y,a,g=>{const q=hashAt(i,stage);petal(g,0,(q-.5)*42,4+q*3,2.2+q*1.6,['rgba(90,55,28,.35)','#c98a45','#9a6a3a','rgba(90,55,28,.35)'][i%4],q*6)}));edges(44,33,(x,y,i)=>petal(g,x,y,6,4.4,['#7d8a72','#9aa58a','#6a9a4a'][i%3]))},
  golf(g){lane(g,[[72,'rgba(25,40,50,.35)',4],[66,'#a58d84',1],[58,'#e6cdb8',0],[44,'#f0dcc6',0]]);along(46,(x,y,a)=>flat(g,x,y,a,g=>box(g,'rgba(150,110,105,.45)',-1,-27,2.4,54)));edges(66,38,(x,y)=>{petal(g,x,y,3.4,3,'#fff4dc')})},
  summit(g){lane(g,[[82,'rgba(5,5,30,.45)',5],[74,'#8a5a9c',1],[70,'#ffd98a',0],[58,'#77639c',0]]);along(20,(x,y,a,i)=>flat(g,x,y,a,g=>{for(let j=0;j<3;j++)box(g,(i+j)%2?'#8c78b4':'#9f8cc6',-9,-28+j*19,18.5,17.5,3)}));
    edges(30,37,(x,y,i)=>{const c=LAMPS[i%6];if(i%2)glowAt(g,x,y,34,c,.38);petal(g,x,y,5.2,4.4,c);petal(g,x-1,y-1.2,2,1.6,'#fff')})}
};
DECK.ropes=g=>{lane(g,[[74,'rgba(5,45,60,.42)',16]]);along(12,(x,y,a,i)=>flat(g,x,y+hashAt(i,6)*1.6,a,g=>{box(g,'#6b4527',-5,-30,10.4,60,2);box(g,['#c08a52','#d09c62','#b37e48'][i%3],-5,-30,8.4,60,2);box(g,'rgba(255,235,190,.35)',-4,-29,2.4,58,1)}));
  for(const s of[-32,32])beside(g,s,[['#5b3d24',5,1],['rgba(70,45,20,.6)',7,-14],['#fff0c4',5,-15],['#e6cf9a',2.4,-6]]);edges(24,32,(x,y)=>{line(g,'#d9bd84',2.4,[x,y],[x,y-13]);petal(g,x,y-13,3,2.6,'#8a6038')})};
DECK.walk=g=>{lane(g,[[74,'rgba(20,35,20,.4)',18],[70,'#566a70',5],[66,'#8fa4aa',0],[56,'#c3d0d2',0]]);along(11,(x,y,a)=>flat(g,x,y,a,g=>box(g,'rgba(70,95,105,.45)',-1,-27,2,54)));for(const s of[-33,33])beside(g,s,[['#3f5a63',4,0],['#e3eef0',4,-14]]);edges(36,33,(x,y)=>line(g,'#6c858d',3,[x,y],[x,y-14]))};
DECK.planks=g=>{lane(g,[[76,'rgba(10,35,30,.45)',9],[68,'#5b3d24',3]]);along(13,(x,y,a,i)=>flat(g,x,y,a,g=>{box(g,'#7a5230',-6,-33,12,66,1);box(g,['#cf9f68','#c08e58','#d8ab76'][i%3],-6,-33,10,66,1)}));for(const s of[-35,35])beside(g,s,[['#8a6038',4,-11]]);edges(34,35,(x,y)=>{box(g,'#5b3d24',x-3,y-15,6,18,1);box(g,'#a5733f',x-3,y-15,3,18,1)})};
/* The rope bridge's four posts, where it leaves the land, and the ropes hanging between them */
function bridgeEnds(g,[k,x0,y0,x1,y1]){const x=(x0+x1)/2,a=y0-34,b=y1-42,at=t=>66-50*(2*t-1)**2*.5;
  for(const m of[-1,1]){const P=Array.from({length:21},(_,i)=>[x+m*at(i/20),a+(b-a)*i/20]);line(g,'rgba(5,45,60,.35)',5,...P.slice(2,-2).map(([u,v])=>[u+m*5,v+30]));for(let i=2;i<20;i+=2){const[u,v]=P[i];line(g,'#6b4527',3.6,[x+m*29,v+16],[u,v]);line(g,'#fff0c4',2,[x+m*29,v+16],[u,v])}line(g,'#5b3d24',8,...P);line(g,'#fff0c4',5,...P);line(g,'#d9bd84',1.5,...P)}
  for(const y of[y0+4,y1-4]){for(const s of[-41,41]){petal(g,x+s+3,y+5,10,5,'rgba(20,40,30,.35)');box(g,'#4d3320',x+s-6,y-42,12,48,3);box(g,'#8a6038',x+s-6,y-42,5,48,3);for(const q of[-32,-26])box(g,'#f0dcae',x+s-7,y+q,14,3.4,1);petal(g,x+s,y-42,7,4,'#b98d5f')}}}
function isleGround(g,L,far){
  const C=M.ground.map(rgb),n=M.night,pool=L==='splash'||n,has=(M.off||[]).some(o=>WATER.includes(o[0])),P=(...h)=>h.map(rgb);
  const water=(pool?n?[[0,'#7fd8f0'],[30,'#3f9fd8'],[90,'#2a62b0'],[170,'#232f78']]:[[0,'#9fe9f7'],[40,'#62d0ec'],[110,'#35aede']]:L==='golf'?[[0,'#f4b98f'],[30,'#c98a9a'],[90,'#6f6f9f'],[170,'#4a5a8a']]:L==='trail'?[[0,'#9fd3b4'],[20,'#5fa99a'],[80,'#3a8088']]:L==='station'?[[0,'#d6f7ee'],[20,'#8fe3da'],[90,'#45bccb'],[200,'#2a93bd']]:[[0,'#bdf0dc'],[18,'#6fd6c4'],[70,'#2faeae'],[160,'#1f8a9c']]).map(([a,b])=>[a,rgb(b)]);
  const sand=P('#f3dda4','#fbeabd','#e3c787'),rubber=P('#86d3d6','#ffbe8f','#ffe08a','#f7a9c0','#c5b0f0'),brick=P('#cdbf9c','#bfb08c','#d8cba9'),plaza=P('#4a5696','#54619f','#414c88'),white=[255,255,255],leaf=P('#a8743a','#c99a4a','#7a4f2c');
  const fair=(M.fair||[]).map(([a,b,c,d,r])=>[a,b/K,c,d/K,r]);
  const beach={station:115,bridge:78,golf:16,trail:9,luge:14,fort:0}[L]||0,Y=M.court;
  const broad=clouds(190,115),growth=clouds(120,74,30,11),beds=n&&clouds(230,140,60,12),moss=L==='fort'&&clouds(60,36,3,8),HUE=['#2f6a62','#3f8a70','#61a070','#7dbb78','#8f8ac8','#8f9a7a','#93cd85','#c9a66a'].map(rgb);
  /* Golf: which fairway is the nearest, for every four units, as each one's edge would have it */
  const nearest=[];if(L==='golf')for(let y=0;y<MAP.h+4;y+=4)for(let x=0;x<=W+3;x+=4){const q=broad(x,y);let d=1e9,n=0;fair.forEach(([a,b,e,f,r],i)=>{const X=e-a,Z=f-b,t=Math.max(0,Math.min(1,((x-a)*X+(y/K-b)*Z)/(X*X+Z*Z))),m=Math.hypot(x-a-t*X,y/K-b-t*Z)-r*(.85+q*.35);if(m<d){d=m;n=i}});nearest.push(n)}
  flood(g,(x,y)=>{
    const q=broad(x,y),s=has?far(x,y):-999,p=hashAt(x,y);
    if(s>0){let c=ramp(water,s+(pool?0:(q-.5)*50));
      if(pool&&!(n&&y<170)){if(s<7)return s<5?n?[255,217,138]:white:mix(white,c,.5);if(x%26<1.6||y%16<1.4)c=mix(c,white,.2)}
      const r=Math.abs(noise(x/30+q*3,y/16)-.5);if(r<.045)c=mix(c,L==='golf'?[255,226,170]:white,(.045-r)/.045*(n?.25:.45));
      if(!pool&&s<6)c=mix(L==='golf'||L==='trail'?c:white,c,step01(2,6,s));return c}
    let c=mix(C[0],q>.5?C[1]:C[2],Math.min(1,Math.abs(q-.5)*3.4));
    if(L==='splash'){const v=noise(x/620+4,y/390+9)*7+Math.sin(x/210+y/160)*.35,i=Math.floor(v),f=v-i;c=mix(i&1?rubber[(i>>1)%4+1]:rubber[0],white,i&1?.3:.12);if(f<.05)return mix(c,white,.8);if(i&1&&f>.42&&f<.5)c=mix(c,white,.5);return p>.93?mix(c,white,.45):p<.05?mix(c,C[5],.18):c}
    if(n){const a=(x+y/K)/64,b=(x-y/K)/64,i=Math.floor(a),j=Math.floor(b);c=mix(plaza[(i+j&1)],plaza[2],q>.55?.5:0);if(a-i<.045||b-j<.045)c=mix(c,[130,140,205],.4);
      const v=beds(x,y);if(v>.56){c=mix(HUE[0],HUE[1],q);if(p>.95)c=mix(c,[150,220,170],.4);if(v<.575)c=HUE[4]}return c}
    if(L==='fort'&&Y&&x>Y[0]&&x<Y[2]&&y>Y[1]&&y<Y[3]){const j=Math.floor(y/13),i=Math.floor((x+j%2*13)/26);c=brick[(hashAt(i,j)*3)|0];if(y%13<1.2||(x+j%2*13)%26<1.4)c=mix(c,[120,108,80],.4);const v=moss(x,y);if(v>.6)c=mix(c,C[0],Math.min(.85,(v-.6)*12));return c}
    /* lawns: mown in stripes, with clumps of longer grass; the forest floor instead has fallen leaves */
    if(L==='luge'){const i=Math.floor((x*.5+y/K)/74);c=mix(c,i&1?C[1]:C[2],.45)}else if(L==='station'||L==='fort'){const i=Math.floor((x-y*.4)/80);c=mix(c,i&1?C[1]:C[2],.3)}
    else if(L==='golf'){const F=fair[nearest[(y>>2)*((W+3>>2)+1)+(x>>2)]],X=F[2]-F[0],Z=F[3]-F[1],t=Math.max(0,Math.min(1,((x-F[0])*X+(y/K-F[1])*Z)/(X*X+Z*Z))),u=x-F[0]-t*X,o=y/K-F[1]-t*Z,d=Math.sqrt(u*u+o*o)-F[4]*(.85+q*.35);
      if(d<0)c=mix(HUE[3],HUE[6],Math.floor(t*Math.sqrt(X*X+Z*Z)/46)&1);else if(d<11)c=HUE[2];else if(q>.52&&p>.9)c=mix(c,C[3],.6)}
    const v=growth(x,y);
    if(L==='trail'||L==='bridge'){if(v>.55)c=mix(c,C[3],Math.min(.5,(v-.55)*6));if(L==='trail'){const e=hashAt(x>>2,y>>1);if(e>.955)c=mix(c,leaf[(e*1e4|0)%3],.75)}}
    else if(v>.63&&L!=='golf')c=mix(c,C[3],Math.min(.3,(v-.63)*5));
    if(p>.965)c=mix(c,C[4],.45);else if(p<.03)c=mix(c,C[5],.3);
    const b=beach+(q-.5)*70*(beach>50);if(s>-b){let e=mix(sand[0],q>.5?sand[1]:sand[2],Math.min(1,Math.abs(q-.5)*3));if(L==='golf')e=mix(e,[214,150,130],.4);if(L==='trail')e=HUE[5];if(s>-14)e=mix(HUE[7],e,-s/14);if(p>.97)e=mix(e,[190,150,95],.6);c=mix(e,c,step01(b-7,b,-s))}
    return c})
}
function burst(g,x,y,r,c,i){g.save();g.globalCompositeOperation='lighter';g.translate(x,y);const q=g.createRadialGradient(0,0,0,0,0,r*1.25);q.addColorStop(0,c);q.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=.32;g.fillStyle=q;g.fillRect(-r*1.3,-r*1.3,r*2.6,r*2.6);g.globalAlpha=1;
  for(let k=0;k<3;k++){const R=r*[1,.68,.36][k],n=[22,15,8][k];for(let j=0;j<n;j++){const a=j/n*6.283+k*.2+i,X=Math.cos(a)*R,Y=Math.sin(a)*R;line(g,k===1?'#fff2c0':c,2.2,[X*.62,Y*.62],[X*.93,Y*.93+2]);petal(g,X,Y+3,2.8,2.8,k===1?c:'#fff')}}g.restore()}
/* The harbour by night along the top edge: lit towers far away and fireworks over the water */
function harbour(g,rnd){const h=66;const q=g.createLinearGradient(0,-10,0,h);q.addColorStop(0,'#161238');q.addColorStop(1,'#4b3478');g.fillStyle=q;g.fillRect(0,0,W,h);for(let i=0;i<60;i++)petal(g,rnd()*W,rnd()*40,1.3,1.3,'rgba(255,255,255,.7)');
  for(let x=-10;x<W;){const w=22+rnd()*46,t=16+rnd()*34;box(g,['#2a2558','#332a66','#241f4c'][rnd()*3|0],x,h-t,w,t+2);for(let a=x+4;a<x+w-5;a+=7)for(let b=h-t+5;b<h-3;b+=7)if(rnd()<.55)box(g,rnd()<.7?'#ffe09a':'#9fe0ff',a,b,3.4,3.4);x+=w+rnd()*12}
  for(let i=0;i<90;i++){const x=rnd()*W,y=h+6+rnd()*78;line(g,['rgba(255,217,138,.5)','rgba(255,120,170,.45)','rgba(120,220,255,.45)'][i%3],2.2,[x,y],[x+8+rnd()*20,y])}}
/* The cable over everything: from the station out of the map, with its pylon and gondolas */
function cableway(g){const A=[600,362],B=[1240,250],Z=[-40,475],put=(x,y,c)=>{g.save();g.translate(x,y);shade(g,26,118,30,10);line(g,'#dfe4ff',3,[0,0],[0,20]);box(g,'#1a1740',-27,18,54,48,14);box(g,c,-25,20,50,44,12);box(g,'#fff3c4',-19,28,16,17,3);box(g,'#fff3c4',3,28,16,17,3);box(g,'rgba(255,255,255,.45)',-20,22,40,3,2);petal(g,0,16,6,4,'#dfe4ff');glowAt(g,0,40,64,c,.55);g.restore()};
  const [px,py]=[1075,440];shade(g,px+4,py+6,34,11);for(const s of[-1,1])line(g,'#8f9ad8',6,[px+s*22,py+4],[px+s*7,py-150]);for(let i=0;i<5;i++){const u=i/5,v=(i+1)/5,w=t=>22-15*t;line(g,'#6a75b8',3,[px-w(u),py+4-154*u],[px+w(v),py+4-154*v]);line(g,'#6a75b8',3,[px+w(u),py+4-154*u],[px-w(v),py+4-154*v])}box(g,'#c3cbf5',px-30,py-158,60,10,4);petal(g,px,py-164,5,5,'#ff5f6a');glowAt(g,px,py-164,60,'#ff5f6a',.7);
  for(const o of[-26,26])line(g,'rgba(225,230,255,.85)',2.6,[W+40,py-190],[px+o,py-154],[620+o,py-60],[-40,py+30]);
  put(870,py-111,'#ff5f8f');put(1160,py-172,'#ffb02e');put(300,py-10,'#35c0d8')}
function paintIsle(g){
  const rnd=scenic(),n=M.night,L=M.look,put=[],room=roomFor(put),off=M.off||[],far=shoreMap(),wetHere=(x,y,m=0)=>off.some(o=>within(o,x,y/K,m));
  isleGround(g,L,far);if(n)harbour(g,rnd);
  WAY[L](g);
  for(const[k,...r]of M.deck||[]){g.save();g.lineCap='butt';boxed(g,[r]);DECK[k](g);g.restore();if(k==='ropes')bridgeEnds(g,[k,...r])}
  wayMarks(g,[[{station:'rgba(120,85,45,.6)',bridge:'rgba(110,65,30,.6)',luge:'#ffffff',splash:'rgba(35,130,180,.75)',fort:'rgba(85,70,40,.65)',trail:'rgba(80,45,20,.65)',golf:'rgba(130,75,80,.65)',summit:'#ffe09a'}[L],6]]);
  for(const p of M.props||[])if(p[0]!=='wall')put.push([p[1],p[2],{stop:0,stand:80,cannon:66,bunker:170,green:84,bed:58,volley:104,deckview:66,skylift:0,tramcar:80,stage:80,tiles:80}[p[0]]||52]);
  const drop=(k,r,f,free)=>{for(let i=0;i<k*W/1000;i++)for(let q=0;q<50;q++){const x=30+rnd()*(W-60),y=60+rnd()*(MAP.h-90);if(!room(x,y,r)||wetHere(x,y,r+8)||free&&!free(x,y))continue;put.push([x,y,r]);g.save();g.translate(x,y);f(x,y);g.restore();break}};
  const dry=(a,b=1e9)=>(x,y)=>-far(x,y)>a&&-far(x,y)<b,bloom=(c,m=8)=>()=>{const q=c[rnd()*c.length|0];for(let i=0;i<m;i++){const X=(rnd()-.5)*46,Y=(rnd()-.5)*25;petal(g,X,Y+2,5.6,3.4,'rgba(30,60,25,.35)');for(let j=0;j<5;j++)petal(g,X+Math.cos(j*1.257)*3.8,Y+Math.sin(j*1.257)*2.6,2.9,2.1,q);petal(g,X,Y,1.6,1.3,'#b8482f')}},
    tuft=()=>{for(let i=0;i<8;i++){const x=(rnd()-.5)*26,y=(rnd()-.5)*12;line(g,i%2?M.ground[3]:M.ground[4],2.2,[x,y],[x+(rnd()-.5)*7,y-8-rnd()*5])}},
    leaves=(c,m=9)=>()=>{for(let i=0;i<m;i++){g.save();g.translate((rnd()-.5)*52,(rnd()-.5)*28);g.rotate(rnd()*6);petal(g,1,2,8,3.6,'rgba(20,35,20,.3)');petal(g,0,0,8,3.4,c[i%c.length]);line(g,'rgba(70,40,20,.4)',1,[-6,0],[6,0]);g.restore()}},
    pebble=()=>{for(const[x,y,q]of[[-12,2,10],[5,-3,13],[16,6,7]]){petal(g,x+2,y+4,q,q*.6,'rgba(20,35,25,.3)');petal(g,x,y,q,q*.62,'#949b8c');petal(g,x-q*.2,y-q*.16,q*.6,q*.3,'#bcc2b0')}},
    towel=()=>LAY.towel(g,rnd),ring=()=>{const c=LAMPS[rnd()*6|0];petal(g,2,3,17,11,'rgba(20,70,90,.3)');petal(g,0,0,17,11,c);for(let i=0;i<4;i++)petal(g,Math.cos(i*1.57+.5)*12,Math.sin(i*1.57+.5)*7.6,4.6,3,'#fff');petal(g,0,0,7.5,4.6,'rgba(70,160,190,.9)')},
    footpath=()=>PROP.steps(g);
  ({station(){drop(9,20,towel,dry(20,105));drop(6,16,()=>LAY.castle(g),dry(16,100));drop(16,26,bloom(['#ffd447','#ff8ac0','#fff3e0']),dry(125));drop(20,15,tuft,dry(125));drop(5,48,footpath,dry(130));drop(4,34,()=>{g.scale(.8,.8);LAY.bench(g)},dry(125))},
    bridge(){drop(12,26,bloom(['#ff6a5c','#ffb84a','#ff8ac0']),dry(85));drop(24,30,leaves(['#3f8f4a','#57a855','#2f7a42']),dry(80));drop(12,20,towel,dry(14,70));drop(7,8,()=>starfish(g,0,0,9,'#ff8a5c',rnd()*6),dry(8,70));drop(7,22,pebble,dry(70));drop(12,15,tuft,dry(85))},
    luge(){drop(26,26,bloom(['#fff','#ffd447','#ff9fc8']));drop(34,15,tuft);drop(6,22,pebble);drop(7,30,()=>{for(const x of[-20,0,20]){box(g,'rgba(20,40,20,.3)',x-4,2,13,5,2);poly(g,'#ffb02e',[x-7,3],[x-1,-15],[x+1,-15],[x+7,3]);box(g,'#fff',x-3.6,-7,7.2,4)}})},
    splash(){drop(13,20,ring);drop(9,20,towel);drop(16,17,()=>{const c=LAMPS[rnd()*6|0];petal(g,0,0,17,10,'rgba(255,255,255,.55)');petal(g,0,0,13,7.6,'rgba(120,215,240,.75)');petal(g,-4,-2,4,1.8,'#fff')});drop(7,16,()=>{petal(g,3,6,12,6,'rgba(20,70,90,.3)');petal(g,0,0,11.5,11,'#fff');for(let i=0;i<3;i++){g.fillStyle=['#ff5f6a','#ffd447','#2aa7e0'][i];g.beginPath();g.moveTo(0,-2);g.arc(0,0,11.4,i*2.09,i*2.09+1.05);g.fill()}petal(g,-3,-4,3,2.4,'rgba(255,255,255,.7)')})},
    fort(){drop(16,26,bloom(['#fff','#ffd447','#ffb0d0']));drop(26,15,tuft);drop(10,22,pebble);drop(8,30,leaves(['#a8843a','#c9a04a','#7a9a45']));drop(3,40,()=>{box(g,'rgba(30,40,20,.3)',-34,-14,76,36,2);for(let j=0;j<3;j++)for(let i=0;i<4;i++)if(rnd()<.8)box(g,['#c4bca4','#a79f88','#b3ab94'][rnd()*3|0],-36+i*18,-18+j*12,17,11,2)})},
    trail(){drop(40,32,leaves(['#c98a45','#b5663a','#d9b45c','#7a5a30']));drop(26,28,leaves(['#5fae4f','#7cc45c','#3f8f4a']));drop(12,24,pebble);drop(10,24,bloom(['#ffc2e0','#fff0b8','#d9a5ff'],5));drop(16,15,tuft);drop(6,30,()=>{petal(g,0,0,30,16,'#3a6a4f');petal(g,0,1,27,13.5,'#5fa99a');petal(g,-7,-3,10,3,'rgba(255,255,255,.55)')})},
    golf(){drop(18,26,bloom(['#fff3da','#ffb48a','#e6a5d8'],6));drop(26,15,tuft);drop(10,12,()=>{petal(g,2,2,4,2.6,'rgba(20,30,40,.35)');petal(g,0,0,3.8,3.4,'#fff')});drop(6,22,pebble);drop(9,18,()=>{for(const x of[-14,14]){box(g,'#fff',x-2,-12,4,14,1);petal(g,x,-13,5,4.4,'#ff7a5c')}})},
    summit(){drop(15,24,bloom(['#ff8ac0','#ffd447','#9fe0ff'],6));drop(20,30,()=>{const c=LAMPS[rnd()*6|0];glowAt(g,0,0,60,c,.5);petal(g,0,0,10,6.4,'#20264a');petal(g,0,-1,7,4.4,c);petal(g,-1,-2,3,1.6,'#fff')});drop(9,20,()=>{for(let i=0;i<9;i++)box(g,LAMPS[rnd()*6|0],(rnd()-.5)*36,(rnd()-.5)*20,5,2.6,1)})}})[L]();
  /* rubber rings and spouts on the pools, a paddle boat on the lagoon */
  for(const o of off)if(WATER.includes(o[0])&&(L==='splash'||L==='bridge'&&o[0]==='river'))for(let i=0;i<9;i++){const x=o[1]+rnd()*(o[3]-o[1]),y=o[2]+rnd()*(o[4]-o[2]);if(x<20||x>W-20||far(x,y)<22||laneFrom(x,y/K)<56||L==='bridge'&&i%3)continue;g.save();g.translate(x,y);ring();g.restore()}
  if(n)for(const o of off)if(o[0]==='pond'){const x=(o[1]+o[3])/2,y=(o[2]+o[4])/2;glowAt(g,x,y,230,'#5fd0ff',.45);g.save();g.translate(x,y);g.scale(1.5,1.5);PROP.spray(g,rnd);g.restore()}
  const stand=[...(M.buckets||[]).map((p,i)=>[p[1],()=>tipBucket(g,...p,i)]),...(M.props||[]).map(([k,x,y,...q])=>[k==='wall'?y+q[1]:k==='finish'||k==='tiles'?-1:y,()=>{g.save();if(k==='wall'){g.translate(x,y);PROP.wall.call({m:x<W/2?-1:1},g,y,q[0])}else{g.translate(x,y);if(k==='cannon')PROP[k](g,q[0]);else{PROP[k](g,rnd)}}g.restore()}]),
    ...entrances(M).map(([x,y],i)=>[y,()=>{g.save();g.translate(x,y);GATE[(M.craft||[])[i]||'booth'](g);g.restore()}])].sort((a,b)=>a[0]-b[0]);
  for(const s of stand)s[1]();
  const dusk=g=>{const q=g.createLinearGradient(W,0,0,MAP.h);q.addColorStop(0,'rgba(255,170,90,.36)');q.addColorStop(.4,'rgba(255,110,140,.15)');q.addColorStop(1,'rgba(70,40,160,.36)');g.fillStyle=q;g.fillRect(0,0,W,MAP.h);const S=[W*.93,-60];g.save();g.globalCompositeOperation='screen';for(let i=0;i<8;i++){const a=1.5+i*.24;poly(g,'rgba(255,200,120,.09)',S,[S[0]+Math.cos(a)*2600,S[1]+Math.sin(a)*2600],[S[0]+Math.cos(a+.1)*2600,S[1]+Math.sin(a+.1)*2600])}g.restore();glowAt(g,...S,700,'#ffd08a',.8);
    edges(150,44,(x,y,i)=>{if(i%2)return;glowAt(g,x,y,95,'#ffcf7a',.6);box(g,'#4a3a4f',x-2,y-26,4,28,1);petal(g,x,y-28,6,5.4,'#fff0b8')})};
  if(M.dusk){dusk(g);for(const o of POUR){const q=o.c.getContext('2d');q.scale(BG,BG);q.translate(-o.x-PATCH[0],-o.y-PATCH[1]);dusk(q)}}
  if(n){cableway(g);[[130,88,96,'#ff5f9a'],[370,62,70,'#ffd447'],[640,100,112,'#6fe0ff'],[900,58,74,'#b98bff'],[1080,118,92,'#7af0a0'],[245,150,46,'#ff9d4d'],[790,150,44,'#ff6a6a']].forEach((b,i)=>burst(g,...b,i))}
}
/* The mist. Its soft body is painted once a step on a small canvas and drifts; the fountains it comes from bob. */
let fogs=new Map(),fogOf=null,fogNow=null;
const stepOf=i=>{const L=M.mist.bands||M.mist;return L[(i%L.length+L.length)%L.length]};
function fogAt(i){
  if(fogOf!==M){fogOf=M;fogs=new Map();fogNow=null}
  const L=M.mist.bands||M.mist,key=(i%L.length+L.length)%L.length;let f=fogs.get(key);if(f)return f;
  const at=L[key],band=!!M.mist.bands,n=M.night,tone=n?'214,228,255':'250,253,255',rnd=scenic(),Z=.25,E=120,c=document.createElement('canvas');c.width=(W+2*E)*Z;c.height=(MAP.h+2*E)*Z;
  const g=c.getContext('2d');g.scale(Z,Z);g.translate(E,E);
  const soft=(x,y,rx,ry,a)=>{g.save();g.translate(x,y);g.scale(rx,ry);const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,'rgba('+tone+','+a+')');q.addColorStop(.55,'rgba('+tone+','+a*.62+')');q.addColorStop(1,'rgba('+tone+',0)');g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()};
  if(band){const[a,b]=at;for(let x=-80;x<W+140;x+=92)for(let j=0;j<3;j++){const y=a+(b-a)*(.2+j*.3)+(rnd()-.5)*26;soft(x+rnd()*50,y,150+rnd()*70,(b-a)*.27,.3)}}
  else{const[x,y,r]=at;for(let k=0;k<26;k++){const a=k*2.4,d=r*.72*Math.sqrt(k/26);soft(x+Math.cos(a)*d,y+Math.sin(a)*d*K,r*.42+rnd()*r*.16,(r*.42)*.62,.34)}}
  const jets=band?Array.from({length:Math.ceil(W/210)},(_,k)=>[105+k*210+(k%2?22:-22),at[0]+(at[1]-at[0])*(k%2?.82:.42)]):[0,1,2,3,4].map(k=>[at[0]+Math.cos(k*1.257+.4)*at[2]*.5,at[1]+Math.sin(k*1.257+.4)*at[2]*.5*K]);
  fogs.set(key,f={c,E,jets});return f
}
function mist(g,i=0,t=0){
  if(!M.mist)return;fogAt(i);if(!fogNow||fogNow.i!==i)fogNow={i,was:fogNow?fogNow.i:null,t};
  const k=Math.min(1,(t-fogNow.t)/1400),put=(j,a)=>{if(a<=0)return;const f=fogAt(j),dx=Math.sin(t/2600)*14,dy=Math.cos(t/3300)*5;g.globalAlpha=a;g.drawImage(f.c,-f.E+dx,-f.E+dy,W+2*f.E,MAP.h+2*f.E)};
  if(fogNow.was===null)put(i,1);else{put(fogNow.was,1-k);put(i,k)}
  g.globalAlpha=fogNow.was===null?1:k;g.lineCap='round';
  const J=fogAt(i).jets;for(const[c,w,o]of[['rgba(70,150,195,.5)',5,1],['rgba(255,255,255,.95)',2.6,0]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();J.forEach(([x,y],n)=>{const h=1+.1*Math.sin(t/230+n*2);g.moveTo(x,y+o);g.lineTo(x,y-34*h+o);for(const s of[-1,1]){g.moveTo(x,y+o);g.quadraticCurveTo(x+s*8,y-42*h+o,x+s*17,y-10+o);g.moveTo(x,y+o);g.quadraticCurveTo(x+s*15,y-32*h+o,x+s*30,y+2+o)}});g.stroke()}
  g.fillStyle='rgba(255,255,255,.95)';g.beginPath();J.forEach(([x,y],n)=>{for(let q=0;q<6;q++){const u=(t/1100+q/6+n*.13)%1,s=q%2?1:-1,X=x+s*u*(16+q*4),Y=y-26-Math.sin(u*2.6)*18+u*30;g.moveTo(X+2,Y);g.arc(X,Y,2,0,7)}});g.fill();g.globalAlpha=1;g.lineCap='butt'
}
/* The outline of where the mist drifts next, on the ground */
function mistNext(g,i){
  if(!M.mist)return;const to=stepOf(i+1);g.save();g.setLineDash([4,14]);g.lineCap='round';for(const[c,w]of[['rgba(40,60,80,.35)',7],['rgba(255,255,255,.95)',4]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();if(M.mist.bands){for(const y of to){g.moveTo(0,y);for(let x=0;x<=W;x+=12)g.lineTo(x,y+Math.sin(x/62)*7)}}else g.ellipse(to[0],to[1],to[2],to[2]*K,0,0,7);g.stroke()}g.restore()
}
return{reef:paintReef,isle:paintIsle,mist,mistNext,bleached,water,tipping,splash,pours:POUR,props:PROP,craft:CRAFT,coral:coralPiece,corals:CORALS,fish:reefFish}})();   // the last five also for the Park
