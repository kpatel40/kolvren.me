(() => {
 const form=document.querySelector('#inquiry'),topic=form.elements.namedItem('topic')
 const preset=new URLSearchParams(location.search).get('plan')
 if([...topic.options].some(o=>o.value===preset))topic.value=preset
 const status=document.querySelector('#request-status')
 form.onsubmit=async event=>{
  event.preventDefault()
  await window.sendKolvren(form,status,ref=>{
   form.reset()
   status.textContent='Message saved. Keep reference '+ref+' for your follow-up. We’ll reply by email.'
  })
 }
})()
