/* ---------- the hub ----------
   Play on the main menu leads here: a small park the player walks through as one of their animals, with a place for every screen that isn't on the menu. In a room, everyone in it
   walks the same park until all of them stand at the gate, which starts the battle. The room's own screen, lobby(), has its code and players. Ground, places and steering are in hub/,
   fetched the first time and drawn by hub/hub.js. This file has the list of places and everything that touches the rest of the game.
   SPOTS  id   its drawing and where it stands: PLOTS in hub/scene.js
          el   id of its name tag, which badges and the tour use
          run  opens its screen. That screen's way back is hub()
          on   left out while this is false
          lock why it can't be opened yet, or ''
          note a short count beside the name
   A new place needs a row here and a plot and a drawing in hub/scene.js. */
const SPOTS=[
  {id:'fight',el:'mF',n:'Fight',run:()=>!roomy()?fight():here.length<2?lobby():gatePlain=!gatePlain},
  {id:'team',el:'mT',n:'Team',run:()=>choose(hub)},
  {id:'reserve',el:'mV',n:'Reserve',run:()=>reserve()},
  {id:'pods',el:'mP',n:'Seed Pods',run:()=>pods('pods')},
  {id:'lures',el:'mL',n:'Lures',run:()=>pods('lures')},
  {id:'park',el:'mPk',n:'Park',run:()=>park()},
  {id:'errands',el:'mE',n:'Errands',run:()=>errands()},
  {id:'modify',el:'mMod',n:'Modification',run:()=>modify()},
  {id:'guide',el:'mGuide',n:'Field Guide',on:()=>typeof guide==='function',run:()=>guide(),note:()=>typeof badgeCount==='function'?badgeCount().join(' / '):''},
  {id:'hunt',el:'mHunt',n:'Boss Hunt',on:()=>typeof hunt==='function',run:()=>hunt(),lock:()=>mayRun(done)?'':'Clear stage '+tagOf(RUN_FROM)},
  {id:'monsoon',el:'mMonsoon',n:'Monsoon',run:()=>monsoon(),lock:()=>mayRun(done)?'':'Clear stage '+tagOf(RUN_FROM)},
  {id:'weekly',el:'mWeekly',n:'Weekly',run:()=>weekly()},
  {id:'account',el:'mAccount',n:'Account',on:()=>!TRY,run:()=>accountMenu()},
  {id:'pin',el:'mI',n:'Home screen',on:()=>canPin(),run:()=>pinGuide()}];
const spots=()=>SPOTS.filter(s=>!s.on||s.on());
/* ---------- avatars ----------
   Everyone walks as an animal unit they own, picked in palMenu() and kept in save.pal. pals[p] is player p's, as the host has them, by picture name. */
const PAL0='a_kampung',palOK=a=>typeof a==='string'&&sideOf(PLANT[kOf(a)]||{})==='lures',myPal=()=>palOK(save.pal)&&owned(kOf(save.pal))?save.pal:PAL0;
let pals=[PAL0,PAL0,PAL0,PAL0];
/* Alone in the hub there is only this player, whatever seat they had in the last room */
const palAt=p=>p===me||!on&&!roomy()?myPal():pals[p]||PAL0;
/* A unit of several animals walks as all of them, one behind the other */
const herdOf=a=>{const k=kOf(a);return PLANT[k].gang?gangOf(k).map((_,i)=>palArt(k,i+1)):[a]};
/* One animal at x, y. s: art, walk, m which way it faces, j its own rhythm, first of its herd */
function palDraw(g,p,s,x,y,t){
  const P=PLANT[kOf(palAt(p))],q=ART[s.art][0],z=Math.min(1.1,84/q[3],104/q[2]),swim=SWIM.has(famOf(P)),up=P.fly&&s.walk?Math.min(P.fly,18)*.9+Math.sin(t/160+s.j)*2:0;
  const f=s.walk?(P.fly?7:2+Math.floor(t/80+s.j)%4):Math.sin(t/700+s.j*2)>.55?1:0,r=q[2]*z/4;
  if(roomy()&&s.first){g.strokeStyle='#2b2233';g.lineWidth=3.6;g.beginPath();g.ellipse(x,y,r+4,(r+4)*.42,0,0,7);g.stroke();g.strokeStyle=COL[p];g.lineWidth=2.2;g.stroke()}
  /* Whoever lives in water brings a puddle of it */
  if(swim){pkOval(g,'#3f8fb0',x,y,r+7,(r+7)*.36);pkOval(g,'#7fd0e4',x,y+.6,r+5,(r+5)*.33);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=1.4;g.beginPath();g.ellipse(x,y+.6,r*.72+Math.sin(t/400+s.j)*2,r*.2,0,0,7);g.stroke()}
  else pkOval(g,'rgba(40,40,10,.25)',x,y,Math.max(9,r*.8),Math.max(4,r*.32));
  pkPic(g,s.art,x,y-up+(swim?Math.sin(t/500+s.j)*1.2:0),f,s.m,z,0,swim?.14:0)}
function palCall(p,g=.5,after=0,rate=1){const a=herdOf(palAt(p))[0];sound('call '+(CALLS[a]?a:CALLS[palAt(p)]?palAt(p):PAL0),after,g,rate)}
function palMenu(){
  stroll?.letGo();show('avatar','<div class="card" id="team"><h2><span>Avatar</span><span id="palN"></span></h2><div id="tiles"></div></div><button class="main" id="mK">Done</button>');
  $('veil').firstChild.classList.add('wide');$('mK').onclick=hub;
  const all=PLANT.map((_,k)=>k).filter(k=>palOK(PLANT[k].a)&&owned(k)),groups=GROUPS.filter(n=>all.some(k=>groupOf(PLANT[k])===n));
  $('tiles').innerHTML=groups.map(n=>'<h3>'+n+'</h3>'+byCost(all.filter(k=>groupOf(PLANT[k])===n)).map(k=>'<button data-k="'+k+'" '+tint(PLANT[k])+'>'+img(k)+PLANT[k].n+'</button>').join('')).join('');
  const mark=()=>{$('palN').textContent=PLANT[kOf(myPal())].n;for(const b of $('tiles').querySelectorAll('button'))b.setAttribute('aria-pressed',PLANT[b.dataset.k].a===myPal())};mark();
  $('tiles').onclick=e=>{const b=e.target.closest('button');if(!b)return;save.pal=PLANT[b.dataset.k].a;keep();queueAuto();pals[me]=myPal();palCall(me,1);mark();if(mode==='host')shareLobby();else if(mode==='guest'&&links[0])send(links[0],{k:'pal',a:myPal()})}}
/* Copies pulled and modifications rolled since the team was last told count too, from whatever screen */
function syncTeam(){if((mode==='host'||mode==='guest')&&JSON.stringify(potsOf(team))!==JSON.stringify(pots[me]))tellTeam()}
let hubOn=false,stroll=null,hubGet=null,hubT=0,hubSent=0,hubLast='',hubMeows=0,hubSync=0;   // hubOn: the hub is what lies behind the screens
const hubAt=new Map();   // the host's list of where each guest is
const roomy=()=>!on&&(mode==='host'||mode==='guest'),inHub=()=>$('veil').dataset.is==='hub',hubLive=()=>inHub()&&$('sheet').hidden&&!$('veil').inert;
/* Fetches the hub once. A failed try can be repeated. */
function hubLoad(){return hubGet||=(async()=>{
  const v='?v=/*HUBV*/',add=(tag,o)=>new Promise((ok,no)=>{const e=Object.assign(document.createElement(tag),o);e.onload=ok;e.onerror=()=>{e.remove();no(Error('Hub file missing'))};document.head.appendChild(e)});
  await Promise.all([add('link',{rel:'stylesheet',href:'hub/hub.css'+v}),add('script',{src:'hub/scene.js'+v}).then(()=>add('script',{src:'hub/hub.js'+v}))]);
  if(typeof HubScene==='function')HubScene=HubScene({box,rim,pkOval,pkPic,pkGlint,dice,trace,away,SOFT,PKB,pod,LURE});
  stroll=HubWalk({ids:spots().map(s=>s.id),live:hubLive,act:hubAct,actors:hubCast,herd:p=>herdOf(palAt(p)),draw:palDraw,called:palHeard,calm,tint:p=>roomy()?COL[p]:'#fff6df'})})().catch(e=>{hubGet=null;console.warn('Hub unavailable',e);throw e})}
/* The hub as the backdrop of a room's own screen */
function hubBehind(){ascMenu.release();hubOn=true;hubLoad().catch(()=>{})}
function hub(){
  let gift=null;
  bars(false);   // a room comes here straight from its battle
  if(roomy())syncTeam();else{activeChallenge=null;stop();tuneWave=0;mode='menu';setStage(opens(done));parkDay();gift=daily()}
  ascMenu.release();hubOn=true;show('hub','<p id="hbWait">Loading…</p>');
  if(stroll)hubUI();else hubLoad().then(()=>{if(inHub())hubUI()},()=>{if(inHub())hubPlain()});
  if(gift)gift();if(!roomy()&&typeof backupNudge==='function')setTimeout(backupNudge,1500)}
/* Out of a room, back to the hub alone */
function leaveRoom(){if(mode==='guest')roomKept();stop();mode='menu';hub()}
function askLeave(){stroll?.letGo();pop('<h2>Leave room '+code+'?</h2>'+(mode==='host'&&links.length?'<p>This closes the room.</p>':''),[['Stay'],['Leave',leaveRoom]])}
/* The last room this player was in as a guest, so they can go back without its code. Forgotten once it turns out to be closed, or after ROOM_KEEP. */
const ROOM_KEY='catappaRoom',ROOM_KEEP=2*36e5;
function roomKept(){try{localStorage[ROOM_KEY]=JSON.stringify([code,Date.now()])}catch{}}
function roomGone(c=code){try{if(lastRoom()===c)localStorage.removeItem(ROOM_KEY)}catch{}}
function lastRoom(){try{const[c,t]=JSON.parse(localStorage[ROOM_KEY]),d=Date.now()-t;return /^[A-Z]{4}$/.test(c)&&d>=0&&d<ROOM_KEEP?c:''}catch{return''}}
function backIn(){const c=lastRoom();if(c)newest(c,()=>join(c))}
const backHTML=()=>{const c=lastRoom();return c?'<button class="main" id="mBack">Rejoin '+c+'</button>':''},backWire=()=>{if($('mBack'))$('mBack').onclick=backIn};
/* Who came or went, and the stage if that changed it. The host's own pick is only news to the others. who, names, old: the players, what they were called and the stage before */
const stageSay=()=>M.hunt?'Boss Hunt':M.run?'Monsoon':activeChallenge?'Weekly · '+activeChallenge.title:'Stage '+M.tag;
function roomNews(old,who,names){if(on)return;
  const came=here.filter(p=>p!==me&&!who.includes(p)).map(playerLabel),left=names.filter((_,i)=>who[i]!==me&&!here.includes(who[i])),at=pickKey()===old?'':stageSay(),one=came.length?list(came)+' joined':left.length?list(left)+' left':'';
  const wait=!at&&left.length&&here.length>1&&here.every(isReady);
  if(one)toast(one+(at?': '+at:wait?'. Waiting 10 s':''),wait?GATE_HOLD:4000);else if(at&&mode==='guest')toast(at+(activeChallenge&&!weekReady()?'. '+WEEK_TEAM:''),activeChallenge?4000:2500)}
const spotHTML=s=>{const l=s.lock&&s.lock(),n=l||s.note&&s.note();return s.n+(n?'<small>'+n+'</small>':'')};
const PAW='<svg viewBox="0 0 40 36" aria-hidden="true"><ellipse cx="6" cy="16" rx="4" ry="5" transform="rotate(-20 6 16)"/><ellipse cx="15" cy="7" rx="4.2" ry="6"/><ellipse cx="25" cy="7" rx="4.2" ry="6"/><ellipse cx="34" cy="16" rx="4" ry="5" transform="rotate(20 34 16)"/><ellipse cx="20" cy="25" rx="11" ry="9"/></svg>';
function hubUI(){
  const all=spots();stroll.open(all.map(s=>s.id));stroll.look();
  $('veil').firstChild.innerHTML='<div id="hbGround"></div><div id="hbTags">'+all.map(s=>'<button id="'+s.el+'" data-id="'+s.id+'" hidden>'+spotHTML(s)+'</button>').join('')+'</div><div id="hbNames"></div>'+
    '<div id="hbTop">'+purse()+'<button id="hbPal" aria-label="Avatar">'+img(kOf(myPal()))+'</button><button id="hbAll">Places</button></div><div id="hbRooms" hidden><button id="hbRoom"></button><button id="hbStage"></button></div><button id="hbArrow" aria-label="To the gate" hidden><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7h7V2l8 8-8 8v-5H3z"/></svg>Gate</button><div id="hbCount" aria-live="assertive"></div>'+
    '<div id="hbPad" role="group" aria-label="Walk"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M44 12L50 5L56 12ZM44 88L50 95L56 88ZM12 44L5 50L12 56ZM88 44L95 50L88 56Z"/></svg><div id="hbKnob"></div></div><button id="hbMenu">'+(roomy()?'Leave':'Menu')+'</button><button id="hbChat" data-n="" hidden>Chat</button><button id="hbPaw">'+PAW+'<span>Call</span></button>';
  $('hbAll').onclick=hubList;$('hbArrow').onclick=()=>hubGo('fight');$('hbMenu').onclick=()=>roomy()?askLeave():menu();$('hbPaw').onclick=hubAct;$('hbChat').onclick=chat;$('hbRoom').onclick=()=>roomy()?lobby():backIn();$('hbStage').onclick=()=>mode==='host'?stages(hub):toast('The host picks',1800);$('hbPal').onclick=palMenu;
  $('hbTags').onclick=e=>{const b=e.target.closest('button');if(b)hubGo(b.dataset.id)};
  $('hbGround').onclick=e=>{const b=$('hbGround').getBoundingClientRect(),id=stroll.at(e.clientX-b.left,e.clientY-b.top);if(id)hubGo(id)};
  stroll.wire($('hbPad'),$('hbKnob'));tripBadge();pkBadge();hubRoom();chatBadge()}
/* The room's code, how many are at the gate and the stage, over the hub. drawLobby() calls this whenever something about the room changes. */
function hubRoom(){const b=$('hbRoom'),plain=$('hbPlain');if(plain&&roomy()&&$('mF'))$('mF').innerHTML='Fight<small>'+gateSay()+'</small>';if(!b)return;const s=$('hbStage');s.hidden=!roomy();
  if(!roomy()){const c=lastRoom();b.parentNode.hidden=!c;if(c)b.textContent='Rejoin '+c;return}b.parentNode.hidden=false;
  b.innerHTML='Room '+code+'<small>'+(here.length>1?gateSay().replace('at the gate','<i>at the gate</i>'):'Invite')+'</small>';s.textContent=activeChallenge?activeChallenge.title:stageSay();s.classList.toggle('fixed',mode!=='host');
  /* Too little room for both: the count goes without its words, so that the stage's name stays whole */
  b.classList.remove('short');b.classList.toggle('short',s.scrollWidth>s.clientWidth)}
/* ---------- the gate ----------
   A room's battle starts once every player stands at the gate for GATE ms, with no menu open. Each page watches its own player; the host counts and starts. */
const GATE=3000,gateSay=()=>here.filter(isReady).length+' / '+here.length+' at the gate';
let gateAsked=0,gateGo=0,gatePlain=false;   // gateGo: when the countdown under way ends. gatePlain: at the gate, where there is no hub to walk in
/* The room's own screen doesn't take anyone away from the gate, any other does */
const roomCard=()=>$('veil').dataset.is==='lobby',atGate=()=>(hubLive()||roomCard()&&$('sheet').hidden)&&!document.hidden&&(stroll&&(roomCard()||$('hbGround'))?HubScene.gate(...stroll.where):gatePlain);
/* Why someone isn't at the gate. Only the number travels: a guest tells the host {k:'busy',n}, who passes on everyone's with the votes. */
const BUSY=['Not at the gate','In a menu','Pulling','Editing team','Away','In chat'];let busyTold=-1;
const hubBusy=()=>{const is=$('veil').dataset.is;return document.hidden?4:chatOpen()?5:is==='pods'?2:is==='team'?3:hubLive()||roomCard()?0:1};
document.addEventListener('visibilitychange',()=>{if(roomy())gateTick(now())});
function gateTick(t){const yes=atGate(),b=hubBusy();if(b!==busyTold&&(mode==='host'||links[0])){busyTold=b;if(mode==='host')tellVotes();else send(links[0],{k:'busy',n:b})}
  if(mode==='guest'){if(links[0]&&lobbyRound&&yes!==isReady(me)&&t-gateAsked>300){gateAsked=t;send(links[0],{k:'vote',yes,round:lobbyRound})}}
  else{if(yes!==gateHost){gateHost=yes;tellVotes()}
    const go=links.length>0&&gateOpen();if(go!==!!gateGo){gateCount(go);tellVotes()}if(gateGo&&t>=gateGo)return startGame()}
  const n=gateGo?Math.max(1,Math.min(GATE/1000,Math.ceil((gateGo-t)/1000)))+'':'';if(n&&roomCard())put('mP','Starts in '+n);
  const c=$('hbCount');if(c){if(c.textContent!==n){c.textContent=n;if(n)sound('call '+PAL0,0,.25)}}}
/* Starts or stops the countdown */
function gateCount(go){if(!!go!==!!gateGo)gateGo=go?now()+GATE:0}
/* Back in the middle, so that nobody still stands at the gate from the battle before */
function hubHome(){gatePlain=false;gateGo=0;stroll?.home()}
/* From the room's own screen */
function hubGate(){hub();if(stroll&&$('hbGround'))hubGo('fight');else gatePlain=true}
/* Without the hub's files every place is still a tap away */
function hubPlain(){show('hub','<h1>Places</h1><div id="hbPlain" class="card">'+spots().map(s=>'<button class="pickb" id="'+s.el+'" data-id="'+s.id+'">'+spotHTML(s)+'</button>').join('')+'</div>'+purse()+'<button class="small" id="mB">'+(roomy()?'Leave':'Menu')+'</button>');
  $('hbPlain').onclick=e=>{const b=e.target.closest('button');if(b)hubOpen(b.dataset.id)};$('mB').onclick=()=>roomy()?askLeave():menu();tripBadge();pkBadge()}
function hubOpen(id){const s=SPOTS.find(s=>s.id===id),l=s.lock&&s.lock();if(l)return toast(l,1800);stroll?.letGo();s.run()}
function hubGo(id){if(calm()){stroll.jump(id);return hubOpen(id)}stroll.go(id,()=>hubOpen(id))}
/* The place within reach. In a room with others, standing at the gate is all there is to do there. */
const hubNear=()=>{const id=stroll.near();return id==='fight'&&roomy()&&here.length>1?null:id};
/* The paw button, E, Space or Enter */
function hubAct(){if(!stroll)return;const id=hubNear();if(id)return hubOpen(id);if(!emoTurn($('hbPaw')))return;hubMeows++;stroll.meow(now());palCall(me,1)}
function hubList(){stroll.letGo();pop('<h2>Places</h2><div class="row2" id="hbList">'+spots().map(s=>'<button class="pickb" data-id="'+s.id+'">'+$(s.el).innerHTML+'</button>').join('')+'</div>',[['Close']]);
  $('hbList').onclick=e=>{const b=e.target.closest('button');if(b){shut();stroll.jump(b.dataset.id);hubOpen(b.dataset.id)}}}
/* Who else is about: animals from the team, in front of its den */
function hubCast(t){
  const a=team.map(k=>PLANT[k]).filter(P=>P.a!==palAt(me)&&P.pet&&P.pet!=='god'&&ART[P.a]?.length>=9&&!SWIM.has(famOf(P))).slice(0,4).map((P,i)=>{const q=ART[P.a][0],z=Math.min(1,60/q[3],76/q[2]);
    return{x:HubScene.seats[i][0],y:HubScene.seats[i][1],draw(g,x,y){pkOval(g,'rgba(18,35,38,.45)',x,y,12*z+3,4);pkPic(g,P.a,x,y,Math.sin(t/700+i*2)>.55?1:0,i%2?-1:1,z)}}});
  return a}
/* ---------- together ----------
   Ten times a second everyone says where they are, if that changed, and once a second anyway. Guests tell the host, who passes the whole list on:
   {k:'walk',at:[x,y,which way,meows]} and {k:'walkers',l:[[player,x,y,which way,meows],...]}. Lost ones don't matter. */
function hubNet(t){
  if(!roomy())return;if(t-hubSync>400){hubSync=t;syncTeam()}gateTick(t);if(!roomy())return;
  if(!stroll){if(mode==='guest'&&links[0]&&t-hubSent>1000){hubSent=t;fast(links[0],{k:'walk',at:[300,322,90,0]})}return}stroll.crowd(me,here.filter(p=>p!==me));
  if(t-hubSent<100)return;const mine=[...stroll.where,hubMeows],key=mine+'|'+(mode==='host'?[...hubAt.values()].join(';'):'');
  if(key===hubLast&&t-hubSent<1000)return;hubSent=t;hubLast=key;
  if(mode==='guest'){if(links[0])fast(links[0],{k:'walk',at:mine});return}
  for(const l of links)fast(l,{k:'walkers',l:[[me,...mine],...links.filter(o=>o!==l&&hubAt.has(o.pid)).map(o=>[o.pid,...hubAt.get(o.pid)])]})}
const walkOK=a=>Array.isArray(a)&&a.length===4&&a.every(Number.isFinite);
function hubHear(l,m){if(on)return;
  if(m.k==='walk'&&mode==='host'&&walkOK(m.at)){l.seen=now();hubAt.set(l.pid,m.at);stroll?.heard(l.pid,...m.at,now())}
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
    const id=hubNear(),verb=$('hbPaw').lastChild,n=id?SPOTS.find(s=>s.id===id).n:'Call',put=(el,o)=>{if(el.hidden!==o.out)el.hidden=o.out;if(!o.out)el.style.transform='translate('+Math.round(el.dataset.id?Math.max(el.textContent.length*4.7+18,Math.min(vw-el.textContent.length*4.7-18,o.x)):o.x)+'px,'+Math.round(o.y)+'px) translate(-50%,'+(el.dataset.id?'-100%':'0')+')'};
    if(verb.textContent!==n){verb.textContent=n;$('hbPaw').classList.toggle('near',!!id)}
    for(const o of stroll.tags()){const el=$(SPOTS.find(s=>s.id===o.id).el);if(el){put(el,o);el.classList.toggle('near',o.id===id)}}
    /* Points to the gate from the edge of the screen while a room's gate is out of sight */
    const ar=$('hbArrow'),q=shared&&here.length>1&&stroll.spot('fight'),far=!!q&&(q.x<10||q.x>vw-10||q.y<120||q.y>vh*.8);if(ar.hidden===far)ar.hidden=!far;
    if(far){const u=Math.max(56,Math.min(vw-56,q.x)),v=Math.max(150,Math.min(vh-230,q.y));ar.style.transform='translate('+Math.round(u)+'px,'+Math.round(v)+'px) translate(-50%,-50%)';ar.firstChild.style.transform='rotate('+Math.round(Math.atan2(q.y-v,q.x-u)*180/Math.PI)+'deg)'}
    const box=$('hbNames'),all=shared?stroll.names():[],key=all.map(o=>o.id+NAME[o.id]+COL[o.id]).join();
    if(box.dataset.k!==key){box.dataset.k=key;box.innerHTML=all.map(o=>'<span style="--c:'+COL[o.id]+'">'+playerHTML(o.id)+'</span>').join('')}
    all.forEach((o,i)=>put(box.children[i],o))}
  if(then&&hubLive())then()}
