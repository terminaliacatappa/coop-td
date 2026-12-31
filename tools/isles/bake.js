// node bake.js <src dir> [only: units6|units7|trees|folk] [contact sheet.png]
// Without `only`: writes isles.webp/json (animals, props, trees) and islefolk.webp/json (humans); with it: draws just that file's pictures and writes nothing but the contact sheet.
// Frames as x, y, width, height, anchor x, anchor y, 2 px per map unit, as on the older sheets.
const{chromium}=require('/opt/node-tools/node_modules/playwright'),fs=require('fs'),P=__dirname,rd=f=>fs.readFileSync(P+'/'+f,'utf8');
const[,,O,only,png]=process.argv;
(async()=>{const b=await chromium.launch();
const run=async(base,files,W,q)=>{const p=await b.newPage();p.on('pageerror',e=>{console.log('ERR',e.message)});await p.setContent('<canvas>');
 const code=rd(base)+';const ISLE={};\n'+files.map(f=>'{const ANIMALS=ISLE.a||={},PROPS=ISLE.p||={},TREES=ISLE.t||={},FOLK=ISLE.h||={};'+rd(f)+'\n}').join('\n');
 await p.addScriptTag({content:code});
 const r=await p.evaluate(([W,q])=>{const it=[];const one=(n,i,f,N,ax,ay,S)=>{const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');g.translate(ax,ay);g.scale(S,S);f(g);
   const d=g.getImageData(0,0,N,N).data;let x0=N,y0=N,x1=0,y1=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(d[(y*N+x)*4+3]>2){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
   if(x0<1||y0<1||x1>N-2||y1>N-2)throw Error('clipped '+n+' frame '+i);it.push({n,i,c,ax,ay,x:x0-1,y:y0-1,w:x1-x0+3,h:y1-y0+3})};
  for(const[n,[d,N,ax,ay]]of Object.entries(ISLE.a||{}))for(let f=0;f<9;f++)one(n,f,g=>d(g,f),N,ax,ay,1.04*PX);
  for(const[n,d]of Object.entries(ISLE.p||{}))one(n,0,d,240,120,150,1.04*PX);
  for(const[n,[d,N,ax,ay,S]]of Object.entries(ISLE.t||{}))[0,.5,1].forEach((a,i)=>one(n,i,g=>d(g,a),N,ax,ay,S));
  for(const[n,d]of Object.entries(ISLE.h||{}))for(let f=0;f<8;f++)one('h_'+n,f,g=>{paper(g,PX);d(g,f/8*Math.PI*2/12)},700,350,620,PX);
  it.sort((a,b)=>b.h-a.h);let x=0,y=0,h=0;for(const o of it){if(x+o.w>W){x=0;y+=h+2;h=0}o.X=x;o.Y=y;x+=o.w+2;h=Math.max(h,o.h)}
  const A=document.createElement('canvas');A.width=W;A.height=y+h;const g=A.getContext('2d'),J={};for(const o of it){g.drawImage(o.c,o.x,o.y,o.w,o.h,o.X,o.Y,o.w,o.h);(J[o.n]||=[])[o.i]=[o.X,o.Y,o.w,o.h,o.ax-o.x,o.ay-o.y]}
  const ns=Object.keys(J),T=document.createElement('canvas'),hs=ns.map(n=>Math.max(...J[n].map(q=>q[3]))+30);T.width=Math.max(...ns.map(n=>J[n].reduce((s,q)=>s+q[2]+12,130)));T.height=hs.reduce((a,b)=>a+b,0)||1;const t=T.getContext('2d');t.fillStyle='#8fb46a';t.fillRect(0,0,T.width,T.height);t.font='16px sans-serif';
  let Y=0;ns.forEach((n,r)=>{let X=130;t.fillStyle='#222';t.fillText(n,4,Y+20);const base=Y+hs[r]-24,down=Math.max(...J[n].map(q=>q[3]-q[5]));for(const q of J[n]){t.drawImage(A,q[0],q[1],q[2],q[3],X,base-q[5]-down+16,q[2],q[3]);X+=q[2]+12}Y+=hs[r]});
  return{a:A.toDataURL('image/webp',q),j:J,t:T.toDataURL(),s:[W,y+h]}},[W,q]);await p.close();return r};
const w=(f,d)=>fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));
if(only){const r=await run(only==='folk'?'../humans/draw.js':'../animals/draw.js',[only+'.js'],2048,.9);if(png)w(png,r.t);console.log(Object.keys(r.j).length,'drawn',r.s)}
else{const u=await run('../animals/draw.js',['units6.js','units7.js','trees.js'],1280,.86),h=await run('../humans/draw.js',['folk.js'],2048,.78);
 w(O+'/isles.webp',u.a);fs.writeFileSync(O+'/isles.json',JSON.stringify(u.j));w(O+'/islefolk.webp',h.a);fs.writeFileSync(O+'/islefolk.json',JSON.stringify(h.j));console.log(u.s,fs.statSync(O+'/isles.webp').size,h.s,fs.statSync(O+'/islefolk.webp').size)}
await b.close()})().catch(e=>{console.log(e.message);process.exit(1)});
