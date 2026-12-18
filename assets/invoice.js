(() => {
 const effect=document.getElementById('effect'),receipt=effect.firstElementChild.outerHTML
 const controls=document.querySelectorAll('[data-person],[data-fixed]')
 let who='Cedar',fixed=false
 function paint(){
  controls.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.person?who===b.dataset.person:fixed===(b.dataset.fixed==='yes'))))
  const own=who==='Birch',blocked=!own&&fixed
  const headline=own?'Birch can read its own invoice.':blocked?'Cedar sees no billing details.':'Cedar can see Birch’s invoice.'
  const detail=own?'Correct. The owner can view and download this invoice.':blocked?'Correct. The same restriction covers the page and PDF.':'Only Birch should have access to this bill.'
  effect.innerHTML=(blocked?'<div class="paper denied"><strong>Access denied</strong><span>This invoice belongs to another workspace.</span></div>':receipt)+'<div class="verdict '+(own||blocked?'pass':'')+'"><b>'+headline+'</b><p>'+detail+'</p></div>'
  window.kolvrenEvent?.('sample_interaction')
 }
 controls.forEach(b=>b.onclick=()=>{if(b.dataset.person)who=b.dataset.person;else fixed=b.dataset.fixed==='yes';paint()})
 document.getElementById('reset-demo').onclick=()=>{who='Cedar';fixed=false;paint()}
})()
