# Security Policy

This repo is the source for [kwhynott.dev](https://kwhynott.dev). There are no versioned releases: the live site runs the latest commit on `main`, and that is the only version I support.

## Reporting a Vulnerability

Please don't open a public issue or pull request for a security problem.

[Report it privately on GitHub](https://github.com/Kynot54/portV3/security/advisories/new) instead. Include:

- what the problem is and where it is (a URL, or a file and line)
- the steps to reproduce it
- what someone could do with it

I maintain this site on my own, so I can't promise a response time. I'll reply in the private report, tell you whether I can confirm the problem, and let you know when a fix is live.

## Testing Limits

- Test against a local copy where you can. The README explains how to run one.
- On the live site, don't run denial-of-service tests or automated scans, and don't send bulk messages through the contact form.
- Don't access or change data that isn't yours.

Problems in the services this site uses, such as Vercel, Cloudflare, Cal.com and Resend, should go to those companies.
