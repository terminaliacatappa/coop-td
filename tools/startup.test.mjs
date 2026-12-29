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
