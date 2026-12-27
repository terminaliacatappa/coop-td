// node bake.js <out dir> [contact sheet.png]: writes animals.webp and animals.json (frames as x, y, width, height, anchor x, anchor y, 2 px per map unit)
const{chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.setContent('<canvas>');await p.addScriptTag({content:fs.readFileSync(__dirname+'/draw.js','utf8')});
const r=await p.evaluate(()=>{const it=[];const one=(n,i,f,N=160,ax=80,ay=110,S=1.04*PX)=>{const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');g.translate(ax,ay);g.scale(S,S);f(g);
  const d=g.getImageData(0,0,N,N).data;let x0=N,y0=N,x1=0,y1=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(d[(y*N+x)*4+3]>2){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  if(x0<1||y0<1||x1>N-2||y1>N-2)throw Error('clipped '+n+i);it.push({n,i,c,ax,ay,x:x0-1,y:y0-1,w:x1-x0+3,h:y1-y0+3})};
 for(const k in CATS)for(let f=0;f<(k==='tiger'?10:9);f++)one('a_'+k,f,g=>cat(g,k,f),300,155,190);for(const k in APES)for(let f=0;f<9;f++)one('a_'+k,f,g=>monkey(g,k,f),200,100,150);
 one('d_cat',0,basket);one('d_monkey',0,crate);one('d_snack',0,snack);one('d_gift',0,gift);[0,.5,1].forEach((a,i)=>one('t_gaharu',i,g=>gaharu(g,a),320,150,290,2.3));[0,.5,1].forEach((a,i)=>one('t_rain',i,g=>rain(g,a),520,260,360,1.9));for(const k in OTTERS)for(let f=0;f<9;f++)one('a_'+k,f,g=>otter(g,k,f),260,130,180);for(const k in BILLS)for(let f=0;f<9;f++)one('a_'+k,f,g=>hornbill(g,k,f),340,160,220);for(let f=0;f<9;f++)one('a_gibbon',f,g=>gibbon(g,f),240,110,190);
 one('d_holt',0,holt);one('d_hollow',0,hollow);[0,.5,1].forEach((a,i)=>one('t_berembang',i,g=>berembang(g,a),420,200,320,2.3));
 for(let f=0;f<9;f++)one('a_pangolin',f,g=>pangolin(g,f),240,120,170);one('d_mound',0,mound);[0,.5,1].forEach((a,i)=>one('t_petai',i,g=>petai(g,a),420,190,340,2.4));[0,.5,1].forEach((a,i)=>one('t_flame',i,g=>flame(g,a),460,215,300,2.3));[0,.5,1].forEach((a,i)=>one('t_chengal',i,g=>chengal(g,a),460,190,420,2.1));
 for(let f=0;f<9;f++)one('a_orang',f,g=>orang(g,f),440,160,260);
 [0,.5,1].forEach((a,i)=>one('t_jelutong',i,g=>jelutong(g,a),420,170,370,2.1));[0,.5,1].forEach((a,i)=>one('t_tembusu',i,g=>tembusu(g,a),380,170,320,2.4));[0,.5,1].forEach((a,i)=>one('t_saga',i,g=>saga(g,a),380,180,300,2.4));
 it.sort((a,b)=>b.h-a.h);let x=0,y=0,h=0;const W=1280;for(const o of it){if(x+o.w>W){x=0;y+=h+2;h=0}o.X=x;o.Y=y;x+=o.w+2;h=Math.max(h,o.h)}
 const A=document.createElement('canvas');A.width=W;A.height=y+h;const g=A.getContext('2d'),J={};for(const o of it){g.drawImage(o.c,o.x,o.y,o.w,o.h,o.X,o.Y,o.w,o.h);(J[o.n]||=[])[o.i]=[o.X,o.Y,o.w,o.h,o.ax-o.x,o.ay-o.y]}
 const T=document.createElement('canvas');T.width=10*150;T.height=Object.keys(J).filter(n=>n[0]==='a').length*150;const t=T.getContext('2d');t.fillStyle='#7fae4c';t.fillRect(0,0,T.width,T.height);Object.keys(J).filter(n=>n[0]==='a').sort((a,b)=>0).forEach((n,r)=>J[n].forEach((q,i)=>t.drawImage(A,q[0],q[1],q[2],q[3],60+i*150-q[4],140+r*150-q[5],q[2],q[3])));
 return{a:A.toDataURL('image/webp',.86),j:J,t:T.toDataURL(),s:[A.width,A.height]}});
const o=process.argv[2],w=(f,d)=>fs.writeFileSync(o+'/'+f,Buffer.from(d.split(',')[1],'base64'));w('animals.webp',r.a);fs.writeFileSync(o+'/animals.json',JSON.stringify(r.j));if(process.argv[3])w(process.argv[3],r.t);console.log(r.s,fs.statSync(o+'/animals.webp').size);await b.close()})();
