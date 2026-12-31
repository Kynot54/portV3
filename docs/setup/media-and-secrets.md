# Media and Secrets: What Kyle Needs to Provide

Prepared 2026-12-04. Updated 2026-12-05: groups A and B now use one GitHub App instead of an OAuth App and a personal token. Updated 2026-12-30: the publishing PR (#31) has merged, so group B can be set up now. Updated 2026-12-31: the design review now comes after the media. The order of work is at the end.

---

## 1. Screenshots and Clips

### What each project needs

Each of the four projects needs **two images**, and optionally **one clip**.

|           | Images (`1.png`, `2.png`)                                                              | Clip (`clip.mp4`, optional)                                         |
| --------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Size      | **1920 × 1080** (16:9)                                                                 | **1280 × 720** (smaller file) or 1920 × 1080                        |
| Format    | **PNG** for app screens; **JPEG** only if the image is mostly photos                   | **H.264 MP4**                                                       |
| File size | Under about 3 MB each                                                                  | Under about 5 MB                                                    |
| Length    | —                                                                                      | **10–20 seconds**. It loops on the project card                     |
| Rules     | Image 1 is the card thumbnail and the clip's still frame, so make it the clearest view | **No audio track.** Nothing that flashes more than 3 times a second |

The site converts the images to WebP/AVIF and resizes them for each screen by itself, so full-size PNGs are fine.

### Notes for each project

| Project               | Folder                  | Notes                                                                                                                                      |
| --------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Working Entrepreneurs | `working-entrepreneurs` | Hide client names, figures and documents. Mock or blurred data works.                                                                      |
| C.O.N.T.R.O.L. BH     | `control-bh`            | Check that the nonprofit is fine with its screens being public.                                                                            |
| Ulti-Health           | `ulti-health`           | Phone app: put one or two phone screens on a 1920 × 1080 canvas with a plain, neutral background. This applies to the images and the clip. |
| AI Mind Companion     | `ai-mind-companion`     | Phone app: same as Ulti-Health.                                                                                                            |

### How to hand them over

Pick whichever is easier:

- **Option A:** put the files in `public/images/work/<folder>/` in the repo, using the folder names above.
- **Option B:** attach them in the chat, and I'll put them in place.

**Raw recordings are fine.** Send them as they are: .mov, with sound, any size. I'll trim them, remove the audio and convert them to the spec above.

### What I'll do after you send them

- Write alt text for each image and a one-line description of each clip, for you to approve.
- Add the media to each project's front matter. The build fails if a file is missing, if alt text is missing, if a project doesn't have exactly two images, or if a clip has no description.

---

## 2. Vercel Secrets

### Where to add them

1. Go to Vercel → project **`portfolio`** (the one that serves kwhynott.dev) → **Settings → Environment Variables → Add**.
2. For every variable, set the environment to **Production only** and turn **Sensitive** on.
3. Use the names **exactly** as written below. They are case-sensitive.
4. Don't paste the values into the chat or the repo.
5. Before adding a name, check whether it's already in the list. I couldn't read the project's variables from here.

The contact form's variables (`RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `NEXT_PUBLIC_CAL_LINK`) are already set and working. Don't change them. Leave `SERVICES_ENABLED` unset.

### Which groups to set up

You don't have to set up every group at once. Each group switches on its own feature, and the admin page lists any names that are still missing.

| Group   | What it switches on     | Needed?                      |
| ------- | ----------------------- | ---------------------------- |
| A       | Admin sign-in           | Required for everything else |
| B       | Publishing posts        | Needed to publish            |
| C, D, E | AI teasers, LinkedIn, X | Optional extras              |

### One GitHub App for A and B

Groups A and B both use a single GitHub App. It handles your sign-in and the admin's publishing. Create it once:

1. GitHub → **Settings → Developer settings → GitHub Apps → New GitHub App**.
2. Fill in:
   - **GitHub App name:** anything unique, for example `kwhynott-admin`. Commits and PRs from the admin show as `<name>[bot]`.
   - **Homepage URL:** `https://kwhynott.dev`
   - **Callback URL:** `https://kwhynott.dev/api/auth/callback/github`
   - **Expire user authorization tokens:** leave it on.
   - **Request user authorization (OAuth) during installation:** leave it off.
   - **Webhook:** untick **Active**. The admin doesn't use webhooks.
3. **Repository permissions:**
   - **Contents:** Read and write
   - **Pull requests:** Read and write
   - **Checks:** Read-only
   - **Metadata:** Read-only. GitHub adds this one automatically.

   Leave everything else, including all account permissions, at **No access**.

4. **Where can this GitHub App be installed?** Choose **Only on this account**. Then click **Create GitHub App**.
5. On the app's page, note the **App ID** and the **Client ID**.
6. Click **Generate a new client secret** and copy it right away. GitHub shows it only once.
7. Under **Private keys**, click **Generate a private key**. A `.pem` file downloads.
8. In the left sidebar, open **Install App** → **Install** next to `Kynot54` → **Only select repositories** → `portV3` → **Install**.
9. The page you land on has a URL like `github.com/settings/installations/12345678`. That number is the **installation ID**.

I checked the permissions against `src/lib/admin/github.ts`. The admin only uses these endpoints:

- Contents, to read and write the post files.
- Git refs, to create a branch. Contents covers this.
- Pulls, to open a pull request.
- GraphQL, to turn on auto-merge. Pull requests covers this.
- Check runs, to read the CI result. Checks covers this.

It needs nothing else.

### A. Admin sign-in

This works with the current code, so you can set it up now.

| Name                 | Value                                                             |
| -------------------- | ----------------------------------------------------------------- |
| `AUTH_SECRET`        | Run `openssl rand -base64 32` in a terminal and paste the output. |
| `AUTH_GITHUB_ID`     | The app's **Client ID** (step 5). Not the App ID.                 |
| `AUTH_GITHUB_SECRET` | The client secret from step 6.                                    |
| `ADMIN_GITHUB_LOGIN` | `Kynot54`                                                         |

The first time you sign in, GitHub asks you to authorize the app. That's expected.

### B. Publishing posts

The code for this merged in #31, so you can add these together with group A.

| Name                         | Value                                                                                                                               |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `GITHUB_APP_ID`              | The **App ID** (step 5). It's a number.                                                                                             |
| `GITHUB_APP_INSTALLATION_ID` | The **installation ID** (step 9).                                                                                                   |
| `GITHUB_APP_PRIVATE_KEY`     | The whole contents of the `.pem` file, including the `-----BEGIN` and `-----END` lines. Vercel accepts the line breaks as they are. |

**About the private key:**

- It doesn't expire, so there's no token to renew every 90 days.
- The admin uses it to get a new token that lasts one hour each time it publishes.
- Once it's in Vercel, delete the `.pem` file or store it in your password manager. If it's ever lost or leaked, generate a new key on the app's page and delete the old one.

**Don't add** `GITHUB_CONTENT_TOKEN` or `GITHUB_CONTENT_TOKEN_EXPIRES`. The App replaces them. If either is already in Vercel, delete it.

### C. AI teasers (Claude writes the LinkedIn and X blurbs)

| Name                | Value / how to get it                                                                                                                                |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ANTHROPIC_API_KEY` | console.anthropic.com → **API Keys → Create Key**. Setting a monthly spend limit there is a good idea. The key is only used when you click Generate. |

### D. LinkedIn

**Before you start:** create an app at developer.linkedin.com and add two products to it: **Share on LinkedIn** and **Sign In with LinkedIn using OpenID Connect**.

| Name                     | Value / how to get it                                                                                                                                                 |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LINKEDIN_ACCESS_TOKEN`  | In the app, open **OAuth 2.0 tools → Token generator**. Choose the scopes `w_member_social`, `openid` and `profile`, then generate the token. It lasts about 60 days. |
| `LINKEDIN_PERSON_URN`    | Must look like `urn:li:person:XXXX`. For `XXXX`, call `https://api.linkedin.com/v2/userinfo` with the token and copy the `sub` value. I can walk you through it.      |
| `LINKEDIN_TOKEN_EXPIRES` | Optional. The token's expiry date as `YYYY-MM-DD`.                                                                                                                    |

### E. X

**Before you start:** create an app at developer.x.com on the **pay-per-use** plan. A post with a link costs about $0.20. In the app's **User authentication settings**, set permissions to **Read and write** before you generate any tokens. Tokens made before that change can only read.

| Name              | Value / how to get it                                                    |
| ----------------- | ------------------------------------------------------------------------ |
| `X_API_KEY`       | The app's **Consumer key**.                                              |
| `X_API_SECRET`    | The app's **Consumer secret**.                                           |
| `X_ACCESS_TOKEN`  | Generate the **Access token**.                                           |
| `X_ACCESS_SECRET` | The access token's secret. It's generated at the same time as the token. |

### Then redeploy

New variables only take effect in a new deployment. Go to Vercel → `portfolio` → **Deployments** → the latest **Production** deployment → **⋯ → Redeploy**. This is a production deploy, so it's yours to run.

**Check that it worked:** go to `kwhynott.dev/admin/sign-in` and sign in with GitHub. (Signed out, `/admin` shows a 404 on purpose.) The admin lists any features that are still missing variables.

---

## 3. Order of Work

| Step | What happens                                                                                 |
| ---- | -------------------------------------------------------------------------------------------- |
| Done | You signed in at `kwhynott.dev/admin/sign-in` (2026-12-31). X isn't connected yet.           |
| 1    | You send the media (section 1). This is your final build step.                               |
| 2    | I run the second design review with the real media in place, and make the final adjustments. |
| 3    | Final test: you draft your next post and publish it through the live admin.                  |

You can connect X any time. Nothing else depends on it.
