import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CardMedia } from "@/components/work/card-media";
import type { WorkEntry } from "@/lib/content/types";

// Thumbnail widths: Home's three-column grid (h3) and the Work list (h2).
const SIZES = {
  3: "(min-width: 768px) 320px, 100vw",
  2: "(min-width: 1024px) 320px, (min-width: 768px) 480px, 100vw",
} as const;

/**
 * Splits a card summary into what was built (the first sentence) and the
 * measured result (the rest), so the result can carry more weight.
 */
export function splitSummary(summary: string): {
  lead: string;
  result: string | null;
} {
  const m = summary.match(/^(.+?\.)\s+(?=[A-Z0-9])(.+)$/);
  return m ? { lead: m[1], result: m[2] } : { lead: summary, result: null };
}

/** One project card. Home uses h3 (under "Selected work"); /work uses h2 (under the h1). */
export function WorkCard({
  entry,
  headingLevel,
}: {
  entry: WorkEntry;
  headingLevel: 2 | 3;
}) {
  const Title = headingLevel === 2 ? "h2" : "h3";
  const { lead, result } = splitSummary(entry.summary);
  return (
    // The title is the link, stretched over the card, so its accessible name
    // is the title alone instead of every word on the card.
    <div
      data-card
      className="group relative flex h-full flex-col gap-3 rounded-xl border p-5 transition-colors hover:border-foreground/50 has-[a:focus-visible]:border-foreground/50 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring has-[a:focus-visible]:outline-solid"
    >
      {entry.media && (
        <CardMedia media={entry.media} sizes={SIZES[headingLevel]} />
      )}
      {entry.label && (
        <span className="micro-label text-muted-foreground">
          {entry.label.split(" · ").map((part, i) => (
            <span key={part}>
              {i > 0 && " · "}
              <span className="whitespace-nowrap">{part}</span>
            </span>
          ))}
        </span>
      )}
      <span className="flex items-start justify-between gap-3">
        <Title className="text-h3 font-semibold tracking-tight">
          <Link
            href={`/work/${entry.slug}`}
            className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none"
          >
            {entry.title}
          </Link>
        </Title>
        <ArrowRight
          data-card-arrow
          aria-hidden="true"
          className="mt-1.5 size-4 shrink-0 text-muted-foreground transition-transform duration-150 ease-out group-hover:text-foreground group-has-[a:focus-visible]:text-foreground motion-safe:group-hover:translate-x-0.5 motion-safe:group-has-[a:focus-visible]:translate-x-0.5"
        />
      </span>
      <span className="text-body-sm text-pretty">
        <span className="text-muted-foreground">{lead}</span>
        {result && (
          <>
            {" "}
            <span className="font-medium text-foreground">{result}</span>
          </>
        )}
      </span>
    </div>
  );
}
