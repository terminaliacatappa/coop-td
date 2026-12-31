/* The hub's ground, from the park in Rootbound After (ketapang.js, shore.js and park.js there). Catappa's places stand on it. */
// Terminalia catappa. A deterministic 3D branching model rendered into a
// pixel buffer. Units are relative to the full-grown tree's crown radius.
(()=>{
'use strict';
const tau=2*Math.PI,{cos,sin,floor,min,max}=Math;
function random(seed){
 return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
}
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const scale=(a,t)=>[a[0]*t,a[1]*t,a[2]*t];
const polar=(r,a,y)=>[r*cos(a),y,r*sin(a)];
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const unit=v=>scale(v,1/(Math.hypot(...v)||1));
const bark=[0x231e2a,0x352832,0x453636,0x58443c,0x765646,0x90705a,0xad9067,0xd6ad74,0xffdb90];
const green=[0x0c2330,0x123333,0x164336,0x21573b,0x366e3c,0x548b3b,0x82a53e,0xb5c954,0xe1de77];
const red=[0x362233,0x512633,0x742e32,0x9c3d31,0xb9532c,0xd76932,0xec8737,0xffb64e,0xffda76];
function render(ctx,x,y,s,sky=false,angle=0){
 const W=ctx.canvas.width,H=ctx.canvas.height;
 const pixels=ctx.getImageData(0,0,W,H),rgba=pixels.data;
 const depth=new Float32Array(W*H).fill(-Infinity);
 const rand=random(sky?571:1957),jitter=v=>(rand()-.5)*v;
 const pitch=sky?.085:.125;
 const project=([a,b,c])=>{
   const u=a*cos(angle)-c*sin(angle),z=c*cos(angle)+a*sin(angle);
   return [x+u*s,y+(z*pitch-b)*s,z+b*pitch]
 };
 function triangle(A,B,C,palette,tone){
   const [x0,y0,z0]=project(A),[x1,y1,z1]=project(B),[x2,y2,z2]=project(C);
   const dx=x1-x0,dy=y1-y0,ex=x2-x0,ey=y2-y0,det=dx*ey-dy*ex;
   if(Math.abs(det)<.00001)return;
   const tint=palette[max(0,min(8,floor(tone)))];
   const xmax=min(W-1,max(x0,x1,x2)),ymax=min(H-1,max(y0,y1,y2));
   for(let j=max(0,Math.ceil(min(y0,y1,y2)));j<=ymax;j++){
     for(let i=max(0,Math.ceil(min(x0,x1,x2)));i<=xmax;i++){
       const u=((i-x0)*ey-(j-y0)*ex)/det,v=(dx*(j-y0)-dy*(i-x0))/det;
       if(u<0||v<0||u+v>1)continue;
       const z=z0+(z1-z0)*u+(z2-z0)*v,k=j*W+i;
       if(z<depth[k])continue;
       depth[k]=z;rgba[4*k]=tint>>16;rgba[4*k+1]=(tint>>8)&255;rgba[4*k+2]=tint&255;rgba[4*k+3]=255
     }
   }
 }
 // Connect fluted cross sections with tapered, faceted wood.
 function branch(points,radii,n=7){
   let prev,side;
   for(let i=0;i<points.length;i++){
     const a=points[i],tangent=unit(add(points[min(i+1,points.length-1)],scale(points[max(0,i-1)],-1)));
     const up=unit(cross(tangent,side||[.31,.12,1]));
     side=unit(cross(up,tangent));
     const ring=[];
     for(let k=0;k<n;k++){
       const theta=k*tau/n,normal=add(scale(side,cos(theta)),scale(up,sin(theta)));
       const r=radii[i]*(1+jitter(.13)+(n>9&&k%2?.09:0));
       ring.push({v:add(a,scale(normal,r)),l:3.5+normal[0]*2.4+normal[1]*2+normal[2]*.45+jitter(1.1)+(n>9&&k%2?-1:0)})
     }
     if(prev)for(let k=0;k<n;k++){
       const h=(k+1)%n;
       triangle(prev[k].v,ring[k].v,prev[h].v,bark,prev[k].l);
       triangle(prev[h].v,ring[k].v,ring[h].v,bark,ring[k].l)
     }
     prev=ring
   }
 }
 branch([[0,-1,0],[0,8,0],[-1,23,0],[0,49,0],[1,77,0],[0,108,0],[-1,139,0],[0,171,0]],[14,10,8.7,7.8,6.8,5.3,4,2],23);
 function root(p,a,len,r,gen){
   const line=[p],rs=[r];
   for(let i=1;i<=6;i++){
     a+=jitter(.61);
     const down=sky?(-.15-i*.072+jitter(.45)):(gen?-.32:-.12)*i;
     p=add(p,polar(len/6,a,sky?len/6*down:down));
     if(!sky)p[1]=max(-1,p[1]);
     line.push(p);rs.push(r*(1-i*.15));
     if(gen<3&&(i===2||i===4||i===5))root(p,a+(i%2?1:-1)*(.4+rand()*.7),len*(.35+rand()*.42),r*.42,gen+1)
   }
   branch(line,rs,6)
 }
 for(let i=0;i<15;i++){
   const a=tau*i/15+jitter(.21);
   const len=sky?52+rand()*27:29+rand()*28;
   const p=polar(14,a,sky?-3:1);
   branch([polar(5,a,15+rand()*14),polar(8,a,7),p,polar(22,a,sky?-5:0)],[2,5,5,2]);
   root(p,a,len,5,0)
 }
 // Broad, obovate leaves are narrow at the petiole and widest near
 // their rounded outer end. Cluster them on terminal shoots only.
 function spray(p,angle,light){
   for(let i=0;i<12;i++){
     const a=angle+2.4*i,span=8+rand()*5;
     const tilt=i*.108-.24+jitter(.32),width=span*(.23+rand()*.11);
     const palette=rand()<.054?red:green;
     const tone=light+tilt*2+cos(a)*1.25+jitter(2.8);
     const axis=polar(span*cos(tilt),a,span*sin(tilt));
     const side=polar(width,a+Math.PI/2,jitter(width*.65));
     const vein=add(add(p,scale(axis,.63)),[0,1.6,0]);
     const end=add(p,axis);
     for(const sign of [-1,1]){
       const rim=(t,b)=>add(add(p,scale(axis,t)),scale(side,b*sign));
       const v=rim(.61,1),w=rim(.89,.78),shade=tone+sign*.85;
       triangle(p,v,vein,palette,shade-1);
       triangle(vein,v,w,palette,shade);
       triangle(vein,w,end,palette,shade+.7)
     }
   }
 }
 // Independent whorls. Slender laterals fork out in the horizontal
 // plane, with a slight lift at the terminal shoots.
 const widths=[115,105,88,69,40];
 widths.forEach((radius,level)=>{
   const height=42+level*30.5,phase=level*2.4;
   const count=level===4?7:10;
   for(let i=0;i<count;i++){
     const a=phase+i*tau/count+jitter(.23),r=radius*(.83+.22*rand());
     const base=[0,height+jitter(3),0];
     const limb=(f,da,h)=>add(base,polar(r*f,a+da,h));
     const mid=limb(.35,jitter(.16),7),elbow=limb(.73,jitter(.13),10+jitter(4));
     branch([base,limb(.12,0,4),mid,elbow,limb(.96,0,13)],[5-level*.6,4-level*.53,3-level*.4,1.9,.6]);
     for(let j=0;j<8;j++){
       const f=.42+j*.082+jitter(.1),da=(j%2?1:-1)*(.10+rand()*.27);
       const start=j<5?mid:elbow;
       const fork=limb(f,da*.7,11+jitter(4));
       const tip=limb(f+.055,da,15+jitter(5));
       branch([start,fork,tip],[1.6,1,.27],4);
       spray(tip,a+rand()*3,3.4+level*.22+cos(a)*.72+jitter(1.65))
     }
   }
   for(let i=0;i<10;i++)spray(polar(radius*rand()*.32,i,height+16+jitter(5)),i,4.6)
 });
 ctx.putImageData(pixels,0,0)
}
window.drawKetapang=render;
// The sky is a separate layer. Cache the raster instead of rendering the
// tree's triangles at display frequency on phones.
})();
(()=>{
const drawKetapang=window.drawKetapang;
// Coastal planting, drawn once into the park's native 500 px background.
// NParks Flora & Fauna Web records 5242, 2431 and 1431.
function plantShore(c) {
  // Batch individual pixels into one upload, including the tree beneath.
  const frame=c.getImageData(0,0,500,500), data=frame.data;
  const colors=new Map();
  let seed = 50723;
  const rand = n => ((seed = seed * 16807 % 2147483647) % n);
  const dot = (x,y,color,w=1,h=1) => {
    x=Math.round(x); y=Math.round(y);
    if (!colors.has(color)) colors.set(color,parseInt(color.slice(1),16));
    const rgb=colors.get(color);
    for(let j=Math.max(y,0);j<y+h&&j<500;j++) {
      for(let i=Math.max(x,0);i<x+w&&i<500;i++) {
        const k=4*(500*j+i);
        data[k]=rgb>>16;
        data[k+1]=(rgb>>8)&255;
        data[k+2]=rgb&255;
        data[k+3]=255;
      }
    }
  };
  function line(x,y,X,Y,color,w=1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y))));
    for(let i=0;i<=n;i++) dot(x+(X-x)*i/n,y+(Y-y)*i/n,color,w,w);
  }
  const ink='#0e3525';
  const greens = ['#092e24','#13452b','#22572c','#346631','#498433','#699936','#97b83e','#c3d45c','#e0e880'];
  // Pandanus tectorius. Banded trunk on prop roots, long folded leaf blades,
  // a single pendant multiple fruit made up of orange drupes.
  function pandan(x,y,s) {
    for(let i=0;i<24;i++) dot(x+rand(48)-29,y+rand(7)-4,'#163f29',10+rand(14));
    for(const dx of [-20,12,4,-12,22,-4]) {
      const X=x+dx*s,Y=y-rand(8),joint=X-dx*.28;
      for(const [d,col,width] of [[-2,ink,5],[-1,'#664638',3],[0,'#ae7544',1],[1,'#f3bd62',1]]) {
        line(x+d,y-31*s,joint+d,y-16*s,col,width);
        line(joint+d,y-16*s,X+d,Y,col,width);
      }
      dot(joint-1,y-15*s,'#56342b',4);
    }
    for(let i=0;i<38*s;i++) {
      const X=x-4+Math.floor(i/7),Y=y-18*s-i;
      dot(X,Y,ink,11); dot(X+2,Y,i%4?'#785239':'#3e3330',8);
      dot(X+7,Y,i%4?'#be8848':'#664535',2);
    }
    function blade(dx,dy,bow,w,light) {
      const length=Math.ceil((Math.abs(dx)+Math.abs(dy)+bow)*s*1.5);
      for(let j=0;j<=length;j++) {
        const t=j/length, X=x+4+s*dx*t, Y=y+s*(-52+dy*t-4*bow*t*(1-t));
        const angle=Math.atan2(dy+4*bow*(2*t-1),dx);
        const r=Math.max(0,Math.round(w*s*(1-t*t)));
        const b=Math.min(6,light+Math.floor(3*Math.sin(t*Math.PI))-(t<.2?1:0));
        for(let k=-r;k<=r;k++) {
          const f=dx<0?-k:k;
          const col=Math.abs(k)===r?ink:greens[Math.max(0,b+(f===1?2:f>0?1:-1))];
          dot(X-k*Math.sin(angle),Y+k*Math.cos(angle),col);
        }
        if(j%8===1&&r>1) dot(X-(r+1)*Math.sin(angle),Y+(r+1)*Math.cos(angle),greens[b]);
      }
    }
    for(const [dx,dy,b] of [[-34,-22,7],[17,-35,4],[-8,-35,2],[37,-18,9],[-43,5,14],[43,3,14],[-34,26,17],[37,26,20],[-24,32,15],[20,32,18]]) blade(dx,dy,b,3,rand(2)+1);
    const fx=x+16*s,fy=y-29*s;
    line(x+6,y-51*s,fx,fy,ink,3);
    for(let j=0;j<5;j++) for(let i=0;i<4;i++) {
      if((i===0||i===3)&&(j===0||j===4)) continue;
      const X=fx+i*3-6+j%2,Y=fy+j*3-6;
      dot(X-1,Y-1,'#442120',5,5); dot(X,Y,'#ae3319',3,3);
      dot(X,Y,j<3?'#f5901e':'#e55718',3,2);dot(X+1,Y,'#ffe05b');
    }
    for(const [dx,dy,b] of [[-40,16,17],[39,14,20],[-28,30,13],[31,22,17],[-13,28,7],[6,23,5]]) blade(dx,dy,b,3,rand(2)+2);
  }
  // Scaevola taccada. Clusters of broad, fleshy, obovate leaves.
  function lettuce(x,y,r) {
    const shoots=[];
    for(let j=0;j<r;j++) {
      const dx=rand(2*r)-r;
      shoots.push([x+dx,y-rand(r)-Math.sqrt(r*r-dx*dx)*.65]);
      line(x,y,x+dx,y-r*.7,'#0e3023',3);
    }
    shoots.sort((a,b)=>a[1]-b[1]);
    for(const [X,Y] of shoots) {
      for(let i=0;i<7;i++) {
        const a=i*.9+rand(4)*.13,dx=Math.cos(a),dy=Math.sin(a);
        const l=8+rand(7), light=Math.min(6,rand(3)+2+(dy<0?2:0));
        for(let k=0;k<=l;k+=.5) {
          const t=k/l,w=Math.round(l*.29*Math.sqrt(1-(2*t*t-1)**2));
          for(let h=-w;h<=w;h++) {
            const b=light+(h===0?1:h<0?0:-1)-(t<.4?1:0)+(t>.79?1:0);
            dot(X+k*dx-h*dy,Y+k*dy+h*dx,Math.abs(h)===w?ink:greens[b]);
          }
        }
      }
      if(rand(3)===0) {
        for(let i=0;i<5;i++) {
          const a=i*.69+.2;
          line(X,Y,X+4*Math.cos(a),Y+4*Math.sin(a),'#fffde2');
        }
        dot(X,Y,'#ffc954',2);
      } else if(rand(5)===0) {
        for(const d of [0,3]) {
          dot(X+d,Y+d/2,'#b8c785',3,3); dot(X+d,Y+d/2,'#fffde2',2,2);
        }
      }
    }
  }
  // Ipomoea pes-caprae. Separate runners rooting at nodes, deeply notched
  // leaves, and magenta throats set back from the pink corolla rim.
  function vine(x,y,dir,n) {
    const flowers=[];
    for(let i=0;i<n;i++) {
      const X=x+dir*(6+rand(5)),Y=y+rand(9)-4;
      line(x,y,X,Y,ink,2); line(x,y,X,Y,'#a1a43c');
      x=X; y=Y;
      const side=i%2?1:-1;
      const u=x+rand(7)-3,v=y+side*(3+rand(5));
      line(x,y,u,v,'#3c6e30',2);
      const tone=2+rand(3);
      for(let j=0;j<9;j++) {
        const w=[1,3,4,5,5,5,5,4,3][j];
        for(let h=-w;h<=w;h++) {
          if(j>5&&Math.abs(h)<j-5) continue;
          const edge=Math.abs(h)===w||j===8;
          dot(u+h+j*.3,v+side*j,edge?ink:greens[tone+(h===0||h===w-1?2:h<0?1:0)]);
        }
      }
      if(i%4===1||rand(8)===1) flowers.push([x,y-7]);
    }
    for(const [X,Y] of flowers) {
      line(X,Y,X-1,Y+6,'#893654',3);
      for(let j=-4;j<=4;j++) for(let h=-5;h<=5;h++) {
        const r=h*h+j*j*1.35;
        if(r>26) continue;
        dot(X+h,Y+j,r>19?'#ffb5d3':r<4?'#661546':r<10?'#bb297b':(h===0||Math.abs(h)===Math.abs(j))?'#ff99d1':'#f360b3');
      }
      dot(X,Y+1,'#ffe29e');
    }
  }

  lettuce(8,220,17);lettuce(487,233,21);
  vine(-9,279,1,4); vine(509,305,-1,3);
  lettuce(-3,344,16);lettuce(505,360,17);
  pandan(484,398,.78);
  lettuce(17,418,29); lettuce(489,445,32);
  lettuce(380,488,19); lettuce(426,480,33);
  pandan(53,465,1);
  lettuce(10,502,28); lettuce(482,510,42);
  vine(156,481,-1,12); vine(86,495,1,9);
  vine(431,503,-1,11); vine(510,255,-1,5);
  // Cascades of small heart-shaped foliage drape over the old stone.
  function cascade(x,y,w) {
    for(let a=0;a<w;a+=2) {
      let u=x+a;
      const length=rand(7)+2+Math.round(6*Math.sin(a*.24));
      for(let j=0;j<length;j++) {
        const v=y+j*2+rand(2);
        const b=Math.max(1,3+rand(3)-Math.floor(j/4));
        u+=rand(3)-1;
        dot(u-1,v,ink,5,4); dot(u,v+3,ink,3,2);
        dot(u,v,greens[b],3,3);dot(u+1,v+3,greens[b-1]);
        dot(u+1,v,greens[b+2],2);
      }
    }
  }
  cascade(0,97,48);cascade(71,103,17);cascade(104,106,23);
  cascade(92,428,13);cascade(126,446,14);
  c.putImageData(frame,0,0);
};
const size=500, tree={x:249,y:211}, spawn={x:249,y:305};
const image=document.createElement('canvas');
/* Where each place stands, its footprint, how tall it is and which building it gets. The page says which of them are open: see SPOTS in src/hub.js. */
const PLOTS={
  fight:{x:240,y:447,rx:14,ry:7,height:58},
  team:{x:150,y:326,rx:34,ry:13,height:62},
  reserve:{x:80,y:264,rx:34,ry:12,height:54},
  pods:{x:178,y:243,rx:19,ry:9,height:50},
  lures:{x:325,y:245,rx:31,ry:12,height:52},
  park:{x:424,y:243,rx:27,ry:8,height:56},
  errands:{x:93,y:386,rx:19,ry:10,height:68},
  modify:{x:404,y:310,rx:31,ry:12,height:52},
  guide:{x:312,y:398,rx:20,ry:9,height:46},
  hunt:{x:390,y:374,rx:24,ry:9,height:52},
  account:{x:113,y:219,rx:10,ry:6,height:32},
  pin:{x:170,y:396,rx:12,ry:6,height:40}
};
let stations=[];
function open(ids){stations=ids.filter(id=>PLOTS[id]).map(id=>({id,...PLOTS[id]}));return stations}
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),round=Math.round;
// The old sea wall narrows towards the trail. Constrain long frames in short
// steps and slide along rounded station bases instead of catching on corners.
function move(x,y,dx,dy){
  const distance=Math.hypot(dx,dy),steps=Math.max(1,Math.ceil(distance/4));
  for(let n=0;n<steps;n++){
    const px=x,py=y;
    y=clamp(y+dy/steps,206,457);
    const left=Math.max(32,73-(y-206),32+(y-320)*.46,76+(y-416)*2);
    const right=Math.min(468,435+(y-206)*.9,467-(y-300)*.35,408-(y-388)*1.15);
    x=clamp(x+dx/steps,left,right);
    y=Math.max(y,209-Math.abs(x-249)*.44,206+(x-320)*.115);
    const slide=Math.hypot(x-px,y-py);
    if(distance>0&&slide>distance/steps){
      x=px+(x-px)*distance/(slide*steps);
      y=py+(y-py)*distance/(slide*steps);
    }
    for(const s of stations){
      const u=(x-s.x)/s.rx,v=(y-s.y+6)/s.ry;
      if(u*u+v*v<1){
        // Project onto the tangent at the previous approach angle.
        const a=(px-s.x)/s.rx,b=(py-s.y+6)/s.ry;
        const r=Math.hypot(a,b),nx=a/s.rx,ny=b/s.ry;
        if(!r){y=s.y-6+s.ry;continue}
        const correction=(r-a*u-b*v)/(nx*nx+ny*ny);
        x+=correction*nx;y+=correction*ny;
      }
    }
  }
  return {x,y};
}
function dot(c,x,y,w,h,color){
  c.fillStyle=color;
  c.fillRect(round(x),round(y),w,h);
}
// Exposed water between the old jetty piles, then the swell by the beach.
const ripples=[
  [319,166,347,169],[377,178,384,185],[407,173,411,182],
  [426,168,432,184],[444,166,450,183],[471,166,498,185],
  [375,186,498,188],[397,188,498,191],[423,192,498,195],[460,196,488,199]
];
function sea(c,t){
  for(let i=0;i<80;i++){
    const [x0,y0,x1,y1]=ripples[i%ripples.length];
    const y=y0+i*13%(y1-y0+1);
    const x=round(x0+(x1-x0-4)*(.5+.46*Math.sin(i*47)+Math.sin(t*1.4+i)*.04));
    const glint=Math.sin(i*4+t*(1.6+i%3));
    if(glint>0)dot(c,x,y,1+i%6,1,glint>.72?'#fffed6':'#d6ffe596');
    if(glint>.96)dot(c,x+1,y-1,1,3,'#fffdd5');
  }
  for(let i=0;i<36;i++){
    const x=389+i*3;
    const a=t*1.5+i*.18;
    const y=round(192+(x-389)*.08+Math.sin(a));
    if(Math.cos(i*7+a)>.12)dot(c,x,y,3,1,'#ffffd3b0');
  }
}
function breeze(c,t){
  // Shed leaves turn copper and crimson, then roll and settle at the roots.
  for(let i=0;i<7;i++){
    const p=(t/(14+i%4)+i*.413)%1;
    if(p>.8)continue;
    const u=p/.8,a=u*17+i*33;
    const x=round(57+i*54+u*47+Math.cos(a)*12),y=round(54+i%3*8+u*(157+i*16)+Math.sin(a)*2);
    const w=round(Math.abs(Math.cos(a))*3),dy=Math.sign(Math.sin(a));
    c.globalAlpha=Math.min(1,(1-u)*8,u*9);
    dot(c,x-2,y,4,1,'#783525');
    dot(c,x-1,y-dy,w+1,1,i%2?'#ca481d':'#da8124');
    dot(c,x,y-dy*2,w,1,i%2?'#ff993a':'#ffd958');
    dot(c,x-3,y+dy,1,1,'#8c5833');
  }
  for(let i=0;i<24;i++){
    const x=55+i*47%400+Math.sin(t*.45+i*3)*7;
    const y=178+i*97%208+Math.cos(t*.9+i)*5;
    c.globalAlpha=Math.max(0,Math.sin(t*1.67+i*1.2))*.8;
    dot(c,x,y,i%2+1,1,'#fffcc0');
  }
  c.globalAlpha=1;
}
// Pairs of grass yellows and pale blues over sunny clearings.
function butterflies(c,t){
  for(const [cx,cy,k] of [[67,246,1],[74,249,2],[323,319,3],[149,398,4],[421,287,5]]){
    const a=t*(.84+.07*k)+k*17;
    const x=round(cx+15*Math.cos(a)+4*Math.sin(3*a));
    const y=round(cy+6*Math.sin(a*2)+3*Math.cos(a*5));
    const span=round(1.25+Math.sin(13*a));
    dot(c,x-2,cy+16,4,1,'#24322550');
    dot(c,x,y,1,2,'#352439');
    if(!span)continue;
    for(const dx of [-1,1]){
      const u=x+(dx<0?-span:1);
      dot(c,u,y-2,span,2,'#2a323d');
      dot(c,u,y-1,span,2,k%3?'#ffcc39':'#66daed');
      dot(c,x+dx,y-1,1,1,'#fffad1');
    }
  }
}
const cache=new Map();
function building(c,s){
  const key=s.id;
  if(!cache.has(key)){
    const tile=document.createElement('canvas');
    tile.width=100;tile.height=96;
    const g=tile.getContext('2d');
    g.translate(50,76);
    paint(g,s.id);
    cache.set(key,tile);
  }
  c.drawImage(cache.get(key),s.x-50,s.y-76);
}
function draw(c,cameraX,cameraY,w,h,time,actors=[]){
  const left=clamp(round(cameraX),0,Math.max(0,size-w));
  const top=clamp(round(cameraY),0,Math.max(0,size-h));
  c.save();
  c.imageSmoothingEnabled=false;
  c.translate(-left,-top);
  c.drawImage(image,0,0);
  if(top<207&&left+w>315)sea(c,time);
  butterflies(c,time);
  const scene=[...stations,...actors];
  scene.sort((a,b)=>a.y-b.y);
  for(const item of scene){
    if(item.draw){
      c.save();
      c.translate(left,top);
      item.draw(c,round(item.x)-left,round(item.y)-top);
      c.restore();
    }
    else if(item.x+50>=left&&item.x-50<=left+w&&item.y+20>=top&&item.y-76<=top+h){
      // Keep actors visible as they pass behind a roof.
      const roof=item.height;
      const hidden=actors.some(a=>a.y<item.y&&a.y>item.y-roof&&Math.abs(a.x-item.x)<item.rx+6);
      if(hidden)c.globalAlpha=.44;
      building(c,item);
      if(hidden)c.globalAlpha=1;
    }
  }
  breeze(c,time);
  c.restore();
}
function scenery(c){
  // All scenery is painted once in map space, in a fixed order from sea to shore.
  let seed=175;
  const rand=n=>Math.floor(((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*n);
  const pick=colors=>colors[rand(colors.length)];
  const rect=(x,y,w,h,color)=>dot(c,x,y,round(w),round(h),color);
  function oval(x,y,rx,ry,color){
    for(let i=-ry;i<=ry;i++){
      const w=round(rx*Math.sqrt(1-(i/(ry+.13))**2));
      rect(x-w,y+i,w*2+1,1,color);
    }
  }
  function line(x,y,u,v,color,w=1){
    const n=Math.max(Math.abs(x-u),Math.abs(y-v),1);
    for(let i=0;i<=n;i++)rect(x+(u-x)*i/n,y+(v-y)*i/n,w,w,color);
  }
  const sky=['#55aec3','#60b8c9','#72c4cd','#82d2d1','#99dcd5','#b4e8d6','#c9ecd4','#dfefd0','#f0f1c9'];
  for(let i=0;i<sky.length;i++){
    rect(0,i*19,500,19,sky[i]);
    if(i)for(let y=-3;y<=3;y++)for(let x=0;x<500;x+=3){
      if((x*37+y*73+500)%11<5-y)rect(x,i*19+y,3,1,sky[i-1]);
    }
  }
  // Broken banks of cumulus beneath the marine haze.
  for(const [x,y,r] of [[32,54,52],[118,111,69],[349,77,59],[464,48,63],[448,113,86]]){
    for(let i=0;i<30;i++){
      const a=rand(2*r)-r,b=rand(17)+3,h=round(b*(1-Math.abs(a)/r)*1.2)+2;
      oval(x+a,y-h,b+4,h,'#fff6cf');
      oval(x+a-4,y-h+3,b+2,h,'#dceede');
      oval(x+a-7,y-h+6,b+1,h,'#ceebdc');
    }
    for(let i=0;i<20;i++)rect(x+rand(2*r)-r,y+rand(6),rand(34)+4,1,'#c9e7d3');
  }
  for(const [x,y] of [[365,55],[375,49],[387,52],[96,84],[115,77]]){
    line(x-3,y-1,x,y+1,'#46747c');line(x,y+1,x+3,y-1,'#46747c');
  }
  function tower(x,y,w,col,lit,glass){
    rect(x,y,w,164-y,col);rect(x+w-4,y,4,164-y,lit);rect(x,y,w,1,lit);
    for(let j=y+3;j<163;j+=4)for(let i=x+1;i<x+w-4;i+=3){
      if(rand(6))rect(i,j,2,2,rand(7)?glass:lit);
    }
    if(rand(2))rect(x+2,y-3,5,3,col);
  }
  for(let i=0;i<48;i++)tower(rand(498),118+rand(35),8+rand(14),'#95ccc0','#c2e0c0','#84bfbb');
  for(let i=0;i<23;i++)tower(rand(380),126+rand(31),11+rand(13),'#639f99','#9cc8ac','#548f91');
  // The three towers and the weathered cantilever of the old waterfront.
  for(let i=0;i<3;i++){
    const x=403+i*27,y=108-i*3;
    tower(x,y,14,'#649e97','#9ec6a6','#538f8a');
    for(let j=0;j<53;j++){
      const dx=round((j/53)**2*7);
      rect(x-dx-2,y+j,4,1,'#74aca0');
      rect(x-dx-2,y+j,1,1,'#548b86');
    }
  }
  for(let i=0;i<94;i++){
    const y=round(105-.11*i),h=Math.min(6,1+i,94-i);
    rect(392+i,y,1,h,'#507e78');rect(392+i,y,1,h-2,'#6e9d85');rect(392+i,y,1,1,'#c2d399');
    if(!rand(4))rect(392+i,y+3,1,rand(8),'#547c65');
  }
  // Successive silhouettes along the opposite bank.
  for(let j=0;j<3;j++){
    for(let i=0;i<134;i++){
      const x=rand(500),y=153+j*4+round(Math.sin(x*.04+j)*3);
      oval(x,y,rand(14)+5,rand(6)+4,['#76b59b','#579887','#397c75'][j]);
    }
  }
  rect(0,163,500,48,'#439e9a');
  for(let i=0;i<3200;i++){
    const x=rand(387)+115,y=163+rand(44);
    rect(x,y,rand(10)+1,1,pick(['#337d81','#56b6a8','#68c8b7','#a0dbbf','#70cbb2']));
  }
  rect(114,163,386,1,'#cdf2cf');
  // Ruined concrete jetty. The far piles have lost their deck.
  for(const x of [336,360,389,414,435,454,464]){
    const y=x>444?171:round(178-(x-330)*.14);
    const w=x<400?11:7;
    rect(x,y,w,186-y,'#2d5155');rect(x+2,y,w-3,183-y,'#5c796e');rect(x+w-2,y,2,181-y,'#a8a77b');
    rect(x,y,w,2,'#ccb989');
    for(let i=0;i<5;i++)rect(x-rand(4),185+rand(6),w,1,i%2?'#215a6266':'#c6ecd390');
  }
  for(let x=315;x<444;x++){
    const y=round(179-(x-315)*.167);
    rect(x,y,1,7,'#314b47');rect(x,y,1,5,pick(['#837d58','#807e58','#66694e']));
    rect(x,y,1,2,'#e3cb90');
    if(rand(15)===1)rect(x,y+1,1,rand(9),'#344e39');
  }
  // Low tide and wet sand.
  for(let x=300;x<500;x++){
    const y=round(182+(x-300)*.10+2*Math.sin(.06*x));
    rect(x,y,1,40,'#d5bd84');rect(x,y,1,3,'#f3dc98');rect(x,y-1,1,rand(3)+1,'#f8f0c8');
    rect(x,y+rand(7)+4,1,1,'#987b54');
  }
  const fieldTop=x=>round(181+Math.max(0,x-227)*.125+Math.sin(x*.053)*2+Math.sin(x*.15));
  // Three scales of value noise, stretched along the plane of the grass.
  seed=876;
  const noise=Float32Array.from({length:16384},()=>rand(1000)/500-1);
  function field(x,y){
    const a=Math.floor(x),b=Math.floor(y),k=(a+128*b)&16383;
    x-=a;y-=b;
    return (noise[k]*(1-x)+noise[(k+1)&16383]*x)*(1-y)+(noise[(k+128)&16383]*(1-x)+noise[(k+129)&16383]*x)*y;
  }
  const greens=['#1c4437','#26553c','#2f673f','#427940','#528643','#64963d','#7fa642','#98b746','#acc64d','#c1d063'];
  const turf=c.getImageData(0,175,500,325);
  const palette=greens.map(v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)));
  for(let x=0;x<500;x++){
    for(let y=fieldTop(x)+rand(3);y<500;y++){
      const shade=4.5*Math.max(0,1-((x-224)/161)**2-((y-200)/54)**2);
      const edge=Math.max(0,Math.abs(x-250)-152)*.023+Math.max(0,y-411)*.02;
      const d=6.15+field(x/60,y/32)*2.7+field(x/22,y/9)*1.5+field(x/6,y/4)*1.2+rand(90)/55-shade-edge;
      const rgb=palette[clamp(Math.floor(d),0,9)],k=((y-175)*500+x)*4;
      turf.data[k]=rgb[0];turf.data[k+1]=rgb[1];turf.data[k+2]=rgb[2];turf.data[k+3]=255;
    }
  }
  c.putImageData(turf,0,175);
  for(let i=0;i<5800;i++){
    const x=rand(500),y=rand(315)+185;
    if(y>fieldTop(x)+2)rect(x,y,rand(4)+1,1,i%3?'#173e2d32':'#ffe97954');
  }
  const stone=['#8b8568','#999472','#a69e7d','#afa77d','#8f9472'];
  function flag(x,y,r,b){
    const col=pick(stone);
    oval(x-1,y+2,r+1,b,'#434f39');
    oval(x,y+1,r,b,'#686449');oval(x,y,r,b,col);
    rect(x-r+2,y-b+1,r+rand(4),1,'#cec291');
    rect(x+rand(r)-2,y,rand(4)+1,1,'#736f5559');
    if(!rand(7))line(x-2,y-b,x+2,y,'#5f644c');
  }
  // Irregular, partly grassed-over paths converge on the old mosaic.
  function path(points,n){
    for(let j=1;j<points.length;j++){
      const [x,y]=points[j-1],[u,v]=points[j];
      const len=Math.hypot(u-x,v-y),steps=Math.ceil(len/10);
      for(let i=0;i<steps;i++){
        const t=i/steps;
        for(let k=-n;k<=n;k++){
          if(k&&rand(4)===0)continue;
          flag(x+t*(u-x)+(y-v)/len*k*10+rand(4),y+t*(v-y)+(u-x)/len*k*6+rand(3),5+rand(4),2+rand(3));
        }
      }
    }
  }
  path([[249,198],[248,259],[289,298],[299,313],[275,341],[222,370],[177,404],[176,424],[209,455],[249,490]],1);
  path([[74,183],[102,220],[196,252],[242,258]],0);
  path([[190,268],[141,297],[85,306],[52,334],[87,372],[170,413]],0);
  path([[281,258],[358,274],[422,272],[473,249]],0);
  path([[421,273],[452,307],[423,343],[362,382],[309,405],[242,441]],0);
  const cx=249,cy=260;
  oval(cx,cy,62,32,'#525a3c');
  for(let r=60;r>0;r-=12){
    oval(cx,cy,r,round(r/2),pick(stone));
    oval(cx,cy,r-2,round(r/2)-1,'#b5af84');
    oval(cx,cy,r-4,round(r/2)-2,'#898567');
    for(let i=0;i<r/2;i++){
      const a=(i+.2)*4*Math.PI/r,dx=Math.cos(a),dy=Math.sin(a)/2;
      line(cx+dx*r,cy+dy*r,cx+dx*(r-12),cy+dy*(r-12),'#51583f');
    }
    if(r>12)oval(cx,cy,r-11,round(r/2)-5,'#54553a');
  }
  // Eight points of the compass inlaid in the plaza.
  for(let y=-21;y<=21;y++){
    for(let x=-42;x<=42;x++){
      const r=Math.hypot(x,2*y),angle=Math.atan2(2*y,x)*4/Math.PI,i=round(angle);
      const along=r*Math.cos((angle-i)*Math.PI/4),across=r*Math.sin((angle-i)*Math.PI/4);
      const width=((i%2?32:44)-along)*.235;
      if(Math.abs(across)<width)rect(cx+x,cy+y,1,1,
        Math.abs(across)>width-1?'#604d36':across>0?'#bf974e':'#f2d38a');
    }
  }
  oval(cx,cy,10,6,'#76583a');oval(cx,cy,8,4,'#ffda7b');oval(cx,cy,5,3,'#d49f4c');
  for(let i=0;i<280;i++){
    const x=rand(127)-63,y=rand(65)-32;
    if(Math.hypot(x,y*2)<61)rect(cx+x,cy+y,rand(3)+1,1,i%2?'#fff0a33d':'#2e3c2645');
  }
  ruins();
  function ruins(){
    const black='#223737',shadow='#47504a',dark='#666951',mid='#8e8b6b',light='#c5b385',rim='#edcf8c';
    function block(x,y,w,h){
      rect(x,y,w,h,black);rect(x+1,y,w-2,h-2,dark);
      rect(x+round(w*.3),y,round(w*.7)-1,h-3,mid);
      rect(x+1,y,w-2,2,light);rect(x+3,y,w-5,1,rim);
      rect(x+w-3,y+1,2,h-4,light);
      for(let j=0;j<w*h/20;j++)rect(x+rand(w-2),y+rand(h-2),2,1,pick([dark,shadow,light,mid]));
    }
    oval(54,187,100,13,'#16302a77');
    rect(0,119,119,67,'#233e39');
    for(let j=0;j<12;j++)for(let i=0;i<9;i++){
      rect(i*14-j%2*7,120+j*6,13,5,pick(['#304a40','#294037','#395444']));
    }
    for(const x of [4,58,95]){
      oval(x,142,15,17,'#436052');oval(x,142,14,16,'#263832');
      oval(x,142,12,14,'#102d30');rect(x-12,142,25,39,'#102d30');
      rect(x+8,139,4,39,'#426451');rect(x+7,146,1,32,'#71905d');
    }
    for(let j=0;j<5;j++)block(42-j*3,174+4*j,78+j*6,6);
    for(const x of [4,33,111,143]){
      const y=x>120?132:115;
      block(x-3,174,21,10);block(x,170,15,7);
      block(x+1,y,13,172-y);
      for(let i=0;i<3;i++)rect(x+3+i*3,y+5,1,159-y,shadow);
      block(x-1,y+4,17,6);block(x-4,y,23,6);
    }
    for(let j=0;j<2;j++)for(let i=0;i<6;i++)block(-8+i*23-j*8,104+j*7,23,8);
    for(let i=0;i<6;i++)block(102+i*10,111+i*4,11,9);
    block(3,98,50,9);block(55,100,24,7);
    for(const x of [14,28,49,123]){
      let u=x;
      for(let j=0;j<14;j++){rect(u,105+j,1,1,black);u+=rand(3)-1}
    }
    // Broken retaining wall on either side of the trail.
    for(const dir of [1,-1]){
      for(let i=0;i<9;i++){
        const x=dir===1?i*18:482-i*18,y=round(384+i*9+rand(6));
        oval(x+6,y+38,16,8,'#16342777');
        for(let j=0;j<3;j++)block(x,y+j*12,18,13);
        block(x-1,y-3,20,8);
        if(i===8){
          block(x-3,y-11,24,11);
          rect(x+2,y-1,14,3,'#1b332777');
        }
      }
    }
    for(const [x,y,r] of [[39,217,17],[61,214,7],[370,194,13],[449,207,11],[471,211,6],[333,198,10]]){
      oval(x,y,r+2,5,shadow);oval(x,y-4,r,7,dark);oval(x+3,y-7,r-3,4,mid);
      rect(x+2,y-11,r-3,2,light);
    }
  }
}
image.width=image.height=size;
const sceneContext=image.getContext('2d');
sceneContext.imageSmoothingEnabled=false;
scenery(sceneContext);
sceneContext.save();
drawKetapang(sceneContext,249,201,1.08,false);
sceneContext.restore();
plantShore(sceneContext);

window.HubScene={size,spawn,open,image,draw,move};
// Draw the five small landmarks once per upgrade. Work on integer scanlines
// so the buildings share the ground's pixel grid at any camera scale.
function paint(c,id){
  const ink='#1b2627',deep='#422629',dark='#683b28',wood='#9b572c',tan='#d48a40',gold='#f5bf66',sun='#ffeb99';
  const moss='#25422b',green='#558134',leaf='#9cb83b',lime='#d0da58';
  const clay='#9e3420',red='#df5622',orange='#ff9041',teal='#28635b',aqua='#50aba0';
  let seed=212;
  function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
  function rect(x,y,w,h,col){dot(c,x,y,w,h,col)}
  function line(x,y,x2,y2,col,w=1){
    const n=Math.max(Math.abs(x2-x),Math.abs(y2-y),1);
    for(let i=0;i<=n;i++)rect(x+(x2-x)*i/n,y+(y2-y)*i/n,w,w,col);
  }
  function oval(x,y,a,b,col){
    for(let k=-b;k<=b;k++){
      const r=round(Math.sqrt(1-(k/(b+.35))**2)*a);
      rect(x-r,y+k,r*2+1,1,col);
    }
  }
  function shade(x,y,r){
    oval(x-5,y,r+3,Math.ceil(r*.26),'#13302655');
    oval(x-2,y,r,Math.ceil(r*.17),'#11232688');
    oval(x,y,r-2,Math.ceil(r*.13),'#141c20aa');
  }
  // Reclaimed beams, tied together with fibre.
  function post(x,y,h){
    rect(x-3,y-h,7,h+1,ink);rect(x-2,y-h,5,h,dark);
    rect(x,y-h,3,h-2,wood);rect(x+2,y-h,1,h-4,tan);
    for(let i=0;i<3;i++){
      const k=y-h+rand(h-4);
      rect(x+rand(3)-1,k,1,3,i%2?dark:tan);
    }
    rect(x-3,y-h,7,2,tan);rect(x-2,y-h,4,1,gold);
    rect(x-3,y-6,7,3,deep);
    line(x-3,y-4,x+3,y-6,tan);line(x,y-5,x+3,y-6,gold);
  }
  function beam(x,y,w){
    rect(x,y,w,6,ink);rect(x+1,y+1,w-2,4,dark);
    rect(x+1,y+1,w-2,2,wood);rect(x+1,y+1,w-2,1,tan);
    for(let i=0;i<w/5;i++)rect(x+rand(w-6)+1,y+1+rand(3),3,1,[gold,deep,tan][i%3]);
  }
  function pennant(x,y,accent){
    for(let i=0;i<14;i++){
      const u=x+i,v=y+round(Math.sin(i*.4));
      const h=8-Math.floor(i/3);
      rect(u,v,h===8?2:1,h,accent);
      rect(u,v,1,1,orange);rect(u,v+h-1,1,1,clay);
    }
    rect(x,y,2,7,gold);
  }
  function basket(x,y){
    oval(x,y,8,2,deep);
    rect(x-6,y-8,13,8,ink);
    for(let j=1;j<8;j++){
      const w=j<3?5:6;
      rect(x-w,y-j,w*2+1,1,j%2?dark:wood);
      for(let i=-w+j%2;i<w;i+=3)rect(x+i,y-j,2,1,i<0?wood:j%2?tan:gold);
    }
    oval(x,y-8,7,2,tan);oval(x,y-8,6,1,deep);
    oval(x-3,y-9,2,2,red);oval(x,y-10,2,2,leaf);oval(x+3,y-9,2,2,orange);
    rect(x-3,y-10,2,1,orange);rect(x,y-11,2,1,lime);rect(x+3,y-10,2,1,sun);
  }
  // Overlapping rows of weathered terracotta shingles.
  function roof(x,y,r,rows){
    for(let k=0;k<rows;k++){
      const b=y-rows*5+k*5,d=round(r*(k+1)/rows);
      for(let j=0;j<7;j++){
        const w=round(r*(k+j/5)/rows)+3;
        rect(x-w,b+j,2*w+1,1,ink);
        if(j<6)rect(x-w+2,b+j,2*w-3,1,j<2?deep:clay);
      }
      for(let i=-d;i<=d;i+=5){
        const u=x+round(i*(k+.2)/(k+1));
        const a=i>0?orange:red;
        line(u,b+1,x+i,b+5,red,2);
        line(u+1,b+1,x+i+1,b+5,a);
        rect(x+i-1,b+5,4,1,a);
        rect(x+i,b+6,4,1,dark);
        if(rand(3))rect(x+i+1,b+4,2,1,i<0?orange:gold);
      }
      rect(x+d+2,b+5,4,1,tan);rect(x-d-4,b+5,3,1,wood);
    }
    oval(x,y-rows*5,5,2,deep);rect(x-4,y-rows*5-1,9,2,tan);rect(x+1,y-rows*5-1,4,1,sun);
  }
  function team(){
    shade(0,0,36);
    for(let i=0;i<5;i++)beam(-23,-25+i*5,47);
    post(-23,0,30);post(23,0,30);
    for(const x of [-11,11]){
      const w=7;
      oval(x,-13,w+2,w+2,tan);rect(x-w-2,-14,2*w+5,12,tan);
      oval(x,-13,w+1,w+1,deep);rect(x-w-1,-14,2*w+3,12,deep);
      oval(x,-13,w,w,ink);rect(x-w,-14,2*w+1,12,ink);
      oval(x,-5,w,3,clay);oval(x+1,-5,w-1,2,orange);
      rect(x+1,-6,4,1,gold);
    }
    beam(-25,-3,51);
    {
      post(18,-33,26);pennant(21,-58,red);
    }
    roof(0,-27,28,4);
    // Carved cat face on the lintel.
    oval(0,-29,7,5,ink);oval(0,-30,6,4,dark);
    for(let i=0;i<4;i++){
      rect(-5,-35+i,1+i,1,gold);rect(5-i,-35+i,1+i,1,gold);
    }
    oval(0,-30,5,3,gold);rect(-3,-31,1,2,deep);rect(2,-31,1,2,deep);rect(-1,-29,2,1,clay);
    basket(24,3);
  }
  function errands(){
    shade(0,0,19);
    post(-7,0,36);post(7,0,36);
    line(-7,-5,7,-20,deep,3);line(-7,-5,7,-20,tan);
    line(7,-5,-7,-20,deep,3);line(7,-5,-7,-20,tan);
    for(let j=0;j<2;j++){
      const y=-21-j*15;
      rect(-14,y-16,29,18,ink);rect(-12,y-15,25,16,wood);
      for(const x of [-6,6]){
        oval(x,y-8,5,5,tan);oval(x,y-8,4,4,ink);rect(x-4,y-8,9,6,ink);
        rect(x-4,y-4,9,2,dark);rect(x-2,y-4,5,1,gold);
      }
      beam(-16,y-2,33);
    }
    roof(0,-21-2*15,16,3);
  }
  function modify(){
    shade(0,0,32);
    post(-21,0,42);post(21,0,42);
    beam(-23,-42,48);
    for(let i=0;i<6;i++){
      const x=-27+9*i;
      rect(x,-41,9,9,ink);
      const light=i%2?sun:aqua,mid=i%2?gold:teal;
      rect(x,-41,9,7,mid);rect(x+1,-40,8,4,light);
      oval(x+4,-34,4,3,ink);oval(x+4,-35,4,3,mid);rect(x+2,-35,5,1,light);
    }
    // Hammer and shears hung from the awning.
    line(-11,-30,-11,-22,tan,2);rect(-14,-25,9,4,ink);rect(-13,-25,8,2,'#c7cbb7');
    for(const x of [6,11]){
      line(x,-30,x,-24,dark);line(x,-27,17-x,-22,'#e9ebcf');
      oval(x,-28,2,2,gold);rect(x,-28,2,2,deep);
    }
    beam(-24,-7,48);beam(-26,-16,53);
    rect(-24,-18,49,3,tan);rect(-23,-18,47,1,gold);
    rect(-6,-18,16,13,teal);rect(-5,-18,13,11,aqua);
    line(-5,-14,-2,-11,sun);line(-2,-11,1,-14,sun);line(1,-14,4,-11,sun);line(4,-11,7,-14,sun);
    for(let i=-5;i<9;i+=3)rect(i,-9,2,2,sun);
    for(let i=0;i<3;i++){
      const x=-20+i*5;
      rect(x,-23,5,6,deep);rect(x,-22,4,4,[orange,leaf,gold][i]);rect(x,-24,4,1,gold);
    }
    basket(22,2);
  }
  // The way out to a battle: a timber gate with two banners.
  function fight(){
    shade(0,0,24);
    post(-19,0,46);post(19,0,46);
    beam(-26,-46,53);beam(-22,-39,45);
    roof(0,-46,24,2);
    for(const x of [-13,7])for(let i=0;i<19;i++){
      const w=i>15?7-(i-15)*2:7;
      rect(x+3-(w>>1),-33+i,w,1,i%6===5?clay:red);rect(x+3-(w>>1),-33+i,1,1,orange);
    }
    for(const x of [-10,10]){oval(x,-26,2,2,gold);rect(x,-27,1,1,sun)}
    basket(27,2);
  }
  // Glasshouse with something growing in every bay.
  function reserve(){
    shade(0,0,35);
    rect(-32,-8,65,9,ink);rect(-31,-7,63,7,'#7d7a5e');
    for(let j=0;j<2;j++)for(let i=0;i<9;i++)rect(-31+i*7+j*3,-7+j*4,6,3,pick2(['#97916d','#aaa27a','#8a8463']));
    for(let y=0;y<37;y++){
      const w=y<20?30:round(30*Math.sqrt(1-((y-20)/17.5)**2));
      rect(-w-1,-9-y,w*2+3,1,ink);rect(-w,-9-y,w*2+1,1,y>28?'#a8dfd4':y%9<4?'#5fae9f':'#4d998f');
    }
    for(let i=0;i<34;i++){const x=rand(54)-27,h=rand(15)+5;line(x,-10,x+rand(5)-2,-10-h,green);oval(x,-10-h,3,2,i%3?leaf:lime)}
    for(const x of [-20,-10,10,20]){const h=round(20+17*Math.sqrt(1-(x/31)**2));rect(x,-8-h,1,h,'#f0ebcd')}
    rect(-30,-28,61,1,'#f0ebcd');rect(-31,-9,63,2,tan);
    rect(-6,-24,13,24,ink);rect(-5,-23,11,23,wood);rect(-4,-22,4,13,aqua);rect(2,-22,3,13,aqua);rect(3,-7,1,2,sun);
    line(-25,-14,-15,-30,'#e4fff0');line(14,-30,24,-15,'#c8f2df');
    rect(-3,-49,7,3,tan);rect(0,-53,1,5,gold);
  }
  function pick2(a){return a[rand(a.length)]}
  // One big Seed Pod in a planter.
  function pods(){
    shade(0,0,22);
    rect(-17,-11,35,12,ink);beam(-18,-12,37);beam(-17,-6,35);
    oval(0,-12,14,3,deep);
    for(let y=0;y<34;y++){
      const w=round(14*Math.sin(Math.PI*Math.min(1,(y+3)/38))**.72);
      rect(-w-1,-12-y,w*2+3,1,ink);rect(-w,-12-y,w*2+1,1,'#8a2b49');rect(-w+3,-12-y,Math.max(0,w*2-5),1,'#a63a56');
      if(y>6&&y<26)rect(3,-12-y,4,1,'#cf5f78');if(y>11&&y<20)rect(5,-12-y,2,1,'#f3a4ac');
    }
    for(const [x,d] of [[-9,-1],[-3,0],[4,0],[10,1]]){for(let i=0;i<10;i++)rect(x-2+d*(i>>1)-(i<6?1:0),-43+i,i<6?6:3,1,i<3?lime:x<0?leaf:green)}
    line(0,-43,2,-50,moss,2);oval(4,-51,3,1,leaf);
    for(const x of [-14,14]){line(x,-12,x,-20,green);oval(x-2,-20,2,1,lime);oval(x+2,-22,2,1,leaf)}
  }
  // A food stall, for calling animals.
  function lures(){
    shade(0,0,32);
    post(-21,0,42);post(21,0,42);beam(-23,-42,48);
    for(let i=0;i<6;i++){
      const x=-27+9*i,col=i%2?'#ffe9bd':red,lit=i%2?'#fffbe4':orange;
      rect(x,-43,9,11,ink);rect(x,-43,9,9,col);rect(x+1,-42,7,4,lit);
      oval(x+4,-34,4,3,ink);oval(x+4,-35,4,3,col);
    }
    beam(-24,-7,48);beam(-26,-17,53);rect(-24,-19,49,3,tan);
    for(let i=0;i<40;i++)rect(-20+i,-19-round(Math.sin(i/6)),1,3,i%5?green:leaf);
    oval(-14,-22,4,3,red);oval(-13,-23,2,1,orange);oval(-6,-21,4,2,gold);rect(-9,-23,6,1,sun);
    oval(3,-22,5,2,'#5f93b0');rect(-1,-23,6,1,'#c9e4ea');rect(8,-24,2,4,'#4f7f9c');oval(15,-23,4,3,clay);rect(12,-24,3,1,orange);rect(18,-27,2,4,'#fff3dc');
    line(-8,-32,-8,-27,tan);oval(-8,-26,2,2,gold);line(9,-32,9,-27,tan);oval(9,-26,2,2,gold);
    basket(-24,3);basket(24,4);
  }
  // An arch grown over with flowers, on the way to the island.
  function park(){
    shade(0,0,27);
    post(-20,0,38);post(20,0,38);
    for(let i=0;i<=24;i++){
      const a=Math.PI*i/24,x=round(Math.cos(a)*22),y=-34-round(Math.sin(a)*13);
      oval(x,y,6,5,moss);
    }
    for(let i=0;i<80;i++){
      const a=Math.PI*rand(100)/100,r=rand(8)-4,x=round(Math.cos(a)*(22+r)),y=-35-round(Math.sin(a)*(13+r));
      oval(x,y,2,1,pick2([green,leaf,lime,green]));
    }
    for(let i=0;i<17;i++){
      const a=Math.PI*i/16,x=round(Math.cos(a)*(20+i%3*2)),y=-34-round(Math.sin(a)*(12+i%2*3)),col=i%2?'#ec5fa0':'#fff0d0';
      rect(x-1,y,3,1,col);rect(x,y-1,1,3,col);rect(x,y,1,1,gold);
    }
    for(const x of [-20,20])for(let i=0;i<14;i++)oval(x+rand(7)-3,-rand(32),2,1,pick2([green,leaf]));
    beam(-11,-31,23);rect(-1,-29,3,2,sun);
  }
  // An open book under its own little roof.
  function guide(){
    shade(0,0,22);
    post(-15,0,34);post(15,0,34);
    rect(-9,-13,19,14,ink);rect(-8,-12,17,12,wood);rect(-8,-12,17,2,tan);rect(-5,-8,11,1,deep);
    rect(-13,-22,13,10,ink);rect(1,-22,13,10,ink);rect(-12,-23,12,9,'#fff4d3');rect(1,-23,12,9,'#ffe9b4');rect(0,-22,1,9,deep);
    for(let i=0;i<3;i++)rect(-10,-21+i*2,8,1,'#a08a60');
    oval(7,-19,3,2,leaf);rect(7,-18,1,3,green);
    roof(0,-32,17,3);
  }
  // Notice board with the week's boss. Its picture goes on the paper.
  function hunt(){
    shade(0,0,25);
    post(-19,0,44);post(19,0,44);
    rect(-17,-42,35,33,ink);rect(-16,-41,33,31,dark);
    for(let j=0;j<4;j++)rect(-16,-41+j*8,33,1,deep);
    rect(-12,-39,25,27,deep);rect(-12,-40,25,27,'#ffe6ab');rect(-11,-39,23,2,red);
    rect(0,-41,2,2,'#ff7a4a');
    roof(0,-42,20,2);
    line(-24,0,-15,-15,tan,2);line(24,0,15,-15,tan,2);
  }
  // A letterbox on a post.
  function account(){
    shade(0,0,11);
    post(0,0,18);
    rect(-9,-31,19,15,ink);rect(-8,-30,17,13,teal);rect(-7,-30,15,5,aqua);rect(-6,-31,13,1,'#bde6bd');
    rect(-5,-24,11,2,ink);rect(-4,-21,9,3,'#fff4d3');rect(-1,-20,3,1,clay);
    line(9,-29,9,-36,tan);rect(9,-37,5,3,red);
  }
  // A signpost with a little house on it.
  function pin(){
    shade(0,0,12);
    post(0,0,24);
    rect(-12,-38,25,19,ink);rect(-11,-37,23,17,wood);rect(-11,-37,23,2,tan);rect(-9,-34,19,12,sun);
    for(let i=0;i<5;i++)rect(-i,-33+i,i*2+1,1,clay);
    rect(-3,-28,7,5,red);rect(-1,-26,3,3,deep);
  }
  ({account,pin,team,errands,modify,fight,reserve,pods,lures,park,guide,hunt})[id]();
  // Broken canopy shade on the western side, warm rim towards the sea.
  c.globalCompositeOperation='source-atop';
  for(let i=0;i<440;i++){
    const x=rand(64)-32,y=-rand(62);
    rect(x,y,1+rand(4),1,x+rand(26)<14?'#09253134':'#fff0a128');
  }
  for(let i=0;i<7;i++)rect(-35+i*5,-68,5,74,'rgba(4,21,36,'+(.25-.036*i)+')');
}
})();
