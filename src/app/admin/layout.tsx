import type { Metadata } from "next";
import type { ReactNode } from "react";

// Never indexed, never in the nav or sitemap (design doc, Anti-goals).
export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <section className="mx-auto w-full max-w-3xl px-gutter py-section">
      {children}
    </section>
  );
}
