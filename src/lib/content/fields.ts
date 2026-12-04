import matter from "gray-matter";
import { DESCRIPTION_MAX, DESCRIPTION_MIN } from "@/lib/description-limits";
import type { BlogPost } from "./types";

// Frontmatter validation with no file access, so request-time code (the
// admin) can validate a post without tracing the content folders.

/** Invalid frontmatter in a content file. */
export class ContentError extends Error {
  constructor(
    readonly file: string,
    readonly field: string,
    problem: string,
  ) {
    super(`${file}: "${field}" ${problem}`);
    this.name = "ContentError";
  }
}

export const SLUG = /^[a-z0-9-]+$/;

export const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

export const DAY = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

export type Raw = {
  file: string;
  slug: string;
  data: Record<string, unknown>;
  body: string;
};

export function str(r: Raw, field: string): string {
  const v = r.data[field];
  if (typeof v !== "string" || v.trim() === "")
    throw new ContentError(r.file, field, "must be a non-empty string");
  return v;
}

export function date(r: Raw, pattern: RegExp, shape: string): string {
  let v = r.data.date;
  // YAML turns unquoted YYYY-MM-DD into a Date.
  if (v instanceof Date) v = v.toISOString().slice(0, 10);
  if (typeof v !== "string" || !pattern.test(v))
    throw new ContentError(r.file, "date", `must be ${shape}`);
  return v;
}

export function tags(r: Raw): string[] {
  const v = r.data.tags ?? [];
  if (!Array.isArray(v) || !v.every((t) => typeof t === "string"))
    throw new ContentError(r.file, "tags", "must be a list of strings");
  return v;
}

export function bool(r: Raw, field: string): boolean {
  const v = r.data[field] ?? false;
  if (typeof v !== "boolean")
    throw new ContentError(r.file, field, "must be true or false");
  return v;
}

export function optNum(r: Raw, field: string): number | null {
  const v = r.data[field];
  if (v === undefined || v === null) return null;
  if (typeof v !== "number" || !Number.isFinite(v))
    throw new ContentError(r.file, field, "must be a number");
  return v;
}

export function optStr(r: Raw, field: string): string | null {
  const v = r.data[field];
  if (v === undefined || v === null) return null;
  if (typeof v !== "string" || v.trim() === "")
    throw new ContentError(r.file, field, "must be a non-empty string");
  return v;
}

export function strList(r: Raw, field: string): string[] {
  const v = r.data[field];
  if (
    !Array.isArray(v) ||
    v.length === 0 ||
    !v.every((t) => typeof t === "string" && t.trim() !== "")
  )
    throw new ContentError(
      r.file,
      field,
      "must be a non-empty list of strings",
    );
  return v;
}

/** Optional search and link-preview text; must fit LinkedIn's minimum and Google's cut-off. */
export function description(r: Raw): string | null {
  const v = optStr(r, "description");
  if (v !== null && (v.length < DESCRIPTION_MIN || v.length > DESCRIPTION_MAX))
    throw new ContentError(
      r.file,
      "description",
      `must be ${DESCRIPTION_MIN}–${DESCRIPTION_MAX} characters (is ${v.length})`,
    );
  return v;
}

export function toPost(r: Raw): BlogPost {
  return {
    slug: r.slug,
    title: str(r, "title"),
    summary: str(r, "summary"),
    description: description(r),
    date: date(r, DAY, "YYYY-MM-DD"),
    tags: tags(r),
    placeholder: bool(r, "placeholder"),
    draft: bool(r, "draft"),
    body: r.body,
  };
}

/**
 * Validates one post's source with the same rules as the loader (the admin
 * uses this before it commits a file). Throws ContentError when invalid.
 */
export function parsePostSource(slug: string, source: string): BlogPost {
  const file = `${slug}.mdx`;
  if (!SLUG.test(slug))
    throw new ContentError(
      file,
      "filename",
      "must be lowercase letters, digits and hyphens",
    );
  if (RESERVED_SLUGS.includes(slug))
    throw new ContentError(file, "filename", "is reserved");
  const { data, content } = matter(source);
  return toPost({ file, slug, data, body: content });
}

/** Slugs that would collide with ids the layout already uses, or the empty-blog sentinel. */
export const RESERVED_SLUGS = ["main", "mobile-menu", "none"];
