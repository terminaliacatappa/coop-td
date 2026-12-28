// node append.js <src dir> [preview.png]: draws only the frames listed in NEW below and adds them under the existing animals.webp, keeping
// every other frame where it is. For when Chromium (bake.js) isn't at hand; needs @napi-rs/canvas (set CANVAS to its path if it isn't installed here).
const {createCanvas,loadImage}=require(process.env.CANVAS||'@napi-rs/canvas'),fs=require('fs'),vm=require('vm');
const ctx=vm.createContext({Math,console});vm.runInContext(fs.readFileSync(__dirname+'/draw.js','utf8')+';this.cat=cat;this.trio=trio;this.poop=poop;this.thing=thing;this.PX=PX',ctx);
const {cat,trio,poop,thing,PX}=ctx;
const NEW=[];const add=(n,i,f,N=160,ax=80,ay=110,S=1.04*PX)=>NEW.push({n,i,f,N,ax,ay,S});
// Last added: Candy and what she flips (Fatty, Poppy, Fred and Fred's poop were added the same way before her)
for(let f=0;f<9;f++)add('a_candy',f,g=>cat(g,'candy',f),300,155,190);
for(let i=0;i<7;i++)add('d_flip',i,g=>thing(g,i),140,70,70,PX);
(async()=>{const dir=process.argv[2],J=JSON.parse(fs.readFileSync(dir+'/animals.json','utf8')),A=await loadImage(fs.readFileSync(dir+'/animals.webp'));
  for(const o of NEW)delete J[o.n];
  const it=NEW.map(o=>{const c=createCanvas(o.N,o.N),g=c.getContext('2d');g.translate(o.ax,o.ay);g.scale(o.S,o.S);o.f(g);const d=g.getImageData(0,0,o.N,o.N).data;let x0=o.N,y0=o.N,x1=0,y1=0;
    for(let y=0;y<o.N;y++)for(let x=0;x<o.N;x++)if(d[(y*o.N+x)*4+3]>2){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
    if(x0<1||y0<1||x1>o.N-2||y1>o.N-2)throw Error('clipped '+o.n+o.i);return{...o,c,x:x0-1,y:y0-1,w:x1-x0+3,h:y1-y0+3}});
  const W=A.width;let x=0,y=A.height+2,h=0;it.sort((a,b)=>b.h-a.h);for(const o of it){if(x+o.w>W){x=0;y+=h+2;h=0}o.X=x;o.Y=y;x+=o.w+2;h=Math.max(h,o.h)}
  const out=createCanvas(W,y+h),g=out.getContext('2d');g.drawImage(A,0,0);for(const o of it){g.drawImage(o.c,o.x,o.y,o.w,o.h,o.X,o.Y,o.w,o.h);(J[o.n]||=[])[o.i]=[o.X,o.Y,o.w,o.h,o.ax-o.x,o.ay-o.y]}
  fs.writeFileSync(dir+'/animals.webp',await out.encode('webp',86));fs.writeFileSync(dir+'/animals.json',JSON.stringify(J));
  if(process.argv[3]){const P=createCanvas(1500,4*170),q=P.getContext('2d');q.fillStyle='#7fae4c';q.fillRect(0,0,1500,680);
    J.a_candy.forEach((f,i)=>q.drawImage(out,f[0],f[1],f[2],f[3],70+i*160-f[4],150-f[5],f[2],f[3]));
    J.d_flip.forEach((f,i)=>q.drawImage(out,f[0],f[1],f[2],f[3],90+i*200-f[4],400-f[5],f[2],f[3]));
    fs.writeFileSync(process.argv[3],await P.encode('png'))}
  console.log('atlas',W,'x',y+h,fs.statSync(dir+'/animals.webp').size)})();
