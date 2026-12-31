/* World 7's animals. ANIMALS: name -> [painter(g, frame), canvas size, anchor x, anchor y]; PROPS: d_name -> painter(g) */
/* Fill and stroke an SVG path, clip to one, and draw in a moved, turned and scaled place */
const fillD=(g,d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))},lineD=(g,d,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.stroke(new Path2D(d))};
const inD=(g,d,f)=>{g.save();g.clip(new Path2D(d));flat(g);f();g.restore()};
const put=(g,x,y,r,f,sx=1,sy=sx)=>{g.save();g.translate(x,y);g.rotate(r||0);g.scale(sx,sy);f();g.restore()};
const cut=(g,d,c,k=1)=>{paper(g,PX*k);fillD(g,d,c);flat(g)};
/* A small bird's rounded wing, swept back, with three fingers and a paler covert edge */
const softWing=(g,x,y,up,w,l,c,tips,band)=>put(g,x,y,0,()=>{const d=`M${w*.55} 0C${w*.75} ${-l*.45} ${w*.3} ${-l*.95} ${-w*.35} ${-l*1.04}C${-w*.62} ${-l*1.06} ${-w*.7} ${-l*.96} ${-w*.66} ${-l*.88}C${-w*1.02} ${-l*.94} ${-w*1.16} ${-l*.8} ${-w*1.04} ${-l*.68}C${-w*1.36} ${-l*.66} ${-w*1.4} ${-l*.48} ${-w*1.18} ${-l*.4}C${-w*1.1} ${-l*.2} ${-w*.9} 0 ${-w*.6} 0Z`;cut(g,d,c);inD(g,d,()=>{if(tips)fillD(g,`M${w} ${-l*.8}C0 ${-l*.62} ${-w*.7} ${-l*.42} ${-w*1.6} ${-l*.3}L${-w*1.6} ${-l*1.2}L${w} ${-l*1.2}Z`,tips);if(band)lineD(g,`M${w*.5} ${-l*.42}C0 ${-l*.36} ${-w*.6} ${-l*.24} ${-w*1.1} ${-l*.1}`,1.5,band)})},1,up);
/* Streaks on a jittered grid, so they never line up or clump */
const flecks=(g,x,y,w,h,nx,ny,l,t,c)=>{for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const X=x-w+2*w*(i+.5*(j%2)+.25)/nx,Y=y-h+2*h*(j+.5)/ny;lineD(g,`M${X} ${Y-l}L${X-.4} ${Y+l}`,t,c)}};
const STEP=[1,.2,-1,-.2];

/* Common Tailorbird: tiny and round, a rusty cap, an olive back, off-white below, a needle of a bill and a thin tail cocked straight up. It carries a thread of silk. */
function tailorbird(g,f){g.scale(.98,.98);const O='#93a03a',D='#6c7a2a',W='#fbf3df',R='#c8602a',L='#d99a72';
  const head=(x,y,o={})=>put(g,x,y,o.tilt||0,()=>{paper(g,PX*.6);poly(g,[[4,-1.8],[17,.6],[4,1.9]],'#8a6248');flat(g);limb(g,[[5,.9],[15,.7]],.7,'#f0c8a4');if(o.thread){limb(g,[[14,.4],[17,7],[12,9],[14,15]],.9,'#fffdf4')}
    paper(g,PX);el(g,0,0,7,6.5,0,W);clipTo(g,()=>g.ellipse(0,0,7,6.5,0,0,7),()=>{el(g,-5,-1,5,7,.2,O);el(g,1.4,-5.4,8.6,4.6,.1,R)});limb(g,[[4.4,-1.3],[6,-.6]],.9,'#8a7a5a');bead(g,2.4,-.4,1.6,'#f3dcb4',o.shut)});
  const tl=(x,y,r)=>put(g,x,y,r,()=>{paper(g,PX);poly(g,[[1,-2],[-15,-1.8],[-16.6,0],[-15,1.6],[1,1.8]],D);flat(g);limb(g,[[-1,0],[-14.4,0]],.9,'#b3bf5c')});
  if(f<2||f===8){const n=f===1;tl(-5.4,-10,f===8?.5:n?1.02:1.3);for(const x of[-.6,2.8])claws2(g,x,0,L,1.3);paper(g,PX);el(g,0,-9.6,7.6,7.2,.2,W);paper(g,PX);el(g,-3.4,-10.4,5,6.2,.62,O);flat(g);limb(g,[[-6.6,-9],[-4.8,-5.6]],1.2,D);limb(g,[[-4,-11],[-3,-6.6]],.9,'#b9c45e');head(4,f===8?-15.6:-18.4+(n?.6:0),{shut:f===8,tilt:f===8?.35:n?-.3:.04,thread:n});return}
  const st=f===6,up=st?.8:f===7?.4:FLAP[f-2],y=-10;put(g,0,y,st?.3:-.12,()=>{softWing(g,2,-2,up*.9||.1,7,13,D);tl(-7,-.6,st?.5:.3);if(!st)for(const x of[-2,1])limb(g,[[x,4],[x-3,7]],1.1,L);paper(g,PX);el(g,0,0,8.6,5.8,-.06,W);clipTo(g,()=>g.ellipse(0,0,8.6,5.8,-.06,0,7),()=>el(g,-2.4,-4.4,9,4.2,0,O));head(8.6,-3.6,{tilt:st?.16:.1});softWing(g,-1,-2,up,8,14,O,D,'#c3cc68')})}

/* Hornet Hoverfly, Milesia vespoides: dressed as a big hornet, near black with one broad orange band, but with a fly's huge eyes, stubby feelers and a single pair of amber wings. */
function hoverfly(g,f){g.scale(.98,.98);const K='#33221e',O='#f59a1e',Y='#ffd04a',E='#a8402a',A='rgba(214,138,48,.86)',V='#7a4416';
  const wg=(x,y,r,l=22,far)=>put(g,x,y,r,()=>{const d=`M0 0C${-l*.2} -7 ${-l*.75} -8.4 ${-l} -3.4C${-l*1.02} .4 ${-l*.6} 3 0 1.6Z`;cut(g,d,far?'rgba(176,106,38,.86)':A,.7);lineD(g,`M-1 0C${-l*.4} -3.4 ${-l*.7} -4 ${-l*.92} -2.6M-1 .4L${-l*.7} 0`,.7,V)});
  const hov=f>1&&f<8,hit=f===6||f===7,y=hov?-15-(f%2)*.8:f===8?-7.6:-9.4,q=hov?[1.2,.35,-.55,.35,.95,-.3][f-2]:0;
  put(g,0,y,hit?(f===6?.42:.2):hov?.1:-.06,()=>{if(hov)wg(2,-5,q+.25,20,1);else wg(2,-5,.42+(f===1?.12:0),21,1);
    for(const[a,b,s]of hov?[[5,3,0],[1,4,-1],[-3,4,-2]]:[[6,0,0],[1.6,1,1],[-3,1,2]]){const X=hov?a-4-(hit?-5:0):a+(s===0?4.4:s===1?1:-4),Y=hov?9+b*.2:-y-.6;paper(g,PX*.5);limb(g,[[a,2],[hov?a+3:(a+X)/2+(s?-2:3),hov?6:1.6],[X,Y]],1.7,O);flat(g);limb(g,[[X,Y],[X+(hov?-1.6:1.8),Y+(hov?.8:0)]],1.4,K)}
    const ab='M-1 -4.6C-7 -8.4 -17 -6.4 -20 1.6C-20.4 4.6 -16 6.4 -10 6C-5 5.6 -1 4 0 1Z';cut(g,ab,K);inD(g,ab,()=>{lineD(g,'M-5.6 -9C-8.4 -3 -8 3 -6 8',6,O);lineD(g,'M-3.6 -9C-6 -3 -5.6 3 -3.8 8',1,Y);lineD(g,'M-14.4 -7C-16 -2 -15.4 3 -14 7',1.3,'#8a4a20')});
    paper(g,PX);el(g,3,-1.4,7.4,6.2,0,K);clipTo(g,()=>g.ellipse(3,-1.4,7.4,6.2,0,0,7),()=>{el(g,8.4,-4.4,3,2.6,.5,O);el(g,-3.4,-4,2.6,2.2,-.5,O);el(g,3,-6.4,4,1.4,0,'#6a3a26')});
    put(g,12,-1.4,hit?.1:0,()=>{flat(g);limb(g,[[3,-5],[6.4,-7.4],[7.6,-6.2]],1.3,'#5c2f1c');paper(g,PX);el(g,.6,.6,5.4,5.8,0,Y);el(g,-.6,-1.2,5,5.8,.25,E);flat(g);el(g,-.2,-2.8,2.9,2.7,.3,'#cf6a42');el(g,1.2,-3.6,1.1,1.2,.3,'#ffe0c0');el(g,5.4,1.8,1.2,1.4,0,'#8a5a1e');if(f===8)limb(g,[[-3,1],[0,2.6],[3,1]],1.1,'#5c1f14')});
    if(hov){g.save();g.globalAlpha=.4;wg(2,-5,q+.32,24);g.restore();wg(2,-5,q,24)}else wg(1.4,-5,f===8?-.06:.14+(f===1?.14:0),25)});
  if(hit){flat(g);for(const[a,b,c,d]of f===6?[[21,-13,25,-17],[23,-7,28,-7],[20,-2,24,1]]:[[22,-19,26,-23],[24,-13,29,-14],[22,-7,27,-5]])limb(g,[[a,b],[c,d]],1.5,Y)}}

/* Black-nest Swiftlet: soot brown, all wing. Long scythes that cross behind its tail when it clings, a big dark eye, hardly any bill. */
function swiftlet(g,f){g.scale(1.02,1.02);const C='#54474c',D='#372e38',B='#a39488',H='#7c6a6a';
  const head=(x,y,o={})=>put(g,x,y,o.tilt||0,()=>{paper(g,PX);if(o.open){flat(g);poly(g,[[3,-1],[9.6,-2],[9.4,4.4],[3,3.4]],'#e88a8a');poly(g,[[3,-2.4],[10,-2.6],[4,.2]],D);poly(g,[[3,2],[9.4,5],[2,4.4]],D)}else poly(g,[[4,-1.6],[9.2,1],[4,2.2]],'#241d26');paper(g,PX);el(g,0,0,6.8,6,0,C);clipTo(g,()=>g.ellipse(0,0,6.8,6,0,0,7),()=>{el(g,3,5.4,6.4,3.4,-.1,B);el(g,-2,-5,5,2.4,0,D)});bead(g,2.6,-.7,2.1,'#8b7a78',o.shut)});
  const sickle=(x,y,up,c,l=1)=>put(g,x,y,0,()=>{const d='M5 0C6 -9 1 -20 -17 -31C-13 -19 -10 -9 -6 0Z';cut(g,d,c);if(c===C)lineD(g,'M3 -4C1.6 -13 -4 -20 -11 -25.4',1.2,H);inD(g,d,()=>lineD(g,'M-6 -3C-9 -13 -11 -20 -17 -30',3.6,D))},l,up*l);
  if(f<2||f===8){const n=f===1?1:0;/* clings upright, wing tips crossed below the tail */
    put(g,0,0,f===8?.1:0,()=>{cut(g,'M-6 -10L-14 -2.6L-10.6 -3L-10 -.4L-1 -9Z',D);put(g,-1,-13,.1,()=>cut(g,'M2 -6C-6 -5 -12 4 -21 10C-12 11 -2 8 4 2Z','#443841'));for(const x of[-.4,2.8])claws2(g,x,0,'#8a6a68',1.3);paper(g,PX);el(g,.6,-11,6.8,9,.42,C);clipTo(g,()=>g.ellipse(.6,-11,6.8,9,.42,0,7),()=>el(g,5,-8.6,4.6,7.6,.4,B));
      put(g,-1,-13,.0,()=>{const d='M3 -6C-5 -7 -10 2 -23 6.4C-12 10.4 -1 8.4 3.4 1Z';cut(g,d,C);inD(g,d,()=>lineD(g,'M2 6C-6 10 -14 9 -23 7',4,D));lineD(g,'M1 -3C-4 -2 -7 2 -13 4.6',1.1,H)});head(5,-21.4+n*.6,{shut:f===8,open:n,tilt:f===8?.3:n?-.2:0})});return}
  const st=f===6,up=st?.62:f===7?.5:[1,.4,-.62,-.12][f-2],y=-13;put(g,0,y,st?.42:f===7?-.08:-.05,()=>{sickle(4.4,-2,(up||.1)*.92,'#443841',.96);cut(g,'M-7 -2.4L-19 -5L-15.6 -.4L-19 3.6L-7 2.6Z',D);paper(g,PX);el(g,-.4,0,11,5,-.02,C);clipTo(g,()=>g.ellipse(-.4,0,11,5,-.02,0,7),()=>el(g,2,4,9,3,0,B));head(9.6,-1.4,{open:st||f===7});sickle(-.6,-1.6,up,C)})}

/* Paradise Tree Snake: black with a bright green fleck in every scale and a chain of red flowers down its back, a banded blunt head with a big round eye. Glides flattened, in an S. */
function treesnake(g,f){g.scale(1.22,1.22);const K='#1f2a26',G='#a5dc4a',Y='#f3f0a0',R='#ef4a34',glide=f===7;
  const go=(pts,o={})=>{const p=curve(pts),w=u=>(1+Math.min(1,u*2.6)*(o.w||6)*(u>.93?1-(u-.93)*5:1));serpent(g,p,w,()=>K,70);const n=o.n||30;
    for(let i=1;i<n;i++){const u=i/n,[x,y]=p(u),[X,Q]=p(Math.min(1,u+.01)),r=Math.atan2(Q-y,X-x),z=w(u)/7;put(g,x,y,r,()=>{el(g,0,2.3,1.3,.95,.3,G);el(g,0,-2.3,1.3,.95,-.3,G);if(i%4===2&&u>.12&&u<.94){for(const[a,b]of[[-1.3,-.9],[1.3,-.9],[-1.3,.9],[1.3,.9]])el(g,a,b,1.25,1.1,0,R);el(g,0,0,.7,.7,0,'#ffd68a')}else el(g,0,0,.9,.6,0,'#6fae3a')},z)}};
  const head=(x,y,r,o={})=>put(g,x,y,r,()=>{if(o.lick)lineD(g,'M9.6 1L14 .8M14 .8L16.4 -.6M14 .8L16.4 2.2',.9,'#e0403a');if(o.open){put(g,-1,1,.55,()=>cut(g,'M-1 -1.4L10 -.6C9 2.6 3 3.4 -2 2Z',Y));flat(g);poly(g,[[0,0],[9.4,-.4],[7,5]],'#e07a86')}
    const d='M-5 -3.2C-1 -6.6 5 -6 8.6 -3C10.8 -1.2 10.8 1.6 8.8 2.4C4 4.4 -1 4.6 -5 3Z';cut(g,d,K);inD(g,d,()=>{for(const a of[-4,-.4,6.4])lineD(g,`M${a} -8L${a+.6} -1.6`,1.5,G);lineD(g,'M-6 3.8C0 4.4 6 3.4 11 1.6',2.6,Y)});if(o.shut)bead(g,3.4,-1.6,1.9,0,1,'#d8f08a');else{el(g,3.4,-1.6,2.6,2.5,0,'#f7c531');el(g,3.7,-1.6,1.6,1.6,0,'#14100f');el(g,4.3,-2.3,.6,.6,0,'#fff')}el(g,9,-.8,.5,.4,0,G)},1.08);
  if(f<2){const n=f?1.4:0;go([[-25,-8-n*2],[-21,-2],[-11,-1.6],[-4,-6],[4,-9.6],[12,-6],[7,-1.6],[-2,-3],[-6,-11],[-1,-18],[6+n,-20]],{n:34});head(9+n,-20.4,.02,{lick:f===1});return}
  if(f===8){go([[-20,-1],[-4,1],[13,-1.6],[13,-7],[-2,-8.6],[-12,-6],[-6,-2.6],[5,-4.6],[3,-11]],{n:30});head(6,-12,.14,{shut:1});return}
  if(glide){go([[-24,-13],[-17,-8],[-9,-12],[-7,-21],[1,-24],[7,-17],[13,-13],[18,-17]],{w:8.4,n:26});head(21,-18.4,-.1);return}
  if(f===6){go([[-25,-2],[-18,-5],[-11,-1],[-4,-5],[-3,-12],[5,-16],[14,-13]],{n:27});head(17,-12.4,.12,{open:1});return}
  const q=(f-2)*Math.PI/2;go(Array.from({length:9},(_,i)=>[-25+i*5,-4.4-3.4*Math.sin(i*1.3-q)*(i>6?.5:1)-(i>6?(i-6)*2.4:0)]),{n:26});head(18,-10.4,.04,{lick:f===4})}

/* Peacock Mantis Shrimp: a green jointed body, a leopard-spotted collar, eyes like beans on stalks, a red and blue tail fan, and two red clubs held under its chin until it punches. */
function mantis(g,f){g.scale(1.14,1.14);const G='#2fa66c',D='#1c7a58',L='#86d87a',O='#f2702c',R='#d8322a',B='#2c6fd0',run=f>1&&f<6,q=run?STEP[f-2]:0,st=f===6||f===7,y=f===8?-6:-9-(run?f%2*.7:0);
  for(let i=0;i<6;i++){const x=-13+i*3.7,k=run?Math.sin(i*1.3-(f-2)*Math.PI/2)*2.6:f===1?.5:0;paper(g,PX*.4);limb(g,[[x,y+3],[x+k,-.8]],i>3?1.5:2.2,i>3?'#f6a04a':R)}
  /* tail fan */
  put(g,-18,y+.6,f===1?.12:-.04,()=>{for(const[r,c,l]of[[.62,R,11],[-.62,R,11],[.3,B,12.6],[-.3,B,12.6],[0,O,11]])put(g,0,0,r,()=>{cut(g,`M1 -2.2C-4 -3.6 ${-l} -4 ${-l-1} 0C${-l} 4 -4 3.6 1 2.2Z`,c,.6);limb(g,[[-3,0],[-l+1.4,0]],.9,c===B?'#8fd0ff':'#ffc08a')})});
  const bd=`M-19 ${y+3}C-20 ${y-4} -12 ${y-6.6} -3 ${y-6.6}C4 ${y-7} 9 ${y-11} 14 ${y-10}C18 ${y-7} 17 ${y+1} 12 ${y+3.6}C4 ${y+5.4} -12 ${y+5.4} -19 ${y+3}Z`;cut(g,bd,G);
  inD(g,bd,()=>{for(let i=0;i<6;i++){const x=-15.6+i*3.7;lineD(g,`M${x} ${y-9}C${x+1.6} ${y-3} ${x+1.4} ${y+2} ${x} ${y+6}`,1.3,D);lineD(g,`M${x+1.8} ${y-5.4}L${x+2.4} ${y-1}`,1.1,L)}lineD(g,`M-20 ${y+4.4}C-10 ${y+6} 4 ${y+6} 13 ${y+3.4}`,2.6,O);
    fillD(g,`M5.6 ${y-12}C8 ${y-4} 7 ${y+2} 5 ${y+8}L22 ${y+8}L20 ${y-14}Z`,'#c9dc80');for(const[a,b,s]of[[8.6,-6.4,1.2],[12,-7.6,1.3],[9.4,-2.4,1.4],[13,-3.8,1.3],[8.6,1.6,1.1],[12.6,.4,1.3],[15.6,-6,1.1],[15.8,-1.4,1]]){el(g,a,y+b,s*1.25,s*1.1,.3,'#5a3a22');el(g,a+.2,y+b,s*.5,s*.4,0,'#e8a860')}});
  /* feelers, scales and eyes */
  flat(g);const n=f===1?1.4:0;lineD(g,`M15 ${y-8}C20 ${y-14} 25 ${y-17-n} 29 ${y-15-n}M15.4 ${y-7}C21 ${y-10} 26 ${y-11+n} 30 ${y-8+n}`,1.1,R);paper(g,PX*.5);put(g,16,y-4,-.1,()=>{cut(g,'M-1 -2C3 -5 8 -4 9 -1C7 2 2 2.4 -1 1.6Z',O,.5);limb(g,[[1,-.8],[7,-1.4]],.9,'#ffd6a0')});
  for(const[a,h,s]of[[11.4,-15.6,0],[16.4,-15,1]]){const H=y+(f===8?h+4:h)+(s?n*.6:-n*.4);limb(g,[[a-.4,y-8],[a,H]],1.9,'#4fb8a8');if(f===8){paper(g,PX*.5);el(g,a,H,2.6,3.1,.2,'#7a5cc0');flat(g);limb(g,[[a-1.6,H],[a+.2,H+1],[a+2,H]],.9,'#2a1c40');continue}paper(g,PX*.5);el(g,a,H,3.2,3.7,s?.24:-.2,'#b9a0ee');flat(g);limb(g,[[a-2.8,H+.4],[a+2.9,H-.4]],1.2,'#5b3fa8');el(g,a+.9,H-.1,1.35,1.7,0,'#1a1220');el(g,a+1.4,H-.9,.5,.5,0,'#fff')}
  /* clubs */
  const club=(x0,y0,X,Y,r,c=R)=>{paper(g,PX);limb(g,[[x0,y0],[(x0+X)/2+(st?0:3),(y0+Y)/2+(st?-1:2.4)],[X,Y]],2.6,O);put(g,X,Y,r,()=>{cut(g,'M-3 -2.4C1 -4.6 6.6 -4 7 0C6.8 3.8 0 4.2 -3 2.2Z',c);el(g,1.6,-1.8,2.2,1,-.1,'#ff9a78');el(g,5.4,.4,1.3,2,0,'#fff0dc')})};
  if(st){const a=f===6;club(11,y+1,a?17:25,a?y+2:y-3,a?.5:-.06,'#b32420');club(9,y+2,a?25:17,a?y-1.4:y+2.6,a?-.05:.4);const Y=a?y-1.4:y-3;flat(g);put(g,36.6,Y,a?0:.35,()=>{poly(g,Array.from({length:16},(_,i)=>{const t=i*Math.PI/8,r=i%2?2.6:6.4;return[Math.cos(t)*r,Math.sin(t)*r]}),'#fff4c2');el(g,0,0,2,2,0,'#ffb52e')})}
  else{const h=f===8?1:0;club(12,y+1.6,14.6+q*.6,y+3.4+h,.5,'#b32420');club(8,y+2.4,11+q*.8,y+5+h*.4,.36)}}

/* Blue-tailed Bee-eater: grass green, a black mask between pale blue lines, yellow chin over a chestnut throat, a blue tail with two long pins, a curved black bill. */
function beeeater(g,f){g.scale(1.02,1.02);const G='#4fa845',D='#2f7d3c',B='#2f8fe0',S='#8fd8f2',C='#a8461f',Y='#ffd84a',K='#1d1c26';
  const bee=(x,y)=>put(g,x,y,.2,()=>{paper(g,PX*.5);el(g,-1,-2.4,2.6,1.4,-.5,'#e4f2f6');el(g,0,0,3.3,2.2,0,'#ffc02e');flat(g);for(const a of[-1,1])limb(g,[[a,-1.8],[a,1.8]],1,K)});
  const head=(x,y,o={})=>put(g,x,y,o.tilt||0,()=>{paper(g,PX*.7);if(o.open)put(g,2,1,.3,()=>fillD(g,'M1 -1C8 -1 13 .6 16 4C10 3 5 2.6 1 2Z',K));fillD(g,'M3 -1.7C10 -2.4 16 -.8 19.4 4C14 1.4 8 1.1 3 2Z',K);if(o.bee)bee(18.6,5);
    paper(g,PX);el(g,0,0,7.2,6.6,0,G);clipTo(g,()=>g.ellipse(0,0,7.2,6.6,0,0,7),()=>{el(g,5,6.4,7,3.6,-.1,C);el(g,5,3.8,4.4,1.6,-.05,Y);lineD(g,'M-7 1.6C0 3 5 2.4 9 1.8',1.6,S);lineD(g,'M-6 -2.8C0 -3.6 5 -3.4 9 -2',1.5,S);lineD(g,'M-7 -.4C0 -.9 5 -.7 9 0',3.3,K)});bead(g,2.6,-.6,1.45,'#b3262a',o.shut,'#d8ecf4')});
  const tl=(x,y,r)=>put(g,x,y,r,()=>{paper(g,PX);limb(g,[[-10,-.8],[-27,-1.2]],1.5,'#1f6cc0');limb(g,[[-10,.8],[-26,1.2]],1.5,'#1f6cc0');poly(g,[[2,-3],[-16,-3.4],[-17,0],[-16,3.4],[2,3]],B);flat(g);limb(g,[[0,0],[-15,0]],1,'#1a62b4');limb(g,[[1,-1.8],[-6,-2]],1.4,S)});
  if(f<2||f===8){const n=f===1;tl(-4,-7,-1+(n?.1:0)+(f===8?.24:0));for(const x of[-.6,2.6])claws2(g,x,0,'#5a4a4a',1.2);const d='M7 -21C10 -14 8 -5 1 -2.6C-5 -2.6 -8 -9 -5 -17C-3 -22 4 -25 7 -21Z';cut(g,d,'#86c65a');inD(g,d,()=>{el(g,5,-20.4,8,5,.1,C);el(g,2,-2,7,4,0,'#bfe6d0')});cut(g,'M-1 -21C-8 -18 -11 -8 -13 1C-7 -3 -1 -7 1 -14Z',G);lineD(g,'M-3 -16C-6 -11 -8 -6 -10 -2.6M0 -15C-2 -10 -5 -7 -7 -5',1,D);head(3.4,-26+(n?.6:0),{shut:f===8,tilt:f===8?.24:n?-.2:-.04,bee:n});return}
  /* flight: pointed triangular wings, coppery below */
  const st=f===6,up=st?.95:f===7?.6:FLAP[f-2],y=-14;const w7=(x,far)=>put(g,x,y-2,0,()=>{const d='M7 0C7 -8 1 -17 -9 -25C-9 -15 -10 -8 -8 0Z';cut(g,d,far?'#c98442':G);inD(g,d,()=>{lineD(g,'M-9 -25C-10 -15 -10.4 -8 -9 0',4,far?K:'#2a5a38');if(!far)lineD(g,'M4 -4C3 -10 -2 -16 -6 -20',1.2,'#9ad46a')})},1,up*(far?.9:1)||.1);
  put(g,0,0,0,()=>{g.translate(0,y);g.rotate(st?.3:f===7?-.2:-.04);g.translate(0,-y);w7(4,1);tl(-8,y+.6,-.02);const d=`M12 ${y-3}C10 ${y+5} -2 ${y+7} -11 ${y+1}C-8 ${y-5} 6 ${y-9} 12 ${y-3}Z`;cut(g,d,'#86c65a');inD(g,d,()=>{el(g,9,y+2,5.6,6,0,C);el(g,-3,y-5,10,4,.1,G)});head(12,y-4.4,{open:st});w7(-1)})}

/* Lineated Barbet: stocky, a big streaky brown and cream head, bare yellow skin round the eye and a huge pale bill; the rest is leaf green. Frame 6 calls with a swollen throat. */
function lineated(g,f){g.scale(1.1,1.1);const G='#4f9f35',D='#33762a',C='#8f6844',W='#fbeecb',Y='#f7b52c',B='#f3cf8c',B2='#d9a662';
  const lines=(x,y,w,h,nx,ny,l=1.7)=>flecks(g,x,y,w,h,nx,ny,l,1.25,W);
  const head=(x,y,o={})=>put(g,x,y,o.tilt||0,()=>{paper(g,PX);if(o.open)put(g,2,2,.42,()=>cut(g,'M1 -1C7 -1.4 12 .4 14 3C9 4.6 4 4 1 3Z',B2));if(o.open){poly(g,[[4,0],[12,1],[10,6]],'#d85a5a')}cut(g,'M4 -4.6C11 -5.4 16.4 -1.8 17.6 2.4C12 3.8 8 3.8 4 3.6Z',B);if(!o.open)lineD(g,'M5 1.6C10 1.9 13 2 16.4 2.2',.8,'#b57f3e');for(const[a,b]of[[4,3.6],[5,4.6]])limb(g,[[a,b],[a+5,b+2]],.6,'#4a3626');
    paper(g,PX);el(g,-.4,0,8.6,7.8,0,C);clipTo(g,()=>g.ellipse(-.4,0,8.6,7.8,0,0,7),()=>{for(const[a,b,c,d]of[[-2,-7,-6,-3],[1.6,-7.4,-2.4,-3.8],[-5,-2,-7,2],[-3.4,1.6,-5.4,5.4],[0,3.8,-1.6,7],[3,4,2.4,7.4]])limb(g,[[a,b],[c,d]],1.3,W)});el(g,3.2,-1.4,3.9,3.3,-.1,Y);bead(g,3.2,-1.4,1.8,'#fbe08a',o.shut)});
  const tl=(x,y,r)=>put(g,x,y,r,()=>{paper(g,PX);poly(g,[[2,-3.4],[-12,-4],[-13,0],[-12,4],[2,3.4]],D);flat(g);limb(g,[[0,0],[-11,0]],1,'#5fae48')});
  if(f<2||f===6||f===8){const c=f===6;tl(-5.4,-7,-.95);for(const x of[-1,3.4])claws2(g,x,0,'#c99a4a',1.8);const d=`M${c?11:9} -21C13 -13 10 -4 3 -2.4C-5 -2 -9 -9 -6 -17C-3 -24 6 -26 ${c?11:9} -21Z`;cut(g,d,'#86bf4a');inD(g,d,()=>{fillD(g,'M-8 -30L16 -30L15 -9.6C10 -6 0 -7 -6 -14Z',C);lines(6,-16,7,8,4,4)});cut(g,'M-1 -22C-9 -19 -12 -8 -11.6 -2C-5 -4 1 -9 2.4 -17Z',G);lineD(g,'M-3 -17C-6 -13 -8 -9 -9 -5M.4 -16C-2 -11 -5 -8 -7 -6',1.1,D);
    if(c){paper(g,PX);el(g,9.4,-22,5.4,6,-.3,C);clipTo(g,()=>g.ellipse(9.4,-22,5.4,6,-.3,0,7),()=>lines(9.4,-22,5,6,3,3,1.6))}head(c?6:4.6,-28.4+(f===1?.6:0),{open:c,shut:f===8,tilt:c?-.42:f===8?.26:f===1?.16:0});if(c){flat(g);g.globalAlpha=.9;for(const r of[5,9.6])lineD(g,`M${26+r} ${-37-r*.55}A${r+2} ${r+2} 0 0 1 ${26+r} ${-31+r*.7}`,1.6,'#fff6d8');g.globalAlpha=1}return}
  const up=f===7?.6:FLAP[f-2],y=-14;put(g,0,0,f===7?-.16:0,()=>{softWing(g,3,y-2,up*.9||.1,9,19,D);tl(-9,y,0);const d=`M13 ${y-4}C12 ${y+6} -2 ${y+8} -12 ${y+1}C-8 ${y-7} 8 ${y-10} 13 ${y-4}Z`;cut(g,d,'#86bf4a');inD(g,d,()=>{fillD(g,`M4 ${y-12}C2 ${y} 4 ${y+4} 7 ${y+10}L20 ${y+6}L18 ${y-12}Z`,C);lines(10,y,6,6,4,3,1.4);el(g,-4,y-6,9,4,0,G)});head(13.4,y-4.4);softWing(g,-1,y-2,up,10,20,G,D,'#8fce5a')})}

/* Banded Swallowtail, Papilio demolion: black-brown with one pale green ribbon running down both wings in a V, moon marks along the hind edge and a tail on each hind wing. Seen from above, heading up and to the right; asleep it folds its wings. */
function swallowtail(g,f){g.scale(1.3,1.3);const K='#2f2422',K2='#46362f',Y='#dff09a',Y2='#f4f9c8',O='#ee8a3a';
  const fore='M0 -5C5 -13 14 -20 22.6 -21.4C24.6 -21 24.4 -18 22.6 -14.4C20 -9 17.6 -5 15 -1.4C9 .4 4 .6 0 0Z',hind='M0 -2C6 -3 13 -3 15.6 -.6C18 3 17.6 7 15.4 10.6C15 13 16.4 17 16 20.4C15.6 22.8 12.8 22.8 12.4 20.4C12 17 11.4 15 9.4 13.4C5.6 13.6 2 10 .4 5Z';
  const side=()=>{cut(g,hind,K,.8);inD(g,hind,()=>{fillD(g,'M9.6 -4L15 -4C13.4 1.4 8.4 6.6 1.4 9.6L0 5.4C5 3.4 8.6 0 9.6 -4Z',Y);for(const[a,b,r]of[[16,4,.2],[14.8,8,.6],[11.8,11,.9],[8,11.2,1.4]])el(g,a,b,1.5,1,r+1.4,Y);el(g,4.6,10,1.5,1.4,0,O)});
    cut(g,fore,K,.8);inD(g,fore,()=>{lineD(g,'M1 -4C8 -10 14 -15 21 -19',1,K2);lineD(g,'M2 -2.6C9 -6 14 -8 20 -12',.9,K2);fillD(g,'M8.6 1.6L15.4 1.6L15.6 -3L10.6 -3.4Z',Y);for(const[a,b,s]of[[13.8,-5,2.5],[15.6,-8.4,2],[17.4,-11.6,1.6],[19.2,-14.6,1.2],[20.8,-17.2,.8]])el(g,a,b,s*1.05,s*.86,-.5,Y)})};
  const bodyT=()=>{paper(g,PX*.7);el(g,0,4,1.9,7.4,0,'#4a3830');flat(g);for(const a of[2,5,8])limb(g,[[-1.1,a],[1.1,a]],.7,Y);paper(g,PX*.7);el(g,0,-4,2.5,4.4,0,K);el(g,0,-9,2.5,2.3,0,K);flat(g);for(const s of[-1,1]){el(g,s*1.5,-9.6,1.15,1.3,0,'#fff6d8');el(g,s*1.6,-9.8,.7,.8,0,'#1a1418');lineD(g,`M${s*.8} -11C${s*2} -15 ${s*4} -18 ${s*6.4} -19.4`,.8,K);el(g,s*6.6,-19.6,.9,.8,0,K)}};
  if(f===8){/* folded: only the paler undersides show */
flat(g);for(const x of[4,7])limb(g,[[x-1,-6],[x+1,0]],.9,K);put(g,3,-7,1.05,bodyT,.9);put(g,3.4,-7,-.62,()=>{put(g,1,0,.1,side,.98);side()});return}
  const o=f===6?1.02:f===7?.8:[1,.8,1,.62,.26,.62][f],y=f<2?-15:f===4?-20:-17;
  put(g,0,y,f===6?.72:f<2?.42:.55,()=>{for(const s of[-1,1])put(g,s*1.2,0,0,side,s*o*(s>0?.94:1),1);bodyT()},1,f<2?.94:1);
  if(f===6){flat(g);for(const[a,b,z]of[[31,-30,1],[36,-21,.7],[25,-37,.6]])put(g,a,b,.2,()=>poly(g,[[0,-4],[1,-1],[4,0],[1,1],[0,4],[-1,1],[-4,0],[-1,-1]],'#fff3a8'),z)}}

/* Blue-crowned Hanging Parrot: hangs from its twig head down, even asleep. Tiny, all green, a blue spot on its crown, a red bib, a red rump and stub of a tail, a black bill. */
function parrot(g,f){g.scale(1.2,1.2);const G='#3fbb3c',D='#23872f',L='#8fe05a',R='#e8302a',B='#2a62e0',Y='#ffc52e',K='#2a2630';
  const head=(x,y,r,o={})=>put(g,x,y,r,()=>{paper(g,PX*.7);if(o.open)fillD(g,'M4 1.4C8 2 8.4 4.6 6.8 6C5 5 4 4 3 3.4Z',K);fillD(g,'M4.6 -2.6C10 -3 11.4 1 9 4.8C8 2.6 6.4 2.4 4 2.6Z',K);paper(g,PX);el(g,0,0,7,6.6,0,G);clipTo(g,()=>g.ellipse(0,0,7,6.6,0,0,7),()=>{el(g,-.6,-6.4,4.4,3.6,.1,B);el(g,-1.4,-6.2,1.6,1,.1,'#7fb0ff')});el(g,5.4,-2.6,1.3,1,0,'#7a6a70');bead(g,2.6,-.6,1.6,'#e6f7c0',o.shut)});
  const fruit=(x,y,z=1)=>put(g,x,y,0,()=>{paper(g,PX*.6);el(g,0,0,3.4,3.3,0,'#f0503a');flat(g);el(g,-1,-1.2,1.1,.8,-.4,'#ffc0a0');limb(g,[[0,-3],[1,-5]],1,'#5a7a2a')},z);
  if(f<2||f===6||f===8){/* the twig, planted in the ground and arching over */
    paper(g,PX);limb(g,[[-15,0],[-17,-28],[-8,-40],[13,-38]],2.8,'#80573a');limb(g,[[-14,-26],[-19,-32],[-21,-34]],1.7,'#80573a');for(const[x,y,r,s]of[[14,-38,.2,1],[-21,-35,-2.4,.9],[9,-39.4,-.7,.8],[-15.6,-17,2.7,.8]])put(g,x,y,r,()=>{cut(g,'M0 0C3 -4 8 -4 11 0C8 3 3 3 0 0Z','#6fa63c',.6);limb(g,[[1,0],[9,0]],.6,'#4a7a2a')},s);
    const a=f===6?-.5:f===1?.16:f===8?.02:-.06;put(g,0,-38,a,()=>{for(const x of[-2.6,2.4]){paper(g,PX*.5);limb(g,[[x,8],[x+.2,1]],2,'#d99a5a');flat(g);for(const d of[-1.4,.6])limb(g,[[x+d,1.6],[x+d+.6,-1.8]],1.3,'#e8b070')}
      put(g,-4,7.4,.5,()=>cut(g,'M-3 2L-3.6 -8L0 -9.4L3.6 -8L3 2Z',R));const d='M-6 6C-2 2.6 5 3.6 7 9C9 15 8 23 2 25C-5 25.6 -8 20 -8 14C-8 10 -7.6 8 -6 6Z';cut(g,d,'#6fd04a');inD(g,d,()=>{el(g,-6,5,6,4.6,.2,R);el(g,6.6,22,4.8,4.4,0,R)});
      cut(g,'M-1 23C-8 23 -11 15 -9 3C-8 -.6 -7 -3 -6 -4C-3.6 3 1.4 12 2.6 18Z',G);lineD(g,'M-7.6 2C-7 8 -4 13 -2 18M-5 21C-7.4 17 -8 12 -7.8 8',1.1,D);el(g,-1.6,22,3,1.7,.3,Y);
      if(f===8)head(1,28,2.5,{shut:1});else head(3,28.6,f===6?-.16:f===1?.62:.3,{open:f===6});if(f===1)fruit(13.4,33.4,.8)});if(f===6){fruit(37,-17);flat(g);lineD(g,'M27.6 -15.6L31.4 -16.6M28.4 -11.4L32 -13.2',1.3,'#fff6d8')}return}
  const up=f===7?.55:FLAP[f-2],y=-13;put(g,0,0,f===7?-.14:0,()=>{softWing(g,3,y-2,up*.9||.1,8,16,D,'#1f7ab0');cut(g,`M-7 ${y-3}L-16 ${y-2.6}L-17 ${y}L-16 ${y+2.6}L-7 ${y+3}Z`,R);paper(g,PX);el(g,-.4,y,10,6,-.05,'#6fd04a');clipTo(g,()=>g.ellipse(-.4,y,10,6,-.05,0,7),()=>{el(g,-2,y-5,11,4.4,0,G);el(g,-9,y-2,4.6,6,0,R);el(g,9,y+3.4,5,3.6,0,R);el(g,3,y-5.4,3,1.6,0,Y)});head(10,y-3.4,.02);softWing(g,-1,y-2,up,9,17,G,'#1f8fb0','#8fe05a')})}

/* Brahminy Kite: a clean white head and breast on a chestnut body, black finger tips, a round tail, a pale hooked bill. Frame 6 rears up and beats both wings forward. */
function kite(g,f){g.scale(1.36,1.36);const C='#b4562a',D='#8a3c1e',L='#dd8a4c',W='#fffaf0',S='#d9d2cc',K='#2c2226',Y='#f2b92e',B='#d8dfa8';
  const streaks=(x,y,w,h)=>flecks(g,x,y,w,h,3,3,.8,.6,'#b9a398');
  const head=(x,y,o={})=>put(g,x,y,o.tilt||0,()=>{if(o.open)put(g,2,1,.4,()=>cut(g,'M1 0L8 1.4L1 3Z',B,.6));cut(g,'M4 -2.6C9 -3.2 11.8 -.4 10.8 3.8C9 1.8 7 2 4 2.4Z',B,.8);el(g,5.6,-1,1.7,1.7,0,Y);el(g,10.6,2.6,.7,1.2,.2,'#8b9470');paper(g,PX);el(g,0,0,7,6.3,0,W);clipTo(g,()=>g.ellipse(0,0,7,6.3,0,0,7),()=>{el(g,-4,4,6,4,.3,S)});bead(g,2.2,-1,1.8,'#c9a48c',o.shut);if(!o.shut)limb(g,[[0,-3.9],[4,-3]],.9,'#a89488')});
  const tl=(x,y,r,l=14)=>put(g,x,y,r,()=>{cut(g,`M2 -4L${-l} -6.4C${-l-4} -3 ${-l-4} 3 ${-l} 6.4L2 4Z`,C);lineD(g,`M0 -1.6L${-l} -2.6M0 1.6L${-l} 2.6`,.9,D);lineD(g,`M${-l-.6} -5.6C${-l-3.6} -3 ${-l-3.6} 3 ${-l-.6} 5.6`,1.3,'#f0c49a')});
  if(f<2||f===8){tl(-5,-7,-1.05,13);for(const x of[-1.6,4]){paper(g,PX);el(g,x,-5,3.4,4.6,.1,L);claws2(g,x,0,Y,2)}const d='M9 -23C12 -14 10 -6 4 -4C-4 -3 -8 -10 -6 -18C-4 -26 6 -29 9 -23Z';cut(g,d,W);inD(g,d,()=>{fillD(g,'M-10 -12C-2 -7 6 -7.6 14 -11L14 0L-10 0Z',C);streaks(4,-16,5,5,9)});
    const w='M-1 -25C-9 -22 -13 -9 -15 3C-8 0 0 -6 2.6 -15C3 -20 2 -24 -1 -25Z';cut(g,w,C);inD(g,w,()=>{fillD(g,'M-16 4L-13 -8L-6 -4L-6 6Z',K)});for(const[a,b]of[[-2,-20],[-3,-16],[-5,-12]])lineD(g,`M${a-3} ${b-1}C${a-2} ${b+2} ${a+1} ${b+2} ${a+3} ${b}`,1,L);head(4.4,-29+(f===1?.6:0),{shut:f===8,open:f===1,tilt:f===8?.26:f===1?-.22:.04});return}
  const fan=(x,y,up,far,r=0)=>put(g,x,y,r,()=>{const d='M8 0C11 -9 10 -22 4 -34C2 -37.6 -.6 -37 -.6 -33C-2 -36 -5.4 -35.4 -5 -31C-7 -33.6 -10 -32 -9 -27.6C-11.6 -29 -13.8 -27 -12.4 -22.6C-15.6 -21 -15 -14 -12.6 -9C-11 -5 -9.6 -2 -7.6 0Z';cut(g,d,far?D:C);inD(g,d,()=>{fillD(g,'M12 -39L12 -27C4 -24 -4 -22.4 -16 -20.6L-16 -39Z',K);lineD(g,'M-14 -11C-6 -13 2 -14 10 -15',1.8,far?C:L);lineD(g,'M-10 -5C-4 -6 4 -7 9 -7',1.3,far?C:D)})},1,up);
  const talons=(x,y)=>{for(const a of[0,6]){paper(g,PX);el(g,x+a,y-3,2.8,3.8,0,L);flat(g);for(const b of[-1.8,.4,2.4])limb(g,[[x+a,y],[x+a+b,y+3]],1.3,Y)}};
  if(f===6){/* wings thrown forward */
    fan(5,-26,.98,1,.62);tl(-6,-11,-.9,13);talons(1,-6);const d='M10 -30C14 -21 10 -10 3 -8C-5 -8 -8 -14 -5 -22C-2 -30 7 -35 10 -30Z';cut(g,d,W);inD(g,d,()=>{fillD(g,'M-10 -15C-2 -11 6 -11.6 14 -16L14 0L-10 0Z',C);streaks(4,-21,5,5,9)});head(8,-35,{open:1,tilt:.12});fan(-2,-25,1.02,0,-.5);flat(g);g.globalAlpha=.85;for(const[y,x,l]of[[-22,20,13],[-15,18,16],[-8,19,11]])lineD(g,`M${x} ${y}C${x+l*.4} ${y-3} ${x+l*.7} ${y+3} ${x+l} ${y-1}`,1.7,'#fff6e2');g.globalAlpha=1;return}
  const up=f===7?-.7:[1,.4,-.62,.12][f-2],y=-20;fan(4,y-2,up*.92,1);tl(-10,y+.6,.02);if(f===7)talons(2,y+10);else{flat(g);for(const x of[-5,-1])limb(g,[[x,y+5],[x-4,y+8]],1.8,Y)}const d=`M14 ${y-5}C14 ${y+6} 0 ${y+9} -13 ${y+1}C-9 ${y-7} 8 ${y-11} 14 ${y-5}Z`;cut(g,d,C);inD(g,d,()=>{fillD(g,`M4 ${y-14}C0 ${y-4} 2 ${y+4} 6 ${y+12}L20 ${y+8}L20 ${y-14}Z`,W);streaks(9,y,4,4,6)});head(14.6,y-4.6,{open:f===7});fan(-1,y-2,up)}

/* Indian Peafowl: a sapphire neck, a fan of pins on its head, a white face with a black bar, a barred wing, and the train. Frames 6 and 7 (blocking the path) spread it into a full wheel. */
function peafowl(g,f){g.scale(1.24,1.24);const B='#1c5fd0',B2='#123f9c',T='#22b5c4',G='#1f9a5a',D='#0f6a48',Au='#c9b23a',L='#9a8a76';
  const eye=(x,y,r,z)=>put(g,x,y,r,()=>{el(g,0,0,4.5,5.1,0,'#7ccf4a');el(g,0,.1,3.7,4.2,0,'#c8842c');el(g,0,.5,2.7,3,0,T);fillD(g,'M0 3C-2.6 1.6 -2.2 -1.4 0 -.5C2.2 -1.4 2.6 1.6 0 3Z','#1a1f78')},z);
  const head=(x,y,o={})=>put(g,x,y,o.tilt||0,()=>{for(let i=0;i<5;i++){const a=-.85+i*.34,X=Math.sin(a)*13-1,Y=-4-Math.cos(a)*10.6;flat(g);if(o.lit){limb(g,[[-1,-3],[X,Y]],2,'#d6f4ff');el(g,X,Y,2.9,2.9,0,'#d6f4ff')}limb(g,[[-1,-3],[X,Y]],.8,'#23407a');paper(g,PX*.4);el(g,X,Y,1.9,1.9,0,T);flat(g);el(g,X,Y,.9,.9,0,B)}
    if(o.open){put(g,3,1,.42,()=>cut(g,'M0 0L7 1L0 2.4Z','#a09684',.5))}cut(g,'M3.4 -2C8 -2.4 10.4 0 10.8 2.2C8 1.8 6 2.2 3.4 2.4Z','#c4baa4',.6);paper(g,PX);el(g,0,0,5.8,5.2,0,B);clipTo(g,()=>g.ellipse(0,0,5.8,5.2,0,0,7),()=>{lineD(g,'M-2 -2.7C1 -3.4 4 -2.8 7 -1.6',1.5,'#fff');lineD(g,'M-1.6 2C1 3.2 4 2.6 6 1.6',1.9,'#fff');lineD(g,'M-3 -.4L7 -.1',1.4,'#14183a')});bead(g,1.7,-.5,1.35,'#fff',o.shut)});
  const leg=(x,y,X,l)=>{paper(g,PX*.6);limb(g,[[x,y],[(x+X)/2-1.6,y*.52],[X,-1]],2.2,L);claws2(g,X,0,L,1.8);if(l)limb(g,[[X-.6,-4],[X-3,-4.6]],1.1,L)};
  if(f===6||f===7){const k=f===7?1:0,cy=-17;/* the wheel */
    paper(g,PX*1.3);g.fillStyle=D;g.beginPath();g.moveTo(0,cy+8);const n=33,a0=-1.86,a1=1.86;for(let i=0;i<=n*2;i++){const a=a0+(a1-a0)*i/(n*2)+(k?.028:0),r=i%2?47:51.4;g.lineTo(Math.sin(a)*r,cy-Math.cos(a)*r)}g.fill();flat(g);
    for(let i=0;i<n;i++){const a=a0+(a1-a0)*(i+.5)/n+(k?.028:0);limb(g,[[0,cy],[Math.sin(a)*48.6,cy-Math.cos(a)*48.6]],1.5,i%2?'#3fae58':'#2a8f52')}
    const rows=[[43.6,17,1.02],[35.4,14,.92],[27.4,11,.8],[20,9,.64]];rows.forEach(([r,m,z],j)=>{for(let i=0;i<m;i++){const w=j%2?1.68:1.75,a=-w+2*w*i/(m-1)+(k?(j%2?-.04:.04):0);eye(Math.sin(a)*r,cy-Math.cos(a)*r,a,z)}});
    paper(g,PX);el(g,0,cy-1,15.4,15,0,G);clipTo(g,()=>g.ellipse(0,cy-1,15.4,15,0,0,7),()=>{for(let j=0;j<6;j++)for(let i=-4;i<5;i++)el(g,i*4+(j%2)*2,cy-15+j*3.6,1.7,1.4,0,j%2?Au:'#7ccf4a')});
    /* rusty wing tips drop beside the legs */
    for(const s of[-1,1])put(g,s*8,-15,0,()=>{cut(g,'M-2 -4C6 -2 9 6 8 12L4.6 9L3.6 12.6L0 9Z','#c07a3e');lineD(g,'M1 0C4 3 5.4 6 6 9M-.6 2C1 5 2 7 3 10',.9,'#8a4c22')},s,1);
    leg(-3,-8,-4);leg(3.6,-8,4.6);const Y=k?3:0,d=`M-3 ${-40+Y}C1 ${-44+Y} 7 ${-42+Y} 7.4 ${-36+Y}C7.6 -30 11 -24 11 -17C11 -9 5 -5.6 0 -5.6C-6 -5.6 -11 -9 -11 -17C-10.6 -25 -4 -30 -3 ${-40+Y}Z`;cut(g,d,B);inD(g,d,()=>{el(g,0,-6,11,6,0,B2);el(g,3,-24,4.4,8,-.1,'#3f86ee');for(const[a,b]of[[-5,-18],[0,-16],[5,-18],[-2.6,-12.6],[2.8,-12.6],[-1,-21],[6,-13]])lineD(g,`M${a-1.6} ${b}Q${a} ${b+2} ${a+1.6} ${b}`,.9,T)});head(3.4,-42+Y,{tilt:k?.3:-.04,open:k,lit:1});return}
  const run=f>1,q=run&&f<6?STEP[f-2]:0,b=run&&f<6?f%2:0,rest=f===8,y=rest?-10:-20-b;
  /* the train trails behind, tip near the ground */
  const s=f===1?1.4:run?q*1.4:0,ty=rest?-3:-5+s,tr=`M2 ${y-8}C-14 ${y-9} -34 ${ty-11} -60 ${ty-5}C-64 ${ty-2} -63 ${ty+2} -60 ${ty+3}C-40 ${ty+3.6} -20 ${y+9} 0 ${y+5}Z`;
  const quill=(u,v)=>{const x=-10-u*48,top=(y-8)*(1-u)+(ty-6)*u-Math.sin(u*3.1)*1,bot=(y+6)*(1-u)+(ty+2.6)*u+Math.sin(u*3.1)*1.4;return[x,top+(bot-top)*v]};
  for(const[v,l]of[[.05,1.05],[.5,1.1],[.95,1.04]]){const[a,c]=quill(l,v);paper(g,PX);limb(g,[quill(.7,v),[a,c]],4,D)}cut(g,tr,G);inD(g,tr,()=>{for(let i=0;i<7;i++){const v=i/6;limb(g,[quill(-.1,v),quill(.5,v),quill(1.1,v)],1,i%2?'#56c062':D)}});
  for(const[u,v,z]of[[.22,.3,.56],[.27,.74,.6],[.4,.16,.66],[.44,.56,.72],[.5,.94,.66],[.6,.28,.78],[.66,.74,.82],[.79,.14,.84],[.83,.56,.92],[.98,.2,.86],[.99,.82,.9]]){const[x,Y]=quill(u,v);paper(g,PX*.3);eye(x,Y,-1.5,z)}
  if(!rest){leg(-3,y+6,-3-q*9,1);leg(4,y+6,4+q*9,1)}
  const hy=rest?-29:y-28+(f===1?.8:0),hx=rest?15:run?18:15,bd=`M${hx-4} ${hy}C${hx-6} ${hy+10} 5 ${y-8} -6 ${y-8}C-14 ${y-7} -16 ${y+1} -10 ${y+6}C-3 ${y+10} 9 ${y+9} 14 ${y}C16 ${y-6} ${hx+2} ${hy+12} ${hx+4} ${hy}Z`;cut(g,bd,B);
  inD(g,bd,()=>{el(g,2,y+8,14,4,0,B2);lineD(g,`M${hx+1} ${hy+3}C${hx} ${hy+12} 12 ${y-7} 10 ${y-1}`,2.6,'#3f86ee');el(g,-9,y-6,12,6,.1,Au);for(const[a,c]of[[-12,-5],[-8,-6],[-4,-7],[-10,-2],[-6,-3]])lineD(g,`M${a-1.6} ${y+c}Q${a} ${y+c+2} ${a+1.6} ${y+c}`,.9,D)});
  const w=`M4 ${y-5}C-4 ${y-7} -14 ${y-3} -20 ${y+3}C-12 ${y+7} 0 ${y+7} 5 ${y+2}Z`;cut(g,w,'#f1e6cf');inD(g,w,()=>{for(let i=0;i<7;i++)lineD(g,`M${4-i*3.4} ${y-8}Q${1-i*3.4} ${y} ${3-i*3.4} ${y+8}`,1.1,'#4a3a34');fillD(g,`M-22 ${y+6}L-10 ${y+1.6}L4 ${y+4}L4 ${y+9}L-20 ${y+9}Z`,'#c07a3e')});
  head(hx,hy,{shut:rest,tilt:rest?.2:f===1?-.14:run?.08:0,open:f===1})}

/* The Tailorbird's home: a big leaf folded into a pocket, sewn shut with white silk */
function leafnest(g){paper(g,PX);limb(g,[[-19,3],[-15,-6],[-17,-12]],2.2,'#7a5732');cut(g,'M-17 -4C-12 -12 12 -12 20 -5C17 6 8 10 -2 9C-10 8 -16 3 -17 -4Z','#4c8a34');flat(g);el(g,1,-5.4,13.6,4,0,'#33551f');for(let i=0;i<14;i++){const a=i*2.4;limb(g,[[1+Math.cos(a)*11,-5+Math.sin(a)*2.4],[1+Math.cos(a+.6)*9,-6+Math.sin(a+.6)*2.6]],1.1,i%2?'#f0e6cc':'#cdb98c')}
  cut(g,'M-17 -4C-8 1 10 1 20 -5C18 6 8 10 -2 9C-10 8 -16 3 -17 -4Z','#79b548');lineD(g,'M-15 -1C-4 7 8 6 18 -2',1,'#4c8a34');for(let i=0;i<5;i++)limb(g,[[-9+i*5,1.4+(i%2)*.6],[-7+i*5,6-(i%2)]],1.2,'#fffdf4')}

Object.assign(ANIMALS,{a_tailorbird:[tailorbird,240,120,160],a_hoverfly:[hoverfly,240,120,160],a_swiftlet:[swiftlet,280,140,180],a_treesnake:[treesnake,280,150,190],a_mantis:[mantis,280,130,190],a_beeeater:[beeeater,280,150,180],a_lineated:[lineated,280,130,190],a_swallowtail:[swallowtail,300,150,190],a_parrot:[parrot,300,140,200],a_kite:[kite,360,170,240],a_peafowl:[peafowl,480,250,340]});
Object.assign(PROPS,{d_leafnest:leafnest});
