(() => {
 // Select the right HTML before first paint, even through a legacy URL.
 const preset=new URLSearchParams(location.search).get('plan')
 const agent=preset==='agent-review'||location.hash==='#agent-request'
 if(agent)document.documentElement.classList.add('agent-mode')
 document.addEventListener('DOMContentLoaded',()=>{
  const form=document.querySelector(agent?'#agent-request':'#inquiry')
  const status=document.querySelector(agent?'#agent-status':'#request-status')
  if(agent){
   document.title='Request an Agent Security Review · Kolvren'
   form.oninput=e=>e.target.setCustomValidity('')
  }else{
   const topic=form.elements.namedItem('topic')
   if([...topic.options].some(o=>o.value===preset))topic.value=preset
  }
  form.onsubmit=async event=>{
   event.preventDefault()
   if(agent){
    for(const field of form.querySelectorAll('[required]')){
     if(!field.value.trim()){
      field.setCustomValidity('Please fill in this field.')
      field.reportValidity()
      return
     }
    }
    window.kolvrenEvent?.('agent_submit')
   }
   await window.sendKolvren(form,status,ref=>{
    form.reset()
    if(!agent){
     status.textContent='Message saved. Keep reference '+ref+' for your follow-up. We’ll reply by email.'
     return
    }
    document.getElementById('agent-fields').hidden=true
    status.innerHTML='<p></p><strong></strong>'
    status.querySelector('p').textContent="Thanks. We'll reply by email to agree on scope. No testing starts until you approve it in writing."
    status.querySelector('strong').textContent='Reference '+ref
    window.kolvrenEvent?.('agent_saved')
   })
  }
 })
})()
