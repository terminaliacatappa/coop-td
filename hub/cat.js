/* The hub's cat: the rigged model from Rootbound After (model.js there), with its coats and faces. Shared by the page and hub/worker.js. */
(()=>{

/* Loads freddie.glb, plays its clips and draws it either smooth or as pixel art. Software rasterization, no libraries. */
const PAL=['#1c120e','#33221a','#4d3524','#6e4b2f','#8f6539','#b08148','#cda468','#e8cd9c','#fbf3e2','#b5743c','#cf7a66','#dcb62c','#f3de72'];
function parseGLB(buf){
  const d=new DataView(buf),n=d.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,n))),o=28+n;
  const T={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},S={SCALAR:1,VEC3:3,VEC4:4,MAT4:16};
  j.read=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView];return new T[a.componentType](buf.slice(o+v.byteOffset,o+v.byteOffset+v.byteLength))};
  j.size=i=>S[j.accessors[i].type];return j}
const mul=(a,b)=>{const r=new Float32Array(16);for(let c=0;c<4;c++)for(let i=0;i<4;i++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+i]*b[c*4+k];r[c*4+i]=s}return r};
const trs=(t,q)=>{const[x,y,z,w]=q;return new Float32Array([1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),0,2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),0,2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y),0,t[0],t[1],t[2],1])};
function Freddie(canvas,glb){
  const G=parseGLB(glb),nodes=G.nodes,joints=G.skins[0].joints,ibm=G.read(G.skins[0].inverseBindMatrices),par=nodes.map(()=>-1);nodes.forEach((n,i)=>(n.children||[]).forEach(c=>par[c]=i));
  const clips={};for(const a of G.animations){const c=clips[a.name]={dur:0,ch:[]};for(const h of a.channels){const s=a.samplers[h.sampler],t=G.read(s.input);c.dur=t[t.length-1];c.ch.push({n:h.target.node,p:h.target.path,t,v:G.read(s.output)})}}
  const HEAD=nodes.findIndex(n=>n.name==='head');
  const A=G.meshes[0].primitives[0],idx=G.read(A.indices),raw={};
  for(let key in A.attributes)raw[key]=G.read(A.attributes[key]);
  let data=raw;
  const light=new Float32Array(raw.POSITION.length),rest=raw.POSITION;
  const size=120;
  const screen=new Float32Array(raw.POSITION.length),color=screen.slice(),depth=new Float32Array(size*size),flat=new Float32Array(joints.length*16);
  const off=typeof document==='undefined'?new OffscreenCanvas(size,size):document.createElement('canvas');off.width=off.height=size;
  const ctx=off.getContext('2d'),out=canvas.getContext('2d'),img=ctx.createImageData(size,size),pixels=img.data,gamma=Float32Array.from({length:65536},(_,i)=>255*(i/65535)**(1/2.2));
  function sample(name,time){const c=clips[name],t=((time%c.dur)+c.dur)%c.dur,R=nodes.map(n=>[n.translation||[0,0,0],[0,0,0,1]]);
    for(const h of c.ch){let i=0;while(i<h.t.length-2&&h.t[i+1]<=t)i++;const u=(t-h.t[i])/(h.t[i+1]-h.t[i]),k=h.p==='rotation'?4:3,o=[];let s=0;for(let a=0;a<k;a++){o[a]=h.v[i*k+a]*(1-u)+h.v[(i+1)*k+a]*u;s+=o[a]*o[a]}if(k===4){s=Math.sqrt(s);R[h.n][1]=o.map(a=>a/s)}else R[h.n][0]=o}return R}
  const nl=(a,b,u)=>{const s=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]<0?-1:1,o=a.map((v,i)=>v*(1-u)+b[i]*s*u),l=Math.hypot(...o);return o.map(v=>v/l)};
  const mixPose=(start,end,t)=>end.map((r,i)=>[
    r[0].map((v,k)=>start[i][0][k]*(1-t)+v*t),nl(start[i][1],r[1],t)
  ]);
  let lastPose;
  function draw(o){
    let R=sample(o.clip,o.time);
    if(o.runWeight>0)R=mixPose(R,sample('Run',o.runTime),o.runWeight);
    if(o.hopWeight>0)R=mixPose(R,sample('Pounce',o.hopTime),o.hopWeight);
    if(o.fromPose&&o.blend<1)R=mixPose(o.fromPose,R,o.blend);
    lastPose=R;
    if(o.lift){
      // Raise the skeleton in world space while the shadow stays on the ground.
      R[0][0][1]+=o.lift;
    }
    const W=[],hs=o.headScale||1,ht=(o.headTurn||0)*Math.PI/360,hl=-(o.headLift||0)*Math.PI/360,world=i=>W[i]||(W[i]=par[i]<0?trs(...R[i]):mul(world(par[i]),i===HEAD?mul(trs(...R[i]),trs([0,0,0],[Math.cos(ht)*Math.sin(hl),Math.sin(ht)*Math.cos(hl),-Math.sin(ht)*Math.sin(hl),Math.cos(ht)*Math.cos(hl)]).map((v,k)=>k<12?v*hs:v)):trs(...R[i])));joints.forEach((j,k)=>flat.set(mul(world(j),ibm.subarray(k*16,k*16+16)),k*16));
    const w=canvas.width,h=canvas.height,y=o.yaw*Math.PI/180,p=o.pitch*Math.PI/180,E=[Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p)],X=[Math.cos(y),0,-Math.sin(y)],U=[-Math.sin(y)*Math.sin(p),Math.cos(p),-Math.cos(y)*Math.sin(p)];
    const s=o.scale*size/600,c=o.cy??.6,cz=o.cx??-.15;
    const L=[X[0]*-.35+U[0]*.75+E[0]*.56,X[1]*-.35+U[1]*.75+E[1]*.56,X[2]*-.35+U[2]*.75+E[2]*.56];
    const P=data.POSITION,C=data.COLOR_0,K=raw.JOINTS_0,B=raw.WEIGHTS_0,N=raw.NORMAL;
    const divisor=B instanceof Uint16Array?65535:B instanceof Uint8Array?255:1;
    depth.fill(-100);pixels.fill(0);
    for(let i=0,a=0;i<P.length;i+=3,a+=4){
      let x=0,y=0,z=0,lit=0;
      for(let b=a;b<a+4;b++){
        const wt=B[b]/divisor;if(!wt)continue;
        const m=K[b]*16;
        for(let t=0;t<3;t++){
          let v=m+t;
          const pos=wt*(flat[v]*P[i]+flat[v+4]*P[i+1]+flat[v+8]*P[i+2]+flat[v+12]);
          if(t===0)x+=pos;else if(t===1)y+=pos;else z+=pos;
          lit+=L[t]*wt*(flat[v]*N[i]+flat[v+4]*N[i+1]+flat[v+8]*N[i+2]);
        }
      }
      y-=c;z-=cz;
      screen[i]=size/2+s*(X[0]*x+X[2]*z);screen[i+1]=size/2-s*(U[0]*x+U[1]*y+U[2]*z);screen[i+2]=x*E[0]+y*E[1]+z*E[2];
      // Diffuse skylight with a low contrast range, including on white coats.
      const k=.89+.13*Math.max(-1,Math.min(1,lit));
      light[i]=k;for(let t=0;t<3;t++)color[i+t]=Math.min(255,gamma[C[a+t]]*k);
    }
    for(let f=0;f<idx.length;f+=3){
      const a=idx[f]*3,b=idx[f+1]*3,h=idx[f+2]*3;
      const x=screen[a],y=screen[a+1],x1=screen[b],y1=screen[b+1],x2=screen[h],y2=screen[h+1];
      const dx=x1-x,dy=y1-y,ex=x2-x,ey=y2-y,det=dx*ey-dy*ex;if(!det)continue;
      // Most subpixel triangles miss the sample grid entirely.
      const start=Math.max(0,Math.ceil(Math.min(x,x1,x2))),endX=Math.min(size-1,Math.max(x,x1,x2));
      if(start>endX)continue;
      const endY=Math.min(size-1,Math.max(y,y1,y2));
      for(let j=Math.max(0,Math.ceil(Math.min(y,y1,y2)));j<=endY;j++)for(let i=start;i<=endX;i++){
        const u=((i-x)*ey-(j-y)*ex)/det,v=((j-y)*dx-(i-x)*dy)/det,r=1-u-v;
        if(u<0||v<0||r<0)continue;
        const q=j*size+i,z=screen[a+2]*r+screen[b+2]*u+screen[h+2]*v;if(depth[q]>=z)continue;
        depth[q]=z;
        if(data.paint && data.fur[a]){
          const X=rest[a]*r+rest[b]*u+rest[h]*v,Y=rest[a+1]*r+rest[b+1]*u+rest[h+1]*v,Z=rest[a+2]*r+rest[b+2]*u+rest[h+2]*v;
          const col=data.paint(X,Y,Z),shade=Math.round(16*(light[a]*r+light[b]*u+light[h]*v))/16;
          for(let t=0;t<3;t++)pixels[q*4+t]=col[t]*shade;
        }else for(let t=0;t<3;t++)pixels[q*4+t]=color[a+t]*r+color[b+t]*u+color[h+t]*v;
        pixels[q*4+3]=255;
      }
    }
    for(let i=size+1;i<depth.length-size-1;i++){
      const front=Math.max(depth[i-1],depth[i+1],depth[i-size],depth[i+size]);
      if(front>-99&&front-depth[i]>.32){
        let m=depth[i]<-99?0:.56;
        for(let t=0;t<3;t++)pixels[i*4+t]=pixels[i*4+t]*m+[31,21,21][t]*(1-m);
        pixels[i*4+3]=255
      }
    }
    ctx.putImageData(img,0,0);out.clearRect(0,0,w,h);
    out.save();out.scale(w/600,h/600);
    out.fillStyle='#13211e46';out.beginPath();out.ellipse(300,300+o.scale*c*Math.cos(p),o.scale*.76,o.scale*.17,0,0,7);out.fill();
    out.imageSmoothingEnabled=false;out.drawImage(off,0,0,600,600);out.restore()
  }
  return {draw,clips,get pose(){return lastPose},update(d){data=morph(raw,d)}}
}
function morph(r,d){
 const fur=new Uint8Array(r.POSITION.length),p=r.POSITION.slice(),c=r.COLOR_0.slice(),k=r.JOINTS_0,w=r.WEIGHTS_0;
 const lin=hex=>[1,3,5].map(i=>Math.pow((parseInt(hex.slice(i,i+2),16)/255+.055)/1.055,2.4)*65535);
 const coat=lin(d.coat),tip=lin(d.mark),eye=lin(d.eye);
 for(let i=0;i<p.length/3;i++){
 let h=i*4,a=i*3,m=h;for(let b=h+1;b<h+4;b++)if(w[b]>w[m])m=b;
 let j=k[m],x=p[a],y=p[a+1],z=p[a+2],s=Math.sign(x),u=Math.abs(x);
 let f=d.fur/100-.5;
 if(j<4){p[a]*=1+(d.build-50)*.005+f*.25;p[a+1]+=(y-.62)*f*.22}
 if(j==6||j==7){
 let t=Math.max(0,(y-1.07)/.32);
 p[a]+=s*t*(d.angle-50)*.002;
 p[a+1]+=(d.ears-50)*.003*t;
 if(d.earType==='Folded'){p[a+2]+=.20*t*t;p[a+1]-=.24*t*t}
 if(d.earType==='Round'){p[a+1]-=.108*t*t;p[a]+=s*(u-.21)*t*.72}
 }
 if([12,16,19,23].includes(j)){
 let q=(d.paws-50)*.006
 p[a]+=(x-s*.16)*q;p[a+2]+=(z-(z>0?.32:-.42))*q;p[a+1]*=1+q*.5
 if(d.toes==='Wide')p[a]+=(x-s*.16)*.34
 if(d.toes==='Long')p[a+2]+=(z-(z>0?.3:-.44))*.45
 }
 if(j>=24){
 let v=Math.min(1,Math.max(0,(-z-.56)*1.3)),l=d.tail/100+.5;
 p[a+2]=-.56+(z+.56)*l;p[a+1]=.7+(y-.7)*l;
 let t=(d.plume-50)*.011+f*.38;
 p[a]*=1+t;p[a+1]+=(y-.7-Math.max(0,-z-.8)*.69)*t*.42;
 if(d.curve==='Hook')p[a]+=v*v*.53;
 if(d.curve==='Bob') {p[a+2]=-.56+(z+.56)*.34*l;p[a+1]=.7+(y-.7)*.42*l;p[a]*=.76}
 }
 if(j>=4&&j<=9){
   // Reshape cheek tufts, skull and muzzle together with the eyelids and nose.
   const chin=Math.min(1,Math.max(0,(1.06-y)*4)),edge=Math.max(0,u-.2),snout=Math.max(0,z-.69);
   const [wide,tall,trim,jaw,depth]=faces[d.face]||faces.Freddie;
   p[a]=p[a]*(wide+jaw*chin)-s*edge*trim;
   p[a+1]=.96+(p[a+1]-.96)*tall+edge*trim*.54;
   p[a+2]+=snout*depth;
   // Only the outer cheek fringe moves. Keep the eye sockets, muzzle and ears fixed.
   if(j===4||j===5){
     const fluff=((d.floof??50)-50)/50;
     const tuft=Math.max(0,u-.20)*Math.min(1,Math.max(0,(1.06-y)*6));
     const extension=fluff*tuft*(fluff<0?.76*Math.max(.12,wide+jaw*chin-trim):.76);
     p[a]+=s*extension;
     p[a+1]-=extension*.52;
     p[a+2]+=extension*.21;
   }
 }
 let R=c[h],G=c[h+1],B=c[h+2],iris=R===46903&&G===30656,protectedPart=iris||R===65535||B>G*.64&&j<10||R<650||R===64372;
 // Freddie's cream muzzle shares a colour with the separate whisker mesh.
 const muzzle=(R===64372&&G===60396&&B===52884&&u<.11&&y<.9)||
   (R>48000&&R!==64372&&u<.16&&y<.95&&z>.73);
 fur[a]=muzzle||!(iris||R===65535||R===396||R===1156||R===40891||R===2773||R===45473||R===64372);
 let stamp=d.pattern==='Socks'&&y<.17||d.pattern==='Bib'&&(y<.16||j<=4&&z>.31&&u<.19&&y<.8)||d.pattern==='Points'&&(j===6||j===7||j===27||y<.17)||d.pattern==='Bands'&&((j<=3&&Math.cos(26*z)>0)||(j>=24&&Math.cos(27*z)>.1));
 for(let b=0;b<3;b++){
 if(iris)c[h+b]=eye[b];
 else if(muzzle)c[h+b]=coat[b];
 else if(!protectedPart){
 let val=c[h+b];
 if(d.coat!=='#c99d62')val=coat[b]*Math.pow(R/38278,.85);
 if(stamp)val=tip[b]*(.72+.28*R/38278);
 c[h+b]=Math.min(65535,val)
 }}
 }
 return {POSITION:p,COLOR_0:c,fur,paint:d.style==="Original"?null:makePaint(d)}
}
const faces={
 Freddie:[1,1,0,0,0], Round:[1.12,1.07,.96,.05,-.24],
 Wedge:[.94,1.12,.57,-.23,.36], Broad:[1.2,.87,.58,.09,-.12],
 Kitten:[1.08,.85,.91,-.05,-.4], Lynx:[1.04,1.16,.12,-.09,.23]
};
// Sample the coat in bind space so its markings follow the moving mesh.
function makePaint(d){
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 const base=rgb(d.coat),ink=rgb(d.ink),accent=rgb(d.accent),white=rgb(d.mark);
 const {sin,cos,abs}=Math;
 return (x,y,z)=>{
   const ax=abs(x),head=z>.37&&y>.7,tail=z<-.69&&y>.48,paw=y<.17,
    points=paw||y>1.15&&head||z<-1.29||head&&z>.77,
    bib=z>.32&&ax<.19&&y<.81,mask=head&&z>.7&&ax>.04+(1.03-y)*.34;
   if(d.pattern==='Socks'&&paw||d.pattern==='Bib'&&(paw||bib)||d.pattern==='Points'&&points||d.pattern==='Bands'&&cos(26*z)>.1&&!head)return white;
   const noise=sin(11*x+7*z+2*sin(6*y))+cos(12*y-6*z)+.48*sin(19*z+9*y+4*x);
   const stripe=head?(y>1.02?cos(75*x+3*y)>.18:ax>.18&&cos(75*y+16*ax)>.2):tail?cos(29*(z-y*.5))>.1:cos(29*z+3*sin(5*y)+3*x)>.38;
   switch(d.style){
    case 'Calico':return paw||bib||noise<-.45?base:sin(8*z-7*x+3*y)+.35*noise>.4?ink:accent;
    case 'Tortie':return noise+sin(33*x+28*y-17*z)>.7?ink:noise< -1.55?accent:base;
    case 'Tabby':return stripe?ink:base;
    case 'Bengal':
    case 'Spotted':{
     if(tail||head)return stripe?ink:base;
     let a=z*5.1+.23*sin(y*12)+x*1.3,b=y*6+1.8*x+.12*cos(z*19);
     a+=.5*Math.round(b);let D=(a-Math.round(a))**2+(b-Math.round(b))**2;
     return D>.136?base:d.style==='Bengal'&&D<.048?accent:ink
    }
    case 'Tuxedo':return paw||bib||head&&z>.71&&ax<.06+(1-y)*.4?ink:base;
    case 'Colourpoint':return mask||points||tail||y<.27||head&&y>1.1?ink:base;
    case 'Harlequin':return tail||noise>1.05||head&&y>1.04&&x<0?ink:base;
    case 'Marbled':return sin(14*z+6*x+4*sin(y*8+z*4)+noise)>.25?ink:base;
    case 'Solid':default:return base
   }
 }
}
self.HubCat={rig:Freddie,faces:Object.keys(faces)};
})();
