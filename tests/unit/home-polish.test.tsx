import { render, screen } from "@testing-library/react";
import { ThreeEras } from "@/components/home/three-eras";
import { About, ABOUT_TEXT } from "@/components/home/about";
import { ContactCta } from "@/components/home/contact-cta";
import { SelectedWork } from "@/components/home/selected-work";
import { Hero } from "@/components/home/hero";
import { WorkCard } from "@/components/work/work-card";
import type { WorkEntry } from "@/lib/content/types";

const entry = {
  slug: "we",
  title: "Working Entrepreneurs",
  summary: "I built AI pipelines. Review dropped 50%.",
  label: "AI · Mobile · 2025–26",
  impactHeading: "Result",
  impact: [],
} as unknown as WorkEntry;

test("the band names its three eras and is hidden on phones (F5, F6)", () => {
  const { container } = render(<ThreeEras />);
  const wrap = container.querySelector("[data-motion]")!;
  expect(wrap.className).toMatch(/\bhidden\b/);
  expect(wrap.className).toMatch(/sm:flex/);
  const labels = container.querySelector("[data-era-labels]")!;
  expect(labels).toHaveAttribute("aria-hidden", "true");
  expect(labels).toHaveTextContent(/Analog.*Digital.*AI/);
});

test("the pause control is a hairline pill with an icon (F7)", () => {
  render(<ThreeEras />);
  const b = screen.getByRole("button", { name: "Pause animation" });
  expect(b.className).toMatch(/\bborder\b/);
  expect(b.className).toMatch(/rounded-full/);
  expect(b.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
});

test("About sets its teaching proof in the text colour, copy unchanged (F9)", () => {
  render(<About />);
  const proof = screen.getByText(/^I designed and taught/);
  expect(proof.className).toMatch(/text-foreground/);
  expect(proof.closest("p")).toHaveTextContent(ABOUT_TEXT);
});

test("Contact follows About with a single section gap (F8)", () => {
  const { container } = render(<ContactCta />);
  const cls = container.querySelector("section")!.className;
  expect(cls).toMatch(/pb-section/);
  expect(cls).not.toMatch(/py-section|pt-section/);
});

test("cards: two columns on tablets, three on desktop; year never splits (F10)", () => {
  render(<SelectedWork entries={[entry]} />);
  const cls = screen.getByRole("list").className;
  expect(cls).toMatch(/md:grid-cols-2/);
  expect(cls).toMatch(/lg:grid-cols-3/);
  expect(screen.getByText("2025–26").className).toMatch(/whitespace-nowrap/);
});

test("card summaries and the proof line use the fluid small size (F11)", () => {
  render(<WorkCard entry={entry} headingLevel={3} />);
  expect(
    screen.getByText(/^I built AI pipelines/).parentElement!.className,
  ).toMatch(/text-body-sm/);
  const { container } = render(<Hero />);
  const proof = container.querySelector("[data-proof-item]")!.closest("p")!;
  expect(proof.className).toMatch(/text-body-sm/);
});

test("the proof line leads with teaching, without repeating the subhead's 50+ clients", () => {
  render(<Hero />);
  expect(
    screen.getByText("Taught ML to 40+ students", {
      exact: false,
    }),
  ).toBeInTheDocument();
  expect(
    screen.queryByRole("link", { name: "AI pipelines for 50+ clients" }),
  ).toBeNull();
});
