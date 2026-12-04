import AxeBuilder from "@axe-core/playwright";
import { encode } from "next-auth/jwt";
import type { BrowserContext } from "@playwright/test";
import { ADMIN_TEST_SECRET } from "../../playwright.config";
import { expect, test } from "./fixtures";

const COOKIE = "authjs.session-token";
const LIVE = "why-systems-and-cybersecurity";

/** A real Auth.js session cookie, signed with the e2e-only secret. */
async function signInAs(context: BrowserContext, login: string) {
  const value = await encode({
    token: { login, name: login, sub: "1" },
    secret: ADMIN_TEST_SECRET,
    salt: COOKIE,
  });
  await context.addCookies([
    { name: COOKIE, value, url: "http://localhost:3100" },
  ]);
}

// Flows run where a person would use them: phone and laptop.
test.beforeEach(({}, info) => {
  test.skip(
    !["mobile", "desktop"].includes(info.project.name),
    "admin runs on mobile and desktop",
  );
});

test.describe("signed out", () => {
  // The 404 page's own document request logs this in the console.
  test.use({ allowedConsole: [/status of 404/] });
  for (const path of [
    "/admin",
    "/admin/new",
    `/admin/edit?slug=${LIVE}`,
    `/admin/share?slug=${LIVE}`,
  ])
    test(`${path} is a 404`, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(404);
      await expect(
        page.getByRole("heading", { level: 1, name: "Page Not Found" }),
      ).toBeVisible();
    });

  test("another GitHub account gets the 404 too", async ({ page, context }) => {
    await signInAs(context, "someone-else");
    expect((await page.goto("/admin"))?.status()).toBe(404);
  });

  test("the sign-in page is the one visible admin page, and it isn't indexable", async ({
    page,
  }) => {
    await page.goto("/admin/sign-in");
    await expect(
      page.getByRole("button", { name: "Sign in with GitHub" }),
    ).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/,
    );
  });
});

test.describe("signed in", () => {
  test.beforeEach(async ({ context }) => signInAs(context, "test-admin"));

  test("the list shows each post's status, with Share only on the live one", async ({
    page,
  }) => {
    await page.goto("/admin");
    const rows = page.getByRole("listitem");
    const draft = rows.filter({ hasText: "open-draft" });
    await expect(draft).toContainText("Checks running");
    await expect(draft.getByRole("link", { name: /PR/ })).toHaveAttribute(
      "href",
      /pull\/31/,
    );
    await expect(draft.getByRole("link", { name: /Share/ })).toHaveCount(0);
    const live = rows.filter({ hasText: "Why Systems and Cybersecurity" });
    await expect(live).toContainText("Live");
    await expect(live.getByRole("link", { name: /Share/ })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/,
    );
  });

  test("write, preview and publish a new post", async ({ page }) => {
    await page.goto("/admin/new");
    await page.getByLabel("Title").fill("Hello From the Admin");
    await expect(page.getByLabel("Slug")).toHaveValue("hello-from-the-admin");
    await page.getByLabel("Summary").fill("A first post written on a phone.");
    await page.getByLabel("Tags").fill("notes");
    await page
      .getByLabel("Body (MDX)")
      .fill("Some **bold** words.\n\n## A Section");
    await page.getByRole("button", { name: "Preview" }).click();
    await expect(
      page.getByRole("heading", { name: "A Section" }),
    ).toBeVisible();
    await expect(page.locator("strong", { hasText: "bold" })).toBeVisible();
    await page.getByRole("button", { name: "Write" }).click();
    await page.getByRole("button", { name: "Publish", exact: true }).click();
    await expect(
      page.getByRole("group", { name: "Confirm publishing" }),
    ).toContainText("kwhynott.dev/blog/hello-from-the-admin");
    await page.getByRole("button", { name: "Confirm publish" }).click();
    await expect(page).toHaveURL(/\/admin\?published=hello-from-the-admin/);
    await expect(page.getByRole("status")).toContainText("Published");
  });

  test("an invalid description is refused with the loader's message", async ({
    page,
  }) => {
    await page.goto("/admin/new");
    await page.getByLabel("Title").fill("Short Description");
    await page.getByLabel("Summary").fill("Sum.");
    await page.getByLabel("Description (optional)").fill("Too short.");
    await page.getByLabel("Body (MDX)").fill("Body.");
    await page.getByRole("button", { name: "Publish", exact: true }).click();
    await page.getByRole("button", { name: "Confirm publish" }).click();
    await expect(
      page.getByRole("alert").filter({ hasText: "description" }),
    ).toBeVisible();
  });

  test("editing loads the open PR's version with the slug fixed", async ({
    page,
  }) => {
    await page.goto("/admin/edit?slug=open-draft");
    await expect(page.getByLabel("Title")).toHaveValue("Open Draft");
    await expect(page.getByLabel("Slug")).toHaveAttribute("readonly", "");
    await expect(page.getByLabel("Body (MDX)")).toHaveValue("Draft body.");
  });

  test("share a live post: draft with Claude, edit, confirm, post", async ({
    page,
  }) => {
    await page.goto(`/admin/share?slug=${LIVE}`);
    const x = page.getByRole("group", { name: "X" });
    await x.getByLabel("Share on X").check();
    await x.getByRole("button", { name: "Draft with Claude" }).click();
    const box = x.getByLabel("X post");
    await expect(box).toHaveValue(/A stub teaser\./);
    await expect(x.getByText(/of 280 characters/)).toContainText(
      `${"A stub teaser. ".length + 23} of 280`,
    );
    await x.getByRole("button", { name: "Post to X" }).click();
    await x.getByRole("button", { name: "Confirm post" }).click();
    await expect(x.getByRole("status")).toContainText("Posted to X.");
    await expect(
      x.getByRole("link", { name: "View the post" }),
    ).toHaveAttribute("href", "https://x.com/i/web/status/42");

    const li = page.getByRole("group", { name: "LinkedIn" });
    await li.getByLabel("Share on LinkedIn").check();
    await li.getByLabel("LinkedIn post").fill("Written by hand.");
    await li.getByRole("button", { name: "Post to LinkedIn" }).click();
    await li.getByRole("button", { name: "Confirm post" }).click();
    await expect(li.getByRole("status")).toContainText("Posted to LinkedIn.");
  });

  test("an expired LinkedIn token is flagged on the list and on Share", async ({
    page,
  }) => {
    const text =
      "Your LinkedIn token expired on 2020-01-01. Make a new one, then update LINKEDIN_ACCESS_TOKEN and LINKEDIN_TOKEN_EXPIRES in Vercel.";
    for (const path of ["/admin", `/admin/share?slug=${LIVE}`]) {
      await page.goto(path);
      await expect(
        page.getByRole("note").filter({ hasText: "expired on" }),
      ).toHaveText(text);
    }
  });

  test("nothing is shared by default", async ({ page }) => {
    await page.goto(`/admin/share?slug=${LIVE}`);
    for (const name of ["Share on LinkedIn", "Share on X"])
      await expect(page.getByLabel(name)).not.toBeChecked();
  });

  test("a post that isn't on main can't be shared", async ({ page }) => {
    // Inside the streamed boundary, so the page (not the status) says 404.
    await page.goto("/admin/share?slug=open-draft");
    await expect(
      page.getByRole("heading", { level: 1, name: "Page Not Found" }),
    ).toBeVisible();
  });

  for (const path of ["/admin", "/admin/new", `/admin/share?slug=${LIVE}`])
    test(`axe: ${path}`, async ({ page }) => {
      await page.goto(path);
      await page.getByRole("heading", { level: 1 }).waitFor();
      await page.waitForLoadState("networkidle");
      const r = await new AxeBuilder({ page }).analyze();
      expect(r.violations).toEqual([]);
    });
});
