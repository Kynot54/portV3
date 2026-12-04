import { parsePostSource, ContentError } from "@/lib/content/fields";
import {
  slugify,
  serializePost,
  xLength,
  type PostDraft,
} from "@/lib/admin/post-file";

const draft: PostDraft = {
  title: 'Shipping "AI" pipelines: what broke',
  summary: "Three failures and the fixes.",
  description: null,
  tags: ["ai", "engineering"],
  body: "First paragraph.\n\n## A heading\n\nMore text.",
};

test("slugify makes a loader-valid slug from a title", () => {
  expect(slugify('Shipping "AI" pipelines: what broke')).toBe(
    "shipping-ai-pipelines-what-broke",
  );
  expect(slugify("  Café — déjà vu!  ")).toBe("cafe-deja-vu");
  expect(slugify("!!!")).toBe("");
});

test("a serialized post round-trips through the content loader unchanged", () => {
  const src = serializePost(draft, "2026-12-03");
  const post = parsePostSource("shipping-ai-pipelines-what-broke", src);
  expect(post).toMatchObject({
    title: draft.title,
    summary: draft.summary,
    description: null,
    date: "2026-12-03",
    tags: ["ai", "engineering"],
    draft: false,
  });
  expect(post.body.trim()).toBe(draft.body);
});

test("a description outside 100–160 characters is rejected by the loader's rule", () => {
  const src = serializePost(
    { ...draft, description: "Too short." },
    "2026-12-03",
  );
  expect(() => parsePostSource("x", src)).toThrow(ContentError);
});

test("reserved and malformed slugs are rejected", () => {
  const src = serializePost(draft, "2026-12-03");
  expect(() => parsePostSource("main", src)).toThrow(/reserved/);
  expect(() => parsePostSource("Bad Slug", src)).toThrow(ContentError);
});

test("X length counts every link as 23 characters", () => {
  expect(xLength("hello")).toBe(5);
  expect(
    xLength("Read it: https://kwhynott.dev/blog/a-very-long-slug-indeed"),
  ).toBe("Read it: ".length + 23);
  expect(xLength("😀")).toBe(2);
});

import { draftFromForm } from "@/lib/admin/post-file";

test("draftFromForm trims fields, splits tags and treats an empty description as none", () => {
  const fd = new FormData();
  fd.set("title", "  A Title ");
  fd.set("summary", "Sum.");
  fd.set("description", "   ");
  fd.set("tags", "AI, engineering ,, ai");
  fd.set("body", "Body\r\nline");
  expect(draftFromForm(fd)).toEqual({
    title: "A Title",
    summary: "Sum.",
    description: null,
    tags: ["ai", "engineering"],
    body: "Body\nline",
  });
});
