import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";
import { Footer } from "./Footer";

export function LegalPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-ink text-white">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <Link to="/" aria-label="Zylo AI Lab home"><Logo compact /></Link>
          <Link to="/" className="inline-flex min-h-11 items-center rounded-full border border-white/20 px-5 text-sm transition-colors hover:border-aqua hover:text-aqua">Back to home</Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
        <p className="eyebrow">Legal &amp; transparency</p>
        <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">{title}</h1>
        <p className="mt-5 text-sm text-slate-400">Last updated: 24 December 2026</p>
        <p className="mt-6 text-lg leading-relaxed text-slate-300">{intro}</p>
        <div className="mt-12 space-y-10 text-sm leading-7 text-slate-300 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-white [&_p+p]:mt-3 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_a]:text-aqua [&_a]:underline [&_a]:underline-offset-4">{children}</div>
        <nav aria-label="Legal pages" className="mt-12 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/10 pt-6 text-sm">
          <Link to="/privacy-policy" className="inline-flex min-h-11 items-center text-aqua underline underline-offset-4">Privacy Policy</Link>
          <Link to="/terms-and-conditions" className="inline-flex min-h-11 items-center text-aqua underline underline-offset-4">Terms &amp; Conditions</Link>
        </nav>
      </main>
      <Footer />
    </div>
  );
}