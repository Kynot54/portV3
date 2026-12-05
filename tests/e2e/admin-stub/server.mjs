// Stand-in for GitHub, Claude, LinkedIn and X during e2e. The admin reaches it
// through ADMIN_*_API and ANTHROPIC_BASE_URL (ignored in production).
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";

const PORT = Number(process.env.ADMIN_STUB_PORT ?? 3199);
const REPO = "/gh/repos/Kynot54/portV3";
const LIVE = "why-systems-and-cybersecurity";
const liveSource = readFileSync(`content/blog/${LIVE}.mdx`, "utf8");
const blob = (s) => {
  const b = Buffer.from(s, "utf8");
  return createHash("sha1")
    .update(`blob ${b.length}\0`)
    .update(b)
    .digest("hex");
};
const DRAFT_SRC =
  '---\ntitle: Open Draft\nsummary: In review.\ndate: "2026-12-01"\ntags: [notes]\n---\n\nDraft body.\n';

const json = (res, status, body, headers = {}) => {
  res.writeHead(status, { "content-type": "application/json", ...headers });
  res.end(body === null ? "" : JSON.stringify(body));
};

createServer(async (req, res) => {
  const url = new URL(req.url, "http://stub");
  const path = url.pathname + url.search;
  const m = req.method;
  // Drain the request body; the stub answers by route only.
  req.resume();
  await new Promise((r) => req.on("end", r));

  if (m === "GET" && url.pathname === "/health")
    return json(res, 200, { ok: true });
  // The GitHub App's token exchange: any app JWT gets a one-hour token.
  if (
    m === "POST" &&
    /^\/gh\/app\/installations\/\d+\/access_tokens$/.test(url.pathname)
  )
    return json(res, 201, {
      token: "test",
      expires_at: new Date(Date.now() + 3_600_000).toISOString(),
    });

  // GitHub
  if (m === "GET" && path === `${REPO}/contents/content/blog?ref=main`)
    return json(res, 200, [
      { name: `${LIVE}.mdx`, sha: blob(liveSource), type: "file" },
    ]);
  if (
    m === "GET" &&
    path === `${REPO}/contents/content/blog/${LIVE}.mdx?ref=main`
  )
    return json(res, 200, {
      sha: blob(liveSource),
      content: Buffer.from(liveSource).toString("base64"),
    });
  if (
    m === "GET" &&
    path ===
      `${REPO}/contents/content/blog/open-draft.mdx?ref=post%2Fopen-draft`
  )
    return json(res, 200, {
      sha: blob(DRAFT_SRC),
      content: Buffer.from(DRAFT_SRC).toString("base64"),
    });
  if (
    m === "GET" &&
    url.pathname === `${REPO}/pulls` &&
    url.searchParams.get("state") === "all"
  )
    return json(res, 200, [
      {
        number: 31,
        html_url: "https://github.com/Kynot54/portV3/pull/31",
        state: "open",
        merged_at: null,
        head: { ref: "post/open-draft", sha: "draftsha" },
      },
    ]);
  if (m === "GET" && url.pathname === `${REPO}/pulls`)
    return json(res, 200, []);
  if (m === "GET" && url.pathname.endsWith("/check-runs"))
    return json(res, 200, {
      check_runs: [{ status: "in_progress", conclusion: null }],
    });
  if (m === "GET" && path === `${REPO}/git/ref/heads/main`)
    return json(res, 200, { object: { sha: "mainsha" } });
  if (m === "POST" && path === `${REPO}/git/refs`) return json(res, 201, {});
  if (m === "PUT" && url.pathname.startsWith(`${REPO}/contents/content/blog/`))
    return json(res, 201, {});
  if (m === "POST" && path === `${REPO}/pulls`)
    return json(res, 201, {
      number: 40,
      html_url: "https://github.com/Kynot54/portV3/pull/40",
      node_id: "PR_40",
    });
  if (m === "POST" && path === "/gh/graphql")
    return json(res, 200, {
      data: { enablePullRequestAutoMerge: { clientMutationId: null } },
    });

  // Claude
  if (m === "POST" && url.pathname === "/anthropic/v1/messages")
    return json(res, 200, {
      id: "msg_stub",
      type: "message",
      role: "assistant",
      model: "claude-sonnet-5-5",
      content: [
        {
          type: "text",
          text: `A stub teaser. https://kwhynott.dev/blog/${LIVE}`,
        },
      ],
      stop_reason: "end_turn",
      stop_sequence: null,
      usage: { input_tokens: 1, output_tokens: 1 },
    });

  // LinkedIn and X
  if (m === "POST" && path === "/li/rest/posts")
    return json(res, 201, null, { "x-restli-id": "urn:li:share:1" });
  if (m === "POST" && path === "/x/2/tweets")
    return json(res, 201, { data: { id: "42", text: "ok" } });

  json(res, 404, { message: `stub: no route for ${m} ${path}` });
}).listen(PORT, () => console.log(`admin stub on ${PORT}`));
