import { tokenReminders } from "@/lib/admin/token-expiry";

const today = new Date("2026-12-03T12:00:00Z");

test("no reminder when a token is more than 7 days from expiry", () => {
  expect(
    tokenReminders({ LINKEDIN_TOKEN_EXPIRES: "2026-12-11" }, today),
  ).toEqual([]);
});

test("a token 7 days or less from expiry gets a 'soon' reminder with days left", () => {
  expect(
    tokenReminders({ LINKEDIN_TOKEN_EXPIRES: "2026-12-10" }, today),
  ).toEqual([
    {
      token: "LinkedIn",
      variable: "LINKEDIN_TOKEN_EXPIRES",
      expires: "2026-12-10",
      daysLeft: 7,
      state: "soon",
    },
  ]);
});

test("the expiry day itself is still 'soon' (0 days left); the day after is 'expired'", () => {
  expect(
    tokenReminders({ LINKEDIN_TOKEN_EXPIRES: "2026-12-03" }, today)[0],
  ).toMatchObject({ token: "LinkedIn", daysLeft: 0, state: "soon" });
  expect(
    tokenReminders({ LINKEDIN_TOKEN_EXPIRES: "2026-12-02" }, today)[0],
  ).toMatchObject({ daysLeft: -1, state: "expired" });
});

test("unset dates give no reminder; a malformed date is reported, not ignored", () => {
  expect(tokenReminders({}, today)).toEqual([]);
  expect(
    tokenReminders({ LINKEDIN_TOKEN_EXPIRES: "12/10/2026" }, today),
  ).toEqual([
    {
      token: "LinkedIn",
      variable: "LINKEDIN_TOKEN_EXPIRES",
      expires: "12/10/2026",
      daysLeft: null,
      state: "invalid",
    },
  ]);
});

test("GitHub publishing no longer expires: a leftover GITHUB_CONTENT_TOKEN_EXPIRES is ignored", () => {
  expect(
    tokenReminders({ GITHUB_CONTENT_TOKEN_EXPIRES: "2020-01-01" }, today),
  ).toEqual([]);
});
