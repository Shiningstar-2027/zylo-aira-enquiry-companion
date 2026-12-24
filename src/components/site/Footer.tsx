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
        {NAV_LINKS.map((l) => <Link key={l.href} to="/" hash={l.href.slice(1)} className="transition-colors duration-200 hover:text-aqua">{l.label}</Link>)}
      </nav>
      <div className="flex flex-col gap-3 text-xs">
        <nav aria-label="Footer legal links" className="flex flex-wrap gap-x-5">
          <Link to="/privacy-policy" className="inline-flex min-h-11 items-center transition-colors duration-200 hover:text-aqua">Privacy Policy</Link>
          <Link to="/terms-and-conditions" className="inline-flex min-h-11 items-center transition-colors duration-200 hover:text-aqua">Terms &amp; Conditions</Link>
          <a href="/sitemap.xml" className="inline-flex min-h-11 items-center transition-colors duration-200 hover:text-aqua">Sitemap</a>
        </nav>
        <div className="flex flex-wrap items-center gap-5">
        <span>© {new Date().getFullYear()} Zylo AI Lab · Bengaluru</span>
        <Link to="/admin" data-testid="footer-owner-login-link" className="rounded-full border border-white/15 px-3 py-1 transition-colors duration-200 hover:border-aqua hover:text-aqua">Owner Login</Link>
        </div>
      </div>
    </div>
  </footer>
);
