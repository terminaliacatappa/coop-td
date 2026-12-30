// node bake.js <rootbound checkout> <out dir> [png]: paints the Ketapang through its seasons, and the Seraya, in Rootbound's paper style.
// Writes ketapang.webp and ketapang.json (frames as x, y, width, height, anchor x, anchor y, 2 px per map unit).
// t_catappa has two frames, still and swinging, for each season in SEASONS; t_seraya has three: still, half a swing, a full swing.
const{chromium}=require('playwright'),fs=require('fs'),http=require('http');
/* red: share of the leaves that have turned. leaf: size of the leaves, 0 for a bare crown. young: fresh green. bloom: flower spikes. nuts: sea almonds */
const SEASONS=[{red:0},{red:.2},{red:.4},{red:.6},{red:.8},{red:1},{leaf:0},{leaf:.55,young:1},{leaf:.85,young:1,bloom:1},{leaf:1,nuts:1}];
(async()=>{const[,,R,O]=process.argv,html=fs.readFileSync(R+'/index.html','utf8').replace(/\nconst DRAW=\{/,'\nconst DRAW=window.DRAW={').replace(/\nfunction paper\(/,'\nwindow.PF=()=>[paper,flat,pieces];function paper(');
const s=http.createServer((q,r)=>{r.writeHead(q.url==='/'?200:404,{'content-type':'text/html'});r.end(q.url==='/'?html:'')}).listen(0,'127.0.0.1');await new Promise(r=>s.once('listening',r));
const b=await chromium.launch(),p=await b.newPage();await p.route(/^https/,r=>r.abort());await p.goto('http://127.0.0.1:'+s.address().port+'/',{waitUntil:'commit'});await p.waitForFunction('window.DRAW&&window.PF',null,{timeout:15000});await p.waitForTimeout(800);
const r=await p.evaluate(SEASONS=>{const[paper,flat,pieces]=PF(),TAU=Math.PI*2,it=[],mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},H=x=>{const v=Math.sin(x*12.9898+4.1)*43758.5453;return v-Math.floor(v)};
 const GREEN=['#2e9a3a','#3fae45','#24823a','#58b84c'],YOUNG=['#8fd05a','#a9dc6c','#76c250','#c3e47c'],TURN=['#e8b23a','#e8862e','#d9542b','#c8321e','#a81e1e'];
 /* Terminalia catappa: a straight trunk on small buttresses, branches in flat whorls one above the other like a pagoda, and big leaves in rosettes at their ends */
 const ketapang=(q,a)=>{const P=[],L=q.leaf??1,bark='#7a5a3e',wood='#6b4a30';let n=0;const stem=(pts,w,col)=>P.push({k:'stem',pts,w,col});
  for(const x of[-21,-12,12,21])stem([[x*.22,-16],[x*.6,-5],[x,0]],4.4,wood);stem([[0,-3],[-1.2,-66],[0,-134]],11,bark);stem([[-2.4,-8],[-3.4,-50],[-1.6,-96]],2,'#94724f');
  for(const[y,x]of[[-30,1],[-62,-3],[-84,2]])stem([[x-1.6,y],[x+2,y-.6]],1.1,wood);
  const spots=[];[[-50,60,15],[-77,48,14.5],[-101,33,13.5],[-121,17,12]].forEach(([y,w,z],i)=>{const dip=a*(8-i*2);
   for(const m of[-1,1]){const X=m*w,Y=y-7+(m>0?dip:dip*.4);stem([[0,y+7],[X*.55,y+dip*.3],[X,Y+3]],3.6-i*.4,wood);for(const f of[[.36,.7],[.36,.7],[.5],[]][i]){stem([[X*(f-.08),y+3],[X*f,Y-4]],2,wood);spots.push([X*f,Y-5,z-2,i])}spots.push([X,Y,z,i])}});spots.push([0,-133,12,4]);
  spots.sort((a,b)=>a[2]-b[2]);
  if(!L)for(const[x,y]of spots){for(let j=0;j<3;j++)stem([[x,y+3],[x+(j-1)*4,y-3-H(x+j)*3]],1.4,wood)}
  for(const[x,y,z]of spots){const s=H(x*1.7+y)*TAU;
   if(L)for(let j=0;j<7;j++){const h=H(n*3.7+1.3),i=n++;let c=(q.young?YOUNG:GREEN)[Math.floor(H(i*5.1)*4)];
     if(q.red&&h<q.red*1.02)c=TURN[Math.min(4,Math.floor((q.red-h)*4+H(i*2.3)*2.4))];
     const an=s+j/7*TAU+a*.12;P.push({k:'leaf',x:x+Math.cos(an)*1.5,y:y+Math.sin(an)*1,len:z*(.55+.45*L)*(j%2?.86:1),wid:z*(.55+.45*L)*.43,ang:an,col:c})}
   if(q.nuts)for(const m of[-1,1]){const X=x+m*(3.4+H(x+m)*1.6),Y=y+9+H(y+m)*4;stem([[x+m,y+2],[X,Y-4]],.9,'#6a7a3a');P.push({k:'almond',x:X,y:Y,r:5.6,ang:Math.PI/2-m*.3,col:H(x*3+m)<.5?'#b5476a':'#9cc24a'})}}
  if(q.bloom)for(const[x,y,z]of spots)for(const m of[-1,1]){const l=13+H(x+m)*4,X=x+m*2.6,tx=X+m*2.4;stem([[X,y-2],[tx,y-2-l]],1.1,'#9aa86a');for(let j=1;j<=6;j++){const f=.28+j*.12;P.push({k:'blob',x:X+(tx-X)*f+(j%2?1:-1)*1,y:y-2-l*f,rx:1.5,col:j%2?'#fffaf0':'#f1ecd0'})}}
  return P};
 const add=(n,i,draw)=>{const N=900,c=mk(N,N),g=c.getContext('2d');g.translate(450,800);draw(g);flat(g);const d=g.getImageData(0,0,N,N).data;let x0=N,y0=N,x1=0,y1=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(d[(y*N+x)*4+3]>2){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  if(x0<1||y0<1||x1>N-2||y1>N-2)throw Error('clipped '+n);it.push({n,i,c,x:x0-1,y:y0-1,w:x1-x0+3,h:y1-y0+3})};
 SEASONS.forEach((q,i)=>[0,1].forEach(a=>add('t_catappa',i*2+a,g=>{const z=1.24;g.scale(2*z,2*z);paper(g,2*z);g.rotate(a*.025);pieces(g,ketapang(q,a),0)})));
 [0,.5,1].forEach((a,i)=>add('t_seraya',i,g=>{const z=1.2;g.scale(2*z,2*z);paper(g,2*z);DRAW.shorea(g,.4,0,a,0,{})}));
 it.sort((a,b)=>b.h-a.h);let x=0,y=0,h=0;const W=2000;for(const o of it){if(x+o.w>W){x=0;y+=h+2;h=0}o.X=x;o.Y=y;x+=o.w+2;h=Math.max(h,o.h)}
 const A=mk(W,y+h),g=A.getContext('2d'),J={};for(const o of it){g.drawImage(o.c,o.x,o.y,o.w,o.h,o.X,o.Y,o.w,o.h);(J[o.n]||=[])[o.i]=[o.X,o.Y,o.w,o.h,450-o.x,800-o.y]}
 return{a:A.toDataURL('image/webp',.86),j:J,t:A.toDataURL(),s:[A.width,A.height]}},SEASONS);
fs.writeFileSync(O+'/ketapang.webp',Buffer.from(r.a.split(',')[1],'base64'));fs.writeFileSync(O+'/ketapang.json',JSON.stringify(r.j));if(process.argv[4])fs.writeFileSync(process.argv[4],Buffer.from(r.t.split(',')[1],'base64'));
console.log(r.s,fs.statSync(O+'/ketapang.webp').size);await b.close();s.close()})();
