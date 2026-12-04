import { publishPost, checksFor, REPO } from "@/lib/admin/github";

type Call = { method: string; path: string; body: unknown };

/** A fake GitHub: routes "METHOD /path" to a [status, json] reply. */
function fakeGitHub(routes: Record<string, [number, unknown]>) {
  const calls: Call[] = [];
  const fetchFn = async (url: string, init: RequestInit = {}) => {
    const u = new URL(url);
    const method = init.method ?? "GET";
    const path = u.pathname + u.search;
    calls.push({
      method,
      path,
      body: init.body ? JSON.parse(init.body as string) : null,
    });
    expect(new Headers(init.headers).get("authorization")).toBe("Bearer tok");
    const hit =
      routes[`${method} ${path}`] ?? routes[`${method} ${u.pathname}`];
    if (!hit) return new Response("{}", { status: 404 });
    return new Response(JSON.stringify(hit[1]), { status: hit[0] });
  };
  return { calls, fetchFn: fetchFn as unknown as typeof fetch };
}

const R = `/repos/${REPO}`;
const FILE = `${R}/contents/content/blog/hello.mdx`;
const input = {
  slug: "hello",
  title: "Hello",
  source: "---\ntitle: Hello\n---\n",
};

test("a new post: branch from main, commit, open a PR, enable squash auto-merge", async () => {
  const gh = fakeGitHub({
    [`GET ${R}/pulls?state=open&head=Kynot54%3Apost%2Fhello`]: [200, []],
    [`GET ${R}/git/ref/heads/main`]: [200, { object: { sha: "MAIN" } }],
    [`POST ${R}/git/refs`]: [201, {}],
    [`PUT ${FILE}`]: [201, {}],
    [`POST ${R}/pulls`]: [
      201,
      { number: 9, html_url: "https://gh/pr/9", node_id: "PR_9" },
    ],
    ["POST /graphql"]: [
      200,
      { data: { enablePullRequestAutoMerge: { clientMutationId: null } } },
    ],
  });
  const r = await publishPost(input, "tok", gh.fetchFn);
  expect(r).toEqual({ ok: true, number: 9, url: "https://gh/pr/9" });
  const by = (m: string, p: string) =>
    gh.calls.find((c) => c.method === m && c.path.startsWith(p))!;
  expect(by("POST", `${R}/git/refs`).body).toEqual({
    ref: "refs/heads/post/hello",
    sha: "MAIN",
  });
  expect(by("PUT", FILE).body).toEqual({
    message: "post: Hello",
    content: Buffer.from(input.source).toString("base64"),
    branch: "post/hello",
  });
  expect(by("POST", `${R}/pulls`).body).toMatchObject({
    title: "post: Hello",
    head: "post/hello",
    base: "main",
  });
  const gql = by("POST", "/graphql").body as {
    query: string;
    variables: object;
  };
  expect(gql.query).toMatch(/enablePullRequestAutoMerge/);
  expect(gql.variables).toEqual({ id: "PR_9" });
});

test("an open PR for the slug is updated, not duplicated", async () => {
  const gh = fakeGitHub({
    [`GET ${R}/pulls?state=open&head=Kynot54%3Apost%2Fhello`]: [
      200,
      [{ number: 4, html_url: "https://gh/pr/4", node_id: "PR_4" }],
    ],
    [`GET ${FILE}?ref=post%2Fhello`]: [200, { sha: "OLD" }],
    [`PUT ${FILE}`]: [200, {}],
    ["POST /graphql"]: [200, { data: {} }],
  });
  const r = await publishPost(input, "tok", gh.fetchFn);
  expect(r).toEqual({ ok: true, number: 4, url: "https://gh/pr/4" });
  expect(gh.calls.find((c) => c.method === "PUT")!.body).toMatchObject({
    sha: "OLD",
    branch: "post/hello",
  });
  expect(
    gh.calls.some((c) => c.method === "POST" && c.path === `${R}/pulls`),
  ).toBe(false);
  expect(gh.calls.some((c) => c.path.includes("/git/refs"))).toBe(false);
});

test("a leftover branch from an old PR is reset to main", async () => {
  const gh = fakeGitHub({
    [`GET ${R}/pulls?state=open&head=Kynot54%3Apost%2Fhello`]: [200, []],
    [`GET ${R}/git/ref/heads/main`]: [200, { object: { sha: "MAIN" } }],
    [`POST ${R}/git/refs`]: [422, { message: "Reference already exists" }],
    [`PATCH ${R}/git/refs/heads/post/hello`]: [200, {}],
    [`GET ${FILE}?ref=post%2Fhello`]: [200, { sha: "ONMAIN" }],
    [`PUT ${FILE}`]: [200, {}],
    [`POST ${R}/pulls`]: [201, { number: 10, html_url: "u", node_id: "N" }],
    ["POST /graphql"]: [200, { data: {} }],
  });
  await publishPost(input, "tok", gh.fetchFn);
  expect(gh.calls.find((c) => c.method === "PATCH")!.body).toEqual({
    sha: "MAIN",
    force: true,
  });
  expect(gh.calls.find((c) => c.method === "PUT")!.body).toMatchObject({
    sha: "ONMAIN",
  });
});

test("auto-merge being off in the repo is reported, with the PR still open", async () => {
  const gh = fakeGitHub({
    [`GET ${R}/pulls?state=open&head=Kynot54%3Apost%2Fhello`]: [200, []],
    [`GET ${R}/git/ref/heads/main`]: [200, { object: { sha: "MAIN" } }],
    [`POST ${R}/git/refs`]: [201, {}],
    [`PUT ${FILE}`]: [201, {}],
    [`POST ${R}/pulls`]: [
      201,
      { number: 9, html_url: "https://gh/pr/9", node_id: "PR_9" },
    ],
    ["POST /graphql"]: [
      200,
      {
        errors: [{ message: "Auto merge is not allowed for this repository" }],
      },
    ],
  });
  expect(await publishPost(input, "tok", gh.fetchFn)).toEqual({
    ok: false,
    url: "https://gh/pr/9",
    error:
      "The PR is open, but auto-merge failed: Auto merge is not allowed for this repository. Turn on Allow auto-merge in the repo settings, or merge it yourself.",
  });
});

test("check runs collapse to running, passed or failed", async () => {
  const runs = (list: object[]) =>
    fakeGitHub({
      [`GET ${R}/commits/abc/check-runs`]: [200, { check_runs: list }],
    });
  let gh = runs([
    { status: "completed", conclusion: "success" },
    { status: "in_progress", conclusion: null },
  ]);
  expect(await checksFor("abc", "tok", gh.fetchFn)).toBe("running");
  gh = runs([
    { status: "completed", conclusion: "success" },
    { status: "completed", conclusion: "skipped" },
  ]);
  expect(await checksFor("abc", "tok", gh.fetchFn)).toBe("passed");
  gh = runs([{ status: "completed", conclusion: "failure" }]);
  expect(await checksFor("abc", "tok", gh.fetchFn)).toBe("failed");
  gh = runs([]);
  expect(await checksFor("abc", "tok", gh.fetchFn)).toBe("running");
});
