import { readFile } from "node:fs/promises";
import { basename, resolve, sep } from "node:path";
import { parsePostSource } from "@/lib/content/fields";
import { blogOnMain, checksFor, latestPostPrs, type PostPr } from "./github";
import { blobSha, postStatus, type Checks, type PostStatus } from "./status";

export type AdminRow = {
  slug: string;
  title: string;
  status: PostStatus;
  prUrl: string | null;
};

const ORDER: PostStatus[] = [
  "checks-failed",
  "checks-running",
  "merging",
  "deploying",
  "closed",
  "live",
];

/** Merges main, the post PRs and this deployment into one row per post. */
export function buildRows(s: {
  main: { slug: string; sha: string }[];
  prs: Map<string, PostPr>;
  deployed: Map<string, string>;
  checks: Map<string, Checks>;
  titles: Map<string, string>;
}): AdminRow[] {
  const mainSha = new Map(s.main.map((m) => [m.slug, m.sha]));
  const slugs = new Set([...mainSha.keys(), ...s.prs.keys()]);
  const rows = [...slugs].map((slug) => {
    const pr = s.prs.get(slug) ?? null;
    const status = postStatus({
      deployed: s.deployed.get(slug) ?? null,
      main: mainSha.get(slug) ?? null,
      pr: pr && { ...pr, checks: s.checks.get(pr.headSha) ?? "running" },
    });
    return {
      slug,
      title: s.titles.get(slug) ?? slug,
      status,
      prUrl: pr?.open ? pr.url : null,
    };
  });
  return rows.sort(
    (a, b) =>
      ORDER.indexOf(a.status) - ORDER.indexOf(b.status) ||
      a.slug.localeCompare(b.slug),
  );
}

/** This deployment's copy of a post, as committed (null when absent). */
export async function deployedSource(slug: string): Promise<string | null> {
  // A slug from the client must never become a path outside content/blog.
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  const safeSlug = basename(slug);
  const root = resolve(process.cwd(), "content", "blog");
  const filePath = resolve(root, `${safeSlug}.mdx`);
  if (filePath !== root && !filePath.startsWith(root + sep)) return null;
  try {
    return await readFile(filePath, "utf8");
  } catch {
    return null;
  }
}

/** Everything the /admin list needs, from GitHub and this deployment. */
export async function loadAdminRows(token: string): Promise<AdminRow[]> {
  const [main, prs] = await Promise.all([
    blogOnMain(token),
    latestPostPrs(token),
  ]);
  const slugs = new Set([...main.map((m) => m.slug), ...prs.keys()]);
  const deployed = new Map<string, string>();
  const titles = new Map<string, string>();
  await Promise.all(
    [...slugs].map(async (slug) => {
      const src = await deployedSource(slug);
      if (src === null) return;
      deployed.set(slug, blobSha(src));
      try {
        titles.set(slug, parsePostSource(slug, src).title);
      } catch {
        // An invalid deployed file keeps its slug as the label.
      }
    }),
  );
  const open = [...prs.values()].filter((p) => p.open);
  const checks = new Map(
    await Promise.all(
      open.map(
        async (p) => [p.headSha, await checksFor(p.headSha, token)] as const,
      ),
    ),
  );
  return buildRows({
    main,
    prs,
    deployed,
    checks,
    titles,
  });
}
