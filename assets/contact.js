(() => {
  const form=document.querySelector('#inquiry')
  const button=form.querySelector('button')
  const status=document.querySelector('#request-status')
  const topic=form.elements.namedItem('topic')
  const preset=new URLSearchParams(location.search).get('plan')
  if([...topic.options].some(o=>o.value===preset))topic.value=preset
  form.addEventListener('submit',async event=>{
    event.preventDefault()
    if(button.disabled)return
    button.disabled=true
    status.textContent='Sending…'
    const data=new URLSearchParams(new FormData(form))
    const timeout=new AbortController()
    const timer=setTimeout(()=>timeout.abort(),16000)
    try{
      const response=await fetch(form.action,{method:'POST',body:data,headers:{Accept:'application/json'},credentials:'omit',signal:timeout.signal})
      const result=await response.json()
      if(response.ok&&result.accepted===true){
        form.reset()
        status.textContent='Thank you. Your message was accepted for delivery.'
      }else if(response.status===400)status.textContent='Check your name and email. Your message needs at least 10 characters.'
      else if(response.status===429)status.textContent='Please wait a few minutes before sending another message.'
      else status.textContent='We couldn’t confirm delivery. Your message is still here. Please try again later.'
    }catch{
      status.textContent='We couldn’t confirm delivery. Check your connection and try again later.'
    }finally{
      clearTimeout(timer)
      status.focus()
      button.disabled=false
    }
  })
})()
