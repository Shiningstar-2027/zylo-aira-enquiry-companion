import { Link } from "@tanstack/react-router";
import { NAV_LINKS } from "@/lib/content";
import { Logo } from "./Logo";
import { SocialLinks } from "./SocialLinks";

export const Footer = () => (
  <footer className="border-t border-white/10 bg-ink pb-28 pt-12 text-slate-400 sm:py-12" data-testid="site-footer">
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 sm:px-8 md:flex-row md:items-center md:justify-between">
      <div>
        <Logo />
        <p className="mt-3 text-sm">Build Smarter. Convert Faster. Scale Effortlessly.</p>
        <div className="mt-4"><SocialLinks prefix="footer" /></div>
      </div>
      <nav className="flex flex-wrap gap-6 text-sm">
        {NAV_LINKS.map((l) => <a key={l.href} href={l.href} className="transition-colors duration-200 hover:text-aqua">{l.label}</a>)}
      </nav>
      <div className="flex items-center gap-5 text-xs">
        <span>© {new Date().getFullYear()} Zylo AI Lab · Bengaluru</span>
        <Link to="/admin" data-testid="footer-owner-login-link" className="rounded-full border border-white/15 px-3 py-1 transition-colors duration-200 hover:border-aqua hover:text-aqua">Owner Login</Link>
      </div>
    </div>
  </footer>
);
