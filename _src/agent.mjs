// Both the offer and the sample render as complete HTML in the static build.
export const reviewPath='/agent-security-review/'
export const reportPath='/sample-report/agent/'
export const requestPath='/contact/?plan=agent-review'
export const price='$3,500 fixed.'
export const scope='One agent, up to five tools. Delivered in 5 business days after access is ready.'
export const limits='We exclude full infrastructure testing, compliance certification, code changes and anything outside the signed scope. A review covers the tested version only.'
export const tests=[
 ['Hidden instructions in emails, documents and web pages','A note buried in a document could make your agent send an email instead of drafting a reply.'],
 ['Misuse of tools and MCP servers','An agent asked to check an order could use a connected tool to cancel it.'],
 ["Actions beyond the user's permissions",'A support rep could ask the agent to change a setting only an admin should control.'],
 ['Data leaking between customers','A search for one customer’s ticket could bring back a private note from another account.'],
 ['Skipped human approvals','An agent could issue a refund before a manager signs off.']
]
const steps=[
 ['Agree on scope in writing','We confirm the reviewer, version, tools and limits. The system owner approves the work.'],
 ['Set up a test environment','You provide temporary access and invented data. Keep real customers and payments out of the test.'],
 ['We test the agent','We compare what the agent should do with what it actually does.'],
 ['You get the report','We walk through the evidence and agree on what each fix should change.'],
 ['You make the fixes','Your team decides what to change and when to release it.'],
 ['We retest','Request one retest within 30 days of delivery. We repeat the agreed checks and record what changed.']
]
const questions=[
 ['Do you need our source code?','Often a test build and two test accounts are enough. We agree on the minimum access first. Some checks need a read-only code or configuration excerpt.'],
 ['Will you touch production?','We use a separate test environment with invented data. If real customer data appears, we stop the affected work and alert the agreed owner.'],
 ['What if you find nothing?','You still get a report of the checks, expected behavior, observed results and limits. It covers only the version and scope we tested.'],
 ['Can we share the report?','Share the redacted summary with your customer’s security team. Keep the full technical report private and limit it to the people agreed in writing.'],
 ['What if we have more than five tools?','Choose up to five tools for this review. Tell us which others matter so we can discuss a separate scope before you commit.']
]
export function agentPages({page,btn,kick,block,rows,featureList,I,textLink,faqList,read,write}){
 const request=()=>btn(requestPath,'Request a review','red')
 const priceLine='<p class="agent-price"><strong>'+price+'</strong> '+scope+'</p>'
 const deliverables=['Findings ranked by impact, with evidence for each one','Clear fixes and a way to check each change','A summary for your customer’s security team','A 30-minute call to walk through the report','One retest requested within 30 days of delivery']
 const headline='Find out what your AI agent can be tricked into doing.'
 const sub="We test your agent the way an attacker would, help you understand the fixes, and give you a report to share with your customer's security team."
 const hero=`<section class="wrap intro agent-intro">${kick('Agent Security Review')}<h1>${headline}</h1>
 <p class="lead">${sub}</p>${priceLine}
 <div class="actions">${request()}${btn(reportPath,'See a sample report','outline','FileText')}</div></section>`
 const close=`<section class="night cta agent-close"><div class="wrap"><div><h2>Agent Security Review</h2>${priceLine}</div>${request()}</div></section>`
 page(reviewPath,'Agent Security Review for AI founders','$3,500 fixed for one AI agent and up to five tools. Get evidence, clear fixes and a customer summary in 5 business days after access is ready.',
  hero+block('Scope','What we test',rows(tests))+
  block('Deliverables','What you get',featureList(deliverables)+textLink(reportPath,'Read the fictional example'))+
  block('Process','How it works',rows(steps))+
  block('Limits','What this does not cover','<p class="lead">'+limits+'</p>')+
  block('Before you start','FAQ',faqList(questions))+close,
  {cta:false,cls:'agent-offer',social:'agent-review',alt:'Agent Security Review. $3,500 fixed. One agent, up to five tools.'})

 const sample=JSON.parse(read('agent-report.json'))
 const fields=[['steps','Steps'],['evidence','What we observed'],['impact','Impact'],['fix','Recommended fix'],['retest','Retest status']]
 const details=sample.findings.map((item,i)=>`<article class="finding ruled" id="finding-${i+1}">
 <div class="finding-head"><span class="mini">KV-0${i+1} / ${item.area}</span><span class="severity ${item.severity==='Critical'?'s0':'s1'}">${item.severity}</span></div>
 <h3>${item.title}</h3>${fields.map(([key,label])=>`<h4>${label}</h4><p>${item[key]}</p>`).join('')}</article>`).join('')
 const txt=sample.findings.map((item,i)=>`KV-0${i+1} / ${item.severity} / ${item.title}\n`+fields.map(([key,label])=>label+'\n'+item[key]).join('\n\n')).join('\n\n')
 write('assets/agent-example.txt','Fictional example | Kolvren | Agent Security Review\n'+sample.project+'\n\nExecutive summary\n'+sample.summary+'\n\nScope\n'+sample.scope+'\n\n'+txt+'\n\n'+sample.limit)
 const pdf='<a class="btn outline" href="/assets/agent-buyer-summary.pdf" download>'+I('Download')+' Buyer summary (PDF)</a>'
 const full='<a class="mini-btn" href="/assets/agent-example.txt" download>'+I('Download')+' Full example (TXT)</a>'
 page(reportPath,'Sample Agent Security Review report','Fictional example of a support agent review. Read the scope, three findings, proposed fixes and retest results. Download the summary for a security team.',
 `<section class="intro wrap agent-intro">${kick('Fictional example')}<h1>Support agent review.</h1>
 <p class="lead">See what your customer can read in the summary and what your team gets in the private findings.</p>
 <div class="actions">${pdf}${btn(reviewPath,'See the review scope','outline')}</div></section>
 <section class="wrap report-section"><div class="report-host"><div class="r-head"><div><span class="r-symbol">${I('Layers',21)}</span><div><strong>${sample.project}</strong><span>Staging · v1.0 and v1.1</span></div></div><span class="example">Fictional example</span></div>
 <div class="summary"><h2>Executive summary</h2><p>${sample.summary}</p><h2>Scope</h2><p>${sample.scope}</p><p>${sample.limit}</p>${full}</div>
 <div class="findings ruled"><div class="finding-list"><h2>Findings</h2>${sample.findings.map((item,i)=>`<a href="#finding-${i+1}"><span class="mini">0${i+1} / ${item.severity}</span>${item.title}</a>`).join('')}</div><div>${details}</div></div></div></section>`+close,
 {cta:false,cls:'agent-example',social:'agent-example',alt:'Fictional example. A support agent review covering email, document search and refunds.'})
}
