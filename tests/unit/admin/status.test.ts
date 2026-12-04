import { execFileSync } from "node:child_process";
import { blobSha, postStatus } from "@/lib/admin/status";

test("blobSha equals git's own hash for the same bytes", () => {
  const text = "---\ntitle: Café\n---\n\nBody ✓\n";
  const git = execFileSync("git", ["hash-object", "--stdin"], { input: text })
    .toString()
    .trim();
  expect(blobSha(text)).toBe(git);
});

const pr = (o: object) => ({
  number: 7,
  url: "u",
  open: true,
  merged: false,
  checks: "running" as const,
  ...o,
});

test("an open PR reports its checks", () => {
  expect(postStatus({ deployed: null, main: null, pr: pr({}) })).toBe(
    "checks-running",
  );
  expect(
    postStatus({ deployed: null, main: null, pr: pr({ checks: "failed" }) }),
  ).toBe("checks-failed");
  expect(
    postStatus({ deployed: null, main: null, pr: pr({ checks: "passed" }) }),
  ).toBe("merging");
});

test("on main: live only when this deployment has main's exact file", () => {
  expect(postStatus({ deployed: "a", main: "a", pr: null })).toBe("live");
  expect(postStatus({ deployed: "old", main: "a", pr: null })).toBe(
    "deploying",
  );
  expect(
    postStatus({
      deployed: null,
      main: "a",
      pr: pr({ open: false, merged: true }),
    }),
  ).toBe("deploying");
});

test("an edit PR open on a live post reports the PR, not live", () => {
  expect(postStatus({ deployed: "a", main: "a", pr: pr({}) })).toBe(
    "checks-running",
  );
});

test("a closed, unmerged PR for a new post is closed", () => {
  expect(
    postStatus({ deployed: null, main: null, pr: pr({ open: false }) }),
  ).toBe("closed");
});
