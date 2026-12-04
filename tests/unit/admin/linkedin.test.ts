import {
  escapeCommentary,
  postToLinkedIn,
  LINKEDIN_VERSION,
} from "@/lib/admin/linkedin";

const creds = { accessToken: "tok", personUrn: "urn:li:person:abc" };
const article = {
  url: "https://kwhynott.dev/blog/a-post",
  title: "A Post",
  description: "What it covers.",
};

test("reserved characters in commentary are backslash-escaped", () => {
  expect(escapeCommentary("Use (this) #tag @me [x] {y} <z> a*b_c~d|e\\f")).toBe(
    "Use \\(this\\) \\#tag \\@me \\[x\\] \\{y\\} \\<z\\> a\\*b\\_c\\~d\\|e\\\\f",
  );
});

test("posts as Kyle with an article attachment and the versioned headers", async () => {
  const calls: [string, RequestInit][] = [];
  const fetchFn = async (url: string, init: RequestInit) => {
    calls.push([url, init]);
    return new Response(null, {
      status: 201,
      headers: { "x-restli-id": "urn:li:share:999" },
    });
  };
  const r = await postToLinkedIn(
    "Hi (all)",
    article,
    creds,
    fetchFn as typeof fetch,
  );
  expect(r).toEqual({
    ok: true,
    url: "https://www.linkedin.com/feed/update/urn:li:share:999/",
  });
  const [url, init] = calls[0];
  expect(url).toBe("https://api.linkedin.com/rest/posts");
  const h = new Headers(init.headers);
  expect(h.get("authorization")).toBe("Bearer tok");
  expect(h.get("linkedin-version")).toBe(LINKEDIN_VERSION);
  expect(h.get("x-restli-protocol-version")).toBe("2.0.0");
  expect(JSON.parse(init.body as string)).toEqual({
    author: "urn:li:person:abc",
    commentary: "Hi \\(all\\)",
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
  });
});

test("an expired token or retired version is named in the error", async () => {
  const fetchFn = async () =>
    new Response(JSON.stringify({ message: "Expired access token" }), {
      status: 401,
    });
  const r = await postToLinkedIn(
    "x",
    article,
    creds,
    fetchFn as unknown as typeof fetch,
  );
  expect(r).toEqual({
    ok: false,
    error:
      "LinkedIn refused the post (401): Expired access token. The token may have expired: create a new one and update LINKEDIN_ACCESS_TOKEN in Vercel.",
  });
});
