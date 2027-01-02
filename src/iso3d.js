/* The Jupiter isopod, drawn like Freddie: a 3D model (tools/isopod/model.js) through src/fred3d.js's pixel-art path, so it can face any way. Its frames are
   baked ahead by tools/isopod/bake.js into src/isopod.webp, 24 directions 15 degrees apart, as Freddie rounds his. That sheet is fetched once somebody has
   one, never before. The nine stills for cards, the shop and the Park are built in, small, and also stand in on the field until the sheet is in. */
const ISO=(()=>{
const J=/*ISOJSON*/,UNIT=44,ART3=24,WALK=14,SPIN=110,CURL=.4,still=document.createElement('canvas'),sheet=new Image(),seen=new Map();let asked=false,done=false;
/* The stills, four times over like Freddie's, each trimmed to what it holds. A canvas of no size can't be drawn from, so it starts at one pixel */
still.width=still.height=1;
{const pic=new Image(),X=4;pic.onload=()=>{const g=still.getContext('2d',{willReadFrequently:true}),n=pic.width/J.cw;still.width=pic.width*X;still.height=pic.height*X;g.imageSmoothingEnabled=false;g.drawImage(pic,0,0,still.width,still.height);
  const d=g.getImageData(0,0,still.width,still.height).data,got=[];for(let i=0;i<n;i++){let x0=1e9,y0=1e9,x1=0,y1=0;for(let y=0;y<still.height;y+=X)for(let x=i*J.cw*X;x<(i+1)*J.cw*X;x+=X)if(d[(y*still.width+x)*4+3]){x0=Math.min(x0,x);x1=Math.max(x1,x+X);y0=Math.min(y0,y);y1=Math.max(y1,y+X)}
    got.push([x0,y0,x1-x0,y1-y0,i*J.cw*X+J.fx*X-x0,J.fy*X-y0])}
  still.complete=true;still.naturalWidth=still.width;still.naturalHeight=still.height;ART.a_isopod=got;if(typeof mug!=='undefined'&&mug.length){const k=kOf('a_isopod');mug[k]=portrait(PLANT[k])}};pic.src=J.stills}
ART.a_isopod=[...Array(9)].map((_,i)=>[i*J.cw*4,0,J.cw*4,J.ch*4,J.fx*4,J.fy*4]);
function wake(){if(asked)return;asked=true;sheet.onload=()=>{done=true};sheet.onerror=()=>{setTimeout(()=>{asked=false},15000)};sheet.src="/*ISOSHEET*/"}
const wrap=a=>((a%360)+540)%360-180,col=yaw=>((Math.round(wrap(yaw)/15)+12)%24+24)%24;
/* One cell of the sheet: row r, facing yaw, its foot at x, y, u map units per picture pixel */
function cell(g,r,yaw,x,y,u){g.drawImage(sheet,col(yaw)*J.cw,r*J.ch,J.cw,J.ch,x-J.fx*u,y-J.fy*u,J.cw*u,J.ch*u)}
/* t the unit, p where it is, y its foot in drawn units, m the way it faces, z its size. False until its frames are in; then the stills stand in. */
function draw(t,p,y,m,z,time){wake();if(!done)return false;
  let s=seen.get(t.id);if(!s||time-s.at>800)seen.set(t.id,s={x:p.x,y:p.y,at:time,yaw:-52*m,to:-52*m,far:0,ball:p.pose===POSE.ball?-1e9:null,open:-1e9});
  if(seen.size>12)for(const[id,o]of seen)if(time-o.at>5000)seen.delete(id);
  const dt=Math.min(.1,(time-s.at)/1000),dx=p.x-s.x,dy=p.y-s.y,moved=Math.hypot(dx,dy),ball=p.pose===POSE.ball;s.at=time;
  if(moved>1.5){s.to=Math.atan2(-dx,dy)*180/Math.PI;s.far+=moved;s.x=p.x;s.y=p.y}else if(!ball&&p.pose!==POSE.run){s.x=p.x;s.y=p.y}
  s.yaw+=wrap(s.to-s.yaw)*(1-Math.exp(-dt*(ball?14:6)));
  if(ball&&s.ball==null)s.ball=time;if(!ball&&s.ball!=null){s.ball=null;s.open=time}
  const R=J.rows,k=s.ball!=null?(time-s.ball)/1000/CURL:0,o=(time-s.open)/1000/CURL;let r;
  if(s.ball!=null)r=k<1?R.curl+Math.min(3,Math.floor(k*4)):R.ball+Math.floor(s.far/SPIN*8)%8;   // rolls up, then spins as it goes
  else if(o<1)r=R.curl+3-Math.min(3,Math.floor(o*4));   // and opens up again
  else if(p.pose===POSE.run)r=R.walk+Math.floor(s.far/WALK)%6;
  else if(p.pose===POSE.hit)r=R.dig+Math.floor(time/110)%4;
  else r=R.rest;
  /* A ball in a hurry leaves a streak */
  const q=s.trail||=[];if(ball&&moved>.5)q.push([p.x,y,time]);while(q.length&&(time-q[0][2]>220||!ball))q.shift();
  if(q.length>1){cx.save();cx.lineCap='round';for(let i=1;i<q.length;i++){const k=1-(time-q[i][2])/220;cx.strokeStyle='rgba(242,196,208,'+(.55*k)+')';cx.lineWidth=14*z*k;cx.beginPath();cx.moveTo(q[i-1][0],q[i-1][1]-8*z);cx.lineTo(q[i][0],q[i][1]-8*z);cx.stroke()}cx.restore()}
  const u=UNIT/ART3*z,X=ox+p.x*sc,Y=oy+y*sc;if(X<-90*sc||X>vw+90*sc||Y<-40||Y>vh+90*sc)return true;
  const was=cx.imageSmoothingEnabled;cx.imageSmoothingEnabled=u*sc*dpr<1.5;cell(cx,r,Math.round(s.yaw/15)*15,p.x,y,u);cx.imageSmoothingEnabled=was;return true}
/* Walking up to the player, for the reveal, and rolling up once it's there */
function show(to,sec){wake();if(!done)return false;const W=J.cw*6,H=J.ch*6;if(to.width!==W){to.width=W;to.height=H}const g=to.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,W,H);
  const R=J.rows,c=sec%6,r=c<3.6?R.walk+Math.floor(c*10)%6:c<4?R.curl+Math.floor((c-3.6)*10):c<5.2?R.ball+Math.floor((c-4)*8)%8:R.curl+3-Math.min(3,Math.floor((c-5.2)*5));cell(g,r,-38,W/2,J.fy*6,6);return true}
async function wait(){wake();for(let i=0;i<50&&!done;i++)await new Promise(r=>setTimeout(r,100))}
return{draw,show,wake,wait,still,get ready(){return done}}})();
