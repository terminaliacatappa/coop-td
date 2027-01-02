/* ---------- tutorials ----------
   Three of them: a tour of the menu and the hub, a first battle on stage 1, and how to put the game on a phone's home screen.
   save.tut holds how far each is: 0 not seen, 1 seen, 2 asked for again in Settings. New players get them by themselves; whoever has cleared a stage only on request.
   coach() runs every frame and works out from the game itself which step fits, so nothing breaks if a player runs ahead.
   A step: say    its text, or a function giving it
           at     what it points at: an element, several, or a spot on the map as {x, y, r} in map units
           btn    label of its button; without one the step ends by itself
           wait   not shown until this is true
           done   goes on by itself once this is true
           go     runs when the step begins
           aside  shows a unit being dragged from the bar: gives its number in PLANT */
const QUIET=Q.get('tour')==='off',due=n=>!QUIET&&(save.tut[n]===2||!save.tut[n]&&!done);
const seenIt=n=>{save.tut[n]=1;keep()};
const own4=()=>cur?[...cur.towers.filter(t=>t.p===me),...[...V.pend.values()].map(p=>({...p,p:me,l:TOP,id:-1}))]:[];
const canPay=k=>cur&&cur.gold-owed()>=mine(k).cost&&!enough(me,k,own4());
const cheap=()=>team.find(k=>canPay(k)&&PLANT[k].pet)??team.find(canPay);
const tall=()=>{const a=team.filter(k=>canPay(k)&&!PLANT[k].pet);return a.sort((x,y)=>PLANT[y].up-PLANT[x].up)[0]??cheap()};
const grows=()=>own4().filter(t=>t.id>0&&t.l<TOP&&cur.gold-owed()>=upCost(t)).sort((a,b)=>upCost(a)-upCost(b))[0];
const obeys=()=>own4().filter(t=>t.id>0&&ordersOf(PLANT[t.k]).length).sort((a,b)=>(b.id===sel)-(a.id===sel))[0];
const lookTo=(x,y,z=zMid)=>{const to={x,y:y*K-50/z,z};glide.x=glide.y=0;if(calm()){trip=null;Object.assign(cam,to);look()}else trip={from:{...cam},to,t:now()}};
const onIt=t=>({x:t.x,y:t.y,r:PLANT[t.k].r+7});
/* A step about a place in the hub: the view moves there and its name is lit up */
let step0=0;const seePlace=(id,el)=>({go:()=>stroll&&stroll.look(id),at:()=>[$(el)]});
const TOURS={
  menu:[
    {at:()=>[$('mPlay')],say:'<b>Welcome to Catappa</b>Tap Play.',done:()=>$('veil').dataset.is!=='menu',open:1},
    {at:()=>[$('mS')],wait:()=>!!$('mCo'),say:'<b>Solo or Co-op</b>Both lead to the hub. Tap Solo for now.',done:inHub,open:1},
    {wait:()=>!!$('hbTags')||!!$('hbPlain'),at:()=>$('hbPad')&&[$('hbPad')],say:()=>'<b>Hub</b>'+(touch?'Drag the stick to walk.':'Walk with the arrow keys or WASD.')+' Tap a place to go there.',btn:'Next',done:()=>!!stroll&&stroll.walked-step0>90,open:1,go:()=>{step0=stroll?stroll.walked:0}},
    {...seePlace('team','mT'),say:'<b>Team and Reserve</b>Team: up to '+TEAM+' units. Reserve: all units and their abilities.',btn:'Next'},
    {...seePlace('pods','mP'),say:()=>'<b>Seed Pods and Lures</b>Seed Pods give trees. Lures give animals. '+PULL+' Seeds per pull.',btn:'Next'},
    {...seePlace('park','mPk'),say:'<b>Park</b>Daily Seeds from trees, gifts from visitors.',btn:'Next'},
    {...seePlace('errands','mE'),say:'<b>Errands</b>Units earn Seeds or Sap. They can still fight.',btn:'Next'},
    {...seePlace('fight','mF'),say:'<b>Fight</b>Tap to choose a stage.',done:()=>!inHub(),open:1}],
  fight:[
    {go:()=>lookTo(HOME[0],HOME[1]),at:()=>({x:HOME[0],y:HOME[1],r:HOME[2]+14}),say:()=>'<b>Protect the banyan</b>You have '+cur.lives+' lives. Stop enemies before they reach the tree.',btn:'Next'},
    {go:()=>{const e=entry();lookTo(e.x,e.y/K+50/zMid/K)},wait:()=>cheap()!==undefined,aside:cheap,say:()=>'<b>Place a unit</b>Drag '+PLANT[cheap()].n+' beside the path.',done:()=>own4().length>0},
    {wait:()=>tall()!==undefined,aside:tall,say:()=>'<b>Add another</b>Drag '+PLANT[tall()].n+' near the path.',btn:'Skip this',done:()=>own4().length>1||tall()===undefined},
    {at:()=>mode==='guest'?null:[$('go')],say:()=>mode==='guest'?'<b>Wave 1</b>Waiting for the host.':'<b>Wave 1</b>Tap Start.',done:()=>cur.wave>0},
    {say:()=>'<b>Defeat enemies for gold</b>Drag to move, '+(touch?'pinch':'scroll')+' to zoom.',btn:'Got it'},
    {wait:()=>!!grows(),at:()=>{const t=grows();return!t?null:t.id===sel?[$('sUp')]:onIt(t)},say:()=>{const t=grows();return!t?'':t.id===sel?'<b>Upgrade</b>Tap Upgrade. Limit 2 per unit.':'<b>Upgrade</b>Tap the base of '+PLANT[t.k].n+'.'},btn:'Later',done:()=>own4().some(t=>t.id>0&&t.l>1)},
    {wait:()=>!!obeys(),at:()=>{const t=obeys();return!t?null:t.id===sel?[$('aims')]:onIt(t)},say:()=>{const t=obeys();return!t?'':t.id===sel?'<b>Targeting</b>Choose a target priority.':'<b>Targeting</b>Tap '+PLANT[t.k].n+' to change targets.'},btn:'Got it'},
    {wait:()=>!cur.busy||cur.wave>1,at:()=>mode==='guest'?null:[$('go')],say:()=>'<b>Next wave</b>'+pace()+(mode==='guest'?'':' Tap ☰ at the top left, then '+cur.speed+'×, to change speed.'),btn:'Got it'},
    {say:()=>'<b>Minibosses on waves 10 and 15</b>Clear all '+M.waves+' waves to earn Seeds.',btn:'Let\'s go',last:1}]};
let tour='',at4=0,begun=-1,shown='',lay4=null;
function endTour(){const n=tour;tour='';quietly();if(n==='menu'&&stroll)stroll.look();if(n)seenIt(n)}
function quietly(){if(!shown)return;shown='';$('coach').hidden=true;$('veil').inert=false}
function nextStep(){if(++at4>=TOURS[tour].length)endTour()}
/* A free spot in view for unit k, off the lane, from where it covers the most of it */
function goodSpot(k){const P=mine(k),b=$('cSay').getBoundingClientRect(),o=cv.getBoundingClientRect(),top=Math.min(vh*.5,b.bottom-o.top+20);let best=null,m=0;
  for(let X=44;X<=vw-44;X+=14)for(let Y=top;Y<=vh-24;Y+=14){const[x,y]=toW(X,Y);if(blocked(x,y,k,cur.towers))continue;let n=0;for(const p of path)if(Math.hypot(p[0]-x,p[1]-y)<P.up*.92)n++;n*=1-1.4*Math.abs(X/vw-.5)**2;
    if(cur.towers.some(t=>Math.abs(t.x-x)<70&&(y-t.y)*K>-25&&(y-t.y)*K<120))n*=.4;   // not where its crown would hide someone
    if(n>m){m=n;best={k,x,y}}}
  return best}
/* Which tour belongs on the screen right now */
function which(){if(!$('sheet').hidden)return'';const is=$('veil').dataset.is;if(is==='menu'||is==='play'||is==='hub'&&(!roomy()||tour==='menu')||tour==='menu'&&is==='solo')return due('menu')?'menu':'';
  if(is==='solo')return due('fight')&&stage===1?'solo':'';return!is&&mode!=='menu'&&on&&stage===1&&cur&&!cur.over&&due('fight')?'fight':''}
const PICK={at:()=>[$('mP')],say:'<b>Your first battle</b>Tap Start.',open:1};
let game4=null;
function coach(){if(QUIET||!$('coach'))return;const w=which();if(!w){if(tour==='menu'&&$('sheet').hidden)endTour();if(tour==='fight'&&(mode==='menu'||cur&&cur.over))tour='';return quietly()}   // a battle left or lost starts its tutorial over
  if(w==='solo'){tour='';return present('solo',PICK)}
  const game=w==='fight'&&(S||'guest');if(tour!==w||w==='fight'&&game!==game4){tour=w;at4=0;begun=-1;game4=game}
  const q=TOURS[tour][at4];if(tour==='fight'&&begun<0&&trip)return;   // let the opening shot finish
  if(begun!==at4){begun=at4;lay4=null;q.go&&q.go()}
  if(q.done&&q.done()){nextStep();return}
  if(q.wait&&!q.wait())return quietly();
  present(tour+at4,q)}
/* Puts a step on screen. In the menu everything else goes dark and waits; in a battle nothing is ever blocked. */
function present(id,q){const box=$('coach'),say=$('cSay'),fight=tour==='fight',text=typeof q.say==='function'?q.say():q.say,key=id+text;
  if(shown!==key){const fresh=!shown.startsWith(id);shown=key;box.hidden=false;box.className=fight?'fight':q.open?'open':'block';$('veil').inert=!fight&&!q.open;
    const n=TOURS[tour]?.length;$('cText').innerHTML=text;$('cRow').innerHTML=(q.last?'':'<button id="cSkip">Skip tutorial</button>')+(n?'<span>'+(at4+1)+' / '+n+'</span>':'')+(q.btn?'<button id="cNext">'+q.btn+'</button>':'');
    if($('cSkip'))$('cSkip').onclick=()=>{if(!tour)tour='fight';endTour()};if($('cNext')){$('cNext').onclick=nextStep;if(!fight)$('cNext').focus({preventScroll:true})}
    if(fresh&&!fight){const a=q.at&&q.at();if(a&&a[0]&&!$('hbTags'))a[0].scrollIntoView({block:'nearest'})}}
  const ring=$('cRing'),o=cv.getBoundingClientRect(),put4=(e,l,t,w,h)=>{const s=[l,t,w,h].map(x=>Math.round(x)+'px').join();if(e.dataset.s===s)return;e.dataset.s=s;[e.style.left,e.style.top,e.style.width,e.style.height]=s.split(',')};
  const k=q.aside&&q.aside();let a=k!==undefined&&k!==null&&k!==false&&q.aside?[$('pal').children[team.indexOf(k)]]:q.at&&q.at(),r=null;
  if(a&&!Array.isArray(a)){const[x,y]=toS(a.x,a.y);r={left:o.left+x-a.r*sc,right:o.left+x+a.r*sc,top:o.top+y-a.r*K*sc,bottom:o.top+y+a.r*K*sc};if(x<0||x>vw||y<0||y>vh)r=null}
  else if(a&&a[0]&&!a[0].closest('[hidden]')){const b=a.map(e=>e.getBoundingClientRect());r={left:Math.min(...b.map(q=>q.left))-5,right:Math.max(...b.map(q=>q.right))+5,top:Math.min(...b.map(q=>q.top))-5,bottom:Math.max(...b.map(q=>q.bottom))+(fight?5:9)}}
  ring.className=r?Array.isArray(a)?'':'round':'none';r?put4(ring,r.left,r.top,r.right-r.left,r.bottom-r.top):put4(ring,innerWidth/2,innerHeight/2,0,0);
  /* The text goes under the buttons at the top in a battle, clear of the units, the messages and the overview. In the menu it goes next to what it is about. */
  const h=say.offsetHeight,w=say.offsetWidth;if(fight)put4(say,o.left+8,o.top+56,Math.min(330,vw-($('mini').hidden?16:96)),0);
  else{const W4=Math.min(330,innerWidth-28);let y=(innerHeight-h)/2;if(r){const up=r.top-14-h,low=r.bottom+14,fits=low+h<innerHeight-12;y=fits&&!(q.open&&up>=12)?low:Math.max(12,up)}put4(say,(innerWidth-W4)/2,y,W4,0)}
  /* A see-through copy of the unit travels from the bar to a good spot, until the player picks it up. */
  const ghost4=$('cGo'),spot4=$('cSpot');say.classList.toggle('faint',!!(from&&from.drag));
  if(!q.aside||!r||trip){ghost4.hidden=spot4.hidden=true;return}
  const seen4=lay4&&(([x,y])=>x>10&&x<vw-10&&y>10&&y<vh-10)(toS(lay4.x,lay4.y));if(!lay4||lay4.k!==k||!seen4&&!fingers.size&&!(from&&from.drag))lay4=goodSpot(k);
  if(!lay4){ghost4.hidden=spot4.hidden=true;return}
  const[x,y]=toS(lay4.x,lay4.y),R=(PLANT[k].r+4)*sc;spot4.hidden=false;put4(spot4,o.left+x-R,o.top+y-R*K,R*2,R*2*K);
  ghost4.hidden=!!(from&&from.drag);const c=(now()/1900)%1,f=calm()?1:Math.min(1,Math.max(0,(c-.12)/.6)),e=f*f*(3-2*f),X=(r.left+r.right)/2,Y=(r.top+r.bottom)/2;
  if(ghost4.dataset.k!==''+k+!!mug[k]){ghost4.dataset.k=''+k+!!mug[k];ghost4.innerHTML=img(k)}
  ghost4.style.transform='translate('+Math.round(X+(o.left+x-X)*e)+'px,'+Math.round(Y+(o.top+y+4-Y)*e)+'px)';ghost4.style.opacity=calm()?.75:c>.88?(1-c)/.12*.9:.9}
$('coach').addEventListener('click',e=>{if(!$('coach').classList.contains('block')||e.target.closest('#cSay'))return;   // tapping what is lit up counts as Next
  const b=$('cRing').getBoundingClientRect();if(b.width&&e.clientX>b.left&&e.clientX<b.right&&e.clientY>b.top&&e.clientY<b.bottom)nextStep()});

/* ---------- on the home screen ----------
   On iPhone and iPad an icon on the home screen keeps a save of its own, apart from the browser's, so new players are told first thing and
   everyone else gets their save to take along. On Android the icon and the browser share one. */
const APP=matchMedia('(display-mode:standalone)').matches||matchMedia('(display-mode:fullscreen)').matches||navigator.standalone===true;
const IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1,DROID=/Android/.test(navigator.userAgent);
let offer=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();offer=e});addEventListener('appinstalled',()=>{offer=null;toast('Catappa is on your home screen.',3000)});
let pinState='pending';
const canPin=()=>!TRY&&(tg?supports('8.0')&&typeof tg.addToHomeScreen==='function'&&!['unsupported','added'].includes(pinState):!APP&&(IOS||DROID));
function pinStatus(state){
  if(pinState==='added'||!['missed','unknown','unsupported','added'].includes(state))return;
  pinState=state;
  if(canPin())return;
  $('sT3')?.remove();if(inHub()&&$('mI'))stroll&&$('hbTags')?hubUI():hubPlain()
}
function checkPin(){
  if(!tg||!canPin())return;
  if(pinState!=='pending')pinStatus(pinState);
  try{tg.checkHomeScreenStatus?.(pinStatus)}catch{}
}
if(tg&&canPin()){
  tg.onEvent('homeScreenAdded',()=>{pinStatus('added');toast('Catappa added to your home screen')});
  tg.onEvent('homeScreenFailed',()=>toast('Could not add the icon. Try again in Settings.'));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkPin()})
}
const played=()=>done>0||save.clr.length>0||save.sap>0||save.pods.log.length>0||Object.keys(save.inv).length>STARTERS.length;
function pinGuide(then){if(tg){
    try{tg.addToHomeScreen()}catch{toast('Could not open the home screen prompt.')}
    return
  }seenIt('icon');const old=IOS&&played(),li=a=>'<ol class="steps">'+a.map(t=>'<li>'+t+'</li>').join('')+'</ol>',safari=!/CriOS|FxiOS|EdgiOS|GSA\/|OPT\/|DuckDuckGo|FBAN|FBAV|Instagram|Line\//.test(navigator.userAgent);
  const steps=IOS?[...(old?['<b>Copy your save.</b> The app uses a separate save.<button class="pickb" id="pCopy">Copy save</button>']:[]),
      safari?'Tap <b>•••</b> beside the address bar, then <b>Share</b>. On older versions, <b>Share</b> is in the bar itself.':'Open this page in <b>Safari</b>. Tap <b>•••</b> beside the address bar, then <b>Share</b>.',
      'Scroll down and tap <b>Add to Home Screen</b>.','Leave <b>Open as Web App</b> on and tap <b>Add</b>.',
      old?'Open Catappa from the new icon and choose <b>Load my save</b>.':'Open Catappa from the new icon and play there.']
    :offer?['Tap <b>Add it now</b> below, then <b>Install</b>.','Open Catappa from the new icon. Your progress comes along.']
    :['Tap <b>⋮</b> at the top of the browser.','Tap <b>Add to Home screen</b> or <b>Install app</b>, and confirm.','Open Catappa from the new icon. If you use the same browser, your progress comes along.'];
  pop('<h2>Add to Home Screen</h2><div class="scroll">'+(IOS&&!old?'<p>The app and browser use separate saves.</p>':'')+li(steps)+(IOS?'<p><small>In the app, enter invite codes under Play → Co-op → Join code.</small></p>':'')+'</div>',
    [...(offer?[['Add it now',()=>{const o=offer;offer=null;o.prompt();then&&then()}]]:[]),[then?'Keep playing here':'Done',then]],'tall');
  if($('pCopy'))$('pCopy').onclick=async()=>{const t=packSave(),b=$('pCopy');try{await navigator.clipboard.writeText(t);b.textContent='Copied ✓'}catch{const a=document.createElement('textarea');a.className='field';a.readOnly=true;a.rows=3;a.value=t;b.replaceWith(a);a.select()}}}
/* What the menu opens with: for new players on a phone the home screen first, then the day's Seeds. The tour follows once these are closed. */
function greet(gift){
  checkPin();
  if(!tg&&!QUIET&&canPin()&&!save.tut.icon&&!played())pinGuide(gift);else if(gift)gift()}
