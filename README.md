# Kolvren

Static website for kolvren.me. The default page output is checked in. Use Node 20 or newer from the repository root.

```sh
node _src/build.mjs
node _src/verify.mjs
python3 -m http.server 4173 --bind 127.0.0.1
```

Open http://127.0.0.1:4173/. Serve from the domain root. Shared templates, offers and editorial pages live in _src/build.mjs. Edit guides in _src/guides.json and the sample experience in _src/report.js and _src/findings.json. Reissue the PDF when changing example data. Self-check logic and contact drafts live directly in assets.

The free assessment stays in memory. Contact prepares a mailto draft. The portal and report contain fictional data. No account, payment, telemetry, repository connector or automatic monitoring service is connected. Do not add private information, keys or customer reports to this public repository.

For production use a commercial host with HTTPS, security headers and native redirects matching the four legacy HTML pages. Publish the public HTML, styles, scripts, assets, verification file, sitemap and robots file. Exclude _src and Git metadata. Preserve CNAME and verify the domain, mailbox, policies and delivery capacity before launch. Keep customer workflows behind a separate authenticated service.

Geist and Geist Mono use the SIL Open Font License. Lucide icons and Simple Icons notices are included in assets. AI product marks come from LobeHub Icons, used for product identification. Trademarks belong to their owners.
