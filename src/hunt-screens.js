/* ---------- the weekly boss hunt: pictures and screens. The rules are in hunt.js ---------- */
const HUNT_ART=/*HUNTART*/;   // name -> size and anchor of one frame; eight to a sheet, in two rows
const huntSheets={};
for(const n in HUNT_ART){const[w,h,x,y]=HUNT_ART[n];ART[n]=Array.from({length:8},(_,i)=>[(i%4)*w,(i>>2)*h,w,h,x,y])}
const huntURL=n=>'src/hunt/'+n.slice(2)+'.webp?v=/*HUNTV*/';
/* A sheet is only fetched when its boss is about to be seen */
function huntSheet(n){let i=huntSheets[n];if(!i){i=huntSheets[n]=new Image();i.onerror=()=>setTimeout(()=>{if(huntSheets[n]===i)delete huntSheets[n]},3000);i.src=huntURL(n)}return i}
/* This week's boss, for the hub */
const huntBoss=()=>{const[a,n]=GIANTS[huntOf(weekNo(Date.now()))];huntSheet('h_'+a);return{a:'h_'+a,n}};
const huntPic=(b,size)=>{const n='h_'+GIANTS[b][0],[w,h]=HUNT_ART[n];return'<div class="huntPic" role="img" aria-label="'+GIANTS[b][1]+'" style="width:min(100%,'+size+'px);aspect-ratio:'+w+'/'+h+';background-image:url('+huntURL(n)+')"></div>'};
const huntRows=(b,week)=>[[LAIR[b].power,LAIR[b].d],...huntTraits(week).map(id=>[TRAITS[id].n,TRAITS[id].d])].map(([n,d],i)=>'<div class="'+(i?'':'power')+'"><b>'+n+'</b><small>'+d+'</small></div>').join('');
let huntLevel=0;
function hunt(){
  activeChallenge=null;stop();mode='menu';bars(false);
  const G=thisHunt(),b=huntOf(G.week),days=Math.max(1,Math.ceil((tripReset({weekly:true},Date.now())-Date.now())/864e5)),[a,n]=GIANTS[b];
  show('hunt','<div class="card" id="team"><h2><span>'+n+'</span><span>'+days+(days===1?' day':' days')+'</span></h2><div class="scroll">'+huntPic(b,160)+'<div id="levels" role="group" aria-label="Level">'+HUNT_LEVELS.map((L,l)=>'<button class="pickb" data-l="'+l+'">'+L.n+'</button>').join('')+'</div><div id="prizes"></div><div class="traits">'+huntRows(b,G.week)+'<div><b>Teamwork</b><small>+10% damage per teammate attacking it.</small></div></div>'+
    '<small>'+LAIR[b].at+' · Arrives wave '+HUNT_IN+' · '+HUNT_LAP+' lives per lap · Beaten '+(G.wins[a]|0)+'×</small></div></div>'+
    '<div class="row2"><button id="mS">Solo</button><button class="main" id="mH">Host</button></div><div class="row2"><button class="small" id="mT">Edit team</button><button class="small" id="mB">Back</button></div>');
  $('veil').firstChild.classList.add('wide');
  const draw=()=>{for(const o of $('levels').children)o.setAttribute('aria-pressed',+o.dataset.l===huntLevel);
    $('prizes').innerHTML='<ul class="miles">'+HUNT_PRIZE[0].map((at,i)=>{const got=G.got&1<<(huntLevel*4+i),[seeds,sap]=HUNT_PRIZE[huntLevel+1][i];return'<li class="'+(got?'got':'')+'"><b>'+at+'%</b>'+seeds+' Seeds'+(sap?', '+sap+' Sap':'')+(got?' ✓':'')+'</li>'}).join('')+'</ul><small>Damage dealt · Best '+G.best[huntLevel]+'% · Repeat win '+HUNT_AGAIN+' Seeds</small>'};
  draw();$('levels').onclick=e=>{const o=e.target.closest('button');if(o){huntLevel=+o.dataset.l;draw()}};
  const go=f=>()=>{want=HUNT0+1+huntOf(weekNo(Date.now()))*3+huntLevel;f()};
  $('mS').onclick=go(soloGo);$('mH').onclick=()=>newest('host',go(host));$('mT').onclick=()=>choose(hunt);$('mB').onclick=huntBack
}
/* Its button under Fight, below Monsoon's */
function huntButton(){const m=$('mM');if(!m)return;const b=document.createElement('button');b.id='mX';b.className='monsoon hunt';b.disabled=!mayRun(done);b.innerHTML='Boss Hunt<small>'+(b.disabled?'Clear stage '+tagOf(RUN_FROM):huntBoss().n)+'</small>';b.onclick=hunt;m.after(b)}
const huntBack=()=>typeof hub==='function'?hub():fight();
/* The bar over the battle, every frame from hud() */
const huntBar=document.createElement('button');huntBar.id='huntB';huntBar.hidden=true;huntBar.innerHTML='<b></b><i><u></u></i><small></small>';$('stage').insertBefore(huntBar,$('toast'));
huntBar.onclick=()=>{if($('veil').dataset.is||!M.hunt)return;pop('<h2>'+M.n+'</h2><div class="scroll"><div class="traits">'+huntRows(M.hunt.b,huntWeek())+'</div></div>',[['Back to battle']],'tall')};
let huntShown='';
function huntHud(v){
  const has=!!M.hunt&&!v.over;if(huntBar.hidden===has)huntBar.hidden=!has;if(!has)return;
  const top=mode==='solo'?'':'98px';if(huntBar.style.top!==top)huntBar.style.top=top;   // below the connection panel
  const e=v.en.find(e=>KIND[e.k].giant),f=e?Math.max(.01,e.f):1,laps=Math.max(0,Math.ceil(v.lives/HUNT_LAP)),line=(e?Math.ceil(f*100)+'% · '+(laps===1?'Last lap':laps+' laps left'):'Arrives wave '+HUNT_IN)+' · '+huntTraits(huntWeek()).map(id=>TRAITS[id].n).join(' · '),key=f+line+M.n+(e?.mark&64);
  if(key===huntShown)return;huntShown=key;
  const[name,bar,small]=huntBar.children;name.textContent=M.n;small.textContent=line;bar.firstChild.style.width=100*f+'%';bar.className=e?.mark&64?'ward':''
}
/* A heap of earth where it is underground */
function huntMound(e,t){
  oval(e.x,e.y,74,'#6b4a2c','#2b2233',4);
  for(let i=0;i<9;i++){const a=i*.7+e.id,r=30+(i*37%40),y=Math.abs(Math.sin(t/90+i))*9;disc(e.x+Math.cos(a)*r,e.y+Math.sin(a)*r*K-y,9+i%4*2,i%2?'#8a5a34':'#a87848')}
}
function huntOver(v){
  const own=mode!=='guest',s=gameNow(),won=v.won,u=mode==='guest'?s?.u|0:S?huntDealt():0;hushed=now()+2600;sound(won?'won':'lost');noteHunt(s||{});queueAuto(true);
  const rows=[],up=won&&M.hunt.l<2;
  if(huntGains?.id===s?.i)for(const [n,at,...pay] of huntGains.rows){let r=rows.find(r=>r[0]===n);if(!r)rows.push(r=[n,0,0,0]);r[1]=at;r[2]+=pay[0];r[3]+=pay[1]}   // one line per level
  show('over','<h1>'+(won?'Boss defeated!':'It got away')+'</h1><div class="card">'+huntPic(M.hunt.b,170)+'<p>'+M.n+' · '+HUNT_LEVELS[M.hunt.l].n+' · '+u+'% dealt</p><div class="haul">'+(rows.length?rows.map(([n,at,seeds,sap])=>gainRow(n+(at?' · up to '+at+'%':''),seeds,sap)).join(''):'<div><span>No new rewards</span></div>')+'</div><button class="pickb" id="recap">Battle stats</button></div>'+
    (mode==='solo'?'<button class="main" id="mA">'+(up?HUNT_LEVELS[M.hunt.l+1].n:'Again')+'</button>':own?'<button class="main" id="mC">Return to lobby</button>':'')+
    (mode==='solo'?'<div class="row2"><button class="small" id="mC">Boss Hunt</button><button class="small" id="mB">Menu</button></div>':'<button class="small" id="mB">'+(own?'Menu':'Leave')+'</button>'));
  $('recap').onclick=()=>battleReport(v);if($('mA'))$('mA').onclick=up?()=>{huntLevel=M.hunt.l+1;want=stage+1;soloGo()}:restart;if($('mC'))$('mC').onclick=toLobby;$('mB').onclick=menu
}
