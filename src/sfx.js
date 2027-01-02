/* Sound effects, each a few layers that are worked out on the player's own device, so they add nothing to load.
   A layer: [voice, start Hz, end Hz, seconds, loudness, delay, extras]
   voices  s sine, t triangle, q square, p thin pulse, z buzz, n noise (Hz is how coarse it is), v a throat: a buzz through a mouth that changes shape
   extras  fall: how fast it dies away. in: seconds to swell up. wob: [Hz, share] vibrato. trem: Hz, on and off. mid: a pitch passed halfway.
           m: the mouth for v, [[first resonance, from and to], [second]]
   SFX     what a unit's attack sounds like, by picture name, then the game itself, then Lures
   CALLS   what an animal says now and then while it's on the map. Its attack has to sound like something else, so attacks have no voices */
const OW=[[500,900],[1500,1100]],MEW=[[700,1100],[2100,1300]],OOK=[[380,480],[900,800]],ROAR=[[420,650],[1100,900]],HONK=[[650,520],[1400,1200]];
const rep=(n,gap,f)=>Array.from({length:n},(_,i)=>f(i,i*gap)).flat();
const SFX={
  bellPass:[['s',2140,2100,.61,.65,0,{fall:6}],['s',3210,3160,.42,.3,.01,{fall:8}],['s',2100,2080,.57,.43,.19,{fall:6}]],
  cicadas:[['n',6200,5900,1.8,.28,0,{in:.45,trem:45,fall:.95}],['s',4150,4190,1.6,.1,.1,{in:.4,trem:49,fall:1.1}]],
  surf:[['n',830,240,3.6,.8,0,{in:1.1,fall:.55}],['n',3500,650,2.2,.35,.75,{in:.55,fall:1}]],
  brook:[['n',1200,840,3,.3,0,{in:.55,fall:.7}],...rep(7,.22,i=>[['s',440+i%3*110,850+i*72,.14,.12,.4+i*.22]])],
  reedbird:[['s',1950,3510,.21,.6,0,{mid:2870}],['s',3210,2050,.19,.55,.26]],
  gull:[['t',780,570,.62,.5,0,{mid:1510,wob:[8,.045]}],['s',1580,1190,.5,.14,.04,{mid:2900}]],
  whistle:[['s',1380,1980,.18,.55],['n',8800,1700,.09,.45,.22],['n',6000,1400,.09,.42,.44]],
  works:[['t',1110,860,.15,.5],['n',900,150,.16,.45,.17],['q',670,680,.13,.25,.35]],
  t_tembusu:rep(3,.07,(i,a)=>[['s',4200-i*300,5400,.05,.3,a],['n',9000,5000,.05,.25,a+.02]]),
  t_rambutan:rep(3,.055,(i,a)=>[['q',523*[1,1.26,1.5][i],300,.06,.4,a,{fall:30}],['n',9000,6000,.03,.3,a]]),
  t_mangosteen:[['s',330,90,.16,.8,0,{fall:14}],['n',4200,700,.17,.55,.01,{fall:18}],['s',700,1100,.05,.25,.09]],
  t_coconut:[['s',620,330,.13,.9,0,{fall:22}],['t',1240,700,.06,.4,0,{fall:40}],['n',12000,8000,.02,.6,0]],
  t_angsana:[['n',9000,3500,.36,.5,0,{trem:34,in:.05}],['t',880,440,.3,.18,0,{trem:34}]],
  t_bungor:rep(5,.06,(i,a)=>[['s',[1568,1319,1047,880,784][i],0,.3,.32,a,{fall:12}]]),
  t_durian:[['s',170,42,.42,1,0,{fall:7}],['n',5000,500,.34,.7,0,{fall:12}],['q',130,60,.1,.3,0]],
  t_ramin:[['z',62,120,.34,.45,0,{trem:21,in:.04}],['n',900,2600,.34,.5,0,{trem:21}],['s',90,70,.25,.6,.08]],
  t_cempedak:rep(3,.1,(i,a)=>[['s',260-i*30,85,.13,.8,a,{fall:16}],['n',2600,900,.1,.4,a,{fall:24}]]),
  t_seapoison:[['s',80,110,.36,.8,0,{trem:13}],['n',700,1100,.36,.5,0,{trem:13}],['s',900,600,.3,.2,.2,{wob:[9,.12]}]],
  t_seraya:[['n',900,300,.5,.5,0,{in:.15,trem:14}],['s',110,34,.32,1,.18,{fall:9}],['n',2600,700,.22,.5,.2,{fall:8}]],
  t_catappa:[['s',130,40,.3,1,0,{fall:9}],['n',11000,5000,.5,.42,.05,{trem:17,fall:4}]],
  t_camphor:[['s',2900,900,.34,.42,0,{wob:[28,.05]}],['n',12000,5000,.3,.22,0]],
  t_tualang:[['z',205,235,.45,.3,0,{wob:[17,.06],in:.06}],['z',217,190,.45,.3,0,{wob:[23,.06],in:.06}]],
  t_pulai:[['s',190,620,.09,.7,0],['s',520,170,.13,.7,.09],['n',1800,900,.06,.25,.09]],
  t_kapok:[['n',2400,9000,.32,.6,0,{in:.05,fall:7}],['s',210,120,.12,.6,0]],
  t_gaharu:[['s',392,0,.9,.5,0,{fall:3.4}],['s',1055,0,.6,.2,0,{fall:6}],['s',394,0,.9,.3,0,{fall:3.4}]],
  t_rain:rep(7,.045,(i,a)=>[['s',[900,1400,1100,1700,1200,1900,1500][i],[1300,1900,1500,2300,1700,2500,2100][i],.035,.32,a]]).concat([['n',13000,9000,.4,.18,0,{in:.08}]]),
  t_jelutong:[['s',240,880,.17,.6,0,{in:.03}],['n',9000,3000,.04,.8,.17],['s',1000,300,.05,.5,.17]],
  t_saga:rep(9,.028,(i,a)=>[['t',1500+(i*577)%900,900,.022,.45,a],['n',12000,9000,.012,.3,a]]),
  t_berembang:rep(6,.05,(i,a)=>[['s',[2093,2637,3136,2349,3520,4186][i],0,.22,.17,a,{fall:14}]]),
  t_petai:[['z',95,62,.3,.6,0,{wob:[19,.25]}],['n',1300,700,.28,.35,0,{trem:27}],...rep(3,.05,(i,a)=>[['t',700+i*160,400,.03,.4,a+.04]])],
  t_flame:[['n',1500,5200,.42,.6,0,{in:.09,fall:4}],...rep(5,.06,(i,a)=>[['n',14000,14000,.012,.6,a+.08]]),['s',120,190,.3,.3,0]],
  t_chengal:[['n',1400,5200,.26,.4,0,{in:.2}],['s',165,48,.42,1,.26,{fall:8}],['t',392,240,.16,.7,.26,{fall:18}],['n',8000,2500,.08,.7,.26]],
  a_siamang:[['s',150,92,.34,1,0,{in:.03,fall:6}],['s',300,190,.22,.35,.02,{fall:9}],['n',700,300,.2,.35,0,{fall:12}]],
  a_siamanggreat:[...rep(3,.2,(i,a)=>[['v',190+i*35,300+i*60,.17,.7,a,{in:.03,m:OOK}]]),['v',360,980,.5,.9,.6,{mid:760,wob:[8,.02],m:[[420,1100],[950,2100]]}],['v',1040,520,.4,.75,1.08,{mid:1150,wob:[13,.05],m:[[1100,600],[2100,1200]]}],['s',95,70,1.3,.5,.1,{in:.2,fall:1.5}]],
  t_rubber:[['s',900,240,.05,.9,0,{fall:40}],['n',13000,6000,.05,.9,0,{fall:40}],...rep(6,.032,(i,a)=>[['t',900+(i*431)%500,520,.022,.35,a+.05]])],
  t_banyan:[['n',900,2800,.26,.5,0,{trem:16,in:.05}],...rep(3,.07,(i,a)=>[['s',240-i*40,120,.09,.6,a+.16,{fall:18}],['n',2200,1200,.05,.4,a+.16]])],
  t_brazil:[['s',150,40,.24,1,0,{fall:11}],['t',820,300,.05,.7,0,{fall:36}],['n',5000,1200,.09,.6,.01],...rep(6,.035,(i,a)=>[['t',1200+(i*317)%600,800,.02,.4,a+.2,{fall:40}]])],
  // animals: what they do, not what they say
  a_kampung:rep(3,.055,(i,a)=>[['n',12000,4500,.05,.6-i*.1,a],['s',900-i*120,500,.03,.25,a]]),
  a_singapura:rep(5,.036,(i,a)=>[['n',15000,10000,.024,.5,a],['t',1700+i*160,1300,.018,.25,a]]),
  a_oyen:[['n',900,900,.6,.6,0,{trem:25,in:.08}],['z',52,56,.6,.5,0,{trem:25,in:.08}]],
  a_leopard:[['n',2500,9000,.12,.45,0,{in:.08}],['n',12000,3000,.12,.8,.12,{fall:12}],['s',260,90,.1,.6,.12,{fall:16}]],
  a_calico:[['n',6000,11000,.08,.4,0],['s',1568,0,.25,.4,.07,{fall:14}],['s',2093,0,.3,.4,.14,{fall:14}]],
  a_black:[['t',440,0,.22,.5,0,{fall:9}],['t',311,0,.5,.5,.16,{fall:5}],['s',155,0,.5,.4,.16,{fall:5}]],
  a_siamese:rep(4,.085,(i,a)=>[['p',900,520,.09,.4,a,{wob:[38,.12]}],['s',450,260,.09,.4,a]]),
  a_clouded:rep(4,.085,(i,a)=>[['n',9000+i*1800,4000,.055,.6,a],['s',420+i*150,220,.06,.5,a]]),
  a_fishing:[['s',420,1300,.09,.5,0],['n',3000,8500,.3,.7,.04,{fall:9}],...rep(3,.05,(i,a)=>[['s',900+i*350,1500+i*300,.03,.25,a+.16]])],
  a_tiger:[['n',1200,5000,.13,.5,0,{in:.1}],['s',150,38,.4,1,.13,{fall:8}],['n',6000,900,.22,.8,.13,{fall:12}],['q',95,50,.09,.3,.13]],
  a_macaque:[['n',4000,10000,.08,.5,0,{in:.04}],['s',700,1200,.05,.45,.07],['t',1500,900,.03,.45,.13,{fall:40}]],
  a_langur:[['s',500,1000,.07,.45,0,{in:.02}],['s',420,170,.08,.75,.11,{fall:20}],['n',3000,1000,.07,.5,.11,{fall:24}]],
  a_pigtail:rep(5,.06,(i,a)=>[['s',150,75,.055,.6+i*.1,a,{fall:18}],['n',1300,700,.04,.4,a]]),
  a_proboscis:[['s',900,260,.16,.4,0,{in:.03}],['s',150,50,.26,1,.16,{fall:12}],['n',3800,800,.15,.75,.16,{fall:18}]],
  a_silver:[['z',128,58,.4,.75,0,{mid:92,wob:[23,.22]}],['n',800,500,.36,.35,0,{trem:33}]],
  a_dusky:[['n',14000,9000,.025,.8,0],['n',9000,6000,.035,.7,.07],['n',14000,9000,.025,.6,.2],['n',9000,6000,.035,.5,.26],['s',2400,0,.12,.15,.02,{fall:20}]],
  a_orang:[['n',1600,6500,.2,.55,0,{in:.13}],['s',190,55,.24,1,.17,{fall:12}],['n',5000,1500,.1,.7,.17],...rep(3,.035,(i,a)=>[['n',11000,7000,.02,.35,a+.24]])],
  a_loris:[['n',5000,9000,.1,.3,0,{in:.06}],...rep(3,.055,(i,a)=>[['n',6000,3000,.024,.55,a+.1],['t',520-i*60,380,.03,.4,a+.1]])],
  a_gibbon:rep(4,.09,(i,a)=>[['t',[784,1047,880,1319][i],0,.24,.45,a,{fall:9,wob:[7,.012]}],['s',[392,523,440,659][i],0,.2,.35,a,{fall:9}]]),
  a_smallclaw:rep(3,.06,(i,a)=>[['t',2000+i*260,1500,.025,.65,a,{fall:40}],['s',900+i*120,600,.03,.35,a]]),
  a_otter:[['n',2800,7500,.34,.6,0,{in:.05,fall:6}],...rep(5,.055,(i,a)=>[['s',500+i%3*230,1000+i%3*260,.045,.35,a+.03]])],
  a_pied:rep(3,.11,(i,a)=>[['s',1100-i*130,420,.09,.35,a],['s',300,120,.06,.7,a+.08,{fall:22}],['n',2600,900,.05,.4,a+.08]]),
  a_rhino:[...rep(3,.1,(i,a)=>[['n',700,2400,.085,.65,a,{in:.04}]]),['t',620,300,.07,.7,.28,{fall:26}],['n',7000,3000,.05,.6,.28]],
  a_pangolin:[['s',260,1500,.12,.6,0],['s',1500,320,.12,.55,.12],['n',2600,1400,.2,.25,.03]],
  a_squirrel:[...rep(3,.05,(i,a)=>[['n',2600,1400,.035,.6,a]]),['s',420,760,.06,.45,.16],['t',1300,900,.03,.4,.16,{fall:40}]],
  a_fowl:[['n',1800,5200,.1,.55,0,{trem:26}],['n',11000,4000,.05,.6,.1],['s',380,160,.07,.6,.1,{fall:22}]],
  a_whip:[['n',5000,14000,.07,.45,0,{in:.05}],['s',1500,500,.04,.7,.07,{fall:36}],['n',14000,8000,.03,.6,.07]],
  a_calotes:[['n',3000,7000,.05,.5,0],['q',260,150,.05,.4,.05,{fall:26}],['n',9000,3000,.04,.55,.05]],
  a_sunbird:rep(3,.045,(i,a)=>[['s',2600+i*280,3300+i*280,.03,.4,a],['n',14000,12000,.02,.35,a]]),
  a_owl:[['n',500,1100,.2,.3,0,{in:.16}],['s',210,70,.13,.8,.2,{fall:16}],['n',7000,2600,.05,.45,.2]],
  a_civet:rep(2,.075,(i,a)=>[['n',8500,3600,.055,.55,a],['s',520-i*90,300,.04,.35,a]]),
  a_kingfisher:[['s',2300,700,.17,.35,0,{in:.02}],['n',3000,9500,.2,.75,.17,{fall:11}],['s',520,1250,.08,.5,.18],['t',1900,1200,.03,.5,.17,{fall:40}]],
  a_monitor:[['n',900,5200,.17,.7,0,{in:.13}],['s',170,60,.18,.9,.15,{fall:14}],['n',6500,1800,.1,.65,.15,{fall:20}]],
  a_colugo:[['n',1200,3200,.34,.5,0,{in:.1,trem:20,fall:3}],['s',330,190,.3,.25,0,{in:.08}],['n',700,400,.1,.5,.26]],
  a_swan:rep(4,.09,(i,a)=>[['n',700,2600,.075,.6,a,{in:.04}],['s',130,85,.07,.55,a+.03,{fall:18}]]),
  a_python:[['n',700,1500,.3,.45,0,{trem:12,in:.08}],['s',95,45,.3,.9,.12,{fall:7}],['s',210,520,.1,.7,.3,{in:.04}],['s',480,130,.14,.8,.4,{fall:10}]],
  t_neem:[['n',7000,3800,.3,.5,0,{trem:30,in:.04}],...rep(4,.05,(i,a)=>[['n',12000,8000,.02,.35,a+.05]])],
  t_keruing:[['s',520,760,1,.28,0,{wob:[15,.3],trem:15}],['n',3200,2600,1,.35,0,{trem:15,in:.05}]],
  t_belian:[['s',120,30,.5,1,0,{fall:7}],['t',310,180,.2,.8,0,{fall:18}],['n',6000,700,.16,.8,0,{fall:14}],['s',830,790,.35,.2,.02,{fall:9}]],
  a_waterhen:rep(6,.04,(i,a)=>[['n',3600,1700,.022,.45,a],['s',300,180,.02,.35,a]]),
  a_myna:rep(2,.07,(i,a)=>[['t',1900,1200,.025,.6,a,{fall:40}],['n',11000,6000,.025,.45,a]]),
  a_toad:[['s',300,75,.13,.85,0,{fall:15}],['n',1900,500,.13,.6,0,{fall:18}],['s',220,430,.07,.35,.12]],
  a_spider:[...rep(5,.05,(i,a)=>[['t',[659,784,988,1175,1319][i],0,.09,.32,a,{fall:22}]]),['n',9000,12000,.25,.2,0,{in:.1}]],
  a_softshell:[['n',2200,6500,.09,.45,0,{in:.07}],['s',420,110,.07,.85,.09,{fall:24}],['n',10000,3000,.04,.8,.09,{fall:30}]],
  a_bat:[['n',1100,2200,.22,.4,0,{trem:22,in:.04}],...rep(3,.07,(i,a)=>[['n',2600,700,.05,.6,a+.1,{fall:24}],['s',260-i*30,120,.05,.5,a+.1]])],
  a_koel:rep(3,.11,(i,a)=>[['s',240+i*70,300+i*90,.09,.5,a,{in:.02}],['z',120+i*35,150+i*45,.09,.25,a]]),
  a_dog:[['n',8500,2500,.05,.7,0,{fall:26}],['s',240,110,.06,.6,0,{fall:22}],['n',5000,1800,.05,.4,.07]],
  a_heron:[['n',2600,10000,.07,.5,0,{in:.055}],['s',1100,220,.08,.8,.07,{fall:26}],['n',9000,3000,.05,.7,.07,{fall:30}]],
  a_cobra:[['n',14000,6000,.3,.75,0,{in:.015,fall:7}],...rep(6,.035,(i,a)=>[['s',1500+(i*431)%900,800,.025,.25,a+.08]])],
  a_toman:[['s',480,1500,.08,.4,0],['s',140,40,.36,1,.06,{fall:9}],['n',3400,900,.34,.85,.06,{fall:9}],...rep(4,.05,(i,a)=>[['s',800+i*300,1400+i*260,.03,.22,a+.2]])],
  a_eagle:[['n',900,4200,.26,.5,0,{in:.2}],['s',1500,260,.24,.35,0],['s',130,36,.34,1,.27,{fall:9}],['n',5200,800,.2,.8,.27,{fall:12}]],
  t_screwpine:[['s',400,150,.12,.85,0,{fall:18}],['n',5000,1200,.12,.6,0,{fall:20}],...rep(5,.03,(i,a)=>[['t',900-i*70,500,.04,.35,a+.14,{fall:30}]])],
  t_sheoak:[['n',700,3200,.75,.7,0,{in:.25}],['n',6000,9000,.6,.25,.1,{in:.2,trem:18}],['s',420,560,.6,.12,.05,{in:.2,wob:[5,.06]}]],
  t_avicennia:rep(4,.045,(i,a)=>[['s',95+i*28,240+i*30,.09,.8,a,{fall:12}],['n',1500,600,.06,.55,a,{fall:20}]]),
  a_hermit:rep(2,.05,(i,a)=>[['t',1500-i*300,900,.022,.55,a,{fall:44}],['n',9000,5000,.02,.5,a]]),
  a_fiddler:[['n',7000,3000,.035,.8,0,{fall:34}],['t',1100,480,.07,.8,.01,{fall:26}],['n',11000,8000,.02,.5,.07]],
  a_mudskipper:[['s',260,620,.07,.5,0],['n',1300,350,.17,.85,.05,{fall:13}],['s',190,80,.12,.6,.05,{fall:14}]],
  a_crow:[['t',820,430,.045,.75,0,{fall:30}],['n',6000,2600,.04,.6,0,{fall:30}],['s',210,120,.05,.5,.01]],
  a_cucumber:[['n',2600,6200,.2,.7,0,{in:.02,fall:8}],['s',180,640,.18,.5,0,{wob:[28,.12]}],['s',900,300,.08,.3,.18]],
  a_horseshoe:[['n',900,1600,.28,.7,0,{trem:26,in:.03}],['s',110,60,.2,.8,.03,{fall:10}],['t',700,420,.05,.4,.05]],
  a_puffer:[['s',160,560,.12,.7,0,{in:.06}],['n',2000,8000,.07,.7,.1,{fall:22}],...rep(4,.018,(i,a)=>[['t',2300+i*200,1500,.02,.35,a+.12]])],
  a_ray:[['n',1500,5200,.12,.45,0,{in:.08}],['s',2600,700,.07,.55,.1,{fall:24}],['z',150,110,.09,.3,.12]],
  a_hawksbill:[['n',4200,900,.07,.9,0,{fall:22}],['s',320,95,.1,.9,0,{fall:18}],['t',1300,600,.04,.5,.02,{fall:36}]],
  a_octopus:rep(5,.032,(i,a)=>[['s',420+(i*137)%260,170,.06,.6,a,{fall:22}],['n',2400,900,.05,.55,a,{fall:26}]]),
  a_dolphin:[['s',500,1700,.1,.35,0],['n',5200,900,.42,.85,.08,{fall:7}],['s',150,48,.3,.9,.08,{fall:9}],...rep(4,.05,(i,a)=>[['s',1100+i*260,1700+i*200,.03,.2,a+.22]])],
  a_croc:[['n',1900,500,.2,.9,0,{trem:16}],['s',95,42,.24,1,0,{fall:9}],['t',900,260,.05,.7,0,{fall:30}],['n',6500,2400,.1,.5,.08,{fall:16}]],
  // the game itself
  tap:[['p',660,880,.045,.35,0,{fall:24}]],
  plant:[['s',240,110,.12,.9,0,{fall:16}],['n',2400,900,.1,.4,0,{fall:22}],['s',523,784,.09,.3,.07]],
  pet:[['s',300,520,.08,.6,0],['p',659,0,.06,.25,.08],['p',784,0,.12,.25,.14,{fall:16}]],
  up:rep(4,.055,(i,a)=>[['p',[523,659,784,1047][i],0,.13,.3,a,{fall:14}]]),
  sell:[['p',784,0,.06,.28,0],['p',523,0,.12,.28,.07,{fall:14}],['n',13000,11000,.05,.3,.12],['n',13000,11000,.05,.25,.18]],
  no:[['q',165,150,.09,.35,0],['q',131,120,.14,.35,.1]],
  wave:[['p',392,0,.11,.35,0],['p',392,0,.06,.35,.14],['p',523,0,.3,.38,.22,{fall:5,wob:[6,.01]}],['t',262,0,.3,.4,.22,{fall:5}]],
  coin:[['p',988,0,.05,.28,0],['p',1319,0,.16,.28,.05,{fall:14}]],
  gift:[['s',196,104,.16,.9,0,{fall:12}],['n',1800,700,.08,.3,0,{fall:22}],['t',262,0,.22,.28,.08,{fall:9}]],   // collecting in the park: soft and low
  gone:[['s',520,190,.09,.5,0,{fall:18}],['n',7000,3000,.05,.25,0]],
  leak:[['q',330,220,.14,.45,0],['q',247,150,.26,.45,.13],['s',95,50,.3,.8,.13]],
  mini:[['z',98,0,.3,.55,0],['z',98,0,.12,.55,.34],['z',117,110,.55,.6,.48],['s',60,45,.7,.7,.4]],
  boss:[['s',58,42,1.5,.9,0,{fall:1.5}],['z',65,0,.4,.6,0],['z',62,0,.4,.6,.45],['z',58,46,.8,.7,.9,{wob:[7,.03]}],['n',500,300,1.5,.4,0,{trem:9}]],
  won:rep(7,.11,(i,a)=>[['p',[523,523,659,784,784,1047,1319][i],0,i>5?.7:.13,.32,a,{fall:i>5?3.5:8}],['t',[262,262,330,392,392,523,523][i],0,i>5?.7:.13,.35,a,{fall:4}]]),
  lost:rep(4,.24,(i,a)=>[['p',[392,370,349,262][i],[380,358,337,196][i],i>2?.8:.22,.34,a,{wob:[6,i>2?.03:.01],fall:2}]]),
  // Lures: food laid out, the call, eyes in the bushes, the grab, the bite, and what came
  lay:[['s',360,150,.08,.7,0,{fall:20}],['n',5000,2500,.05,.3,0]],
  call:[['s',880,1320,.15,.5,0,{in:.02}],['s',1320,988,.26,.5,.19,{in:.02,wob:[7,.012]}]],
  rustle:[['n',7000,11000,.75,.45,0,{trem:9,in:.15}],['n',3500,6000,.6,.3,.12,{trem:13,in:.1}]],
  eyesrare:[['s',784,0,.16,.35,0,{fall:12}]],eyesepic:[['s',784,0,.14,.35,0,{fall:12}],['s',1175,0,.24,.35,.07,{fall:10}]],eyessecret:[['s',330,0,.5,.45,0,{fall:6,wob:[6,.02]}],['s',392,0,.5,.3,.04,{fall:6}]],eyesmythic:[['s',784,0,.14,.35,0,{fall:12}],['s',1175,0,.14,.35,.06,{fall:12}],['s',1568,0,.45,.35,.12,{fall:6,wob:[9,.01]}]],
  paw:[['n',12000,4000,.08,.6,0],['v',640,560,.17,.5,.07,{mid:820,m:MEW}]],hand:[['n',5000,2500,.06,.4,0],['v',420,360,.08,.6,.05,{m:OOK}],['v',540,450,.1,.6,.15,{m:OOK}]],
  web:rep(3,.075,(i,a)=>[['v',1150+i*140,1400+i*140,.06,.45,a,{m:MEW}]]).concat([['n',3000,7000,.12,.35,0]]),beak:[['t',900,500,.03,.7,0,{fall:50}],['n',9000,5000,.02,.5,0],['v',260,215,.17,.7,.06,{m:HONK}]],dig:rep(3,.08,(i,a)=>[['n',1500,2600,.055,.6,a,{in:.02}]]),maw:[['n',11000,7000,.16,.5,0,{in:.04}],['s',240,110,.07,.6,.14,{fall:20}]],
  fruit:rep(3,.1,(i,a)=>[['n',7000,2200,.06,.6,a,{fall:28}],['s',300+i*50,700,.05,.4,a+.02]]),meat:rep(3,.11,(i,a)=>[['v',170,130,.085,.7,a,{m:[[350,800],[900,1200]]}],['n',3500,1500,.04,.4,a]]),
  luresecret:[['z',55,0,1.6,.5,0,{fall:1.6}],['z',58,0,1.6,.4,0,{fall:1.6}],...rep(3,.11,(i,a)=>[['v',[520,660,790][i],[430,560,680][i],.36,.4,a,{mid:[640,790,940][i],m:MEW}]]),...rep(9,.07,(i,a)=>[['t',[330,392,440,523,659,784,880,1047,1319][i],0,.7,.33,.4+a,{fall:4.5}],['p',[659,784,880,1047,1319,1568,1760,2094,2638][i],0,.1,.12,.4+a,{fall:24}]]),['t',165,0,1.2,.5,1.05,{fall:2.6}],['n',9000,12000,.5,.18,1.05,{in:.1,fall:4}]],
  lurerare:[...rep(4,.075,(i,a)=>[['t',[523,659,784,1047][i],0,.28,.4,a,{fall:13}],['s',[1046,1318,1568,2094][i],0,.1,.15,a,{fall:30}]]),...rep(4,.075,(i,a)=>[['n',13000,11000,.03,.25,a]])],
  lureepic:[...rep(8,.065,(i,a)=>[['t',[392,523,659,784,880,1047,1319,1568][i],0,.34,.4,a,{fall:10}],['s',[784,1046,1318,1568,1760,2094,2638,3136][i],0,.12,.15,a,{fall:26}],['n',13000,11000,.03,.22,a]]),...rep(3,.13,(i,a)=>[['s',190+i*30,80,.14,.6,a,{fall:14}]]),['t',1047,0,.6,.3,.52,{fall:5,wob:[7,.01]}],['s',150,50,.35,.8,.52,{fall:9}]],
  luremythic:[...rep(10,.055,(i,a)=>[['s',120+i*9,65,.1,.25+i*.06,a*(1.25-i*.025),{fall:16}]]),['n',3000,12000,.55,.3,0,{in:.5}],['s',140,40,.7,1,.6,{fall:5}],['v',120,70,.8,.55,.62,{mid:140,wob:[30,.13],in:.05,m:ROAR}],...rep(10,.06,(i,a)=>[['t',[523,659,784,1047,1319,1568,1760,2093,2637,3136][i],0,.8,.3,.6+a,{fall:5}]]),['v',523,1047,.4,.3,.95,{m:[[500,1150],[1100,2200]]}],['t',262,0,1.2,.45,.6,{fall:2.4}]]};
/* A cat's call lasts as long as every other cat's. What differs is how high it is, which follows the cat's size, and the shape. */
const meow=(from,mid,to,o={})=>[['v',from,to,.36,.7,0,{mid,m:MEW,...o}]];
const CALLS={
  a_singapura:meow(780,960,720),a_calico:meow(680,850,620,{wob:[24,.045]}),a_kampung:meow(630,760,520),a_void:meow(545,810,470),
  a_clowder:[...meow(760,930,700),...meow(610,700,470),...meow(500,590,420,{wob:[22,.03]})],
  a_siamese:meow(600,680,430,{wob:[11,.05],m:[[600,1200],[1900,1300]]}),a_black:meow(590,560,390,{m:OW}),a_oyen:meow(520,590,480,{trem:25}),
  a_leopard:meow(450,530,370,{wob:[30,.05],m:[[600,1000],[1700,1250]]}),a_fishing:meow(370,430,300,{wob:[26,.05],m:[[560,900],[1500,1150]]}),
  a_clouded:meow(240,290,180,{wob:[34,.1],m:ROAR}),a_tiger:[...meow(118,146,70,{wob:[31,.14],m:ROAR}),['n',1700,900,.36,.35,0,{trem:31}]],
  a_macaque:rep(2,.13,(i,a)=>[['v',430+i*90,360+i*70,.1,.6,a,{m:OOK}]]),
  a_langur:rep(4,.075,(i,a)=>[['v',820-i*50,640,.05,.5,a,{m:OOK}]]),
  a_pigtail:[['v',260,320,.3,.65,0,{mid:230,m:OOK}]],
  a_proboscis:[['v',150,125,.34,.8,0,{mid:180,m:HONK}]],
  a_silver:rep(3,.11,(i,a)=>[['v',330,230,.085,.6,a,{wob:[30,.08],m:OOK}]]),
  a_dusky:[['v',620,540,.3,.55,0,{mid:830,m:OOK}]],
  a_orang:[['v',165,140,.46,.8,0,{mid:220,in:.05,m:OOK}]],
  a_loris:rep(2,.14,(i,a)=>[['v',1050+i*90,1230+i*90,.09,.45,a,{m:MEW}]]),
  a_gibbon:[['v',392,1175,.32,.6,0,{wob:[7,.015],m:[[500,1150],[1100,2200]]}],['v',1175,784,.18,.45,.32,{m:[[1150,700],[2200,1500]]}]],
  a_siamang:[['v',175,160,.3,.8,0,{in:.06,mid:200,m:OOK}],['v',420,760,.2,.65,.34,{m:[[500,1000],[1000,1900]]}]],
  a_smallclaw:rep(2,.11,(i,a)=>[['v',1300,1600,.08,.45,a,{mid:1750,m:MEW}]]),
  a_otter:rep(4,.085,(i,a)=>[['v',1000+i*110,1250+i*110,.07,.45,a,{mid:1400,m:MEW}]]),
  a_pied:rep(5,.065,(i,a)=>[['v',900-i*45,690,.05,.5,a,{m:HONK}]]),
  a_rhino:[['v',240,205,.17,.85,0,{m:HONK}],['v',270,215,.22,.85,.2,{m:HONK}]],
  a_hermit:rep(4,.075,(i,a)=>[['t',2100-(i%2)*500,1700,.02,.35,a,{fall:40}]]),
  a_fiddler:rep(3,.12,(i,a)=>[['n',5200,3600,.03,.4,a],['t',640,560,.04,.4,a]]),
  a_mudskipper:[['s',220,520,.07,.5,0],['s',300,700,.07,.45,.12],['n',1100,500,.08,.3,.1]],
  a_crow:rep(3,.24,(i,a)=>[['v',470,360,.18,.85,a,{wob:[60,.12],m:[[900,760],[1500,1250]]}],['n',2600,1900,.16,.3,a]]),
  a_cucumber:[['s',130,95,.3,.5,0,{wob:[7,.16]}],['s',260,420,.09,.3,.28]],
  a_horseshoe:rep(5,.05,(i,a)=>[['n',1900,1200,.028,.4,a],['t',380,300,.03,.3,a]]),
  a_puffer:[['s',330,760,.16,.45,0,{wob:[13,.09]}],['s',760,420,.12,.4,.17]],
  a_ray:[['n',700,1700,.3,.4,0,{in:.12}],['s',200,330,.24,.35,.04]],
  a_hawksbill:[['n',1300,700,.34,.55,0,{in:.12}],['v',130,105,.26,.4,.1,{wob:[18,.08],m:OW}]],
  a_octopus:rep(4,.09,(i,a)=>[['s',240+i*60,480+i*80,.06,.4,a]]),
  a_dolphin:[...rep(7,.032,(i,a)=>[['t',3200,2700,.014,.35,a]]),['s',1700,3300,.17,.4,.24,{mid:2500}],['s',3300,2100,.14,.4,.42]],
  a_croc:[['v',62,48,.75,1,0,{wob:[27,.2],m:ROAR}],['n',420,260,.7,.5,0,{trem:27,in:.1}]],
  a_waterhen:rep(3,.17,(i,a)=>[['v',620,980,.07,.6,a,{m:MEW}],['v',980,700,.06,.55,a+.075,{m:MEW}]]),
  a_myna:[['p',1500,2300,.07,.4,0],['p',2300,1300,.06,.4,.09],['s',1800,2700,.09,.4,.2,{wob:[30,.06]}],['p',1200,900,.08,.35,.32]],
  a_toad:rep(4,.13,(i,a)=>[['v',250,235,.1,.65,a,{wob:[40,.1],m:OW}]]),
  a_spider:rep(6,.05,(i,a)=>[['t',2600+(i%2)*500,2300,.018,.4,a]]),
  a_softshell:[['n',1600,900,.28,.5,0,{in:.08}],['s',150,130,.14,.4,.24,{wob:[24,.1]}]],
  a_bat:rep(4,.055,(i,a)=>[['s',4600+(i%2)*600,3700,.035,.35,a]]),
  a_koel:[['v',560,620,.13,.55,0,{m:HONK}],['v',620,980,.3,.8,.12,{mid:900,m:HONK}]],
  a_dog:rep(2,.2,(i,a)=>[['v',330,190,.13,.95,a,{mid:380,m:OW}],['n',2600,1200,.06,.4,a]]),
  a_heron:[['v',210,150,.32,.75,0,{wob:[46,.2],m:HONK}],['n',2200,1500,.26,.35,0,{trem:46}]],
  a_cobra:[['n',9000,6000,.55,.6,0,{in:.12,trem:60}]],
  a_toman:rep(3,.09,(i,a)=>[['s',300+i*90,620+i*120,.05,.5,a]]),
  a_eagle:[['v',1500,2100,.16,.55,0,{m:MEW}],['v',2100,1500,.42,.65,.18,{wob:[8,.03],m:MEW}]],
  a_squirrel:rep(5,.07,(i,a)=>[['v',1700,1150,.045,.5,a,{m:[[900,1300],[2300,2600]]}]]),
  a_fowl:[['v',560,620,.12,.6,0,{m:MEW}],['v',620,700,.1,.6,.14,{m:MEW}],['v',700,900,.14,.65,.26,{m:MEW}],['v',980,520,.4,.7,.42,{mid:1050,wob:[9,.02],m:MEW}]],
  a_whip:[['n',12000,9000,.34,.45,0,{in:.07}]],
  a_calotes:[['n',6000,4500,.16,.4,0,{in:.04}],['q',170,140,.07,.3,.17],['q',170,140,.07,.3,.27]],
  a_sunbird:rep(5,.07,(i,a)=>[['s',i%2?4300:5200,i%2?5200:3900,.05,.45,a]]),
  a_owl:[['s',640,560,.3,.75,0,{mid:660,in:.04}],['t',640,560,.3,.15,0,{mid:660,in:.04}]],
  a_civet:[['v',420,300,.16,.6,0,{wob:[34,.12],m:MEW}],['n',8000,5000,.18,.4,.14,{in:.03}]],
  a_kingfisher:rep(6,.075,(i,a)=>[['p',2100-i*110,1600-i*100,.055,.45,a,{wob:[60,.04]}]]),
  a_monitor:[['n',4200,2600,.5,.55,0,{in:.12}],['v',90,70,.4,.35,.04,{wob:[28,.1],m:ROAR}]],
  a_colugo:rep(3,.1,(i,a)=>[['v',900+i*40,700,.075,.45,a,{wob:[36,.09],m:OOK}]]),
  a_swan:[['v',290,230,.28,.7,0,{mid:330,wob:[22,.08],m:HONK}],['n',5000,3500,.2,.25,.24,{in:.05}]],
  a_python:[['n',5200,3000,.62,.6,0,{in:.16}],['s',70,60,.5,.3,.05]],
  a_pangolin:rep(3,.12,(i,a)=>[['n',1300,2300,.08,.5,a,{in:.04}],['s',190,150,.08,.35,a]])};
function effect(layers,rate){
  const N=Math.ceil(Math.max(...layers.map(l=>l[3]+(l[5]||0)))*rate)+64,out=new Float32Array(N);let seed=7;
  for(const[w,f0,f1,d,vol,at=0,o={}]of layers){const n=d*rate|0,i0=at*rate|0,end=f1||f0;let p=0,hold=0,left=0;const z=[[0,0],[0,0]];
    for(let i=0;i<n;i++){const t=i/rate,k=i/n;let f=o.mid?(k<.4?f0+(o.mid-f0)*k/.4:o.mid+(end-o.mid)*(k-.4)/.6):f0*(end/f0)**k;if(o.wob)f*=1+o.wob[1]*Math.sin(2*Math.PI*o.wob[0]*t);
      const dp=f/rate;p+=dp;if(p>=1)p-=1;let x;
      const blep=(q)=>q<dp?(q/=dp,q+q-q*q-1):q>1-dp?(q=(q-1)/dp,q*q+q+q+1):0,pulse=u=>(p<u?1:-1)+blep(p)-blep((p+1-u)%1)+1-2*u;
      if(w==='s')x=Math.sin(2*Math.PI*p);else if(w==='t')x=4*Math.abs(p-.5)-1;else if(w==='q')x=pulse(.5)*.7;else if(w==='p')x=pulse(.25)*.7;else if(w==='z')x=pulse(.12)*.9;
      else if(w==='n'){left-=f/rate*2;if(left<=0){left+=1;seed=seed*16807%2147483647;hold=seed/1073741823-1}x=hold}
      else{const s=pulse(.12);x=0;o.m.forEach(([a,b],j)=>{const g=2*Math.sin(Math.PI*(a+(b-a)*Math.sin(k*Math.PI*.8))/rate),y=z[j];y[0]+=g*y[1];y[1]+=g*(s-y[0]-.22*y[1]);x+=y[1]*(j?.7:1)});x=x*.75+s*.1}
      let e=Math.min(1,t/(o.in||.003))*Math.min(1,(1-k)*8)*Math.exp(-t*(o.fall||2));if(o.trem)e*=.5+.5*Math.sin(2*Math.PI*o.trem*t);
      out[i0+i]+=x*vol*e}}
  let top=0;for(const x of out)top=Math.max(top,Math.abs(x));if(top>.95)for(let i=0;i<N;i++)out[i]*=.95/top;
  return out}

/* ---------- when they are heard ----------
   Each sound is worked out once and evened out to the same loudness. The waiting ones are made a few at a time while nothing else is going on. */
const LONG={'Pod shake':.6,'Rare reveal':.9,'Epic reveal':1.1,'Mythic reveal':2,'New plant fanfare':1.5,'Ketapang gathers light':2.5,'Ketapang radiant slam':4.6,'Ketapang sky blast':2.8,'Ketapang fruit lands':.8,'Ketapang elder lands':4};   // Rootbound's, in seconds
const UI=['tap','no','plant','pet','up','sell','coin','gift','wave','gone','leak','mini','boss','won','lost'],PULLS=Object.keys(LONG).slice(0,5);   // made first, before anything needs them
const takes=new Map(),wanted=new Set();let effects=null,crowded=null,recent=[],started={},cues=[],heardWave=-1,nextCall=0,lastCall='',hushed=0;
const level=()=>save.set.sound?(save.vol.fx/100)**2*.9:0;
/* k is a name in SFX, 'call ' and an animal's, or one of Rootbound's */
function capture(k){if(takes.has(k)||!ears)return;wanted.delete(k);
  if(LONG[k]){takes.set(k,null);try{const c=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,LONG[k]*TUNE_RATE,TUNE_RATE);c.oncomplete=e=>takes.set(k,e.renderedBuffer);POD(c,c.destination,k,.01);c.startRendering()?.catch?.(()=>{})}catch{}return}
  const L=k.startsWith('call ')?CALLS[k.slice(5)]:SFX[k];if(!L)return takes.set(k,null);
  const x=effect(L,TUNE_RATE),w=TUNE_RATE/10|0;let m=1e-6,top=1e-6;
  for(let i=0;i<x.length;i+=w>>1){let s=0;for(let j=i;j<Math.min(i+w,x.length);j++)s+=x[j]*x[j];m=Math.max(m,Math.sqrt(s/w))}for(const q of x)top=Math.max(top,Math.abs(q));
  const g=Math.min(.24/m,.95/top),b=ears.createBuffer(1,x.length,TUNE_RATE);b.getChannelData(0).set(x.map(q=>q*g));takes.set(k,b)}
/* Plays k in so many seconds. fight: through the part that keeps many sounds at once from getting loud */
function sound(k,after=0,g=1,rate=1,fight=false){if(!ears||!level())return;capture(k);const b=takes.get(k);if(!b)return;
  if(!effects){effects=ears.createGain();effects.connect(ears.destination);crowded=ears.createDynamicsCompressor();for(const[n,v]of[['threshold',-20],['ratio',6],['attack',.004],['release',.16]])crowded[n].value=v;crowded.connect(effects)}
  effects.gain.value=level();if(ears.state!=='running')ears.resume().catch(()=>{});rest=Math.max(rest,now()+after*1000+b.duration*1000+1500);
  const s=ears.createBufferSource(),v=ears.createGain();s.buffer=b;s.playbackRate.value=rate;v.gain.value=g*(LONG[k]?2.2:1);s.connect(v);v.connect(fight?crowded:effects);s.start(ears.currentTime+after);return s}
/* The rule for fights: the same sound isn't heard twice within a third of a second, at most three start close together, and each is softer for every other one just before */
function fray(k,g=1,after=0,pitch=1){if(!ears||!level())return;if(!takes.has(k)){wanted.add(k);return}
  const t=ears.currentTime+after;if(Math.abs(t-(started[k]??-9))<.34)return;recent=recent.filter(q=>t-q<.18);if(recent.length>2)return;
  started[k]=t;sound(k,after,.62*g/(1+recent.length*.55),pitch*rand(.96,1.04),true);recent.push(t)}
/* Each hit of one isopod's roll bonks a little higher than the one before: the count starts over once it has been quiet for 1.5s */
const bounces=new Map(),bounce=id=>{const t=now(),b=bounces.get(id),n=b&&t-b.t<1500?b.n+1:0;bounces.set(id,{n,t});return 1+.06*Math.min(9,n)};
/* A unit attacks */
const strike=(P,id)=>P.pet==='dig'&&id!=null?fray(P.a,1,0,bounce(id)):fray(P.a);
/* An animal calls. There is one clock for all of them, so a map full of animals is no noisier than one with two. */
function cry(a,g=.55,after=0){if(!CALLS[a])return;lastCall=a;nextCall=now()+rand(7000,14000);sound('call '+a,after,g,rand(.97,1.03),true)}
function chatter(v,t){if(v.over||t<nextCall)return;const all=v.towers.filter(o=>CALLS[PLANT[o.k].a]),seen=all.filter(o=>{const p=spotOf(o),[x,y]=toS(p.x,p.y);return x>0&&y>0&&x<vw&&y<vh}),kinds=[...new Set((seen.length?seen:all).map(o=>PLANT[o.k].a))];
  if(!kinds.length)return void(nextCall=t+4000);const fresh=kinds.filter(a=>a!==lastCall);cry(any(fresh.length?fresh:kinds))}
/* Every frame of a stage: what changed since the last one */
function listen(v,t){if(!v){heardWave=-1;return}
  if(heardWave>=0&&v.wave>heardWave)sound('wave',0,.7);heardWave=v.wave;
  for(const o of v.towers){const a=PLANT[o.k].a;for(const k of a==='a_theket'?Object.keys(LONG).slice(5):[a,'call '+a])if(!takes.has(k))wanted.add(k)}
  chatter(v,t)}
/* One waiting sound per frame at most, and only Rootbound's while a tune is still being worked out: the browser makes those on the side */
function rehearse(){if(!ears||!level())return;for(const k of PULLS)if(!takes.has(k))return capture(k);if(baking)return;for(const k of UI)if(!takes.has(k))return capture(k);for(const k of wanted)return capture(k)}
/* The Ketapang's rites, as in Rootbound. age is how far along the rite is when this screen hears of it. */
function toll(kind,age,lands){if(age>.6)return;const v=cur?.speed||1,at=s=>Math.max(0,s-age)/v;
  if(kind!==2){if(kind===1)sound('Ketapang gathers light',at(0),.5,1,true);sound('Ketapang radiant slam',at(GOD.impact),kind===3?1:.7,1,true)}
  else{let last=-9;for(const s of lands.sort((a,b)=>a-b))if(at(s)-last>.45){last=at(s);sound('Ketapang elder lands',last,.4,rand(.94,1.06),true)}}}
/* Pulls. Skipping ahead silences what hasn't been heard yet. */
const cue=(...a)=>{const s=sound(...a);if(s)cues.push([s,ears.currentTime+(a[1]||0)])};
function uncue(){if(ears)for(const[s,t]of cues)if(t>ears.currentTime)try{s.stop()}catch{}cues=[]}
function podSounds(got,top){cues=[];const s=calm()?.1:.55;cue('Pod shake');if(top==='apo')return;cue({rare:'Rare',epic:'Epic',mythic:'Mythic',secret:'Mythic',infernal:'Mythic'}[top]+' reveal',s);if(got.some(r=>r.isNew)&&!['mythic','secret','infernal'].includes(top))cue('New plant fanfare',s+.7)}
/* Food laid out, then after the tap: the call, eyes in the bushes, the grab, the bite and what came. Timed like the drawing in lures.js. */
const FEED={paw:'meat',hand:'fruit',web:'meat',beak:'fruit',dig:'meat',maw:'meat'};
function foodSounds(w){cues=[];if(!calm())for(const g of w.guests)cue('lay',.32+g.wait*2,w.many?.45:1,rand(.92,1.1))}
function lureSounds(w,got,top){uncue();const g=w.many?.42:1;if(calm())return cue('lure'+top);cue('call');cue('rustle',.25,.8);
  const best={};w.guests.forEach((q,i)=>{cue('eyes'+got[i].tier,.3+q.wait,g);if(!w.many||!(best[q.limb]=(best[q.limb]||0)+1)||best[q.limb]<3){cue(q.limb,.95+q.wait,g,rand(.94,1.08));cue(FEED[q.limb],1.2+q.wait,g*.9,rand(.94,1.08))}});cue('lure'+top,w.many?1.75:1.5)}
/* Buttons that don't have a sound of their own */
addEventListener('click',e=>{const b=e.target.closest?.('button');if(b&&!b.disabled&&!b.closest('#pal,#sel')&&!['bp','hush','go'].includes(b.id)&&!b.closest('.rise'))sound('tap',0,.6)},true);
/* Fatty, Poppy and Fred sound like the cats they fight like, and each meows in a voice of their own */
Object.assign(SFX,{a_void:SFX.a_kampung,a_tortie:SFX.a_kampung,a_poppy:SFX.a_clouded,a_freddie:SFX.a_oyen});
Object.assign(CALLS,{a_tortie:meow(720,900,650,{wob:[26,.05]}),a_poppy:meow(560,650,450),a_freddie:meow(400,460,320,{wob:[16,.04]}),a_trio:[...meow(720,900,650),...meow(560,650,450),...meow(400,460,320)]});
/* Candy sounds like the Kampung Cat when she scratches. What she flips makes a sound of its own where it lands, all of them low: a knock, a crash, a clang and a boom */
Object.assign(SFX,{a_candy:SFX.a_kampung,
  flipL:[['s',380,170,.09,.6,0,{fall:22}],['n',2400,700,.07,.35,0,{fall:30}]],
  flipM:[['s',150,48,.32,1,0,{fall:8}],['n',1500,260,.32,.6,0,{fall:10}],['s',95,60,.12,.4,.08]],
  flipH:[['s',96,32,.7,1,0,{fall:5}],['t',196,170,.6,.22,0,{fall:5}],['n',1100,180,.55,.6,0,{fall:6}]],
  boom:[['s',74,24,.85,1,0,{fall:4}],['n',800,110,.85,.8,0,{fall:5}],['s',130,50,.3,.5,.04]]});
Object.assign(CALLS,{a_candy:meow(640,780,540,{wob:[20,.04]})});
/* Freddie: a heavy paw and the rumble of its shockwave. His meow is the smallest of all the cats', and shorter */
Object.assign(SFX,{a_fred3d:[['s',95,30,.34,1,0,{fall:9}],['n',420,90,.3,.5,.02,{fall:8}]],eyesinfernal:SFX.eyessecret,lureinfernal:SFX.luresecret});Object.assign(CALLS,{a_fred3d:[['v',1130,960,.19,.6,0,{mid:1360,m:MEW}]]});
/* The isopod: no meow, all of it low and soft. Its call is the patter of fourteen little legs, a dig is three scrapes in the soil, rolling up is a fwump and a
   breath of air, and each hit of the ball a round bonk, a little higher on every hit of a roll (isohit, with the rate) */
Object.assign(SFX,{a_isopod:[['s',165,88,.12,.75,0,{fall:12}],['n',600,220,.08,.35,0,{fall:16}],['t',240,200,.04,.25,.005,{fall:30}]],
  isodig:rep(3,.13,(i,a)=>[['n',900-i*80,480,.08,.55,a,{in:.01,fall:16}],['s',150,110,.06,.35,a+.01,{fall:20}]]),
  isocurl:[['s',130,75,.2,.8,0,{in:.02,fall:7}],['n',380,900,.3,.3,.08,{in:.1,fall:4}]]});
Object.assign(CALLS,{a_isopod:rep(6,.045,(i,a)=>[['n',1100+i%2*200,700,.025,.4,a,{fall:40}],['s',210-i%2*30,180,.02,.2,a,{fall:40}]])});
