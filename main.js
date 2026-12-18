(() => {
  const menu=document.getElementById('mobile')
  const nav=document.getElementById('primary')
  const toggle=(el,open)=>{
    el.setAttribute('aria-expanded',String(open))
    if(el!==menu)document.getElementById(el.getAttribute('aria-controls')).hidden=!open
  }
  const drops=[...nav.querySelectorAll('.drop')]
  const points=[...document.querySelectorAll('.hot button')]
  menu.addEventListener('click',()=>toggle(menu,menu.getAttribute('aria-expanded')==='false'))
  for(const b of points)b.addEventListener('click',()=>toggle(b,b.getAttribute('aria-expanded')==='false'))
  function outside(e){
    if(!menu.contains(e.target)&&!nav.contains(e.target))toggle(menu,false)
    for(const d of drops)if(!d.contains(e.target))d.open=false
    for(const b of points)if(!b.parentElement.contains(e.target))toggle(b,false)
  }
  document.addEventListener('click',outside)
  document.addEventListener('focusin',outside)
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return
    const d=drops.find(d=>d.open)
    const b=points.find(b=>b.getAttribute('aria-expanded')==='true')
    if(d){d.open=false;d.querySelector('summary').focus()}
    else if(b){toggle(b,false);b.focus()}
    else if(menu.getAttribute('aria-expanded')==='true'){toggle(menu,false);menu.focus()}
  })
  const filter=document.querySelector('#guide-search')
  if(filter){
    const rows=[...document.querySelectorAll('.guide-link')]
    filter.addEventListener('input',()=>{
      for(const row of rows)row.hidden=!row.textContent.toLowerCase().includes(filter.value.trim().toLowerCase())
      document.getElementById('matches').textContent=rows.some(r=>!r.hidden)?rows.filter(r=>!r.hidden).length+' of '+rows.length:'Nothing matched. Try a stack name or clear the search.'
    })
  }
})()
// Minimal operational counts. One row per event per anonymous tab session.
;(() => {
 const url=new URL(location.href)
 if(document.querySelector('#inquiry')&&['Launch','Pro','Continuous','Agency','Remediation'].includes(url.searchParams.get('plan'))){
  location.replace('/request/'+url.search+url.hash);return
 }
 let sid='',source='unknown',tracking=false
 try{
  if(url.searchParams.get('internal')==='1')sessionStorage.setItem('kv-ignore','1')
  if(location.hostname==='kolvren.me'||location.hostname==='www.kolvren.me'){
   tracking=!sessionStorage.getItem('kv-ignore')&&navigator.doNotTrack!=='1'&&!navigator.globalPrivacyControl
   if(tracking){
    let link=url.searchParams.get('src')
    if(!['agency','producthunt','email','referral','search'].includes(link)){
     const host=document.referrer?new URL(document.referrer).hostname:''
     link=/^(www\.)?producthunt\.com$/.test(host)?'producthunt':/(^|\.)(google|bing|duckduckgo)\./.test(host)?'search':host&&host!==location.hostname?'referral':'direct'
    }
    sid=sessionStorage.getItem('kv-session')||crypto.randomUUID()
    source=sessionStorage.getItem('kv-source')||link
    sessionStorage.setItem('kv-session',sid);sessionStorage.setItem('kv-source',source)
   }
  }
 }catch{tracking=false}
 const seen=new Set()
 window.kolvrenEvent=event=>{
  if(!tracking||!sid||seen.has(event))return
  seen.add(event)
  fetch('https://kolvren-review.pages.dev/api/events',{method:'POST',body:new URLSearchParams({event,sid,source}),keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'}).catch(()=>{})
 }
 window.kolvrenEvent('visit')
 if(document.body.classList.contains('agent-offer'))window.kolvrenEvent('agent_view')
 if(location.pathname==='/request/'&&url.searchParams.has('plan'))window.kolvrenEvent('plan_select')
 document.addEventListener('click',e=>{
  const link=e.target.closest('a')
  if(link&&link.origin===location.origin){
   if(link.pathname==='/agent-security-review/')window.kolvrenEvent('agent_open')
   if(link.pathname==='/contact/'&&link.search==='?plan=agent-review')window.kolvrenEvent('agent_request')
   if(link.pathname==='/sample-report/agent/')window.kolvrenEvent('agent_sample')
   if(link.pathname==='/assets/agent-buyer-summary.pdf')window.kolvrenEvent('agent_summary')
   if(link.pathname==='/assets/agent-example.txt')window.kolvrenEvent('agent_download')
  }
  if(e.target.closest('a[href^="/request/"]'))window.kolvrenEvent('plan_select')
  if(e.target.closest('.hot a,[data-report] button'))window.kolvrenEvent('sample_interaction')
 })
 window.sendKolvren=async(form,status,onSuccess)=>{
  const button=form.querySelector('button[type="submit"]')
  if(button.disabled)return
  const data=new URLSearchParams(new FormData(form))
  data.set('source',source)
  const controls=[...form.elements].filter(x=>!x.disabled)
  controls.forEach(x=>x.disabled=true)
  status.textContent='Saving your request…'
  const abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),15000)
  try{
   const response=await fetch(form.action,{method:'POST',body:data,headers:{Accept:'application/json'},credentials:'omit',signal:abort.signal})
   const result=await response.json()
   if(response.ok&&result.accepted&&/^KV-[0-9A-F]{16}$/.test(result.ref)&&result.plan===data.get('topic'))onSuccess(result.ref)
   else if(response.status===400)status.textContent=data.get('topic')==='agent-review'?'Check your work email, company, agent details and deadline.':'Check your email, date and description. Include at least 10 characters.'
   else if(response.status===429)status.textContent='Too many attempts. Wait five minutes and try again. Your details are still here.'
   else throw Error('unconfirmed')
  }catch{
   status.innerHTML='We couldn’t confirm a save. Your details are still here. Check your connection and retry with the same details. <button type="button" class="more">Try again</button>'
   status.querySelector('button').onclick=()=>form.requestSubmit()
  }finally{
   clearTimeout(timeout)
   controls.forEach(x=>x.disabled=false)
   status.focus()
  }
 }
})()
