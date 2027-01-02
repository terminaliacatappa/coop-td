/* ---------- the Modification screen ----------
   There are two rolls: with Sap, and with Amber, which only Monsoon pays and which finds better grades. Either draws a grade, then one of its rows in MODS. A unit without a modification takes it at once. Otherwise the player picks
   between the old and the new one, and save.mods.offer keeps the new one until then, so closing the game doesn't lose or repeat a roll. */
const ROLLS={sap:{n:'Roll',cur:'Sap',cost:40,w:'w'},amber:{n:'Storm roll',cur:'Amber',cost:20,w:'storm'}},SURE=60;   // w: which odds in GRADES. SURE: at the latest every so many rolls of either kind, on any unit, one is Perfect
const purseOf=of=>of==='sap'?save.sap:save.mods.amber,curPic=of=>of==='sap'?sapPic:amberPic;
const modText=(k,m)=>{const P=PLANT[k],pc=x=>(x>0?'+':'−')+Math.round(Math.abs(x)*100)+'%',a=[],add=(x,n,good=x>0)=>x&&a.push('<span class="'+(good?'up':'dn')+'">'+pc(x)+' '+n+'</span>');
  add(m.dmg,'damage');add(m.rate,'attack speed');add(m.up,'range');add(m.fx,P.loot||P.luck||P.rent||P.beans?'earnings':'ability');add(m.slay&&m.slay/100,'damage to bosses');add(m.cost,'cost',m.cost<0);
  if(m.twin)a.push('<span class="up">+1 deployment limit</span>');return a.join(' · ')};
/* What this unit in particular can't use, if anything */
function modNote(k,m){const P=PLANT[k];if(m.twin&&!above(P))return'No effect: Secret+ only';const a=[];
  if(m.fx&&!hasAbility(P))a.push('No ability to change');if(m.up&&P.swarm)a.push('Range widens the swarm’s bumps');else if(m.up&&reachesAll(P))a.push('Range counts as damage at half rate');if(m.rate&&P.roll)a.push('Speed also shortens the wait between rolls');return a.join(' · ')}
const modCard=(k,i,cls='')=>{const m=MODS[i];if(!m)return'<div class="modCard none"><b>No modification</b></div>';const G=GRADES[m.g],note=modNote(k,m);
  return'<div class="modCard '+cls+'" style="--g:'+G.c+';--gl:'+G.l+'"><small>'+G.n+'</small><b>'+m.n+'</b><span>'+modText(k,m)+'</span>'+(note?'<small>'+note+'</small>':'')+'</div>'};
function rollMod(of){
  const G=save.mods,pick=(a,w='w')=>{let x=Math.random()*a.reduce((t,q)=>t+q[w],0);for(const q of a)if((x-=q[w])<0)return q;return a[a.length-1]};
  const g=G.dry+1>=SURE?3:GRADES.indexOf(pick(GRADES,ROLLS[of].w)),m=pick(MODS.filter(m=>m&&m.g===g));G.dry=g===3?0:G.dry+1;return MODS.indexOf(m)}
/* Pays for one roll on unit k and says what came out, or 0 */
function buyRoll(k,of){const G=save.mods,a=PLANT[k].a;if(!owned(k)||purseOf(of)<ROLLS[of].cost||G.offer.length&&G.offer[0]!==a)return 0;
  if(of==='sap')save.sap-=ROLLS.sap.cost;else G.amber-=ROLLS.amber.cost;const i=rollMod(of);if(G.on[a])G.offer=[a,i];else G.on[a]=i;keep();queueAuto(true);return i}
function takeMod(yes){const G=save.mods,[a,i]=G.offer;if(!a)return;if(yes)G.on[a]=i;G.offer=[];keep();queueAuto(true)}
function modify(){
  const y=$('veil').dataset.is==='modify'?$('tiles').scrollTop:0,all=rareFirst(PLANT.map((_,k)=>k).filter(owned)),mine=all.filter(k=>team.includes(k)),rest=all.filter(k=>!team.includes(k));
  const tile=k=>{const i=save.mods.on[PLANT[k].a],m=MODS[i];return'<button class="got" data-k="'+k+'" '+tint(PLANT[k])+'>'+img(k)+PLANT[k].n+(m?'<small class="modTag" style="--g:'+GRADES[m.g].c+'">'+m.n+'</small>':'<small>None</small>')+'</button>'};
  show('modify','<div class="card" id="team" style="grid-template-rows:auto auto auto minmax(0,1fr)"><h2><span>Modification</span></h2><span class="purse"><span>'+sapPic+num(save.sap)+' Sap</span><span>'+amberPic+num(save.mods.amber)+' Amber</span></span><p>1 buff per unit</p><div id="tiles">'+[['Your team',mine],['Everyone else',rest]].map(([n,a])=>a.length?'<h3>'+n+'</h3>'+a.map(tile).join(''):'').join('')+'</div></div><div class="row2"><button class="small" id="modOdds">Buffs and odds</button><button class="main" id="mK">Done</button></div>');
  $('veil').firstChild.classList.add('wide');$('tiles').scrollTop=y;$('mK').onclick=hub;$('modOdds').onclick=modOdds;
  $('tiles').onclick=e=>{const b=e.target.closest('button');if(b)modUnit(+b.dataset.k)};
  const w=save.mods.offer.length?kOf(save.mods.offer[0]):-1;if(w>=0&&owned(w)&&$('sheet').hidden)modUnit(w)}
function modOdds(){const T=GRADES.map(G=>MODS.filter(m=>m&&GRADES[m.g]===G).reduce((t,m)=>t+m.w,0)),pc=x=>+x.toFixed(1)+'%';
  pop('<h2>Buffs and odds</h2><div class="scroll"><table class="modT"><tr><td>Perfect guaranteed</td><td>'+save.mods.dry+' / '+SURE+' rolls</td></tr><tr><td>'+amberPic+' Monsoon wave 5, 10, 15…</td><td>+1, +2, +3…</td></tr></table>'+[...GRADES].reverse().map(G=>{const g=GRADES.indexOf(G);
    return'<table class="modT"><tr style="color:'+G.c+'"><th>'+G.n+'</th><th>'+sapPic+G.w+'%</th><th>'+amberPic+G.storm+'%</th></tr>'+MODS.map((m,i)=>m&&m.g===g?'<tr><td><b>'+m.n+'</b><br>'+modText(0,m)+(m.twin?' (Secret+)':'')+'</td><td>'+pc(G.w*m.w/T[g])+'</td><td>'+pc(G.storm*m.w/T[g])+'</td></tr>':'').join('')+'</table>'}).join('')+'</div>',[['Close']],'tall')}
/* One unit: what it has, and the roll. */
function modUnit(k){
  const G=save.mods,P=PLANT[k],a=P.a,has=G.on[a]|0,offer=G.offer[0]===a?G.offer[1]:0;
  const other=G.offer.length&&!offer?kOf(G.offer[0]):-1;if(other>=0&&owned(other)){toast('Pending: '+PLANT[other].n);return modUnit(other)}if(G.offer.length&&!offer)G.offer=[];
  const body=offer?'<div class="modPair"><p><b>Now</b></p>'+modCard(k,has)+'<p><b>New</b></p>'+modCard(k,offer)+'</div>':modCard(k,has);
  pop('<div class="who1" '+tint(P)+'><span class="frame">'+img(k)+'</span><span><h2>'+P.n+'</h2><b class="tier">'+TIERS[P.tier].n+'</b>'+pips(potOf(k),k)+'</span></div><div class="scroll" id="modBody">'+body+'</div>'+
    (offer?'':Object.entries(ROLLS).map(([of,q])=>'<div class="modRow"><button class="pickb '+of+'" data-of="'+of+'"'+(purseOf(of)<q.cost?' disabled':'')+'>'+q.n+' · '+q.cost+' '+q.cur+'</button><small>'+curPic(of)+'<span>'+num(purseOf(of))+'</span></small></div>').join('')),
    offer?[['Use '+MODS[offer].n,()=>{takeMod(true);modify();modUnit(k)}],['Keep '+MODS[has].n,()=>{takeMod(false);modify();modUnit(k)}]]:[['Close']],'tall');
  for(const b of $('sheet').querySelectorAll('[data-of]'))b.onclick=()=>{const i=buyRoll(k,b.dataset.of);if(i)spinMod(k,i)}}
function spinMod(k,i){
  const box=$('modBody'),g=MODS[i].g,end=()=>{if(!box.isConnected)return;sound(['lurerare','lureepic','luremythic','luresecret'][g]);modify();modUnit(k)};
  for(const c of $('sheet').querySelectorAll('button'))c.disabled=true;if(calm())return end();
  let n=0;const step=()=>{if(!box.isConnected)return;if(n++>=14)return end();let j=1+Math.random()*(MODS.length-1)|0;box.innerHTML=modCard(k,j,'spin');sound('tap',0,.35);setTimeout(step,45+n*n*1.3)};step()}
