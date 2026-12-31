/* ---------- the field guide: real facts about every species, badges and play stats ----------
   The facts are in src/guide.json, fetched when the guide is first opened: picture name -> [scientific name, family, size, range, status in Singapore, IUCN status, fact, fact].
   A new unit needs a line there, and a new `kin` a place in KINDS unless it lives in water. Badges are worked out from the save each time, so nothing about them is stored and old saves have theirs at once. */
const KINDS={Birds:['Hornbills','Fowl','Sunbirds','Owls','Kingfishers','Swans','Waterhens','Mynas','Koels','Herons','Eagles','Crows','Shorebirds','Weavers','Storks','Pigeons','Bulbuls','Drongos','Tailorbirds','Swiftlets','Bee-eaters','Barbets','Parrots','Kites','Peafowl'],
  Mammals:['Otters','Pangolins','Squirrels','Civets','Colugos','Bats','Dogs','Dolphins','Treeshrews','Deer','Porcupines','Boars'],'Reptiles and amphibians':['Snakes','Lizards','Toads','Turtles','Sea turtles','Crocodiles','Frogs'],'Small creatures':['Spiders','Snails','Insects','Hoverflies','Butterflies']};
const KINDORDER=['Trees','Cats','Primates','Mammals','Birds','Reptiles and amphibians','Water life','Small creatures'];
const kindOf=P=>!P.pet||P.tier==='apo'?'Trees':!P.kin?groupOf(P):Object.keys(KINDS).find(n=>KINDS[n].includes(P.kin))||'Water life';
/* Units without a page: this game's own cats. Units above Mythic are only listed once owned. */
const NOPAGE=['a_clowder','a_trio','a_candy','a_void','a_fred3d'],hasPage=P=>!NOPAGE.includes(P.a),pageKeys=()=>PLANT.map((_,k)=>k).filter(k=>hasPage(PLANT[k])&&(!above(PLANT[k])||owned(k)));
/* Vulnerable, Endangered or Critically Endangered in guide.json. tools/guide.test.mjs checks that the two agree. */
const THREATENED=['t_angsana','t_ramin','t_camphor','t_gaharu','a_macaque','a_langur','a_pigtail','a_proboscis','a_silver','a_dusky','a_loris','a_clouded','a_orang','a_smallclaw','a_otter','a_gibbon','a_rhino','a_pangolin','a_fishing','a_tiger','t_chengal','t_brazil','t_keruing','t_belian','a_myna','a_softshell','a_cucumber','a_hawksbill','a_dolphin','a_bulbul','a_sambar','a_seahorse','a_blacktip'];
const IUCN={LC:['Least Concern','#2f7d4f'],NT:['Near Threatened','#5f7d1f'],VU:['Vulnerable','#a86a00'],EN:['Endangered','#c24a1a'],CR:['Critically Endangered','#b3202a'],DD:['Data Deficient','#5d6470']};
const METAL=[['Bronze','#a35329'],['Silver','#70798f'],['Gold','#b57a00']];
/* [name, what it counts, how many for bronze, silver and gold, how many now]. T: play stats, own: owned units that have a page */
const mine2=f=>(T,own)=>own.filter(f).length,ofKind=n=>mine2(k=>kindOf(PLANT[k])===n);
const GOALS=[
  ['Naturalist','Species owned',[25,75,140],(T,own)=>own.length],
  ['Botanist','Trees owned',[10,25,40],ofKind('Trees')],
  ['Cat person','Cats owned',[3,6,10],ofKind('Cats')],
  ['Primatologist','Primates owned',[3,6,9],ofKind('Primates')],
  ['Mammalogist','Mammals owned, without cats and primates',[4,8,13],ofKind('Mammals')],
  ['Birdwatcher','Birds owned',[5,15,27],ofKind('Birds')],
  ['Herpetologist','Reptiles and amphibians owned',[3,7,11],ofKind('Reptiles and amphibians')],
  ['Marine biologist','Water life owned',[5,15,24],ofKind('Water life')],
  ['Entomologist','Small creatures owned',[1,3,5],ofKind('Small creatures')],
  ['Conservationist','Threatened species owned',[5,15,30],mine2(k=>THREATENED.includes(PLANT[k].a))],
  ['Local guide','Worlds with all 15 units owned',[1,3,7],()=>WORLDS.filter((_,i)=>{const a=PLANT.map((_,k)=>k).filter(k=>PLANT[k].world===i+1&&!above(PLANT[k]));return a.length&&a.every(owned)}).length],
  ['Full bloom','Units at full potential',[1,20,80],mine2(k=>potOf(k)>=COPIES-1)],
  ['Ranger','Stages cleared',[8,24,56],()=>STAGES.filter(q=>save.clr.includes(q.n)).length],
  ['Storm chaser','Monsoon waves cleared in one run',[10,25,50],()=>Math.max(0,save.monsoon.best,...Object.values(save.monsoon.top))],
  ['Field team','Co-op games played',[1,10,50],T=>T.co],
  ['Field work','Hours in battle',[2,20,80],T=>Math.floor(T.time/3600)],
  ['Gardener','Units placed',[250,2500,10000],T=>Object.values(T.units).reduce((n,u)=>n+u.n,0)],
  ['Mixed habitat','Different units used in battle',[20,60,120],T=>PLANT.filter(P=>T.units[P.a]?.g).length],
  ['Old friends','Battles with one unit',[15,60,150],T=>Math.max(0,...Object.values(T.units).map(u=>u.g))]];
function medalsNow(){const own=pageKeys().filter(k=>owned(k));return GOALS.map(([n,d,at,f])=>{const v=f(save.stats,own);return{n,d,at,v,got:at.filter(x=>v>=x).length}})}
/* For the hub: badges earned, and how many there are */
function badgeCount(){return[medalsNow().reduce((n,b)=>n+b.got,0),GOALS.length*METAL.length]}
let facts=null,gTab='species',gKind='all';
const factsReady=()=>facts?Promise.resolve(facts):inTime(12000,fetch('src/guide.json?v='+BUILD)).then(r=>{if(!r.ok)throw Error();return r.json()}).then(o=>facts=o);
const guideTabs=()=>'<div class="chips two" role="group" aria-label="Field guide">'+[['species','Species'],['badges','Badges'],['stats','Stats']].map(([v,n])=>'<button data-tab="'+v+'" aria-pressed="'+(v===gTab)+'">'+n+'</button>').join('')+'</div>';
function guide(tab=gTab){
  gTab=tab;const all=pageKeys(),b=badgeCount(),head={species:['Species',all.filter(k=>owned(k)).length+' / '+all.length],badges:['Badges',b[0]+' / '+b[1]],stats:['Stats','']}[tab];
  show('guide','<div class="card guideCard" id="team"><h2><span>Field guide</span><span>'+head[1]+'</span></h2>'+guideTabs()+(tab==='species'?guideSpecies(all):'<div class="scroll">'+(tab==='badges'?guideBadges():guideStats())+'</div>')+'</div><button class="main" id="mK">Done</button>');
  const v=$('veil');v.firstChild.classList.add('wide');$('mK').onclick=()=>typeof hub==='function'?hub():menu();
  v.querySelector('.chips').onclick=e=>{const b=e.target.closest('button');if(b)guide(b.dataset.tab)};
  if($('gKind'))$('gKind').onchange=e=>{gKind=e.target.value;guide()};
  if($('tiles'))$('tiles').onclick=e=>{const b=e.target.closest('button');if(b)species(+b.dataset.k)};
  if(tab==='species')factsReady().catch(()=>{})}
function guideSpecies(all){
  const kinds=KINDORDER.filter(n=>gKind==='all'||n===gKind);
  return'<div class="picks"><label>Show <select id="gKind">'+['all',...KINDORDER].map(n=>'<option value="'+n+'"'+(n===gKind?' selected':'')+'>'+(n==='all'?'Everything':n)+'</option>').join('')+'</select></label></div><div id="tiles">'+
    kinds.map(n=>{const a=all.filter(k=>kindOf(PLANT[k])===n).sort((x,y)=>owned(y)-owned(x)||PLANT[x].n.localeCompare(PLANT[y].n));
      return'<h3>'+n+' <small>'+a.filter(k=>owned(k)).length+' / '+a.length+'</small></h3>'+a.map(k=>{const P=PLANT[k],h=owned(k);return'<button class="got'+(h?'':' not')+'" data-k="'+k+'" '+tint(P)+'>'+(P.world?'<span class="wn" aria-label="From World '+P.world+'">'+P.world+'</span>':'')+img(k)+(h?P.n:'<span aria-label="'+TIERS[P.tier].n+' unit you do not have yet">???</span>')+'</button>'}).join('')}).join('')+'</div>'}
function guideBadges(){return medalsNow().map(({n,d,at,v,got})=>{const next=at[Math.min(got,2)],from=got<3?v:next;
  return'<div class="goal"><b>'+n+'</b><span class="medals">'+METAL.map(([m,c],i)=>'<i class="'+(i<got?'on':'')+'" style="--m:'+c+'" title="'+m+' · '+num(at[i])+'" role="img" aria-label="'+m+(i<got?', earned':', not earned')+'"></i>').join('')+'</span><small>'+d+'</small><small>'+(got<3?num(v)+' / '+num(next):num(v))+'</small><div class="bar2"><i style="width:'+Math.min(100,100*from/next)+'%"></i></div></div>'}).join('')}
function guideStats(){
  const T=save.stats,h=Math.floor(T.time/3600),m=Math.floor(T.time/60)%60,used=Object.entries(T.units).map(([a,u])=>[kOf(a),u]).filter(([k])=>k>=0).sort((x,y)=>y[1].g-x[1].g||y[1].n-x[1].n),val=n=>medalsNow().find(b=>b.n===n).v;
  const table=rows=>'<table class="modT">'+rows.map(([a,b])=>'<tr><td>'+a+'</td><td>'+b+'</td></tr>').join('')+'</table>';
  const waves=STAGES.map(q=>[q,T.best[q.n]|0]).filter(q=>q[1]);
  return table([['Time in battle',(h?num(h)+' h ':'')+m+' min'],['Units placed',num(val('Gardener'))],['Different units used',val('Mixed habitat')],['Stages cleared',val('Ranger')+' / '+STAGES.length],['Co-op games',num(T.co)],['Best Monsoon run',val('Storm chaser')?val('Storm chaser')+' waves':'–']])+
    '<h3>Most used</h3>'+(used.length?'<table class="modT used"><tr><th>Unit</th><th>Battles</th><th>Placed</th></tr>'+used.slice(0,8).map(([k,u])=>'<tr><td>'+img(k)+PLANT[k].n+'</td><td>'+num(u.g)+'</td><td>'+num(u.n)+'</td></tr>').join('')+'</table>':'<p>No battles yet.</p>')+
    '<h3>Highest wave</h3>'+(waves.length?table(waves.map(([q,w])=>[q.tag+' '+q.n,w])):'<p>No waves cleared yet.</p>')}
/* One species' page. Units not owned yet show what the Reserve shows. */
function species(k){
  const P=PLANT[k];if(!owned(k))return detail(k);
  if(!facts){pop('<h2>'+P.n+'</h2><p>Loading…</p>',[['Close']]);const box=$('sheet').firstChild;return void factsReady().then(()=>{if(box.isConnected)species(k)}).catch(()=>{if(box.isConnected)pop('<h2>'+P.n+'</h2><p>Could not load. Check your connection.</p>',[['Try again',()=>species(k)],['Close']])})}
  const F=Object.hasOwn(facts,P.a)?facts[P.a]:null;if(!F)return pop('<h2>'+P.n+'</h2><p>No page yet.</p>',[['Close']]);
  const[sci,family,size,range,here,red,...notes]=F,u=save.stats.units[P.a]||{g:0,n:0},I=IUCN[red];
  pop('<div class="who1" '+tint(P)+'><span class="frame">'+img(k)+'</span><span><h2>'+P.n+'</h2><i>'+sci+'</i></span></div><div class="scroll"><table class="modT wrap">'+
    [['Family',family],['Size',size],['Range',range],['Singapore',here],['IUCN Red List',I&&'<b style="color:'+I[1]+'">'+I[0]+'</b>']].filter(r=>r[1]).map(([a,b])=>'<tr><td>'+a+'</td><td>'+b+'</td></tr>').join('')+'</table>'+
    '<h3>Facts</h3><ul class="facts">'+notes.map(n=>'<li>'+n+'</li>').join('')+'</ul><h3>Your record</h3><table class="modT"><tr><td>Battles</td><td>'+num(u.g)+'</td></tr><tr><td>Placed</td><td>'+num(u.n)+'</td></tr></table></div>',[['Close'],['Abilities',()=>detail(k)]],'tall')}
