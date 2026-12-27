// node bake.js <rootbound checkout> <out dir>: paints The Ketapang, its sea almonds and the dead husks with Rootbound's own code, and
// writes theket.webp and theket.json (frames as x, y, width, height, anchor x, anchor y). The tree is 2 px per map unit, like every other sheet.
const{chromium}=require('playwright'),fs=require('fs');
(async()=>{const[,,R,O]=process.argv,b=await chromium.launch(),p=await b.newPage();await p.setContent('<canvas>');
for(const f of['src/js/58-ketapang-painter.js','menu-ascension/ketapang_real.js','menu-ascension/xform.js','menu-ascension/sprites.js'])await p.addScriptTag({content:fs.readFileSync(R+'/'+f,'utf8')});
const r=await p.evaluate(()=>{const Z=.6,mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},it=[];
 const add=(n,i,c,ax,ay)=>{const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data;let x0=w,y0=h,x1=0,y1=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>6){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  it.push({n,i,c,x:x0,y:y0,w:x1-x0+1,h:y1-y0+1,ax:Math.round((ax-x0)*10)/10,ay:Math.round((ay-y0)*10)/10})};
 const B=APO.bake({gs:2.28,dpr:2*Z,seed:11});add('a_theket',0,B.tree,B.ox,B.oy+266*2*Z);   // 266: how high it floats. Z = GOD.Z in the game
 B.fruit.forEach((c,i)=>add('k_fruit',i,c,c.width/2,c.height/2));
 [{seed:21,keep:.15,yaw:.5},{seed:33,keep:.08,yaw:-.4,split:1,variant:1},{seed:47,keep:.25,yaw:1.2,variant:2},{seed:58,keep:.05,yaw:2,split:-1}].forEach((q,i)=>{const s=SPR.makeHusk({...q,S:1.6},mk);add('k_husk',i,s.dark,s.ox,s.oy)});
 it.sort((a,b)=>b.h-a.h);let x=0,y=0,h=0;const W=1024;for(const o of it){if(x+o.w>W){x=0;y+=h+2;h=0}o.X=x;o.Y=y;x+=o.w+2;h=Math.max(h,o.h)}
 const A=mk(W,y+h),g=A.getContext('2d'),J={};for(const o of it){g.drawImage(o.c,o.x,o.y,o.w,o.h,o.X,o.Y,o.w,o.h);(J[o.n]||=[])[o.i]=[o.X,o.Y,o.w,o.h,o.ax,o.ay]}return{a:A.toDataURL('image/webp',.88),j:J,s:[A.width,A.height]}});
fs.writeFileSync(O+'/theket.webp',Buffer.from(r.a.split(',')[1],'base64'));fs.writeFileSync(O+'/theket.json',JSON.stringify(r.j));console.log(r.s,fs.statSync(O+'/theket.webp').size,r.j);await b.close()})();
