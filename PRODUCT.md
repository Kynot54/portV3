# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary: employers and hiring managers** evaluating Kyle Whynott for AI and software engineering roles. They need to see within moments that he is an AI/SWE engineer, open to work, who has shipped real projects with measured results.
- **Secondary: non-technical small-business founders** looking for websites, custom software, AI that takes on repetitive work, or training for their team. The Services page serves them. It is built but hidden until V3.1 (`SERVICES_ENABLED`).
- **Kyle, as author.** Today he adds posts as MDX files through manual PRs. A planned admin will let him write and publish from a phone or laptop at a moment's notice.

## Product Purpose

kwhynott.dev is Kyle Whynott's portfolio, V3. It presents him as an AI and software engineer who is open to work. It shows selected work, writing, an About section and a way to get in touch: a message form and a booked call.

Success means a hiring manager quickly understands what he built and what it achieved, and then reaches out.

## Positioning

Kyle builds production-grade generative AI applications end to end, from document pipelines to web and mobile apps, then ships and maintains them. Every claim is backed by a project with a measured result from his resume.

## Operating Context

- **Site structure:**
  - Home: hero, selected work, About as a section, and a contact call to action.
  - Work: a list and detail pages. Each project is written as Context, What I Built, Result, What I Learned and Built with.
  - Blog: a list and posts.
  - Contact: a message form and an embedded Cal.com booking.
  - Services: behind a feature flag.
- **Content** lives in files in the repo: MDX for work and posts, and `content/source/resume.md` as the authoritative source of facts.
- **Every merge to `main` deploys to production** on Vercel. Cloudflare is DNS and a proxy only.
- **Planned in V3.1:**
  - An admin with an in-browser markdown editor that works well on a phone.
  - Opt-in cross-posting per post to X, LinkedIn and Medium. AI rewrites each post as a teaser that links back to the site, and Kyle reviews it before it goes out. Medium uses its manual import.
  - The default is site only; a rant, for example, stays on the site.
  - Launching Services.

## Capabilities and Constraints

- **Stack:** Next.js (App Router) + TypeScript + Tailwind, shadcn/ui on Base UI, and next-themes. Mail goes through Resend with a Cloudflare Turnstile check. Bookings use an embedded Cal.com calendar.
- **Tests and quality checks:** Vitest, Playwright, axe and Lighthouse CI.
- **Quality bar:**
  - Lighthouse accessibility must be 100.
  - Other Lighthouse categories pass at ≥ 95 and are targeted at 99–100.
  - axe must report zero violations.
  - There must be no console errors.
  - Pages must work at phone, tablet and desktop widths.
- **Security:** a strict Content Security Policy with no `unsafe-eval`, even in development. Secrets live only in Vercel.
- **Never publish a phone number or a personal email.** The contact form replaces both.
- **Missing assets** (project screenshots and clips) are placeholders marked `TODO(kyle)` until Kyle supplies them.
- **Open decisions:**
  - The admin's design, sign-in, and how a save becomes a live post.
  - The cross-posting flow.

## Brand Commitments

These are binding (Kyle, 2026-12-02); a design uplift keeps them:

- **One loud accent.** Neon green `#39FF14` in dark mode and hot magenta `#FF0080` in light mode are the only loud colours. Everything else is black, white and grey.
- **Themes.** Dark by default. Light mode follows `prefers-color-scheme`, and a three-way toggle (light, dark, system) overrides it and persists.
- **Identity.**
  - The text logo **KW**. Its accessible name is "KW, Kyle Whynott, home".
  - Geist and Geist Mono.
- **Navigation.**
  - A floating pill nav: Work, Blog, Contact, with Contact as the accent pill. The logo links Home.
  - Small monospace uppercase micro-labels.
  - An "Open to work" note.
- **Voice.** First person, short sentences, plain words, confident but not inflated. Describe what Kyle built and the measured result, with no selling adjectives and no buzzword labels. Facts come only from `content/source/resume.md`.

## Evidence on Hand

- `content/source/resume.md`: the authoritative facts.
- **Five projects** in `content/work/`: Working Entrepreneurs (a document ingestion pipeline for 50+ clients), Control BH, the video interview plugin, Ulti-Health and AI Mind Companion.
- **Teaching:** an ML course taught to 40+ students at Cal State Fullerton, and C++ as teacher of record.
- **The first blog post** in `content/blog/`.
- **Absent, and never to be fabricated:**
  - testimonials, client logos and press;
  - metrics beyond the resume;
  - real project screenshots and clips, which are pending from Kyle.

## Product Principles

1. **Proof over polish.** Every claim points to shipped work and a measured result. Nothing is invented.
2. **The hiring manager's first glance decides.** "AI/SWE engineer, open to work" must read immediately.
3. **One loud thing per screen.** The accent marks the single most important action and nothing else.
4. **Content stays in files.** Structure stays ready for an admin or database layer without a rewrite.
5. **Accessible by default.** Motion, contrast and keyboard support are part of the design, not an afterthought.

## Accessibility & Inclusion

- WCAG 2.2 AA, with body text contrast of at least 4.5:1.
- Full keyboard support, with visible focus states.
- `prefers-reduced-motion` is honoured: the hero visual is static under it.
- No audio, and nothing flashing more than three times per second.
