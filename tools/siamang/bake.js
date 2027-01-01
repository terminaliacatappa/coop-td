// node tools/siamang/bake.js <src folder> [contact sheet.png]: writes siamang.webp and siamang.json (frames as x, y, width, height, anchor x, anchor y, 2 px per map unit). Needs Playwright.
const{chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{}),p=await b.newPage();await p.setContent('<canvas>');
for(const f of['../animals/draw.js','draw.js'])await p.addScriptTag({content:fs.readFileSync(path.join(__dirname,f),'utf8')});
const r=await p.evaluate(()=>{const N=320,ax=150,ay=230,S=1.04*PX,it=[];for(let f=0;f<10;f++){const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');g.translate(ax,ay);g.scale(S,S);siamang(g,f);
   const d=g.getImageData(0,0,N,N).data;let x0=N,y0=N,x1=0,y1=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(d[(y*N+x)*4+3]>2){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
   if(x0<1||y0<1||x1>N-2||y1>N-2)throw Error('clipped '+f);it.push({c,x:x0-1,y:y0-1,w:x1-x0+3,h:y1-y0+3})}
  let x=0,y=0,h=0;const W=640;for(const o of it){if(x+o.w>W){x=0;y+=h+2;h=0}o.X=x;o.Y=y;x+=o.w+2;h=Math.max(h,o.h)}
  const A=document.createElement('canvas');A.width=W;A.height=y+h;const g=A.getContext('2d'),J=it.map(o=>{g.drawImage(o.c,o.x,o.y,o.w,o.h,o.X,o.Y,o.w,o.h);return[o.X,o.Y,o.w,o.h,ax-o.x,ay-o.y]});
  const T=document.createElement('canvas');T.width=5*220;T.height=2*230;const t=T.getContext('2d');t.fillStyle='#7fae4c';t.fillRect(0,0,T.width,T.height);J.forEach((q,i)=>t.drawImage(A,q[0],q[1],q[2],q[3],100+i%5*220-q[4],190+(i/5|0)*230-q[5],q[2],q[3]));
  return{a:A.toDataURL('image/webp',.88),j:{a_siamang:J},t:T.toDataURL()}});
const o=process.argv[2],w=(f,d)=>fs.writeFileSync(path.resolve(o,f),Buffer.from(d.split(',')[1],'base64'));w('siamang.webp',r.a);fs.writeFileSync(path.join(o,'siamang.json'),JSON.stringify(r.j)+'\n');if(process.argv[3])w(process.argv[3],r.t);console.log(fs.statSync(path.join(o,'siamang.webp')).size);await b.close()})();
