# Checkpoint: resume here

**Updated:** 2026-12-31 · **Branch:** `main` (last feature merged: #31; security policy and checkpoint: #33, #35). V3 is live, and the admin and cross-posting code has merged. Services is built and hidden. What remains is the project media (Kyle), then the design review and final adjustments (me).

## To resume

Open a session in `~/Projects/portV3` and say:

> "Resume from docs/plans/CHECKPOINT.md."

## Where we are

- **Slices 1–10 are merged** (PRs #1, #3, #5, #7, #9, #10, #13, #16, #20, #21), along with their follow-ups.
- **Slice 9 (design uplift, #20):** fixes from the Home critique. Later follow-ups: hero buttons (#22), card link names (#23), design rules with checks (#24), image priority (#26) and Kyle's headshot (#30).
- **Slice 10 (admin and cross-posting, #21):** write and publish posts at `/admin`, then share them to LinkedIn, X and Medium. Publishing uses a GitHub App (#31). Each feature stays off until its Vercel variables are set.
- **Projects:** four are on the site. O'Hagan Electrical was removed (#27). All four show the "Preview coming soon" placeholder until Kyle adds media.
- **Open Dependabot PRs on 2026-12-31:** #34 (minimatch), #36 (js-yaml) and #37 (ws).

## Next steps, in order

1. **Admin check (Kyle).** Kyle believes the secrets were set up in an earlier session (2026-12-31). To confirm, he signs in at `kwhynott.dev/admin`, which lists any variables still missing. Steps, if needed: `docs/setup/media-and-secrets.md`.
2. **Real media: Kyle's final step.** He sends two images per project, plus an optional clip; raw recordings are fine. Then I:
   - convert and check every file against the spec;
   - run all tests and Lighthouse, and check phone, tablet and desktop widths. Watch image weight: the sample media page scored 0.96 for performance in CI, and the minimum is 0.95;
   - open a PR with alt text and clip descriptions for his approval.
3. **Second design review and final adjustments: my last step.** I start it once the media PR merges, with the real images in place. The last critique (2026-12-03) scored Home 24/32; recheck its findings against the current site.

   V3 is done when the PR with those adjustments merges.

4. **First test post,** together, any time after step 1 is confirmed.
5. **Test Kyle's personal skills** on fresh agents, with and without each one, after V3 is done. They are `working-with-kyle`, `writing-copy-for-kyle` and `closing-work-for-kyle`, in `~/.claude/skills/`, not in this repo.
6. **Launch Services (V3.1):** set `SERVICES_ENABLED=true`, redeploy, then run PR #13's live checklist (Safari booking, both calendars in one visit, a test message arriving as "Services:").
7. **LLM Twin (V3.2):** Kyle builds it himself. Site integration waits until he says it's ready.

**Kyle's call, still open:** whether to add a résumé link. The site has none today.

## Live-site facts (2026-11-26)

- **Cloudflare:**
  - It proxies in front of Vercel, deliberately.
  - Web Analytics is ON (beacon `static.cloudflareinsights.com`), Rocket Loader is OFF, and Cloudflare sends no HSTS.
  - The `www` redirect rule is `https://www.kwhynott.dev/*` → `https://kwhynott.dev/${1}` (301, query kept). Verified.
- **Vercel's challenge** answers curl and headless browsers with 429. Real browsers pass. LinkedInBot reached the site (Post Inspector), and Google Search Console is verified by TXT. So live checks are manual.
- **Contact (Slice 5)** is live and verified by Kyle: email arrives, Cal.com loads, Turnstile has no `localhost`, and `portv3` previews keep Vercel Authentication.

## Done

- **Slices 1–6** are merged and live, and Kyle confirmed the Slice 6 live checklist (2026-11-26).
- **Slice 7 (Services)** is merged and hidden (`SERVICES_ENABLED=false` in Production). The real consultation event is verified.
- **Slice 8 (media)** is merged, along with the deferred fixes (#17). On 2026-11-27, every definition-of-done item was checked with evidence: CI green, Lighthouse accessibility 100 on all 13 URLs, Kyle's manual keyboard pass on every page, and booking confirmed in real Safari.
- **Slices 9 and 10** are merged. Not yet confirmed: whether the admin is set up and working on the live site (see step 1 above).

## Notes on the live site

- **The Vercel login wall on `kwhynott.dev` is fixed** (Kyle, 2026-11-26). Anonymous requests no longer redirect to `vercel.com/sso-api`.
- **Vercel's "Security Checkpoint" bot challenge is active** on `kwhynott.dev`: non-browser clients get `429` plus a challenge page. Browsers pass it. LinkedInBot and Google reach the site (see Live-site facts).
- **`kwhynott.dev` serves V3 by Kyle's choice** (V2 is scrapped). **Every merge to `main` is a production deploy.**

## Environment notes (this machine)

- **npm:** set `npm_config_cache=$TMPDIR/npm-cache`, because the sandbox blocks `~/.npm`.
- **Outside the sandbox:** `next build`, Playwright, Lighthouse, `git` writes and `gh` calls (fonts, ports and `.git`).
- **Tests** (e2e send tests wait with `formReady()` in `tests/e2e/third-party.ts`; never use a fixed sleep):
  - `npm run lint && npm run format:check && npm run typecheck && npm test`
  - `npm run test:e2e` (Playwright on port 3100)
  - `npm run lhci` (Lighthouse on port 3200)
- **Vercel:**
  - **`portv3`:** the V3 previews, at `portv3-git-<branch>-kynot54s-projects.vercel.app`, behind Vercel login.
  - **`portfolio`:** serves `kwhynott.dev`; Kyle set it to build previews only.
  - Never change Vercel production or domain settings.
- **GitHub:** `main` is protected (the `quality` check is required). `gh` has the `workflow` scope.

## Kyle's working preferences

- **Copy:** objective, in his voice, short sentences, plain words, no selling adjectives, no generational labels. Facts only from `content/source/resume.md`.
- **Skills:** keep the superpowers and mattpocock skill sets separate. Flag with "▶ You run:" whenever a step needs a skill only he can type, such as `/mattpocock-skills:grill-me`.
- **Decisions:** when his direction conflicts with the brief, follow it and flag it in the PR under "Conflicts flagged". The "Never do" list stays his alone.
