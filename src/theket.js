/* How The Ketapang looks. This is Rootbound's own drawing code for it (src/js/57, 58 and 59 there), cut down to what is used here: the tree, its sea almonds
   and comet volley (APO), Radiant Slam (SLAM), the dead husks of Elders' Fall (ELD) and flames (FIRE). Rootbound shows the ground from the side; here
   circles on it are FLAT times as deep as they are wide. Everything is in Rootbound's units: GOD.Z of them make a map unit. */
const FLAT=K,TAU=Math.PI*2;
const FIRE=(()=>{
const PI=Math.PI,TAU=PI*2;
const H=x=>{const v=Math.sin(x*12.9898+2.7)*43758.5453;return v-Math.floor(v)};
const RED='#e0401c',ORG='#f08a24',YEL='#ffd23a',CRM='#fff3b0';
/* one paper flame: base centre at x,y, width w, height h, leaning by lean */
function flame(c,x,y,w,h,lean,col){
 c.beginPath();c.moveTo(x-w/2,y);c.bezierCurveTo(x-w*.62,y-h*.4,x-w*.1+lean*.4,y-h*.62,x+lean,y-h);
 c.bezierCurveTo(x+w*.12+lean*.5,y-h*.55,x+w*.62,y-h*.4,x+w/2,y);c.quadraticCurveTo(x,y+w*.28,x-w/2,y);c.closePath();c.fillStyle=col;c.fill()}
/* three nested flames make one tongue */
function tongue(c,x,y,w,h,lean){flame(c,x,y,w,h,lean,RED);flame(c,x,y,w*.72,h*.8,lean*.8,ORG);flame(c,x,y,w*.42,h*.56,lean*.6,YEL);flame(c,x,y+.5,w*.2,h*.3,lean*.4,CRM)}
function flames(c,t,w,h,n=3){for(let i=0;i<n;i++){const x=(i/(n-1||1)-.5)*w*.8,ph=t*7+i*2.1,hh=h*(.7+.3*H(i))*(.85+.15*Math.sin(ph));tongue(c,x,-1,w*.14+4,hh,Math.sin(ph*.6+i)*3)}}
return{flames}})();
const APO = (() => {
  let B = null, AL = 1; // AL: how solid the tree is
  const hs = x => { const v = Math.sin(x * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  const mk = (w, h) => { const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w)); cv.height = Math.max(1, Math.ceil(h)); return cv; };
  const FR = [[.47, .63, .20], [.80, .68, .16], [.72, .16, .12]];          // green, yellow, red sea almonds
  const GLOW = ['rgba(190,240,120,', 'rgba(255,230,120,', 'rgba(255,140,110,'];
  const R_UP = 96;                                                          // roots reach this far below the trunk base (game px at gs 2.28)

  function stamp(size, fn) { const cv = mk(size, size), c = cv.getContext('2d'); c.translate(size / 2, size / 2); fn(c, size / 2); return cv; }

  function bake(o) { // the tree and its fruit come ready-made from the sheet
    B = Object.assign({ gs: 2.28, dpr: 1 }, o);
    B.star = stamp(64, (c, R) => { // four-point sparkle
      const g = c.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? R * .16 : R * .95; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill();
    });
    B.halo = stamp(256, (c, R) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, 'rgba(255,255,248,.95)'); g.addColorStop(.35, 'rgba(255,250,225,.55)'); g.addColorStop(.7, 'rgba(255,244,205,.2)'); g.addColorStop(1, 'rgba(255,244,205,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); });
    B.haloGold = stamp(256, (c, R) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, 'rgba(255,236,160,.9)'); g.addColorStop(.4, 'rgba(255,214,110,.42)'); g.addColorStop(.75, 'rgba(255,196,90,.12)'); g.addColorStop(1, 'rgba(255,196,90,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); });
    B.shadow = stamp(128, (c, R) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, 'rgba(30,40,20,.5)'); g.addColorStop(.6, 'rgba(30,40,20,.2)'); g.addColorStop(1, 'rgba(30,40,20,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); });
    return B;
  }
  const g = () => B.gs;
  const crown = () => ({ x: 0, y: -75 * B.gs });             // crown centre relative to the trunk base
  const star = (c, x, y, r, a, rot) => { if (a <= .01) return; c.globalAlpha = Math.min(1, a) * AL; c.save(); c.translate(x, y); c.rotate(rot || 0); c.drawImage(B.star, -r, -r, r * 2, r * 2); c.restore(); c.globalAlpha = AL; };
  const glow = (c, x, y, r, a, gold) => { c.globalAlpha = Math.min(1, a) * AL; c.drawImage(gold ? B.haloGold : B.halo, x - r, y - r, r * 2, r * 2); c.globalAlpha = AL; };

  /* where each orbiting fruit sits. i = slot 0..8, t seconds. style: ring | helix | fan. Returns x,y (relative to trunk base), front (draw after tree), s (size mult) */
  let KSLN = 9, SLOTX = null;
  const KOFF = { x: 0, y: 0 }; /* trailing offset: the fruits float behind the tree when it moves */
  function slot(style, i, t, n) { const q = slot0(style, i, t, n == null ? KSLN : n); return { x: q.x + KOFF.x, y: q.y + KOFF.y, front: q.front, s: q.s, a: q.a }; }
  function slot0(style, i, t, n) {
    const rg = (i / n) | 0, G = B.gs, cr = crown(), a = (i % n) / n * TAU + t * (style === 'fan' ? .0 : .55) * (rg % 2 ? -1 : 1) + rg * .7;
    if (style === 'helix') {
      const k = i / (n - 1), ang = a * 1.0 + k * 5, y = -20 * G - k * 110 * G, rr = (22 + 8 * Math.sin(k * 3)) * G;
      return { x: Math.cos(ang) * rr * 2.2, y: y + Math.sin(ang) * 10, front: Math.sin(ang) > 0, s: .9 + .12 * Math.sin(ang) };
    }
    if (style === 'fan') { // a magazine of fruits held in an arc in front of the crown, gently swaying
      const k = i / (n - 1) - .5, ang = k * 2.5, rr = 132 * G / 2.28 * 1.1;
      return { x: Math.sin(ang) * rr * 1.25, y: cr.y + 40 - Math.cos(ang) * rr * .55 + Math.sin(t * 1.6 + i) * 4, front: true, s: 1 };
    }
    if (SLOTX) return SLOTX(rg, i % n, t);
    return { x: Math.cos(a) * 190, y: cr.y + 70 + Math.sin(a) * 38 - Math.sin(t * 1.3 + i) * 3, front: Math.sin(a) > 0, s: .92 + .14 * Math.sin(a) };
  }
  /* one orbiting fruit; age = seconds since it spawned (0..); fade-in over .45 s with a bloom of light */
  function fruit(c, kind, x, y, size, rot, t, age = 9) {
    const f = Math.min(1, age / .45), e = 1 - Math.pow(1 - f, 3), fc = B.fruit[kind];
    glow(c, x, y, size * (1.1 + (1 - e) * 1.6), .35 + .25 * (1 - e), 0);
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(e, e);
    const w = size * (fc.width / fc.height); c.drawImage(fc, -w / 2, -size / 2, w, size);
    c.restore();
    if (f < 1) { star(c, x, y, size * (.5 + 1.2 * (1 - e)), 1 - e, t * 4); }
    else star(c, x + size * .22, y - size * .3, size * .32, .5 + .5 * Math.sin(t * 5 + x), t);
  }

  /* the whole figure: opts {hover, bob, shield (0..30), hitAge, hitAng, breakAge, monsoon (0..1), fruits:[{kind,age,slot}], orbit, shieldStyle, aura} */
  function draw(c, t, o) {
    o = o || {}; const G = B.gs, hover = o.hover == null ? 170 : o.hover, bob = o.bob == null ? 14 : o.bob;
    const by = -(hover + R_UP * G / 2.28 + (Math.sin(t * Math.PI * 2 / 3.5) * .5 + .5) * bob), m = o.monsoon || 0, cr = crown();
    const hiH = -by;                                                                  // trunk-base height above ground
    c.save(); c.translate(0, by);
    // aura behind
    const pulse = .5 + .5 * Math.sin(t * 1.7), aur = o.aura == null ? 1 : o.aura;
    glow(c, 0, cr.y + 10, 250 + 30 * pulse + 90 * m, (.5 + .15 * pulse) * aur, 0);
    if (m > 0) glow(c, 0, cr.y + 10, 300 + 60 * Math.sin(t * 3), .75 * m, 1);
    // fruits behind the tree
    const fl = o.fruits || [], style = o.orbit || 'ring';
    const fr = fl.map(f => { const s = slot(style, f.slot, t); return { f, s }; });
    for (const { f, s } of fr) if (!s.front) fruit(c, f.kind, s.x, s.y, 74 * s.s * .82, t * 1.4 + f.slot, t, f.age);
    // the tree
    c.drawImage(B.tree, -B.ox / B.dpr, -B.oy / B.dpr, B.tree.width / B.dpr, B.tree.height / B.dpr);
    if (m > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .22 * m * (.8 + .2 * Math.sin(t * 3)); c.drawImage(B.tree, -B.ox / B.dpr, -B.oy / B.dpr, B.tree.width / B.dpr, B.tree.height / B.dpr); c.restore(); }
    // shimmer: a slow white sheen across the crown, and sparkles
    sparkles(c, t, m, cr);
    for (const { f, s } of fr) if (s.front) fruit(c, f.kind, s.x, s.y, 74 * s.s, t * 1.4 + f.slot, t, f.age);
    c.restore();
    return { baseY: by, crownY: by + cr.y };
  }
  function sparkles(c, t, m, cr) {
    for (let i = 0; i < 22; i++) {
      const ph = (t * (.22 + .1 * hs(i)) + hs(i * 7.1)) % 1, ang = hs(i * 3.3) * TAU, rr = 70 + hs(i * 5.7) * 150;
      const x = Math.cos(ang) * rr * 1.05, y = cr.y + Math.sin(ang) * rr * .85 - ph * 50 + 25;
      star(c, x, y, 5 + 7 * hs(i * 2.2) + 3 * m, Math.sin(ph * Math.PI) * (.6 + .4 * m), t * 1.5 + i);
    }
  }
  /* flying fruit, with a white trail. trail = [{x,y}, ...] newest first */
  function shot(c, kind, x, y, ang, t, trail, style) {
    c.save(); c.globalCompositeOperation = 'lighter';
    if (trail && trail.length > 1) {
      const n = trail.length;
      for (let pass = 0; pass < 2; pass++) {
        c.beginPath(); c.moveTo(x, y); for (let i = 0; i < n; i++) c.lineTo(trail[i].x, trail[i].y);
        c.lineCap = 'round'; c.lineJoin = 'round';
        c.strokeStyle = pass ? 'rgba(255,255,255,.65)' : GLOW[kind] + '.28)'; c.lineWidth = pass ? 4 : (style === 'comet' ? 18 : 12); c.stroke();
      }
      for (let i = 2; i < n; i += 3) star(c, trail[i].x + (hs(i + x) - .5) * 6, trail[i].y + (hs(i * 3 + y) - .5) * 6, 5 + 4 * hs(i), (1 - i / n) * .9, t * 6 + i);
    }
    c.restore();
    glow(c, x, y, 34, .55, 0);
    c.save(); c.translate(x, y); c.rotate(ang + Math.PI / 2 + Math.sin(t * 20 + x) * .05); const fc = B.fruit[kind], sz = 40, w = sz * fc.width / fc.height; c.drawImage(fc, -w / 2, -sz / 2, w, sz); c.restore();
  }
  function muzzle(c, kind, x, y, age) { // a small ring and glint where a fruit leaves the orbit
    if (age > .25) return; const k = age / .25; glow(c, x, y, 20 + 34 * k, (1 - k) * .8, 0);
    c.strokeStyle = GLOW[kind] + (1 - k) + ')'; c.lineWidth = 2.5 * (1 - k) + .5; c.beginPath(); c.arc(x, y, 8 + 26 * k, 0, TAU); c.stroke();
  }
  /* impact: flash, ring, flesh flecks in the fruit's own colour, sparkles */
  function impact(c, kind, x, y, age) {
    const D = .55; if (age > D) return; const k = age / D;
    glow(c, x, y, 60 * (.5 + k), (1 - k) * .9, 0);
    c.strokeStyle = 'rgba(255,255,255,' + (1 - k) + ')'; c.lineWidth = 3 * (1 - k) + .5; c.beginPath(); c.ellipse(x, y, 14 + 62 * k, 8 + 36 * k, 0, 0, TAU); c.stroke();
    c.strokeStyle = GLOW[kind] + (.8 * (1 - k)) + ')'; c.lineWidth = 6 * (1 - k); c.beginPath(); c.ellipse(x, y, 8 + 40 * k, 5 + 24 * k, 0, 0, TAU); c.stroke();
    const fc = B.fruit[kind];
    for (let i = 0; i < 7; i++) {
      const a = hs(i * 3.1 + kind) * TAU, d = (24 + 46 * hs(i * 7)) * Math.sqrt(k), fx = x + Math.cos(a) * d, fy = y + Math.sin(a) * d * .8 - 30 * k * (1 - k) * 2 + 40 * k * k;
      c.save(); c.globalAlpha = 1 - k; c.translate(fx, fy); c.rotate(a + k * 6); const sz = 15 * (1 - k * .5), w = sz * fc.width / fc.height; c.drawImage(fc, -w / 2, -sz / 2, w, sz); c.restore();
    }
    for (let i = 0; i < 5; i++) { const a = hs(i * 2.7) * TAU, d = 30 + 40 * k; star(c, x + Math.cos(a) * d, y + Math.sin(a) * d * .8, 9 + 6 * hs(i), (1 - k), k * 5 + i); }
  }


  /* ---- area hit that sets the ground and the humans alight. x,y = impact point (the target's torso);
     gy = ground y at that lane; R = blast radius in game units (draw it the same size as the real AoE);
     age 0..0.9 s. Leads into the game's burn: from age .25 s the ground ring hands over to FIRE.flames on every human hit
     (call burnOn for each one) so the fire seems to spread out of the blast. ---- */
  function blast(c, kind, x, y, gy, R, age) {
    const D = .9; if (age > D) return; const k = age / D, e = 1 - Math.pow(1 - Math.min(1, age / .35), 3);
    impact(c, kind, x, y, age);
    c.save(); c.globalCompositeOperation = 'lighter';
    // expanding ground shockwave, white edge then fruit colour then orange fire rim
    const rr = R * e, a = Math.max(0, 1 - k * 1.05);
    c.lineWidth = 7 * (1 - k) + 1; c.strokeStyle = 'rgba(255,255,255,' + a + ')'; c.beginPath(); c.ellipse(x, gy, rr, rr * FLAT, 0, 0, TAU); c.stroke();
    c.lineWidth = 12 * (1 - k) + 1; c.strokeStyle = 'rgba(255,150,40,' + .6 * a + ')'; c.beginPath(); c.ellipse(x, gy, rr * .94, rr * .94 * FLAT, 0, 0, TAU); c.stroke();
    const g = c.createRadialGradient(x, gy, 0, x, gy, rr); g.addColorStop(0, 'rgba(255,200,110,' + .5 * a + ')'); g.addColorStop(.7, 'rgba(255,120,30,' + .22 * a + ')'); g.addColorStop(1, 'rgba(255,80,20,0)');
    c.save(); c.translate(0, gy); c.scale(1, FLAT); c.translate(0, -gy); c.fillStyle = g; c.beginPath(); c.arc(x, gy, rr, 0, TAU); c.fill(); c.restore();
    // sparks thrown outward and up
    for (let i = 0; i < 12; i++) { const an = hs(i * 5.3) * TAU, d = R * (.3 + .75 * hs(i * 2.9)) * Math.sqrt(e), up = 60 * k * (1 - k) * 2 * (.5 + hs(i));
      c.fillStyle = 'rgba(255,' + (170 + 60 * hs(i)) + ',70,' + (1 - k) + ')'; c.beginPath(); c.arc(x + Math.cos(an) * d, gy + Math.sin(an) * d * FLAT - up, 2.6 * (1 - k) + .6, 0, TAU); c.fill(); }
    c.restore();
    // lingering scorch on the ground
    if (age > .15) { c.save(); c.globalAlpha = .28 * (1 - k); c.fillStyle = '#1a0f08'; c.beginPath(); c.ellipse(x, gy, R * .55, R * .55 * FLAT, 0, 0, TAU); c.fill(); c.restore(); }
  }
  function baseY(t, o) { o = o || {}; const hover = o.hover == null ? 170 : o.hover, bob = o.bob == null ? 14 : o.bob; return -(hover + R_UP * B.gs / 2.28 + (Math.sin(t * Math.PI * 2 / 3.5) * .5 + .5) * bob); }
  return { FADE(a) { AL = a; }, setN(v) { KSLN = v; }, setOff(x, y) { KOFF.x = x; KOFF.y = y; }, blast, bake, draw, baseY, slot, fruit, shot, muzzle, star, glow, get B() { return B; } };
})();

const SLAM=(()=>{const PI=Math.PI,TAU=PI*2;
const sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const hs=x=>{const v=Math.sin(x*12.9898+4.1)*43758.5453;return v-Math.floor(v)};
const T={glow:.8,dive:.8,impact:1.15,rebound:.2,rise1:2.0,pil0:1.4,step:.25,pilRise:.15,pilHold:.2,pilFade:.2,end:3.75,shakeDur:.2};
const R_UP=96,LIFT=14,NORMAL=170;
let P=null,WH=null;
function bakeAll(){const B=APO.B;if(!B)throw new Error('APO.bake first');if(P&&WH&&WH.src===B.tree)return;
 const mk=(w,h)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv};
 /* pillar of light: 64 x 440, soft edges, white core, warm sides, fades at the top */
 const pc=mk(64,440),g=pc.getContext('2d');let lg=g.createLinearGradient(0,440,0,0);lg.addColorStop(0,'rgba(255,252,235,1)');lg.addColorStop(.4,'rgba(255,246,208,.85)');lg.addColorStop(.8,'rgba(255,232,170,.35)');lg.addColorStop(1,'rgba(255,225,150,0)');g.fillStyle=lg;g.fillRect(0,0,64,440);
 g.globalCompositeOperation='destination-in';const hg=g.createLinearGradient(0,0,64,0);hg.addColorStop(0,'rgba(0,0,0,0)');hg.addColorStop(.28,'rgba(0,0,0,.85)');hg.addColorStop(.5,'rgba(0,0,0,1)');hg.addColorStop(.72,'rgba(0,0,0,.85)');hg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=hg;g.fillRect(0,0,64,440);
 const core=mk(24,440),k=core.getContext('2d');lg=k.createLinearGradient(0,440,0,0);lg.addColorStop(0,'rgba(255,255,255,1)');lg.addColorStop(.6,'rgba(255,255,255,.9)');lg.addColorStop(1,'rgba(255,255,255,0)');k.fillStyle=lg;k.fillRect(0,0,24,440);k.globalCompositeOperation='destination-in';const cg=k.createLinearGradient(0,0,24,0);cg.addColorStop(0,'rgba(0,0,0,0)');cg.addColorStop(.5,'rgba(0,0,0,1)');cg.addColorStop(1,'rgba(0,0,0,0)');k.fillStyle=cg;k.fillRect(0,0,24,440);
 const tint=(src,r,g2,b)=>{const t2=mk(src.width,src.height),q=t2.getContext('2d');q.drawImage(src,0,0);q.globalCompositeOperation='source-atop';q.fillStyle='rgba('+r+','+g2+','+b+',.62)';q.fillRect(0,0,t2.width,t2.height);return t2};
 P={col:pc,core,colC:tint(pc,175,215,255),coreC:tint(core,225,240,255)};
 /* white silhouette of the tree for the bright-white glow */
 const t=B.tree,w=mk(t.width,t.height),wc=w.getContext('2d');wc.drawImage(t,0,0);wc.globalCompositeOperation='source-in';wc.fillStyle='#fffdf4';wc.fillRect(0,0,w.width,w.height);WH={cv:w,src:t}}
/* tree height above ground (trunk base clearance, without roots) at slam time tt; tn = the normal hover height at game time t */
function heightAt(tt,tn){
 if(tt<T.glow){const u=sm(tt/T.glow);return tn*(1-u)+(NORMAL+7+LIFT)*u}
 if(tt<T.impact){const d=cl((tt-T.dive)/(T.impact-T.dive));return(NORMAL+7+LIFT)*(1-d*d)+(-12)*d*d}
 if(tt<T.impact+T.rebound)return-12+12*sm((tt-T.impact)/T.rebound);
 if(tt<T.rise1){const u=sm((tt-T.impact-T.rebound)/(T.rise1-T.impact-T.rebound));return tn*u}
 return tn}
const normalH=t=>NORMAL+(Math.sin(t*TAU/3.5)*.5+.5)*14;
/* ground cracks: jagged glowing lines from the impact point, laid on the lane ellipse; age since impact */
function cracks(c,age,R){const a=cl(age/2.4);if(a>=1)return;const grow=sm(age/.25),fade=a<.35?1:1-(a-.35)/.65;c.save();c.globalCompositeOperation='lighter';c.lineCap='round';c.lineJoin='round';
 for(let pass=0;pass<2;pass++){c.lineWidth=pass?1.6:6;c.strokeStyle=pass?'rgba(255,255,235,'+fade+')':'rgba(255,150,50,'+.5*fade+')';
  for(let i=0;i<10;i++){const an=i/10*TAU+hs(i)*.3,L=R*(.5+.45*hs(i+4))*grow;c.beginPath();c.moveTo(0,-2);let x=0,y=0,d=an;for(let s=1;s<=7;s++){d+=(hs(i*7+s)-.5)*.9;x+=Math.cos(d)*L/7;y+=Math.sin(d)*L/7*FLAT;c.lineTo(x,y-2)}c.stroke()}}
 c.restore()}
/* one pillar: age 0..0.55 (rise .15, hold .2, fade .2); x = ground position, i for variation */
/* sky beam (Designer 9.6): faint ground glow column 0.25 s as warning, then full beam as wide as a pillar: fall .15, hold .2, fade .2, slanted 20-30 deg from the upper left. Hit at age .4. */
let BM=null;function beamSprite(){if(BM)return BM;const W=96,Hh=256,cv=document.createElement('canvas');cv.width=W;cv.height=Hh;const g=cv.getContext('2d');
 let h=g.createLinearGradient(0,0,W,0);h.addColorStop(0,'rgba(255,236,170,0)');h.addColorStop(.22,'rgba(255,240,185,.55)');h.addColorStop(.5,'rgba(255,252,235,1)');h.addColorStop(.78,'rgba(255,240,185,.55)');h.addColorStop(1,'rgba(255,236,170,0)');g.fillStyle=h;g.fillRect(0,0,W,Hh);
 g.globalCompositeOperation='destination-in';let v=g.createLinearGradient(0,0,0,Hh);v.addColorStop(0,'rgba(0,0,0,1)');v.addColorStop(.75,'rgba(0,0,0,.8)');v.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=v;g.fillRect(0,0,W,Hh);return BM=cv}
const SK={warn:.25,fall:.15,hold:.2,fade:.2,L:2.0,bL:.8,H:1000,hit:.4,delay:.8,burst:.8,R:120,hitR:70,shakeDur:.1,shakeGap:.25};
function strike(c,x,age,seed,ang){if(!(age>=0&&age<SK.bL))return;bakeAll();const sl=Math.tan((ang==null?20+hs(seed*7)*10:ang)*PI/180),H=SK.H;
 c.save();c.translate(x,0);c.globalCompositeOperation='lighter';
 if(age<SK.warn){const u=age/SK.warn,al=.25+.3*u;c.globalAlpha=al;c.drawImage(P.col,-70,-200,140,200);c.globalAlpha=al*1.4;c.drawImage(APO.B.halo,-70,-14,140,28)}
 else{const a=age-SK.warn,f=a<SK.fall?1-Math.pow(1-a/SK.fall,2):1,al=a<SK.fall+SK.hold?1:Math.max(0,1-(a-SK.fall-SK.hold)/SK.fade),w=(44+8*Math.sin(a*40+seed*5))*(1+.15*(1-al)),h=H*f,fl=.9+.1*Math.sin(a*60+seed*3);
  c.transform(1,0,sl,1,0,0);
  if(f>=1){const u=Math.min(1,(a-SK.fall)/.25),r=16+54*u;c.globalAlpha=al*.8;c.drawImage(APO.B.halo,-70,-16,140,34);c.globalAlpha=al;c.beginPath();c.ellipse(0,-2,r,r*FLAT,0,0,TAU);c.strokeStyle='rgba(255,250,225,'+(.9*al)+')';c.lineWidth=3;c.stroke()}
  {const B=beamSprite();c.save();c.beginPath();c.rect(-w,-H,w*2,h);c.clip();c.globalAlpha=al*fl;c.drawImage(B,-w*.75,-H,w*1.5,H);c.globalAlpha=al*fl*.8;c.drawImage(B,-w*.22,-H,w*.44,H);c.restore()}
  if(f<1){c.globalAlpha=.95;c.drawImage(APO.B.halo,-w*1.1,-H+h-22,w*2.2,44)}
  else{c.globalAlpha=al;for(let k=0;k<4;k++){const ph=(a*2.6+hs(seed*5+k))%1;APO.star(c,(hs(k+seed)-.5)*w*.7,-H*.9+ph*H*.85,4+3*hs(k),(1-ph)*.9*al,a*6+k)}}}
 c.restore()}
let BL=null;function blobs(){if(BL)return BL;const mk=(st)=>{const cv=document.createElement('canvas');cv.width=cv.height=96;const g=cv.getContext('2d'),r=g.createRadialGradient(48,48,0,48,48,48);for(const [p,col] of st)r.addColorStop(p,col);g.fillStyle=r;g.fillRect(0,0,96,96);return cv};
 return BL={w:mk([[0,'rgba(255,255,248,1)'],[.35,'rgba(255,238,170,.85)'],[.7,'rgba(255,205,110,.35)'],[1,'rgba(255,190,90,0)']]),o:mk([[0,'rgba(255,196,96,.95)'],[.4,'rgba(255,140,50,.6)'],[.75,'rgba(230,90,30,.22)'],[1,'rgba(200,70,20,0)']])}}
/* where a sky beam landed: white-hot spot charges for SK.delay, then bursts (age = s since the beam hit). Explosion time = at+hit+delay (S.bt = times that shake, one per .25 s, amplitude .3). */
function mark(c,x,age,seed,Rb,burn){const D=SK.delay,R=Rb||SK.R;c.save();c.translate(x,0);c.globalCompositeOperation='lighter';
 if(age<D){const u=age/D,pu=.5+.5*Math.sin(age*(14+30*u*u)),r=12+26*u*u+4*pu,al=Math.min(1,age*8)*(.6+.4*pu);
  c.globalAlpha=al*.55;c.drawImage(APO.B.halo,-r*2.2,-r*.55-3,r*4.4,r*1.1);
  c.globalAlpha=al;c.beginPath();c.ellipse(0,-2,r*.7,r*.7*FLAT,0,0,TAU);c.fillStyle='rgba(255,252,240,1)';c.fill();
  c.strokeStyle='rgba(255,246,200,'+(.9*al*u+.2)+')';c.lineWidth=2;c.beginPath();for(let k=0;k<7;k++){const an=hs(seed*3+k)*TAU,l=r*(.9+1.4*u*hs(k+seed));c.moveTo(Math.cos(an)*r*.3,-2+Math.sin(an)*r*.3*FLAT);c.lineTo(Math.cos(an)*l,-2+Math.sin(an)*l*FLAT)}c.stroke();
  c.beginPath();c.ellipse(0,-2,R*(1-u)+4,(R*(1-u)+4)*FLAT,0,0,TAU);c.globalAlpha=.25+.4*u;c.strokeStyle='rgba(255,240,190,1)';c.lineWidth=2;c.setLineDash([6,6]);c.stroke();c.setLineDash([])}
 else{const a=age-D,B=SK.burst;if(burn>0&&a>.12&&typeof FIRE!=='undefined'){const bt=burn,ba=cl((a-.12)/.3)*(a<bt?1:cl(1-(a-bt)/.6));if(ba>0){c.globalCompositeOperation='source-over';c.globalAlpha=ba;for(let i=0;i<5;i++){const an=i/5*TAU+hs(seed+i)*.7,d=R*(.2+.65*hs(i*2+seed));c.save();c.translate(Math.cos(an)*d,Math.sin(an)*d*FLAT);FIRE.flames(c,a*1.1+i,26,30+12*hs(i+seed),2);c.restore()}c.globalCompositeOperation='lighter';c.globalAlpha=ba*.35;c.drawImage(APO.B.halo,-R*1.05,-R*.28,R*2.1,R*.5);c.globalCompositeOperation='source-over'}}
  if(a<B){const u=a/B,fa=Math.max(0,1-a/.5),e=1-Math.pow(1-Math.min(1,a/.1),3),sw=e*(1+.18*Math.min(1,a/.5)),cool=Math.min(1,a/.45),al=1-u;const Bs=blobs();
  /* fireball: dome of billows, white-gold core cooling to orange */
  const Rx=R*.78,Hp=105*sw;
  for(let k=0;k<10;k++){const th=(.08+.84*hs(seed+k*1.3))*PI,rho=.3+.7*hs(k*2.9+seed),wob=1+.12*Math.sin(a*14+k*2),sz=(30+16*hs(k+5+seed))*(.5+.5*e)*wob*(1+.25*cool),bx=Math.cos(th)*rho*Rx*e,by=-Math.sin(th)*rho*Hp-sz*.15;
   c.globalAlpha=fa*.9*(1-cool*.55);c.drawImage(Bs.w,bx-sz,by-sz,sz*2,sz*2);c.globalAlpha=fa*(.15+.85*cool)*.9;c.drawImage(Bs.o,bx-sz,by-sz,sz*2,sz*2)}
  {const sz=48*(.4+.6*e);c.globalAlpha=Math.max(0,1-a/.25);c.drawImage(Bs.w,-sz*1.4,-sz*1.1-Hp*.25,sz*2.8,sz*2.2)}
  c.globalAlpha=Math.max(0,1-a/.14);c.drawImage(APO.B.halo,-R*1.5,-R*.6,R*3,R*.95);
  /* ring */
  const re=1-Math.pow(1-Math.min(1,a/.3),3);c.globalAlpha=al*.9;c.beginPath();c.ellipse(0,-2,R*re+8,(R*re+8)*FLAT,0,0,TAU);c.strokeStyle='rgba(255,248,215,1)';c.lineWidth=5*(1-u)+1;c.stroke();
  /* flung light */
  c.globalAlpha=al;for(let k=0;k<6;k++){const an=(hs(seed+k*2.3)-.5)*2.2,v=260+200*hs(k*3+seed),px=Math.sin(an)*v*a*.9,py=-Math.cos(an)*v*a+300*a*a;APO.star(c,px,py-4,9+7*hs(k+9),al,a*8+k)}
  /* soil chunks and embers in arcs */
  for(let k=0;k<12;k++){const an=(hs(seed*2+k*1.7)-.5)*2.4,v=240+280*hs(k*5+seed),px=Math.sin(an)*v*a*.85,py=-Math.cos(an)*v*a+640*a*a,soil=k<6,z=soil?7+5*hs(k+seed):4;c.globalAlpha=soil?Math.min(1,al*1.6):al;c.globalCompositeOperation=soil?'source-over':'lighter';c.fillStyle=soil?'rgb('+(70+hs(k)*30|0)+',48,30)':'rgb(255,'+(150+hs(k)*80|0)+',60)';c.fillRect(px-z/2,py-z/2,z,z*.8)}
  /* glowing dust puffs left behind */
  c.globalCompositeOperation='lighter';const dp=Math.max(0,Math.min(1,(a-.12)/.2))*(1-Math.max(0,(a-.3)/(B-.3)));for(let k=0;k<3;k++){const dx=(k-1)*R*.5+(hs(seed+k)-.5)*30,r=22+10*hs(k+seed);c.globalAlpha=dp*.5;c.drawImage(Bs.o,dx-r,-r*1.2-8-a*18,r*2,r*1.6)}
 }}
 c.restore()}
function pillar(c,x,age,i,t,cool){bakeAll();const L=T.pilRise+T.pilHold+T.pilFade;if(age<0||age>=L)return;const up=age<T.pilRise?1-Math.pow(1-age/T.pilRise,3):1,al=age<T.pilRise+T.pilHold?1:1-(age-T.pilRise-T.pilHold)/T.pilFade,w=(44+8*Math.sin(age*40+i))*(age<T.pilRise?.6+.4*up:1)*(1+.15*(1-al)),h=380*up,fl=.9+.1*Math.sin(age*60+i*3);
 c.save();c.translate(x,0);c.globalCompositeOperation='lighter';
 /* base flare and ring */
 c.globalAlpha=al*.8;c.drawImage(APO.B.halo,-70,-16,140,34);
 c.globalAlpha=al;c.beginPath();c.ellipse(0,-2,16+54*Math.min(1,age/.25),(16+54*Math.min(1,age/.25))*FLAT,0,0,TAU);c.strokeStyle='rgba(255,250,225,'+(.9*al)+')';c.lineWidth=3;c.stroke();
 const pc=cool?P.colC:P.col,pk=cool?P.coreC:P.core,ca=cool?.85:1;c.globalAlpha=al*fl*ca;c.drawImage(pc,-w*.75,-h,w*1.5,h);c.globalAlpha=al*fl*.95*ca;c.drawImage(pk,-w*.18,-h,w*.36,h);
 /* sparks climbing the beam */
 c.globalAlpha=al;for(let k=0;k<5;k++){const ph=(age*2.2+hs(i*5+k))%1;APO.star(c,(hs(k+i)-.5)*w*.7,-ph*h*.9,4+3*hs(k),(1-ph)*.9*al,age*6+k)}
 c.restore()}
/* sparkles lifting off the glowing tree while it charges */
function motes(c,t,tt,by,g){if(g<=.02)return;const cr=by-75*APO.B.gs;for(let i=0;i<14;i++){const ph=(tt*.9+hs(i*3.1))%1,an=hs(i*7.7)*TAU,r=60+hs(i*5.3)*110;APO.star(c,Math.cos(an)*r,cr+30+Math.sin(an)*r*.7-ph*70,6+7*hs(i),Math.sin(ph*PI)*g,t*2+i)}}
return{T,cracks,pillar,strike,mark,motes,SK,R_UP,heightAt,normalH,white:()=>{bakeAll();return WH.cv}}})();
const ELD=(()=>{const PI=Math.PI,TAU=PI*2,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)};
const hs=x=>{const v=Math.sin(x*12.9898+4.1)*43758.5453;return v-Math.floor(v)};
let SP=[],LOD=1;const T={dimEnd:1.8,hangEnd:2.5,fall:.26,crumble:.7,end:5.6,pairStep:.4,hover:2.5};
function bake(sprites){SP=sprites.filter(Boolean)}
/* a husk sprite at (x,y) (base of the trunk): dark smoky grey-violet, wide flat crown (x stretched 1.25), rim light from The Ketapang's side, dim ghost light in the cracks (no stars) */
function huskImg(c,sp,x,y,hgt,flip,rot,sy,glow,keep,t,lite,buryClip){const s=hgt/sp.h;c.save();c.translate(x,y);if(buryClip){c.beginPath();c.rect(-3000,-3000,6000,3000+buryClip);c.clip()}c.rotate(rot);c.scale(flip*s*1.22,s*sy);
 if(keep<1){c.beginPath();c.rect(-sp.w,-sp.oy-4+sp.h*(1-keep),sp.w*2,sp.h*keep+sp.h);c.clip()}
 c.drawImage(sp.dark,-sp.ox,-sp.oy);const li=Math.max(0,Math.min(1,lite==null?.25:lite));if(li>(LOD<1?.2:.01)){c.globalAlpha=li;c.drawImage(sp.lit,-sp.ox,-sp.oy)}
 if(glow>0&&sp.glints&&LOD>=1){c.globalCompositeOperation='lighter';for(const g of sp.glints){const a=(.25+.35*Math.max(0,Math.sin(t*g.sp*1.5+g.ph)))*glow,r=34;c.globalAlpha=a;c.drawImage(glintSp(),g.x-sp.ox-r,g.y-sp.oy-r,r*2,r*2)}}
 c.restore()}
let GL=null;const glintSp=()=>{if(GL)return GL;const cv=document.createElement('canvas');cv.width=cv.height=32;const g=cv.getContext('2d'),r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(190,180,255,.9)');r.addColorStop(1,'rgba(190,180,255,0)');g.fillStyle=r;g.fillRect(0,0,32,32);return GL=cv};
const lightOf=(x,y)=>Math.exp(-(x*x+(y+150)*(y+150))/(2*420*420));
function ringShadow(c,x,a,R){if(a<=.01)return;c.save();c.globalAlpha=a*.6;c.beginPath();c.ellipse(x,0,R,R*FLAT,0,0,TAU);c.fillStyle='rgba(0,0,0,.6)';c.fill();c.globalCompositeOperation='lighter';c.globalAlpha=a*.7;c.lineWidth=2;c.strokeStyle='rgba(190,180,255,.8)';c.beginPath();c.ellipse(x,0,R,R*FLAT,0,0,TAU);c.stroke();c.restore()}
let DU=null;const dustSp=()=>{if(DU)return DU;const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(170,170,182,.55)');r.addColorStop(.6,'rgba(150,150,165,.28)');r.addColorStop(1,'rgba(140,140,155,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return DU=cv};
let FL=null;const flashSp=()=>{if(FL)return FL;const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(225,215,255,.8)');r.addColorStop(.6,'rgba(170,150,255,.3)');r.addColorStop(1,'rgba(150,130,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return FL=cv};
function landFx(c,h,a,t,lod){lod=lod||1;const R=150*h.sc,k0=Math.min(1,a/.12);c.save();c.translate(h.x,0);
 /* 1. hard flash at the roots, very short, plus a burst of rays going up */
 if(a<.16){const f=1-a/.16;c.globalCompositeOperation='lighter';c.globalAlpha=f;const fr=170*h.sc*(.6+.5*(1-f));c.drawImage(flashSp(),-fr,-fr*.55,fr*2,fr*1.1);c.globalAlpha=f*.8;c.fillStyle='rgba(240,235,255,1)';for(let k=0;k<9;k++){const an=-PI/2+(k-4)*.2+(hs(k+h.seed)-.5)*.1,l=(150+120*hs(k*3+h.seed))*h.sc;c.beginPath();c.moveTo(Math.cos(an)*6-3,0);c.lineTo(Math.cos(an)*l,Math.sin(an)*l);c.lineTo(Math.cos(an)*6+3,0);c.fill()}}
 /* 2. thick cracks with violet light running outward */
 c.globalCompositeOperation='source-over';c.lineCap='round';c.lineJoin='round';const fa=Math.max(0,1-a/2.0);
 const cr=(fn)=>{c.beginPath();for(let k=0,NC=Math.round(11*lod);k<NC;k++){const an=(k/NC+.05*hs(h.seed+k))*TAU,l=(120+190*hs(k+h.seed))*k0*(.5+.5*Math.min(1,a/.3));let x=0,y=0;c.moveTo(0,0);for(let s2=1;s2<=6;s2++){const aa=an+(hs(k*5+s2)-.5)*.8;x+=Math.cos(aa)*l/6;y+=Math.sin(aa)*l/6*FLAT;c.lineTo(x,y)}}fn()};
 c.globalAlpha=fa;c.strokeStyle='rgba(8,6,12,.95)';c.lineWidth=9;cr(()=>c.stroke());
 c.globalCompositeOperation='lighter';c.globalAlpha=fa*.25;c.strokeStyle='rgba(150,120,255,1)';c.lineWidth=16;cr(()=>c.stroke());c.globalAlpha=fa*.9;c.strokeStyle='rgba(205,190,255,1)';c.lineWidth=3.2;cr(()=>c.stroke());
 /* 3. shockwave: thick bright ring, then a second faint one, and a low air-push band */
 const e=1-Math.pow(1-Math.min(1,a/.3),3),e2=1-Math.pow(1-Math.min(1,Math.max(0,a-.06)/.4),3);
 c.globalAlpha=Math.max(0,1-a/.45);c.lineWidth=14*(1-a/.45)+2;c.strokeStyle='rgb(235,228,255)';c.beginPath();c.ellipse(0,-2,R*1.5*e+6,(R*1.5*e+6)*FLAT,0,0,TAU);c.stroke();
 c.globalAlpha=Math.max(0,.6*(1-a/.6));c.lineWidth=5;c.strokeStyle='rgb(170,150,255)';c.beginPath();c.ellipse(0,-2,R*1.8*e2+6,(R*1.8*e2+6)*FLAT,0,0,TAU);c.stroke();
 /* 4. dust wall */
 c.globalCompositeOperation='source-over';
 for(let k=0,ND=Math.round(8*lod);k<ND;k++){const side=k%2?1:-1,d=(.25+.75*hs(k+h.seed)),x=side*R*1.3*e*d,rr=(38+24*hs(k*2+h.seed))*(.6+a*.9),y=-rr*.5-a*80*(.4+hs(k));c.globalAlpha=Math.max(0,1-a/1.3);c.drawImage(dustSp(),x-rr*2,y-rr*1.4,rr*4,rr*2.8)}
 /* 5. soil and rock erupting both sides, up to 2-3 humans high */
 for(let k=0,NK=Math.round(20*lod);k<NK;k++){const side=k%2?1:-1,an=side*(.12+.7*hs(h.seed+k*2.1)),v=430+360*hs(k*3+h.seed),px=Math.sin(an)*v*a*1.15,py=-Math.cos(an)*v*a+1500*a*a*.5;if(py>8)continue;const z=9+12*hs(k+h.seed),rock=k%3===0;c.save();c.translate(px,py);c.rotate(a*8*(hs(k)-.5)*3);c.globalAlpha=Math.max(0,1-a/1.2);c.fillStyle=rock?'rgb(112,108,124)':'rgb('+(70+hs(k)*28|0)+',50,38)';c.beginPath();if(rock){c.moveTo(-z*.5,z*.3);c.lineTo(-z*.2,-z*.5);c.lineTo(z*.45,-z*.35);c.lineTo(z*.5,z*.3);c.closePath()}else c.rect(-z/2,-z*.35,z,z*.7);c.fill();c.restore()}
 c.strokeStyle='rgb(96,80,66)';c.lineWidth=3;for(let k=0,NS=Math.round(10*lod);k<NS;k++){const an=(hs(h.seed+k*4.4)-.5)*2.4,v=400+360*hs(k*7+h.seed),px=Math.sin(an)*v*a,py=-Math.cos(an)*v*a+750*a*a;if(py>8)continue;const r=a*9*(hs(k+2)-.5)*4;c.globalAlpha=Math.max(0,1-a/1.0);c.beginPath();c.moveTo(px-Math.cos(r)*18,py-Math.sin(r)*18);c.lineTo(px+Math.cos(r)*18,py+Math.sin(r)*18);c.stroke()}
 c.restore()}
return{T,bake,huskImg,ringShadow,landFx,sprites:()=>SP}})();
/* P7: soft rotating rays + big gold halo behind the crown */
function rays(c,t,cy,a){c.save();c.globalCompositeOperation='lighter';c.translate(0,cy);c.rotate(t*.06);c.globalAlpha=a;const g=c.createRadialGradient(0,0,20,0,0,520);g.addColorStop(0,'rgba(255,230,140,.5)');g.addColorStop(1,'rgba(255,220,120,0)');c.fillStyle=g;
 for(let k=0;k<12;k++){c.save();c.rotate(k/12*TAU);c.beginPath();c.moveTo(0,0);c.lineTo(520,-34);c.lineTo(520,34);c.closePath();c.fill();c.restore()}c.restore()}
function halo7(c,t,cy,sp){const p=.5+.5*Math.sin(t*1.5);APO.glow(c,0,cy+10,430+30*p,.55,1);APO.glow(c,0,cy+10,300,.5,0);
 c.save();c.globalCompositeOperation='lighter';c.lineWidth=9;c.strokeStyle='rgba(255,222,120,'+(.5+.15*p)+')';c.beginPath();c.arc(0,cy-8,205,0,TAU);c.stroke();c.lineWidth=3;c.strokeStyle='rgba(255,250,225,.85)';c.beginPath();c.arc(0,cy-8,205,0,TAU);c.stroke();c.lineWidth=2;c.strokeStyle='rgba(255,236,170,.6)';c.beginPath();c.arc(0,cy-8,226+4*p,0,TAU);c.stroke();
 for(let k=0;k<6;k++){const a=t*.35+k/6*TAU;APO.star(c,Math.cos(a)*205,cy-8+Math.sin(a)*205,12+5*Math.sin(t*3+k),.75,t+k)}c.restore()}
/* ---------- on this player's screen ----------
   The host says where it is, how many sea almonds are ripe, and which rite it is in (see ascend()). The rest is worked out here from that. */
const HOLY=(()=>{const Z=GOD.Z,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)},hs=x=>{const v=Math.sin(x*12.9898+4.1)*43758.5453;return v-Math.floor(v)};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,all=new Map();let ready=false;
const piece=(img,q,w=q[2],h=q[3],x=0,y=0)=>{const c=document.createElement('canvas');c.width=w;c.height=h;drawFrame(c.getContext('2d'),img,q[0],q[1],q[2],q[3],x,y,q[2],q[3]);return c};
/* Once the sheet has loaded */
function wake(img){const T=ART.a_theket[0];APO.bake({tree:piece(img,T),ox:T[4],oy:T[5]-266*2*Z,dpr:2*Z,fruit:ART.k_fruit.map(q=>piece(img,q,77,124,38.5-q[4],62-q[5]))});
  ELD.bake(ART.k_husk.map(q=>{const dark=piece(img,q),lit=piece(img,q),g=lit.getContext('2d');g.globalCompositeOperation='source-atop';g.fillStyle='rgba(226,230,255,.5)';g.fillRect(0,0,q[2],q[3]);return{dark,lit,w:q[2],h:q[3],ox:q[4],oy:q[5]}}));ready=true}
/* Runs f with the origin on the ground at map spot x, y, in Rootbound's units */
const on=(x,y,f,z=1)=>{cx.save();cx.translate(x,y*K);cx.scale(Z*z,Z*z);f(cx);cx.restore()};
const of=o=>{let G=all.get(o.id);if(!G)all.set(o.id,G={c:rand(0,9),ripe:[],from:0,next:0,shots:[],imps:[],mus:[],beams:[],act:null,n:-1,x:null,vx:0,vy:0,a:1});return G};
const cropOf=o=>row(o).crop[o.l-1];
/* A sea almond leaves for map spot x, y */
function launch(o,x,y){if(!ready)return;if(duo?.kind===12&&duo.who.has(o.id))return bolt(o,x,y);const G=of(o),p=spotOf(o),z=size(o),k=G.next++%cropOf(o);APO.setN(cropOf(o));const s=APO.slot('ring',k,G.c),x0=p.x/Z+s.x*z,y0=p.y*K/Z+(APO.baseY(G.c)+s.y)*z,X=x/Z,Y=y*K/Z;
  G.mus.push({kind:k%3,x:x0,y:y0,age:0});G.shots.push({kind:k%3,age:0,x:x0,y:y0,x0,y0,cx:x0+(X-x0)*.3,cy:Math.min(y0,Y)-240,tx:X,ty:Y-26,gy:Y,ang:0,trail:[],R:row(o).blast/Z})}
function beam(o,x,y,ang){fray('Ketapang sky blast');of(o).beams.push({x,y,ang,t:of(o).c,R:row(o).slam.blast[o.l-1]/Z,burn:o.l>1?4:0})}
/* ---------- two together (see duet()) ----------
   Which joint rite is on and how old it is comes with the pair. Their circling is worked out here, because places sent a few times a second can't show it:
   it never gets faster on screen than SPIN's end, also when the game runs at a higher speed. */
let duo=null,boom=null,bolts=[];const last=new Map();
const duoU=()=>duo?cl((duo.age-DUET.meet)/DUET.on):0;
function pair(list,dt,v){const who=new Map();let q=null;for(const o of list){const f=spotOf(o).fx;if(f&&f[1]>10){who.set(o.id,f[3]);q=f}}
  if(boom&&(boom.age+=dt)>1.8)boom=null;for(const b of bolts)b.age+=dt;bolts=bolts.filter(b=>b.age<DUET.fly+.4);
  if(!q){if(duo){if(duo.kind===12&&duo.age>DUET.end-1.2&&list.length){boom={age:0,x:duo.x,y:duo.y};sound('Ketapang radiant slam',0,.9,1,true);sound('Ketapang elder lands',.12/v,.7,.94,true)}duo=null}return}
  if(duo?.n!==q[0]){duo={n:q[0],kind:q[1],age:q[2],turn:0,wave:0,x:W/2,y:H/2+60/K};bolts=[];if(q[2]<.6)sound('Ketapang gathers light',0,.7,1,true)}
  else{duo.age+=dt;if(Math.abs(duo.age-q[2])>.4)duo.age=q[2]}
  duo.who=who;const u=duoU(),real=dt/v;if(duo.age>=DUET.meet)duo.turn+=TAU*real*(calm?.12:Math.min(SPIN[1],v*(SPIN[0]+(SPIN[1]-SPIN[0])*u*u)));duo.wave+=real*(calm?120:240+620*u);
  for(const id of who.keys())last.set(id,seat(id))}
/* Where one of the pair is once they have met */
function seat(id){const s=duo.who.get(id)?-1:1,a=duo.kind===11?duo.turn:0,R=duo.kind===11?130-22*duoU():78;return[duo.x+Math.cos(a)*R*s,duo.y+Math.sin(a)*R*s]}
function where(o){const p=spotOf(o),A=all.get(o.id)?.act;if(duo?.who.has(o.id)&&duo.age>=DUET.meet){const[x,y]=seat(o.id);return{...p,x,y}}
  if(A?.home&&last.has(o.id)){const a=all.get(o.id).c-A.t,e=sm(a/GOD.glow),[x,y]=last.get(o.id);if(a<GOD.impact+.5)return{...p,x:x+(o.x-x)*e,y:y+(o.y-y)*e}}return p}
/* Is o one of those who are stronger while the pair circles? */
const lifts=o=>!!duo&&duo.kind===11&&duo.age>=DUET.meet&&!duo.who.has(o.id);
function bolt(o,x,y){if(bolts.length>110)bolts.shift();const p=where(o),z=size(o),X=p.x+rand(-50,50)*z,Y=p.y*K-150*z+rand(-34,34)*z;bolts.push({x0:X,y0:Y,x,y:y*K,cx:X+(x-X)*.45,cy:Math.min(Y,y*K)-60-rand(0,70),age:0});if(Math.random()<.4)fray('Ketapang fruit lands',.7,DUET.fly/(cur?.speed||1))}
/* On the ground: a carpet of sparkles that lights up in rings running outwards, or roots of light */
function carpet(box){const u=duoU(),in0=cl((duo.age-DUET.meet*.6)/1.4),c=cx,cy=duo.y*K;c.save();c.globalCompositeOperation='lighter';
  if(duo.kind===11){const far=Math.hypot(W/2,MAP.h/2/K)+80,gap=330,n=Math.min(700,Math.round(W*MAP.h/2900));
    for(let r=duo.wave%gap;r<far;r+=gap){const a=in0*(1-r/far)*(.2+.2*u);c.globalAlpha=a;c.strokeStyle='#ffe9a6';c.lineWidth=34;c.beginPath();c.ellipse(duo.x,cy,r,r*K,0,0,TAU);c.stroke();c.globalAlpha=a*1.6;c.strokeStyle='#fffdf0';c.lineWidth=3;c.stroke()}
    for(let i=0;i<n;i++){const x=hs(i*3.17)*W,y=hs(i*7.91+2)*MAP.h,dx=x-duo.x,dy=(y-cy)/K,d=Math.hypot(dx,dy)||1,k=(((duo.wave-d)%gap)+gap)%gap/gap,a=in0*(.12+.88*(1-k)**2.2),out=k*20,X=x+dx/d*out,Y=y+dy/d*out*K;
      if(X<box[0]||Y<box[1]||X>box[0]+box[2]||Y>box[1]+box[3])continue;const s=(6+11*hs(i*1.7))*(.7+.8*(1-k))*(1+.35*u);c.globalAlpha=a*(.75+.25*Math.sin(duo.age*5+i));c.drawImage(i%3?APO.B.star:APO.B.haloGold,X-s,Y-s,s*2,s*2)}
    c.globalCompositeOperation='source-over';c.globalAlpha=in0*(.4+.25*u);const g=170+150*u;c.drawImage(APO.B.haloGold,duo.x-g,cy-g*K,g*2,g*2*K)}
  else{const g=(200+420*u)*in0;c.globalCompositeOperation='source-over';c.globalAlpha=in0*(.5+.35*u);c.drawImage(APO.B.haloGold,duo.x-g,cy-g*K,g*2,g*2*K);c.globalCompositeOperation='lighter';c.lineCap='round';
    for(let i=0;i<18;i++){const a=i/18*TAU+hs(i)*.3,l=(70+hs(i+5)*60+230*u)*in0;c.beginPath();let x=duo.x,y=cy;c.moveTo(x,y);for(let j=1;j<=5;j++){const b=a+(hs(i*5+j)-.5)*.26;c.lineTo(duo.x+Math.cos(b)*l*j/5,cy+Math.sin(b)*l*j/5*K)}c.globalAlpha=in0*(.3+.35*u);c.strokeStyle='#ffd76a';c.lineWidth=9;c.stroke();c.globalAlpha=in0*(.7+.3*Math.sin(duo.age*4+i));c.strokeStyle='#fffbe6';c.lineWidth=2.4;c.stroke()}}
  c.restore()}
/* The streaks two circling stars leave behind them. front: the half nearer to us */
function streaks(front){const u=duoU(),R=130-22*u,len=.5+2.1*u,c=cx;c.save();c.globalCompositeOperation='lighter';
  for(const s of[0,Math.PI])for(const[h,w]of[[205,30],[130,16],[70,8]])for(let i=0;i<14;i++){const a=duo.turn+s-len*i/14,b=a-len/14;if(Math.sin(a)>0!==front)continue;c.globalAlpha=(1-i/14)**1.5*(.12+.26*u);c.strokeStyle=h===130?'#fffbe6':'#ffdf85';c.lineWidth=w*(1-i/16)*(.6+.6*u);
      c.beginPath();c.moveTo(duo.x+Math.cos(a)*R,(duo.y+Math.sin(a)*R)*K-h);c.lineTo(duo.x+Math.cos(b)*R,(duo.y+Math.sin(b)*R)*K-h);c.stroke()}c.restore()}
/* Over everybody: light that grows, the bolts of a volley, and the explosion at the end */
function blaze(box){const c=cx;c.save();c.globalCompositeOperation='lighter';
  if(duo&&duo.age>=DUET.meet){const u=duoU(),r=(duo.kind===12?260+560*u:220+200*u),y=duo.y*K-150;c.globalCompositeOperation='source-over';c.globalAlpha=(duo.kind===12?.1+.42*u*u:.06+.2*u)*(calm?.5:1);c.drawImage(APO.B.haloGold,duo.x-r,y-r,r*2,r*2);c.globalCompositeOperation='lighter';
    if(duo.kind===12){c.save();c.translate(duo.x,y);c.scale(.6+.9*u,.6+.9*u);rays(c,duo.age*(2+5*u),0,.1+.32*u);c.restore()}}
  c.lineCap='round';for(const b of bolts){const f=b.age/DUET.fly;
    if(f<1){const pt=f=>{const e=f*f*(1.6-.6*f),q=1-e;return[q*q*b.x0+2*q*e*b.cx+e*e*b.x,q*q*b.y0+2*q*e*b.cy+e*e*b.y]},h=pt(f),m=pt(Math.max(0,f-.1)),t=pt(Math.max(0,f-.22));c.beginPath();c.moveTo(...t);c.lineTo(...m);c.lineTo(...h);c.globalAlpha=.45;c.strokeStyle='#ffd35c';c.lineWidth=11;c.stroke();c.globalAlpha=.95;c.strokeStyle='#fffdf0';c.lineWidth=4;c.stroke();c.drawImage(APO.B.star,h[0]-17,h[1]-17,34,34)}
    else{const k=(b.age-DUET.fly)/.4,r=DUET.blast*(.35+.65*Math.sqrt(k));c.globalAlpha=(1-k)*.75;c.drawImage(APO.B.haloGold,b.x-r*1.2,b.y-r*1.2*K,r*2.4,r*2.4*K);c.globalAlpha=1-k;c.strokeStyle='#fff3c0';c.lineWidth=4*(1-k)+1;c.beginPath();c.ellipse(b.x,b.y,r,r*K,0,0,TAU);c.stroke();const s=30*(1-k);c.drawImage(APO.B.star,b.x-s,b.y-8-s,s*2,s*2)}}
  if(boom){const a=boom.age,y=boom.y*K,k=cl(a/1.8);c.globalCompositeOperation='source-over';c.globalAlpha=(calm?.2:.55)*cl(a/.12)*(1-sm((a-.12)/1));c.fillStyle='#fff0bd';c.fillRect(...box);c.globalCompositeOperation='lighter';
    for(let i=0;i<3;i++){const q=cl((a-i*.14)/1.3);if(!q)continue;const r=(1-(1-q)**2)*1500;c.globalAlpha=(1-q)*.9;c.strokeStyle=i%2?'#fffdf0':'#ffd35c';c.lineWidth=60*(1-q)+4;c.beginPath();c.ellipse(boom.x,y,r,r*K,0,0,TAU);c.stroke()}
    const r=300+500*Math.sqrt(k);c.globalAlpha=.8*(1-k)**2;c.drawImage(APO.B.halo,boom.x-r,y-100-r,r*2,r*2)}
  c.restore()}
/* Moves everything on by dt seconds of game time */
function tick(o,p,dt){const G=of(o);G.c+=dt;const c=G.c,n=p.pose|0;
  while(G.ripe.length<n){if(G.next){G.next=0;G.from=0}G.ripe.push(c)}while(G.ripe.length>n){G.ripe.shift();G.from++}if(!n&&!G.next)G.from=0;
  /* The fruit trails behind the tree when it moves */
  if(G.x===null||Math.abs(p.x-G.x)>300){G.x=p.x;G.y=p.y}G.vx+=((p.x-G.x)*14-G.vx*5.5)*dt;G.x+=G.vx*dt;G.vy+=((p.y-G.y)*14-G.vy*5.5)*dt;G.y+=G.vy*dt;
  for(const m of G.mus)m.age+=dt;G.mus=G.mus.filter(m=>m.age<.25);for(const i of G.imps)i.age+=dt;G.imps=G.imps.filter(i=>i.age<.9);
  for(const s of G.shots){s.age+=dt;const f=Math.min(1,s.age/GOD.fly),u=1-f;s.x=u*u*s.x0+2*u*f*s.cx+f*f*s.tx;s.y=u*u*s.y0+2*u*f*s.cy+f*f*s.ty;s.ang=Math.atan2(2*u*(s.cy-s.y0)+2*f*(s.ty-s.cy),2*u*(s.cx-s.x0)+2*f*(s.tx-s.cx));
    s.trail.unshift({x:s.x,y:s.y});if(s.trail.length>18)s.trail.pop();if(f===1){s.done=1;fray('Ketapang fruit lands');G.imps.push({kind:s.kind,x:s.tx,y:s.ty,gy:s.gy,R:s.R,age:0})}}G.shots=G.shots.filter(s=>!s.done);
  G.beams=G.beams.filter(b=>c-b.t<SLAM.SK.L+b.burn);
  const q=p.fx;if(q&&q[0]!==G.n){const[id,kind,age,d]=q,P=row(o);G.n=id;if(kind>3){G.act=null;return}const home=kind===3,[x,y]=home?[o.x,o.y]:at(d);G.act={kind,home,R:home?DUET.r:row(o).slam.r,t:c-age,x,y,l:o.l,on:-1};
      if(kind!==2){G.act.p=pillars(P,o.l,d);G.act.end=Math.max(...G.act.p.map(a=>a.t))+3;const by=-(SLAM.heightAt(0,SLAM.normalH(c))+SLAM.R_UP);G.act.f=Array.from({length:12},(_,i)=>({a:by,v:0,om:2.2*(.86+.28*hs(i*3.7+1)),ze:.52+.2*hs(i*5.1),ph:hs(i*9.3)*7}))}
      else{G.act.h=husks(P,o.l,d);G.act.end=6.6}toll(kind,age,(G.act.h||[]).map(h=>h.land))}
    else if(q&&G.act&&Math.abs(c-G.act.t-q[2])>.4)G.act.t=c-q[2];
  const A=G.act;if(A){const a=c-A.t;if(a>A.end||a<-1)G.act=null;
    else if(A.f){const by=-(SLAM.heightAt(a,SLAM.normalH(c))+SLAM.R_UP),m=Math.ceil(dt/.008)||1,h=dt/m;for(const f of A.f)for(let i=0;i<m;i++){f.v+=(f.om*f.om*(by-f.a)-2*f.ze*f.om*f.v)*h;f.a+=f.v*h}}}}
const whole=(c,i)=>{const B=APO.B;c.drawImage(i,-B.ox/B.dpr,-B.oy/B.dpr,i.width/B.dpr,i.height/B.dpr)};
const dimAt=a=>a<1.8?sm(a/1.8):a<4.5?1:1-sm((a-4.5)/1.1);
/* On the ground, under everybody */
function ground(list,box){if(duo)carpet(box);let dim=0;for(const o of list){const A=of(o).act;if(A&&A.h)dim=Math.max(dim,dimAt(of(o).c-A.t))}
  if(dim>.01){cx.fillStyle='rgba(10,12,30,'+.5*dim+')';cx.fillRect(...box)}
  for(const o of list){const G=of(o),p=where(o),A=G.act,a=A?G.c-A.t:0;on(p.x,p.y,c=>{c.globalAlpha=.75;c.scale(1,FLAT*2);c.drawImage(APO.B.shadow,-120,-60,240,120)},size(o));
    if(A&&A.p){const ia=a-SLAM.T.impact,R=A.R/Z;on(A.x,A.y,c=>{
      if(ia<0){const u=sm(a/SLAM.T.glow);c.globalAlpha=.25+.55*u;c.beginPath();c.ellipse(0,0,R*(.35+.65*u),R*(.35+.65*u)*FLAT,0,0,TAU);c.strokeStyle='rgb(255,252,225)';c.lineWidth=3+3*u;c.setLineDash([14,10]);c.lineDashOffset=-G.c*30;c.stroke();c.setLineDash([]);
        c.beginPath();c.ellipse(0,0,R*u*.97,R*u*.97*FLAT,0,0,TAU);c.fillStyle='rgba(255,240,190,'+(.1+.12*u)+')';c.fill()}
      else SLAM.cracks(c,ia,R)})}
    if(A&&A.h)for(const h of A.h){const ring=a<2?0:cl((a-2-h.i*.04)/.4)*(a<h.land?.9:0);if(ring)on(h.x,h.y,c=>ELD.ringShadow(c,0,ring*(A.h.length>20?.55:.8),row(o).fall.r/Z));
      if(a>=h.rise&&a<h.land+.4)on(h.x,h.y,c=>{c.globalCompositeOperation='lighter';c.globalAlpha=.5*cl((a-h.rise)/.3)*(a<h.land?1:1-cl((a-h.land)/.4));c.strokeStyle='rgba(190,180,255,.8)';c.lineWidth=3;c.beginPath();for(let k=0;k<5;k++){const an=(k/5+.1*hs(h.i*7+k))*TAU,l=40+50*hs(k+h.i*7);c.moveTo(Math.cos(an)*8,Math.sin(an)*5);c.lineTo(Math.cos(an)*l,Math.sin(an)*l*FLAT)}c.stroke()})}}}
/* One husk: it climbs out of the ground, hangs there, falls root first and crumbles */
function husk(h,a,c0,n){if(a<h.rise)return;const S=ELD.sprites(),sp=S[h.i%S.length],hg=350*h.z,flip=h.flip,few=n>24?.6:1;on(h.x,h.y,c=>{
  if(a<h.fall){const up=sm((a-h.rise)/.7),lift=sm((a-(h.fall-.55))/.55)*130,y=-h.hang*up-lift+8*Math.sin(c0*1.1+h.i);if(up<1){c.beginPath();c.rect(-3000,-3000,6000,3000);c.clip()}
    ELD.huskImg(c,sp,0,y,hg,flip,h.tilt*sm((a-1.2)/.8)+.07*Math.sin(c0*1.3+h.i*1.7),1,0,1,c0,.35)}
  else if(a<h.land){const u=(a-h.fall)/(h.land-h.fall),e=u*u;ELD.huskImg(c,sp,0,-(h.hang+130)*(1-e)+18*e,hg,flip,h.tilt*(1-sm(u*1.5)),1,0,1,c0,.4)}
  else{const b=a-h.land;if(b<.75){const k=cl(b/.7);ELD.huskImg(c,sp,0,18,hg,flip,0,b<.1?1-.07*Math.sin(b/.1*Math.PI):1,0,1-sm(k),c0,.4,12)}
    if(b<1.7)ELD.landFx(c,{x:0,sc:h.z,seed:h.i*7+3},b,c0,few)}})}
function tree(o,p){const G=of(o),z=size(o),A=G.act,c0=G.c,J=duo?.who.has(o.id)?duo:null,ju=J?duoU():0,a=A&&A.p&&!J?c0-A.t:99,slam=a<SLAM.T.rise1+1.2,N=cropOf(o),fl=G.ripe.map((b,i)=>({kind:(G.from+i)%3,slot:(G.from+i)%N,age:c0-b}));APO.setN(N);APO.FADE(slam?1:G.a);
  on(p.x,p.y,c=>{const by=slam?-(SLAM.heightAt(a,SLAM.normalH(c0))+SLAM.R_UP):APO.baseY(c0),cr=-75*2.28;
    if(o.l>1){c.save();c.translate(0,by);if(o.l>2){rays(c,c0,cr+10,(.16+.04*Math.sin(c0*1.3))*G.a);halo7(c,c0,cr,1)}else APO.glow(c,0,cr+10,360,.45+.1*Math.sin(c0*1.6),1);c.restore()}
    const lit=()=>{if(o.l>1){c.save();c.translate(0,by);c.globalCompositeOperation='lighter';c.globalAlpha=(o.l>2?.3:.2)*(.85+.15*Math.sin(c0*2))*G.a;whole(c,APO.B.tree);c.restore()}};
    if(!slam){APO.setOff(cl((p.x-G.x)/-Z,-140,140),cl((p.y-G.y)*K/-Z,-60,60));c.globalAlpha=G.a;if(!J){APO.draw(c,c0,{fruits:fl,aura:.8});lit();APO.setOff(0,0);return}
    /* Together: lit from within, more and more. For the volleys it comes down until its roots are in the ground. */
    const root=J.kind===12?sm((J.age-DUET.meet+.7)/.9):0,h=170-240*root,b0=14*(1-root),y0=-(h+SLAM.R_UP+(Math.sin(c0*TAU/3.5)*.5+.5)*b0),g=.06+.3*ju;c.save();c.translate(0,y0);APO.glow(c,0,cr,340+160*ju,.3+.4*ju,1);c.restore();
    APO.setOff(0,0);APO.draw(c,c0,{hover:h,bob:b0,fruits:fl,aura:1});c.save();c.translate(0,y0);c.globalCompositeOperation='lighter';c.globalAlpha=g*(calm?.6:1);whole(c,SLAM.white());c.globalAlpha=.06+.2*ju;c.drawImage(APO.B.halo,-300,cr-300,600,600);c.restore();return}
    /* Radiant Slam: the fruit hangs back on springs while the tree dives */
    const g=a<SLAM.T.glow?sm(a/SLAM.T.glow):a<SLAM.T.impact?1:1-sm((a-SLAM.T.impact)/.9),pos=fl.map(f=>{const st=A.f[f.slot%12],s=APO.slot('ring',f.slot,c0),L=cl(Math.abs(st.a-by)/110);return{f,s,st,x:s.x*(1+.25*L)+Math.sin(c0*1.7+st.ph)*6*L,y:st.a+s.y+Math.sin(c0*2.3+st.ph)*4*L}});
    const fruit=q=>APO.fruit(c,q.f.kind,q.x,q.y,74*q.s.s*(q.s.front?1:.82),c0*1.4+q.f.slot+q.st.v*.002,c0,q.f.age);
    for(const q of pos)if(!q.s.front)fruit(q);
    APO.draw(c,c0,{hover:-by-SLAM.R_UP,bob:0,aura:.8});lit();c.save();c.translate(0,by);c.globalAlpha=cl(g*.72);whole(c,SLAM.white());c.globalCompositeOperation='lighter';c.globalAlpha=cl(g*.55);c.drawImage(APO.B.halo,-300,cr-270,600,600);c.restore();
    SLAM.motes(c,c0,a,by,g);for(const q of pos)if(q.s.front)fruit(q);
    const ia=a-SLAM.T.impact;if(ia>=0&&ia<.35){const k=ia/.35;c.globalCompositeOperation='lighter';c.globalAlpha=(1-k)*(1-k)*.8;c.drawImage(APO.B.halo,-420,-420*FLAT,840,840*FLAT)}},z);APO.FADE(1)}
/* Above everybody, the furthest first */
function over(list,v){const L=[];for(const o of list){const G=of(o),p=where(o),A=G.act,c0=G.c,a=A?c0-A.t:0;
    const top=p.y*K-300*size(o),hid=!duo?.who.has(o.id)&&v.en.some(e=>Math.abs(e.x-p.x)<95*size(o)&&e.y>top&&e.y<p.y*K-60);G.a+=((hid?.55:1)-G.a)*.1;
    L.push([p.y+.5,()=>tree(o,p)]);
    if(A&&A.p){for(const q of A.p){const age=a-q.t;if(age>=0&&age<.55)L.push([q.y,()=>on(q.x,q.y,c=>SLAM.pillar(c,0,age,q.i,c0),q.weak?.8:1)])}
      const ia=a-SLAM.T.impact;if(ia>=0&&ia<.9)L.push([A.y-1,()=>on(A.x,A.y,c=>APO.blast(c,1,0,-26,0,A.R/Z,ia))]);
      if(ia>.25&&ia<3.3)for(let i=0;i<9;i++){const an=i/9*TAU+hs(i)*.5,d=A.R*(.35+.55*hs(i+3)),x=A.x+Math.cos(an)*d,y=A.y+Math.sin(an)*d;L.push([y,()=>on(x,y,c=>{c.globalAlpha=cl((ia-.25)/.4)*(ia<2.4?1:cl(1-(ia-2.4)/.9));FIRE.flames(c,c0+i,26,38+14*hs(i),2)})])}}
    if(A&&A.h)for(const h of A.h)L.push([h.y,()=>husk(h,a,c0,A.h.length)]);
    for(const b of G.beams){const age=c0-b.t;L.push([b.y,()=>on(b.x,b.y,c=>{if(age>=SLAM.SK.hit)SLAM.mark(c,0,age-SLAM.SK.hit,b.t,b.R,b.burn);if(age<SLAM.SK.bL)SLAM.strike(c,0,age,b.t,b.ang)})])}}
  if(duo?.kind===11&&duo.age>=DUET.meet){L.push([duo.y-140,()=>streaks(false)],[duo.y+140,()=>streaks(true)])}
  L.sort((a,b)=>a[0]-b[0]);for(const l of L)l[1]();blaze([-ox/sc-20,-oy/sc-20,vw/sc+40,vh/sc+40]);
  for(const o of list){const G=of(o);on(0,0,c=>{for(const m of G.mus)APO.muzzle(c,m.kind,m.x,m.y,m.age);for(const i of G.imps)APO.blast(c,i.kind,i.x,i.y,i.gy,i.R,i.age);for(const s of G.shots)APO.shot(c,s.kind,s.x,s.y,s.ang,G.c,s.trail,'comet')})}}
/* How far the picture jumps right now, in map units: on the slam, on each beam's burst and on each husk */
function shake(list){if(calm)return 0;let m=boom&&boom.age<.6?11*(1-boom.age/.6):0;for(const o of list){const G=of(o),A=G.act,a=A?G.c-A.t:0,hit=(at,len,k)=>{const u=a-at;if(u>=0&&u<len)m=Math.max(m,k*(1-u/len))};if(A&&A.p)hit(SLAM.T.impact,A.home?.45:.25,A.home?11:7);if(A&&A.h)for(const h of A.h)hit(h.land,.15,2.5);
    for(const b of G.beams){const u=G.c-b.t-SLAM.SK.hit-SLAM.SK.delay;if(u>=0&&u<.1)m=Math.max(m,2*(1-u/.1))}}return m*(Math.floor(now()/33)%2?1:-1)}
/* Its home: a ring of light in the ground with three sea almonds taking root */
function home(x,y,r,t){on(x,y,c=>{c.globalCompositeOperation='lighter';c.globalAlpha=.6+.15*Math.sin(t/700);c.save();c.scale(1,FLAT);c.drawImage(APO.B.haloGold,-r*3,-r*3,r*6,r*6);c.restore();c.lineWidth=3;c.strokeStyle='rgba(255,246,210,.9)';c.beginPath();c.ellipse(0,0,r*1.5,r*1.5*FLAT,0,0,TAU);c.stroke();
    c.globalCompositeOperation='source-over';c.globalAlpha=1;for(let i=0;i<3;i++){const a=t/4000+i*TAU/3,f=APO.B.fruit[i];c.drawImage(f,Math.cos(a)*r*1.5-15,Math.sin(a)*r*1.5*FLAT-28,30,48)}})}
return{wake,tick,pair,lifts,ground,over,shake,home,launch,beam,clean(T){for(const id of all.keys())if(!T.has(id)){all.delete(id);last.delete(id)}},get duo(){return duo},get boom(){return boom},get bolts(){return bolts},get ready(){return ready}}})();
