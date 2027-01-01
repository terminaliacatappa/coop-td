/* ---------- rare pulls, told to the room ----------
   Mythic and above. cards() calls pullTell() once the player has seen their own reveal. A guest sends {k:'pull',a}, the host passes on {k:'pull',p,a}: a holds the units' picture names, rarest first.
   Each page words it for its own player: a Secret they don't own has its picture but no name, and the rarities above Secret, which the game never names before a pull, are ???. */
const PULL_MOST=10,pullBig=k=>k>=0&&RANK.indexOf(PLANT[k].tier)>=RANK.indexOf('mythic'),
  pullKeys=a=>Array.isArray(a)?a.slice(0,PULL_MOST).map(x=>typeof x==='string'?kOf(x):-1).filter(pullBig).sort((x,y)=>RANK.indexOf(PLANT[y].tier)-RANK.indexOf(PLANT[x].tier)):[];
function pullTell(got){const a=pullKeys(got.filter(r=>pullBig(r.k)).map(r=>PLANT[r.k].a)),m=a.map(k=>PLANT[k].a);if(!a.length||!chatTo())return;
  if(mode==='guest')send(links[0],{k:'pull',a:m});else for(const l of links)send(l,{k:'pull',p:me,a:m});
  pullAdd(me,a)}
function pullHear(l,m){const p=mode==='host'?l.pid:m.p,a=pullKeys(m.a);
  if(!a.length||!Number.isInteger(p)||p===me||!here.includes(p)||!emoOK('pull'+p,1500,5))return;
  if(mode==='host')for(const o of links)if(o!==l)send(o,{k:'pull',p,a:a.map(k=>PLANT[k].a)});
  pullAdd(p,a)}
const pullName=k=>{const P=PLANT[k],T=TIERS[P.tier].n;return P.tier==='mythic'||owned(k)?T+' '+P.n:P.tier==='secret'?'a Secret':'???'};
function pullText(a){const n=new Map();for(const k of a){const s=pullName(k);n.set(s,(n.get(s)||0)+1)}return'Pulled '+[...n].map(([s,c])=>s+(c>1?' × '+c:'')).join(', ')}
/* A line in the chat log, and for the others one at the top of whatever screen is open (chatShow) */
function pullAdd(p,a){const k=a[0],o={n:playerHTML(p),c:COL[p],s:pullText(a)};chatPut(o,p===me);if(p===me||document.hidden)return;
  if(!chatOpen()){const box=$('emoF'),d=chatRow(o);while(box.children.length>2)box.firstChild.remove();emoPlace();
    d.className='chatLine pullLine';d.style.setProperty('--c',pullName(k)==='???'?'#fffdf2':TIERS[PLANT[k].tier].glow);d.insertAdjacentHTML('afterbegin','<i class="emoA">'+img(k)+'</i>');box.append(d);setTimeout(()=>d.remove(),CHAT_SHOWN)}
  palCall(p,.25)}
