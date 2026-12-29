const bytes=s=>new TextEncoder().encode(s);
const hex=a=>Array.from(a,x=>x.toString(16).padStart(2,'0')).join('');
const random=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
const hash=async s=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes(s))));

// Telegram Mini Apps third-party validation (production public key)
async function telegram(raw,bot){
  if(!/^\d+$/.test(bot))return null;
  try{
    const q=new URLSearchParams(raw),age=Date.now()/1000-Number(q.get('auth_date'));
    if(!(age>=-30&&age<=300)||new Set(q.keys()).size!==q.size)return null;
    const sig=Uint8Array.from(atob(q.get('signature').replaceAll('-','+').replaceAll('_','/')),x=>x.charCodeAt(0));
    q.delete('hash');q.delete('signature');q.sort();
    const msg=bot+':WebAppData\n'+[...q].map(([k,v])=>k+'='+v).join('\n');
    const pub='e7bf03a2fa4602af4580703d88dda5bb59f32ed8b02a56c187fe7d34caed242d';
    const key=await crypto.subtle.importKey('raw',Uint8Array.from(pub.match(/../g),s=>parseInt(s,16)),'Ed25519',false,['verify']);
    if(!await crypto.subtle.verify('Ed25519',key,sig,bytes(msg)))return null;
    const id=JSON.parse(q.get('user')).id;
    return Number.isSafeInteger(id)&&id>0?hash('telegram:'+bot+':'+id):null
  }catch{return null}
}
export default {
 async scheduled(_,env){await env.DB.prepare('DELETE FROM sessions WHERE expires<=?').bind(Date.now()).run()},
 async fetch(req,env){
  const origin=req.headers.get('Origin');
  if(origin!=='https://terminaliacatappa.github.io'&&!(env.LOCAL==='1'&&/^http:\/\/127\.0\.0\.1:\d+$/.test(origin)))return new Response(null,{status:403});
  const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'Authorization,Content-Type','Access-Control-Allow-Methods':'POST,OPTIONS','Access-Control-Max-Age':'600','Cache-Control':'no-store','Vary':'Origin'};
  const reply=(data,status=200)=>Response.json(data,{headers,status});
  const fail=(error,status=400)=>reply({error},status);
  if(req.method==='OPTIONS')return new Response(null,{headers});
  if(req.method!=='POST'||!req.headers.get('Content-Type')?.startsWith('application/json')||!(Number(req.headers.get('Content-Length')||Infinity)<=(new URL(req.url).pathname==="/upload"?260000:16384)))return fail('Invalid request');
  try{
   if(env.LOCAL!=='1'&&!(await env.LIMIT.limit({key:req.headers.get('CF-Connecting-IP')||'anonymous'})).success)return fail('Try again in a minute.',429);
   const p=await req.json(),op=new URL(req.url).pathname;
   const db=env.DB,sql=(q,...args)=>db.prepare(q).bind(...args);
   const profile=id=>sql('SELECT id,name,colour,rev,telegram IS NOT NULL AS linked,code AS friendCode FROM players LEFT JOIN friend_codes ON player=id WHERE id=?',id).first();
   const session=async(id,extra=[],created=false)=>{
     const token=random(32);
     await db.batch([...extra,sql('INSERT INTO sessions VALUES(?,?,?)',await hash(token),id,Date.now()+30*86400000)]);
     return reply({player:await profile(id),token,created})
   };
   const valid=typeof p.name==='string'&&/^[\p{L}\p{N} _-]{0,16}$/u.test(p.name)&&Number.isInteger(p.colour)&&p.colour>=0&&p.colour<8;
   const key=typeof p.key==='string'&&/^[a-f0-9]{48}$/.test(p.key)?await hash(p.key):null;
   if(op==='/create'){
     if(!valid||!key)return fail('Check your profile.');
     const id='CT-'+random(6).toUpperCase();
     return await session(id,[sql('INSERT INTO players(id,recovery,name,colour) VALUES(?,?,?,?)',id,key,p.name,p.colour)])
   }
   let tg;
   if(op==='/link'||op==='/telegram'||op==='/continue'){
     if(!env.BOT_ID)return fail('Telegram linking is not configured yet.');
     tg=await telegram(p.data,env.BOT_ID);
     if(!tg)return fail('Reopen Catappa through Telegram and try again.')
   }
   if(op==='/continue'){
     if(!valid||!key)return fail('Check your profile.');
     const candidate='CT-'+random(6).toUpperCase();
     await sql('INSERT INTO players(id,recovery,name,colour,telegram) VALUES(?,?,?,?,?) ON CONFLICT(telegram) DO NOTHING',candidate,key,p.name,p.colour,tg).run();
     const id=await sql('SELECT id FROM players WHERE telegram=?',tg).first('id');
     return await session(id,[],id===candidate)
   }
   if(op==='/login'||op==='/telegram'){
     const row=tg?await sql('SELECT id FROM players WHERE telegram=?',tg).first():key&&await sql('SELECT id FROM players WHERE recovery=?',key).first();
     if(!row)return fail(tg?'Link Telegram from your existing account first.':'Check your private key.');
     return await session(row.id)
   }
   const bearer=req.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
   const token=bearer&&await hash(bearer);
   const id=token&&await sql('SELECT player FROM sessions WHERE token=? AND expires>?',token,Date.now()).first('player');
   if(!id)return fail('Sign in again.',401);
   if(op==='/friends'){
     const {action='list',peer:code,room,unit}=p;
     if(action==='showcase'){
       if(typeof unit!=='string'||!/^\w{0,40}$/.test(unit))return fail('Choose a unit.');
       await sql('INSERT OR REPLACE INTO showcases VALUES(?,?)',id,unit).run()
     }else if(action!=='list'){
       if(typeof code!=='string'||!/^FC-[A-F0-9]{12}$/.test(code))return fail('Check the friend code.');
       const peer=await sql('SELECT player FROM friend_codes WHERE code=?',code).first('player');
       if(!peer||peer===id)return fail('Check the friend code.');
       if(action==='request'||action==='accept'){
         const result=await sql(`INSERT OR IGNORE INTO friends(owner,peer)
           SELECT ?,? WHERE EXISTS(SELECT 1 FROM players WHERE id=?)
           AND (SELECT count(*) FROM friends WHERE owner=?)<100
           AND (?='request' OR EXISTS(SELECT 1 FROM friends WHERE owner=? AND peer=?))
           AND ((SELECT count(*) FROM friends WHERE peer=?)<150 OR EXISTS(SELECT 1 FROM friends WHERE owner=? AND peer=?))`,
           id,peer,peer,id,action,peer,id,peer,peer,id).run();
         if(!result.meta.changes)return fail('Check the code, pending requests or friend limit.')
       }else if(action==='remove'){
         await sql('DELETE FROM friends WHERE (owner=? AND peer=?) OR (owner=? AND peer=?)',id,peer,peer,id).run()
       }else if(action==='invite'||action==='star'){
         if(action==='invite'&&(typeof room!=='string'||!/^[BCDFGHJKLMNPQRSTVWXZ]{4}$/.test(room)))return fail('Invalid room.');
         const update=action==='invite'?'room=?,until_ms=?':'favorite=1-favorite';
         const result=await sql('UPDATE friends SET '+update+' WHERE owner=? AND peer=? AND EXISTS(SELECT 1 FROM friends WHERE owner=? AND peer=?)',
           ...action==='invite'?[room,Date.now()+600000]:[],id,peer,peer,id).run();
         if(!result.meta.changes)return fail('Accept the friend request first.')
       }else return fail('Unknown friend action.')
     }
     const rows=await sql(`WITH contacts AS (SELECT peer AS id FROM friends WHERE owner=? UNION SELECT owner FROM friends WHERE peer=?)
       SELECT fc.code AS id,p.name,p.colour,a.favorite,a.peer IS NOT NULL AS sent,b.peer IS NOT NULL AS received,
         CASE WHEN a.peer IS NOT NULL AND b.until_ms>? THEN b.room END AS invite,
         CASE WHEN a.peer IS NOT NULL AND b.peer IS NOT NULL THEN s.unit END AS unit
       FROM contacts c JOIN players p ON p.id=c.id JOIN friend_codes fc ON fc.player=p.id
       LEFT JOIN friends a ON a.owner=? AND a.peer=p.id LEFT JOIN friends b ON b.owner=p.id AND b.peer=?
       LEFT JOIN showcases s ON s.player=p.id ORDER BY a.favorite DESC,p.name`,id,id,Date.now(),id,id).all();
     return reply({contacts:rows.results,unit:await sql('SELECT unit FROM showcases WHERE player=?',id).first('unit')})
   }
   if(op==='/history'){
     const row=await sql('SELECT rev,info FROM backups WHERE player=?',id).first();
     return reply(row?{rev:row.rev,items:JSON.parse(row.info)}:{rev:0,items:[]})
   }
   if(op==='/download'){
     if(!Number.isInteger(p.slot)||p.slot<0||p.slot>2||!Number.isInteger(p.rev))return fail('Choose a backup.');
     const body=await sql('SELECT '+['body','previous','older'][p.slot]+' AS snapshot FROM backups WHERE player=? AND rev=?',id,p.rev).first('snapshot');
     return body?reply({snapshot:body}):fail('Backup changed. Reopen Cloud saves.',409)
   }
   if(op==='/upload'){
     if(!Number.isInteger(p.rev)||p.rev<0||typeof p.snapshot!=='string'||p.snapshot.length>250000)return fail('Save is invalid or too large.');
     let o;
     try{
       const [prefix,body,check,extra]=p.snapshot.split('.');
       let sum=7;
       for(let i=0;i<body.length;i++)sum=sum*31+body.charCodeAt(i)>>>0;
       if(extra!==undefined||sum.toString(36)!==check)throw Error();
       if(prefix!=='COOPTD')throw Error();
       o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(body),c=>c.charCodeAt(0))));
       if(o.maps!==3||!Number.isInteger(o.done)||o.done<0||!Number.isSafeInteger(o.save.seeds)||!o.save.inv)throw Error()
     }catch{return fail('Invalid save.')}
     const old=await sql('SELECT rev,info FROM backups WHERE player=?',id).first();
     if((old?.rev||0)!==p.rev)return fail('Newer cloud save found. Review it before uploading.',409);
     const info=JSON.stringify([{time:Date.now(),done:o.done,seeds:o.save.seeds,units:Object.keys(o.save.inv).length},...old?JSON.parse(old.info).slice(0,2):[]]);
     const result=old?await sql('UPDATE backups SET older=previous, previous=body, body=?,info=?,rev=rev+1 WHERE player=? AND rev=?',p.snapshot,info,id,p.rev).run():
       await sql('INSERT OR IGNORE INTO backups(player,rev,body,info) VALUES(?,1,?,?)',id,p.snapshot,info).run();
     if(!result.meta.changes)return fail('Backup changed. Reopen Cloud saves.',409);
     return reply({saved:true})
   }
   if(op==='/logout'){await sql('DELETE FROM sessions WHERE token=?',token).run();return reply({ok:true})}
   if(op==='/profile'){
     if(!valid||!Number.isInteger(p.rev))return fail('Check your profile.');
     const result=await sql('UPDATE players SET name=?,colour=?,rev=rev+1 WHERE id=? AND rev=?',p.name,p.colour,id,p.rev).run();
     if(!result.meta.changes)return fail('Profile changed elsewhere. Refresh in Account first.',409)
   }else if(op==='/link'){
     const result=await sql('UPDATE OR IGNORE players SET telegram=? WHERE id=? AND telegram IS NULL',tg,id).run();
     if(!result.meta.changes)return fail('Already linked. Check your account.',409)
   }else if(op==='/rotate'&&key){
     await db.batch([sql('UPDATE players SET recovery=? WHERE id=?',key,id),sql('DELETE FROM sessions WHERE player=? AND token<>?',id,token)])
   }else if(op==='/delete'||op==='/unlink'){
     if(!key||!await sql('SELECT id FROM players WHERE id=? AND recovery=?',id,key).first())return fail('Confirm with your current private key.');
     if(op==='/delete'){await sql('DELETE FROM players WHERE id=?',id).run();return reply({ok:true})}
     await db.batch([sql('UPDATE players SET telegram=NULL WHERE id=?',id),sql('DELETE FROM sessions WHERE player=? AND token<>?',id,token)])
   }else if(op!=='/me')return fail('Unknown action');
   return reply({player:await profile(id)})
  }catch{return fail('Account service unavailable. Try again later.',503)}
 }
}
