import Image from "next/image";

export const ABOUT_TEXT =
  "I grew up with analog, came of age with digital, and adapted and evolved with AI. I've lived with all three, so I can explain each one plainly and connect them. I designed and taught a machine learning course to 40+ students at Cal State Fullerton, and I've taught C++ from object-oriented design up to data structures.";

// The teaching sentence is proof, so it reads in the text colour
// (DESIGN.md, The Proof Reads Loudest Rule).
const PROOF_START = ABOUT_TEXT.indexOf("I designed and taught");

export function About() {
  return (
    <section
      aria-labelledby="about-title"
      className="mx-auto w-full max-w-5xl px-gutter pb-section"
    >
      <h2 id="about-title" className="text-h2 font-bold tracking-tight">
        About
      </h2>
      <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-8">
        {/* Background removed; the muted tile backs it in both themes. Fluid
            128-200px; the cap keeps the 403px source sharp at 2x. */}
        <Image
          src="/images/headshot.png"
          width={403}
          height={403}
          alt="Kyle Whynott"
          sizes="(min-width: 1360px) 200px, (min-width: 640px) calc(4rem + 10vw), 128px"
          className="size-[clamp(8rem,4rem+10vw,12.5rem)] shrink-0 rounded-2xl border bg-muted"
        />
        <p className="max-w-2xl text-body-fluid text-muted-foreground">
          {ABOUT_TEXT.slice(0, PROOF_START)}
          <span className="font-medium text-foreground">
            {ABOUT_TEXT.slice(PROOF_START)}
          </span>
        </p>
      </div>
    </section>
  );
}
