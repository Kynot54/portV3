import { render, screen } from "@testing-library/react";
import { SelectedWork } from "@/components/home/selected-work";
import { WorkCard } from "@/components/work/work-card";
import type { WorkEntry } from "@/lib/content/types";

const entry = {
  slug: "x",
  title: "X",
  summary: "I built X. It worked.",
  label: "AI · 2025",
  impactHeading: "Result",
  impact: [],
} as unknown as WorkEntry;

test("cards show a drawn arrow that moves on hover or focus (critique F14)", () => {
  render(<WorkCard entry={entry} headingLevel={3} />);
  const link = screen.getByRole("link");
  expect(link.className).toMatch(/\bgroup\b/);
  expect(link.className).toMatch(/hover:border-foreground\/50/);
  const arrow = link.querySelector("svg[data-card-arrow]")!;
  expect(arrow).toHaveAttribute("aria-hidden", "true");
  expect(arrow.getAttribute("class")).toMatch(
    /motion-safe:group-hover:translate-x-0\.5/,
  );
  // The arrow adds nothing to the link's name.
  expect(link).toHaveTextContent(/^AI · 2025XI built X\. It worked\.$/);
});

test("Selected Work links to the full list (critique F15)", () => {
  render(<SelectedWork entries={[entry]} />);
  const all = screen.getByRole("link", { name: "See all projects →" });
  expect(all).toHaveAttribute("href", "/work");
  expect(all.className).toMatch(/\blink\b/);
});
