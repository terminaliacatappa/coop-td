/* ---------- calls and emotes ----------
   In the hub a call travels as a count inside the walk messages (hubNet), so it costs no message of its own. In a battle a guest sends {k:'say',n} and the host passes on
   {k:'say',p,n}: n is a row of EMOS, p the player. Nothing else is accepted, so there is no free text.
   Limits: a page sends one every EMO_GAP ms and one "Faster!" every EMO_ASK. Whoever receives them checks again (emoOK), the host before passing anything on, so an altered page
   can't flood a room. EMOS: [label, drawing]. The last is the request to the host. Only its place in the list travels: raise PRE when the order changes. */
const EMO_GAP=2000,EMO_ASK=8000,EMO_SHOWN=2600;
const emoFace=(eyes,mouth,more='')=>'<svg viewBox="0 0 40 36" aria-hidden="true"><g stroke="#2b2233" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M6 17L5 3.5 14 9Q20 7 26 9L35 3.5 34 17Q37 32 20 33 3 32 6 17Z" fill="#f0a24a"/><path d="M20 22.6l-1.6-1.8h3.2Z" fill="#2b2233"/><g fill="none">'+eyes+mouth+'</g>'+more+'</g></svg>';
const emoDots='<path d="M13 17.5v.2M27 17.5v.2" stroke-width="5"/>';
const EMOS=[['Call','<svg viewBox="0 0 40 36" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path class="w1" d="M8 13q4 5 0 10"/><path class="w2" d="M17 8q8 10 0 20"/><path class="w3" d="M26 3q12 15 0 30"/></g></svg>'],
  ['Nice!',emoFace('<path d="M9.5 18.5q3.5-4.5 7 0M23.5 18.5q3.5-4.5 7 0"/>','<path d="M14 24.500q3 3.5 6 0 3 3.5 6 0"/>')],
  ['Thanks!',emoFace('','<path d="M14 25q3 3 6 0 3 3 6 0"/>','<path d="M13 21q-6-4-3-6.5 2-1.3 3 .8 1-2.1 3-.8 3 2.5-3 6.500ZM27 21q-6-4-3-6.5 2-1.3 3 .8 1-2.1 3-.8 3 2.5-3 6.500Z" fill="#e8503a" stroke-width="1.2"/>')],
  ['Haha!',emoFace('<path d="M10 15l5.5 3-5.5 3M30 15l-5.5 3 5.5 3"/>','','<path d="M14 24.500h12q-1 6.5-6 6.500t-6-6.500Z" fill="#b8402c" stroke-width="2"/>')],
  ['Help!',emoFace('','','<circle cx="13" cy="17" r="4" fill="#fff"/><circle cx="27" cy="17" r="4" fill="#fff"/><path d="M13 17v.1M27 17v.1" stroke-width="3"/><ellipse cx="20" cy="27.5" rx="3" ry="3.5" fill="#b8402c" stroke-width="2"/>')],
  ['Wait!',emoFace(emoDots,'<path d="M15 27h10"/>','<path d="M27 35q-2-9 4-10 7 0 5 10Z" fill="#fff6df" stroke-width="2"/>')],
  ['Oops!',emoFace('<path d="M10 15l5 5M15 15l-5 5M25 15l5 5M30 15l-5 5"/>','<path d="M15 28q5-5 10 0"/>','<path d="M34 5q5 6 0 7-5-1 0-7Z" fill="#7fd0e4" stroke-width="1.6"/>')],
  ['Faster!','<svg viewBox="0 0 40 36" aria-hidden="true"><path d="M4 5l14 13L4 31ZM21 5l14 13-14 13Z" fill="#fff6df" stroke="#2b2233" stroke-width="3" stroke-linejoin="round"/></svg>']];
const EMO_FAST=EMOS.length-1;
let emoNext=0,emoAskNext=0;const emoLeft=new Map(),emoAsks=new Map();   // emoAsks: who asked the host for more speed, and until when it shows
/* Two in a row pass, since the network can bunch them up; after that one every `ms`. */
function emoOK(key,ms,most=2){const t=now(),b=emoLeft.get(key)||{n:most,t};b.n=Math.min(most,b.n+(t-b.t)/ms);b.t=t;emoLeft.set(key,b);if(b.n<1)return false;b.n--;return true}
const emoTake=(p,n)=>emoOK('say'+p,EMO_GAP*.8)&&(n!==EMO_FAST||emoOK('ask'+p,EMO_ASK*.8,1));
/* This player's own turn to call or send. The button b fills up again meanwhile. */
function emoTurn(b){const t=now();if(t<emoNext)return false;emoNext=t+EMO_GAP;if(b){b.classList.add('wait');setTimeout(()=>b.classList.remove('wait'),EMO_GAP)}return true}
/* Below the buttons in a battle, at the very top otherwise */
function emoPlace(){let y=0;if(on)for(const id of['tools','huntB','emoT']){const b=$(id);if(!b.hidden)y=Math.max(y,b.getBoundingClientRect().bottom-$('app').getBoundingClientRect().top)}$('emoF').style.top=y?y+6+'px':''}
/* A line at the top of whatever screen is open: the player's animal, name and what they said. It takes no taps. */
function emoShow(p,n){
  const box=$('emoF'),old=box.querySelector('[data-p="'+p+'"]');old?.remove();while(box.children.length>2)box.firstChild.remove();
  emoPlace();
  const el=document.createElement('div');el.dataset.p=p;el.className=n?n===EMO_FAST?'fast':'':'call';el.style.setProperty('--c',COL[p]);
  el.innerHTML='<span class="emoA">'+img(kOf(palAt(p)))+'</span><b>'+playerHTML(p)+'</b>'+EMOS[n][1]+(n?'<strong>'+EMOS[n][0]+'</strong>':'');
  box.append(el);setTimeout(()=>el.remove(),EMO_SHOWN)}
/* Another player called in the hub. Shown here too unless their animal is in view. Returns whether it counted. */
function palHeard(p){if(on||!here.includes(p)||!emoOK('call'+p,EMO_GAP*.8))return false;if(document.hidden)return true;
  palCall(p,.5);if(!hubLive()||stroll.names().some(o=>o.id===p&&o.out))emoShow(p,0);return true}
function emoPlay(p,n){if(document.hidden)return;emoShow(p,n);palCall(p,p===me?.3:.5);if(n===EMO_FAST)palCall(p,p===me?.3:.5,.2,1.2)}
/* Something said in a battle. The host has the last word on who said it. */
function emoHear(l,m){const p=mode==='host'?l.pid:m.p,n=m.n;
  if(!on||!Number.isInteger(n)||n<1||n>EMO_FAST||!Number.isInteger(p)||p===me||!here.includes(p)||!emoTake(p,n))return;
  if(mode==='host'){for(const o of links)if(o!==l)send(o,{k:'say',p,n});if(n===EMO_FAST&&S)emoAsks.set(p,now()+12000)}
  emoPlay(p,n)}
function emoSay(n){const t=now();if(!on||mode==='solo'||n===EMO_FAST&&(mode!=='guest'||t<emoAskNext)||!emoTurn($('emoB')))return;
  if(n===EMO_FAST)emoAskNext=t+EMO_ASK;emoTray(false);
  if(mode==='guest'){if(links[0])send(links[0],{k:'say',n})}else for(const l of links)send(l,{k:'say',p:me,n});
  emoPlay(me,n)}
/* The choices under the speech bubble */
function emoTray(open){const T=$('emoT'),B=$('emoB');T.hidden=!open;B.setAttribute('aria-expanded',!!open);if(!open)return emoPlace();
  const top=(cur?.speed||1)>=SPEEDS.at(-1),soon=now()<emoAskNext;
  T.innerHTML='<button id="emoC" class="fast"><svg viewBox="0 0 40 36" aria-hidden="true"><path d="M5 5h30v20H21l-8 7v-7H5Z" fill="#fff6df" stroke="#2b2233" stroke-width="3" stroke-linejoin="round"/></svg><span></span></button>'+EMOS.map((e,n)=>!n||n===EMO_FAST&&mode!=='guest'?'':'<button data-n="'+n+'"'+(n===EMO_FAST?' class="fast"'+(top||soon?' disabled':''):'')+'>'+e[1]+'<span>'+(n===EMO_FAST&&top?'Top speed':n===EMO_FAST&&soon?'Asked':e[0])+'</span></button>').join('');
  T.style.top=$('tools').offsetTop+$('tools').offsetHeight+6+'px';chatBadge();emoPlace()}
$('emoB').onclick=()=>emoTray($('emoT').hidden);
$('emoT').onclick=e=>{const b=e.target.closest('button');if(b?.id==='emoC'){emoTray(false);chat()}else if(b)emoSay(+b.dataset.n)};
addEventListener('pointerdown',e=>{if(!$('emoT').hidden&&!e.target.closest?.('#emoT,#emoB'))emoTray(false)},true);
/* A battle begins or ends */
function emoBars(on){$('emoB').hidden=!on||mode==='solo';$('emoT').hidden=true;emoAsks.clear();$('emoF').innerHTML='';emoAskNext=0;if(on)chatBadge()}
/* How many players are asking, on the host's speed button */
function emoWaiting(top){if(top)emoAsks.clear();const t=now();for(const[p,till]of emoAsks)if(t>till||!here.includes(p))emoAsks.delete(p);
  const b=$('spd'),n=emoAsks.size?String(emoAsks.size):'';if((b.dataset.ask||'')!==n){if(n)b.dataset.ask=n;else delete b.dataset.ask}}
