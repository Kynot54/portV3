import type { TokenReminder } from "@/lib/admin/token-expiry";

/** The token variable each expiry date belongs to. */
const TOKEN_VAR: Record<string, string> = {
  LINKEDIN_TOKEN_EXPIRES: "LINKEDIN_ACCESS_TOKEN",
  GITHUB_CONTENT_TOKEN_EXPIRES: "GITHUB_CONTENT_TOKEN",
};

const when = (r: TokenReminder) =>
  r.daysLeft === 0
    ? "expires today"
    : r.daysLeft === 1
      ? "expires tomorrow"
      : `expires in ${r.daysLeft} days`;

/** Reminders to replace a token before (or after) it expires. */
export function TokenNotes({ reminders }: { reminders: TokenReminder[] }) {
  if (reminders.length === 0) return null;
  return (
    <div className="mt-6 flex flex-col gap-3">
      {reminders.map((r) => (
        <p
          key={`${r.variable}-${r.state}`}
          role="note"
          className={`rounded-md border p-4 text-sm ${r.state === "soon" ? "" : "border-destructive text-destructive"}`}
        >
          {r.state === "invalid" ? (
            <>
              <code>{r.variable}</code> is “{r.expires}”, which isn&apos;t a
              date. Use YYYY-MM-DD, such as 2027-02-01.
            </>
          ) : (
            <>
              <strong>
                Your {r.token} token{" "}
                {r.state === "expired"
                  ? `expired on ${r.expires}`
                  : `${when(r)} (${r.expires})`}
                .
              </strong>{" "}
              Make a new one, then update <code>{TOKEN_VAR[r.variable]}</code>{" "}
              and <code>{r.variable}</code> in Vercel.
            </>
          )}
        </p>
      ))}
    </div>
  );
}
