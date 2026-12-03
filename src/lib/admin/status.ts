import { createHash } from "node:crypto";

export type Checks = "running" | "passed" | "failed";
export type PrInfo = {
  number: number;
  url: string;
  open: boolean;
  merged: boolean;
  checks: Checks;
};
export type PostStatus =
  | "checks-running"
  | "checks-failed"
  | "merging"
  | "deploying"
  | "live"
  | "closed";

export const STATUS_LABEL: Record<PostStatus, string> = {
  "checks-running": "Checks running",
  "checks-failed": "Checks failed",
  merging: "Merging",
  deploying: "Merged, deploying",
  live: "Live",
  closed: "PR closed",
};

/** Git's blob hash, so a deployed file can be compared with main's copy. */
export function blobSha(content: string): string {
  const bytes = Buffer.from(content, "utf8");
  return createHash("sha1")
    .update(`blob ${bytes.length}\0`)
    .update(bytes)
    .digest("hex");
}

/**
 * Where a post stands. `deployed` is this deployment's blob hash for the
 * file, `main` is main's, and `pr` is the latest post/<slug> PR.
 */
export function postStatus(s: {
  deployed: string | null;
  main: string | null;
  pr: PrInfo | null;
}): PostStatus {
  if (s.pr?.open)
    return s.pr.checks === "failed"
      ? "checks-failed"
      : s.pr.checks === "passed"
        ? "merging"
        : "checks-running";
  if (s.main) return s.deployed === s.main ? "live" : "deploying";
  return "closed";
}
