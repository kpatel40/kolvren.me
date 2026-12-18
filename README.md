# Kolvren

Static website for kolvren.me. The default page output is checked in. Use Node 20 or newer from the repository root.

```sh
node _src/build.mjs
node _src/verify.mjs
python3 -m http.server 4173 --bind 127.0.0.1
```

Open http://127.0.0.1:4173/. Serve from the domain root. Shared templates, offers and editorial pages live in _src/build.mjs. Edit guides in _src/guides.json and the sample experience in _src/report.js and _src/findings.json. Reissue the PDF when changing example data. Self-check logic and the contact client live directly in assets.

The free questionnaire and editable developer brief stay in the browser. Source categories and allowlisted events are counted separately from inquiries. Use ?internal=1 before internal testing on the live domain. Requests to the Cloudflare preview origin are tagged as tests. Report and portal data are fictional.

The request form and general contact form post to the advanced-mode Pages worker. It requires the private DB binding and an encrypted CONTACT_RECIPIENT secret. Store the record first and notify the owner by reference through FormSubmit. Verify delivery separately and review the protected queue if the notification fails. The on-screen receipt is proof of submission only. There is no public payment endpoint or automatic enrollment.

Production static output is served on kolvren.me from main. Publish the Cloudflare project assets, headers and worker separately before updating main. The Pages alias is a noindex preview and serves the live API. Keep _src, credentials, contact details, reports, operational tooling and Git metadata outside the Cloudflare upload. Preserve CNAME, the verification file, legacy links, robots and sitemap. Verify each service after a change. Keep the site request-only pending owner confirmation of delivery capacity, billing and hosting terms.

Geist and Geist Mono use the SIL Open Font License. Lucide icons and Simple Icons notices are included in assets. AI product marks come from LobeHub Icons, used for product identification. Trademarks belong to their owners.

The Agent Security Review is defined in `_src/agent.mjs`. Its fictional report and text download use `_src/agent-report.json`. Refresh the separate PDF and the two social images if their contents change. Historical HTML aliases mirror their final canonical documents, including versioned assets. Do not replace them with meta refreshes.

The agent form at `/contact/?plan=agent-review` posts to `/api/contact`. Its fixed amount is 350000 cents. The existing private requests table stores the company and agent description together in workflow, tools in stack and the optional deadline in target. Use the protected queue for follow-up even if notification delivery fails. No database migration or new client dependency is required.
