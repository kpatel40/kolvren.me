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
