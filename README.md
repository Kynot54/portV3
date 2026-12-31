# kwhynott.dev

The source for [kwhynott.dev](https://kwhynott.dev), my portfolio and blog. I'm Kyle Whynott, an AI / software engineer. I build systems that put AI to work on real problems, then ship and maintain them.

**I'm open to work.** [See my projects](https://kwhynott.dev/work) · [Get in touch](https://kwhynott.dev/contact) · [LinkedIn](https://www.linkedin.com/in/kyle-whynott)

<a href="https://kwhynott.dev">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="docs/readme/home-light.png">
    <img src="docs/readme/home-dark.png" alt="The home page of kwhynott.dev: the headline “I'm Kyle Whynott, an AI / software engineer”, with buttons to see my work and get in touch." width="100%">
  </picture>
</a>

## Selected Work

| Project                                                                  | What I built                                                                            |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| [Working Entrepreneurs](https://kwhynott.dev/work/working-entrepreneurs) | AI pipelines for 50+ clients. Manual review dropped 50%.                                |
| [C.O.N.T.R.O.L. BH](https://kwhynott.dev/work/control-bh)                | A nonprofit web app for 1,000+ users. Donations rose 40%.                               |
| [Ulti-Health](https://kwhynott.dev/work/ulti-health)                     | A wellness app that plans workouts and meals from the user's own data.                  |
| [AI Mind Companion](https://kwhynott.dev/work/ai-mind-companion)         | A voice assistant that flags possible early signs of dementia, using GPT-4 and GPT-3.5. |

## What's in This Repo

- **A fast, accessible site.** It has light and dark themes, full keyboard support and a reduced-motion mode. Every pull request is tested for accessibility and speed.
- **A blog kept in Git.** Posts and projects are MDX files. Typed loaders check them, and a missing field or image fails the build.
- **A private admin.** It lets me write a post from my phone. Publishing opens a pull request.
- **Sharing with a human check.** Claude drafts a LinkedIn or X teaser for a live post. I edit it, and nothing is posted until I confirm.
- **A contact form with no database.** Cloudflare Turnstile screens out bots, and Resend delivers the message. The Cal.com calendar loads only when someone asks to book.

### How a Post Goes Live

```mermaid
flowchart LR
  A[Write in the admin] --> B[Pull request]
  B --> C{CI passes?}
  C -- Yes --> D[Auto-merge]
  D --> E[Vercel deploys]
  E --> F[Share, if I choose to]
  C -- No --> G[Stays unpublished]
```

The admin signs in to GitHub as a GitHub App, using tokens that last one hour. Posts stay plain files, so there is no database to run or back up.

## Quality Checks

Every pull request has to pass one CI job before it can merge:

| Check                               | Requirement                                                       |
| ----------------------------------- | ----------------------------------------------------------------- |
| Lint, formatting and types          | No errors                                                         |
| Unit tests                          | All pass (Vitest, Testing Library)                                |
| End-to-end tests                    | All pass in Chromium, WebKit and Firefox (Playwright)             |
| Accessibility                       | No axe violations in light or dark, and a Lighthouse score of 100 |
| Performance, best practices and SEO | Lighthouse score of 95 or higher on every page tested             |

## Built with

- **App:** Next.js (App Router), React, TypeScript, Tailwind CSS, shadcn/ui on Base UI
- **Content:** MDX files in the repo
- **Services:** Vercel, Cloudflare, Resend, Cal.com, the Claude API
- **Testing:** Vitest, Testing Library, Playwright, axe, Lighthouse CI

## How I Work

I build the site in slices. Each one starts with a [written plan](docs/plans) that covers the approach, the alternatives and the risks, and ships as a pull request. The [design system](DESIGN.md) and [design tokens](docs/design-tokens.md) are written down too, and tests check the code against them.

I use AI tools in my workflow, and I review what they produce for missing requirements and incorrect results.

## Run It Locally

You need Node 24 (`.nvmrc`). No accounts or keys are required.

```bash
npm ci
npm run dev    # http://localhost:3000
```

| Script                                                        | What it does                                                                          |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `npm run lint` / `npm run format:check` / `npm run typecheck` | ESLint, Prettier, TypeScript                                                          |
| `npm test`                                                    | Unit tests (Vitest + Testing Library)                                                 |
| `npm run test:e2e`                                            | End-to-end and accessibility tests (Playwright + axe) on Chromium, WebKit and Firefox |
| `npm run lhci`                                                | Lighthouse CI against a production build                                              |

Local settings, project media and release checks are covered in the [development notes](docs/development.md). To report a security problem, see the [security policy](SECURITY.md).

## License

The code is [MIT](LICENSE). Writing, images and other personal content (`content/`, `public/images/`) are all rights reserved.
