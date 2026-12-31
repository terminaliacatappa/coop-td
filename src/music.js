/* The music: 8-bit tunes written out as notes and turned into sound on the player's own device, so they add nothing to load.
   They have the voices of an old game console (two pulse waves, a triangle for the bass, noise for the drums) plus a duck.
   SONGS   one per world, and the one for the menus. bpm is its speed; kick, snare and bass are one bar of 16 steps. In bass, 1 is the chord's root, 8 the root an octave up, 5 its fifth.
   parts   [bars of melody, bars of chords, what's special about it], played in turn and then around again without a gap
   melody  note.length for 16 steps: C5.2 is a C in octave 5 for two steps, - is a rest, q is a quack
   chords  one per bar, or two that share it
   duck    the duck sings the melody and the pulse wave does the answers
   swing   how late every other step comes. bell: the melody is struck on toy bells. hat: one bar of cymbal
   thick   a second voice below the melody. arp: a fast ripple of the chord. key: so many semitones higher. fill: ends on a drum roll */
const SONGS={
world1:(()=>{
  const A=['C5.2 E5.2 G5.2 E5.1 G5.1 A5.2 G5.2 E5.4','D5.2 D5.1 E5.1 D5.2 C5.2 -.2 q.2 q.2 -.2','F5.2 A5.2 C6.2 A5.1 C6.1 D6.2 C6.2 A5.4','G5.2 G5.1 A5.1 G5.2 F5.2 -.2 q.2 q.2 -.2',
    'C5.2 E5.2 G5.2 E5.1 G5.1 A5.2 G5.2 E5.4','D5.2 D5.1 E5.1 D5.2 C5.2 -.2 q.2 q.2 -.2','A5.2 A5.1 A5.1 G5.2 A5.2 B5.2 B5.1 B5.1 A5.2 B5.2','C6.2 G5.2 E5.2 C5.2 q.2 q.1 q.1 q.2 -.2'],
  a=['C','G C','F','G','C','G C','F G','C'],
  B=['E5.3 E5.3 E5.2 A5.1 G5.1 E5.2 D5.2 E5.2','G5.3 G5.3 G5.2 B5.1 A5.1 G5.2 E5.2 G5.2','A5.3 A5.3 A5.2 C6.1 A5.1 G5.2 F5.2 A5.2','G5.3 E5.3 G5.2 -.2 q.1 q.1 q.2 q.2',
    'E5.3 E5.3 E5.2 A5.1 G5.1 E5.2 D5.2 E5.2','G5.3 G5.3 G5.2 B5.1 A5.1 G5.2 E5.2 G5.2','A5.1 C6.1 A5.1 C6.1 A5.1 C6.1 A5.1 C6.1 D6.2 C6.2 A5.2 F5.2','G5.1 B5.1 G5.1 B5.1 A5.1 C6.1 A5.1 C6.1 B5.1 D6.1 B5.1 D6.1 G6.2 -.2'],
  b=['Am','Em','F','C','Am','Em','F','G'];
  return{bpm:150,kick:'x.....x.x.......',snare:'....x.......x...',bass:'1.8.5.8.1.8.5.8.',
    parts:[[A,a,{arp:1}],[B,b,{fill:1}],[A,a,{duck:1}],[B,b,{arp:1,thick:1,fill:1}],[A,[...a.slice(0,7),'C F'],{arp:1,thick:1,key:2,fill:1}]]}})(),   // the last bar's F, two semitones up, is the G that leads back to the start in C
/* Worlds 2 and 3 play their first tune until wave 10 starts, then their `b` tune (see jam()) */
// Bishan Park 1: River Walk
world2:{"bpm":118,"swing":0.22,"kick":"x.......x.......","snare":"....x.......x...","bass":"1...5...8...5...","parts":[[["F4.2 A4.2 C5.4 A4.2 G4.2 F4.4","G4.2 A4.2 A#4.2 A4.2 G4.4 -.4","A4.2 C5.2 D5.4 C5.2 A4.2 F4.4","G4.4 E4.2 C4.2 -.4 q.2 q.2","F4.2 A4.2 C5.4 A4.2 G4.2 F4.4","D5.2 C5.2 A4.2 F4.2 G4.4 -.4","A4.2 A#4.2 C5.4 D5.2 C5.2 A4.4","F4.6 -.2 q.2 q.2 -.4"],["F","C","Dm","C","F","A#","F C","F"],{"arp":1}],[["D5.4 C5.2 A4.2 C5.4 A4.4","A#4.4 A4.2 G4.2 A4.8","D5.4 C5.2 A4.2 F4.4 A4.4","G4.6 A4.2 G4.4 -.4","D5.4 C5.2 A4.2 C5.4 A4.4","A#4.4 A4.2 G4.2 F4.4 D4.4","E4.2 F4.2 G4.2 A4.2 A#4.2 C5.2 D5.2 E5.2","F5.8 -.8"],["Dm","A#","Dm","C","Dm","A#","C","F"],{"thick":1,"fill":1}]]},
// Bishan Park 2: Otter Romp
world2b:{"bpm":160,"kick":"x...x.x.x...x...","snare":"....x.......x...","bass":"1.8.1.8.5.8.5.8.","parts":[[["G4.1 G4.1 B4.2 D5.2 B4.2 C5.2 A4.2 -.4","A4.1 A4.1 C5.2 E5.2 C5.2 D5.2 B4.2 -.4","G4.1 G4.1 B4.2 D5.2 G5.2 F#5.2 D5.2 B4.4","C5.2 A4.2 F#4.2 D4.2 q.2 q.1 q.1 q.2 -.2","G4.1 G4.1 B4.2 D5.2 B4.2 C5.2 A4.2 -.4","A4.1 A4.1 C5.2 E5.2 C5.2 D5.2 B4.2 -.4","E5.2 D5.2 C5.2 B4.2 A4.2 B4.2 C5.2 D5.2","G4.4 D4.2 G4.2 q.2 q.2 -.4"],["G","Am D","G","D","G","Am D","C D","G"],{"arp":1}],[["B4.2 B4.1 B4.1 C5.2 D5.2 E5.4 D5.4","C5.2 C5.1 C5.1 B4.2 A4.2 B4.8","B4.2 B4.1 B4.1 C5.2 D5.2 G5.4 E5.4","D5.2 C5.2 B4.2 A4.2 q.2 q.2 q.2 -.2","B4.2 B4.1 B4.1 C5.2 D5.2 E5.4 D5.4","C5.2 C5.1 C5.1 B4.2 A4.2 G4.8","A4.2 B4.2 C5.2 D5.2 E5.2 F#5.2 G5.4","G5.4 D5.4 G4.4 -.4"],["Em","C","Em","D","Em","C","Am D","G"],{"duck":1,"fill":1}]]},
// East Coast Park 1: Sea Breeze
world3:{"bpm":108,"swing":0.3,"bell":1,"kick":"x..x....x..x....","snare":"................","hat":"..x...x...x.x.x.","bass":"1..5..8.1..5..8.","parts":[[["E5.2 D5.2 C5.4 G4.4 A4.4","C5.2 D5.2 E5.4 D5.8","F5.2 E5.2 D5.4 A4.4 B4.4","C5.4 B4.4 G4.8","E5.2 D5.2 C5.4 G4.4 A4.4","C5.2 D5.2 E5.4 G5.8","F5.2 E5.2 D5.2 C5.2 B4.4 D5.4","C5.12 -.4"],["C","C","Dm","G","C","Em","Dm G","C"],{}],[["A4.3 C5.3 E5.2 D5.4 C5.4","G4.3 B4.3 D5.2 C5.4 B4.4","F4.3 A4.3 C5.2 B4.4 A4.4","G4.8 -.8","A4.3 C5.3 E5.2 D5.4 C5.4","E5.3 D5.3 C5.2 B4.4 C5.4","D5.4 C5.4 B4.4 G4.4","C5.8 -.8"],["Am","G","F","G","Am","Em","F G","C"],{"arp":1}]]},
// East Coast Park 2: Sandcastle Rush
world3b:{"bpm":168,"kick":"x...x...x...x...","snare":"....x.......x.x.","bass":"1.5.8.5.1.5.8.5.","parts":[[["D5.2 D5.1 D5.1 A4.2 D5.2 E5.2 F#5.2 E5.2 D5.2","C#5.2 C#5.1 C#5.1 A4.2 C#5.2 D5.2 E5.2 D5.2 C#5.2","B4.2 B4.1 B4.1 G4.2 B4.2 C#5.2 D5.2 C#5.2 B4.2","A4.2 E5.2 C#5.2 A4.2 q.2 q.2 q.2 -.2","D5.2 D5.1 D5.1 A4.2 D5.2 E5.2 F#5.2 E5.2 D5.2","C#5.2 C#5.1 C#5.1 A4.2 C#5.2 D5.2 E5.2 F#5.2 G5.2","F#5.2 E5.2 D5.2 B4.2 G4.2 A4.2 B4.2 C#5.2","D5.4 A4.4 D4.4 -.4"],["D","A","G","A","D","A","G A","D"],{"arp":1}],[["F#5.4 E5.4 D5.4 A4.4","G4.2 B4.2 D5.2 G5.2 F#5.4 E5.4","F#5.4 E5.4 D5.4 B4.4","A4.2 C#5.2 E5.2 A5.2 G5.4 E5.4","F#5.4 E5.4 D5.4 A4.4","G4.2 B4.2 D5.2 G5.2 F#5.4 D5.4","E5.2 F#5.2 G5.2 F#5.2 E5.2 D5.2 C#5.2 E5.2","D5.8 q.2 q.2 -.4"],["D","G","Bm","A","D","G","Em A","D"],{"duck":1,"fill":1}]]},
world4:{bpm:112,swing:.18,bell:1,kick:'x.....x...x.....',snare:'....x.......x...',bass:'1.....5.8...5...',parts:[
  [['A4.3 D5.1 -.2 F5.2 E5.3 D5.1 A4.4','C5.3 G4.1 A4.4 -.2 G4.2 C5.4','D5.2 F5.2 A5.3 G5.1 F5.4 D5.4','E5.6 -.2 C5.3 A4.1 G4.4',
    'A4.3 D5.1 -.2 F5.2 E5.3 D5.1 A4.4','C5.3 G4.1 A4.4 -.2 D5.2 E5.4','F5.2 A5.2 G5.3 E5.1 D5.3 C5.1 A4.4','D5.8 -.4 A4.2 G4.2'],
    ['Dm','C','A#','Am','Dm','C','F C','Dm'],{}],
  [['A5.3 F5.3 E5.2 D5.4 A4.4','G4.2 C5.4 D5.2 E5.6 -.2','F5.3 D5.3 A4.2 A#4.4 D5.4','E5.4 C#5.2 A4.2 -.8'],
    ['F','C','A#','A'],{arp:1,fill:1}]]},
world5:{bpm:132,kick:'x...x..x..x...x.',snare:'....x.......x...',bass:'1..5..8...5.1...',parts:[
  [['E4.2 B4.2 -.2 G4.2 E5.3 B4.1 A4.4','D5.2 B4.2 G4.2 D4.2 -.4 A4.2 B4.2','C5.4 G4.2 E4.2 A4.3 C5.1 E5.4','F#5.2 E5.2 D5.2 A4.2 B4.6 -.2',
    'E4.2 B4.2 -.2 G4.2 E5.3 B4.1 A4.4','D5.2 B4.2 G4.2 D4.2 -.4 G4.2 A4.2','C5.2 E5.2 G5.4 F#5.2 D5.2 B4.4','E5.6 B4.2 G4.4 -.4'],
    ['Em','G','C Am','D','Em','G','C D','Em'],{arp:1}],
  [['G5.3 E5.1 C5.4 -.2 G4.2 C5.4','A5.3 F#5.1 D5.4 -.2 A4.2 D5.4','B5.2 G5.2 E5.4 G5.2 F#5.2 E5.4','D#5.4 B4.2 F#4.2 B4.4 -.4'],
    ['C','D','Em','B'],{thick:1,fill:1}]]},
menu:(()=>{
  const A=['C5.2 E5.2 G5.2 E5.1 G5.1 A5.2 G5.2 E5.4','D5.2 D5.1 E5.1 D5.2 C5.2 -.8','F5.2 A5.2 C6.2 A5.1 C6.1 D6.2 C6.2 A5.4','G5.2 G5.1 A5.1 G5.2 F5.2 -.8','C5.2 E5.2 G5.2 E5.1 G5.1 A5.2 G5.2 E5.4','D5.2 D5.1 E5.1 D5.2 C5.2 -.8','A5.2 A5.2 G5.2 A5.2 B5.4 A5.2 B5.2','C6.4 G5.4 E5.4 q.2 q.2'],a=['C','G C','F','G','C','G C','F G','C'],
  B=['E5.6 A5.2 G5.4 E5.4','G5.6 B5.2 A5.4 G5.4','A5.6 C6.2 A5.4 F5.4','G5.8 E5.4 -.4','E5.6 A5.2 G5.4 E5.4','G5.6 B5.2 D6.4 B5.4','C6.4 A5.4 F5.4 A5.4','G5.4 A5.4 B5.4 -.4'],b=['Am','Em','F','C','Am','Em','F','G'];
  return{bpm:96,swing:.3,bell:1,kick:'x.........x.....',snare:'................',hat:'..x...x...x...x.',bass:'1.....5...8.....',parts:[[A,a,{}],[B,b,{arp:1}]]}})(),
};
// Late waves reprise each habitat theme with a faster pulse and a second voice.
for(const key of ['world4','world5']){
  const song=SONGS[key];
  SONGS[key+'b']={...song,bpm:song.bpm+30,kick:'x...x.x.x...x.x.',bass:'1.5.8.5.1.8.5.8.',
    parts:song.parts.map(([tune,chords,o])=>[tune,chords,{...o,thick:1,arp:1}])}
}
/* Worlds 6 and 7: a pair each. X plays until wave 10, Xb from wave 10. Uses compose() as it is: no new voices or options. */
Object.assign(SONGS,{
// World 6: Duck on Holiday
world6:(()=>{
  const A=['A#4.2 D#5.1 D#5.1 G5.3 F5.1 D#5.2 C5.2 q.2 q.2','C5.2 D#5.1 D#5.1 G#5.3 G5.1 F5.2 D#5.2 q.2 q.2','D5.2 F5.1 F5.1 A#5.3 G#5.1 F5.2 G5.2 F5.2 D5.2','D#5.3 A#4.3 D#5.2 -.2 q.1 q.1 q.2 q.2',
    'A#4.2 D#5.1 D#5.1 G5.3 F5.1 D#5.2 C5.2 q.2 q.2','C5.2 D#5.1 D#5.1 G#5.3 G5.1 F5.2 D#5.2 q.2 q.2','C6.3 C6.3 G#5.2 A#5.3 A#5.3 F5.2','D#5.2 G5.1 A#5.1 D#6.4 q.2 q.1 q.1 q.2 -.2'],
  a=['D# Cm','G# Fm','A#','D#','D# Cm','G# Fm','G# A#','D#'],
  B=['G5.3 D#5.3 C5.2 D#5.6 -.2','D5.3 F5.3 G5.2 A#5.6 -.2','D#5.3 G#5.3 A#5.2 C6.6 -.2','A#5.3 G#5.3 F5.2 -.2 q.1 q.1 q.2 q.2','G5.3 D#5.3 C5.2 D#5.6 -.2','D5.3 F5.3 G5.2 A#5.4 D6.4','F5.2 G5.2 G#5.2 G5.2 F5.2 G#5.2 C6.4','D6.3 C6.3 A#5.2 F5.2 G#5.2 F5.2 D5.2'],
  C=['C6.2 C6.2 D#5.2 G#5.2 q.2 q.2 q.2 -.2','A#5.2 A#5.2 D#5.2 G5.2 q.2 q.2 q.2 -.2','G#5.2 G#5.2 D5.2 F5.2 q.1 q.1 q.2 q.1 q.1 q.2','G5.3 F5.3 G5.2 D#5.4 -.4',
    'C6.2 C6.2 D#5.2 G#5.2 q.2 q.2 q.2 -.2','A#5.2 A#5.2 D#5.2 G5.2 q.2 q.2 q.2 -.2','A#5.2 A#5.2 F5.2 G#5.2 A#5.2 C6.2 D6.2 A#5.2','D#6.4 A#5.2 G5.2 D#5.2 q.1 q.1 q.2 -.2'];
  return{bpm:140,kick:'x.....x...x.....',snare:'...x..x....x..x.',bass:'1..1..5.8..8..5.',
    parts:[[A,a,{arp:1}],[B,['Cm','Gm','G#','A#','Cm','Gm','Fm','A#'],{thick:1,fill:1}],[A,a,{duck:1}],[C,['G#','D#','A#','D#','G#','D#','A#','D#'],{arp:1,thick:1}]]}})(),
// World 6, late waves: All Ducks on Deck. The same hook turns to C minor, then comes back in the major at full speed
world6b:(()=>{
  const A=['G4.2 C5.1 C5.1 D#5.3 D5.1 C5.2 D#5.2 q.2 q.2','G#4.2 C5.1 C5.1 D#5.3 F5.1 D#5.2 C5.2 q.2 q.2','A#4.2 D5.1 D5.1 F5.3 G5.1 F5.2 D5.2 q.2 q.2','G5.2 F5.2 D#5.2 D5.2 C5.2 q.1 q.1 q.2 -.2',
    'G4.2 C5.1 C5.1 D#5.3 D5.1 C5.2 D#5.2 q.2 q.2','G#4.2 C5.1 C5.1 D#5.3 F5.1 G#5.2 F5.2 D#5.2 C5.2','F5.2 G#5.2 C6.2 G#5.2 G5.2 B5.2 D6.2 B5.2','C6.2 G5.1 G5.1 D#5.2 C5.2 q.2 q.1 q.1 q.2 -.2'],
  a=['Cm','G#','A#','Cm','Cm','G#','Fm G','Cm'],
  B=['C6.1 C6.1 C6.2 G5.2 D#5.2 q.2 q.2 q.2 -.2','D#6.2 D6.2 C6.2 G5.2 D#5.4 -.4','C6.1 C6.1 C6.2 G#5.2 F5.2 q.2 q.2 q.2 -.2','F6.2 D#6.2 C6.2 G#5.2 F5.4 -.4',
    'G#5.3 C6.3 D#6.2 C6.3 G#5.3 D#5.2','A#5.3 D6.3 F6.2 D6.3 A#5.3 F5.2','G5.2 G5.1 G5.1 B5.2 G5.2 D6.2 D6.1 D6.1 B5.2 G5.2','F6.2 D6.2 B5.2 G5.2 q.1 q.1 q.1 q.1 q.2 -.2'],
  C=['A#4.2 D#5.1 D#5.1 G5.3 F5.1 D#5.2 G5.2 A#5.4','C5.2 D#5.1 D#5.1 G#5.3 G5.1 F5.2 G#5.2 C6.4','D5.2 F5.1 F5.1 A#5.3 G#5.1 F5.2 A#5.2 D6.4','D#6.2 D6.1 D#6.1 A#5.2 G5.2 q.2 q.1 q.1 q.2 -.2',
    'A#4.2 D#5.1 D#5.1 G5.3 F5.1 D#5.2 G5.2 A#5.4','C5.2 D#5.1 D#5.1 G#5.3 G5.1 F5.2 G#5.2 C6.4','C6.2 C6.1 C6.1 G#5.2 D#5.2 D6.2 D6.1 D6.1 A#5.2 F5.2','G5.2 B5.2 D6.2 B5.2 G5.2 D5.2 B4.2 D5.2'];
  return{bpm:170,kick:'x...x..xx...x.x.',snare:'....x.......x..x',bass:'1.1.8.1.1.8.5.8.',
    parts:[[A,a,{arp:1}],[B,['Cm','Cm','Fm','Fm','G#','A#','G','G'],{thick:1,fill:1}],[A,a,{duck:1}],[C,['D#','G# Fm','A#','D#','D#','G# Fm','G# A#','G'],{arp:1,thick:1,fill:1}]]}})(),
// World 7: Duckchair Shuffle
world7:(()=>{
  const A=['D#5.1 D#5.1 D#5.2 q.2 C5.1 D#5.1 G#5.2 D#5.2 q.2 -.2','F5.1 F5.1 F5.2 q.2 C5.1 F5.1 G#5.2 F5.2 q.2 -.2','F5.1 F5.1 F5.2 q.2 F5.1 G#5.1 C#6.2 G#5.2 F5.2 C#5.2','D#5.1 F5.1 G5.2 A#5.2 G5.2 q.1 q.1 q.2 q.2 -.2',
    'D#5.1 D#5.1 D#5.2 q.2 C5.1 D#5.1 G#5.2 D#5.2 q.2 -.2','F5.1 F5.1 F5.2 q.2 C5.1 F5.1 G#5.2 F5.2 q.2 -.2','C#6.1 C#6.1 C#6.2 G#5.2 F5.2 A#5.1 A#5.1 A#5.2 G5.2 D#5.2','G#5.2 C6.1 D#6.1 G#5.4 q.2 q.1 q.1 q.2 -.2'],
  a=['G#','Fm','C#','D#','G#','Fm','C# D#','G#'],
  B=['G#5.4 F5.3 G#5.1 C#6.4 G#5.4','D#6.3 C6.1 G#5.4 D#5.4 q.2 q.2','A#5.4 F5.3 A#5.1 C#6.4 A#5.4','G5.3 A#5.1 D#6.4 A#5.2 q.2 q.2 -.2','G#5.4 F5.3 G#5.1 C#6.4 G#5.4','D#6.3 C6.1 G#5.4 C6.4 D#6.4','C#6.2 A#5.2 F5.2 A#5.2 G5.2 A#5.2 D#6.4','G5.2 G5.1 G5.1 A#5.2 G5.2 D#5.4 -.4'];
  return{bpm:104,swing:.38,kick:'x..x....x..x....',snare:'....x..x....x...',hat:'..xx..x...xx..x.',bass:'1..18...5..58...',
    parts:[[A,a,{arp:1}],[B,['C#','G#','A#m','D#','C#','G#','A#m D#','D#'],{thick:1}],[A,a,{duck:1,arp:1}]]}})(),
// World 7, late waves: Duck, Duck, Boom. Two quacks, then a rocket; the shuffle's hook comes back straight and fast
world7b:(()=>{
  const A=['F5.1 F5.1 F5.2 q.2 q.2 C6.3 G#5.1 F5.2 C5.2','F5.1 F5.1 F5.2 q.2 q.2 C#6.3 G#5.1 F5.2 C#5.2','G5.1 G5.1 G5.2 q.2 q.2 D#6.3 A#5.1 G5.2 D#5.2','E5.2 G5.2 C6.2 G5.2 q.1 q.1 q.2 q.2 -.2',
    'F5.1 F5.1 F5.2 q.2 q.2 C6.3 G#5.1 F5.2 C5.2','F5.1 F5.1 F5.2 q.2 q.2 C#6.3 G#5.1 F5.2 C#5.2','F5.1 F5.1 G#5.2 C#6.2 G#5.2 G5.1 G5.1 A#5.2 D#6.2 A#5.2','C6.2 G#5.1 C6.1 F5.4 q.2 q.1 q.1 q.2 -.2'],
  a=['Fm','C#','D#','C','Fm','C#','C# D#','Fm'],
  B=['C#6.2 A#5.2 F5.2 A#5.2 C#6.3 C6.1 A#5.4','C6.2 G#5.2 F5.2 G#5.2 C6.3 A#5.1 G#5.4','G#5.2 G#5.1 G#5.1 C#6.2 G#5.2 F6.4 C#6.4','E6.3 C6.1 G5.4 q.2 q.2 q.2 -.2','C#6.2 A#5.2 F5.2 A#5.2 C#6.3 C6.1 A#5.4','C6.2 G#5.2 F5.2 G#5.2 C6.3 A#5.1 G#5.4','G5.1 G#5.1 A#5.2 D#6.2 A#5.2 G5.1 G#5.1 A#5.2 D#6.4','C6.1 G5.1 C6.1 G5.1 E6.1 C6.1 E6.1 C6.1 G5.2 E5.2 C5.2 -.2'],
  C=['D#5.1 D#5.1 D#5.2 q.2 C5.1 D#5.1 G#5.2 D#5.2 q.2 -.2','F5.1 F5.1 F5.2 q.2 C5.1 F5.1 G#5.2 F5.2 q.2 -.2','F5.1 F5.1 F5.2 q.2 F5.1 G#5.1 C#6.2 G#5.2 F5.2 C#5.2','D#5.1 F5.1 G5.2 A#5.2 G5.2 q.1 q.1 q.2 q.2 -.2',
    'D#5.1 D#5.1 D#5.2 q.2 C5.1 D#5.1 G#5.2 D#5.2 q.2 -.2','F5.1 F5.1 F5.2 q.2 C5.1 F5.1 G#5.2 F5.2 q.2 -.2','C#6.1 C#6.1 C#6.2 G#5.2 F5.2 A#5.1 A#5.1 A#5.2 G5.2 D#5.2','G#5.2 C6.1 D#6.1 G#5.4 G5.2 E5.2 G5.2 C6.2'];
  return{bpm:146,kick:'x..xx...x..xx.x.',snare:'....x.......x...',bass:'1.1.1.8.1.1.5.8.',
    parts:[[A,a,{arp:1}],[B,['A#m','Fm','C#','C','A#m','Fm','D#','C'],{thick:1,fill:1}],[A,a,{duck:1}],[C,['G#','Fm','C#','D#','G#','Fm','C# D#','G# C'],{arp:1,thick:1,fill:1}]]}})(),
});
const chordOf=c=>{const m=c.at(-1)==='m',r=midi((m?c.slice(0,-1):c)+'0')%12;return[r,r+(m?3:4),r+7]};
const midi=n=>12*(+n.at(-1)+1)+{C:0,D:2,E:4,F:5,G:7,A:9,B:11}[n[0]]+(n[1]==='#'?1:0),hertz=m=>440*2**((m-69)/12);
/* Works through a song a few notes at a time and hands back control in between, so the game can do it in small bites. Its last value is the finished
   loop. Sounds that ring past the end carry on at the beginning, which is what makes the loop seamless. */
function*compose(song,rate){
  const step=15/song.bpm,bars=song.parts.reduce((n,p)=>n+p[0].length,0),N=Math.round(bars*16*step*rate),out=new Float32Array(N);
  const put=(at,sec,f)=>{const i0=Math.round((at+(at%2>=1?song.swing||0:0))*step*rate),n=Math.round(sec*rate);for(let i=0;i<n;i++)out[(i0+i)%N]+=f(i/rate,i/n)};
  const soft=(k,t)=>Math.min(1,t/.002)*Math.min(1,(1-k)*12);   // no clicks at either end
  /* A pulse wave with its corners rounded off just enough not to whistle */
  const blep=(p,d)=>p<d?(p/=d,p+p-p*p-1):p>1-d?(p=(p-1)/d,p*p+p+p+1):0;
  const pulse=(at,len,m,duty,vol,fall=5,shake=0)=>{let p=0;const f=hertz(m);put(at,len*step*.92,(t,k)=>{const d=f*(1+(shake&&t>.12?.007*Math.sin(t*38):0))/rate;p=(p+d)%1;
    return vol*soft(k,t)*(.35+.65*Math.exp(-t*fall))*((p<duty?1:-1)+blep(p,d)-blep((p+1-duty)%1,d)+1-2*duty)})};
  const bass=(at,len,m)=>{let p=0;const d=hertz(m)/rate;put(at,len*step*.85,(t,k)=>{p=(p+d)%1;return soft(k,t)*(.34*(4*Math.abs(p-.5)-1)+.05*Math.sign(p-.5))})};
  /* The duck: a thin buzz that jumps up and sags, sent through two resonances shaped like an open beak */
  const quack=(at,len,m,vol=1,sing)=>{let p=0;const f=hertz(m),z=[[0,0],[0,0]];put(at,Math.max(.11,len*step*.9),(t,k)=>{const d=f*(sing?1+.05*Math.exp(-t*60)-.1*Math.max(0,k-.75):.86+.3*Math.sin(Math.min(1,k*1.5)*Math.PI*.8))/rate;p=(p+d)%1;const x=(p<.12?1:-.136);let y=0;
    [[1050+500*Math.sin(k*Math.PI),.16],[2500,.12]].forEach(([c,q],i)=>{const g=2*Math.sin(Math.PI*c/rate),s=z[i];s[0]+=g*s[1];s[1]+=g*(x-s[0]-2*q*s[1]);y+=s[1]*(i?.6:1)});
    return vol*soft(k,t)*(.6*y+.12*x)*(1-.3*k)})};
  /* A struck bar, like a toy gamelan */
  const bell=(at,m,vol)=>put(at,.45,(t,k)=>{const w=2*Math.PI*hertz(m)*t;return vol*soft(k,t)*(Math.sin(w)*Math.exp(-t*8)+.45*Math.sin(w*2)*Math.exp(-t*11)+.3*Math.sin(w*4.1)*Math.exp(-t*30))});
  let seed=1;const noise=()=>(seed=seed*16807%2147483647)/1073741823-1;
  const hiss=(at,sec,vol,every,fall)=>{let v=0,c=0,last=0;put(at,sec,(t,k)=>{if(c--<=0){last=v;v=noise();c=every-1}return vol*soft(k,t)*Math.exp(-t*fall)*(every>1?v:v-last)})};
  const hat=(at,v=1)=>hiss(at,.05,.07*v,1,70),snare=(at,v=1)=>{hiss(at,.14,.2*v,3,24);put(at,.07,(t,k)=>.2*v*soft(k,t)*Math.sin(2*Math.PI*(210*t-500*t*t)))},kick=at=>{put(at,.13,(t,k)=>.55*soft(k,t)*Math.sin(2*Math.PI*(52*t+4.2*(1-Math.exp(-t*32)))))};
  let bar=0;
  for(const[tune,chords,o]of song.parts)for(let i=0;i<tune.length;i++,bar++){const at=bar*16,key=o.key||0,cs=chords[i].split(' '),chord=s=>chordOf(cs[s*cs.length>>4]).map(n=>n+key),roll=o.fill&&i===tune.length-1;
    let s=0;for(const w of tune[i].split(' ')){const[n,l]=w.split('.'),len=+l,c=chord(s);
      if(n==='q'){const m=60+c[0]%12;o.duck?pulse(at+s,len*.7,m+12,.5,.12,9):quack(at+s,len,m+(s%4?0:2),.8)}
      else if(n!=='-'){const m=midi(n)+key;
        if(o.duck)quack(at+s,len,m-12,.85,1);
        else{if(song.bell){bell(at+s,m,.42);pulse(at+s,len,m,.125,.05,9)}else pulse(at+s,len,m,.25,.19,4,len>2);pulse(at+s+3,len,m,.125,.045);   // and its echo
          if(o.thick){let h=m-3;while(!c.some(x=>(x-h)%12===0))h--;pulse(at+s,len,h,.5,.07,5)}}}
      s+=len;yield bar/bars}
    for(let s=0;s<16;s++){const c=chord(s),w=song.bass[s];
      if(w!=='.'){const low=48+c[0]%12;bass(at+s,2,w==='8'?low+12:w==='5'?low+7-(low>55?12:0):low)}
      if(o.arp)pulse(at+s,1,60+c[[0,1,2,1][s%4]]%12+(s%8>3?12:0),.125,.035,12);
      if(song.kick[s]==='x'&&!(o.duck&&s%4))kick(at+s);
      if(roll&&s>=8)snare(at+s,.4+.6*(s-8)/7);else if(song.snare[s]==='x')snare(at+s);
      if(song.hat){if(song.hat[s]==='x')hat(at+s,s%4===2?.7:.35)}else if(s%4===2)hat(at+s);else if(!o.duck&&s%2)hat(at+s,.35);
      if(s%4===3)yield bar/bars}}
  /* Evened out, then as loud as it goes */
  let top=0;for(let i=0;i<N;i++){out[i]=Math.tanh(out[i]*1.15);top=Math.max(top,Math.abs(out[i]));if(i%5e4===0)yield 1}
  for(let i=0;i<N;i++){out[i]*=.89/top;if(i%1e5===0)yield 1}
  return out}

/* ---------- playing it ---------- */
/* Browsers only allow sound after a tap, and iPhones may take it away again (a call, another app), so every tap asks for it back if it's gone.
   jam() runs every frame and compares what should be heard with what is: one tune in the menus, another from the start of a stage until it's left.
   Tunes fade out under each other, and step back while something is won, lost or pulled. */
const TUNE_RATE=32000,reels={};
var tuneWave=0;   // the wave on this screen, set by hud(), so every player's tune changes at wave 10
let ears=null,amp=null,loop=null,baking=false,rest=0;   // reels: the finished tunes. loop: the one playing. rest: when to stop the audio altogether
const loud=()=>save.set.sound&&save.set.music?(save.vol.music/100)**2*.8:0;
function wakeSound(){if(!loud()&&!level())return;if(!ears)try{ears=new(window.AudioContext||window.webkitAudioContext)();if(navigator.audioSession)navigator.audioSession.type='ambient';   // ambient: the player's own music keeps playing, and the silent switch works
    amp=ears.createGain();amp.gain.value=0;amp.connect(ears.destination)}catch{ears=null;return}
  if(ears.state!=='running')ears.resume().catch(()=>{});rest=Math.max(rest,now()+3000)}
for(const e of['touchend','click','keydown'])addEventListener(e,wakeSound,true);
async function bake(name){baking=true;
  const g=compose(SONGS[name],TUNE_RATE);
  let r,t=now();while(!(r=g.next()).done)if(now()-t>5){await new Promise(f=>setTimeout(f,8));t=now()}
  const b=ears.createBuffer(1,r.value.length,TUNE_RATE);b.getChannelData(0).set(r.value);reels[name]=b;baking=false}
const pulling=()=>!$('sheet').hidden&&$('sheet').classList.contains('pull');
function jam(){if(!ears)return;const t=ears.currentTime,stage=!$('bot').hidden,v=loud()*(now()<hushed?.25:pulling()?.4:1),base=M.song||(SONGS['world'+M.world]?'world'+M.world:'world1'),tune=tuneWave>=10&&SONGS[base+'b']?base+'b':base,god=godMusic(stage),want=loud()&&!god?stage?tune:'menu':'';
  if(loop&&loop.name!==want){loop.fade.gain.setTargetAtTime(0,t,.12);loop.src.stop(t+.8);loop=null;rest=Math.max(rest,now()+1000)}
  if(want&&!loop&&reels[want]){const src=ears.createBufferSource(),fade=ears.createGain();src.buffer=reels[want];src.loop=true;src.connect(fade);fade.connect(amp);src.start();loop={src,fade,name:want};ears.resume().catch(()=>{})}
  if((want||god)&&!baking){const n=[want||tune,'menu',tune,base+'b'].find(n=>SONGS[n]&&!reels[n]);if(n)bake(n)}
  if(loop&&loop.intense!==bossBeat){loop.intense=bossBeat;loop.src.playbackRate.setTargetAtTime(bossBeat?1.075:1,t,.3)}
  if(v!==amp.v){amp.gain.cancelScheduledValues(t);amp.gain.setTargetAtTime(v,t,.06);amp.v=v}
  if(loop||god||stage&&level())rest=0;else if(!rest)rest=now()+1500;else if(now()>rest&&ears.state==='running')ears.suspend().catch(()=>{});
  rehearse()}
document.addEventListener('visibilitychange',()=>{if(ears)(document.hidden?ears.suspend():ears.resume()).catch(()=>{})});
/* The note beside Menu silences everything in the middle of a fight, the effects too */
function hush(){const on=!!(loud()||level()),b=$('hush');b.setAttribute('aria-pressed',on);b.classList.toggle('off',!on)}
$('hush').onclick=()=>{if(loud()||level())save.set.sound=0;else{save.set.sound=1;if(!loud()&&!level()){save.set.music=1;save.vol.music=save.vol.fx=70}}keep();hush();wakeSound()};
/* A volume slider in Settings moved. While all is silent both stand at 0, so moving one leaves the other there. */
function volume(k,v){if(!save.set.sound){save.set.sound=1;if(k==='music')save.vol.fx=0;else save.set.music=0}if(k==='music'){save.set.music=v?1:0;if(v)save.vol.music=v}else save.vol.fx=v;keep();hush();wakeSound()}
