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
  const card = link.closest("[data-card]")!;
  expect(card.className).toMatch(/\bgroup\b/);
  expect(card.className).toMatch(/hover:border-foreground\/50/);
  const arrow = card.querySelector("svg[data-card-arrow]")!;
  expect(arrow).toHaveAttribute("aria-hidden", "true");
  expect(arrow.getAttribute("class")).toMatch(
    /motion-safe:group-hover:translate-x-0\.5/,
  );
  // The arrow sits outside the link and adds nothing to its name.
  expect(link).toHaveAccessibleName("X");
  expect(link.contains(arrow)).toBe(false);
});

test("Selected Work links to the full list (critique F15)", () => {
  render(<SelectedWork entries={[entry]} />);
  const all = screen.getByRole("link", { name: "See all projects →" });
  expect(all).toHaveAttribute("href", "/work");
  expect(all.className).toMatch(/\blink\b/);
});
