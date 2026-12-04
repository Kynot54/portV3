import Link from "next/link";
import { ThreeEras } from "@/components/home/three-eras";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const HERO_PROOF = [
  "Taught ML at Cal State Fullerton",
  "AI pipelines for 50+ clients",
  "M.S. Software Engineering",
];

/** Proof items that link to the project behind the claim. */
const PROOF_LINKS: Record<string, string> = {
  "AI pipelines for 50+ clients": "/work/working-entrepreneurs",
};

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
        I understand AI systems end to end. I fit them into how a business
        actually works. I design the system first, then build the automations
        and software around it.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/contact"
          className={cn(
            buttonVariants({ variant: "solid" }),
            "h-11 px-5 text-sm",
          )}
        >
          Get in touch →
        </Link>
        <Link
          href="#work"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-11 px-5 text-sm",
          )}
        >
          See my work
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
