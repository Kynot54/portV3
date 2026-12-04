import { buildRows } from "@/lib/admin/posts";

test("rows merge main, PRs and this deployment, newest PR state first", () => {
  const rows = buildRows({
    main: [
      { slug: "live-one", sha: "a" },
      { slug: "deploying-one", sha: "b" },
    ],
    prs: new Map([
      [
        "new-one",
        { number: 9, url: "u9", open: true, merged: false, headSha: "h9" },
      ],
    ]),
    deployed: new Map([
      ["live-one", "a"],
      ["deploying-one", "old"],
    ]),
    checks: new Map([["h9", "failed" as const]]),
    titles: new Map([["live-one", "Live One"]]),
  });
  expect(rows).toEqual([
    { slug: "new-one", title: "new-one", status: "checks-failed", prUrl: "u9" },
    {
      slug: "deploying-one",
      title: "deploying-one",
      status: "deploying",
      prUrl: null,
    },
    { slug: "live-one", title: "Live One", status: "live", prUrl: null },
  ]);
});

import { deployedSource } from "@/lib/admin/posts";

test("deployedSource refuses anything but a plain slug", async () => {
  expect(await deployedSource("../work/working-entrepreneurs")).toBeNull();
  expect(await deployedSource("why-systems-and-cybersecurity")).toMatch(/^---/);
});
