import { DurableObject } from 'cloudflare:workers';

// Only explicitly listed games enter the directory. No gameplay or save traffic.
const origin='https://terminaliacatappa.github.io';
export default {
  async fetch(req,env){
    const from=req.headers.get('Origin');
    if(from!==origin&&!(env.LOCAL==='1'&&/^http:\/\/127\.0\.0\.1:\d+$/.test(from)))return new Response(null,{status:403});
    const headers={'Access-Control-Allow-Origin':from,'Access-Control-Allow-Headers':'Content-Type,Authorization',
      'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Max-Age':'600','Cache-Control':'no-store','Vary':'Origin'};
    const url=new URL(req.url);
    if(url.pathname!=='/rooms')return new Response(null,{status:404});
    if(req.method==='OPTIONS')return new Response(null,{headers});
    const version=url.searchParams.get('v');
    if(!/^\d{1,5}$/.test(version))return new Response(null,{status:400,headers});
    const room=env.ROOMS.get(env.ROOMS.idFromName(version));
    let result;
    if(req.method==='GET'){
      const bearer=req.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
      let viewer;
      if(bearer){
        const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(bearer));
        const key=Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');
        viewer=await env.DB.prepare('SELECT player FROM sessions WHERE token=? AND expires>?').bind(key,Date.now()).first('player');
        if(!viewer)return new Response(null,{status:401,headers})
      }else{
        const guest=url.searchParams.get('guest');
        viewer=guest&&/^[a-f0-9-]{36}$/.test(guest)?guest:'legacy:'+req.headers.get('CF-Connecting-IP')
      }
      result=await room.fetch(req.url,{headers:{'X-Viewer':viewer}})
    }else result=await room.fetch(req);
    return new Response(result.body,{status:result.status,headers:{...headers,'Content-Type':'application/json'}})
  }
};
export class Rooms extends DurableObject {
  async fetch(req){
    if(req.method==='GET'){
      const sql=this.ctx.storage.sql,now=Date.now(),viewer=req.headers.get('X-Viewer');
      sql.exec('CREATE TABLE IF NOT EXISTS cooldown(viewer TEXT PRIMARY KEY, until_ms INTEGER)');
      const last=sql.exec('SELECT until_ms FROM cooldown WHERE viewer=?',viewer).toArray()[0];
      if(last?.until_ms>now)return Response.json({retry:last.until_ms-now},{status:429});
      sql.exec('DELETE FROM cooldown WHERE until_ms<=?',now);
      sql.exec('INSERT INTO cooldown VALUES(?,?)',viewer,now+10000);
      const list=await this.ctx.storage.list();
      return Response.json([...list.values()].filter(r=>r.until>Date.now()&&r.players<4)
        .sort((a,b)=>b.until-a.until).map(({code,name,stage,players,wave,active})=>({code,name,stage,players,wave,active})))
    }
    const fail=status=>new Response(null,{status});
    if(req.method!=='POST'||!req.headers.get('Content-Type')?.startsWith('application/json')||
       !(Number(req.headers.get('Content-Length')||Infinity)<=1024))return fail(400);
    let data;try{data=await req.json()}catch{return fail(400)}
    const {code,token,name,stage,players,wave,active,remove}=data||{};
    if(typeof code!=='string'||!/^[BCDFGHJKLMNPQRSTVWXZ]{4}$/.test(code)||typeof token!=='string'||!/^[a-f0-9]{32}$/.test(token))return fail(400);
    if(!remove&&!(typeof name==='string'&&/^[\p{L}\p{N} _-]{1,16}$/u.test(name)&&Number.isInteger(stage)&&stage>=1&&stage<=999&&
      Number.isInteger(players)&&players>=1&&players<=4&&Number.isInteger(wave)&&wave>=0&&wave<=100000&&typeof active==='boolean'))return fail(400);
    const db=this.ctx.storage;
    const status=await db.transaction(async tx=>{
      const old=await tx.get(code);
      if(old&&old.until>Date.now()&&old.token!==token)return 409;
      if(remove){await tx.delete(code);return 200}
      if(!old&&(await tx.list({limit:200})).size>=200)return 503;
      await tx.put(code,{code,token,name,stage,players,wave,active,until:Date.now()+150000});
      if(!await tx.getAlarm())await tx.setAlarm(Date.now()+150000);
      return 200
    });
    return Response.json({ok:status===200},{status})
  }
  async alarm(){
    const db=this.ctx.storage;
    await db.transaction(async tx=>{
      let next=Infinity;
      for(const [key,r] of await tx.list())if(r.until<=Date.now())await tx.delete(key);else next=Math.min(next,r.until);
      if(Number.isFinite(next))await tx.setAlarm(next)
    })
  }
}
