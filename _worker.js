// Cloudflare Pages. Only CONTACT_RECIPIENT in encrypted server settings determines delivery.
const allowed=new Set(['https://kolvren-review.pages.dev','https://kolvren.me','https://www.kolvren.me','http://127.0.0.1:4173','http://localhost:4173'])
const topics=new Set(['General','Launch','Pro','Continuous','Agency','Remediation','Privacy','Disclosure','Billing'])
const recent=new Map()
const legacy={'/about.html':'/about/','/contact.html':'/contact/','/guide.html':'/guides/pre-launch-security-checklist/','/services.html':'/products/'}
function throttle(ip){
  const now=Date.now()
  const seen=(recent.get(ip)||[]).filter(t=>now-t<300000)
  if(seen.length>=4)return true
  if(recent.size>=1000)recent.delete(recent.keys().next().value)
  recent.set(ip,[...seen,now])
  return false
}
export default {
 async fetch(request,env){
  const url=new URL(request.url)
  if(url.pathname!=='/api/contact'){
    if(Object.hasOwn(legacy,url.pathname))return Response.redirect(new URL(legacy[url.pathname],url),301)
    return env.ASSETS.fetch(request)
  }
  const origin=request.headers.get('Origin')
  const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin'}
  const reply=(status,code)=>{
    if(code)headers['X-Contact-Status']=code
    const accepted=status===200
    if(request.headers.get('Accept')?.includes('text/html')){
      return new Response((accepted?'Thank you. Your message was accepted for delivery.':'Delivery could not be confirmed. Please go back and try again later.'),{status,headers:{...headers,'Content-Type':'text/plain; charset=UTF-8'}})
    }
    return Response.json({accepted},{status,headers})
  }
  if(!allowed.has(origin))return reply(403)
  headers['Access-Control-Allow-Origin']=origin
  if(request.method!=='POST')return reply(405)
  if(!request.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded'))return reply(415)
  const length=Number(request.headers.get('Content-Length'))
  if(!length||length>26000)return reply(413)
  const data=new URLSearchParams(await request.text())
  const field=k=>(data.get(k)||'').trim()
  const name=field('name'),email=field('email'),message=field('message'),topic=field('topic')
  if(field('fax')||!topics.has(topic)||!name||name.length>80||/[\r\n]/.test(name)||email.length>254||!/^[-a-z0-9._+]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)||message.length<10||message.length>2000)return reply(400)
  if(throttle(request.headers.get('CF-Connecting-IP')||'unknown'))return reply(429)
  if(!env.CONTACT_RECIPIENT)return reply(503)
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),11500)
  try{
    const response=await fetch('https://formsubmit.co/ajax/'+encodeURI(env.CONTACT_RECIPIENT),{
      method:'POST',redirect:'manual',signal:controller.signal,
      headers:{'Content-Type':'application/json','Accept':'application/json','Origin':'https://kolvren-review.pages.dev','Referer':'https://kolvren-review.pages.dev/contact/'},
      body:JSON.stringify({name,email,topic,message,_subject:'Kolvren | '+topic,_url:'https://kolvren-review.pages.dev/contact/'})
    })
    if(!response.ok)return reply(502,'relay-'+response.status)
    const body=await response.json().catch(()=>null)
    if(!body)return reply(502,'unexpected-format')
    if(/activat|confirm your email|verification required/i.test(body.message||''))return reply(503,'activation-needed')
    return String(body.success)==='true'?reply(200):reply(502,'declined')
  }catch(error){return controller.signal.aborted?reply(504,'timeout'):reply(502,'unreachable')}
  finally{clearTimeout(timer)}
 }
}
