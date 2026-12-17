(() => {
  const composer = document.getElementById('request-draft')
  if (!composer) return
  const get = id => document.getElementById(id)
  const plan = get('request-plan')
  const preview = get('request-message')
  const status = get('request-status')
  const requested = new URLSearchParams(location.search).get('plan')
  const presets = {
    General: 'Please help me choose a review for my app.',
    Launch: 'I’d like a Launch review of one workflow. Please confirm the scope and next available kickoff.',
    Pro: 'I’d like a Pro review. Can we agree on up to three workflows, a walkthrough and a retest?',
    Continuous: 'I’m interested in a monthly change review. Please confirm the baseline needed for my app.',
    Agency: 'I’d like to discuss client apps, individual authorizations, baseline reviews and the monthly agency plan.',
    Remediation: 'I’d like a fixed quote for one confirmed issue. Please arrange a private way to share the details.'
  }
  if (Object.hasOwn(presets, requested)) plan.value = requested

  function update() {
    const subject = plan.value === 'General' ? 'Choosing a Kolvren review' : 'Kolvren ' + plan.value + ' request'
    const body = ['Hello Kolvren,', '', presets[plan.value]]
    for (const [id, label] of [['request-stack', 'Tools'], ['request-time', 'Timing'], ['request-goal', 'Goal']]) {
      const value = get(id).value.trim()
      if (value) body.push(label + ' — ' + value)
    }
    body.push('', 'Please confirm fit and the next step. Thank you.')
    const text = body.join('\r\n')
    preview.value = 'To: hello@kolvren.me\nSubject: ' + subject + '\n\n' + text
    const encoded = encodeURIComponent(text.toWellFormed ? text.toWellFormed() : text.replace(/[\ud800-\udfff]/g, '�'))
    get('request-open').href = 'mailto:hello@kolvren.me?subject=' + encodeURIComponent(subject) + '&body=' + encoded
    status.textContent = ''
  }
  composer.addEventListener('input', update)
  composer.addEventListener('change', update)
  get('request-copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(preview.value)
      status.textContent = 'Draft copied. Paste it into your email app to send.'
    } catch {
      preview.focus()
      preview.select()
      status.textContent = 'Draft selected. Use your device’s Copy command.'
    }
  })
  get('request-open').addEventListener('click', () => {
    status.textContent = 'Send the draft in your email app. If it didn’t open, use Copy draft.'
  })
  update()
  composer.hidden = false
})()
