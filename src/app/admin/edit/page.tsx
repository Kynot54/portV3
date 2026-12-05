import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Editor } from "@/components/admin/editor";
import { Missing } from "@/components/admin/missing";
import { parsePostSource } from "@/lib/content/fields";
import { adminConfig } from "@/lib/admin/config";
import { latestPostPrs, readPostSource } from "@/lib/admin/github";
import { requireAdmin } from "@/lib/admin/session";
import { siteConfig } from "@/lib/site";
import { installationToken } from "@/lib/admin/github-app";

export default function EditPostPage({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string }>;
}) {
  return (
    <>
      <Link
        href="/admin"
        className="link inline-flex min-h-11 items-center text-sm"
      >
        <span aria-hidden="true">←&nbsp;</span>All posts
      </Link>
      <h1 className="mt-4 text-hero font-bold tracking-tight">Edit Post</h1>
      <Suspense
        fallback={<p className="mt-8 text-muted-foreground">Loading…</p>}
      >
        <EditEditor searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function EditEditor({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string }>;
}) {
  await requireAdmin();
  const { slug } = await searchParams;
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) notFound();
  const cfg = adminConfig().publish;
  if (!cfg.ok)
    return (
      <div className="mt-8">
        <Missing what="Publishing" vars={cfg.missing} />
      </div>
    );
  const token = await installationToken(cfg.value);
  // An open PR holds the newest version; otherwise main.
  const pr = (await latestPostPrs(token)).get(slug);
  const ref = pr?.open ? `post/${slug}` : "main";
  const source = await readPostSource(slug, ref, token);
  if (source === null) notFound();
  const post = parsePostSource(slug, source);
  return (
    <Editor
      siteUrl={siteConfig.url}
      initial={{
        slug,
        date: post.date,
        title: post.title,
        summary: post.summary,
        description: post.description ?? "",
        tags: post.tags.join(", "),
        body: post.body.trim(),
      }}
    />
  );
}
