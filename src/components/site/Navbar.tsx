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
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8 lg:h-20">
        <a href="#home" data-testid="nav-logo-link"><Logo /></a>
        <nav className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} data-testid={`nav-link-${l.href.slice(1)}`}
              className="text-sm font-medium text-slate-300 transition-colors duration-200 hover:text-aqua">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-3 md:flex">
            <SocialLinks prefix="nav" small />
            <span className="h-6 w-px bg-white/15" />
          </div>
          <button onClick={talk} data-testid="nav-talk-to-aira-btn"
            className="hidden items-center gap-2 rounded-full bg-aqua px-5 py-2.5 text-sm font-semibold text-ink transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 sm:inline-flex">
            <MessageCircle className="h-4 w-4" /> Ask Aira
          </button>
          <button onClick={() => setOpen((v) => !v)} aria-label="Toggle menu" data-testid="mobile-nav-toggle"
            className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white lg:hidden">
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
          <div className="mt-5 flex items-center justify-between md:hidden">
            <span className="font-mono text-[11px] uppercase tracking-widest text-slate-400">Follow us</span>
            <SocialLinks prefix="mobile-nav" />
          </div>
        </div>
      )}
    </header>
  );
};
