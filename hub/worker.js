/* Draws the hub's cats off the page's own thread, so the stick never waits for them. */
importScripts('cat.js'+self.location.search);
let buffer;const rigs=new Map();
self.onmessage=({data})=>{
  if(data.buffer){buffer=data.buffer;return}
  const {id}=data;if(data.drop){rigs.delete(id);return}
  let r=rigs.get(id);if(!r){const c=new OffscreenCanvas(120,120);rigs.set(id,r={c,rig:HubCat.rig(c,buffer)})}
  if(data.design)r.rig.update(data.design);
  r.rig.draw(data.pose);
  const bitmap=r.c.transferToImageBitmap();
  self.postMessage({id,bitmap,pose:r.rig.pose},[bitmap]);
};
