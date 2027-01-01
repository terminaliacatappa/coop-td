/* ---------- the Siamang: the largest gibbon, all black and shaggy, with arms far longer than its legs and a throat sac that fills up like a balloon ----------
   Needs tools/animals/draw.js before it. Frames as there: 0-1 sit, 2-5 run, 6 a call, 7 leap, 8 rest, and 9 the great call, with the sac full. */
function siamang(g,f){g.scale(1.3,1.3);const C='#39343f',D='#262230',L='#575063',SAC='#a8837f',
  tuft=(x,y,r,c,n=3,l=5)=>{for(let i=0;i<n;i++){const a=r+(i-(n-1)/2)*.42;poly(g,[[x+Math.cos(a+1.5)*1.5,y+Math.sin(a+1.5)*1.5],[x+Math.cos(a)*l,y+Math.sin(a)*l],[x+Math.cos(a-1.5)*1.5,y+Math.sin(a-1.5)*1.5]],c)}},
  arm=(p,c=C,w=4)=>{paper(g,PX);const e=p[1],s=p[0],q=p[p.length-1],back=Math.atan2(e[1]-(s[1]+q[1])/2,e[0]-(s[0]+q[0])/2);tuft(s[0]*.3+e[0]*.55+q[0]*.15,s[1]*.3+e[1]*.55+q[1]*.15,back,c,4);limb(g,p,w,c);flat(g);el(g,q[0],q[1],w*.68,w*.62,0,'#1c1922');el(g,q[0]-.4,q[1]-.5,w*.3,w*.22,0,L)},
  leg=(p,c=C)=>{paper(g,PX);limb(g,p,4.2,c);flat(g);const q=p[p.length-1];el(g,q[0]+1.4,q[1],3.1,1.5,0,'#1c1922')},
  /* sac: 0 slack, 1 as big as the head and more */
  sack=(x,y,s)=>{if(!s)return;const r=3+s*7.4;paper(g,PX);el(g,x,y,r*1.04,r,0,SAC);clipTo(g,()=>g.ellipse(x,y,r*1.04,r,0,0,7),()=>{el(g,x+r*.15,y+r*.5,r,r*.7,0,'#8a6664');el(g,x,y-r*.1,r*.8,r*.72,0,'#bd9893')});el(g,x+r*.34,y-r*.36,r*.26,r*.17,-.6,'#f0d8d0');g.globalAlpha=.5;for(const k of[-.5,0,.5])limb(g,[[x+k*r,y-r*.7],[x+k*r*1.5,y],[x+k*r,y+r*.75]],.6,'#77524f');g.globalAlpha=1},
  head=(x,y,o={})=>{g.save();g.translate(x,y);g.rotate(o.tilt||0);paper(g,PX);for(const a of[-2.7,-2.3,-1.9,-1.5,-1.1,-.7])tuft(Math.cos(a)*6.8,Math.sin(a)*6.5,a-.25,C,1,3.4);el(g,0,0,8.3,7.9,0,C);tuft(-6.4,3.4,2.5,C);flat(g);el(g,-2.6,-4,3.4,1.8,-.5,L);
    el(g,2.8,.5,5.6,5.6,0,'#1f1b25');el(g,3.6,3,4.1,3,0,'#4b4148');   // bare dark face, paler round the mouth
    limb(g,[[-.6,-3],[1.4,-4],[3.2,-3.1]],1.1,'#3d3642');limb(g,[[4,-3.1],[5.8,-4],[7.4,-3]],1.1,'#3d3642');
    for(const s of[1.2,5.7]){if(o.shut)limb(g,[[s-1.4,-1],[s,0],[s+1.4,-1]],1,'#d8c8bd');else{el(g,s,-.8,1.6,1.75,0,'#b5642a');el(g,s+.2,-.8,.95,1.2,0,'#0f0b10');el(g,s+.6,-1.4,.5,.5,0,'#fff')}}
    el(g,3.1,1.5,.5,.4,0,'#15111a');el(g,4.5,1.5,.5,.4,0,'#15111a');
    if(o.sing){const m=o.sing;el(g,4,4,2+m,1.6+m*1.5,0,'#7c2530');el(g,4,4.7+m,1.3+m*.5,.7+m*.5,0,'#e08888');for(const s of[-1,1])poly(g,[[4+s*1.5-.5,3+.2*m],[4+s*1.5+.5,3+.2*m],[4+s*1.5,4.3+.2*m]],'#fff')}else limb(g,[[1.8,3.9],[3.9,4.6],[6,3.7]],.8,'#1a151d');g.restore()},
  body=(x,y,r=0,w=8,h=10)=>{paper(g,PX);for(const s of[2.2,2.7,3.2,3.7])tuft(x+Math.cos(s+r)*w*.86,y+Math.sin(s+r)*h*.86,s+r,C,2);el(g,x,y,w,h,r,C);clipTo(g,()=>g.ellipse(x,y,w,h,r,0,7),()=>{el(g,x+4,y+3,5,7,r,'#4a4351');for(const k of[-4,-1,2,5])limb(g,[[x+k,y-3],[x+k-.8,y+1]],.8,L)})};
  if(f<2||f===8){arm([[-5,-17],[-19,-13],[-15,-1.6]],D);body(-.6,-11.4,.06);paper(g,PX);el(g,-1,-4.4,7.6,4.4,-.2,C);leg([[2,-6],[11,-8],[11,-1.4]]);
    if(f===8)arm([[4,-17],[16,-11],[6,-5]]);head(1.8,-26.5,{shut:f===8,tilt:f===8?.12:f?-.1:0});sack(5.4,-17.4,f===1?.14:.04);if(f!==8)arm(f?[[4,-16],[19,-16],[13,-25]]:[[4,-16],[20,-11],[17,-1.6]]);return}
  if(f===6){arm([[-5,-18],[-20,-20],[-19,-4]],D);body(-.4,-12,0);paper(g,PX);el(g,-1,-4.4,7.6,4.4,-.2,C);leg([[2,-6],[11,-8],[11,-1.4]]);head(1.4,-27.5,{sing:.6,shut:1,tilt:-.3});sack(7,-17,.52);arm([[3,-15],[19,-9],[20,-1.6]]);return}
  if(f===9){arm([[-5,-19],[-23,-24],[-24,-44]],D,4.3);body(-.6,-13,-.04,8.6,10.6);paper(g,PX);el(g,-1,-4.6,8,4.6,-.1,C);leg([[-3,-5],[-9,-5],[-10,-1.4]],D);leg([[3,-6],[11,-8],[11,-1.4]]);arm([[4,-19],[22,-24],[26,-43]],C,4.3);head(-.4,-30,{sing:1,shut:1,tilt:-.5});sack(7.6,-18,1);return}
  if(f===7){arm([[-7,-11],[-15,-7],[-22,-10]],D);arm([[5,-20],[14,-35],[28,-41]],D);body(0,-16.4,.72);leg([[-5,-10],[-9,-3],[-16,-2]],D);leg([[-3,-9],[-3,-2],[-9,1]]);head(9.6,-27,{});arm([[2,-21],[-1,-38],[9,-50]]);return}
  /* Runs upright, arms held up and out for balance */
  const q=[.6,.1,-.6,-.1][f-2],y=-15-(f%2);arm([[-4,y-7],[-17,y-10],[-17-q*3,y-25]],D);leg([[-1,y+7],[-1-q*7,-7],[-2-q*11,-1.4]],D);body(0,y,.1,7.6,9.8);leg([[1,y+7],[2+q*7,-7],[2+q*11,-1.4]]);head(2.2,y-15.4,{});sack(6,y-6.4,.05);arm([[4,y-7],[18,y-11],[20+q*3,y-26]])}
