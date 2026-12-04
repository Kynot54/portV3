import Link from "next/link";
import { ThreeEras } from "@/components/home/three-eras";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// The 50+ clients fact lives in the subhead, so the proof line doesn't repeat it.
export const HERO_PROOF = [
  "Taught ML to 40+ students",
  "Cal State Fullerton",
  "M.S. Software Engineering",
];

/** Proof items that link to the project behind the claim (none today). */
const PROOF_LINKS: Record<string, string> = {};

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="px-gutter pt-12 pb-6 text-center sm:pt-16"
    >
      <p className="micro-label text-balance text-muted-foreground">
        <span
          aria-hidden="true"
          data-dot
          className="accent-glow mr-2 inline-block size-2 rounded-full bg-primary align-middle"
        />
        <span className="whitespace-nowrap">Open to work ·</span>{" "}
        <span className="whitespace-nowrap">AI / Software Engineer</span>
      </p>

      <h1
        id="hero-title"
        className="mt-5 text-hero-xl font-bold tracking-tight text-balance"
      >
        I&apos;m Kyle Whynott, an AI / software engineer.
      </h1>

      <p className="mx-auto mt-4 max-w-xl text-body-fluid text-muted-foreground">
        I build systems that put AI to work on real problems, then ship and
        maintain them. Most recently: document pipelines for 50+ clients.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        {/* The nav's Contact pill is the one bright element on this screen,
            so the hero's solid primary is the work (critique F14). */}
        <Link
          href="#work"
          className={cn(
            buttonVariants({ variant: "solid" }),
            "h-11 px-5 text-sm",
          )}
        >
          See my work
        </Link>
        <Link
          href="/contact"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-11 px-5 text-sm",
          )}
        >
          Get in touch →
        </Link>
      </div>

      <p className="mx-auto mt-8 max-w-5xl text-body-sm text-balance text-foreground">
        {HERO_PROOF.map((item, i) => (
          <span key={item}>
            {i > 0 && " "}
            {/* The separator ends a line rather than starting one. */}
            <span data-proof-item className="whitespace-nowrap">
              {PROOF_LINKS[item] ? (
                <Link href={PROOF_LINKS[item]} className="link">
                  {item}
                </Link>
              ) : (
                item
              )}
              {i < HERO_PROOF.length - 1 && " ·"}
            </span>
          </span>
        ))}
      </p>

      <ThreeEras />
    </section>
  );
}
