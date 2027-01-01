/* ---------- room chat ----------
   Text between the players of a room, from the hub's Chat button, the room screen, or the speech bubble in a battle (emoTray). It takes the same direct links as everything else: a guest sends {k:'chat',s} and the host passes on {k:'chat',p,s}.
   Nothing is stored: each page keeps the last CHAT_KEEP messages of the room it is in until it is closed, and someone who joins later sees only what follows.
   Every page cleans what it receives (chatText) and limits how fast it takes it (emoOK), the host before passing anything on. A message is only ever shown through textContent. */
const CHAT_MAX=120,CHAT_KEEP=60,CHAT_GAP=1000,CHAT_BURST=5,CHAT_SHOWN=5000;
let chatLog=[],chatRoom='',chatNew=0,chatDraft='';   // chatRoom: whose messages these are. chatNew: unread
/* One line, no control characters or marks that turn the writing direction. '' if nothing visible is left */
const chatText=s=>{if(typeof s!=='string')return'';s=Array.from(s.slice(0,CHAT_MAX*4).replace(/[\p{Cc}\s\u2028\u2029\u200e\u200f\u202a-\u202e\u2066-\u2069]+/gu,' ').trim()).slice(0,CHAT_MAX).join('').trim();return/[^\p{Cc}\p{Cf}\p{Z}\p{M}]/u.test(s)?s:''};
const inRoom=()=>mode==='host'||mode==='guest',chatOpen=()=>$('sheet').className==='chat',chatTo=()=>inRoom()&&links.some(l=>l.conn.open);
function chatFresh(){if(chatRoom!==code){chatRoom=code;chatLog=[];chatNew=0;chatDraft=''}}
function chatHear(l,m){const p=mode==='host'?l.pid:m.p,s=chatText(m.s);
  if(!s||!Number.isInteger(p)||p===me||!here.includes(p)||!emoOK('chat'+p,CHAT_GAP*.8,CHAT_BURST+1))return;
  if(mode==='host')for(const o of links)if(o!==l)send(o,{k:'chat',p,s});
  chatAdd(p,s)}
/* Returns whether it went out */
function chatSay(raw){const s=chatText(raw);if(!s||!chatTo()||!emoOK('chatMe',CHAT_GAP,CHAT_BURST))return false;
  if(mode==='guest')send(links[0],{k:'chat',s});else for(const l of links)send(l,{k:'chat',p:me,s});
  chatAdd(me,s);return true}
/* The name and colour are kept as they were, since the player may leave */
function chatAdd(p,s){const o={n:playerHTML(p),c:COL[p],s};chatPut(o,p===me);if(p!==me&&!document.hidden){if(!chatOpen())chatShow(p,o);palCall(p,.25)}}
/* One more line in the log. mine: this player's own, so never unread */
function chatPut(o,mine){chatFresh();chatLog.push(o);if(chatLog.length>CHAT_KEEP)chatLog.shift();
  if(chatOpen()){const box=$('chatL'),low=mine||box.scrollHeight-box.scrollTop-box.clientHeight<40;if(chatLog.length===1)box.textContent='';box.append(chatRow(o));while(box.children.length>CHAT_KEEP)box.firstChild.remove();if(low)box.scrollTop=box.scrollHeight}
  else if(!mine)chatNew++;
  chatBadge()}
function chatRow(o){const d=document.createElement('div'),t=document.createElement('span');d.style.setProperty('--c',o.c);d.innerHTML='<b>'+o.n+'</b>';t.textContent=o.s;t.dir='auto';d.append(t);return d}
/* At the top of whatever screen is open, like a call (emoShow) */
function chatShow(p,o){const box=$('emoF');box.querySelector('[data-p="'+p+'"]')?.remove();while(box.children.length>2)box.firstChild.remove();emoPlace();
  const d=chatRow(o);d.dataset.p=p;d.className='chatLine';box.append(d);setTimeout(()=>d.remove(),CHAT_SHOWN)}
/* Unread messages on the buttons: the speech bubble in a battle, and those of the hub and the room screen, which are there once someone else is */
function chatBadge(){chatFresh();const some=roomy()&&(here.length>1||chatLog.length>0);
  for(const id of['hbChat','mChat']){const b=$(id);if(!b)continue;b.hidden=!some;b.dataset.n=chatNew>9?'9+':chatNew||'';b.setAttribute('aria-label','Chat'+(chatNew?', '+chatNew+' new':''));if(id==='mChat')b.parentNode.className=some?'row2':'row3'}
  $('emoB').dataset.n=on&&chatNew?chatNew>9?'9+':chatNew:'';$('emoB').setAttribute('aria-label','Chat and emotes'+(on&&chatNew?', '+chatNew+' new':''));if($('emoC'))$('emoC').lastChild.textContent=chatNew?'Chat · '+chatNew:'Chat';
  if(chatOpen())$('chatS').disabled=!chatTo();giftBadge()}
function chat(){if(!inRoom())return;chatFresh();stroll?.letGo();chatNew=0;$('emoF').innerHTML='';
  pop('<h2>Chat</h2><div id="chatL" role="log"></div><div id="chatF"><input id="chatI" class="field" maxlength="'+CHAT_MAX+'" aria-label="Message" placeholder="Message" autocomplete="off" enterkeyhint="send"><button id="chatS">Send</button></div>'+giftButton('chatGift'),[['Close']],'chat');
  $('sheet').querySelector('.main').className='small';$('sheet').firstChild.classList.toggle('low',on);   // lower in a battle, so the lane stays in view
  const L=$('chatL'),I=$('chatI'),go=()=>{if(chatSay(I.value))I.value=chatDraft='';I.focus({preventScroll:true})};
  if(chatLog.length)L.append(...chatLog.map(chatRow));else L.textContent='No messages';
  I.value=chatDraft;I.oninput=()=>chatDraft=I.value;
  I.onkeydown=e=>{if(e.isComposing||e.keyCode===229)return;if(e.key==='Enter'){e.preventDefault();go()}else if(e.key==='Escape'){e.stopPropagation();shut()}};
  $('chatS').onpointerdown=e=>e.preventDefault();   // the keyboard stays up
  $('chatS').onclick=go;chatBadge();chatFit();I.focus({preventScroll:true});L.scrollTop=L.scrollHeight}
/* Keeps the sheet inside what the phone's keyboard leaves free */
function chatFit(){const v=window.visualViewport,s=$('sheet');if(!v||!chatOpen())return;s.style.setProperty('--top',Math.max(0,v.offsetTop)+'px');s.style.setProperty('--high',v.height+'px');const L=$('chatL');L.scrollTop=L.scrollHeight}
/* A tap beside it closes it */
$('sheet').addEventListener('click',e=>{if(e.target===$('sheet')&&chatOpen())shut()});
window.visualViewport?.addEventListener('resize',chatFit);window.visualViewport?.addEventListener('scroll',chatFit);
