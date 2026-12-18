(() => {
  const host=document.querySelector('[data-report]')
  if(!host)return
  const mode=host.dataset.report, compact=mode==='compact', portal=mode==='portal'
  const issues=[{"title":"Invoices cross workspaces","area":"Access control","severity":"Critical","owner":"Backend","impact":"A customer could read a different company’s invoice, including its billing address and amount due.","evidence":"In staging, a member of Cedar received the synthetic Birch invoice. Both companies had separate accounts. We stopped after confirming the mismatch.","fix":"Require current workspace membership in the server’s invoice lookup. Apply the same rule to the document download. Deny access if the membership check is missing.","prompt":"Constrain invoice reads and PDF downloads to the authenticated member’s workspace. Use the current server session. Add regression tests for the owner, another workspace and a former member. Show me the diff before applying it.","test":"An active Birch member can view the test invoice. Cedar and a former Birch member receive no invoice data.","result":"The owner retained access. Both unrelated test users were denied on the page and PDF."},{"title":"Paid exports survive downgrade","area":"Payments","severity":"High","owner":"Billing","impact":"A customer who moves to the free plan can keep exporting paid reports, costing you subscription revenue.","evidence":"The test subscription ended in the billing sandbox. The interface removed the export button, but a scheduled job still delivered the paid export.","fix":"Use the current server-side entitlement when an export is queued and when it runs. Reconcile billing events before the next scheduled job.","prompt":"Add a shared plan check to export scheduling and execution. Keep the existing billing signature validation. Test an active account, a downgrade at period end and a job queued before that downgrade.","test":"A paid account can export. After its paid period expires, no queued or new paid export is delivered.","result":"Paid access worked through period end. The expired test account received no further exports."},{"title":"AI usage has no team limit","area":"AI usage","severity":"Medium","owner":"Platform","impact":"One busy workspace could use the shared AI allowance and interrupt service for other customers.","evidence":"The staging configuration had a global spending cap. There was no per-workspace allowance in the request handler. We used a mock provider with zero billed requests.","fix":"Reserve usage against a workspace allowance on the server before calling the provider. Add an owner alert and explain the limit in the app.","prompt":"Introduce an atomic workspace budget check before AI requests. Use a provider stub to test parallel requests at the limit. Include clear user feedback and preserve the global cap.","test":"With a mock provider, a team at its allowance receives a limit message and incurs no further calls. Other teams keep working.","result":"The capped workspace stopped at its allowance. A second test team could still use the mock provider."}]
  const icon=(id,w=17)=>`<svg class="ico" width="${w}" height="${w}" aria-hidden="true"><use href="/assets/ui.svg#${id}"/></svg>`
  const byId=id=>document.getElementById(id)
  const initial=Number(new URLSearchParams(location.search).get('finding'))-1
  let selected=issues[initial]?initial:0, panel='Findings', project=0, task=0
  const projects=['Ledgerly','Spline Studio']
  const states=[[0,0,0],[2,2,1]]
  let progress=states[0]
  const phases=['Open','Retest requested','Verified']
  const btn=(id,t,cls='')=>`<button id="${id}" type="button" class="${cls}">${t}</button>`
  const dl=`<a class="mini-btn" href="/assets/sample-report.txt" download>${icon('Download')} Original report</a>`
  const summary=()=>`<div class="summary">
    <span class="mini">Executive summary · Illustrative</span><h3>${progress[0]===2&&progress[1]===2?'Review the remaining release risks.':'Hold the rollout to new workspaces.'}</h3>
    <p>We reviewed Ledgerly’s staging build v1.8 on 12 November 2026. Three workflows were in scope, covering invoice access, paid exports and AI allowances. Data separation and export permissions were the two launch priorities.</p>
    <p>${progress.filter(v=>v===2).length} of 3 findings have a simulated passing retest on v1.8.1. Other workflows, hosting and third-party systems were outside scope. This is a fictional example, with no assurance for any real app.</p>
    <div class="actions">${dl}<a href="/assets/buyer-summary.txt" download class="mini-btn">${icon('FileText')} Buyer summary · baseline</a></div></div>`
  function detail(){
    const item=issues[selected], id='KV-0'+(selected+1), isDone=progress[selected]===2
    return `<div class="finding"><div class="finding-head"><span class="mini">${id} / ${item.area}</span><span class="severity s${selected}">${item.severity}</span></div>
      <h3>${item.title}</h3><p>${item.impact}</p>
      ${!compact?`<h4>What we observed</h4><p>${item.evidence}</p>`:''}
      <h4>Responsible team · ${item.owner}</h4><p>Review applies to this staging workflow only. Other releases and infrastructure are outside scope.</p><h4>Recommended fix</h4><p>${item.fix}</p>
      <details class="dev"><summary>${icon('CodeXml')} Developer checklist & AI prompt ${icon('ChevronDown')}</summary>
      <h4>Acceptance check</h4><p>${item.test}</p><h4>Prompt for your assistant</h4><p>${item.prompt}</p>
      <p>Use synthetic data and review every change before merging.</p></details>
      ${isDone?`<div class="passed">${icon('CircleCheck')} Sample retest passed · v1.8.1<p>${item.result}</p></div>`:''}
      <div class="actions">${btn('phase',isDone?'Reset finding':portal&&!progress[selected]?'Request mock retest':progress[selected]?'Show retest result':'Simulate Pro retest',isDone?'mini-btn':'btn compact')}
      ${compact?`<a class="more" href="/sample-report/?finding=${selected+1}">Full report ${icon('ArrowUpRight')}</a>`:''}</div><p class="report-limits">Launch includes self-retest instructions. Pro includes one combined reviewer retest requested within 30 days.</p><a class="more" href="/request/?plan=Launch&workflow=${['access','billing','ai'][selected]}">Request a review of ${['customer access','paid exports','AI usage'][selected]} →</a></div>`
  }
  function findings(){
    const n=progress.filter(v=>v===2).length
    return `<div class="findings"><div class="finding-list">
      <div class="meter"><div><span>Verified fixes</span><strong aria-live="polite">${n} / 3</strong></div>
      <div class="bars">${progress.map(v=>`<i class="stage${v}"></i>`).join('')}</div></div>
      ${issues.map((i,x)=>`<button type="button" id="issue${x}" aria-pressed="${x===selected}"><span><i class="dot s${x}"></i>${i.severity} <small>${phases[progress[x]]}</small></span>${i.title}</button>`).join('')}
      <div class="byline">${n===3?'All three sample fixes verified. Other areas remain outside scope.':n===0?'Address critical and high findings before inviting new customers.':'Check remaining findings before release.'}</div>
      </div>${detail()}</div>`
  }
  function overview(){
    switch(panel){
      case 'Summary':return summary()
      case 'History':return `<div class="summary"><h3>Review history</h3>
      <p><b>12 Nov · v1.8 · Pro delivered</b><br>One critical, one high and one medium issue. Three workflows in scope.</p>
      <p><b>19 Nov · v1.8.1 · Retest simulation</b><br>${progress.includes(2)?progress.map((v,i)=>v===2?issues[i].title+' — verified.':'').join(' '):'No passing retests yet. Select a finding to try one.'}</p>
      <p>${progress.filter(v=>v===1).length} waiting on a retest. Only items included in a retest change status.</p>${dl}</div>`
      case 'Workspace':return `<div class="summary"><h3>Agency workspace</h3><p>Agency plan · $1,199 per month · 2 of 5 apps · 3 pooled reviews available. All values are fictional. No billing actions are connected.</p>
      <p>Select a sample project to switch the status record. The two projects use the same training findings.</p>
      <div class="actions">${projects.map((p,i)=>btn('project'+i,p+(project===i?' · Active':''),'mini-btn')).join('')}</div>
      <h4>Review team</h4><p>Agency manager · both projects<br>Client owner · current project only<br>Reviewer · assigned scope</p>
      <p>Real access controls and team invitations are unavailable in this demo.</p></div>`
      case 'Onboarding':return `<div class="summary"><h3>Start a sample project</h3><p>Explore the steps for the next review. No information leaves your browser.</p>
      <ol class="timeline">${['Select the sample app and owner','Define the invoice access workflow','Confirm written authorization is required','Prepare two synthetic test users'].map((s,i)=>`<li>${i<task?'Complete · ':''}${s}</li>`).join('')}</ol>
      ${task===4?'<p>Sample brief complete. No real project or authorization has been created.</p>':''}
      ${btn('next-task',task===4?'Reset onboarding':'Simulate step '+(task+1),'btn compact')}</div>`
      default:return findings()
    }
  }
  function render(focus){
    const tabs=portal?['Findings','Summary','History','Workspace','Onboarding']:['Findings','Summary','History']
    host.innerHTML=`<div class="r-head"><div><span class="r-symbol">${icon('Layers',21)}</span><div><strong>${projects[project]} ${portal?' / Project':' / Pro assessment'}</strong><span>Staging · v1.8 · 12 Nov 2026</span></div></div><span class="example">Sample data</span></div>
    <div class="tools">${tabs.map((t,i)=>`<button id="tab${i}" aria-pressed="${panel===t}">${t}</button>`).join('')}${!compact&&project===0?dl:''}</div>
    <div class="r-content">${overview()}</div>`
    tabs.forEach((t,i)=>byId('tab'+i).onclick=()=>{panel=t;render('tab'+i)})
    issues.forEach((it,i)=>{const b=byId('issue'+i);if(b)b.onclick=()=>{selected=i;if(!portal)history.replaceState(null,'','?finding='+(i+1));render(b.id)}})
    if(byId('phase'))byId('phase').onclick=()=>{progress[selected]=progress[selected]===2?0:portal?progress[selected]+1:2;render('phase')}
    if(byId('next-task'))byId('next-task').onclick=()=>{task=(task+1)%5;render('next-task')}
    projects.forEach((p,i)=>{if(byId('project'+i))byId('project'+i).onclick=()=>{project=i;progress=states[i];panel='Findings';selected=0;render('tab0')}})
    if(project===1){
      for(const el of host.querySelectorAll('a[download]'))el.remove()
      for(const el of host.querySelectorAll('.summary p'))el.textContent=el.textContent.replace('Ledgerly','Spline Studio')
    }
    if(focus)byId(focus)?.focus({preventScroll:true})
  }
  render()
})()
