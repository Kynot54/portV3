import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";

const PROOF =
  "Taught ML to 40+ students · Cal State Fullerton · M.S. Software Engineering";

/** Animations whose target (or pseudo-element host) is inside the visual band. */
const bandAnimations = (page: Page) =>
  page.evaluate(() => {
    const band = document.querySelector(".three-eras")!;
    return document.getAnimations().filter((a) => {
      const t = (a.effect as KeyframeEffect | null)?.target;
      return !!t && (t === band || band.contains(t));
    }).length;
  });

test.describe("three eras visual", () => {
  test("visual animates by default", async ({ page }, info) => {
    test.skip(info.project.name === "mobile", "the band is hidden on phones");
    await page.goto("/");
    expect(await bandAnimations(page)).toBeGreaterThan(0);
  });

  test("reduced motion freezes every animation in the visual", async ({
    browser,
  }, info) => {
    const ctx = await browser.newContext({
      reducedMotion: "reduce",
      viewport: info.project.use.viewport,
    });
    const page = await ctx.newPage();
    await page.goto("/");
    expect(await bandAnimations(page)).toBe(0);
    const names = await page.evaluate(() => {
      const band = document.querySelector(".three-eras")!;
      const els = [band, ...band.querySelectorAll("*")];
      return els.flatMap((el) => [
        getComputedStyle(el).animationName,
        getComputedStyle(el, "::before").animationName,
        getComputedStyle(el, "::after").animationName,
      ]);
    });
    expect(names.every((n) => n === "none")).toBe(true);
    await ctx.close();
  });

  test("band is hidden below 640px, where it reads as noise", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== "desktop", "viewport set explicitly");
    await page.setViewportSize({ width: 639, height: 800 });
    await page.goto("/");
    await expect(page.locator(".three-eras")).toBeHidden();
    await expect(
      page.getByRole("button", { name: "Pause animation" }),
    ).toBeHidden();
    await page.setViewportSize({ width: 640, height: 800 });
    await expect(page.locator(".three-eras")).toBeVisible();
  });

  test("band sits below the proof line at 640 and 1440 and at 200% zoom", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== "desktop", "viewport sweep runs once");
    for (const [w, h, zoom] of [
      [640, 800, 1],
      [1440, 900, 1],
      [1280, 800, 2],
    ] as const) {
      await page.setViewportSize({ width: w, height: h });
      await page.goto("/");
      if (zoom !== 1)
        await page.evaluate(
          (z) => (document.documentElement.style.zoom = String(z)),
          zoom,
        );
      const [proof, band] = await Promise.all([
        page.getByText(PROOF).boundingBox(),
        page.locator(".three-eras").boundingBox(),
      ]);
      expect(band!.y, `${w}px zoom ${zoom}`).toBeGreaterThanOrEqual(
        proof!.y + proof!.height,
      );
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth,
        ),
        `${w}px zoom ${zoom} horizontal scroll`,
      ).toBe(true);
    }
  });

  test("hero band has a fixed height in CSS (no layout shift)", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== "desktop", "measured at 1440");
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const early = (await page.locator(".three-eras").boundingBox())!.height;
    await page.waitForLoadState("load");
    const late = (await page.locator(".three-eras").boundingBox())!.height;
    expect(late).toBe(early);
    // Sized to its 6:1 art, so no empty box around a small drawing (F8).
    const w = (await page.locator(".three-eras").boundingBox())!.width;
    expect(Math.abs(late - w / 6)).toBeLessThanOrEqual(2);
    expect(late).toBeLessThanOrEqual(150);
  });

  test("neither points nor lines use the accent", async ({ page }) => {
    await page.goto("/");
    const r = await page.evaluate(() => {
      const probe = document.createElement("span");
      probe.style.color = "var(--primary)";
      document.body.append(probe);
      const accent = getComputedStyle(probe).color;
      probe.remove();
      const pts = [...document.querySelectorAll(".three-eras .te-point")].map(
        (p) => getComputedStyle(p).fill,
      );
      const lines = [...document.querySelectorAll(".three-eras .te-line")].map(
        (l) => getComputedStyle(l).stroke,
      );
      return { accent, pts, lines };
    });
    expect(r.pts.length).toBeGreaterThan(0);
    expect(r.pts.some((f) => f === r.accent)).toBe(false);
    expect(r.lines.length).toBeGreaterThan(0);
    expect(r.lines.some((s) => s === r.accent)).toBe(false);
  });
});

test.describe("hero text wrapping", () => {
  for (const width of [375, 1440]) {
    test(`open-to-work dot stays beside its label at ${width}px`, async ({
      page,
    }, info) => {
      test.skip(info.project.name !== "desktop", "viewport set explicitly");
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const label = page.getByText("Open to work · AI / Software Engineer");
      const dot = label.locator("[data-dot]");
      const [d, l] = await Promise.all([
        dot.boundingBox(),
        label.boundingBox(),
      ]);
      // The dot sits on the label's first line, just before the text.
      expect(d!.y).toBeLessThan(l!.y + 24);
      const firstWordX = await label.evaluate((el) => {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        let node = walker.nextNode();
        while (node && !node.textContent!.includes("Open"))
          node = walker.nextNode();
        const i = node!.textContent!.indexOf("Open");
        const r = document.createRange();
        r.setStart(node!, i);
        r.setEnd(node!, i + 1);
        return r.getBoundingClientRect().x;
      });
      expect(firstWordX - (d!.x + d!.width)).toBeLessThan(16);
    });

    test(`proof line items are never split across lines at ${width}px`, async ({
      page,
    }, info) => {
      test.skip(info.project.name !== "desktop", "viewport set explicitly");
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const items = page.locator("[data-proof-item]");
      await expect(items).toHaveCount(3);
      // Distinct line tops per item: 1 means the item sits on a single line.
      const lines = await items.evaluateAll((els) =>
        els.map(
          (e) =>
            new Set([...e.getClientRects()].map((r) => Math.round(r.top))).size,
        ),
      );
      for (const n of lines) expect(n).toBe(1);
    });
  }
});

test.describe("band motion control", () => {
  test("Pause stops every animation in the band; Play resumes it", async ({
    page,
  }, info) => {
    test.skip(info.project.name === "mobile", "the band is hidden on phones");
    await page.goto("/");
    const states = () =>
      page.evaluate(() =>
        [...document.querySelectorAll(".three-eras *")]
          .map((el) => getComputedStyle(el))
          .filter((cs) => cs.animationName !== "none")
          .map((cs) => cs.animationPlayState),
      );
    expect((await states()).length).toBeGreaterThan(0);
    await page.getByRole("button", { name: "Pause animation" }).click();
    expect((await states()).every((s) => s === "paused")).toBe(true);
    await page.getByRole("button", { name: "Play animation" }).click();
    expect((await states()).every((s) => s === "running")).toBe(true);
  });
});

test.describe("proof above the fold", () => {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    test(`the first project's title is on the first screen at ${width}x${height}`, async ({
      page,
    }, info) => {
      test.skip(info.project.name !== "desktop", "viewport set explicitly");
      await page.setViewportSize({ width, height });
      await page.goto("/");
      const title = page.locator("#work h3").first();
      const box = (await title.boundingBox())!;
      expect(box.y + box.height).toBeLessThanOrEqual(height);
    });
  }
});

test.describe("home sections", () => {
  test("sections appear in order: hero, Selected Work, About, Contact", async ({
    page,
  }) => {
    await page.goto("/");
    const headings = await page.locator("main h1, main h2").allTextContents();
    expect(headings.map((h) => h.trim())).toEqual([
      "I'm Kyle Whynott, an AI / software engineer.",
      "Selected Work",
      "About",
      "Contact",
    ]);
  });

  test("See my work scrolls to #work and its heading is visible below the pill", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "See my work" }).click();
    await expect(page).toHaveURL(/#work$/);
    const heading = page.getByRole("heading", {
      level: 2,
      name: "Selected Work",
    });
    await expect(heading).toBeInViewport();
    const [h, nav] = await Promise.all([
      heading.boundingBox(),
      page.getByRole("navigation", { name: "Main" }).boundingBox(),
    ]);
    expect(h!.y).toBeGreaterThanOrEqual(nav!.y + nav!.height);
  });

  test("all three cards link to their project pages and show the approved titles", async ({
    page,
  }) => {
    await page.goto("/");
    const cards = page.locator("#work li a");
    await expect(cards).toHaveCount(3);
    const slugs = ["working-entrepreneurs", "control-bh", "ulti-health"];
    for (const [i, c] of (await cards.all()).entries())
      await expect(c).toHaveAttribute("href", `/work/${slugs[i]}`);
    await expect(cards.nth(0)).toContainText("Working Entrepreneurs");
    await expect(cards.nth(1)).toContainText("C.O.N.T.R.O.L. BH");
    await expect(cards.nth(2)).toContainText("Ulti-Health");
  });

  test("both Get in touch buttons go to /contact", async ({ page }) => {
    await page.goto("/");
    const ctas = page.getByRole("link", { name: "Get in touch →" });
    await expect(ctas).toHaveCount(2);
    for (const c of await ctas.all())
      await expect(c).toHaveAttribute("href", "/contact");
  });
});

test("proof line fits its box at 320px (no overflow into the gutter)", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "viewport set explicitly");
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  const r = await page
    .locator("[data-proof-item]")
    .first()
    .evaluate((item) => {
      const p = item.closest("p")!;
      const items = [...p.querySelectorAll("[data-proof-item]")].map((e) =>
        e.getBoundingClientRect(),
      );
      const box = p.getBoundingClientRect();
      const cs = getComputedStyle(p);
      const right = box.right - parseFloat(cs.paddingRight);
      return {
        overflow: p.scrollWidth > p.clientWidth,
        maxRight: Math.max(...items.map((i) => i.right)),
        right,
      };
    });
  expect(r.overflow).toBe(false);
  expect(r.maxRight).toBeLessThanOrEqual(r.right + 0.5);
});

test("a whole project card is clickable, and its link is named by the title", async ({
  page,
}) => {
  await page.goto("/");
  const link = page.locator("#work li a").first();
  await expect(link).toHaveAccessibleName("Working Entrepreneurs");
  // Click near the card's bottom-left corner, away from the title: the
  // stretched link covers the whole card.
  const card = page.locator("#work li").first();
  const box = (await card.boundingBox())!;
  await card.click({ position: { x: 16, y: box.height - 16 } });
  await expect(page).toHaveURL(/\/work\/working-entrepreneurs$/);
});

test("headshot scales with the screen, stays square, and never upscales past its source", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "viewport set explicitly");
  const widths: number[] = [];
  for (const width of [320, 640, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const img = page.getByRole("img", { name: "Kyle Whynott" });
    await img.scrollIntoViewIfNeeded();
    const box = (await img.boundingBox())!;
    expect(box.width).toBeCloseTo(box.height, 0);
    widths.push(box.width);
  }
  // Grows from phone to desktop: 128px floor, 200px cap.
  expect(widths[0]).toBe(128);
  expect(widths[2]).toBeGreaterThan(widths[1]);
  expect(widths[3]).toBeGreaterThan(widths[2]);
  expect(widths[4]).toBe(200);
  // The 403px source stays sharp at 2x up to ~200px; the cap holds that line.
  expect(Math.max(...widths) * 2).toBeLessThanOrEqual(403);
});
