"use server";

import type { ReactElement } from "react";
import { redirect } from "next/navigation";
import { signIn, signOut } from "@/auth";
import { ContentError, parsePostSource } from "@/lib/content/fields";
import { renderMdx } from "@/lib/mdx";
import { siteConfig } from "@/lib/site";
import { adminConfig } from "@/lib/admin/config";
import { publishPost, readPostSource } from "@/lib/admin/github";
import { installationToken } from "@/lib/admin/github-app";
import { postToLinkedIn } from "@/lib/admin/linkedin";
import { postToX, type ShareResult } from "@/lib/admin/x";
import { deployedSource } from "@/lib/admin/posts";
import { draftFromForm, serializePost, slugify } from "@/lib/admin/post-file";
import { assertAdmin } from "@/lib/admin/session";
import { blobSha } from "@/lib/admin/status";
import {
  draftTeaser,
  type Platform,
  type TeaserResult,
} from "@/lib/admin/teaser";

export async function signInAction() {
  await signIn("github", { redirectTo: "/admin" });
}

export async function signOutAction() {
  await signOut({ redirectTo: "/" });
}

export type PreviewResult =
  { ok: true; node: ReactElement } | { ok: false; error: string };

/** Renders the body with the blog's own MDX renderer, server-side. */
export async function previewAction(body: string): Promise<PreviewResult> {
  await assertAdmin();
  try {
    return { ok: true, node: await renderMdx(body) };
  } catch (e) {
    return {
      ok: false,
      error: `The body doesn't render: ${(e as Error).message}`,
    };
  }
}

export type PublishState = { error: string | null };

const today = () => new Date().toISOString().slice(0, 10);

/**
 * Validates with the loader's own rules, then commits to post/<slug> and opens
 * a PR with auto-merge. An edit keeps the post's slug and original date.
 */
export async function publishAction(
  _prev: PublishState,
  fd: FormData,
): Promise<PublishState> {
  await assertAdmin();
  const cfg = adminConfig().publish;
  if (!cfg.ok)
    return {
      error: `Publishing isn't connected: add ${cfg.missing.join(", ")} in Vercel.`,
    };
  const draft = draftFromForm(fd);
  const editing = String(fd.get("editing") ?? "") === "1";
  const slug = editing
    ? String(fd.get("slug"))
    : slugify(String(fd.get("slug") || draft.title));
  const date = editing ? String(fd.get("date")) : today();
  if (!slug) return { error: "Add a title (or a slug) first." };
  const source = serializePost(draft, date);
  let token: string;
  try {
    token = await installationToken(cfg.value);
  } catch (e) {
    return { error: (e as Error).message };
  }
  try {
    parsePostSource(slug, source);
  } catch (e) {
    if (e instanceof ContentError) return { error: e.message };
    throw e;
  }
  if (!editing && (await readPostSource(slug, "main", token)) !== null)
    return {
      error: `A post called ${slug} already exists. Change the slug, or edit that post.`,
    };
  const r = await publishPost({ slug, title: draft.title, source }, token);
  if (!r.ok) return { error: r.error };
  redirect(`/admin?published=${slug}`);
}

/** The live post this deployment serves, or null if it isn't live yet. */
async function livePost(slug: string) {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  const cfg = adminConfig().publish;
  if (!cfg.ok) return null;
  const [mine, main] = await Promise.all([
    deployedSource(slug),
    readPostSource(slug, "main", await installationToken(cfg.value)),
  ]);
  if (mine === null || main === null || blobSha(mine) !== blobSha(main))
    return null;
  const post = parsePostSource(slug, mine);
  return { ...post, url: `${siteConfig.url}/blog/${slug}` };
}

export async function teaserAction(
  slug: string,
  platform: Platform,
): Promise<TeaserResult> {
  await assertAdmin();
  const cfg = adminConfig().teaser;
  if (!cfg.ok)
    return {
      ok: false,
      error: `Claude isn't connected: add ${cfg.missing.join(", ")} in Vercel.`,
    };
  const post = await livePost(slug);
  if (!post)
    return {
      ok: false,
      error: "This post isn't live yet. Share it once it is.",
    };
  return draftTeaser(platform, post);
}

/** Posts once to one platform. The page asks Kyle to confirm first. */
export async function shareAction(
  slug: string,
  platform: Platform,
  text: string,
): Promise<ShareResult> {
  await assertAdmin();
  const post = await livePost(slug);
  if (!post)
    return {
      ok: false,
      error: "This post isn't live yet. Share it once it is.",
    };
  if (!text.trim()) return { ok: false, error: "Write the post first." };
  const cfg = adminConfig();
  if (platform === "linkedin") {
    if (!cfg.linkedin.ok)
      return {
        ok: false,
        error: `LinkedIn isn't connected: add ${cfg.linkedin.missing.join(", ")} in Vercel.`,
      };
    return postToLinkedIn(
      text,
      {
        url: post.url,
        title: post.title,
        description: post.description ?? post.summary,
      },
      cfg.linkedin.value,
    );
  }
  if (!cfg.x.ok)
    return {
      ok: false,
      error: `X isn't connected: add ${cfg.x.missing.join(", ")} in Vercel.`,
    };
  return postToX(text, cfg.x.value);
}
