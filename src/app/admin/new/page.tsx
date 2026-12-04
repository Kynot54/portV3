import { Suspense } from "react";
import Link from "next/link";
import { Editor } from "@/components/admin/editor";
import { requireAdmin } from "@/lib/admin/session";
import { siteConfig } from "@/lib/site";

export default function NewPostPage() {
  return (
    <>
      <Link
        href="/admin"
        className="link inline-flex min-h-11 items-center text-sm"
      >
        <span aria-hidden="true">←&nbsp;</span>All posts
      </Link>
      <h1 className="mt-4 text-hero font-bold tracking-tight">New Post</h1>
      <Suspense
        fallback={<p className="mt-8 text-muted-foreground">Loading…</p>}
      >
        <NewEditor />
      </Suspense>
    </>
  );
}

async function NewEditor() {
  await requireAdmin();
  return (
    <Editor
      siteUrl={siteConfig.url}
      initial={{ title: "", summary: "", description: "", tags: "", body: "" }}
    />
  );
}
