<form class="wrap agent-only" id="agent-request" method="post" action="https://kolvren-review.pages.dev/api/contact" aria-describedby="agent-warning">
 <input type="hidden" name="topic" value="agent-review">
 <div hidden><label for="agent-fax">Leave empty</label><input name="fax" id="agent-fax" autocomplete="off" tabindex="-1"></div>
 <div id="agent-fields">
  <div>
   <label for="agent-name">Name</label>
   <input name="name" id="agent-name" autocomplete="name" maxlength="80" required>
   <label for="agent-email">Work email</label>
   <input name="email" id="agent-email" type="email" autocomplete="email" maxlength="254" required>
   <label for="agent-company">Company</label>
   <input name="company" id="agent-company" autocomplete="organization" maxlength="100" required>
  </div>
  <div>
   <p id="agent-warning">Do not submit passwords, API keys or customer data.</p>
   <label for="agent-task">What does your agent do?</label>
   <textarea name="message" id="agent-task" rows="2" maxlength="650" aria-describedby="agent-warning" required></textarea>
   <label for="agent-tools">What tools or data can it reach?</label>
   <textarea name="stack" id="agent-tools" rows="2" maxlength="650" aria-describedby="agent-warning" required></textarea>
   <label for="agent-deadline">Deadline <small>optional</small></label>
   <input name="target" type="date" id="agent-deadline">
   <button class="btn red" type="submit">Request a review <svg class="ico" width="18" height="18" aria-hidden="true"><use href="/assets/ui.svg#ArrowRight"/></svg></button>
   <p>No payment or testing authorization. <a href="/privacy/">Privacy</a></p>
  </div>
 </div>
 <div id="agent-status" role="status" tabindex="-1"></div>
</form>
