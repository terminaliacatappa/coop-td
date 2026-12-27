// node bake.js <out dir> [contact sheet.png]: writes humans.webp and humans.json (frames as x, y, width, height, anchor x, anchor y, 2 px per map unit)
const{chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.setContent('<canvas>');await p.addScriptTag({content:fs.readFileSync(__dirname+'/draw.js','utf8')});
if(process.env.FONT)await p.evaluate(async u=>{const f=new FontFace('Lilita One','url('+u+')');await f.load();document.fonts.add(f)},'data:font/woff2;base64,'+fs.readFileSync(process.env.FONT,'base64'));
const r=await p.evaluate(()=>{const it=[];const one=(n,i,f)=>{const N=560,ax=280,ay=500,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');g.translate(ax,ay);g.scale(PX,PX);paper(g,PX);f(g);
  const d=g.getImageData(0,0,N,N).data;let x0=N,y0=N,x1=0,y1=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(d[(y*N+x)*4+3]>2){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  if(x0<1||y0<1||x1>N-2||y1>N-2)throw Error('clipped '+n+i);it.push({n,i,c,ax,ay,x:x0-1,y:y0-1,w:x1-x0+3,h:y1-y0+3})};
 for(const k in HUMANS)for(let f=0;f<8;f++)one('h_'+k,f,g=>HUMANS[k](g,f/8*TAU/12));for(const k in BUILDINGS)one(k,0,BUILDINGS[k]);
 it.sort((a,b)=>b.h-a.h);let x=0,y=0,h=0;const W=2048;for(const o of it){if(x+o.w>W){x=0;y+=h+2;h=0}o.X=x;o.Y=y;x+=o.w+2;h=Math.max(h,o.h)}
 const A=document.createElement('canvas');A.width=W;A.height=y+h;const g=A.getContext('2d'),J={};for(const o of it){g.drawImage(o.c,o.x,o.y,o.w,o.h,o.X,o.Y,o.w,o.h);(J[o.n]||=[])[o.i]=[o.X,o.Y,o.w,o.h,o.ax-o.x,o.ay-o.y]}
 const T=document.createElement('canvas'),n=Object.keys(J).sort();T.width=1600;T.height=1500;const t=T.getContext('2d');t.fillStyle='#b9c4a4';t.fillRect(0,0,1600,1500);let X=10,Y=0,m=0;
 for(const k of n.sort((a,b)=>J[a][0][3]-J[b][0][3]))for(const i of J[k][3]?[0,2]:[0]){const q=J[k][i];if(X+q[2]>1590){X=10;Y+=m+12;m=0}t.drawImage(A,q[0],q[1],q[2],q[3],X,Y+10,q[2],q[3]);X+=q[2]+14;m=Math.max(m,q[3])}
 return{a:A.toDataURL('image/webp',.78),j:J,t:T.toDataURL(),s:[A.width,A.height]}});
const o=process.argv[2],w=(f,d)=>fs.writeFileSync(require('path').resolve(o,f),Buffer.from(d.split(',')[1],'base64'));w('humans.webp',r.a);fs.writeFileSync(o+'/humans.json',JSON.stringify(r.j));if(process.argv[3])w(process.argv[3],r.t);console.log(r.s,fs.statSync(o+'/humans.webp').size);await b.close()})();
