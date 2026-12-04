import type { ShareResult } from "./x";

/** LinkedIn retires versions on a rolling schedule; update this one constant. */
export const LINKEDIN_VERSION = "202607";

export type LinkedInCredentials = { accessToken: string; personUrn: string };
export type Article = { url: string; title: string; description: string };

// A local stub in tests; ignored in production.
const POSTS = () =>
  `${(process.env.VERCEL_ENV !== "production" && process.env.ADMIN_LINKEDIN_API) || "https://api.linkedin.com"}/rest/posts`;

/** LinkedIn's "little text" format treats these characters as markup. */
export function escapeCommentary(text: string): string {
  return text.replace(/[\\|{}@[\]()<>#*_~]/g, (c) => `\\${c}`);
}

const HINTS: Record<number, string> = {
  401: "The token may have expired: create a new one and update LINKEDIN_ACCESS_TOKEN in Vercel.",
  426: `LinkedIn-Version ${LINKEDIN_VERSION} may be retired: update LINKEDIN_VERSION in src/lib/admin/linkedin.ts.`,
};

/** Posts once, as Kyle, with the article card. Never retries. */
export async function postToLinkedIn(
  commentary: string,
  article: Article,
  c: LinkedInCredentials,
  fetchFn: typeof fetch = fetch,
): Promise<ShareResult> {
  const res = await fetchFn(POSTS(), {
    method: "POST",
    headers: {
      authorization: `Bearer ${c.accessToken}`,
      "linkedin-version": LINKEDIN_VERSION,
      "x-restli-protocol-version": "2.0.0",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      author: c.personUrn,
      commentary: escapeCommentary(commentary),
      visibility: "PUBLIC",
      distribution: {
        feedDistribution: "MAIN_FEED",
        targetEntities: [],
        thirdPartyDistributionChannels: [],
      },
      content: {
        article: {
          source: article.url,
          title: article.title,
          description: article.description,
        },
      },
      lifecycleState: "PUBLISHED",
      isReshareDisabledByAuthor: false,
    }),
  });
  const id = res.headers.get("x-restli-id");
  if (res.ok && id)
    return { ok: true, url: `https://www.linkedin.com/feed/update/${id}/` };
  const json = (await res.json().catch(() => ({}))) as { message?: string };
  const hint = HINTS[res.status] ? ` ${HINTS[res.status]}` : "";
  return {
    ok: false,
    error: `LinkedIn refused the post (${res.status}): ${json.message ?? res.statusText}.${hint}`,
  };
}
