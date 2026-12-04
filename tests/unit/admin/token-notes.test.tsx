import { render, screen } from "@testing-library/react";
import { TokenNotes } from "@/components/admin/token-notes";

test("says how many days are left, which variables to update, and nothing when all is well", () => {
  const { container, rerender } = render(<TokenNotes reminders={[]} />);
  expect(container).toBeEmptyDOMElement();
  rerender(
    <TokenNotes
      reminders={[
        {
          token: "LinkedIn",
          variable: "LINKEDIN_TOKEN_EXPIRES",
          expires: "2026-12-06",
          daysLeft: 3,
          state: "soon",
        },
        {
          token: "GitHub publishing",
          variable: "GITHUB_CONTENT_TOKEN_EXPIRES",
          expires: "2026-12-01",
          daysLeft: -2,
          state: "expired",
        },
      ]}
    />,
  );
  const notes = screen.getAllByRole("note");
  expect(notes[0]).toHaveTextContent(
    "Your LinkedIn token expires in 3 days (2026-12-06). Make a new one, then update LINKEDIN_ACCESS_TOKEN and LINKEDIN_TOKEN_EXPIRES in Vercel.",
  );
  expect(notes[1]).toHaveTextContent(
    "Your GitHub publishing token expired on 2026-12-01. Make a new one, then update GITHUB_CONTENT_TOKEN and GITHUB_CONTENT_TOKEN_EXPIRES in Vercel.",
  );
});

test("today, tomorrow and an unreadable date read naturally", () => {
  render(
    <TokenNotes
      reminders={[
        {
          token: "LinkedIn",
          variable: "LINKEDIN_TOKEN_EXPIRES",
          expires: "2026-12-03",
          daysLeft: 0,
          state: "soon",
        },
        {
          token: "GitHub publishing",
          variable: "GITHUB_CONTENT_TOKEN_EXPIRES",
          expires: "2026-12-04",
          daysLeft: 1,
          state: "soon",
        },
        {
          token: "LinkedIn",
          variable: "LINKEDIN_TOKEN_EXPIRES",
          expires: "12/10/2026",
          daysLeft: null,
          state: "invalid",
        },
      ]}
    />,
  );
  const [a, b, c] = screen.getAllByRole("note");
  expect(a).toHaveTextContent(
    "Your LinkedIn token expires today (2026-12-03).",
  );
  expect(b).toHaveTextContent(
    "Your GitHub publishing token expires tomorrow (2026-12-04).",
  );
  expect(c).toHaveTextContent(
    "LINKEDIN_TOKEN_EXPIRES is “12/10/2026”, which isn't a date. Use YYYY-MM-DD, such as 2027-02-01.",
  );
});
