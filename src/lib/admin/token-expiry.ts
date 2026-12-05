type Env = Record<string, string | undefined>;

export type TokenReminder = {
  token: string;
  variable: string;
  expires: string;
  daysLeft: number | null;
  state: "soon" | "expired" | "invalid";
};

/**
 * Tokens that expire, and the variable holding each one's expiry date.
 * GitHub publishing isn't here: the GitHub App mints its own short-lived tokens.
 */
const TOKENS = [
  { token: "LinkedIn", variable: "LINKEDIN_TOKEN_EXPIRES" },
] as const;

/** Warn this many days ahead, so there's time to make a new token. */
const WARN_DAYS = 7;
const DAY = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

/** Today's date as YYYY-MM-DD on Kyle's clock (Pacific), not UTC's. */
const pacificDay = (now: Date) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
  }).format(now);

const utcMidnight = (day: string) => Date.parse(`${day}T00:00:00Z`);

/**
 * Tokens that expire within a week, have expired, or have an unreadable
 * date, most urgent first. A token with no date set gets no reminder.
 */
export function tokenReminders(
  env: Env = process.env,
  now: Date = new Date(),
): TokenReminder[] {
  const today = utcMidnight(pacificDay(now));
  const out: TokenReminder[] = [];
  for (const { token, variable } of TOKENS) {
    const expires = env[variable]?.trim();
    if (!expires) continue;
    if (!DAY.test(expires) || Number.isNaN(utcMidnight(expires))) {
      out.push({ token, variable, expires, daysLeft: null, state: "invalid" });
      continue;
    }
    const daysLeft = Math.round((utcMidnight(expires) - today) / 86_400_000);
    if (daysLeft > WARN_DAYS) continue;
    out.push({
      token,
      variable,
      expires,
      daysLeft,
      state: daysLeft < 0 ? "expired" : "soon",
    });
  }
  return out.sort((a, b) => (a.daysLeft ?? -1e9) - (b.daysLeft ?? -1e9));
}
