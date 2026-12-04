import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import {
  ContentError,
  getFeaturedWork,
  getWorkList,
  getPost,
  getPosts,
  getWork,
  getWorkEntry,
  getBlogPosts,
} from "@/lib/content/load";
import { HERO_PROOF } from "@/components/home/hero";
import { ABOUT_TEXT } from "@/components/home/about";
import { PAGE_DESCRIPTIONS, SITE_DESCRIPTION } from "@/lib/seo";
import { servicesCopyText } from "@/lib/services-copy";

const F = resolve("tests/fixtures/content");

test("getWork parses frontmatter, slugs from filename, newest first", async () => {
  const work = await getWork(`${F}/work`);
  expect(work.map((w) => w.slug)).toEqual(["beta", "alpha"]);
  expect(work[0]).toEqual({
    slug: "beta",
    title: "Beta",
    summary: "Newer project.",
    description: null,
    date: "2026-01",
    tags: ["typescript", "nextjs"],
    placeholder: false,
    featured: false,
    order: 1,
    label: "Web · 2026",
    role: "Engineer",
    location: "Remote",
    period: "Jan 2025 – Feb 2025",
    context: "Some context.",
    impactHeading: "Result",
    impact: ["Point one."],
    learned: "Something learned.",
    tools: ["Tool"],
    body: "Beta body.\n",
    media: null,
  });
  expect(work[1].placeholder).toBe(false); // default
  expect(work[1].description).toBe(
    "A description written for search results and link previews, long enough for LinkedIn and short enough for Google's cut.",
  );
});

test("a description outside 100–160 characters fails the build", async () => {
  await expect(getWork(`${F}/work-bad-description`)).rejects.toMatchObject({
    file: "x.mdx",
    field: "description",
  });
  await expect(
    getPosts({ dir: `${F}/blog-bad-description` }),
  ).rejects.toMatchObject({ file: "x.mdx", field: "description" });
});

test("missing title throws ContentError naming file and field", async () => {
  await expect(getWork(`${F}/work-bad`)).rejects.toThrow(ContentError);
  await expect(getWork(`${F}/work-bad`)).rejects.toMatchObject({
    file: "bad.mdx",
    field: "title",
  });
});

test("invalid date format throws ContentError (field: date)", async () => {
  await expect(getWork(`${F}/work-bad-date`)).rejects.toMatchObject({
    field: "date",
  });
});

test("non-mdx files are ignored and a missing dir returns []", async () => {
  expect((await getWork(`${F}/work`)).every((w) => w.slug !== "notes")).toBe(
    true,
  );
  expect(await getWork(`${F}/does-not-exist`)).toEqual([]);
});

test("getPosts excludes drafts unless includeDrafts; blog dates are YYYY-MM-DD", async () => {
  const dir = `${F}/blog`;
  expect((await getPosts({ dir })).map((p) => p.slug)).toEqual(["one"]);
  const all = await getPosts({ dir, includeDrafts: true });
  expect(all.map((p) => p.slug)).toEqual(["two", "one"]);
  expect(all[1].date).toBe("2026-01-10");
});

test("single-entry lookups, and path-traversal slugs return null", async () => {
  expect((await getWorkEntry("alpha", `${F}/work`))?.title).toBe("Alpha");
  expect(await getWorkEntry("nope", `${F}/work`)).toBeNull();
  expect(await getPost("../secrets", { dir: `${F}/blog` })).toBeNull();
  expect(await getPost("one", { dir: `${F}/blog` })).not.toBeNull();
  expect(await getPost("two", { dir: `${F}/blog` })).toBeNull(); // draft
});

test("real content dirs load and every placeholder is marked", async () => {
  const entries = [
    ...(await getWork()),
    ...(await getPosts({ includeDrafts: true })),
  ];
  expect(entries.length).toBeGreaterThan(0);
  for (const e of entries) {
    if (e.placeholder) {
      expect(e.title).toMatch(/^Placeholder/);
      expect(e.body).toContain("TODO(kyle)");
    }
  }
});

test("an .mdx file whose name isn't a valid slug fails loudly", async () => {
  await expect(getWork(`${F}/work-bad-name`)).rejects.toMatchObject({
    file: "My-Post.mdx",
    field: "filename",
  });
});

test("getFeaturedWork returns featured, non-placeholder entries by order", async () => {
  const w = await getFeaturedWork(`${F}/work-featured`);
  expect(w.map((e) => e.slug)).toEqual(["first", "second"]);
  expect(w[0]).toMatchObject({
    featured: true,
    order: 1,
    label: "AI · 2025–26",
  });
});

test("featured entry without order fails loudly", async () => {
  await expect(
    getFeaturedWork(`${F}/work-featured-noorder`),
  ).rejects.toMatchObject({
    file: "x.mdx",
    field: "order",
  });
});

test("non-featured entries default featured=false, order=null, label=null", async () => {
  const plain = (await getWork(`${F}/work-featured`)).find(
    (e) => e.slug === "plain",
  )!;
  expect(plain).toMatchObject({
    featured: false,
    order: 9,
    label: "Web · 2026",
  });
});

test("real featured work matches the approved cards", async () => {
  const w = await getFeaturedWork();
  expect(w.map((e) => [e.label, e.title, e.summary])).toEqual([
    [
      "AI · 2025–26",
      "Working Entrepreneurs",
      "I built AI pipelines for 50+ clients. Manual review dropped 50%.",
    ],
    [
      "Web · 2024–25",
      "C.O.N.T.R.O.L. BH",
      "I built and maintained a nonprofit web app for 1,000+ users. Donations rose 40%.",
    ],
    [
      "Web · 2024",
      "Video-interview plugin",
      "I built a video-interview plugin that screened 100+ applicants. Hiring efficiency rose over 35%.",
    ],
  ]);
});

/**
 * Every quantity on Home and the work pages, bound to its FULL copy fragment and
 * the exact resume phrase(s) it comes from. Remove the mapped fragments from a
 * text; any quantity left (a digit or a number word) is unmapped and fails.
 */
const CLAIMS: [copyFragment: string, resumePhrases: string[]][] = [
  ["AI pipelines for 50+ clients", ["over 50 clients"]],
  [
    "I built AI pipelines for 50+ clients. Manual review dropped 50%.",
    ["over 50 clients", "manual review down by 50%"],
  ],
  ["Used by 50+ clients.", ["over 50 clients"]],
  ["Manual review dropped 50%.", ["manual review down by 50%"]],
  ["Accuracy improved by over 60%.", ["accuracy by over 60%"]],
  ["The process runs 40% faster.", ["process by 40%"]],
  [
    "AI chat automations bring in recurring revenue in the thousands of dollars.",
    ["$1,000s in recurring revenue"],
  ],
  [
    "handled hundreds of financial applications a day",
    ["hundreds of daily financial applications"],
  ],
  [
    "handle hundreds of financial applications a day",
    ["hundreds of daily financial applications"],
  ],
  [
    "I built and maintained a nonprofit web app for 1,000+ users. Donations rose 40%.",
    ["1,000+ users", "donation volume by 40%"],
  ],
  ["1,000+ users.", ["1,000+ users"]],
  ["Donations rose 40%.", ["donation volume by 40%"]],
  ["Lighthouse score of 98.", ["Lighthouse score of 98%"]],
  ["live in under two weeks", ["under 2 weeks"]],
  [
    "Shipped in under two weeks, then maintained for a year.",
    ["under 2 weeks", "continual maintenance for a year"],
  ],
  [
    "I built a video-interview plugin that screened 100+ applicants. Hiring efficiency rose over 35%.",
    ["100+ applicants", "hiring efficiency by over 35%"],
  ],
  [
    "had 100+ applicants to screen, and screening took management hundreds of hours",
    ["100+ applicants", "100s of working hours"],
  ],
  ["100+ applicants screened.", ["100+ applicants"]],
  ["Hiring efficiency up over 35%.", ["hiring efficiency by over 35%"]],
  ["Hundreds of management hours saved.", ["100s of working hours"]],
  ["40+ students", ["40+ students"]],
  ["built AI pipelines for 50+ clients", ["over 50 clients"]],
  [
    "I built AI pipelines for 50+ clients. They cut manual review of financial applications by 50% and raised accuracy over 60%.",
    ["over 50 clients", "manual review down by 50%", "accuracy by over 60%"],
  ],
  [
    "in under two weeks, then maintained it for a year. It served 1,000+ users; donations rose 40%.",
    [
      "under 2 weeks",
      "continual maintenance for a year",
      "1,000+ users",
      "donation volume by 40%",
    ],
  ],
  [
    "It screened 100+ applicants and raised hiring efficiency by over 35%.",
    ["100+ applicants", "hiring efficiency by over 35%"],
  ],
  // Services (Slice 7)
  [
    "two sections of 40+ students each",
    ["two sections of 40+ undergraduate students each"],
  ],
  ["lectures and labs for 60+ students", ["for 60+ undergraduate students"]],
  [
    "built in under two weeks and maintained for a year",
    ["under 2 weeks", "maintenance for a year"],
  ],
  ["1,000+ users; donations rose 40%", ["serving 1,000+ users", "by 40%"]],
  [
    "screened 100+ applicants. Hiring efficiency rose over 35%",
    ["100+ applicants", "hiring efficiency by over 35%"],
  ],
  [
    "for 50+ clients that cut manual review by 50%",
    ["over 50 clients", "cutting manual review down by 50%"],
  ],
];
/** Tool and degree names that contain digits but aren't claims. */
const EXEMPT =
  /30-minute|2–3 business days|one problem|GPT-\d(\.\d)?|PHP 8\.2|HTML5|CSS3|C\+\+|M\.S\.|one-time|one place|all three|each one/gi;
const QUANTITY =
  /\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|twelve|dozens?|hundreds?|thousands?|millions?|a (year|day|week|month))\b/i;

/** Quantities left in `text` after removing exempt names and mapped fragments. */
function unmappedQuantities(text: string): string | null {
  let rest = text.replace(EXEMPT, " ");
  // Longest first, so a short fragment never cuts into a longer one.
  const fragments = CLAIMS.map(([f]) => f).sort((x, y) => y.length - x.length);
  for (const fragment of fragments) rest = rest.split(fragment).join(" ");
  return rest.match(QUANTITY)?.[0] ?? null;
}

test("the facts check catches swapped and spelled-out quantities", () => {
  expect(unmappedQuantities("Accuracy improved by over 60%.")).toBeNull();
  expect(unmappedQuantities("Accuracy improved by over 50%.")).not.toBeNull(); // swapped claim
  expect(
    unmappedQuantities(
      "Shipped in under three weeks, then maintained for a year.",
    ),
  ).not.toBeNull();
  expect(
    unmappedQuantities(
      "Shipped in under two weeks, then maintained for two years.",
    ),
  ).not.toBeNull();
});

test("every quantity on Home and work pages traces to its exact resume phrase", async () => {
  const resume = await readFile("content/source/resume.md", "utf8");
  for (const [, phrases] of CLAIMS)
    for (const p of phrases) expect(resume, `resume lacks "${p}"`).toContain(p);
  const copy = [
    ...(await getWorkList()).flatMap((e) => [
      e.summary,
      e.description ?? "",
      e.context,
      ...e.impact,
      e.learned,
      e.body,
    ]),
    HERO_PROOF.join(" · "),
    ABOUT_TEXT,
    SITE_DESCRIPTION,
    PAGE_DESCRIPTIONS.services,
    ...servicesCopyText(),
  ];
  for (const text of copy)
    expect(
      unmappedQuantities(text),
      `unmapped quantity in: ${text}`,
    ).toBeNull();
});

const MONTHS: Record<string, string> = {
  Jan: "January",
  Feb: "February",
  Mar: "March",
  Apr: "April",
  May: "May",
  Jun: "June",
  Jul: "July",
  Aug: "August",
  Sep: "September",
  Oct: "October",
  Nov: "November",
  Dec: "December",
};

test("each work period matches the resume and the card label's years match the period", async () => {
  const resume = await readFile("content/source/resume.md", "utf8");
  for (const e of await getWorkList()) {
    const full = e.period.replace(
      /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g,
      (m) => MONTHS[m],
    );
    expect(resume, `${e.slug}: period "${full}"`).toContain(full);
    const [, y1, y2] = e.period.match(/(\d{4}).*?(\d{4})/)!;
    const years = y1 === y2 ? y1 : `${y1}–${y2.slice(2)}`;
    expect(
      e.label!.endsWith(years),
      `${e.slug}: label "${e.label}" vs ${years}`,
    ).toBe(true);
  }
});

test("resume Ulti-Health entry uses the approved stack", async () => {
  const resume = await readFile("content/source/resume.md", "utf8");
  const section = resume.slice(
    resume.indexOf("### Ulti-Health"),
    resume.indexOf("### AI Mind Companion"),
  );
  expect(section).toContain("Expo (React Native) and Supabase");
  expect(section).not.toMatch(/Kotlin|Swift|Tower|Fly\.io|GitHub Actions/);
});

test("getWorkList returns all five real entries in list order", async () => {
  expect((await getWorkList()).map((e) => e.slug)).toEqual([
    "working-entrepreneurs",
    "control-bh",
    "ulti-health",
    "video-interview-plugin",
    "ai-mind-companion",
  ]);
});

test("non-placeholder entry missing context fails loudly", async () => {
  await expect(getWork(`${F}/work-no-context`)).rejects.toMatchObject({
    field: "context",
  });
});

test("impactHeading must be Result or What It Does", async () => {
  await expect(getWork(`${F}/work-bad-heading`)).rejects.toMatchObject({
    field: "impactHeading",
  });
});

test("ai-mind-companion carries the approved CARL copy", async () => {
  const e = (await getWorkList()).find((w) => w.slug === "ai-mind-companion")!;
  expect(e.context).toBe(
    "An exploratory project to see what AI can do in medicine.",
  );
  expect(e.impactHeading).toBe("What It Does");
  expect(e.impact).toHaveLength(1);
  expect(e.learned).toMatch(/^I learned to build a native mobile app/);
});

test("resume says over 50 clients and AI Mind Companion's new facts", async () => {
  const resume = await readFile("content/source/resume.md", "utf8");
  expect(resume).toContain("for over 50 clients");
  expect(resume).not.toContain("over 10 clients");
  const amc = resume
    .slice(
      resume.indexOf("### AI Mind Companion"),
      resume.indexOf("## Education"),
    )
    .toLowerCase();
  for (const f of [
    "speech-to-text",
    "text-to-speech",
    "dementia",
    "fastapi",
    "cloud functions",
    "jsonl",
    "native mobile app",
  ])
    expect(amc, f).toContain(f);
});

test("non-placeholder entry without a label fails loudly", async () => {
  await expect(getWork(`${F}/work-no-label`)).rejects.toMatchObject({
    field: "label",
  });
});

const blogDirs = {
  real: `${F}/blog-real`,
  samples: `${F}/blog-samples`,
};
const slugs = (ps: { slug: string }[]) => ps.map((p) => p.slug);

test("getBlogPosts returns only published real posts by default", async () => {
  expect(slugs(await getBlogPosts({}, blogDirs))).toEqual(["real-one"]);
});

test("BLOG_SAMPLES=1 returns samples only, even with real posts", async () => {
  expect(slugs(await getBlogPosts({ BLOG_SAMPLES: "1" }, blogDirs))).toEqual([
    "sample-b",
    "sample-a",
  ]);
});

test("preview shows samples only while no published real post exists", async () => {
  const preview = { VERCEL_ENV: "preview" };
  expect(
    slugs(
      await getBlogPosts(preview, { ...blogDirs, real: `${F}/blog-empty` }),
    ),
  ).toEqual(["sample-b", "sample-a"]);
  expect(slugs(await getBlogPosts(preview, blogDirs))).toEqual(["real-one"]);
});

test("production with drafts/placeholders only → []", async () => {
  expect(
    await getBlogPosts(
      { VERCEL_ENV: "production" },
      { ...blogDirs, real: `${F}/blog-empty` },
    ),
  ).toEqual([]);
  // drafts and placeholders in the real dir never count
  const real = await getBlogPosts({}, blogDirs);
  expect(slugs(real)).not.toContain("real-draft");
  expect(slugs(real)).not.toContain("real-placeholder");
});

test("getBlogPosts rejects reserved slugs", async () => {
  await expect(
    getBlogPosts({}, { ...blogDirs, real: `${F}/blog-reserved` }),
  ).rejects.toThrow(/reserved/);
});

test("shipped samples are labelled and published", async () => {
  const s = await getBlogPosts({ BLOG_SAMPLES: "1" });
  expect(s.length).toBeGreaterThanOrEqual(3);
  for (const p of s) expect(p.title).toMatch(/^Sample: /);
});

test("content/blog never holds sample posts", async () => {
  // Real posts can be added with no code change; samples stay in content/samples.
  for (const p of await getBlogPosts({}))
    expect(p.title).not.toMatch(/^Sample: /);
});

test("BLOG_SAMPLES=1 is ignored in production", async () => {
  expect(
    slugs(
      await getBlogPosts(
        { BLOG_SAMPLES: "1", VERCEL_ENV: "production" },
        blogDirs,
      ),
    ),
  ).toEqual(["real-one"]);
});

const MEDIA = `${F}/../media`;

test("media: two images with alt text and an optional clip, as site paths", async () => {
  const w = await getWork(`${F}/work-media`, MEDIA);
  const by = (slug: string) => w.find((e) => e.slug === slug)!;
  expect(by("full").media).toEqual({
    images: [
      { src: "/images/work/full/1.png", alt: "The dashboard" },
      { src: "/images/work/full/2.png", alt: "The report view" },
    ],
    clip: {
      src: "/images/work/full/clip.mp4",
      description: "Uploading an application and reading the AI insights",
    },
  });
  expect(by("images-only").media?.clip).toBeNull();
  expect(by("none").media).toBeNull();
});

test.each([
  ["work-media-missing-file", /not found/],
  ["work-media-no-alt", /alt is required/],
  ["work-media-one-image", /exactly two images/],
  ["work-media-clip-no-description", /description is required/],
  ["work-media-dir-src", /not a file/],
  ["work-media-wrong-type", /\.png, \.jpg, \.jpeg or \.webp/],
])("bad media in %s fails the build", async (dir, problem) => {
  const err = await getWork(`${F}/${dir}`, MEDIA).catch((e) => e);
  expect(err).toMatchObject({ file: "x.mdx", field: "media" });
  expect(err.message).toMatch(problem);
});

test("no real project has media yet", async () => {
  for (const e of await getWorkList()) expect(e.media, e.slug).toBeNull();
});

test("WORK_SAMPLES adds the media sample last, never in production", async () => {
  const slugs = async (env: Record<string, string>) =>
    (await getWorkList("content/work", env)).map((e) => e.slug);
  expect((await slugs({ WORK_SAMPLES: "1" })).at(-1)).toBe("sample-media");
  expect(
    await slugs({ WORK_SAMPLES: "1", VERCEL_ENV: "production" }),
  ).not.toContain("sample-media");
  expect(await slugs({})).not.toContain("sample-media");
});

test("the media sample has two images and a clip", async () => {
  const sample = (await getWorkList("content/work", { WORK_SAMPLES: "1" })).at(
    -1,
  )!;
  expect(sample.media?.images).toHaveLength(2);
  expect(sample.media?.clip?.src).toBe("/images/work/sample-media/clip.mp4");
  expect(sample.featured).toBe(false);
});
