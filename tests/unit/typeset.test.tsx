import { render, screen } from "@testing-library/react";
import { Hero } from "@/components/home/hero";
import { WorkCard, splitSummary } from "@/components/work/work-card";
import type { WorkEntry } from "@/lib/content/types";

const entry = (summary: string) =>
  ({
    slug: "x",
    title: "X",
    summary,
    label: "AI · 2025",
    impactHeading: "Result",
    impact: [],
  }) as unknown as WorkEntry;

test("splitSummary: the first sentence is what was built, the rest is the result", () => {
  expect(
    splitSummary(
      "I built AI pipelines for 50+ clients. Manual review dropped 50%.",
    ),
  ).toEqual({
    lead: "I built AI pipelines for 50+ clients.",
    result: "Manual review dropped 50%.",
  });
});

test("splitSummary: a one-sentence summary has no result", () => {
  expect(splitSummary("I built a wellness app.")).toEqual({
    lead: "I built a wellness app.",
    result: null,
  });
});

test("card shows the result in the text colour at medium weight, the lead muted", () => {
  render(
    <WorkCard
      entry={entry("I built a plugin. Hiring efficiency rose over 35%.")}
      headingLevel={3}
    />,
  );
  const result = screen.getByText("Hiring efficiency rose over 35%.");
  expect(result.className).toMatch(/text-foreground/);
  expect(result.className).toMatch(/font-medium/);
  expect(screen.getByText("I built a plugin.").className).toMatch(
    /text-muted-foreground/,
  );
  expect(screen.getByRole("link").closest("[data-card]")).toHaveTextContent(
    "I built a plugin. Hiring efficiency rose over 35%.",
  );
});

test("hero h1 uses the large hero size and balances its lines", () => {
  render(<Hero />);
  const h1 = screen.getByRole("heading", { level: 1 });
  expect(h1.className).toMatch(/text-hero-xl/);
  expect(h1.className).toMatch(/text-balance/);
});

test("hero proof line is readable sentence-case sans, not a mono micro-label", () => {
  const { container } = render(<Hero />);
  const proof = container.querySelector("[data-proof-item]")!.closest("p")!;
  expect(proof.className).not.toMatch(/micro-label/);
  expect(proof.className).toMatch(/text-foreground/);
});
