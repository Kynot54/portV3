import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Missing } from "@/components/admin/missing";
import { TokenNotes } from "@/components/admin/token-notes";
import { tokenReminders } from "@/lib/admin/token-expiry";
import { installationToken } from "@/lib/admin/github-app";
import { SharePanel, type PlatformState } from "@/components/admin/share-panel";
import { parsePostSource } from "@/lib/content/fields";
import { adminConfig, type Feature } from "@/lib/admin/config";
import { readPostSource } from "@/lib/admin/github";
import { deployedSource } from "@/lib/admin/posts";
import { requireAdmin } from "@/lib/admin/session";
import { blobSha } from "@/lib/admin/status";
import { siteConfig } from "@/lib/site";

const state = (f: Feature<unknown>): PlatformState =>
  f.ok ? { connected: true } : { connected: false, missing: f.missing };

export default function SharePage({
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
      <h1 className="mt-4 text-hero font-bold tracking-tight">Share</h1>
      <Suspense
        fallback={<p className="mt-8 text-muted-foreground">Loading…</p>}
      >
        <Share searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Share({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string }>;
}) {
  await requireAdmin();
  const { slug } = await searchParams;
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) notFound();
  const cfg = adminConfig();
  if (!cfg.publish.ok)
    return (
      <div className="mt-8">
        <Missing what="Publishing" vars={cfg.publish.missing} />
      </div>
    );
  const [mine, main] = await Promise.all([
    deployedSource(slug),
    readPostSource(slug, "main", await installationToken(cfg.publish.value)),
  ]);
  if (main === null) notFound();
  const url = `${siteConfig.url}/blog/${slug}`;
  const post = parsePostSource(slug, main);
  if (mine === null || blobSha(mine) !== blobSha(main))
    return (
      <p className="mt-8 text-muted-foreground">
        <strong className="text-foreground">{post.title}</strong> isn&apos;t
        live yet. Sharing opens once this version is deployed.
      </p>
    );
  return (
    <>
      <p className="mt-4 text-body-fluid text-muted-foreground">
        <a href={url} className="link">
          {post.title}
        </a>{" "}
        is live. Every platform is off until you turn it on.
      </p>
      <TokenNotes
        reminders={tokenReminders().filter((r) => r.token === "LinkedIn")}
      />
      {!cfg.teaser.ok && (
        <div className="mt-6">
          <Missing what="Claude drafting" vars={cfg.teaser.missing} />
        </div>
      )}
      <SharePanel
        slug={slug}
        url={url}
        teaserReady={cfg.teaser.ok}
        platforms={{ linkedin: state(cfg.linkedin), x: state(cfg.x) }}
      />
    </>
  );
}
