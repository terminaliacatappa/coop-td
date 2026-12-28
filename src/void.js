// Bake the resident once at startup with the same paper cat renderer as the animal atlas.
const deckSheet=(()=>{
  /*CAT_PAINTER*/
  CATS.void={z:1.07,fat:1.12,ear:1.1,tip:true,coat:'#8995a2',dark:'#374052',belly:'#fff7e7',eye:'#b5d24b',mark:'tabby',tail:'kink'};
  const sheet=document.createElement('canvas'),g=sheet.getContext('2d');
  sheet.width=144*7;sheet.height=112*2;
  let frame=0;
  function paint(name,draw){
    const x=frame%7*144,y=Math.floor(frame/7)*112;
    (ART[name]||=[]).push([x,y,144,112,72,94]);frame++;
    g.save();g.translate(x+72,y+94);g.scale(2,2);draw();g.restore()
  }
  function box(catInside){
    paper(g,PX);poly(g,[[-21,-16],[-13,-22],[21,-19],[15,-11]],'#98562f');
    poly(g,[[-21,-16],[15,-14],[21,-19],[20,-3],[14,1],[-19,-1]],'#b97039');
    flat(g);poly(g,[[-21,-16],[-26,-21],[-17,-25],[-13,-22]],'#efbc75');
    poly(g,[[15,-14],[21,-19],[26,-14],[20,-9]],'#efbc75');
    if(catInside){
      g.save();g.translate(-4,-5);cat(g,'void',0);g.restore()
    }
    poly(g,[[-21,-16],[15,-14],[14,1],[-19,-1]],'#e3a45d');
    poly(g,[[-21,-16],[15,-14],[14,-10],[-22,-12]],'#ffd991');
    poly(g,[[-16,-15],[-11,-15],[-11,-1],[-16,-1]],'#f7ce8e');
    el(g,3,-5,2.7,2,0,'#98562f');
    for(const x of [0,3,6])el(g,x,x===3?-9:-8,1,1.25,0,'#98562f');
    if(catInside)for(const x of [-4,6])el(g,x,-14,2.8,2,0,'#fff7e7')
  }
  for(let i=0;i<9;i++)paint('a_void',()=>i<2?box(true):cat(g,'void',i));
  paint('d_void',()=>box(false));
  for(let i=0;i<2;i++)paint('d_meal',()=>{
    const C=CATS.void;
    tail(g,C,[[-12,-4],[-23,-1],[-27,-7],[-24,-13+i*4]]);
    catBody(g,C,-8,-9,12,9,0);
    for(const x of [-14,-1])el(g,x,-2,4,2,0,C.belly);
    catHead(g,C,4,-14+i*3,{tilt:.25,shut:i});
    poly(g,[[4,-5],[23,-5],[20,1],[7,1]],'#c94969');
    el(g,13.5,-5,9.5,3,0,'#ff9eac');el(g,13.5,-5,7,2,0,'#8d4d34');
    for(const x of [10,14,17])el(g,x,-6,1.6,1.1,0,'#f1bc71')
  });
  paint('d_resident',()=>cat(g,'void',0));
  return sheet
})();
