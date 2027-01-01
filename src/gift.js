/* ---------- a gift to the room ----------
   The game's owner, and nobody else, can send 10 pulls' worth of Seeds to everyone in the room, from the room screen or the chat.
   The lobby Worker (directory/worker.js) writes a note only for the owner's signed-in account: POST /badge with GIFT_NOTE in place of a player's connection. {k:'gift',proof} carries the
   note's number, the host passes it on, and every page looks it up at the Worker itself before it pays. So neither a name, an altered page nor an altered host can make one.
   A device pays a note once (giftNew), only in the room it was written for and only while it is fresh. The amount is fixed here and never travels. */
const GIFT_PULLS=10,GIFT_LIFE=6*3600000,GIFT_FRESH=600000,giftSeen=new Set();let giftBusy='';   // GIFT_LIFE: how long the Worker keeps a note
const giftOK=(g,room)=>!!g&&g.code===room&&g.peer===GIFT_NOTE&&Math.abs(g.until-GIFT_LIFE-Date.now())<GIFT_FRESH;
/* The notes already paid on this device. They have a place of their own beside the save, so that reloading, another tab or loading an older copy of the save doesn't bring one back.
   400 is more than the owner can send while a note is fresh. Returns false for a note paid before. */
const giftPaid=()=>{try{const a=JSON.parse(localStorage[KEY+'Gifts']);return Array.isArray(a)?a:[]}catch{return[]}};
function giftNew(proof){const a=giftPaid();if(a.includes(proof))return false;try{localStorage[KEY+'Gifts']=JSON.stringify([...a,proof].slice(-400))}catch{}return true}
const mayGift=()=>isOwner()&&chatTo();
async function giftSend(){if(giftBusy||!mayGift())return;giftBusy='Sending…';giftBadge();const g=gen,room=code;
  const r=await badgeRequest(badgeURL()+'&code='+room+'&peer='+GIFT_NOTE,{method:'POST',headers:{Authorization:'Bearer '+account.token}}),proof=badgeProof(r?.proof);
  if(proof&&g===gen&&chatTo()){giftSeen.add(proof);for(const l of links)send(l,{k:'gift',proof});giftPay(proof,room,true);giftBusy='Sent'}else giftBusy='Not sent. Try again.';
  giftBadge();setTimeout(()=>{giftBusy='';giftBadge()},2000)}
async function giftHear(l,m){const proof=badgeProof(m.proof),room=code;if(!proof||giftSeen.has(proof)||giftPaid().includes(proof)||!emoOK('gift'+l.pid,1500,5))return;giftSeen.add(proof);
  for(let i=0;i<3;i++){if(i)await new Promise(r=>setTimeout(r,1500));const g=await badgeRequest(badgeURL()+'&proof='+proof);if(!g)continue;
    if(!giftOK(g,room))return;
    if(mode==='host'&&code===room)for(const o of links)if(o!==l)send(o,{k:'gift',proof});
    return giftPay(proof,room)}}
/* The note is written down first, in the same step as the Seeds */
function giftPay(proof,room,mine=false){if(!giftNew(proof))return;save.seeds+=PULL*GIFT_PULLS;keep();sound('gift',0,.8);giftShow();if(inRoom()&&code===room)giftLog(mine);
  /* What is on screen now: the purse, and pulls that were out of reach */
  for(const p of $('veil').querySelectorAll('.purse'))if(p.textContent.includes(' Seeds'))p.outerHTML=purse();
  for(const b of $('veil').querySelectorAll('.pulls [data-n]:not([data-s])'))b.disabled=save.seeds<PULL*b.dataset.n}
/* In the chat, once it is paid. Gifts in a row share one line, so that many of them don't push the messages out */
const giftText=n=>'Sent everyone '+GIFT_PULLS+' pulls'+(n>1?' × '+num(n):'')+' · +'+num(PULL*GIFT_PULLS*n)+' Seeds';
function giftLog(mine){chatFresh();const o=chatLog.at(-1);if(!o?.gifts)return chatPut({n:badgeHTML,c:'#ffc93c',s:giftText(1),gifts:1},mine);
  o.s=giftText(++o.gifts);if(chatOpen())$('chatL').lastChild.replaceWith(chatRow(o))}
/* At the top of whatever screen is open, like a chat message (chatShow) */
function giftShow(){const box=$('emoF'),d=document.createElement('div');box.querySelector('.giftLine')?.remove();while(box.children.length>2)box.firstChild.remove();emoPlace();
  d.className='chatLine giftLine';d.style.setProperty('--c','#ffc93c');d.innerHTML=seedPic+'<strong style="font-size:17px">+'+num(PULL*GIFT_PULLS)+' Seeds from Catappa</strong>';box.append(d);setTimeout(()=>d.remove(),5000)}
const giftButton=id=>'<button class="pickb" id="'+id+'" hidden></button>';
function giftBadge(){for(const id of['mGift','chatGift']){const b=$(id);if(!b)continue;b.hidden=!mayGift();b.disabled=!!giftBusy;b.textContent=giftBusy||'Send everyone '+GIFT_PULLS+' pulls';b.onclick=giftSend}}
