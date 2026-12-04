import {
  blogOnMain,
  latestPostPrs,
  readPostSource,
  githubApi,
  REPO,
} from "@/lib/admin/github";

const R = `/repos/${REPO}`;
function fake(routes: Record<string, [number, unknown]>) {
  return (async (url: string) => {
    const u = new URL(url);
    const hit = routes[u.pathname + u.search];
    return new Response(JSON.stringify(hit?.[1] ?? {}), {
      status: hit?.[0] ?? 404,
    });
  }) as unknown as typeof fetch;
}

test("blogOnMain lists .mdx files with their blob hashes", async () => {
  const f = fake({
    [`${R}/contents/content/blog?ref=main`]: [
      200,
      [
        { name: "a-post.mdx", sha: "s1", type: "file" },
        { name: "README.md", sha: "s2", type: "file" },
      ],
    ],
  });
  expect(await blogOnMain("tok", f)).toEqual([{ slug: "a-post", sha: "s1" }]);
});

test("latestPostPrs keeps the newest post/* PR per slug", async () => {
  const f = fake({
    [`${R}/pulls?state=all&sort=created&direction=desc&per_page=50`]: [
      200,
      [
        {
          number: 5,
          html_url: "u5",
          state: "open",
          merged_at: null,
          head: { ref: "post/a", sha: "h5" },
        },
        {
          number: 3,
          html_url: "u3",
          state: "closed",
          merged_at: "2026",
          head: { ref: "post/a", sha: "h3" },
        },
        {
          number: 2,
          html_url: "u2",
          state: "closed",
          merged_at: "2026",
          head: { ref: "slice/x", sha: "h2" },
        },
      ],
    ],
  });
  const m = await latestPostPrs("tok", f);
  expect([...m.keys()]).toEqual(["a"]);
  expect(m.get("a")).toEqual({
    number: 5,
    url: "u5",
    open: true,
    merged: false,
    headSha: "h5",
  });
});

test("readPostSource decodes the file and reports a missing one as null", async () => {
  const f = fake({
    [`${R}/contents/content/blog/a.mdx?ref=main`]: [
      200,
      { content: Buffer.from("hé").toString("base64") },
    ],
  });
  expect(await readPostSource("a", "main", "tok", f)).toBe("hé");
  expect(await readPostSource("b", "main", "tok", f)).toBeNull();
});

test("a stub API base is honoured outside production only", () => {
  expect(githubApi({ ADMIN_GITHUB_API: "http://localhost:1" })).toBe(
    "http://localhost:1",
  );
  expect(
    githubApi({
      ADMIN_GITHUB_API: "http://localhost:1",
      VERCEL_ENV: "production",
    }),
  ).toBe("https://api.github.com");
});
