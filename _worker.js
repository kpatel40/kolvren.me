// Advanced-mode Pages function. No public read or payment endpoints.
const live=['https://kolvren.me','https://www.kolvren.me']
const preview='https://kolvren-review.pages.dev'
const origins=new Set([...live,preview])
const plans={Launch:[49900,'$499 once'],Pro:[149900,'$1,499 once'],Continuous:[29900,'$299 per month after baseline'],Agency:[119900,'$1,199 per month after baselines'],Remediation:[null,'from $1,500 by quote']}
plans['agent-review']=[350000,'$3,500 fixed']
const topics=new Set([...Object.keys(plans),'General','Privacy','Disclosure','Billing'])
const sources=new Set(['direct','email','agency','search','producthunt','referral','unknown'])
const events=new Set(['visit','check_start','check_complete','sample_interaction','plan_select','brief_copy','brief_download',
 'agent_view','agent_open','agent_request','agent_sample','agent_summary','agent_download','agent_submit','agent_saved'])
const redirect={'/about.html':'/about/','/contact.html':'/contact/','/guide.html':'/guides/pre-launch-security-checklist/','/services.html':'/products/'}
const digest=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),v=>v.toString(16).padStart(2,'0')).join('')
async function notice(env,ref,plan,test){
 if(!env.CONTACT_RECIPIENT)return 'manual'
 const label=plans[plan]?.[1]||'Question'
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),24500)
 try{
  const r=await fetch('https://formsubmit.co/ajax/'+encodeURIComponent(env.CONTACT_RECIPIENT).replace('%40','@'),{
   method:'POST',redirect:'manual',signal:controller.signal,
   headers:{'Content-Type':'application/json',Accept:'application/json',Origin:preview,Referer:preview+'/contact/'},
   body:JSON.stringify({name:'Kolvren',_subject:'Kolvren '+(test?'TEST ':'')+ref+' | '+plan,_url:preview+'/contact/',reference:ref,plan,price:label,message:'Saved in Cloudflare D1, kolvren-requests. Review scope and reply from the protected record. No payment or testing authorization.'})
  })
  if(!r.ok)return 'relay-'+r.status
  const data=await r.json().catch(()=>null)
  if(!data)return 'unexpected-format'
  if(/activat|confirm your email|verification required/i.test(data.message||''))return 'activation-needed'
  return String(data.success)==='true'?'relay-accepted':'declined'
 }catch{return controller.signal.aborted?'timeout':'unreachable'}
 finally{clearTimeout(timer)}
}
export default {
 async fetch(request,env,ctx){
  const url=new URL(request.url),route=url.pathname
  if(!route.startsWith('/api/')){
   if(Object.hasOwn(redirect,route)){
    url.pathname=redirect[route]
    return Response.redirect(url,301)
   }
   return env.ASSETS.fetch(request)
  }
  const origin=request.headers.get('Origin')
  const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin','X-Robots-Tag':'noindex','Referrer-Policy':'no-referrer'}
  function reply(status,ref,plan){
   const accepted=status===200
   if(request.headers.get('Accept')?.includes('text/html')){
    const msg=accepted?'Kolvren received '+ref+' · '+plan+' '+(plans[plan]?.[1]||'')+'. Save this reference. We will reply after review. No payment or booking was made.':'Could not save this message. Go back, check the fields and try again.'
    const receipt=accepted&&plan==='agent-review'
     ?"Thanks. We'll reply by email to agree on scope. No testing starts until you approve it in writing.\nReference "+ref
     :msg
    return new Response(receipt,{status,headers:{...headers,'Content-Type':'text/plain; charset=utf-8'}})
   }
   return Response.json({accepted,ref,plan},{status,headers})
  }
  if(!origins.has(origin))return reply(403)
  headers['Access-Control-Allow-Origin']=origin
  if(request.method!=='POST')return reply(405)
  if(!['/api/contact','/api/request','/api/events'].includes(route))return reply(404)
  if(!/^application\/x-www-form-urlencoded(?:;|$)/i.test(request.headers.get('Content-Type')||''))return reply(415)
  const size=Number(request.headers.get('Content-Length')),metric=route==='/api/events'
  if(!size||size>(metric?230:26000))return reply(413)
  const data=new URLSearchParams(await request.text()),get=k=>(data.get(k)||'').trim()
  const source=sources.has(get('source'))?get('source'):'unknown'
  const test=live.includes(origin)?0:1,now=Date.now(),created=new Date(now).toISOString()
  const plan=get('topic'),review=route==='/api/request',email=get('email').toLowerCase()
  const agent=plan==='agent-review',company=get('company')
  const name=get('name'),message=get('message'),stack=get('stack'),target=get('target')
  if(metric){
   if(!events.has(get('event'))||!/^([a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})$/i.test(get('sid'))||[...data.keys()].some(k=>!['source','sid','event'].includes(k)))return reply(400)
  }else{
   if(get('fax')||!topics.has(plan)||(!review&&!name)||name.length>80||/[\r\n]/.test(name)||email.length>254||!/^[-a-z0-9._+]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email))return reply(400)
   if(agent){
    if(review||!company||company.length>100||/[\r\n]/.test(company)||!message||message.length>650||!stack||stack.length>650)return reply(400)
   }else if(message.length<10||message.length>(review?650:2000)||stack.length>100||/[\r\n]/.test(stack))return reply(400)
   if((review||agent)&&(!Object.hasOwn(plans,plan)||get('amount')||get('price')||get('paid')||(target&&(!/^\d{4}-\d{2}-\d{2}$/.test(target)||isNaN(Date.parse(target))||new Date(target).toISOString().slice(0,10)!==target))))return reply(400)
  }
  if(!env.DB)return reply(503)
  const stmt=(s,...params)=>env.DB.prepare(s).bind(...params)
  try{
   const bucket=Math.floor(now/300000)
   const key=await digest([env.CONTACT_RECIPIENT||'',request.headers.get('CF-Connecting-IP')||'unknown',bucket,metric].join('|'))
   const rate=await stmt('INSERT INTO limits(key,expires,hits) VALUES (?,?,1) ON CONFLICT(key) DO UPDATE SET hits=hits+1 RETURNING hits',key,now+600000).first()
   if(rate.hits>(metric?120:8))return reply(429)
   if(rate.hits===1)await stmt('DELETE FROM limits WHERE expires < ?',now).run()
   if(metric){
    await stmt('INSERT OR IGNORE INTO events(sid,event,created_at,source,test) VALUES(?,?,?,?,?)',get('sid'),get('event'),created,source,test).run()
    return reply(200)
   }
   // Keep company and task together in the existing protected queue. No schema change.
   const workflow=agent?'Company: '+company+'\nAgent: '+message:message
   const fingerprint=await digest(JSON.stringify([plan,email,workflow,stack,target]))
   const ref='KV-'+crypto.randomUUID().replaceAll('-','').slice(0,16).toUpperCase()
   const cutoff=new Date(now-86400000).toISOString()
   const row=await stmt('INSERT INTO requests(ref,created_at,plan,amount,email,name,workflow,stack,target,source,test,fingerprint) SELECT ?,?,?,?,?,?,?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM requests WHERE fingerprint=? AND test=? AND created_at>=?) RETURNING ref',ref,created,plan,plans[plan]?.[0]??null,email,name,workflow,stack,target,source,test,fingerprint,fingerprint,test,cutoff).first()
   if(!row){
    const prior=await stmt('SELECT ref FROM requests WHERE fingerprint=? AND test=? AND created_at>=? LIMIT 1',fingerprint,test,cutoff).first()
    return prior?reply(200,prior.ref,plan):reply(503)
   }
   const notify=async()=>{
    const state=test&&email!==env.CONTACT_RECIPIENT?.toLowerCase()?'test-only':await notice(env,ref,plan,test)
    await stmt('UPDATE requests SET delivery=? WHERE ref=?',state,ref).run()
   }
   const task=notify().catch(()=>{}) // The protected queue remains authoritative if mail fails.
   if(ctx?.waitUntil)ctx.waitUntil(task)
   else await task
   return reply(200,ref,plan)
  }catch{return reply(503)}
 }
}
