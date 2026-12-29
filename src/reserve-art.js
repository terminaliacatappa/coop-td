// Draw at atlas resolution once. Pack rows by height to keep mobile canvas memory bounded.
const reserveArt=new Set();
const reserveSheet=(()=>{
  const sheet=document.createElement('canvas'),frames=[];
  const ink='#36283a',cream='#fff4d8',g=sheet.getContext('2d');
  function oval(x,y,w,h,c,r=0){
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,r,0,7);g.fill()
  }
  function stroke(c,w,...pts){
    g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
    g.stroke()
  }
  function eye(x,y){
    oval(x,y,2.1,2.4,ink);oval(x+.6,y-.9,.75,.75,'white')
  }
  function add(a,w,h,z,count,paint){
    reserveArt.add(a);ART[a]=[];
    for(let f=0;f<count;f++)frames.push({a,w:Math.ceil(w*z*2),h:Math.ceil(h*z*2),z,f,paint})
  }
  function tree(P,i){
    const palm=i===0||i===6,flower=i===1||i===7,roots=i===2||i===8;
    const bark=['#946042','#895237','#81402a','#72483c','#664137'][i%5];
    const leaf=['#36845b','#53903b','#327762','#36864a','#478152','#306b4a','#8ca63f','#549243','#387947','#477635'][i];
    if(i===6){
      // Rattan coils around a slender support.
      stroke('#936942',5,-4,0,0,-79);
      for(let j=0;j<7;j++){
        const y=-10-j*11,s=j%2?-1:1;
        stroke('#748137',3,-5*s,y,6*s,y-5,27*s,y-10);
        for(let k=1;k<6;k++)for(const d of [-1,1])
          oval(s*(5+k*4),y-6-k+d*5,3,8,d>0?'#619141':'#97b741',s*d*.75)
      }
      for(let j=0;j<9;j++)oval(-9+Math.sin(j*4)*4,-43+j*2,3,3,j%2?'#efbc58':'#ba6d28');
      return
    }
    for(const s of [-1,1]){
      stroke(bark,6,0,-24,10*s,-13,18*s,-2);
      stroke(bark,7,0,-22,18*s,-45);
      if(roots)for(let j=0;j<3;j++)stroke(bark,2,s*(9+j*6),-45,s*(5+j*8),-12,s*(10+j*8),0)
    }
    stroke(bark,11,0,-4,-3,-30,0,-62);stroke('#d29a69',2,2,-4,0,-28);
    for(let j=0;j<11;j++){
      const a=j*2.4,x=Math.sin(a)*(18+j%3*5),y=-51+Math.cos(a)*15-i%3*3;
      if(i===5||i===9){
        const h=i===5?-57:-52,w=i===5?1:1.28;
        const X=w*x*.8,Y=h+Math.cos(a)*(i===5?19:9);
        stroke(bark,3,0,-31,X,Y);
        oval(X,Y,15,12,'#274d39');oval(X,Y-3,14,11,leaf);
        oval(X-2,Y-8,10,5,i===5?'#729d54':'#a0bf5b');
      }else if(palm){
        const b=(j-5)*.32;
        stroke(leaf,3,0,-28,36*Math.sin(b),-38-40*Math.cos(b));
        oval(22*Math.sin(b),-36-28*Math.cos(b),6,22,leaf,b);
        oval(23*Math.sin(b),-38-29*Math.cos(b),2,17,'#b9d75e',b)
      }else{
        oval(x,y,16,14,'#20593d');oval(x,y-4,16,13,leaf);
        oval(x-3,y-11,10,5,'#def97955',-.2);
        oval(x+9,y-6,4,2,'#b3dc72',-.5)
      }
    }
    for(let j=0;j<9;j++){
      const x=Math.sin(j*7+i)*(palm?12:30),y=(palm?-31:-50)+Math.cos(j*4)*12;
      if(i===4){oval(x,y,7,7,'#684b30');oval(x,y-1,6,6,'#a37442')}
      if(i===5)for(let k=-1;k<=1;k++)oval(x+4*k,y-5,2.3,7,'#de724e',k*.8);
      if(i===7)oval(x,y,11,6,'#759536',j);
      if(flower)for(let k=0;k<5;k++)oval(x+Math.sin(k*1.26)*4,y+Math.cos(k*1.26)*4,3,3,P.c);
      oval(x,y,flower?2:i===4?6:3,i===2?7:3,flower?'#d13e35':P.c);oval(x-1,y-1,1,1,cream)
    }
  }
  function animal(P,f){
    const a=P.a.slice(2),c=P.c,step=f>=2&&f<6?Math.sin((f-2)*1.57):0;
    g.translate(f===6?3:0,f===1?-1:f===8?2:-Math.abs(step)*2);
    if(['archer','skipjack'].includes(a)){
      if(a==='skipjack'){
        for(const s of [-1,1]){
          oval(-18,s*5-13,10,3,'#e4b446',s*-.9+step*.2);
          oval(0,s*10-13,8,4,'#526887',s*.45)
        }
        oval(0,-13,19,12,'#4c6481');oval(1,-11,18,10,'#9cc4c7');oval(2,-7,15,6,'#e2ede0');
        stroke('#fae5a3',1.6,-13,-11,0,-11,7,-15);
        oval(1,-12,6,3,'#455c78',-.5);eye(12,-15);return
      }
      for(const s of[-1,1])oval(-17,s*4-11,9,4,c,s*-.65+step*.25);
      oval(0,-12,18,11,c);oval(1,-7,14,5,cream);
      for(let i=-9;i<=5;i+=7)oval(i,-16,2,6,ink,-.22);
      oval(-1,-9,6,3,'#e7ad56',-.5);eye(11,-13);return
    }
    if(a==='mudcrab'||a==='stick'){
      for(const s of[-1,1])for(let i=0;i<3;i++)stroke(c,2.5,0,-9,s*(10+i*4),-12+i*3,s*(15+i*4),-1+step*s);
      if(a==='stick'){stroke(c,4,-20,-8,17,-16);stroke(c,1,15,-16,26,-25);eye(16,-16);return}
      for(const s of[-1,1]){oval(s*17,-15,7,5,'#ca6338',s*-.5);eye(s*6,-17)}
      oval(0,-10,15,7,c);oval(0,-12,11,3,'#a8bb64');return
    }
    if(a==='snail'){
      oval(1,-5,19,5,'#d5b474');oval(-4,-15,13,13,c);
      for(let i=0;i<45;i++)oval(-4+Math.cos(i*.27)*i*.22,-15+Math.sin(i*.27)*i*.22,1,1,'#f3ce77');
      for(const x of[12,19]){stroke('#d5b474',2,14,-5,x,-18);eye(x,-19)}return
    }
    if(a==='jumper'){
      oval(-6,-9,13,9,c);oval(-11,-6,8,6,'#527349');oval(6,-11,11,9,c);oval(7,-7,10,4,cream);eye(11,-18);return
    }
    if(['sambar','mouse','shrew','boar','porcupine'].includes(a)){
      const deer=P.kin==='Deer',y=deer?-20:-12;
      for(const x of[-10,10])for(const s of[-1,1])stroke(s===1?c:ink,4,x,y,x+s*(3+step*4),-2);
      if(a==='shrew')stroke(c,4,-10,y,-24,y-2,-27,y-12);
      if(a==='porcupine')for(let j=0;j<11;j++){
        const x=-26+j*2,b=y-8-j*1.35;
        stroke(cream,3,-3,y,x,b);stroke(ink,3,-3,y,x*.76,b+4)
      }
      if(a==='sambar')oval(9,y-5,8,12,'#72472f',.4);
      if(a==='boar')oval(-2,y-4,18,11,'#432638');
      oval(-2,y,17,10,c);oval(-3,y+5,10,4,'#ffedbd77');
      if(a==='mouse')for(let j=0;j<4;j++)oval(-11+4*j,y-3+(j%2)*3,1.6,1.6,cream);
      if(a==='sambar')stroke('#73492f',2,-12,y+2,-10,y+8);
      g.translate(13,y-(deer?10:2));
      if(a==='sambar')for(const s of[-1,1]){
        stroke('#ebc583',2,0,-6,s*7,-13,s*8,-22);stroke('#ebc583',2,s*7,-14,s*12,-18)
      }
      oval(-3,-8,3,6,c,-.6);oval(0,0,9,10,c);oval(7,3,7,4,cream);oval(12,2,2,2,ink);eye(4,-2);
      if(a==='boar'){oval(11,3,5,5,'#d68069');eye(12,3);stroke(cream,2,6,6,8,-1)}
      return
    }
    const tall=['adjutant','egret'].includes(a),y=tall?-24:-14,pink=a==='pigeon';
    for(const s of[-1,1])stroke('#c37942',2.2,s*4,y,s*(4+step*3),-2,s*(4+step*3)+4,-1);
    oval(-13,y,10,4,c,.3);
    if(a==='drongo')for(const j of[0,6]){stroke(c,1,-13,y,-24,y+6+j);oval(-24,y+6+j,4,2,c)}
    oval(0,y,14,10,c);oval(3,y+4,10,5,pink?'#ffb559':cream);
    const head=a==='adjutant'?'#eea479':pink?'#a4afce':a==='storkbill'?'#a07255':c;
    if(tall){
      oval(0,y,15,11,'#60748a');oval(0,y,14,10,c);
      oval(7,y-10,8,16,'#60748a');oval(10,y-22,9,9,'#60748a')
    }
    if(a==='weaver')oval(8,y-4,8,8,'#b56b33');
    oval(7,y-(tall?10:5),7,tall?15:8,pink?'#f098ad':tall?cream:head);
    const h=y-(tall?22:12),bill=tall||a==='storkbill'?10:5;
    oval(14+bill,h+2,bill,2.7,a==='storkbill'?'#e94937':'#f3a437',.14);
    oval(10,h,8,8,head);
    if(a==='weaver'||a==='tern')oval(10,h-4,7,4,ink);
    if(a==='bulbul')stroke('#744328',3,5,h-5,0,h-9,9,h-6);
    if(a==='sandpiper')stroke(cream,2,8,h-4,15,h-5);
    if(a==='storkbill')oval(18,h+2,13,3.8,'#dc5034',.15);
    if(a==='adjutant')oval(22,h+3,12,3,'#dfa455',.18);
    eye(13,h-1);
    oval(-5,y-1,12,6,pink?'#477844':ink,.2+step*.8);
    oval(-5,y-3,11,5,c,.2+step*.8);oval(-7,y-4,7,1.5,pink?'#ffe464':'#ffffff66',.2+step*.8)
  }
  function human(k,i,f){
    const c=['#ec7446','#aa5bb8','#46749a','#374061','#e9ae43','#596333','#da5b69','#61aadd','#8253a1','#d46a34','#6277a3','#e8b937','#3a598b','#8a433e','#b07241','#bf4521','#596135','#443260'][i];
    const skin=['#ae623e','#ffcb99','#d99562'][i%3],walk=Math.sin(f*1.57);
    if(i===7)for(const s of[-1,1]){oval(s*11,-8,8,8,ink);oval(s*11,-8,5,5,'#a5d7d9')}
    for(const s of[-1,1]){
      const x=s*(4+walk*5);
      stroke('#3a3649',5,s*4,-19,x,-4);oval(x+1,-3,5,3,ink)
    }
    g.translate(0,-2*Math.abs(walk));
    oval(-9,-24,6,11,'#75503c');oval(0,-23,10,12,c);
    if(i>=12)stroke('#f4c859',2,-7,-31,7,-18);
    oval(1,-37,11,11,skin);oval(-1,-43,12,6,ink);
    eye(6,-37);oval(10,-34,3,2,skin);
    oval(0,-46,12,6,c);oval(5,-43,i===16?18:12,2.5,i===16?'#ad9259':c);
    if(i===17){stroke(ink,4,-2,-37,11,-37);stroke('#ffd654',2,-10,-46,10,-46)}
    stroke(skin,5,-4,-27,7,-21+walk*3,12,-25);
    if([2,9,11,12,14,15,16].includes(i)){
      stroke('#855838',2,12,-14,17,-46);
      if(i===2||i===16){oval(17,-46,8,9,ink);oval(17,-46,6,7,'#bcebd8')}
      else stroke('#b5bac7',6,13,-42,23,-40)
    }else if(i===3){stroke(ink,2,8,-56,26,-56);for(const x of[9,24])oval(x,-58,5,1,ink)}
    else{oval(13,-21,5,7,i===8?'#ffa5e3':'#d3bc76');stroke(cream,2,10,-22,16,-22)}
  }
  let i=0;
  for(const P of PLANT.filter(p=>p.world===4||p.world===5)){
    if(!P.pet){const j=i++;add(P.a,100,100,1.16,1,()=>tree(P,j))}
    else add(P.a,76,['a_sambar','a_egret','a_adjutant'].includes(P.a)?62:P.a==='a_mouse'?52:44,P.tier==='mythic'?1.5:1,9,f=>animal(P,f))
  }
  const foes=Object.keys(kind).slice(kind.litter,kind.baron+1);
  foes.forEach((a,i)=>{const k=KIND[kind[a]];add(k.a,58,66,k.boss===2?2.8:k.boss?1.7:1,4,f=>human(k,i,f))});
  let x=0,y=0,h=0;sheet.width=2048;
  frames.sort((a,b)=>b.h-a.h);
  for(const frame of frames){
    if(x+frame.w>sheet.width){x=0;y+=h+2;h=0}
    frame.x=x;frame.y=y;h=Math.max(h,frame.h);x+=frame.w+2
  }
  sheet.height=y+h;sheet.naturalWidth=sheet.width;
  for(const {a,w,h,z,f,x,y,paint} of frames){
    const base=h-5*z;
    ART[a][f]=[x,y,w,h,w/2,base];
    g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x+w/2,y+base);
    g.scale(2*z,2*z);g.lineCap='round';g.lineJoin='round';paint(f);g.restore()
  }
  return sheet
})();
