// node tools/hunt/bake.js <src folder> [contact sheet.png]: writes hunt/<name>.webp, eight equal frames in two rows of four, and hunt.json: name -> [w, h, anchor x, anchor y], 2 px per map unit
const{chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{}),p=await b.newPage();await p.setContent('<canvas>');
for(const f of['../humans/draw.js','draw.js'])await p.addScriptTag({content:fs.readFileSync(path.join(__dirname,f),'utf8')});
const r=await p.evaluate(()=>{const J={},out={},N=1200,ax=500,ay=1000,Z=document.createElement('canvas');Z.width=1500;Z.height=1050;const z=Z.getContext('2d');z.fillStyle='#b9c4a4';z.fillRect(0,0,1500,1050);
 Object.keys(GIANTS).forEach((k,n)=>{let x0=N,y0=N,x1=0,y1=0;const cs=Array.from({length:8},(_,f)=>{const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d',{willReadFrequently:true});g.translate(ax,ay);g.scale(PX*GIANT,PX*GIANT);paper(g,PX*1.6);GIANTS[k](g,f/8*TAU/12);
   const d=g.getImageData(0,0,N,N).data;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(d[(y*N+x)*4+3]>2){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}return c});
  if(x0<1||y0<1||x1>N-2||y1>N-2)throw Error('clipped '+k);x0--;y0--;const w=x1-x0+2,h=y1-y0+2,A=document.createElement('canvas');A.width=w*4;A.height=h*2;const g=A.getContext('2d');
  cs.forEach((c,i)=>g.drawImage(c,x0,y0,w,h,(i%4)*w,(i>>2)*h,w,h));J['h_'+k]=[w,h,ax-x0,ay-y0];out[k]=A.toDataURL('image/webp',.8);z.drawImage(cs[1],x0,y0,w,h,(n%3)*500+250-w*.36,(n>>1>>0,Math.floor(n/3))*525+505-h*.72,w*.72,h*.72)});
 return{J,out,t:Z.toDataURL()}});
const o=process.argv[2],w=(f,d)=>fs.writeFileSync(path.resolve(o,f),Buffer.from(d.split(',')[1],'base64'));fs.mkdirSync(path.join(o,'hunt'),{recursive:true});
for(const k in r.out){w('hunt/'+k+'.webp',r.out[k]);console.log(k,r.J['h_'+k],fs.statSync(path.join(o,'hunt',k+'.webp')).size)}fs.writeFileSync(path.join(o,'hunt.json'),JSON.stringify(r.J)+'\n');if(process.argv[3])w(process.argv[3],r.t);await b.close()})();
