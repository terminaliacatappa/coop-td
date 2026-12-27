// node bake.js <rootbound checkout> <out dir>: paints trees with Rootbound's own code and writes grove.webp and grove.json
// (frames as x, y, width, height, anchor x, anchor y, 2 px per map unit). Three frames each: still, half a swing, a full swing.
const{chromium}=require('playwright'),fs=require('fs'),http=require('http');
const TREES={t_rubber:['rubber',1.24],t_banyan:['banyanfig',1.3],t_brazil:['brazilnut',1.26],t_neem:['neem',1.3],t_keruing:['keruing',1.15],t_belian:['belian',1.22],t_screwpine:['screwpine',1.5],t_sheoak:['sheoak',1.12],t_avicennia:['avicennia',1.15]};   // name here: name there, size
(async()=>{const[,,R,O]=process.argv,html=fs.readFileSync(R+'/index.html','utf8').replace(/\nconst DRAW=\{/,'\nconst DRAW=window.DRAW={').replace(/\nfunction paper\(/,'\nwindow.PF=()=>[paper,flat];function paper(');
const s=http.createServer((q,r)=>{r.writeHead(q.url==='/'?200:404,{'content-type':'text/html'});r.end(q.url==='/'?html:'')}).listen(0,'127.0.0.1');await new Promise(r=>s.once('listening',r));
const b=await chromium.launch(),p=await b.newPage();await p.route(/^https/,r=>r.abort());await p.goto('http://127.0.0.1:'+s.address().port+'/',{waitUntil:'commit'});await p.waitForFunction('window.DRAW&&window.PF',null,{timeout:15000});await p.waitForTimeout(800);
const r=await p.evaluate(T=>{const[paper,flat]=PF(),it=[],mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 for(const n in T)[0,.5,1].forEach((a,i)=>{const[k,z]=T[n],N=900,c=mk(N,N),g=c.getContext('2d');g.translate(450,800);g.scale(2*z,2*z);paper(g,2*z);DRAW[k](g,.4,0,a,0,{});flat(g);
  const d=g.getImageData(0,0,N,N).data;let x0=N,y0=N,x1=0,y1=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(d[(y*N+x)*4+3]>2){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  if(x0<1||y0<1||x1>N-2||y1>N-2)throw Error('clipped '+n);it.push({n,i,c,x:x0-1,y:y0-1,w:x1-x0+3,h:y1-y0+3})});
 it.sort((a,b)=>b.h-a.h);let x=0,y=0,h=0;const W=1280;for(const o of it){if(x+o.w>W){x=0;y+=h+2;h=0}o.X=x;o.Y=y;x+=o.w+2;h=Math.max(h,o.h)}
 const A=mk(W,y+h),g=A.getContext('2d'),J={};for(const o of it){g.drawImage(o.c,o.x,o.y,o.w,o.h,o.X,o.Y,o.w,o.h);(J[o.n]||=[])[o.i]=[o.X,o.Y,o.w,o.h,450-o.x,800-o.y]}
 return{a:A.toDataURL('image/webp',.88),j:J,t:A.toDataURL(),s:[A.width,A.height]}},TREES);
fs.writeFileSync(O+'/grove.webp',Buffer.from(r.a.split(',')[1],'base64'));fs.writeFileSync(O+'/grove.json',JSON.stringify(r.j));if(process.argv[4])fs.writeFileSync(process.argv[4],Buffer.from(r.t.split(',')[1],'base64'));
console.log(r.s,fs.statSync(O+'/grove.webp').size,r.j);await b.close();s.close()})();
