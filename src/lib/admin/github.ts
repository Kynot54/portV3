import type { Checks } from "./status";

export const REPO = "Kynot54/portV3";
const OWNER = REPO.split("/")[0];
const API = "https://api.github.com";

type Fetch = typeof fetch;
type PR = { number: number; html_url: string; node_id: string };

async function gh<T = { message?: string }>(
  path: string,
  token: string,
  fetchFn: Fetch,
  init: { method?: string; body?: unknown } = {},
): Promise<{ status: number; json: T }> {
  const res = await fetchFn(`${API}${path}`, {
    method: init.method ?? "GET",
    headers: {
      authorization: `Bearer ${token}`,
      accept: "application/vnd.github+json",
      "x-github-api-version": "2022-11-28",
      ...(init.body ? { "content-type": "application/json" } : {}),
    },
    ...(init.body ? { body: JSON.stringify(init.body) } : {}),
  });
  return { status: res.status, json: await res.json().catch(() => ({})) };
}

function fail(step: string, r: { status: number; json: unknown }): never {
  throw new Error(
    `GitHub ${step} failed (${r.status}): ${(r.json as { message?: string })?.message ?? "no message"}`,
  );
}

export type PublishResult =
  | { ok: true; number: number; url: string }
  | { ok: false; url?: string; error: string };

/**
 * Commits content/blog/<slug>.mdx to post/<slug> and opens (or reuses) a PR
 * to main with squash auto-merge, so CI gates the post and Vercel deploys it.
 */
export async function publishPost(
  input: { slug: string; title: string; source: string },
  token: string,
  fetchFn: Fetch = fetch,
): Promise<PublishResult> {
  const branch = `post/${input.slug}`;
  const path = `/repos/${REPO}/contents/content/blog/${input.slug}.mdx`;
  try {
    const open = await gh<PR[]>(
      `/repos/${REPO}/pulls?state=open&head=${encodeURIComponent(`${OWNER}:${branch}`)}`,
      token,
      fetchFn,
    );
    if (open.status !== 200) fail("PR lookup", open);
    let pr: PR | undefined = open.json[0];

    let fileSha: string | undefined;
    if (!pr) {
      const main = await gh<{ object: { sha: string } }>(
        `/repos/${REPO}/git/ref/heads/main`,
        token,
        fetchFn,
      );
      if (main.status !== 200) fail("reading main", main);
      const sha = main.json.object.sha;
      const made = await gh(`/repos/${REPO}/git/refs`, token, fetchFn, {
        method: "POST",
        body: { ref: `refs/heads/${branch}`, sha },
      });
      if (made.status === 422) {
        // A branch left from an earlier, closed PR: start it again from main.
        const reset = await gh(
          `/repos/${REPO}/git/refs/heads/${branch}`,
          token,
          fetchFn,
          {
            method: "PATCH",
            body: { sha, force: true },
          },
        );
        if (reset.status !== 200) fail("resetting the branch", reset);
      } else if (made.status !== 201) fail("creating the branch", made);
    }
    // The file's blob on the branch, if any (an edit, or a reused branch).
    const cur = await gh<{ sha: string }>(
      `${path}?ref=${encodeURIComponent(branch)}`,
      token,
      fetchFn,
    );
    if (cur.status === 200) fileSha = cur.json.sha;

    const put = await gh(path, token, fetchFn, {
      method: "PUT",
      body: {
        message: `post: ${input.title}`,
        content: Buffer.from(input.source, "utf8").toString("base64"),
        branch,
        ...(fileSha ? { sha: fileSha } : {}),
      },
    });
    if (put.status !== 200 && put.status !== 201)
      fail("committing the file", put);

    if (!pr) {
      const made = await gh<PR>(`/repos/${REPO}/pulls`, token, fetchFn, {
        method: "POST",
        body: {
          title: `post: ${input.title}`,
          head: branch,
          base: "main",
          body: "Published from the admin. Merges itself once checks pass.",
        },
      });
      if (made.status !== 201) fail("opening the PR", made);
      pr = made.json;
    }

    const res = await fetchFn(`${API}/graphql`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        query:
          "mutation($id: ID!) { enablePullRequestAutoMerge(input: { pullRequestId: $id, mergeMethod: SQUASH }) { clientMutationId } }",
        variables: { id: pr!.node_id },
      }),
    });
    const gql = (await res.json().catch(() => ({}))) as {
      errors?: { message: string }[];
    };
    if (!res.ok || gql.errors?.length)
      return {
        ok: false,
        url: pr!.html_url,
        error: `The PR is open, but auto-merge failed: ${gql.errors?.[0]?.message ?? res.statusText}. Turn on Allow auto-merge in the repo settings, or merge it yourself.`,
      };
    return { ok: true, number: pr!.number, url: pr!.html_url };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

/** All of a commit's check runs, collapsed. No runs yet counts as running. */
export async function checksFor(
  sha: string,
  token: string,
  fetchFn: Fetch = fetch,
): Promise<Checks> {
  const r = await gh<{
    check_runs?: { status: string; conclusion: string | null }[];
  }>(`/repos/${REPO}/commits/${sha}/check-runs`, token, fetchFn);
  const runs = r.json.check_runs ?? [];
  if (runs.length === 0 || runs.some((c) => c.status !== "completed"))
    return "running";
  const bad = ["failure", "cancelled", "timed_out", "action_required"];
  return runs.some((c) => bad.includes(c.conclusion ?? ""))
    ? "failed"
    : "passed";
}
