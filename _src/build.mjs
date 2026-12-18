// Build with node _src/build.mjs from the repository root. No runtime dependencies.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {dirname} from 'node:path'
import {agentPages,reviewPath,reportPath,requestPath,price,scope,limits,tests} from './agent.mjs'
const read=file=>readFileSync('_src/'+file,'utf8')
const write=(file,html)=>{mkdirSync(dirname(file),{recursive:true});writeFileSync(file,html.trimEnd()+'\n')}
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const domain='https://kolvren.me'
const routes=[]
const icons=JSON.parse(read('icons.json'))
write('assets/ui.svg',`<svg xmlns="http://www.w3.org/2000/svg">${Object.entries(icons).map(([id,paths])=>`<symbol id="${id}" viewBox="0 0 24 24">${paths}</symbol>`).join('\n')}</svg>`)
const I=(name,size=18)=>`<svg class="ico" width="${size}" height="${size}" aria-hidden="true"><use href="/assets/ui.svg#${name}"/></svg>`
const brand=`<a class="brand" href="/" aria-label="Kolvren home"><img src="/assets/mark.svg" width="34" height="34" alt="">Kolvren</a>`
const btn=(href,title,kind='',icon='ArrowRight')=>`<a class="btn ${kind}" href="${href}">${title} ${icon?I(icon):''}</a>`
const check=()=>btn('/check/','Free 2-minute self-check','red')
const sample=()=>btn('/sample-report/',I('FileText')+' Sample report','outline','')
const textLink=(href,title)=>`<a class="more" href="${href}">${title} ${I('ArrowRight',17)}</a>`
const links=items=>items.map(([t,h])=>`<a href="${h}">${t}</a>`).join('')
const products=[['All products','/products/'],['Free readiness check','/check/'],['Launch & Pro','/pricing/'],['Continuous','/continuous/'],['For agencies','/agencies/'],['Remediation','/remediation/']]
const resources=[['Founder guides','/resources/'],['Launch checklist','/guides/pre-launch-security-checklist/'],['How it works','/how-it-works/'],['Methodology','/methodology/'],['Portal demo','/demo/'],['FAQs','/faq/']]
const dropdown=(title,items)=>`<details class="drop"><summary>${title} ${I('ChevronDown',15)}</summary><div>${links(items)}</div></details>`
const header=`<a class="skip" href="#main">Skip to content</a>
<header class="header"><div class="wrap bar">${brand}
<a class="agent-mobile" href="${reviewPath}">Agent review</a>
<button id="mobile" aria-label="Navigation" aria-expanded="false" aria-controls="primary">${I('Menu',24)}${I('X',24)}</button>
<nav aria-label="Primary" id="primary"><a class="agent-nav" href="${reviewPath}">Agent review</a>${dropdown('Products',products)}
<a href="/pricing/">Pricing</a><a href="/sample-report/">Sample report</a><a href="/agencies/">Agencies</a>${dropdown('Resources',resources)}<a class="mobile-contact" href="/contact/">Contact</a></nav>
<div class="navend"><a href="/contact/">Contact</a>${btn('/check/','Free check','light compact','ArrowUpRight')}</div></div></header>`
const footer=`<footer class="night"><div class="wrap"><div class="footrow"><div>${brand}<p>Security reviews for AI-built apps.</p><a href="/contact/">Send a message ↗</a></div>
<div><strong>Products</strong>${links([["Agent review",reviewPath],...products])}</div><div><strong>Explore</strong>${links([['Sample report','/sample-report/'],...resources])}</div>
<div><strong>Kolvren</strong>${links([['About','/about/'],['Contact','/contact/'],['Trust center','/trust/'],['Disclosure','/disclosure/'],['Brand assets','/brand/']])}</div></div>
<div class="footnote"><span>© 2026 Kolvren</span><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a></div></div></footer>`
const kick=s=>`<div class="kick">${s}</div>`
const end=`<section id="contact" class="cta night"><div class="wrap"><h2>Know what to fix<br>before you ship<span>.</span></h2><div class="actions">${check()}${btn('/contact/','Talk to us','outline','ArrowUpRight')}</div></div></section>`
function page(path,title,description,content,{script='',schema,cta=true,noIndex=false,cls='',social='',alt='Kolvren security reviews for AI-built apps'}={}){
 const url=domain+path
 const fullTitle=esc(title+(path==='/'?'':' · Kolvren'))
 if(!noIndex)routes.push(url)
 const data={'@context':'https://schema.org','@graph':[
 {'@type':'Organization','@id':domain+'/#company',name:'Kolvren',url:domain+'/',logo:domain+'/assets/avatar.png',contactPoint:{'@type':'ContactPoint',contactType:'customer service',url:domain+'/contact/'}},
 {'@type':'WebPage',name:title,url,description,isPartOf:{'@type':'WebSite',url:domain+'/',name:'Kolvren'}},...schema?[schema]:[]]}
 write(path.endsWith('.html')?path.slice(1):path.slice(1)+'index.html',`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${fullTitle}</title><meta name="description" content="${esc(description)}">
<meta name="referrer" content="${['/contact/','/request/'].includes(path)?'strict-origin':'no-referrer'}"><meta name="theme-color" content="#09090a">
${noIndex?'<meta name="robots" content="noindex">':''}<link rel="canonical" href="${url}">
<meta property="og:title" content="${fullTitle}"><meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}"><meta property="og:type" content="website"><meta property="og:site_name" content="Kolvren">
<meta property="og:image" content="${domain}/assets/${social?social+'.png':'social.jpg'}"><meta property="og:image:alt" content="${esc(alt)}">
${social?`<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:image" content="${domain}/assets/${social}.png">`:''}
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/mark.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/assets/avatar.png">
<link rel="preload" href="/assets/geist.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/styles.css">
${cls==='company-page'?'<link rel="stylesheet" href="/assets/company.css">':''}
${script==='check'?'<link rel="stylesheet" href="/assets/check.css">':''}
<script type="application/ld+json">${JSON.stringify(data).replaceAll('<','\\u003c')}</script>
<script src="/main.js" defer></script>${script?`<script src="/assets/${script}.js"${script==='contact'?'':' defer'}></script>`:''}
</head><body class="${cls}">${header}<main id="main">${content}${cta?end:''}</main>${footer}</body></html>`)
}
const title=(k,h,p,actions='')=>`<section class="intro wrap">${kick(k)}<h1>${h}</h1><p class="lead">${p}</p>${actions?`<div class="actions">${actions}</div>`:''}</section>`
const faq=[
 ['Can I do this without a developer?', 'Yes. The free check has an “Unsure” option and explains what to ask. A paid report separates business impact from technical instructions. You can send the second part to a developer or use it with your coding assistant.'],
 ['Do you need my source code?', 'The free check needs no code, login or URL. For a paid assessment we agree on the minimum access first. A staging build with two test accounts is often enough to see behavior. Some questions need a read-only code or configuration excerpt.'],
 ['How fast will I receive my report?', 'Launch takes three business days and Pro takes five from the agreed kickoff, once written permission, test access and scope are in place. If access breaks, we agree on a new date with you.'],
 ['Does a good result mean my app is secure?', 'No. Your self-check measures what you can confirm. An independent review covers only the named workflows, version and dates. Future changes and areas outside scope can still introduce risk.'],
 ['Will anyone see our customer data?', 'Use synthetic records in a separate test environment. We stop and contact the named owner if real customer information appears. Agree on a private delivery channel and evidence deletion date before kickoff. Never send secrets by email.'],
 ['Can you fix the issues too?', 'Every review includes instructions. Implementation is separate. A remediation engagement starts at $1,500 for one agreed change, a pull request and a focused retest. You approve the merge.'],
 ['What if I need a retest?', 'Launch includes acceptance criteria for you to check. Pro and the Agent Security Review each include one combined retest of reported items requested within 30 calendar days of delivery. New features and further cycles need a new scope.'],
 ['What happens if I cancel or the scope is missed?', 'Cancel before kickoff for a full refund of the assessment fee. If a contracted check is missing, tell us within seven days of delivery. We complete it within five business days of receiving access or refund that line of work at its agreed price.'],
 ['How does monthly billing work?', 'After a baseline review, you can request a monthly plan. Work is scheduled on submission. Unused reviews expire each cycle. Cancel through the contact form before renewal. Access to the service continues through the paid period.'],
 ['Can I send the report to a buyer?', 'Pro and the Agent Security Review include a separate summary suitable for buyers. It identifies the reviewed release, scope, limitations and retest date when applicable. Keep the full technical report private. This is not a compliance certificate.'],
 ['Who reviews my app?', 'We confirm a named reviewer, relevant experience and availability with you before payment. Ask to see the proposed scope and review method before granting any access.'],
 ['What if nothing is found?', 'Your report documents the actions checked, expected outcomes, observed results and limits. An empty finding list covers only that version and scope.'],
 ['What if my launch date moves?', 'Use the contact form with your reference. We will check availability and agree on updated dates in writing. A target date on your request does not reserve a slot.'],
 ['When should I remove access?', 'Revoke temporary accounts and tokens as soon as the agreed work is complete. Confirm deletion of evidence on the agreed date. Arrange fresh, limited access for any retest.'],
 ['Which projects are a fit?', 'Web apps and SaaS where we can isolate a customer journey using test data. Tell us about regulated data or special procurement needs first. We will confirm fit before any commitment. Native devices, infrastructure audits and formal certifications are outside these plans.']
]
const faqList=items=>`<div class="questions">${items.map(([q,a])=>`<details><summary>${q}${I('Plus',21)}</summary><p>${a}</p></details>`).join('')}</div>`
const questions=(n=faq.length)=>`<section class="section wrap split" id="faq"><div>${kick('FAQ')}<h2>Before you start.</h2>${n<faq.length?textLink('/faq/','All questions'):textLink('/contact/','Ask another question')}</div>
${faqList(faq.slice(0,n))}</section>`
const featureList=items=>`<ul class="checks">${items.map(x=>`<li>${I('Check')} ${x}</li>`).join('')}</ul>`
const plans=[
 ['Launch','499','Before your first customer.',['One app, one workflow, two test users','Ranked findings and a fix checklist','Fix prompts · you retest the changes','3 business days · 7 days of email help'],'Request Launch','/request/?plan=Launch'],
 ['Pro','1,499','For teams with paying customers.',['Up to three workflows in one app','Ranked fixes, prompts and buyer summary','30-minute call · one reviewer retest requested within 30 days','5 business days · 30 days of email help'],'Request Pro','/request/?plan=Pro'],
 ['Continuous','299','After a Launch or Pro review.',['One small change review per month','One app with a recorded baseline','Monthly history and open action list','3 business days per change · email help'],'Explore Continuous','/continuous/']
]
function pricing(){return `<div class="pricing">${plans.map(([name,price,desc,list,cta,href],i)=>`<article class="plan ${i===1?'night':''}"><h3>${name}</h3><p>${desc}</p><div class="price">$${price} <small>${i===2?'/ month':'once'}</small></div>${featureList(list)}${btn(href,cta,i===1?'red':'outline')}</article>`).join('')}</div>`}
const stages=[
 ['Choose a workflow','Pick a customer action that matters, like viewing a private invoice. Share your stack and launch date. Keep passwords and customer records out of the request.'],
 ['Agree on the boundaries','We confirm scope, price, exclusions, test environment and delivery date. The system owner signs before testing begins. Use temporary accounts with invented data.'],
 ['Get the evidence','A reviewer checks the agreed behavior and gives you a ranked plan with redacted examples. Each item explains the impact, the fix and how to tell if it worked.'],
 ['Verify the change','Use the acceptance checks or request the included Pro retest. After launch, submit a small change each month with Continuous to keep your record current.']
]
const rows=items=>`<div class="rows">${items.map(([h,p],i)=>`<div><span class="num">${String(i+1).padStart(2,'0')}</span><div><h3>${h}</h3><p>${p}</p></div></div>`).join('')}</div>`
const steps=`<section id="method" class="wrap section split"><div>${kick('How it works')}<h2>From first check<br>to verified fix.</h2>${textLink('/methodology/','See our methodology')}</div>${rows(stages)}</section>`
const concerns=[
 ['Users','Private data','Can one customer read another’s invoice?','A sign-in tells your app who someone is. Your server still has to confirm the invoice belongs to their workspace.'],
 ['CreditCard','Paid access','Can someone keep Pro after a downgrade?','A hidden button is only a visual cue. The server needs to check the current plan when someone uses a paid feature.'],
 ['Bot','AI usage','Who can run up your AI bill?','A shared usage budget lets one account spend everyone’s allowance. Set limits per workspace and decide what happens when one runs out.'],
 ['KeyRound','Secrets','Are private keys reaching the browser?','Public client identifiers and secret credentials do different jobs. Keep privileged operations and their keys on the server.'],
 ['Files','Documents','Do private links stay private?','A file may have stricter permissions than its preview. Apply the same access rules to both, with expiring links.'],
 ['Database','Storage','Who checks database permissions?','Review the rules for reading, writing and removing records. Confirm each role can access only its intended data.']
]
const cards=items=>`<div class="grid">${items.map(([icon,k,h,p,url])=>`<article>${I(icon,25)}<span class="mini">${k}</span><h3>${h}</h3><p>${p}</p>${url?textLink(url,'Learn more'):''}</article>`).join('')}</div>`
const tools=[['cursor','Cursor','cursor-app-security'],['lovable','Lovable','lovable-app-security'],['claude','Claude','ai-generated-code-security'],['supabase','Supabase','supabase-security-review'],['replit','Replit','replit-app-security'],['firebase','Firebase','firebase-security-review'],['v0','v0','vibe-coding-security']]
const wordWidths={cursor:123,lovable:94,claude:97,replit:92}
const stack=`<div class="stack"><div class="wrap"><span class="mini">Tools founders use</span><div class="logos">${tools.map(([id,t,slug])=>`<a href="/guides/${slug}/" aria-label="${t} security guide"><img src="/assets/${id}.svg" alt="" width="24" height="24">${wordWidths[id]?`<img class="word" width="${wordWidths[id]}" height="24" src="/assets/${id}-text.svg" alt="${t}">`:id==='v0'?'':t}</a>`).join('')}</div></div></div>`
const layerData=[
 ['Access control','Does each customer see only their own records?','/sample-report/'],
 ['Payments','Will a downgrade stop access to paid features?','/sample-report/?finding=2'],
 ['AI usage','Can one workspace spend your entire AI budget?','/sample-report/?finding=3']
]
const hero=`<div class="night hero-shell" id="top"><section class="hero wrap"><div class="pitch">${kick('App security reviews for founders')}
<h1>Built with AI.<br>Ready to launch<span>?</span></h1>
<p>Could one customer open another’s invoice? A reviewer checks one workflow in your app and gives you a prioritized fix list.</p>
<div class="actions">${btn('/request/?plan=Launch','Request a $499 Launch review','red')}${btn('/check/','Free 2-minute self-check','outline','')}</div>
<div class="note">${I('Clock',16)} Report in 3 business days from kickoff</div>
<a class="walk" href="#report">Try the invoice example ${I('ArrowRight',15)}</a></div>
<div class="art" role="group" aria-label="Explore three sample findings">
<img src="/assets/layers.webp" srcset="/assets/layers-520.webp 520w, /assets/layers-800.webp 800w, /assets/layers.webp 1254w" sizes="(max-width: 740px) 90vw, 43vw" alt="An exploded stack of three application layers" width="1254" height="1254" fetchpriority="high">
${layerData.map(([label,p,url],i)=>`<div class="hot hot${i}"><a href="${url}" aria-label="${label} · See sample finding" title="${p}"><span>${I('ArrowUpRight',14)}</span><b>${label}</b></a></div>`).join('')}</div>
</section>${stack}</div>`
const demo=compact=>`<div class="report-host ${compact?'compact-demo':''}" data-report="${compact?'compact':'full'}"><noscript>Enable JavaScript for the sample. <a href="/assets/sample-report.txt">Read the text report</a></noscript></div>`
const agentBand=`<section class="wrap agent-band"><h2>Selling an AI agent to larger companies? Get it tested before their security team asks.</h2>${btn(reviewPath,'See the Agent Security Review','red')}</section>`
const scene=read('invoice.inc')
page('/','Kolvren — Security reviews for AI-built apps','Request a $499 Launch review for one workflow, try the fictional invoice demo, or get a free private checklist without signing up.',hero+agentBand+scene+`
<section class="wrap section ruled split" id="practice"><div>${kick('Who reviews your app')}<h2>A person checks the evidence.</h2></div>
<div><p class="lead">Before you pay, confirm the reviewer’s name, experience and available dates. After written owner authorization, the reviewer uses temporary accounts and invented data in a test environment.</p><p class="scope-note">You get a private report with the impact, evidence, person responsible and steps to verify each fix. Your team controls any changes.</p>${textLink('/methodology/','See how we work')}</div></section>
<section id="engagements" class="wrap section ruled"><div class="section-top"><div>${kick('Pricing in USD')}<h2>Choose your review.</h2></div>${textLink('/pricing/','Compare scope and terms')}</div>${pricing()}</section>
<section class="night" id="rules"><div class="wrap section split"><div>${kick('Free questionnaire')}<h2>Start with what<br>you know.</h2></div><div><p class="lead">Get a checklist and an editable note for your developer. No sign-up or app scan. Your answers stay in this tab.</p>${check()}</div></div></section>
${questions(5)}`,{script:'invoice',cls:'home',cta:false})

// Reports and free check
const findings=JSON.parse(read('findings.json'))
write('assets/report.js',read('report.js').replace('__FINDINGS__',JSON.stringify(findings)))
const summaryText=`KOLVREN  /  FICTIONAL EXAMPLE  /  LEDGERLY  /  BASELINE
Pro assessment · 12 Nov 2026 · Staging build v1.8
Scope: customer invoice access, paid exports and AI allowances.

Two findings require attention before new workspaces are invited. One further
action addresses spending controls. All three remain open at this baseline.
A retest of a specific version is needed to verify progress.

This is an illustrative record only. Other workflows, third-party systems,
production infrastructure and later changes are outside its scope.
It does not certify a product, an organization or ongoing security.`
write('assets/buyer-summary.txt',summaryText)
write('assets/sample-report.txt',summaryText+'\n'+findings.map((f,i)=>`
KV-0${i+1} · ${f.title.toUpperCase()} · ${f.severity} · Open
Owner: ${f.owner}
Impact: ${f.impact}
Evidence: ${f.evidence}
Fix: ${f.fix}
Assistant prompt: ${f.prompt}
Acceptance: ${f.test}
`).join('')+'\nReview every proposed change with a human before merging.')
const reportHeading=title('Kolvren Pro / Example','Inside a security review.','Fictional Pro report. Launch covers one workflow and you retest it. Pro includes one reviewer retest requested within 30 days. The text shows the original findings. The PDF includes a fixed retest. Neither changes with the simulation.')
const reportActions=`<div class="actions under"><a href="/assets/sample-report.pdf" download class="btn">${I('Download')} Sample PDF · includes retest</a>${btn('/demo/','Explore portal demo','outline','ArrowUpRight')}</div>`
page('/sample-report/','Sample security assessment report','Read a fictional Pro assessment with business impact, developer instructions, an AI prompt and a retest for each finding.',reportHeading+`<section class="wrap report-section" id="finding">${demo(false)}${reportActions}${textLink(reportPath,'See the fictional support agent report')}</section>`,{script:'report'})
page('/demo/','Customer portal demo','Explore a fictional client workspace with findings, retests, project history and sample onboarding.',title('Portal demonstration','The review workspace.','Try the project switcher or simulate a retest. This is a local demo with fictional data. Nothing is submitted, billed or saved. Reload to reset.')+`<section class="wrap report-section" id="finding"><div class="report-host" data-report="portal"><noscript>Enable JavaScript for this demo or <a href="/assets/sample-report.txt">read the fictional report</a>.</noscript></div></section>`,{script:'report',noIndex:true})
page('/check/','Free app security readiness check','Answer questions about your app and receive a private, personalized checklist. No login, code or URL needed.',title('Kolvren Free','Your launch check.','A free two-minute questionnaire. Get a checklist and a question for your developer. No sign-up or app scan. Your answers stay in this tab.')+`<div id="check" class="wrap"><noscript>For a personalized result, turn on JavaScript. <a href="/assets/checklist.txt">Download the standard checklist</a>.</noscript></div><div class="wrap under">${textLink('/guides/pre-launch-security-checklist/','Read the founder checklist')}</div>`,{script:'check',cta:false,cls:'selfcheck'})
const block=(k,h,content)=>`<section class="wrap section ruled split"><div>${kick(k)}<h2>${h}</h2></div><div>${content}</div></section>`
const paragraph=(k,h,p,href,text)=>block(k,h,`<p class="lead">${p}</p>${href?textLink(href,text):''}`)
agentPages({page,btn,kick,block,rows,featureList,I,textLink,faqList,read,write})
const policy=paragraph('Our scope commitment','You get the checks you agreed to.',faq[7][1]+' Your proposal assigns a price to each check. A clean result is still a delivered review.','/terms/','Read the terms')
const small='One change means a single change to a previously reviewed workflow, up to 200 changed lines of human-readable source, excluding generated files. New workflows, architecture changes and incident response require separate scoping.'
const services=[
 ['ListChecks','Free','Readiness check','Choose your stack and confirm which safeguards you’ve checked. Get a personalized action list in your browser.','/check/'],
 ['Target','$499 once','Launch','One customer journey, two test accounts and three business days. Start with the action that carries the most risk.','/pricing/#scope'],
 ['Layers','$1,499 once','Pro','Up to three connected journeys. Get a buyer summary, a live handoff and a focused retest after your team ships fixes.','/sample-report/'],
 ['Layers',price,'Agent Security Review',scope,reviewPath],
 ['GitBranch','$299 / month','Continuous','Keep a release history and get one small change checked each month after your baseline.','/continuous/'],
 ['Users','$1,199 / month','Agency','Plan three reviews across up to five previously assessed apps and hand each client their own summary.','/agencies/'],
 ['CodeXml','From $1,500 once','Remediation','Get an implementation proposal, a pull request and a retest for a defined change.','/remediation/']
]
page('/products/','App security products for founders','Compare the free check, launch review, Pro assessment, monthly release reviews and optional fixes.',title('Products','Start with your next release.','From your first pilot to recurring releases, choose the level of independent review you need.',check()+btn('/pricing/','Compare pricing','outline'))+`<section class="wrap catalog">${cards(services)}</section>`+steps)
page('/pricing/','Security assessment pricing','Compare $499 Launch, $1,499 Pro, the $3,500 Agent Security Review, monthly reviews, agency plans and remediation.',title('Pricing / USD','A clear scope and a fixed price.','Request a review without paying today. We confirm the reviewer, price, scope and dates before payment. The clock starts at kickoff with written authorization and test access.',textLink('/check/','Try the free self-check'))+
block('AI agents / USD','Agent Security Review',`<p class="lead"><strong>${price}</strong> ${scope}</p>
<p class="scope-note">Includes ranked findings, evidence, fixes to apply, a customer summary, a 30-minute call and one retest requested within 30 days of delivery.</p>
<p class="scope-note">${limits}</p><div class="actions agent-links">${btn(reviewPath,'See what we test','outline')}${btn(requestPath,'Request a review','red')}</div>`)+
`<div class="wrap catalog">${pricing()}</div>
<section id="scope" class="night"><div class="wrap section split"><div>${kick('Defining scope')}<h2>What counts as a workflow?</h2></div><div><p class="lead">One user goal in one app. Viewing and downloading your own invoice counts as one. Inviting a teammate or changing a subscription each counts as another.</p>${textLink('/sample-report/','See three examples')}</div></div></section>`+
block('Launch and Pro','What’s covered',rows([
 ['Review boundaries','We follow the chosen action through sign-in, permission checks and data access. Storage, payments and AI permissions are included where they affect that action and appear in the signed scope.'],
 ['What you receive','A private report with prioritized findings, business consequences, evidence, suggested fixes, assistant prompts and acceptance checks. Launch is self-retest only.'],
 ['Pro adds depth','Review relationships between roles, tenants, subscription state and AI tools across the agreed journeys. Includes architecture notes, a shareable summary and one consolidated retest requested within 30 days.'],
 ['Timing and limits','Business days start at kickoff with access ready. Code changes, full infrastructure coverage, formal pentest certificates and incident response are excluded.']
]))+
block('Other ways to work','After your review',`<p>${small} Monthly allowances do not roll over.</p>${textLink('/continuous/','Continuous · $299 per month')}<br>${textLink('/agencies/','Agency · $1,199 per month')}<br>${textLink('/remediation/','Remediation · from $1,500')}`)+policy+questions(4))
const offer=(path,k,h,p,plan,sections)=>page('/'+path+'/',k,p,title(k,h,p,btn('/request/?plan='+plan,'Request '+plan,'red')+btn('/pricing/','Compare plans','outline'))+sections)
offer('continuous','Continuous security reviews','Check what changed.','$299 per app per month after a paid baseline. Get one focused release review, a running record of open findings and a monthly summary.','Continuous',
block('The monthly cycle','A human checks the decision.',rows([
 ['Send one change','Share an approved diff and the behavior that should stay true. For example, “A former member can no longer download a file.” '+small],
 ['Receive release notes','Within three business days of acceptance and working test access, a reviewer checks the agreed behavior and records the evidence, impact and next action.'],
 ['Keep a history','Each month you get the release record, remaining actions and changes to prior findings. If you submit nothing, the record says no new verification took place.']
]))+paragraph('Boundaries','For teams shipping regularly.','Tooling can compare inputs and help organize records. A reviewer decides what changed and signs off on each observation. There is no 24/7 monitoring, automatic repository connection or emergency response. Email questions are included while active. Cancel before renewal. Unused reviews expire monthly.','/demo/','Explore an example workspace'))
offer('agencies','Security for agencies','An independent check before handoff.','$1,199 per month for up to five client apps. Pool three small change reviews each month and give each client a separate, shareable release summary.','Agency',
paragraph('Free client handoff','Agree on one outcome.','Give a client a blank review brief. It includes a fictional example, an authorization checklist and a place to name the owner. No project details are attached.','/assets/agency-handoff.txt','Get the agency handoff')+block('Client delivery','One scope per client.',rows([
 ['Establish a baseline','Each app needs its own Launch or Pro review, billed separately. Start the portfolio with a Pro engagement. Your client must authorize the named systems, reviewers and recipients.'],
 ['Allocate the three checks','Send a change for any covered app. Each accepted change takes three business days with access ready. '+small],
 ['Hand off cleanly','We prepare a per-client summary, plus a monthly overview for your approved agency lead. Forward only the relevant summary. Co-branding is by agreement. No live dashboard or white-label certification is included.']
]))+paragraph('Compare the cost','When the bundle fits.','Four individual plans cost $1,196 per month and include four reviews. Choose those if each app ships monthly. The $1,199 agency plan suits five apps with staggered releases or teams that need consolidated reporting. Price your own delivery work separately. No rollover. Cancel before renewal.','/demo/','Explore the sample workspace'))
offer('remediation','Security remediation','From finding to pull request.','From $1,500 once for one confirmed issue in one codebase. We agree on a fixed quote and target five business days after access and scope are ready.','Remediation',
block('Implementation','You keep release control.',rows([
 ['Agree on success','Bring a verified finding and define expected behavior, acceptance tests and rollback steps. Confirm the staging environment and limited branch access.'],
 ['Review a proposed fix','Receive one pull request, targeted regression checks and a handoff note. You review and merge. No production deploy, broad refactor, infrastructure migration or third-party fee is included.'],
 ['Check the result','One focused retest of the agreed change on staging is included. Any new issue gets a separate scope before more work begins.']
]))+policy)
page('/how-it-works/','How a security assessment works','Understand access, written authorization, delivery, remediation and retesting.',title('How it works','A review you can follow.','We start with what your customer needs to do and where their access should stop.',sample())+steps+policy)
page('/methodology/','Application security review methodology','See how Kolvren defines scope, works with synthetic data, grades findings and verifies a change.',title('Methodology','Evidence for each finding.','We start with one sentence that should always be true. For example, only a current member of an organization can download its invoices.')+
block('Review method','What goes on the record',rows([
 ['Permission before access','Write down the asset owner, version, roles, allowed environments, exclusions, schedule, safe limits, stop conditions and an escalation contact. No authorization means no testing.'],
 ['Trace the action','Map what the screen promises to the decisions made by the server, database, storage provider and any relevant tools. Use isolated test users and invented records.'],
 ['Compare expected and observed behavior','Confirm what the allowed user can do and what an unrelated user cannot do. Preserve the smallest useful redacted observation. Separate unverified questions from confirmed findings.'],
 ['Agree on a fix','Assign an owner and a pass condition. Record the version and date of any follow-up review. A change is marked verified only when the agreed behavior holds in that environment.']
]))+block('Agent Security Review','How we test an AI agent',rows(tests)+
 `<h3 class="agent-record">Record the evidence</h3><p class="scope-note">For each check, record the test version, role, tool, expected action and actual result. Keep a redacted log or screenshot with invented data. Stop if real customer data appears.</p>
 <h3 class="agent-record">Retest the fix</h3><p class="scope-note">Repeat the same check on the updated version. Confirm the allowed action still works and the disallowed action stops. Record the date, version, evidence and anything still open.</p>${textLink(reviewPath,'See the Agent Security Review')}`)+block('Severity','Prioritize by impact.',rows([
 ['Critical','Immediate, broad access to sensitive data or control. Pause the affected release and notify the named owner immediately upon confirmation.'],
 ['High','Material unauthorized actions or exposure with defined preconditions. Resolve before expanding access.'],
 ['Medium','Limited exposure or bounded abuse risk. Assign an owner and a near-term release.'],
 ['Low','A defense could be stronger, with minimal demonstrated direct impact. Record a follow-up date.']
]))+block('Reference material','How we set expectations',`<p>These are qualitative priorities. Our reference points include the <a href="https://asvs.owasp.org/">OWASP Application Security Verification Standard</a> and <a href="https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html">OWASP authorization guidance</a>. A focused review does not cover the full standard or confer certification.</p>${textLink('/trust/','Trust and data handling')}`))
page('/faq/','Frequently asked questions','Practical questions about access, pricing, retesting, cancellations and recurring reviews.',title('Help','Questions founders ask.','Know what happens before, during and after your review.')+questions())

// Company pages. Keep booking, payment and authorization separate from an email inquiry.
{
 const mail = '<a href="/contact/">the contact form</a>'
 const company = {cls:'company-page',cta:false}
 page('/request/','Request an app security review','Choose your plan, describe the workflow and ask for availability. No payment or access required.',read('request.inc'),{...company,script:'request'})
 const inquiry = `<form action="https://kolvren-review.pages.dev/api/contact" method="post" id="inquiry" class="wrap">
 <div><label for="sender">Your name</label><input name="name" id="sender" autocomplete="name" required maxlength="80">
 <label for="reply">Your email</label><input type="email" name="email" autocomplete="email" id="reply" required maxlength="254">
 <label for="topic">What can we help with?</label>
 <select name="topic" id="topic">
 <option value="General">General question</option>
 <option value="Launch">Launch review</option><option value="Pro">Pro review</option>
 <option value="Continuous">Continuous</option><option value="Agency">Agency</option>
 <option value="Remediation">Remediation</option><option value="Privacy">Privacy request</option>
 <option value="Disclosure">Responsible disclosure</option><option value="Billing">Billing or cancellation</option>
 </select>
 <div hidden><label for="fax">Leave empty</label><input name="fax" id="fax" tabindex="-1" autocomplete="off"></div>
 </div>
 <div><label for="message">Your message</label>
 <textarea name="message" id="message" rows="6" minlength="10" maxlength="2000" placeholder="Tell us about your app, your timeline or a question you have." required aria-describedby="contact-tip"></textarea>
 <p id="contact-tip">Leave out credentials, customer data and sensitive details. See our <a href="/privacy/">privacy policy</a>.</p>
 <div class="actions"><button class="btn red" type="submit">Send message ${I('ArrowRight')}</button></div>
 <p id="request-status" role="status" tabindex="-1"></p></div></form>`
 page('/contact/','Contact Kolvren','Message Kolvren about your next release, pricing or a security review.',
   `<section class="intro wrap contact-heading">
   ${kick('<span class="general-inquiry">Contact</span><span class="agent-only">Agent Security Review</span>')}
   <h1><span class="general-inquiry">Tell us what you’re shipping.</span><span class="agent-only">Request a review</span></h1>
   <p class="lead general-inquiry">Send a question about your app. We’ll reply to the address you provide.</p>
   <p class="agent-only agent-price"><strong>${price}</strong> ${scope}</p>
   <noscript><a class="more general-inquiry" href="#agent-request">Request an Agent Security Review</a></noscript></section>`+
   read('agent-request.inc')+'<div class="general-inquiry">'
   +inquiry+paragraph('What happens next','We agree on the scope.','We discuss the outcome you need, the proposed reviewer, required access, price and available dates. You decide whether to proceed. Only the system owner can authorize a review.','/pricing/','Compare the plans')+'</div>',
   {...company,script:'contact'})

 page('/about/','About Kolvren','Learn why Kolvren offers focused, human security reviews to founders and agencies building software with AI.',
   title('About Kolvren','A second pair of eyes for founders.','Kolvren reviews the customer actions that matter most when an AI-built web app goes from a working demo to a real business.',sample())+
   paragraph('Our purpose','Start with a real decision.','A founder can show you how a client opens an invoice. The harder question is who else can see it. We help the person responsible for launch translate that question into a rule, a review and a test they can use again.','/methodology/','Read the method')+
   paragraph('AI agents','What can your agent do for a customer?','A support agent may be allowed to draft a refund request while only a manager can approve it. We check that distinction using invented orders in a test environment.',reviewPath,'See the Agent Security Review')+
   block('Accountability','Know who is involved.',rows([
     ['Before you commit','Ask us for the proposed reviewer’s identity, relevant experience and role, along with the contracting details. Confirm those details and any buyer requirements in writing before sharing access.'],
     ['During the review','A person compares the behavior you expect with evidence from the approved environment. We separate confirmed observations from unanswered questions.'],
     ['After the handoff','Your team controls implementation. Where we also propose a fix, we identify our role and the scope of the follow-up check. You can choose a separate reviewer.']
   ]))+paragraph('Get in touch','Bring a release question.',`For questions about review fit, qualifications or working together, use ${mail}.`,'/contact/','Send a message'),company)

 page('/trust/','Kolvren trust center','Understand authorization, confidentiality, handling of assessment evidence, access boundaries and reporting options.',
   title('Trust center','You control the scope.','Decide what we can review, who can see the evidence and when access ends. Agree on those terms before anyone connects to your app.',btn('/methodology/','Review method','red')+sample())+
   block('Before access','What we agree in writing',rows([
     ['Owner and boundaries','Identify the system owner, reviewer, approved assets, test version, limits, dates, exclusions and stop contact. Agencies need authorization for each client.'],
     ['Confidentiality and access','Agree on recipients, confidentiality terms, any required NDA, approved tools and a private exchange channel. Prefer temporary, least-privilege access to an isolated environment with invented data.'],
     ['Evidence and deletion','Set a retention period, deletion date and owner for project evidence. Avoid sending source code or private records through ordinary email. Agree on any third-party processing before access.']
   ]))+
   block('During and after','Who sees what',rows([
     ['If real customer data appears','Stop the affected work and alert the agreed owner privately. Avoid copying the data. Reconfirm the test conditions before continuing.'],
     ['Private findings','Keep technical evidence to the minimum needed to explain the result. Send it only to agreed recipients. Use a separate, redacted buyer summary where included.'],
     ['Closeout','Revoke temporary credentials and remove reviewer access. Follow the written evidence deletion schedule. Arrange fresh access for a later retest if needed.']
   ]))+
   paragraph('Public materials','Understand the limits.','The free check is based on your answers. Sample records and the portal are fictional. A paid assessment applies only to the authorized version and workflows. Kolvren does not issue compliance certificates or guarantee ongoing security.','/privacy/','Read the privacy policy')+
   paragraph('Report a concern','Contact us privately.',`For a concern about this site, use ${mail} with a short description and no sensitive evidence. For an active engagement, use the agreed escalation contact.`,'/disclosure/','Responsible disclosure'),company)

 page('/privacy/','Privacy policy','How Kolvren handles self-check answers, website requests, contact messages and assessment evidence.',
   title('Privacy policy / 17 December 2026','Your information.','You can read the guides, use the self-check and explore the demo without registering or providing contact details.')+
   block('While browsing','What stays on your device',rows([
     ['Readiness check and demo','The site keeps answers and demo changes in page memory. It sends no answers to Kolvren and creates no user account. Reloading resets the experience. Files you download and text you copy remain under your control.'],
     ['Sharing','The public link contains no answers. Your editable developer brief and action plan are generated locally. Review them before sharing, especially if you have added your own information.'],
     ['Hosting and analytics','Hosting providers process requests to serve the site and limit abuse. GitHub Pages hosts our site. We use Cloudflare for request storage and anonymous counts of visits, check progress, sample interactions, sharing actions, plan selections, agent review page views, button clicks and successful requests. A random session identifier and broad source category help count each step once per session. We exclude answers, free text and contact details from these counts. We use no advertising cookies.']
   ]))+
   block('Contact and projects','What you choose to send',rows([
     ['Contact form','When you send a message or request, we store the fields you submit, source category, reference and status in Cloudflare D1 for follow-up. FormSubmit can receive a notification containing the reference and plan, without the contact details or message. We use a temporary rate limit to prevent abuse. Providers may retain records under their own policies. Read the <a href="https://formsubmit.co/privacy.pdf">FormSubmit privacy terms</a> and <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare privacy policy</a>. Do not send sensitive evidence.'],
     ['Project records','Before a paid review we agree on access, evidence, approved tools, recipients and deletion timing. Keep credentials and personal records out of inquiry emails. Project material is for the agreed engagement.'],
     ['Retention and requests',`We keep correspondence only as needed to handle the inquiry, engagement and applicable record obligations. To ask about access, correction or deletion of information held by Kolvren, use ${mail}. We may need to confirm your identity first.`]
   ])),company)

 page('/terms/','Terms of service','Read the limits of the free check, engagement terms, scope commitment, cancellation and retesting policies.',
   title('Terms of service / 17 December 2026','What’s included.','These terms describe use of the website and our standard offers. Your signed engagement defines the contracting parties, specific work, timing, fees and any agreed variations.')+
   block('Scope','Using Kolvren',rows([
     ['Free resources','Guides, personalized checklists and sample records are educational. They do not constitute a test, independent assessment or certification. You may use your action plan internally. Do not present samples as findings about your app.'],
     ['Authorization','An inquiry does not book a review or grant permission to test. Paid work requires written authorization from the system owner and a defined scope. You are responsible for arranging access you are entitled to grant.'],
     ['Delivery','Prices are in USD. Assessment timing starts at the agreed kickoff once scoped access is working. If access fails, we agree on a revised date. Reviews cover only the specified workflows, environment and version. No review guarantees that all issues will be found.']
   ]))+
   block('Service terms','Changes and refunds',rows([
     ['Scope commitment',faq[7][1]+' The proposal allocates fees by check. A completed check can yield no findings.'],
     ['Retests and implementation',faq[6][1]+' Implementing changes requires a separate quote. Remediation includes a focused retest of the agreed change. You control approval and release.'],
     ['Monthly services',faq[8][1]+' Continuous requires a paid baseline. Agency requires separate authorization and assessment for each covered app. Neither plan provides emergency response.'],
     ['Questions',`Review the <a href="/pricing/">plan limits</a> and <a href="/privacy/">privacy policy</a> before proceeding. For scope questions or cancellation, use ${mail} with your agreement reference and no sensitive evidence.`]
   ])),company)

 page('/disclosure/','Responsible disclosure','How to report a potential security issue with kolvren.me privately and avoid exposing customer information.',
   title('Responsible disclosure','Report a concern privately.',`If you notice a potential security issue on kolvren.me, use ${mail}. Select Responsible disclosure and leave sensitive details out of the first message.`,btn('/contact/?plan=Disclosure','Report a concern','red','Mail'))+
   block('Reporting process','What to include',rows([
     ['Describe what you noticed','Include the public page path without query parameters, approximate time and time zone, expected behavior and a brief description of the possible impact. Provide a way to reach you.'],
     ['Protect private information','Stop if you encounter information that belongs to someone else. Do not access more, copy data or send credentials, personal details or unredacted screenshots. Request a private channel for any necessary follow-up.'],
     ['Coordinate next steps','We review the report and may ask for clarification through the agreed channel. Please coordinate any publication with us so affected people can be protected.']
   ]))+
   paragraph('Scope','A reporting channel only.','This invitation gives no permission to test our site, customer apps or third-party systems. It offers no bounty. For issues in a client engagement, use the private contact in the signed scope.','/trust/','Trust center'),company)
}

const guides=JSON.parse(read('guides.json'))
const guideUrl=g=>'/guides/'+g.slug+'/'
const checklist=`<a href="/assets/checklist.txt" download class="btn outline">${I('Download')} Launch checklist</a>`
page('/resources/','Founder security guides and checklists','A practical library of launch checklists, platform-specific guides and security questions for founders using AI coding tools.',title('Resources','Founder security guides.','Pick your stack or a launch decision. Each guide ends with concrete steps you can take back to your team.',checklist)+`<div class="wrap library"><label for="guide-search">Search all guides</label><input type="search" id="guide-search" placeholder="Try Supabase or payments"><span role="status" id="matches">${guides.length} guides</span>${guides.map(g=>`<a href="${guideUrl(g)}" class="guide-link"><span class="mini">${esc(g.category)} / ${g.minutes} min</span><div><h2>${esc(g.title)}</h2><p>${esc(g.description)}</p></div>${I('ArrowUpRight',22)}</a>`).join('')}</div>`)
const worked={
 'lovable-app-security':[1,'A Lovable client portal','Cedar and Birch each have a test invoice. The invoice page and its PDF should only open for the matching client.'],
 'supabase-security-review':[1,'A Supabase storage rule','A removed project member should lose access to private attachments along with the project record. Check both permissions.'],
 'cursor-app-security':[2,'A Cursor billing change','After a paid plan expires, the next scheduled export should stop even if a job was queued while the plan was active.'],
 'replit-app-security':[3,'A Replit release','Two fictional teams use an AI feature. Confirm that a team reaching its allowance leaves the other team’s budget intact.']
}
for(const g of guides){
 const [id,caseTitle,example]=worked[g.slug]||[]
 const caseBlock=id?`<aside class="guide-case"><span class="mini">Fictional example</span><h2>${caseTitle}</h2><p>${example}</p><div class="actions">${btn('/sample-report/?finding='+id,'See a related finding','outline')}${btn('/request/?plan=Launch&workflow='+['access','billing','ai'][id-1],'Request Launch · $499','red')}</div></aside>`:''
 const content=`<article class="wrap prose"><div class="intro"><div class="kick"><a href="/resources/">Guides</a> / ${esc(g.category)} / ${g.minutes} min</div><h1>${esc(g.title)}</h1><p class="lead">${esc(g.intro)}</p></div>
 ${g.sections.map(s=>`<h2>${esc(s.heading)}</h2><p>${esc(s.body)}</p><ul>${s.bullets.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>`).join('')}
 ${caseBlock}<h2>Further reading</h2><ul>${g.sources.map(s=>`<li><a href="${esc(s.url)}">${esc(s.title)}</a></li>`).join('')}</ul>
 <div class="actions">${checklist}${btn('/resources/','More guides','outline')}</div></article>`
 page(guideUrl(g),g.title,g.description,content,{schema:{'@type':'Article',headline:g.title,description:g.description,author:{'@type':'Organization',name:'Kolvren'},mainEntityOfPage:domain+guideUrl(g)}})
}
page('/brand/','Kolvren brand assets','Download the original Kolvren symbol, full wordmark, avatar and social card.',title('Brand resources','Kolvren identity.','Use these files to refer to Kolvren. Keep the symbol intact and leave clear space around the wordmark. These assets do not represent certification or endorsement.',`<a class="btn" href="/assets/brand-kit.zip" download>${I('Download')} Download brand kit</a>`)+`<div class="wrap catalog"><div class="brand-board night"><img src="/assets/kolvren-inverse.svg" alt="Kolvren"></div><div class="actions">${links([['Dark wordmark ↗','/assets/kolvren.svg'],['Light wordmark ↗','/assets/kolvren-inverse.svg'],['Symbol ↗','/assets/mark.svg'],['Avatar ↗','/assets/avatar.png'],['Social card ↗','/assets/social.jpg']])}</div></div>`,{cta:false})
page('/404.html','Page not found','This address is unavailable. Explore Kolvren’s app security reviews and resources.',title('Error 404','This page has moved.','Start at the homepage or go straight to the free readiness check.',btn('/','Go home')+check()),{noIndex:true,cta:false})
write('robots.txt',`User-agent: *
Allow: /
Sitemap: ${domain}/sitemap.xml`)
write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map(url=>`  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>`)

// Match every page to its assets even when an earlier Safari session cached the previous release.
const hashes=new Map()
for(const destination of [...routes.map(url=>url.slice(domain.length+1)+'index.html'),'404.html','demo/index.html']){
 const html=readFileSync(destination,'utf8').replace(/(href|src)="(\/[^"]+\.(?:js|css))"/g,(_,attr,src)=>{
  if(!hashes.has(src))hashes.set(src,createHash('sha256').update(readFileSync(src.slice(1))).digest('hex').slice(0,12))
  return attr+'="'+src+'?v='+hashes.get(src)+'"'
 })
 writeFileSync(destination,html)
}

// GitHub Pages can resolve /contact to contact.html before contact/index.html.
// Serve identical markup (including canonical and asset hashes) on legacy URLs.
for(const [alias,path] of Object.entries({about:'about',contact:'contact',services:'products',guide:'guides/pre-launch-security-checklist'})){
 writeFileSync(alias+'.html',readFileSync(path+'/index.html'))
}
