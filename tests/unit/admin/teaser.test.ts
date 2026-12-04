import {
  draftTeaser,
  TEASER_MODEL,
  type TeaserClient,
} from "@/lib/admin/teaser";

const post = {
  title: "Why Systems Hold My Attention",
  summary: "The problems I enjoy most.",
  body: "Body text about systems.",
  url: "https://kwhynott.dev/blog/why-systems",
};

function fake(reply: object) {
  const calls: Record<string, unknown>[] = [];
  const client: TeaserClient = {
    beta: {
      messages: {
        create: async (p: Record<string, unknown>) => (calls.push(p), reply),
      },
    },
  } as unknown as TeaserClient;
  return { calls, client };
}

const text = (t: string) => ({
  stop_reason: "end_turn",
  content: [{ type: "text", text: t }],
});

test("asks Sonnet at low effort with refusal fallbacks, giving the post and the platform rules", async () => {
  const f = fake(text(`New post. ${post.url}`));
  const r = await draftTeaser("x", post, f.client);
  expect(r).toEqual({ ok: true, text: `New post. ${post.url}` });
  const p = f.calls[0];
  expect(p.model).toBe(TEASER_MODEL);
  expect(TEASER_MODEL).toBe("claude-sonnet-5-5");
  expect(p.betas).toEqual(["server-side-fallback-2026-07-01"]);
  expect(p.fallbacks).toBe("default");
  expect(p.output_config).toEqual({ effort: "low" });
  expect(p.system).toMatch(/280/);
  expect(p.system).toMatch(/never invent/i);
  const user = JSON.stringify(p.messages);
  for (const s of [post.title, post.summary, post.body, post.url])
    expect(user).toContain(s);
});

test("LinkedIn gets its own length rule", async () => {
  const f = fake(text(`Hi. ${post.url}`));
  await draftTeaser("linkedin", post, f.client);
  expect(f.calls[0].system).toMatch(/1,300/);
});

test("the post URL is appended when the draft leaves it out", async () => {
  const f = fake(text("A teaser without a link."));
  expect(await draftTeaser("linkedin", post, f.client)).toEqual({
    ok: true,
    text: `A teaser without a link.\n\n${post.url}`,
  });
});

test("a refusal or API error comes back in plain words", async () => {
  const f = fake({ stop_reason: "refusal", content: [] });
  expect(await draftTeaser("x", post, f.client)).toEqual({
    ok: false,
    error: "Claude declined to draft this teaser. Write it yourself.",
  });
  const broken = {
    beta: {
      messages: {
        create: async () => {
          throw new Error("401 invalid x-api-key");
        },
      },
    },
  } as unknown as TeaserClient;
  expect(await draftTeaser("x", post, broken)).toEqual({
    ok: false,
    error: "Claude couldn't draft the teaser: 401 invalid x-api-key",
  });
});
