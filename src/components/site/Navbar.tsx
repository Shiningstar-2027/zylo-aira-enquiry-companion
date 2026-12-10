import { useState } from "react";
import { Menu, X, MessageCircle } from "lucide-react";
import { NAV_LINKS } from "@/lib/content";
import { openAira } from "@/lib/site-events";
import { Logo } from "./Logo";
import { SocialLinks } from "./SocialLinks";

export const Navbar = () => {
  const [open, setOpen] = useState(false);
  const talk = () => { setOpen(false); openAira(); };

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-ink/85 backdrop-blur-xl" data-testid="site-navbar">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-8 lg:h-20">
        <a href="#home" data-testid="nav-logo-link" className="shrink-0"><Logo compact /></a>
        <nav className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} data-testid={`nav-link-${l.href.slice(1)}`}
              className="text-sm font-medium text-slate-300 transition-colors duration-200 hover:text-aqua">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <SocialLinks prefix="nav" small />
          <span className="hidden h-6 w-px bg-white/15 md:block" />
          <button onClick={talk} aria-label="Ask Aira" data-testid="nav-talk-to-aira-btn"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-full bg-aqua text-sm font-semibold text-ink transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 sm:h-auto sm:w-auto sm:px-5 sm:py-2.5">
            <MessageCircle className="h-4 w-4" /> <span className="hidden sm:inline">Ask Aira</span>
          </button>
          <button onClick={() => setOpen((v) => !v)} aria-label="Toggle menu" data-testid="mobile-nav-toggle"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/15 text-white sm:h-10 sm:w-10 lg:hidden">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="border-t border-white/10 bg-ink px-5 pb-6 pt-2 lg:hidden" data-testid="mobile-nav-menu">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} data-testid={`mobile-nav-link-${l.href.slice(1)}`}
              className="block border-b border-white/5 py-3.5 font-display text-lg text-white">
              {l.label}
            </a>
          ))}
          <button onClick={talk} data-testid="mobile-nav-talk-to-aira-btn"
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-aqua py-3 font-semibold text-ink">
            <MessageCircle className="h-4 w-4" /> Ask Aira
          </button>
        </div>
      )}
    </header>
  );
};
