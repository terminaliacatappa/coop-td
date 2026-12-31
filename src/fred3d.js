/* Freddie, the one unit that is a live 3D model. WebGL draws him small, the game's own canvas blows that up without smoothing, and so he is pixel art that can
   face any way. He only gets a new picture 12 to 16 times a second, like a sprite. src/freddie.glb is fetched once somebody has him, never before, so nothing
   gives him away. Without WebGL, or until the file is in, the flat a_freddie stands in. */
const FRED=(()=>{
/* Loads freddie.glb, plays its clips and draws it either smooth or as pixel art. Plain WebGL2, no libraries. */
const PAL=['#1c120e','#33221a','#4d3524','#6e4b2f','#8f6539','#b08148','#cda468','#e8cd9c','#fbf3e2','#b5743c','#cf7a66','#dcb62c','#f3de72'];
function parseGLB(buf){
  const d=new DataView(buf),n=d.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,n))),o=28+n;
  const T={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},S={SCALAR:1,VEC3:3,VEC4:4,MAT4:16};
  j.read=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView];return new T[a.componentType](buf.slice(o+v.byteOffset,o+v.byteOffset+v.byteLength))};
  j.size=i=>S[j.accessors[i].type];return j}
const mul=(a,b)=>{const r=new Float32Array(16);for(let c=0;c<4;c++)for(let i=0;i<4;i++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+i]*b[c*4+k];r[c*4+i]=s}return r};
const trs=(t,q)=>{const[x,y,z,w]=q;return new Float32Array([1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),0,2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),0,2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y),0,t[0],t[1],t[2],1])};
function Freddie(canvas,glb){
  const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:true,preserveDrawingBuffer:true});if(!gl)throw Error('This browser has no WebGL2');
  const G=parseGLB(glb),nodes=G.nodes,joints=G.skins[0].joints,ibm=G.read(G.skins[0].inverseBindMatrices),par=nodes.map(()=>-1);nodes.forEach((n,i)=>(n.children||[]).forEach(c=>par[c]=i));
  const clips={};for(const a of G.animations){const c=clips[a.name]={dur:0,ch:[]};for(const h of a.channels){const s=a.samplers[h.sampler],t=G.read(s.input);c.dur=t[t.length-1];c.ch.push({n:h.target.node,p:h.target.path,t,v:G.read(s.output)})}}
  const HEAD=nodes.findIndex(n=>n.name==='head');
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
  const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));
    ['POSITION','NORMAL','COLOR_0','JOINTS_0','WEIGHTS_0'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const c={};return{p,u:n=>c[n]??(c[n]=gl.getUniformLocation(p,n))}};
  const body=prog(`in vec3 POSITION,NORMAL;in vec4 COLOR_0,WEIGHTS_0;in vec4 JOINTS_0;uniform mat4 J[${joints.length}],VP;out vec3 n,w;out vec4 c;out float z;
   void main(){mat4 m=J[int(JOINTS_0.x)]*WEIGHTS_0.x+J[int(JOINTS_0.y)]*WEIGHTS_0.y+J[int(JOINTS_0.z)]*WEIGHTS_0.z+J[int(JOINTS_0.w)]*WEIGHTS_0.w;vec4 p=m*vec4(POSITION,1.);n=mat3(m)*NORMAL;c=COLOR_0;w=p.xyz;gl_Position=VP*p;z=gl_Position.z*.5+.5;}`,
   `in vec3 n,w;in vec4 c;in float z;uniform vec3 L,E;uniform int mode;out vec4 o;
   void main(){vec3 N=normalize(n);float d=dot(N,L)*.5+.5,r=pow(1.-abs(dot(N,E)),3.);vec3 s=mix(c.rgb*12.92,1.055*pow(max(c.rgb,1e-5),vec3(1./2.4))-.055,step(.0031308,c.rgb));
    float k=mode==1?(d>.80?1.12:d>.42?.97:.70):mix(.58,1.13,smoothstep(.15,.95,d));vec3 q=s*k*mix(vec3(.90,.88,1.06),vec3(1.03,1.,.95),smoothstep(.3,.8,d));if(mode==0)q+=s*r*.35;
    o=vec4(clamp(q,0.,1.),mode==1?.1+.9*clamp(z,0.,1.):1.);}`);
  const quad='out vec2 v;void main(){v=vec2(gl_VertexID&1,gl_VertexID>>1);gl_Position=vec4(v*2.-1.,0.,1.);}',Q=4;
  const down=prog(quad,`uniform sampler2D T;uniform vec3 P[${PAL.length}];uniform float flat_;out vec4 o;
   void main(){ivec2 b=ivec2(gl_FragCoord.xy)*${Q};vec3 s=vec3(0.);float n=0.,z=9.;for(int i=0;i<${Q*Q};i++){vec4 t=texelFetch(T,b+ivec2(i%${Q},i/${Q}),0);if(t.a>.05){s+=t.rgb;n++;z=min(z,t.a);}}
    if(n<${Q*Q/2}.){o=vec4(0.);return;}s/=n;if(flat_>.5){float e=9.;vec3 q=s;for(int i=0;i<${PAL.length};i++){vec3 d=(P[i]-s)*vec3(.95,1.25,.8);float f=dot(d,d)*(i==9?1.8:1.);if(f<e){e=f;q=P[i];}}s=q;}o=vec4(s,z);}`);
  const up=prog(quad,`uniform sampler2D T;uniform vec3 ink;uniform float line;uniform vec2 S;in vec2 v;out vec4 o;
   void main(){ivec2 p=ivec2(v*S);vec4 c=texelFetch(T,p,0);float a=0.,near=9.;for(int i=0;i<4;i++){ivec2 q=p+ivec2(i==0?1:i==1?-1:0,i==2?1:i==3?-1:0);if(q.x<0||q.y<0||q.x>=int(S.x)||q.y>=int(S.y))continue;vec4 t=texelFetch(T,q,0);if(t.a>.05){a=1.;near=min(near,t.a);}}
    if(c.a<.05){o=vec4(ink,1.)*a*line;return;}o=vec4(line>.5&&c.a-near>.075?mix(c.rgb,ink,.62):c.rgb,1.);}`);
  const shade=prog(`uniform mat4 VP;uniform vec4 C;out vec2 v;void main(){v=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;gl_Position=VP*vec4(C.x+v.x*C.z,.001,C.y+v.y*C.w,1.);}`,`in vec2 v;out vec4 o;void main(){float a=.30*smoothstep(1.,.35,length(v));o=vec4(vec3(.08,.05,.03)*a,a);}`);
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);const A=G.meshes[0].primitives[0];['POSITION','NORMAL','COLOR_0','JOINTS_0','WEIGHTS_0'].forEach((n,i)=>{const a=G.accessors[A.attributes[n]];gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,G.read(A.attributes[n]),gl.STATIC_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,G.size(A.attributes[n]),a.componentType,!!a.normalized,0,0)});
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());const idx=G.read(A.indices),whisk=G.read(G.meshes[0].primitives[1].indices),all=new Uint32Array(idx.length+whisk.length);all.set(idx);all.set(whisk,idx.length);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,all,gl.STATIC_DRAW);const none=gl.createVertexArray();
  const tex=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);return t};
  const big={t:tex(),f:gl.createFramebuffer(),d:gl.createRenderbuffer()},low={t:tex(),f:gl.createFramebuffer()};let sized='';
  const fit=(w,h)=>{if(sized===w+'x'+h)return;sized=w+'x'+h;gl.bindTexture(gl.TEXTURE_2D,big.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w*Q,h*Q,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindRenderbuffer(gl.RENDERBUFFER,big.d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w*Q,h*Q);
    gl.bindFramebuffer(gl.FRAMEBUFFER,big.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,big.t,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,big.d);
    gl.bindTexture(gl.TEXTURE_2D,low.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,low.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,low.t,0)};
  const rgb=PAL.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255)),flat=new Float32Array(joints.length*16);
  function sample(name,time){const c=clips[name],t=((time%c.dur)+c.dur)%c.dur,R=nodes.map(n=>[n.translation||[0,0,0],[0,0,0,1]]);
    for(const h of c.ch){let i=0;while(i<h.t.length-2&&h.t[i+1]<=t)i++;const u=(t-h.t[i])/(h.t[i+1]-h.t[i]),k=h.p==='rotation'?4:3,o=[];let s=0;for(let a=0;a<k;a++){o[a]=h.v[i*k+a]*(1-u)+h.v[(i+1)*k+a]*u;s+=o[a]*o[a]}if(k===4){s=Math.sqrt(s);R[h.n][1]=o.map(a=>a/s)}else R[h.n][0]=o}return R}
  const nl=(a,b,u)=>{const s=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]<0?-1:1,o=a.map((v,i)=>v*(1-u)+b[i]*s*u),l=Math.hypot(...o);return o.map(v=>v/l)};
  /* o: clip,time, from,fromTime,blend (0..1), yaw,pitch (deg), scale (canvas px per unit), cx,cy (what sits mid-canvas), pixel (canvas px per art pixel, 0 = smooth), palette, line, shadow, headTurn (deg), headScale, whiskers */
  function draw(o){
    let R=sample(o.clip,o.time);if(o.from&&o.blend<1){const F=sample(o.from,o.fromTime);R=R.map((r,i)=>[r[0].map((v,k)=>F[i][0][k]*(1-o.blend)+v*o.blend),nl(F[i][1],r[1],o.blend)])}
    const W=[],hs=o.headScale||1,ht=(o.headTurn||0)*Math.PI/360,hl=-(o.headLift||0)*Math.PI/360,world=i=>W[i]||(W[i]=par[i]<0?trs(...R[i]):mul(world(par[i]),i===HEAD?mul(trs(...R[i]),trs([0,0,0],[Math.cos(ht)*Math.sin(hl),Math.sin(ht)*Math.cos(hl),-Math.sin(ht)*Math.sin(hl),Math.cos(ht)*Math.cos(hl)]).map((v,k)=>k<12?v*hs:v)):trs(...R[i])));joints.forEach((j,k)=>flat.set(mul(world(j),ibm.subarray(k*16,k*16+16)),k*16));
    const w=canvas.width,h=canvas.height,y=o.yaw*Math.PI/180,p=o.pitch*Math.PI/180,E=[Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p)],X=[Math.cos(y),0,-Math.sin(y)],U=[-Math.sin(y)*Math.sin(p),Math.cos(p),-Math.cos(y)*Math.sin(p)];
    const px=o.pixel||0,lw=px?Math.ceil(w/px):w,lh=px?Math.ceil(h/px):h,s=px?o.scale/px:o.scale,sx=2*s/lw,sy=2*s/lh,c=o.cy??.6,cz=o.cx??-.15,at=[0,c,cz],dt=a=>a[0]*at[0]+a[1]*at[1]+a[2]*at[2],zf=-1/2.4;
    const VP=new Float32Array([X[0]*sx,U[0]*sy,E[0]*zf,0,X[1]*sx,U[1]*sy,E[1]*zf,0,X[2]*sx,U[2]*sy,E[2]*zf,0,-dt(X)*sx,-dt(U)*sy,-dt(E)*zf,1]);
    const L=[X[0]*-.35+U[0]*.75+E[0]*.56,X[1]*-.35+U[1]*.75+E[1]*.56,X[2]*-.35+U[2]*.75+E[2]*.56];
    if(px)fit(lw,lh);gl.bindFramebuffer(gl.FRAMEBUFFER,px?big.f:null);gl.viewport(0,0,px?lw*Q:w,px?lh*Q:h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.BLEND);
    const cat=()=>{gl.enable(gl.DEPTH_TEST);gl.useProgram(body.p);gl.uniformMatrix4fv(body.u('J'),false,flat);gl.uniformMatrix4fv(body.u('VP'),false,VP);gl.uniform3fv(body.u('L'),L);gl.uniform3fv(body.u('E'),E);gl.uniform1i(body.u('mode'),px?1:0);gl.bindVertexArray(vao);gl.drawElements(gl.TRIANGLES,(o.whiskers??!px)?all.length:idx.length,gl.UNSIGNED_INT,0)};
    const sh=()=>{if(!o.shadow)return;gl.disable(gl.DEPTH_TEST);gl.useProgram(shade.p);gl.uniformMatrix4fv(shade.u('VP'),false,VP);gl.uniform4f(shade.u('C'),0,-.08,o.clip==='Flop'?.75:.5,.85);gl.bindVertexArray(none);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
    if(!px){sh();cat();return}
    cat();gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(none);gl.bindFramebuffer(gl.FRAMEBUFFER,low.f);gl.viewport(0,0,lw,lh);gl.useProgram(down.p);gl.bindTexture(gl.TEXTURE_2D,big.t);gl.uniform3fv(down.u('P'),rgb.flat());gl.uniform1f(down.u('flat_'),o.palette===false?0:1);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT);sh();gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.viewport(0,0,lw*px,lh*px);gl.useProgram(up.p);gl.bindTexture(gl.TEXTURE_2D,low.t);gl.uniform3fv(up.u('ink'),rgb[0]);gl.uniform1f(up.u('line'),o.line===false?0:1);gl.uniform2f(up.u('S'),lw,lh);gl.bindVertexArray(none);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  return{draw,clips,tris:all.length/3,bones:joints.length}}
  /* ART: picture pixels per model unit. UNIT: map units per model unit. W, HT: the picture. TILT: how far the camera looks down. */
  const ART3=24,UNIT=44,W=92,HT=74,TILT=26,CY=.55,FOOT=Math.round(HT/2+CY*Math.cos(TILT*Math.PI/180)*ART3),CLIP=['Sit','Walk','Swat','Rest','Pounce','Walk','Sit'],seen=new Map();
  const c=document.createElement('canvas');c.width=W;c.height=HT;const still=document.createElement('canvas');let F=null,asked=false,done=false;
  const wrap=a=>((a%360)+540)%360-180;
  function paint(o){const y=wrap(o.yaw);F.draw({...o,yaw:y,pitch:TILT,scale:ART3,pixel:1,cx:0,cy:CY,headScale:1.34+.2*(o.mew||0),headLift:20+24*(o.mew||0),headTurn:Math.max(-32,Math.min(32,y))*Math.max(0,Math.min(1,(150-Math.abs(y))/40))})}
  /* The frames every animal has, for cards, the shop and the Park: sit, sit, four of the walk, swat, pounce, rest. 4 px per picture pixel. */
  /* A phone can hand back an empty picture, for instance while the page is in the background. An empty one has no size to draw at, so then there are none. */
  function stills(){const X=4,g=still.getContext('2d',{willReadFrequently:true}),L=[['Sit',0],['Sit',.45],['Walk',0],['Walk',.25],['Walk',.5],['Walk',.75],['Swat',.45],['Pounce',.55],['Rest',.4]];
    still.width=W*X*L.length;still.height=HT*X;still.complete=true;still.naturalWidth=still.width;still.naturalHeight=still.height;g.imageSmoothingEnabled=false;
    const got=L.map(([n,u],i)=>{paint({clip:n,time:u*F.clips[n].dur,yaw:-55});const x=i*W*X;g.drawImage(c,x,0,W*X,HT*X);const d=g.getImageData(x,0,W*X,HT*X).data;let x0=1e9,y0=1e9,x1=0,y1=0;
      for(let q=0;q<HT*X;q+=X)for(let p=0;p<W*X;p+=X)if(d[(q*W*X+p)*4+3]){x0=Math.min(x0,p);x1=Math.max(x1,p+X);y0=Math.min(y0,q);y1=Math.max(y1,q+X)}
      return[x+x0,y0,x1-x0,y1-y0,W*X/2-x0,FOOT*X-y0]});if(got.some(q=>!(q[2]>0&&q[3]>0)))return false;ART.a_fred3d=got;return true}
  function wake(){if(asked)return;asked=true;fetch('/*FREDDIE*/').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(async b=>{for(let i=0;;i++){F=Freddie(c,b);if(stills())break;if(i>3)throw Error('his pictures stay empty');await new Promise(r=>setTimeout(r,400))}done=true;const k=kOf('a_fred3d');if(mug.length){mug[k]=portrait(PLANT[k]);$('pal').dataset.t='';bar()}})
    .catch(e=>{F=null;done=false;console.warn('Freddie stays flat:',e.message);setTimeout(()=>asked=false,15000)})}
  /* A paw came down: unit id, at t. The walk is timed by these, so every step lands with its shockwave, on guests' screens too. */
  function beat(id,t,ms){const s=seen.get(id);if(!s)return;const d=t-s.beatAt;s.per=d>60&&d<ms*1.6?d:ms;s.beats++;s.beatAt=t}
  /* He throws his head up and meows */
  function mew(id,t,v){const s=seen.get(id);if(s){s.mewAt=t;s.mewMs=620/v}}
  /* t the unit, p where it is, y its foot in drawn units, m the way it faces, z its size. False if he can't be drawn in 3D. */
  function draw(t,p,y,m,z,time,speed,ms){wake();if(!F)return false;
    let s=seen.get(t.id);if(!s||time-s.at>800){const v=document.createElement('canvas');v.width=W;v.height=HT;seen.set(t.id,s={v,g:v.getContext('2d'),x:p.x,y:p.y,at:time,yaw:-52*m,to:-52*m,clip:'Sit',t:0,from:null,ft:0,mix:1,beats:0,beatAt:time,per:ms,key:''})}
    if(seen.size>12)for(const[id,o]of seen)if(time-o.at>5000)seen.delete(id);
    const dt=Math.min(.1,(time-s.at)/1000),dx=p.x-s.x,dy=p.y-s.y,moved=Math.hypot(dx,dy),want=CLIP[p.pose]||'Sit';s.at=time;
    /* He turns to where he walks, and sits or lies half towards the player */
    if(want==='Walk'){if(moved>1.5){s.to=Math.atan2(-dx,dy)*180/Math.PI;s.x=p.x;s.y=p.y}}else{s.to=wrap(s.to)>0?40:-40;s.x=p.x;s.y=p.y}
    s.yaw+=wrap(s.to-s.yaw)*(1-Math.exp(-dt*6*Math.min(3,speed)));
    if(want!==s.clip){s.from=s.clip;s.ft=s.t;s.clip=want;s.t=0;s.mix=0}s.mix=Math.min(1,s.mix+dt/.25);
    if(want==='Walk')s.t=(s.beats+Math.min(1,(time-s.beatAt)/s.per))*.5*F.clips.Walk.dur;else s.t+=dt;
    const X=ox+p.x*sc,Y=oy+y*sc;if(X<-90*sc||X>vw+90*sc||Y<-40||Y>vh+90*sc)return true;
    const o={clip:s.clip,time:Math.round(s.t*(want==='Walk'?16:12))/(want==='Walk'?16:12),from:s.from,fromTime:s.ft,blend:Math.round(s.mix*4)/4,yaw:Math.round(s.yaw/15)*15,mew:s.mewAt!=null&&time-s.mewAt<s.mewMs?Math.round(Math.sin(Math.PI*Math.max(0,(time-s.mewAt)/s.mewMs))*4)/4:0},key=o.clip+o.time+'/'+o.blend+'/'+o.yaw+'/'+o.mew;
    if(key!==s.key){s.key=key;paint(o);s.g.clearRect(0,0,W,HT);s.g.drawImage(c,0,0)}
    const u=UNIT/ART3*z,was=cx.imageSmoothingEnabled;cx.imageSmoothingEnabled=u*sc*dpr<1.5;cx.drawImage(s.v,p.x-W/2*u,y-FOOT*u,W*u,HT*u);cx.imageSmoothingEnabled=was;return true}
  /* Walking up to the player, for the reveal */
  function show(to,sec){wake();if(!F)return false;paint({clip:'Walk',time:Math.round(sec*.55*16)/16,yaw:-38});if(to.width!==W*6){to.width=W*6;to.height=HT*6}const g=to.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,to.width,to.height);g.drawImage(c,0,0,to.width,to.height);return true}
  /* Until his picture is in, or 5 seconds at most */
  async function wait(){wake();for(let i=0;i<50&&!done;i++)await new Promise(r=>setTimeout(r,100))}
  return{draw,beat,mew,show,wake,wait,still,get ready(){return done}}})();
ART.a_fred3d=ART.a_freddie;
