import { Suspense } from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Missing } from "@/components/admin/missing";
import { TokenNotes } from "@/components/admin/token-notes";
import { tokenReminders } from "@/lib/admin/token-expiry";
import { installationToken } from "@/lib/admin/github-app";
import { adminConfig } from "@/lib/admin/config";
import { loadAdminRows } from "@/lib/admin/posts";
import { requireAdmin } from "@/lib/admin/session";
import { STATUS_LABEL } from "@/lib/admin/status";
import { signOutAction } from "./actions";

export default function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ published?: string }>;
}) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-hero font-bold tracking-tight">Posts</h1>
        <Link
          href="/admin/new"
          className={buttonVariants({
            variant: "outline",
            className: "h-11 px-5 text-sm",
          })}
        >
          New post
        </Link>
      </div>
      <Suspense
        fallback={<p className="mt-8 text-muted-foreground">Loading posts…</p>}
      >
        <PostList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function PostList({
  searchParams,
}: {
  searchParams: Promise<{ published?: string }>;
}) {
  await requireAdmin();
  const { published } = await searchParams;
  const cfg = adminConfig().publish;
  const reminders = <TokenNotes reminders={tokenReminders()} />;
  if (!cfg.ok)
    return (
      <div className="mt-8">
        {reminders}
        <Missing what="Publishing" vars={cfg.missing} />
      </div>
    );
  const rows = await loadAdminRows(await installationToken(cfg.value));
  return (
    <>
      {reminders}
      {published && (
        <p role="status" className="mt-6 text-sm">
          Published <code>{published}</code>. It goes live once checks pass and
          Vercel deploys it, usually 10–15 minutes.
        </p>
      )}
      {rows.length === 0 ? (
        <p className="mt-8 text-muted-foreground">No posts yet.</p>
      ) : (
        <ul className="mt-8 divide-y border-y">
          {rows.map((r) => (
            <li
              key={r.slug}
              className="flex flex-wrap items-center justify-between gap-3 py-4"
            >
              <div className="min-w-0">
                <p className="font-medium">{r.title}</p>
                <p className="micro-label mt-1 text-muted-foreground">
                  {STATUS_LABEL[r.status]}
                  {r.prUrl && (
                    <>
                      {" · "}
                      <a href={r.prUrl} className="link normal-case">
                        PR<span className="sr-only"> for {r.title}</span>
                      </a>
                    </>
                  )}
                </p>
              </div>
              <div className="flex gap-2">
                <Link
                  href={`/admin/edit?slug=${r.slug}`}
                  className={buttonVariants({
                    variant: "outline",
                    className: "h-11 px-4 text-sm",
                  })}
                >
                  Edit<span className="sr-only"> {r.title}</span>
                </Link>
                {r.status === "live" && (
                  <Link
                    href={`/admin/share?slug=${r.slug}`}
                    className={buttonVariants({
                      variant: "outline",
                      className: "h-11 px-4 text-sm",
                    })}
                  >
                    Share<span className="sr-only"> {r.title}</span>
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <form action={signOutAction} className="mt-10">
        <button type="submit" className="link text-sm">
          Sign out
        </button>
      </form>
    </>
  );
}
