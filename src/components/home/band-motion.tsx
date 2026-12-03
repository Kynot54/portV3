"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";

/**
 * Wraps the three-eras band with its era labels and a Pause/Play control
 * (WCAG 2.2.2: motion longer than 5 seconds needs a way to stop it). The
 * band also pauses while scrolled out of view. Under prefers-reduced-motion
 * nothing animates, so the control is hidden. Phones don't show the band:
 * at that size it reads as noise (DESIGN.md, Three Eras).
 */
export function BandMotion({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [offscreen, setOffscreen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) =>
      setOffscreen(!e.isIntersecting),
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const Icon = paused ? Play : Pause;
  return (
    <div
      ref={ref}
      data-motion
      data-paused={paused ? "" : undefined}
      data-offscreen={offscreen ? "" : undefined}
      className="relative mx-auto hidden w-full max-w-[56rem] flex-col sm:flex"
    >
      {children}
      <div
        data-era-labels
        aria-hidden="true"
        className="micro-label relative mt-2 h-4 text-muted-foreground"
      >
        <span className="absolute left-[21.7%] -translate-x-1/2">Analog</span>
        <span className="absolute left-[52.5%] -translate-x-1/2">Digital</span>
        <span className="absolute left-[80%] -translate-x-1/2">AI</span>
      </div>
      <button
        type="button"
        aria-label={paused ? "Play animation" : "Pause animation"}
        onClick={() => setPaused((p) => !p)}
        className="micro-label absolute top-10 left-[6%] inline-flex min-h-11 items-center gap-1.5 rounded-full border bg-background/80 px-3 text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground motion-reduce:hidden"
      >
        <Icon aria-hidden="true" className="size-3" />
        {paused ? "Play" : "Pause"}
      </button>
    </div>
  );
}
