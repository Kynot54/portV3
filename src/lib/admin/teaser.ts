import Anthropic from "@anthropic-ai/sdk";

/** Kyle chose Claude Sonnet for teasers (2026-12-03). */
export const TEASER_MODEL = "claude-sonnet-5-5";

export type Platform = "linkedin" | "x";
export type TeaserClient = Pick<Anthropic, "beta">;
export type TeaserPost = {
  title: string;
  summary: string;
  body: string;
  url: string;
};
export type TeaserResult =
  { ok: true; text: string } | { ok: false; error: string };

const RULES: Record<Platform, string> = {
  linkedin:
    "Platform: LinkedIn. Up to 1,300 characters. Two or three short paragraphs. No hashtags unless the post names a technology. End with the post URL on its own line.",
  x: "Platform: X. The whole post must fit in 280 characters, where the URL counts as 23. One or two sentences, then the post URL. No hashtags.",
};

const VOICE = `You write a short teaser that makes people want to read Kyle Whynott's blog post. Kyle is an AI and software engineer.
Voice: first person as Kyle, short sentences, plain words, confident but not inflated. No hype ("game-changer", "unlock", "dive in"), no emoji, no questions aimed at the reader.
Facts: use only what the post says. Never invent metrics, clients, employers or capabilities.
Reply with the teaser text only.`;

/** One Claude call per platform. Kyle edits the draft before anything is posted. */
export async function draftTeaser(
  platform: Platform,
  post: TeaserPost,
  client: TeaserClient = new Anthropic(),
): Promise<TeaserResult> {
  try {
    const res = await client.beta.messages.create({
      model: TEASER_MODEL,
      max_tokens: 2000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low" },
      system: `${VOICE}\n${RULES[platform]}`,
      messages: [
        {
          role: "user",
          content: `Title: ${post.title}\nSummary: ${post.summary}\nURL: ${post.url}\n\n<post>\n${post.body}\n</post>`,
        },
      ],
    });
    if (res.stop_reason === "refusal")
      return {
        ok: false,
        error: "Claude declined to draft this teaser. Write it yourself.",
      };
    const text = res.content
      .flatMap((b) => (b.type === "text" ? [b.text] : []))
      .join("")
      .trim();
    if (!text)
      return { ok: false, error: "Claude returned an empty draft. Try again." };
    return {
      ok: true,
      text: text.includes(post.url) ? text : `${text}\n\n${post.url}`,
    };
  } catch (e) {
    return {
      ok: false,
      error: `Claude couldn't draft the teaser: ${(e as Error).message}`,
    };
  }
}
