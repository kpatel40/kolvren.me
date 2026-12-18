<section class="wrap buy">
<div class="buy-story"><div class="kick">Review request</div>
<h1>What should we check<span>?</span></h1>
<p class="lead">Start with one customer action. We’ll confirm fit, the reviewer and dates before you pay.</p>
<div class="estimate"><strong id="package">Choose a plan</strong><p id="details">Your selection sets the scope. No charge or booking today.</p></div>
<details><summary>What happens after I send this?</summary><p>Save your reference. We’ll reply to agree on the workflows, reviewer, exclusions, total and timing. Payment comes after scope approval. Testing requires written permission from the system owner and temporary test access. Your delivery clock starts at the agreed kickoff.</p></details>
<p class="alternate"><a href="/pricing/">Compare plans</a> · <a href="/contact/">Ask a general question</a></p></div>
<form id="request" action="https://kolvren-review.pages.dev/api/request" method="post">
<div id="fields"><label for="plan">Review plan</label>
<select id="plan" name="topic" required>
<option value="Launch">Launch · $499 once</option><option value="Pro">Pro · $1,499 once</option>
<option value="Continuous">Continuous · $299/month</option><option value="Agency">Agency · $1,199/month</option><option value="Remediation">Remediation · from $1,500</option></select>
<label for="workflow">What should a customer be able to do?</label>
<textarea name="message" id="workflow" required minlength="10" maxlength="650" rows="3" placeholder="A customer can view and download only their own invoices." aria-describedby="safe"></textarea>
<p id="safe">Use an example. Leave out credentials, customer records and private code.</p>
<label for="email">Your email</label><input name="email" type="email" id="email" autocomplete="email" maxlength="254" required placeholder="you@company.com">
<div class="opt"><div><label for="stack">Tools <small>optional</small></label><input id="stack" name="stack" maxlength="100" placeholder="Lovable, Supabase"></div>
<div><label for="target">Target date <small>optional</small></label><input type="date" name="target" id="target"></div></div>
<div hidden><label for="fax">Leave empty</label><input name="fax" id="fax" tabindex="-1" autocomplete="off"></div>
<button class="btn red" type="submit">Send review request <svg class="ico" width="18" height="18" aria-hidden="true"><use href="/assets/ui.svg#ArrowRight"/></svg></button>
<p>For a reply about this request only. <a href="/privacy/">Privacy</a></p></div>
<div id="request-status" tabindex="-1" role="status"></div>
<noscript>Choose the correct plan above before sending. Your reference will appear on the confirmation page.</noscript>
</form></section>
