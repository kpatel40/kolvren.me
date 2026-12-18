(() => {
 const form=document.querySelector('#request')
 const id=k=>document.getElementById(k)
 const plan=id('plan'), flow=id('workflow'), status=id('request-status')
 const terms={
  Launch:'One workflow and two test users. Prioritized fixes in 3 business days from kickoff. You retest. Includes 7 days of email help.',
  Pro:'Up to 3 workflows. Report in 5 business days from kickoff, buyer summary, 30-minute call and 30 days of email help. Request one combined reviewer retest within 30 days of delivery.',
  Continuous:'Only after a paid Launch or Pro baseline. One small change per month, up to 200 changed lines. Cancel before renewal through Contact. This request does not enroll you.',
  Agency:'Up to five apps with separate baselines. Three pooled change reviews each month. Client approval required per app. No automatic enrollment.',
  Remediation:'One agreed fix and focused retest. Final price by written quote. Your team approves deployment.'
 }
 const examples={access:'Customers can view and download only their own invoices.',billing:'Customers lose access to paid exports when the paid plan ends.',ai:'Each team can use only its own AI allowance.',files:'Private files are available only to current project members.'}
 function sync(){
  id('package').textContent=plan.selectedOptions[0].textContent
  id('details').textContent=terms[plan.value]
 }
 const url=new URL(location.href)
 const preset=url.searchParams.get('plan'),scenario=url.searchParams.get('workflow')
 if(Object.hasOwn(terms,preset))plan.value=preset
 if(!flow.value&&Object.hasOwn(examples,scenario))flow.value=examples[scenario]
 sync()
 addEventListener('pageshow',sync)
 plan.addEventListener('change',()=>{
  const u=new URL(location.href)
  u.searchParams.set('plan',plan.value)
  history.replaceState(null,'',u)
  sync()
  window.kolvrenEvent?.('plan_select')
 })
 flow.oninput=()=>flow.setCustomValidity('')
 form.onsubmit=async e=>{
  e.preventDefault()
  if(flow.value.trim().length<10){flow.setCustomValidity('Please describe one action in at least 10 characters.');flow.reportValidity();return}
  const display=id('package').textContent
  await window.sendKolvren(form,status,(ref)=>{
   id('fields').hidden=true
   status.innerHTML='<div class="kick">Request saved</div><h2>Thank you.</h2><strong></strong><p></p><p>Keep this reference. We’ll reply by email to confirm scope and availability. No slot is reserved or payment taken. Written owner permission is required before testing.</p><button type="button" class="btn outline">Save receipt</button>'
   status.querySelector('strong').textContent=ref
   status.querySelector('p').textContent=display+' · '+terms[plan.value]
   status.querySelector('button').onclick=()=>{
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob(['Kolvren · Request saved\n'+ref+'\n'+display+'\n'+terms[plan.value]+'\nNo payment or booking. Keep this reference for https://kolvren.me/contact/'],{type:'text/plain'}))
    a.download=ref+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
   }
  })
 }
})()
