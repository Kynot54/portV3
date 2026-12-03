import Link from "next/link";
import { WorkCard } from "@/components/work/work-card";
import type { WorkEntry } from "@/lib/content/types";

export function SelectedWork({ entries }: { entries: WorkEntry[] }) {
  return (
    <section
      id="work"
      aria-labelledby="work-title"
      className="mx-auto w-full max-w-5xl px-gutter pb-section"
    >
      <h2 id="work-title" className="text-h2 font-bold tracking-tight">
        Selected Work
      </h2>
      <ul role="list" className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {entries.map((e) => (
          <li key={e.slug}>
            <WorkCard entry={e} headingLevel={3} />
          </li>
        ))}
      </ul>
      <p className="mt-6">
        <Link href="/work" className="link text-sm">
          See all projects →
        </Link>
      </p>
    </section>
  );
}
