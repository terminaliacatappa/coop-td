/* Rootbound's own sounds for its Seed Pods and The Ketapang. The notes are its code as it is there.
   POD(audio, where to, name, when) */
const POD=(()=>{let AC,sbus,nbW=null,nbM=null;let waves={};const hz=m=>440*Math.pow(2,(m-69)/12);
function ensure(){if(!nbW){const mk=(len,hold,metal)=>{const b=AC.createBuffer(1,len,AC.sampleRate),d=b.getChannelData(0);let seq=null;if(metal){seq=[];for(let k=0;k<93;k++)seq.push(Math.random()<.5?1:-1)}let v=1;for(let n=0;n<len;n++){if(n%hold===0)v=metal?seq[Math.floor(n/hold)%93]:(Math.random()<.5?1:-1);d[n]=v}return b};const h=Math.max(1,Math.round(AC.sampleRate/12000));nbW=mk(AC.sampleRate*2,h,false);nbM=mk(AC.sampleRate*2,h,true)}}
function pw(d){if(waves[d])return waves[d];const N=48,re=new Float32Array(N),im=new Float32Array(N);for(let n=1;n<N;n++){const k=2/(n*Math.PI);re[n]=k*Math.sin(n*Math.PI*d)*Math.cos(n*Math.PI*d);im[n]=k*Math.sin(n*Math.PI*d)**2}return waves[d]=AC.createPeriodicWave(re,im)}
const q16=x=>Math.round(x*15)/15;
/* chip voice: duty (.125/.25/.5 or 'tri'), start freq, time, duration, volume, end freq. Pitch and volume change in 1/60 s steps like old consoles. dec=false holds volume. */
function P(d,f,t,dur,v=.12,f2=null,dec=true){const o=AC.createOscillator(),g=AC.createGain();if(d==='tri')o.type='triangle';else o.setPeriodicWave(pw(d));const n=Math.max(1,Math.round(dur*60));
 for(let i=0;i<n;i++){const k=i/n,tt=t+i/60;if(f2)o.frequency.setValueAtTime(f*Math.pow(f2/f,k),tt);else if(i===0)o.frequency.setValueAtTime(f,tt);g.gain.setValueAtTime(d==='tri'?v:Math.max(.0001,q16(v*(dec?Math.pow(1-k,1.4):1))),tt)}
 g.gain.setValueAtTime(0,t+dur);o.connect(g);g.connect(sbus);o.start(t);o.stop(t+dur+.02)}
/* chip noise: rate = playback speed (higher is hissier), r2 slides it, metal = short repeating pattern */
function N(t,dur,v=.1,r=1,r2=null,metal=false,lp=0){const s=AC.createBufferSource(),g=AC.createGain();s.buffer=metal?nbM:nbW;s.loop=true;const n=Math.max(1,Math.round(dur*60));
 for(let i=0;i<n;i++){const k=i/n,tt=t+i/60;s.playbackRate.setValueAtTime(r2?r*Math.pow(r2/r,k):r,tt);g.gain.setValueAtTime(Math.max(.0001,q16(v*Math.pow(1-k,1.6))),tt)}g.gain.setValueAtTime(0,t+dur);if(lp){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;s.connect(f);f.connect(g)}else s.connect(g);g.connect(sbus);s.start(t,Math.random()*.5);s.stop(t+dur+.02)}
const arp=(notes,t,step,d,len,v)=>notes.forEach((m,i)=>P(d,hz(m),t+i*step,len,v));
/* soft god voices (Ketapang, Regent): smooth envelopes, low pitches, low-passed noise. Nothing above about 900 Hz. */
function V(type,f,f2,t,at,dur,v,lp,ph){if(type==='sine'&&f<110&&!ph){V('tri',f*2,f2?f2*2:0,t,at,dur,v*.5,lp,1);V('sine',f*3,f2?f2*3:0,t,at,dur,v*.28,lp,1)}const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 if(lp){const b=AC.createBiquadFilter();b.type='lowpass';b.frequency.value=lp;o.connect(b);b.connect(g)}else o.connect(g);g.connect(sbus);o.start(t);o.stop(t+dur+.03)}
function Z(t,at,dur,v,lp,lp2){const s=AC.createBufferSource(),g=AC.createGain(),b=AC.createBiquadFilter();s.buffer=nbW;s.loop=true;b.type='lowpass';b.frequency.setValueAtTime(lp,t);if(lp2)b.frequency.exponentialRampToValueAtTime(lp2,t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(b);b.connect(g);g.connect(sbus);s.start(t,Math.random()*.5);s.stop(t+dur+.03)}
/* the soft low "fwump": a sine drops, a puff of low noise */
function fwump(t,v,f=96,len=.32){V('sine',f*1.3,f*.38,t,.006,len,v,420);Z(t,.004,len*.45,v*1.1,260,140)}
/* gong: slow low partials with a little beating */
function gong(t,f,dur,v){for(const [m,a,d] of [[1,1,1],[2.01,.35,.7],[2.97,.16,.45]])V('sine',f*m,0,t,.03,dur*d,v*a,700);V('sine',f*1.011,0,t,.04,dur*.9,v*.5,500)}
/* soft low metal-bar note */
function bell(m,t,v,dur=1.3){const f=hz(m);V('sine',f,0,t,.005,dur,v,1400);V('sine',f*2.76,0,t,.004,dur*.35,v*.16,1500)}
const KPEN=[50,53,55,57,60];
/* Ketapang: gamelan gongs. slow bloom, beating pairs, soft echoes, rounded (not punchy) low thumps */
function soft(t,v,f=90,len=.5){V('sine',f*1.1,f*.55,t,.045,len,v,360)}
function gam(t,f,dur,v,at=.06){for(const [m,a,d] of [[1,1,1],[1.007,.7,.95],[2,.3,.6],[2.68,.18,.45],[3.97,.06,.3]])V('sine',f*m,0,t,at,dur*d,v*a,900)}
function gamE(t,f,dur,v,at){gam(t,f,dur,v,at);gam(t+.42,f,dur*.8,v*.3,.08);gam(t+.9,f,dur*.6,v*.12,.1)}
const LIB={'Pod shake':t=>{for(let i=0;i<6;i++){N(t+i*.07,.05,.1,2+(i%2)*2,null,true);P(.5,180+(i%2)*40,t+i*.07,.05,.07)}},
'Rare reveal':t=>{arp([76,83],t,.1,.5,.22,.09);P('tri',hz(76),t,.4,.1)},
'Epic reveal':t=>{arp([72,76,79,84],t,.09,.25,.28,.09);N(t+.3,.3,.04,6,6);P('tri',hz(60),t+.3,.5,.14)},
'Mythic reveal':t=>{arp([60,64,67,72,76,79,84,88],t,.075,.25,.28,.09);for(const m of[72,76,79,84])P('tri',hz(m),t+.62,1.1,.1,null,false);P(.125,hz(96),t+.62,1,.06);N(t+.6,.8,.04,6,6,true)},
'New plant fanfare':t=>{for(const [o,m,d] of[[0,72,.1],[.12,72,.1],[.24,72,.1],[.36,76,.16],[.54,79,.7]]){P(.25,hz(m),t+o,d,.1,null,false);P('tri',hz(m-12),t+o,d,.12,null,false)}},
'Ketapang gathers light':t=>{gam(t,hz(38),2.2,.3,.5);gam(t+.35,hz(45),1.8,.2,.4);V('tri',hz(50),hz(57),t+.1,.6,1.05,.06,500);bell(50,t+.3,.08,1.4);bell(57,t+.65,.07,1.2)},
'Ketapang radiant slam':t=>{soft(t,.5,78,.8);gamE(t,hz(38),3.4,.5,.03);gamE(t+.14,hz(45),2.4,.3,.05);gamE(t+.3,hz(50),2,.2,.06);bell(57,t+.45,.1,1.8)},
'Ketapang sky blast':t=>{soft(t,.22,80,.6);gamE(t,hz([43,45,48][Math.floor(Math.random()*3)]),1.7,.22,.07)},
'Ketapang fruit lands':t=>{const m=[50,53,55,57][Math.floor(Math.random()*4)];gam(t,hz(m),.7,.1,.03)},
'Ketapang elder lands':t=>{soft(t,.35,66,.6);gamE(t,hz(36),3,.36,.04)}},GAIN={"Pod shake": 0.51, "Rare reveal": 0.6, "Epic reveal": 0.7, "Mythic reveal": 0.51, "New plant fanfare": 0.52, "Ketapang gathers light": 1, "Ketapang radiant slam": 1, "Ketapang sky blast": 1, "Ketapang fruit lands": 1, "Ketapang elder lands": 1};
return(ctx,out,n,at)=>{if(AC!==ctx)waves={};AC=ctx;ensure();sbus=AC.createGain();sbus.gain.value=GAIN[n]*.56;sbus.connect(out);LIB[n](at)}})();
