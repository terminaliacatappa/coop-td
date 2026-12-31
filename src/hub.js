/* ---------- the hub ----------
   Play on the main menu leads here: a small park the player walks through as a cat, with a place for every screen that isn't on the menu. In a room, everyone in it
   walks the same park until the host starts, and Fight opens the room's own screen, lobby(). Ground, buildings, cat and steering are in hub/,
   fetched the first time and drawn by hub/hub.js. This file has the list of places and everything that touches the rest of the game.
   SPOTS  id   its building and where it stands: PLOTS in hub/scene.js
          el   id of its name tag, which badges and the tour use
          run  opens its screen. That screen's way back is hub()
          on   left out while this is false
          lock why it can't be opened yet, or ''
          note a short count beside the name
   A new place needs a row here and a plot and a building in hub/scene.js. */
const SPOTS=[
  {id:'fight',el:'mF',n:'Fight',run:()=>roomy()?lobby():fight()},
  {id:'team',el:'mT',n:'Team',run:()=>choose(hub)},
  {id:'reserve',el:'mV',n:'Reserve',run:()=>reserve()},
  {id:'pods',el:'mP',n:'Seed Pods',run:()=>pods('pods')},
  {id:'lures',el:'mL',n:'Lures',run:()=>pods('lures')},
  {id:'park',el:'mPk',n:'Park',run:()=>park()},
  {id:'errands',el:'mE',n:'Errands',run:()=>errands()},
  {id:'modify',el:'mMod',n:'Modification',run:()=>modify()},
  {id:'guide',el:'mGuide',n:'Field Guide',on:()=>typeof guide==='function',run:()=>guide(),note:()=>typeof badgeCount==='function'?badgeCount().join(' / '):''},
  {id:'hunt',el:'mHunt',n:'Boss Hunt',on:()=>typeof hunt==='function',run:()=>roomy()?lobby():hunt(),lock:()=>mayRun(done)?'':'Clear stage '+tagOf(RUN_FROM)},
  {id:'account',el:'mAccount',n:'Account',on:()=>!TRY,run:()=>accountMenu()},
  {id:'pin',el:'mI',n:'Home screen',on:()=>canPin(),run:()=>pinGuide()}];
const spots=()=>SPOTS.filter(s=>!s.on||s.on());
/* One coat for each player's number, 0 when alone */
const COATS=[['Tabby','#df9148','#693326','#ba6632'],['Calico','#fff0cc','#322632','#ea782c'],['Tuxedo','#302b37','#fff8e8','#aaaabe'],['Colourpoint','#f2dcb6','#584143','#885f51']];
const coatOf=p=>{const[style,coat,ink,accent]=COATS[p&3];return{style,coat,ink,accent,face:'Round',floof:50,build:50,head:50,fur:50,ears:50,angle:50,paws:50,tail:50,plume:50,curve:'Full',toes:'Soft',earType:'Pointed',mark:'#fff0cc',eye:'#dcba2c',pattern:'Natural'}};
let hubOn=false,stroll=null,hubGet=null,hubT=0,hubSent=0,hubLast='',hubMeows=0;   // hubOn: the hub is what lies behind the screens
const hubAt=new Map();   // the host's list of where each guest is
const roomy=()=>!on&&(mode==='host'||mode==='guest'),inHub=()=>$('veil').dataset.is==='hub',hubLive=()=>inHub()&&$('sheet').hidden&&!$('veil').inert;
/* Fetches the hub once. A failed try can be repeated. */
function hubLoad(){return hubGet||=(async()=>{
  const v='?v=/*HUBV*/',add=(tag,o)=>new Promise((ok,no)=>{const e=Object.assign(document.createElement(tag),o);e.onload=ok;e.onerror=()=>{e.remove();no(Error('Hub file missing'))};document.head.appendChild(e)});
  const[buffer]=await Promise.all([fetch('src/freddie.glb').then(r=>{if(!r.ok)throw Error('Hub model missing');return r.arrayBuffer()}),add('link',{rel:'stylesheet',href:'hub/hub.css'+v}),add('script',{src:'hub/cat.js'+v}),add('script',{src:'hub/scene.js'+v}).then(()=>add('script',{src:'hub/hub.js'+v}))]);
  if(typeof HubScene==='function')HubScene=HubScene({box,rim,pkOval,pkPic,pkGlint,dice,trace,away,SOFT,PKB,LAY,FRONT,pod,LURE});
  stroll=HubWalk({buffer,ids:spots().map(s=>s.id),version:'/*HUBV*/',coat:coatOf,live:hubLive,act:hubAct,actors:hubCast})})().catch(e=>{hubGet=null;console.warn('Hub unavailable',e);throw e})}
/* The hub as the backdrop of a room's own screen */
function hubBehind(){ascMenu.release();hubOn=true;hubLoad().catch(()=>{})}
function hub(){
  let gift=null;
  if(roomy()){const q=potsOf(team);if(JSON.stringify(q)!==JSON.stringify(pots[me]))tellTeam()}   // pulled or modified something while in the room
  else{activeChallenge=null;stop();tuneWave=0;mode='menu';setStage(opens(done));bars(false);parkDay();gift=daily()}
  ascMenu.release();hubOn=true;show('hub','<p id="hbWait">Loading…</p>');
  if(stroll)hubUI();else hubLoad().then(()=>{if(inHub())hubUI()},()=>{if(inHub())hubPlain()});
  if(gift)gift()}
/* Out of a room, back to the hub alone */
function leaveRoom(){stop();mode='menu';hub()}
const spotHTML=s=>{const l=s.lock&&s.lock(),n=l||s.note&&s.note();return s.n+(n?'<small>'+n+'</small>':'')};
const PAW='<svg viewBox="0 0 40 36" aria-hidden="true"><ellipse cx="6" cy="16" rx="4" ry="5" transform="rotate(-20 6 16)"/><ellipse cx="15" cy="7" rx="4.2" ry="6"/><ellipse cx="25" cy="7" rx="4.2" ry="6"/><ellipse cx="34" cy="16" rx="4" ry="5" transform="rotate(20 34 16)"/><ellipse cx="20" cy="25" rx="11" ry="9"/></svg>';
function hubUI(){
  const all=spots();stroll.open(all.map(s=>s.id));stroll.look();
  $('veil').firstChild.innerHTML='<div id="hbGround"></div><div id="hbTags">'+all.map(s=>'<button id="'+s.el+'" data-id="'+s.id+'" hidden>'+spotHTML(s)+'</button>').join('')+'</div><div id="hbNames"></div>'+
    '<div id="hbTop">'+purse()+'<button id="hbAll">Places</button></div><button id="hbRoom" hidden></button>'+
    '<div id="hbPad" role="group" aria-label="Walk"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M44 12L50 5L56 12ZM44 88L50 95L56 88ZM12 44L5 50L12 56ZM88 44L95 50L88 56Z"/></svg><div id="hbKnob"></div></div><button id="hbMenu">'+(roomy()?'Leave':'Menu')+'</button><button id="hbPaw">'+PAW+'<span>Meow</span></button>';
  $('hbAll').onclick=hubList;$('hbMenu').onclick=()=>roomy()?leaveRoom():menu();$('hbPaw').onclick=hubAct;$('hbRoom').onclick=()=>lobby();
  $('hbTags').onclick=e=>{const b=e.target.closest('button');if(b)hubGo(b.dataset.id)};
  $('hbGround').onclick=e=>{const b=$('hbGround').getBoundingClientRect(),id=stroll.at(e.clientX-b.left,e.clientY-b.top);if(id)hubGo(id)};
  stroll.wire($('hbPad'),$('hbKnob'));tripBadge();pkBadge();hubRoom()}
/* The room's code and who is ready, over the hub. drawLobby() calls this whenever something about the room changes. */
function hubRoom(){const b=$('hbRoom');if(!b)return;b.hidden=!roomy();if(b.hidden)return;
  const guests=here.filter(p=>p!==hostP),n=guests.filter(isReady).length;
  b.innerHTML='Room '+code+'<small>'+(mode==='guest'?isReady(me)?'✓ Ready':'Ready up':!guests.length?'Invite':n+' / '+guests.length+' ready')+'</small>'}
/* Without the hub's files every place is still a tap away */
function hubPlain(){show('hub','<h1>Places</h1><div id="hbPlain" class="card">'+spots().map(s=>'<button class="pickb" id="'+s.el+'" data-id="'+s.id+'">'+spotHTML(s)+'</button>').join('')+'</div>'+purse()+'<button class="small" id="mB">'+(roomy()?'Leave':'Menu')+'</button>');
  $('hbPlain').onclick=e=>{const b=e.target.closest('button');if(b)hubOpen(b.dataset.id)};$('mB').onclick=()=>roomy()?leaveRoom():menu();tripBadge();pkBadge()}
function hubOpen(id){const s=SPOTS.find(s=>s.id===id),l=s.lock&&s.lock();if(l)return toast(l,1800);stroll?.letGo();s.run()}
function hubGo(id){if(calm()){stroll.jump(id);return hubOpen(id)}stroll.go(id,()=>hubOpen(id))}
/* The paw button, E, Space or Enter */
function hubAct(){if(!stroll)return;const id=stroll.near();if(id)return hubOpen(id);hubMeows++;stroll.meow(now());sound('call a_kampung')}
function hubList(){stroll.letGo();pop('<h2>Places</h2><div class="row2" id="hbList">'+spots().map(s=>'<button class="pickb" data-id="'+s.id+'">'+$(s.el).innerHTML+'</button>').join('')+'</div>',[['Close']]);
  $('hbList').onclick=e=>{const b=e.target.closest('button');if(b){shut();stroll.jump(b.dataset.id);hubOpen(b.dataset.id)}}}
/* Who else is about: animals from the team at its shelter, and the week's boss on the hunt's notice */
function hubCast(t){
  const a=team.map(k=>PLANT[k]).filter(P=>P.pet&&P.pet!=='god'&&ART[P.a]?.length>=9&&!SWIM.has(famOf(P))).slice(0,4).map((P,i)=>{const q=ART[P.a][0],z=Math.min(1,60/q[3],76/q[2]);
    return{x:HubScene.seats[i][0],y:HubScene.seats[i][1],draw(g,x,y){pkOval(g,'rgba(18,35,38,.45)',x,y,12*z+3,4);pkPic(g,P.a,x,y,Math.sin(t/700+i*2)>.55?1:0,i%2?-1:1,z)}}});
  const b=typeof hunt==='function'&&typeof huntBoss==='function'&&huntBoss(),q=b&&ART[b.a]?.[0];
  if(q){const z=Math.min(72/q[2],58/q[3]),[x0,y0,up]=HubScene.poster;a.push({x:x0,y:y0+.5,draw(g,x,y){pkPic(g,b.a,x-(q[2]/2-q[4])/2*z,y-.5+up-(q[3]/2-q[5])/2*z,0,1,z)}})}
  return a}
/* ---------- together ----------
   Ten times a second everyone says where they are, if that changed, and once a second anyway. Guests tell the host, who passes the whole list on:
   {k:'walk',at:[x,y,which way,meows]} and {k:'walkers',l:[[player,x,y,which way,meows],...]}. Lost ones don't matter. */
function hubNet(t){
  if(!roomy()||!stroll)return;stroll.crowd(me,here.filter(p=>p!==me));
  if(t-hubSent<100)return;const mine=[...stroll.where,hubMeows],key=mine+'|'+(mode==='host'?[...hubAt.values()].join(';'):'');
  if(key===hubLast&&t-hubSent<1000)return;hubSent=t;hubLast=key;
  if(mode==='guest'){if(links[0])fast(links[0],{k:'walk',at:mine});return}
  for(const l of links)fast(l,{k:'walkers',l:[[me,...mine],...links.filter(o=>o!==l&&hubAt.has(o.pid)).map(o=>[o.pid,...hubAt.get(o.pid)])]})}
const walkOK=a=>Array.isArray(a)&&a.length===4&&a.every(Number.isFinite);
function hubHear(l,m){if(on)return;
  if(m.k==='walk'&&mode==='host'&&walkOK(m.at)){hubAt.set(l.pid,m.at);stroll?.heard(l.pid,...m.at,now())}
  else if(m.k==='walkers'&&mode==='guest'&&Array.isArray(m.l))for(const q of m.l.slice(0,MAX))if(Array.isArray(q)&&Number.isInteger(q[0])&&q[0]!==me&&walkOK(q.slice(1)))stroll?.heard(q[0],...q.slice(1),now())}
/* One frame, on the hub itself and behind the screens opened from it. Behind those it stands still, unless others are walking about. */
function hubDraw(t){
  cx.save();cx.setTransform(1,0,0,1,0,0);
  if(!stroll){cx.fillStyle='#86b655';cx.fillRect(0,0,cv.width,cv.height);cx.restore();return}
  const shared=roomy(),live=shared||inHub()&&$('sheet').hidden,dt=Math.min(.07,(t-hubT)/1000);hubT=t;let then=null;if(!shared)stroll.crowd(0,[]);stroll.fit(vw,vh,Math.min(2,cv.width/vw));
  if(live)then=stroll.step(t,dt);
  if(live||hubDraw.w!==vw||hubDraw.h!==vh){stroll.paint(t);hubDraw.w=vw;hubDraw.h=vh}
  cx.drawImage(stroll.pic,0,0,cv.width,cv.height);cx.restore();
  if(live&&$('hbTags')){
    const id=stroll.near(),verb=$('hbPaw').lastChild,n=id?SPOTS.find(s=>s.id===id).n:'Meow',put=(el,o)=>{if(el.hidden!==o.out)el.hidden=o.out;if(!o.out)el.style.transform='translate('+Math.round(el.dataset.id?Math.max(el.textContent.length*4.7+18,Math.min(vw-el.textContent.length*4.7-18,o.x)):o.x)+'px,'+Math.round(o.y)+'px) translate(-50%,'+(el.dataset.id?'-100%':'0')+')'};
    if(verb.textContent!==n){verb.textContent=n;$('hbPaw').classList.toggle('near',!!id)}
    for(const o of stroll.tags()){const el=$(SPOTS.find(s=>s.id===o.id).el);if(el){put(el,o);el.classList.toggle('near',o.id===id)}}
    const box=$('hbNames'),all=shared?stroll.names():[],key=all.map(o=>o.id+NAME[o.id]+COL[o.id]).join();
    if(box.dataset.k!==key){box.dataset.k=key;box.innerHTML=all.map(o=>'<span style="--c:'+COL[o.id]+'">'+playerHTML(o.id)+'</span>').join('')}
    all.forEach((o,i)=>put(box.children[i],o))}
  if(then&&hubLive())then()}
