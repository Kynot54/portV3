import { render, screen, fireEvent } from "@testing-library/react";
import { ThreeEras } from "@/components/home/three-eras";

test("the band has a pause control outside its aria-hidden art (WCAG 2.2.2)", () => {
  const { container } = render(<ThreeEras />);
  const button = screen.getByRole("button", { name: "Pause animation" });
  expect(button.closest("[aria-hidden='true']")).toBeNull();
  const wrap = container.querySelector("[data-motion]")!;
  expect(wrap).not.toHaveAttribute("data-paused");

  fireEvent.click(button);
  expect(wrap).toHaveAttribute("data-paused");
  expect(
    screen.getByRole("button", { name: "Play animation" }),
  ).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Play animation" }));
  expect(wrap).not.toHaveAttribute("data-paused");
});

test("the pause control is quiet: never the accent, hidden under reduced motion", () => {
  render(<ThreeEras />);
  const cls = screen.getByRole("button", { name: "Pause animation" }).className;
  expect(cls).not.toMatch(/bg-primary|text-primary|accent-glow/);
  expect(cls).toMatch(/motion-reduce:hidden/);
  expect(cls).toMatch(/min-h-11/);
});
