/* Only fixed choices live here. Nothing reads from the URL, stores answers or sends them. */
(() => {
  'use strict'
  const root = document.getElementById('check')
  if (!root) return
  const icon = (name, size = 18) => `<svg class="ico" width="${size}" height="${size}" aria-hidden="true"><use href="/assets/ui.svg#${name}"/></svg>`
  const guide = slug => `/guides/${slug}/`
  const checklist = 'pre-launch-security-checklist'
  const tools = [
    ['Lovable', 'lovable-app-security', 'Compare the rules for a private record with the rules for its attached files and the action that shares them.'],
    ['Cursor', 'cursor-app-security', 'Review the final changes against the original request. Check any new permissions, dependencies and commands before approving them.'],
    ['Claude Code', 'ai-generated-code-security', 'Ask for the list of changed files and a test for each access rule. Have a teammate review the evidence before merging.'],
    ['Bolt', 'bolt-app-security', 'Identify the server function behind each paid action. Ask what happens if a request is repeated or an allowance runs out.'],
    ['Replit', 'replit-app-security', 'Compare who can open Preview and the published app. Confirm both environments use the intended data source and secrets.'],
    ['v0', 'vibe-coding-security', 'Follow one button from the generated interface to the server action. State which users can use it and what they can change.'],
    ['Supabase', 'supabase-security-review', 'Review database grants, row-level policies and file storage policies separately. Confirm rules for both reading and editing records.'],
    ['Firebase', 'firebase-security-review', 'Use the emulator to check allowed and denied actions against the rules you deploy. Review privileged server operations separately.']
  ]
  const features = [
    ['data', 'Customer accounts', 'Users'],
    ['files', 'Private files', 'Files'],
    ['billing', 'Paid access', 'CreditCard'],
    ['ai', 'AI features', 'Bot']
  ]
  // A feature adds a relevant question. The technologies selected never affect the count.
  const questions = [
    {
      key: 'admin', step: 1, priority: 1,
      question: 'Do all accounts that can change your live app require a second sign-in factor?',
      title: 'Protect publishing access',
      task: 'List everyone who can publish code or change hosting settings. Remove unused access and require multi-factor authentication.',
      proof: 'Can we show that every publisher has multi-factor authentication enabled and a recovery method?'
    },
    {
      key: 'keys', step: 1, priority: 1,
      question: 'Have you checked that private keys stay out of the browser, source files and logs?',
      title: 'Keep secret credentials private',
      task: 'Separate public identifiers from secret keys. Store secrets in a server-side secret manager. Replace any exposed secret and revoke the old one.',
      proof: 'Where does each private key live, and which server action needs it? Show names only.'
    },
    {
      key: 'data', step: 1, priority: 1, feature: true,
      question: 'Have you confirmed that one customer cannot read or change another’s private records?',
      title: 'Separate customer accounts',
      task: 'Define who can read and edit a record. Have your developer enforce those rules on the server or database and include both allowed and denied cases in tests.',
      proof: 'Can we see passing tests for the owner and a different customer using fictional accounts?'
    },
    {
      key: 'files', step: 1, priority: 1, feature: true,
      question: 'Do private files and previews have access rules and a clear expiry policy for shared links?',
      title: 'Limit access to private files',
      task: 'Make the storage area private. Check permission before issuing a download link. Set an expiry for links and define what happens when a member leaves.',
      proof: 'Who can see the original and preview, and how long could a previously issued link still work?'
    },
    {
      key: 'billing', step: 2, priority: 1, feature: true,
      question: 'Does your server check payment status before granting or renewing paid access?',
      title: 'Tie paid access to billing status',
      task: 'Use verified payment events and current entitlements on the server. Document the cutoff for canceled plans, failed payments and trials.',
      proof: 'Can we show, in billing test mode, exactly when paid access starts and ends?'
    },
    {
      key: 'ai', step: 2, priority: 1, feature: true,
      question: 'Does your server limit what each user can ask AI to do and spend?',
      title: 'Set limits on AI actions and cost',
      task: 'Allow only actions the current user may take. Set a per-account allowance and require approval for sensitive actions. Decide what happens at the limit.',
      proof: 'Can we show with a simulated request that an action outside the user’s role or allowance is declined?'
    },
    {
      key: 'recovery', step: 2, priority: 2,
      question: 'Have you practiced recovering from a bad release?',
      title: 'Rehearse a recovery',
      task: 'Name the person who can roll back the app. In a separate test environment, practice restoring the last working release and any saved records using synthetic data.',
      proof: 'When did we last restore a working version, and how did we check the result?'
    },
    {
      key: 'changes', step: 2, priority: 3,
      question: 'Does someone review code changes and dependency alerts before publishing?',
      title: 'Put a person in charge of changes',
      task: 'Assign an owner to review the final changes, including new packages and their permissions. Record which alerts were resolved and which still need attention.',
      proof: 'Who reviewed the latest release and where are the open decisions recorded?'
    }
  ]
  const steps = ['Your app', 'Access', 'Release', 'Your plan']
  const answers = new Map()
  const stack = new Set()
  const scope = new Set()
  const choices = { yes: 'Yes', no: 'No', unsure: 'Unsure' }
  const priorities = ['', 'Check first', 'Before release', 'Every update']
  let step = 0
  const relevant = () => questions.filter(q => !q.feature || scope.has(q.key))
  const current = () => relevant().filter(q => q.step === step)
  const selectedTools = () => tools.filter(([name]) => stack.has(name))
  const coverage = () => scope.size
    ? 'Includes four general controls plus ' + features.filter(([key]) => scope.has(key)).map(([, label]) => label.toLowerCase()).join(', ') + '.'
    : 'Only four general controls are included. You selected no app features.'
  const action = (id, label, kind = 'outline') => `<button type="button" class="btn ${kind}" data-action="${id}">${label}</button>`
  const back = () => action('back', icon('ArrowLeft') + ' Back')
  const startOver = () => `<button type="button" data-action="restart" class="ck-restart">${icon('RotateCcw', 15)} Start over</button>`
  const heading = title => `<h2 id="ck-title" tabindex="-1"><span class="ck-sr">${step < 3 ? `Step ${step + 1} of 3. ` : ''}</span>${title}</h2>`

  function appSetup() {
    const option = (group, value, label, checked) =>
      `<label><input type="checkbox" name="${group}" value="${value}"${checked ? ' checked' : ''}><span>${label}${icon('Check', 16)}</span></label>`
    return `${heading('What’s in your app?')}
      <p>Choose all that apply. Skip anything you don’t use.</p>
      <fieldset><legend>What did you build with?</legend>
        <div class="ck-grid ck-tools">${tools.map(([name]) => option('stack', name, name, stack.has(name))).join('')}</div>
        <p class="ck-hint">Missing your tools? Leave this blank for general guidance.</p>
      </fieldset>
      <fieldset><legend>Which features are you shipping?</legend>
        <div class="ck-grid ck-features">${features.map(([key, label, symbol]) => option('scope', key, icon(symbol) + label, scope.has(key))).join('')}</div>
        <p class="ck-hint">Each feature adds one question. If you’re unsure, include it.</p>
      </fieldset>`
  }

  function controls() {
    return `${heading(step === 1 ? 'Who has access?' : 'What happens after launch?')}
      <p>Choose “Yes” if you can point to evidence for this release. “Unsure” gives you a question to ask.</p>
      ${current().map(q => `<fieldset id="ck-${q.key}" class="ck-row">
        <legend>${q.question}</legend>
        <div class="ck-grid ck-radio">${Object.entries(choices).map(([value, label]) =>
          `<label><input type="radio" name="${q.key}" value="${value}" required${answers.get(q.key) === value ? ' checked' : ''}><span>${label}</span></label>`
        ).join('')}</div>
      </fieldset>`).join('')}
      <p role="alert" id="ck-error"></p>`
  }

  function summarize() {
    const all = relevant()
    const confirmed = all.filter(q => answers.get(q.key) === 'yes')
    const open = all.filter(q => answers.get(q.key) !== 'yes')
      .sort((a, b) => a.priority - b.priority || Number(answers.get(a.key) === 'unsure') - Number(answers.get(b.key) === 'unsure'))
    const unsure = open.filter(q => answers.get(q.key) === 'unsure').length
    return { all, confirmed, open, unsure }
  }

  function stackGuidance() {
    const entries = selectedTools()
    if (entries.length) return entries
    return [['Before launch', checklist, 'Write down the release date, the person responsible for each decision and what evidence would change your mind.']]
  }

  function results() {
    const { all, confirmed, open, unsure } = summarize()
    const multi = scope.size > 1
    const next = multi ? 'Pro covers up to three workflows in one app, with a walkthrough and one scoped retest.' : 'Launch covers one workflow in one app and includes instructions for checking your fixes.'
    return `<div class="ck-tally">
        <span class="mini">Self-reported readiness</span>
        ${heading(`${confirmed.length} of ${all.length} controls confirmed by you`)}
        <div class="ck-ticks" aria-hidden="true">${[...confirmed, ...open].map(q => `<i class="ck-${answers.get(q.key)}"></i>`).join('')}</div>
        <div class="ck-counts">${[confirmed.length, open.length - unsure, unsure].map((n, i) => `<span><i class="ck-${Object.keys(choices)[i]}"></i>${Object.values(choices)[i]} · ${n}</span>`).join('')}</div>
        <p>${coverage()} Each “Yes” counts once. Your tools have no effect on the result. No app was tested. This cannot establish that your app is secure.</p>
      </div>
      <div class="actions">${action('download', icon('Download') + ' Download my plan', 'red')}
        <a class="btn outline" href="/sample-report/">Sample report ${icon('ArrowRight')}</a>
      </div>
      <p class="ck-hint">Your download includes your answers. Share it only with people you trust.</p>
      <h3>${open.length ? 'Your next steps' : 'Keep the evidence current'}</h3>
      ${open.length ? `<p>${unsure ? '“Unsure” means you need evidence. It does not establish a problem.' : 'Assign an owner to each step and record how you confirmed the change.'}</p>
        <ol class="ck-list">${open.map(q => `<li>
          <span class="mini">${priorities[q.priority]} · ${choices[answers.get(q.key)]}</span>
          <h4>${q.title}</h4><p>${q.task}</p>
          <p class="ck-ask"><strong>Ask your team</strong> ${q.proof}</p>
        </li>`).join('')}</ol>` :
        '<p>Record who confirmed each answer, the date and the release it applies to. Review these controls again when permissions, data or billing change.</p>'}
      ${confirmed.length ? `<details class="ck-review"><summary>Review your “Yes” answers (${confirmed.length})</summary>
        <ul>${confirmed.map(q => `<li>${q.question}</li>`).join('')}</ul></details>` : ''}
      <h3>Guidance for your app</h3>
      ${stackGuidance().map(([name, slug, note]) => `<div class="ck-guidance"><a class="more" href="${guide(slug)}">${name} guide ${icon('ArrowRight', 16)}</a><p>${note}</p></div>`).join('')}
      <div class="ck-next"><h3>Want an independent review?</h3><p>${next}</p>
        <a class="more" href="/pricing/">Compare plans ${icon('ArrowRight', 16)}</a></div>
      <div class="ck-share">
        <h3>Share your progress</h3>
        <p>No app details, answers or recommendations are included.</p>
        <label><input type="checkbox" id="ck-aggregate"> Include my overall percentage and date</label>
        <textarea readonly rows="3" aria-label="Text to share" id="ck-copy">${shareText(false)}</textarea>
        ${action('copy', icon('Copy') + ' Copy share text')}
        <p role="status" id="ck-status"></p>
      </div>`
  }

  function shareText(includePercentage) {
    const { all, confirmed } = summarize()
    const detail = includePercentage ? ` On ${new Date().toISOString().slice(0, 10)} I could confirm ${Math.round(confirmed.length / all.length * 100)}% of my checklist items.` : ''
    return `I completed Kolvren’s launch readiness self-check.${detail} This was a self-review, without an independent security test. Try it at https://kolvren.me/check/`
  }

  function downloadPlan() {
    const { all, confirmed, open } = summarize()
    const text = [
      'KOLVREN  /  PRIVATE LAUNCH PLAN', new Date().toISOString().slice(0, 10) + ' UTC', '',
      `Self-reported readiness  ·  ${confirmed.length} of ${all.length} controls confirmed by you`,
      coverage(), 'Only applicable Yes answers count. Your choice of tools has no effect.',
      'This checklist is based on your answers. No app was tested. It cannot establish security.',
      'Use fictional records in a test environment you control. Keep secrets and customer data out of your notes.',
      '', 'ACTION PLAN', '',
      ...open.flatMap((q, i) => [
        `[ ] ${i + 1}. ${q.title}  /  ${priorities[q.priority]}  /  ${choices[answers.get(q.key)]}`,
        q.question, q.task, `Ask your team — ${q.proof}`,
        'Owner __________   Due __________   Evidence reference __________', ''
      ]),
      ...(!open.length ? ['All selected controls were self-confirmed. Keep a record and revisit them after changes.', ''] : []),
      'CONTROLS YOU CONFIRMED', '',
      ...(confirmed.length ? confirmed.flatMap(q => [`[x] ${q.question}`, q.proof, '']) : ['None yet.', '']),
      'GUIDES FOR THIS RELEASE', '',
      ...stackGuidance().flatMap(([name, slug, note]) => [name, note, 'https://kolvren.me' + guide(slug), '']),
      'Record your release, reviewer, evidence date and outstanding decisions.',
      'Repeat after any material change. Keep this document private.',
      '', 'https://kolvren.me/check/'
    ].join('\n')
    const link = document.createElement('a')
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
    link.href = url
    link.download = 'kolvren-launch-plan.txt'
    root.append(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 30000)
  }

  function render(moveFocus = true) {
    root.innerHTML = `<div class="ck-layout">
      <div class="ck-aside">
        <ol aria-label="Readiness check progress" class="ck-progress">${steps.map((label, i) =>
          `<li${i === step ? ' aria-current="step"' : ''} class="${i < step ? 'ck-done' : ''}"><span>${i < step ? icon('Check', 15) : '0' + (i + 1)}</span>${label}</li>`
        ).join('')}</ol>
        <p class="ck-guide">${icon('LockKeyhole', 16)} Your answers stay in this tab. Reloading clears them.</p>
      </div>
      <div class="ck-body" role="region" aria-labelledby="ck-title">
        ${step === 0 ? appSetup() : step < 3 ? controls() : results()}
        <div class="ck-footer">
          ${step > 0 ? back() + startOver() : '<a href="/assets/checklist.txt" download class="ck-restart">' + icon('Download', 16) + ' Blank checklist</a>'}
          ${step < 3 ? action('next', (step === 2 ? 'See my plan' : 'Continue') + icon('ArrowRight'), 'red') : ''}
        </div>
      </div>
    </div>`
    if (moveFocus) {
      root.querySelector('#ck-title').focus({ preventScroll: true })
      root.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
  }

  function validate() {
    const missing = current().filter(q => !answers.has(q.key))
    if (!missing.length) return true
    const error = root.querySelector('#ck-error')
    error.textContent = 'Choose Yes, No or Unsure for each remaining question.'
    for (const q of missing) {
      const row = root.querySelector('#ck-' + q.key)
      row.classList.add('ck-missing')
      row.querySelector('input').setAttribute('aria-describedby', 'ck-error')
    }
    root.querySelector('.ck-missing input').focus()
    return false
  }

  async function copy() {
    const box = root.querySelector('#ck-copy')
    const status = root.querySelector('#ck-status')
    try {
      await navigator.clipboard.writeText(box.value)
      status.textContent = 'Share text copied.'
    } catch {
      box.focus()
      box.select()
      status.textContent = 'The text is selected. Use your device’s Copy command.'
    }
  }

  root.addEventListener('change', event => {
    const input = event.target
    if (input.id === 'ck-aggregate') {
      root.querySelector('#ck-copy').value = shareText(input.checked)
      root.querySelector('#ck-status').textContent = ''
    } else if (input.type === 'checkbox') {
      const set = input.name === 'stack' ? stack : scope
      if (input.checked) set.add(input.value)
      else {
        set.delete(input.value)
        if (set === scope) answers.delete(input.value)
      }
    } else if (input.type === 'radio') {
      answers.set(input.name, input.value)
      const row = input.closest('fieldset')
      row.classList.remove('ck-missing')
      row.querySelector('input').removeAttribute('aria-describedby')
      if (!root.querySelector('.ck-missing')) root.querySelector('#ck-error').textContent = ''
    }
  })
  root.addEventListener('click', event => {
    const button = event.target.closest('[data-action]')
    if (!button) return
    switch (button.dataset.action) {
      case 'next':
        if (step < 3 && validate()) { step++; render() }
        break
      case 'back':
        if (step > 0) { step--; render() }
        break
      case 'restart':
        step = 0
        stack.clear()
        scope.clear()
        answers.clear()
        render()
        break
      case 'download': downloadPlan(); break
      case 'copy': copy(); break
    }
  })
  render(false)
})()
