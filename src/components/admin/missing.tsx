/** A feature whose credentials aren't set yet: names what to add in Vercel. */
export function Missing({ what, vars }: { what: string; vars: string[] }) {
  return (
    <p
      role="note"
      className="rounded-md border p-4 text-sm text-muted-foreground"
    >
      {what} isn&apos;t connected yet. Add{" "}
      {vars.map((v, i) => (
        <span key={v}>
          {i > 0 && ", "}
          <code className="text-foreground">{v}</code>
        </span>
      ))}{" "}
      in Vercel.
    </p>
  );
}
