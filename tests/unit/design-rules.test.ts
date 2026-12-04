// Checks for two DESIGN.md rules (Colors › The Token Accent Rule,
// Typography › The Title Case Rule). Partial by design: they read source text.
import { globSync, readFileSync } from "node:fs";

const files = globSync("src/**/*.{ts,tsx,css,svg}");

test("the accent is never a raw value outside the files that can't read CSS variables", () => {
  const RAW = /#39ff14|#ff0080|57,\s*255,\s*20|255,\s*0,\s*128/i;
  const ALLOWED = [
    "src/app/globals.css",
    "src/app/icon.svg",
    "src/app/apple-icon.tsx",
    "src/lib/og-card.tsx",
  ];
  const offenders = files.filter(
    (f) => !ALLOWED.includes(f) && RAW.test(readFileSync(f, "utf8")),
  );
  expect(offenders).toEqual([]);
});

// Articles, prepositions and conjunctions stay lowercase unless they lead.
const SMALL =
  /^(A|An|The|And|Or|But|Nor|Of|With|That|On|In|To|For|About|At|By|From|Into|Over|Up|Out)$/;

/** Literal label-heading text: <h1–h3>Text</hN> and <Section title="Text">. */
function headings(src: string): string[] {
  const out: string[] = [];
  for (const m of src.matchAll(/<h[123]\b[^>]*>([^<{]+)<\/h[123]>/g))
    out.push(m[1].replace(/\s+/g, " ").trim());
  for (const m of src.matchAll(/<Section\b[^>]*\btitle="([^"]+)"/g))
    out.push(m[1]);
  return out.filter(Boolean);
}

test("label headings keep small words lowercase (Title Case Rule)", () => {
  const bad: string[] = [];
  for (const f of files.filter((f) => f.endsWith(".tsx")))
    for (const h of headings(readFileSync(f, "utf8"))) {
      const words = h.split(" ");
      if (words.slice(1).some((w) => SMALL.test(w))) bad.push(`${f}: ${h}`);
    }
  expect(bad).toEqual([]);
});

test("the heading scanner sees both forms it checks", () => {
  expect(
    headings(
      '<h2 className="x">See It In Action</h2><Section id="t" title="Built With">',
    ),
  ).toEqual(["See It In Action", "Built With"]);
});
