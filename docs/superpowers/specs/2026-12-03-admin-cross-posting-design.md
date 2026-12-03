# Admin and Cross-Posting: Design

**Status:** Kyle chose the four decisions below (2026-12-03); the build follows `docs/plans/slice-10.md`. The decisions marked *Kyle* come from his answers on 2026-12-02 and 2026-12-03.

## Intent

Kyle wants to write a post from his phone or laptop at a moment's notice, without touching files or PRs. When a post matters, he wants to share a teaser on LinkedIn and X that links back to the site, rewritten by AI for each platform and reviewed by him. Medium gets the post through its manual import. By default a post stays on the site only; a rant, for example, never leaves it.

**Done means:** everything works end to end once Kyle adds credentials and secrets in Vercel and the platform dashboards. Nothing else is left to build.

## Goals

- Write, preview and publish a new post from a phone browser, and edit an existing post.
- Publishing commits an MDX file to the repo. Posts stay files.
- After a post is live, optionally share it to LinkedIn and X, and open Medium's import with the post's URL.
- Claude drafts each teaser. Kyle edits it and confirms before anything is posted.

## Non-goals

- Image uploads from the admin (v1). Posts with images still come through a manual PR.
- Scheduling posts for later.
- Comments, analytics, or more than one author.
- Medium's API. It issues no new tokens, so Medium stays a manual import.

## Anti-goals

- **Anything posting without Kyle's explicit confirmation.** That covers a social post, a merge with failing CI, and a post linking to a page that isn't live.
- **Secrets in the repo or in the browser.** All API calls run server-side.
- **Weakening the site's CSP**, or adding `unsafe-eval` anywhere.
- **The admin being indexable or discoverable.** It stays out of the nav and the sitemap, sends `noindex`, and returns 404 to anyone who isn't signed in.

## Decisions

| Decision | Choice | Source |
|---|---|---|
| How a post goes live | The admin commits `content/blog/<slug>.mdx` to a new branch `post/<slug>`, opens a PR and enables auto-merge (squash). CI (`quality`) gates it, then Vercel deploys main. | *Kyle* |
| Sign-in | GitHub sign-in, allowed only for the login in `ADMIN_GITHUB_LOGIN`. | *Kyle* |
| AI teasers | Claude Sonnet through the Anthropic API. | *Kyle* |
| When sharing happens | After the post is live. The admin shows a Share step once the production deployment of the merge commit has succeeded. | *Kyle* |

## Approaches considered

1. **PR with auto-merge** (chosen). Posts stay files, CI checks every post, and nothing new is needed to store state. It costs about 10–15 minutes from Publish to live.
2. **PR that Kyle merges himself.** Same, plus a manual tap. Rejected: Kyle wants no PR handling.
3. **Database, live instantly.** Rejected: it moves posts out of the repo and needs a database layer.

## How it works

### Pages (all under `/admin`, all dynamic, all `noindex`)

- **`/admin`** lists the posts (newest first), with a status for each:
  - Draft PR open;
  - Checks running;
  - Merged, deploying;
  - Live.

  It also has a **New post** button. While signed out, the page shows only "Sign in with GitHub".
- **`/admin/edit/[slug]`** and **`/admin/new`** hold the editor.
  - **Fields:** title, summary, an optional description (100–160 characters, validated), tags (from the existing categories), and the body.
  - **Body:** a full-height `<textarea>`, which works best on a phone, with a Write/Preview toggle. Preview renders through the site's own blog renderer, server-side.
  - **Date:** set automatically on publish.
  - **Slug:** derived from the title, and editable until the first publish.
  - **Validation:** the same rules as the content loader (frontmatter, reserved slugs, description length). The loader's validator is reused, not copied.
- **Publish** shows a confirmation with the target URL, then does the following:
  - creates the branch and commits the file;
  - opens a PR titled `post: <title>`;
  - enables auto-merge.

  It then returns to `/admin`, where the status updates.
- **`/admin/share/[slug]`** is available only once the post is live. Each platform is off by default (the "site only" default).
  - **LinkedIn and X:** each checkbox reveals a **Draft with Claude** button, then an editable textarea with a live character count. X counts the link as 23 characters, against a 280 limit. Each platform has its own **Post** button, and each asks for confirmation.
  - **Medium:** a button opens Medium's "Import a story" page with the post URL ready to paste. It also offers a copy button for the URL.
  - **Results:** the admin shows each platform's response, including a link to the created post, or the platform's error in plain words.

### Services (server-only modules under `src/lib/admin/`, each with an injected `fetch` for tests)

- **`auth`**: GitHub sign-in and an admin-only guard used by every `/admin` page and server action.
- **`github`**:
  - creates a branch from `main`, commits a file and opens a PR;
  - enables auto-merge through GraphQL `enablePullRequestAutoMerge`;
  - reads PR state, check state, and the commit's production deployment status. Vercel posts that status to GitHub; using it avoids fetching our own site, which Vercel's bot challenge answers with 429.
- **`teaser`**: one Claude call per platform. It is given the post's title, summary and body, plus platform rules:
  - **LinkedIn:** up to about 1,300 characters, first person, Kyle's voice rules, ending with the post URL.
  - **X:** up to 280 characters including the 23-character link.

  The prompt forbids inventing facts beyond the post.
- **`linkedin`**: `POST https://api.linkedin.com/rest/posts`, authored as Kyle's person URN.
  - **Headers:** `LinkedIn-Version: <YYYYMM>` (set in config and kept current) and `X-Restli-Protocol-Version: 2.0.0`.
  - **Body:** the commentary, plus an article attachment with the URL.
- **`x`**: `POST https://api.x.com/2/tweets` with OAuth 1.0a user context, signed server-side.

## Credentials Kyle adds (production env vars in Vercel, never in the repo)

| Variable | What it is |
|---|---|
| `AUTH_SECRET` | A random secret for signing the session. |
| `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET` | A GitHub OAuth app. Its callback is `https://kwhynott.dev/api/auth/callback/github`. |
| `ADMIN_GITHUB_LOGIN` | `Kynot54`, the only account allowed in. |
| `GITHUB_CONTENT_TOKEN` | A fine-grained token for `Kynot54/portV3` only, with Contents and Pull requests set to read and write. |
| `ANTHROPIC_API_KEY` | The Claude API key. |
| `LINKEDIN_ACCESS_TOKEN`, `LINKEDIN_PERSON_URN` | From a LinkedIn app with the Share on LinkedIn product (scope `w_member_social`). Member tokens last about 60 days, and the admin warns before one expires. |
| `X_API_KEY`, `X_API_SECRET`, `X_ACCESS_TOKEN`, `X_ACCESS_SECRET` | From an X developer app with read and write access, on pay-per-use. A post with a link costs about $0.20. |

**One repo setting:** turn on "Allow auto-merge" in GitHub, under Settings › General. It is off today.

When a variable is missing, its feature says so in the admin ("LinkedIn isn't connected: add `LINKEDIN_ACCESS_TOKEN` in Vercel"). The rest of the admin keeps working.

## Testing

- **Unit:**
  - every service, with fetch mocks recording the exact requests: headers, URLs, bodies and OAuth 1.0a signatures (against X's published signature example);
  - the guard (an anonymous user and a different GitHub login are both refused);
  - frontmatter generation (round-tripped through the content loader);
  - the X character count, slugging and the missing-credential states.
- **End to end (Playwright):**
  - a signed-in admin session (test-only session cookie in the e2e build) writes a post, previews it, publishes against a stubbed GitHub, and sees the status, then shares against stubbed LinkedIn, X and Claude;
  - every `/admin` route returns 404 while signed out;
  - axe and keyboard checks on each admin page.
- **Lighthouse:** the public site's 13 URLs are unchanged. Admin pages are excluded from LHCI, because they're behind sign-in.

## Risks

- **Auth.js v5 is still published under the `beta` tag, and the project now sits under Better Auth.**
  - **Option A:** use it anyway, pinned exactly.
  - **Option B:** a small built-in GitHub OAuth flow, with no dependency.

  Needs Kyle's call. I recommend A, pinned, because sign-in code is the place not to hand-roll.
- **LinkedIn's version header** expires on a rolling schedule. It lives in one config constant, and a failed call names the cause.
- **Posting costs money on X.** Each post asks for confirmation, and the admin never retries a post automatically.
- **Two quick publishes of the same slug.** The branch name is per slug, and an open PR is updated rather than duplicated.

## Left to the builder

The editor's exact layout within DESIGN.md (an Operate surface: precision over expression), the Claude prompt wording, and file and component names.
