import {readFileSync} from 'node:fs';
import {runInNewContext,Script} from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function boot(hash=''){
  const nodes={boot:{remove(){this.removed=true}},bootText:{},bootRetry:{hidden:true}},timers=new Map();
  const ctx={URL,URLSearchParams,window:{},location:{hash,search:'',href:'https://example.org/?telegram=1'+hash,replace(u){this.next=u}},
    setTimeout(fn,ms){timers.set(ms,fn);return ms},clearTimeout(ms){timers.delete(ms)},
    document:{getElementById:id=>nodes[id],createElement:()=>({}),head:{appendChild(s){ctx.script=s}}}};
  const api=runInNewContext(scripts[0]+';catappaBoot',ctx);
  return {api,ctx,nodes,timers}
}
test('built game starts independently of remote fonts in a regular browser',async()=>{
  for(const script of scripts)new Script(script);
  assert.match(html,/fonts.googleapis.com[^>]+media="print"/);
  assert.ok(html.indexOf('id="boot"')<html.indexOf(scripts[1]));
  const {api,ctx,nodes,timers}=boot();
  await api.sdk;assert.equal(ctx.script,undefined);
  api.ready();assert.ok(nodes.boot.removed);assert.equal(timers.size,0)
});
test('Telegram SDK success, failure and timeout all unblock startup',async()=>{
  for(const outcome of ['onload','onerror','timeout']){
    const {api,ctx,nodes,timers}=boot('#tgWebAppVersion=8.0');
    assert.equal(ctx.script.async,true);
    if(outcome==='timeout')timers.get(4000)();else ctx.script[outcome]();
    await api.sdk;
    timers.get(15000)();assert.equal(nodes.bootRetry.hidden,false);
    nodes.bootRetry.onclick();const url=new URL(ctx.location.next);
    assert.equal(url.hash,ctx.location.hash);assert.equal(url.searchParams.get('telegram'),'1');assert.ok(url.searchParams.has('reload'))
  }
});
test('startup page loads versioned artwork separately and retries only missing sheets',()=>{
  assert.ok(Buffer.byteLength(html)<1600000);
  const urls=[...html.matchAll(/'(src\/[a-z]+\.webp)\?v=([a-f0-9]{12})'/g)];
  assert.equal(urls.length,5);
  const artwork=urls.map(([url,path])=>{
    assert.equal(readFileSync(new URL('../'+path,import.meta.url),'ascii').slice(0,4),'RIFF');
    return [{naturalWidth:0,complete:false},url.slice(1,-1)]
  });
  const small=[];
  let entered=0,prepared=0,screen='',timer;
  const retry={},ctx={artwork,Image:class{constructor(){small.push(this)}},show:(_,s)=>screen=s,$:()=>retry,drawn:()=>prepared++,enterGame:()=>entered++,
    setTimeout:f=>{timer=f},clearTimeout(){}};
  runInNewContext(html.slice(html.indexOf('const previews=new Map()'),html.indexOf('const cv=$(\'cv\')'))+html.slice(html.indexOf('let waitingForArt='),html.indexOf('/* The plant whose base')),ctx);
  for(const [im] of artwork.slice(0,4)){im.naturalWidth=100;im.complete=true;im.onload()}
  assert.equal(screen,'');
  ctx.waitForArt();assert.match(screen,/4\/5/);
  timer();assert.match(screen,/Retry/);
  retry.onclick();
  assert.equal(artwork[0][0].src,artwork[0][1]);
  const last=artwork[4][0];assert.match(last.src,/retry=/);
  last.naturalWidth=100;last.complete=true;last.onload();last.onload();
  assert.equal(entered,1);assert.equal(prepared,1)
});
test('all five external requests can stall and the game still opens once, then upgrades in place',()=>{
  const small=[],artwork=[...html.matchAll(/'(src\/[a-z]+\.webp\?v=[a-f0-9]{12})'/g)].map(m=>[{complete:false,naturalWidth:0},m[1]]);
  let entered=0;
  const ctx={artwork,Image:class{constructor(){small.push(this)}},show(){},setTimeout(){},clearTimeout(){},mug:['preview'],PLANT:[],sky:artwork[4][0],HOLY:{wake(){}},$:()=>({dataset:{}}),bar(){},drawn(){},enterGame(){entered++}};
  runInNewContext(html.slice(html.indexOf('const previews=new Map()'),html.indexOf("const cv=$('cv')"))+html.slice(html.indexOf('let waitingForArt='),html.indexOf('/* The plant whose base')),ctx);
  ctx.waitForArt();
  assert.equal(small.length,5);
  for(const image of small){
    const buf=Buffer.from(image.src.split(',')[1],'base64');
    assert.equal(buf.toString('ascii',8,12),'WEBP');
    image.naturalWidth=128;image.naturalHeight=200;image.onload()
  }
  assert.equal(entered,1);
  for(const [i,[image]] of artwork.entries()){
    const preview=ctx.availableArt(image);
    assert.equal(preview,small[i]);
    assert.ok(preview.atlasX>0&&preview.atlasY>0);
    ctx.drawFrame({drawImage:(...args)=>assert.deepEqual(args,[preview,preview.atlasX,preview.atlasY,2*preview.atlasX,2*preview.atlasY,1,2,3,4])},preview,1,1,2,2,1,2,3,4);
    image.complete=true;image.naturalWidth=1024;image.onload();
    assert.equal(ctx.availableArt(image),image)
  }
  assert.equal(entered,1)
});
