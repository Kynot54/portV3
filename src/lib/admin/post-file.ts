import matter from "gray-matter";

export { slugify } from "./slug";
export { xLength } from "./x-length";

/** What the editor submits. The date is set on publish. */
export type PostDraft = {
  title: string;
  summary: string;
  /** 100–160 characters, or null to build one from the summary and body. */
  description: string | null;
  tags: string[];
  body: string;
};

/** The MDX file for a post: YAML frontmatter, then the body. */
export function serializePost(draft: PostDraft, date: string): string {
  const data: Record<string, unknown> = {
    title: draft.title.trim(),
    summary: draft.summary.trim(),
    ...(draft.description ? { description: draft.description.trim() } : {}),
    date,
    tags: draft.tags,
  };
  return matter.stringify(`\n${draft.body.trim()}\n`, data);
}

/** The editor's form, trimmed; tags lowercased and de-duplicated. */
export function draftFromForm(fd: FormData): PostDraft {
  const s = (k: string) => String(fd.get(k) ?? "").trim();
  return {
    title: s("title"),
    summary: s("summary"),
    description: s("description") || null,
    tags: [
      ...new Set(
        s("tags")
          .split(",")
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean),
      ),
    ],
    body: String(fd.get("body") ?? "").replace(/\r\n/g, "\n"),
  };
}
