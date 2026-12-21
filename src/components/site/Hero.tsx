import { ArrowRight, MessageCircle } from "lucide-react";
import { openAira } from "@/lib/site-events";
import { HeroVisual } from "./HeroVisual";

export const Hero = () => (
  <section id="home" className="grain relative overflow-hidden bg-ink pt-28 text-white lg:pt-36" data-testid="hero-section">
    <div className="grid-lines pointer-events-none absolute inset-0" />
    <div className="relative mx-auto grid max-w-7xl gap-14 px-5 pb-20 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:pb-28">
      <div className="lg:col-span-7">
        <p className="eyebrow reveal">AI-first digital agency · Bengaluru</p>
        <h1 className="reveal d1 mt-6 text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl" data-testid="hero-headline">
          Build Smarter.<br />Convert Faster.<br />
          <span className="text-aqua">Scale Effortlessly.</span>
        </h1>
        <p className="reveal d2 mt-7 max-w-xl text-base leading-relaxed text-slate-300 md:text-lg" data-testid="hero-subheadline">
          Zylo AI Lab combines custom web and mobile apps, AI-powered chat and voice agents, AI creatives, and intelligent
          automation to turn your online reach into measurable business growth.
        </p>
        <div className="reveal d3 mt-10 flex flex-col gap-3 sm:flex-row">
          <a href="#services" data-testid="hero-explore-solutions-btn"
            className="group inline-flex items-center justify-center gap-2 rounded-full bg-aqua px-7 py-3.5 font-semibold text-ink transition-transform duration-200 hover:-translate-y-0.5">
            Explore Our Solutions <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </a>
          <button onClick={openAira} data-testid="hero-talk-to-aira-btn"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 px-7 py-3.5 font-semibold text-white transition-colors duration-200 hover:border-aqua hover:text-aqua">
            <MessageCircle className="h-4 w-4" /> Ask Aira
          </button>
        </div>
        <a href="#audit" data-testid="hero-free-audit-link" className="reveal d4 group mt-6 inline-flex items-center gap-2 text-sm text-slate-300 transition-colors duration-200 hover:text-aqua">
          <span className="rounded-full bg-aqua/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-aqua">Free</span>
          Get a free AI growth audit for your business <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
        </a>
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-aqua"><a href="#voice-demo" className="inline-flex min-h-11 items-center gap-2">Hear a voice agent demo <ArrowRight className="h-4 w-4" /></a><a href="#diagnostic" className="inline-flex min-h-11 items-center gap-2">Try the instant diagnostic <ArrowRight className="h-4 w-4" /></a></div>
        <div className="reveal d4 mt-14 flex flex-wrap gap-x-8 gap-y-3 font-mono text-xs uppercase tracking-widest text-slate-400">
          <span>Web & Mobile Apps</span><span>Chat & Voice Agents</span><span>AI Creatives</span><span>Automation</span>
        </div>
      </div>
      <div className="reveal d3 lg:col-span-5">
        <HeroVisual />
      </div>
    </div>
  </section>
);
