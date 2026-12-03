"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Wraps the three-eras band with a Pause/Play control (WCAG 2.2.2: motion
 * that runs longer than 5 seconds needs a way to stop it). The band also
 * pauses while it is scrolled out of view. Under prefers-reduced-motion
 * nothing animates, so the control is hidden.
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

  return (
    <div
      ref={ref}
      data-motion
      data-paused={paused ? "" : undefined}
      data-offscreen={offscreen ? "" : undefined}
      className="mx-auto flex w-full max-w-[56rem] flex-col"
    >
      {children}
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        className="micro-label -mt-1 inline-flex min-h-11 items-center self-end rounded-full px-3 text-muted-foreground transition-colors hover:text-foreground motion-reduce:hidden"
      >
        {paused ? "Play animation" : "Pause animation"}
      </button>
    </div>
  );
}
