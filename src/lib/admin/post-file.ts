import matter from "gray-matter";

/** What the editor submits. The date is set on publish. */
export type PostDraft = {
  title: string;
  summary: string;
  /** 100–160 characters, or null to build one from the summary and body. */
  description: string | null;
  tags: string[];
  body: string;
};

/** A loader-valid slug from a title: lowercase ASCII letters, digits, hyphens. */
export function slugify(title: string): string {
  return title
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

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

const URL_RE = /https?:\/\/\S+/g;

/**
 * X's weighted length: every link counts 23, and characters outside X's
 * light ranges (most CJK and emoji) count 2.
 */
export function xLength(text: string): number {
  const links = text.match(URL_RE) ?? [];
  let n = links.length * 23;
  for (const ch of text.replace(URL_RE, "")) {
    const c = ch.codePointAt(0)!;
    const light =
      c <= 4351 ||
      (c >= 8192 && c <= 8205) ||
      (c >= 8208 && c <= 8223) ||
      (c >= 8242 && c <= 8247);
    n += light ? 1 : 2;
  }
  return n;
}
