# Slice 10: Admin and cross-posting

**Spec:** `docs/superpowers/specs/2026-12-03-admin-cross-posting-design.md`. Kyle's decisions (2026-12-03): publish via a PR with auto-merge, GitHub sign-in for Kyle only, Claude Sonnet teasers, share after the post is live.

## Approach

Server-only services under `src/lib/admin/`, each a set of plain functions that take an injected `fetch` (or client) so tests record exact requests. Pages under `src/app/admin/` read the session inside `<Suspense>`, as Next 16 requires with `cacheComponents`.

1. **Post file** (`post-file.ts`): slugify, frontmatter serialization round-tripped through the content loader's validator, X character count.
2. **GitHub** (`github.ts`): branch `post/<slug>` from `main`, commit the MDX file, open or reuse the PR, enable squash auto-merge over GraphQL, read PR and check state.
3. **Live status** (`status.ts`): a post is live when this deployment's copy of the file has the same Git blob hash as `main`'s. No Vercel API, no fetch to our own site (Vercel answers that with 429).
4. **LinkedIn** (`linkedin.ts`): `POST /rest/posts` with the version header and an article attachment. Commentary escapes LinkedIn's reserved characters.
5. **X** (`x.ts`): `POST /2/tweets`, OAuth 1.0a HMAC-SHA1 signed with Node's `crypto`, tested against X's published signature example.
6. **Credentials** (`config.ts`): each feature reports which variables it is missing; the rest keeps working.
7. **Auth and teasers** (blocked on dependencies, see Risks): Auth.js GitHub provider, `proxy.ts` scoped to `/admin` returning 404 when signed out; Claude teaser through `@anthropic-ai/sdk`.
8. **Pages**: `/admin`, `/admin/new`, `/admin/edit/[slug]`, `/admin/share/[slug]`, `/admin/sign-in`.

## Rulings

- **`/admin/sign-in` is the one admin route visible while signed out** (noindex, unlinked). The spec asks for both "shows Sign in with GitHub" and "404 when signed out"; every other `/admin` route returns 404.
- **The post list comes from GitHub** (`main` plus open `post/*` PRs), not the deployed files, so a just-published post shows at once.
- **Live means this deployment has `main`'s version of the file** (blob hash match). It is exact for edits too.

## Alternatives considered

- **Vercel deployment statuses for "live":** needs the V3 production project, which doesn't exist yet. Rejected for the blob hash.
- **Hand-rolled GitHub OAuth (spec option B):** no dependency, but sign-in code is where not to hand-roll. Kyle chose Auth.js.

## Risks

- **New dependencies `next-auth@5.0.0-beta.32` and `@anthropic-ai/sdk` need Kyle's explicit go-ahead.** The install was refused in-session; auth, teasers and pages wait on it.
- **Auth.js v5 is a beta.** Pinned exactly.
- **LinkedIn's version header expires on a schedule.** One constant; a failed call names the cause.
- **X charges per post.** Every post asks for confirmation; nothing retries automatically.
