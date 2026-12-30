// Geometry is built once per species and detail level. Each articulated group
// becomes one indexed, vertex-painted mesh shared by all copies on the field.
import * as T from 'three'
const {sin,cos,PI}=Math, tau=2*PI
const V=(...p)=>new T.Vector3(...p), C=c=>new T.Color(c)
export function sculpt(species,detail){
 const pieces={},cat=species===0,divine=species===5
 let seed=species+99
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function group(name,create){
  const pos=[],rgb=[],idx=[]
  function surface(n,m,sample,wrap=true){
   const count=wrap?n:n+1,base=pos.length/3
   for(let j=0;j<=m;j++)for(let i=0;i<count;i++){
    const [p,c]=sample(i/n,j/m,j)
    pos.push(p.x,p.y,p.z);rgb.push(c.r,c.g,c.b)
    if(j<m&&i<n){
     const a=base+j*count+i,b=base+j*count+(i+1)%count
     idx.push(a,a+count,b,b,a+count,b+count)
    }
   }
  }
  // Ellipsoids with procedural coat markings in local coordinates.
  function oval(c,x,y,z,w,h=w,d=w,roll=0,paint=null,res=14,tilt=0){
   const n=detail?res:Math.max(5,res>>1),q=new T.Quaternion().setFromEuler(new T.Euler(tilt,0,roll))
   const center=V(x,y,z)
   surface(n,Math.ceil(n*.7),(u,v)=>{
    const a=tau*u,b=PI*(v-.5),X=cos(a)*cos(b),Y=sin(b),Z=sin(a)*cos(b)
    const tint=paint?paint(X,Y,Z):c
    return [V(w*X,h*Y,d*Z).applyQuaternion(q).add(center),C(tint).multiplyScalar(.86+.14*Y)]
   })
  }
  // Parallel transported cross sections keep the grain continuous on bends.
  function stem(c,points,radii,sides=9,ridges=0){
   const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)))
   const steps=(points.length-1)*(detail?4:2),frames=curve.computeFrenetFrames(steps,false)
   const centers=curve.getSpacedPoints(steps)
   surface(detail?sides:Math.max(4,sides>>1),steps,(u,v,j)=>{
    const a=u*tau,k=v*(radii.length-1),l=Math.floor(k),f=k-l
    const grain=ridges*(.65*sin(7*a+v*4)+.35*sin(13*a+v*7))
    const r=Math.max(.012,(radii[l]*(1-f)+(radii[l+1]??0)*f)*(1+grain))
    return [centers[j].clone().addScaledVector(frames.normals[j],cos(a)*r).addScaledVector(frames.binormals[j],sin(a)*r),
     C(c).multiplyScalar((.73+.27*v)*(1+grain*2))]
   })
  }
  function leaf(x,y,z,a,len,w,rise,c,broad=false){
   const X=cos(a),Z=sin(a),light=C(c).lerp(C(0xffe066),.13)
   const large=detail&&len>6
   surface(large?6:2,large?7:3,(u,v)=>{
    const side=large?[-1,-.48,-.041,0,.041,.48,1][Math.round(u*6)]:u*2-1,span=w*side*Math.pow(sin(PI*v),broad?.51:.8)*(broad?.56+.85*v:1)
    const mid=large&&u===.5
    const h=rise*v+len*.19*sin(PI*v)-w*.29*Math.abs(side)+.08*span
    const tone=C(c).lerp(light,v).multiplyScalar((.55+.6*v)*(side<0?.93:1.04))
    if(mid)tone.lerp(C(0xffec73),.45)
    return [V(x+X*len*v-Z*span,y+h+(mid?.16:0),z+Z*len*v+X*span),tone]
   },false)
  }
  create(oval,stem,leaf)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere()
  pieces[name]=g
 }
 if(species<2){
  const coat=cat?0xf29746:0x97aaba,white=cat?0xfff4d9:0xdde8ee,ink=0x292032,stripe=cat?0xb34a1e:0x505b70
  const mask=0x283141,paw=cat?white:mask
  group('body',(o,t)=>{
   o(coat,0,19,-6,cat?15:12,cat?17:21,cat?17:13,0,(x,y,z)=>C(coat).lerp(C(stripe),cat?T.MathUtils.smoothstep(Math.abs(x),.58,.86)*T.MathUtils.smoothstep(cos(14*z+4*y),.15,.8):0).lerp(C(white),T.MathUtils.smoothstep(z,.46,.66)),42)
   for(const s of [-1,1]){
    o(coat,s*(cat?12:14),cat?11:12,cat?-6:0,7,cat?10:13,11,-s*(cat?.18:.48))
    o(paw,s*(cat?14:17),4,cat?1:7,6,4,8)
   }
   o(white,0,19,7,11,13,8)
   o(cat?0x048982:0xab3520,0,cat?26:30,7,16,4,15)
   t(0xb9721b,[[0,cat?26:30,20],[0,26,21],[0,24,21]],[1.25,1.25,1.25])
   o(0xe49521,0,22,21,4,4,3.5);o(0xffe995,-1,23,24,1.3)
   t(ink,[[-1,21,24],[0,21.5,24.6],[1,21,24]],[.3,.4,.3])
  })
  for(const s of [-1,1])group(s<0?'left':'right',(o,t)=>{
   o(coat,s*10,cat?22:28,6,5.85,6,5.85)
   t(coat,[[s*10,cat?22:28,6],[s*(cat?11:15),14,10],[s*9,5,14]],[5.8,4.6,4])
   o(paw,s*9,4,15,5.8,4.5,6)
   for(let j=-1;j<=1;j++)o(paw,s*9+j*2.6,3.2,19,1.9,2.6,2.4)
  })
  group('tail',(o,t)=>{
   const p=cat?[[0,0,0],[14,0,-8],[26,5,-7],[30,18,-5],[26,27,-4],[21,28,-3]]:[[0,0,0],[13,-2,-12],[27,1,-10],[34,12,-7],[33,31,-6],[26,43,-9],[18,41,-11]]
   t(coat,p,p.map((_,j)=>cat?4.4-.14*j:3.4-.22*j),16)
   if(cat){
    for(const j of [2,3,4]){
     const v=V(...p[j]),a=V(...p[j+1]).sub(V(...p[j-1])).normalize()
     t(stripe,[v.clone().addScaledVector(a,-2).toArray(),p[j],v.clone().addScaledVector(a,2).toArray()],[4,4.27,4],14)
    }
    t(white,[[26,27,-4],[21,28,-3],[18,27,-2]],[3.95,4,1])
    o(white,20,28,-3,3.7)
   }else o(stripe,18,41,-11,2.2)
  })
  group('head',(o,t)=>{
   if(!cat){
    for(let i=-5;i<=5;i++){
     const x=i*2.55
     t(i%2?coat:white,[[x,9,0],[x*.88,17,-1],[x*.52+5,28-Math.abs(i)*2.15,-6]],[5,3.5,0],12)
    }
   }
   for(const s of [-1,1]){
    if(cat){
     for(const inner of [false,true]){
      const z=inner?5:0
      t(inner?0xf28b78:coat,[[s*12,8,z],[s*14,14,z],[s*17,22,2]],[inner?5:8,inner?3.8:6,0.3],18)
     }
    }else{
     o(stripe,s*17,0,0,6,7,4);o(0xd69286,s*18,0,2,3.6,4.5,2.6)
     for(let j=0;j<5;j++)t(j%2?white:coat,[[s*12,3-j*2,4],[s*17,-j*2,6],[s*(22-j*.8),-j*3,4]],[5,3,.1])
    }
   }
   o(coat,0,0,0,19,16,16,0,(x,y,z)=>{
    if(!cat)return y<-.4?white:coat
    const bib=T.MathUtils.smoothstep(-.17+.43*Math.exp(-28*x*x)-y,-.05,.05)*T.MathUtils.smoothstep(z,-.32,.42)
    if(y>.34&&z>0&&Math.abs(x)<.51){
     const cut=cos(23*x+y*.8)-(.69-.45*y)
     return C(coat).lerp(C(stripe),T.MathUtils.smoothstep(cut,-.43,.4)*T.MathUtils.smoothstep(y,.34,.52))
    }
    const side=T.MathUtils.smoothstep(Math.abs(x),.7,.92)*(1-T.MathUtils.smoothstep(y,.22,.44))
    return C(coat).lerp(C(stripe),side*T.MathUtils.smoothstep(cos(23*y+3*z),.1,.9)).lerp(C(white),bib)
   },detail?112:32)
   if(!cat)o(mask,0,-1,5,16.7,13.6,12.8,0,null,34)
   for(const s of [-1,1]){
    o(cat?white:0x657081,s*3.4,-5.1,15,5.7,4.5,3.6)
    if(cat&&detail)for(let j=0;j<3;j++){
     o(0x865233,s*(5+j),-4.5-j*.6,18,.35)
     t(0xfff7df,[[s*6,-5-j,17],[s*15,-4-j*2,17],[s*26,-3-j*3.4,14]],[.24,.18,.02],5)
    }
    t(cat?stripe:white,[[s*6,7,14],[s*9,8,13],[s*12,7,11]],[.15,1,.1],8)
    t(ink,[[0,-5,18.6],[s*1.9,-6.7,18.8],[s*4,-6,18.6]],[.35,.42,.15],8)
   }
   o(ink,0,-3.7,18.5,2.65,1.7,1.35)
   o(cat?0xe57869:0x525063,0,-3.43,19,2.4,1.33,1.12)
   o(0xffc2af,-.65,-3,20,.6,.32,.3)
  })
  group('eyes',o=>{
   for(const s of [-1,1]){
    const z=cat?13.8:15.5
    o(0x241c29,s*8,0,z,4.5,5.4,2.9,0,null,24)
    o(cat?0x52b692:0xe09740,s*8,-.4,z+1.36,3.8,4.45,2.2,0,null,24)
    o(0x100e1a,s*8,.3,z+2.12,3.15,3.97,1.87,0,null,24)
    o(0xffffff,s*8-1.25,2,z+3.65,1.32);o(0xfffbef,s*8+1.7,-1.4,z+3.65,.58)
   }
  })
  return pieces
 }
 const fruit=species===3,bloom=species===4
 const wood=divine?0x93422b:fruit?0x63362c:0x85503a
 const palette=divine?[0x075b46,0x11804f,0x39a649,0x91bf3c]:fruit?[0x053e3b,0x06624b,0x21915a,0x56ad4a]:bloom?[0x36752c,0x6e9d20,0x97b91b,0xbccf3a]:[0x125339,0x21814a,0x58a942,0x9acc3c]
 const tips=[]
 group('wood',(o,t)=>{
  t(wood,[[0,-1,0],[3,19,0],[-3,37,3],[3,60,-2],[0,divine?104:75,0]],divine?[16,11,8,5,1]:[11,7,5,4,1],36,.135)
  for(let j=0;j<(divine?13:8);j++){
   const a=j*2.4,r=17+random()*12,x=cos(a)*r,z=sin(a)*r,h=divine?-5-random()*16:0
   t(wood,[[1,23,1],[x*.26,9,z*.26],[x*.66,2,z*.66],[x,h,z],
    divine?[x*1.13+7*cos(2*a),h-4-random()*10,z*1.12+9*sin(3*a)]:[x*.87,h,z*.95]],[4,5,3,1.3,.1],12,.12)
   if(divine){
    const u=cos(a),v=sin(a)
    t(0xffbd47,[[u*7,33,v*7],[u*13,15,v*13],[x*.68+u*2,5,z*.68+v*2],[x,h,z]],[.18,1.12,.9,0],7)
    t(wood,[[x*.57,2,z*.57],[x*.8+5*v,h*.4,z*.8-5*u],[x*.95+8*v,h-6,z*.95-8*u]],[2.7,1.4,.05],8)
   }
  }
  const rows=divine?[[6,40,49],[6,69,53],[5,94,42],[4,108,28]]:fruit?[[7,39,30],[6,56,25],[4,72,16],[1,82,0]]:bloom?[[9,52,43],[7,66,32],[4,76,15]]:[[6,46,34],[6,64,28],[4,80,16],[1,87,0]]
  for(const [level,[count,y,r]] of rows.entries())for(let j=0;j<count;j++){
   const a=j*tau/count+level*2.31+random()*.3,R=r*(.84+.3*random()),X=cos(a),Z=sin(a),Y=y+random()*5
   const x=R*X,z=R*Z
   t(wood,[[0,Y-24,0],[x*.38,Y-12,z*.38],[x*.8,Y-8,z*.8],[x,Y,z]],[4.4,3.2,2,1],12,.09)
   for(const s of [-1,0,1]){
    const u=x-s*Z*10-s*s*X*6,v=z+s*X*10-s*s*Z*6,h=Y+random()*6
    if(s)t(wood,[[x*.66,Y-9,z*.66],[u*.92,h-6,v*.92],[u,h,v]],[2,1.4,.45],7)
    tips.push([u,h,v,a,level])
   }
  }
 })
 group('crown',(o,t,leaf)=>{
  for(const [j,[x,y,z,a,level]] of tips.entries()){
   const n=detail?14:7
   for(let k=0;k<n;k++){
    const b=k*2.4+a,amount=random()
    let c=palette[Math.min(3,Math.floor(amount*2.2+level*.4+k/n*.9))]
    if(divine&&random()<.17)c=random()<.5?0xf04c1b:0xffb824
    const length=(divine?19:fruit?15:17)*(.73+random()*.5)
    leaf(x,y,z,b,length,(divine?6.6:4.9)*(detail?1:1.35),length*(k/n*(divine?.72:1.2)-.38),c,divine)
   }
   if(fruit&&j%3===1){
    const u=x+cos(a)*10,v=z+sin(a)*10
    t(0x617c2e,[[x,y,z],[u,y-3,v],[u,y-7,v]],[1,.85,.7])
    o(0x70265f,u,y-10,v,5.2,5.1,5.2,0,(X,Y,Z)=>Y>.25?0xa34786:0x581445,18)
    for(let k=0;k<4;k++)o(0x8bba36,u+2*cos(k*PI/2),y-5.5,v+2*sin(k*PI/2),2.6,1.2,2.6,0,null,8)
   }
   if(bloom||species===2&&j%2){
    const n=bloom?(detail?5:2):2
    for(let k=0;k<n;k++){
     const r=random()*8,b=k*2.4,s=bloom?2.05:1.6
     const X=x+cos(a)*9+cos(b)*r,Y=y+3+sin(k)*4,Z=z+sin(a)*9+sin(b)*r
     const petal=bloom?(k%3?0xffc213:0xffe43b):0xfff8db
     if(detail){
      t(0x92a329,[[x,y,z],[X,Y,Z]],[.4,.13],4)
      for(let l=0;l<5;l++){
       const ang=l*tau/5
       leaf(X,Y,Z,ang,s*1.8,s*.86,s*.55,petal,true)
      }
     }
     o(detail?0xf79512:petal,X,Y+.7,Z,detail?s*.69:s*1.9,s*.83,detail?s*.69:s*1.9,0,null,6)
    }
   }
  }
 })
 return pieces
}
