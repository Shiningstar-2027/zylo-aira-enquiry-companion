import { Megaphone, MessagesSquare, Workflow } from "lucide-react";
import heroImage from "@/assets/hero-services.jpeg.asset.json";


const CHIPS = [
  { icon: Megaphone, title: "Attract", sub: "Websites · Apps · AI Creatives", pos: "left-3 top-3 sm:left-4 sm:top-4" },
  { icon: MessagesSquare, title: "Engage", sub: "Chat · Voice · WhatsApp Agents", pos: "right-3 top-1/2 -translate-y-1/2 sm:right-4" },
  { icon: Workflow, title: "Automate", sub: "Workflows · CRM · Follow-Ups", pos: "bottom-3 left-3 sm:bottom-4 sm:left-4" },
];

export const HeroVisual = () => (
  <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-ink" data-testid="hero-services-visual">
    <img src={heroImage.url} width={1024} height={1024} fetchPriority="high" decoding="async" alt="Zylo AI Lab services: websites, mobile apps, AI chat and voice agents, AI creatives and workflow automation connected to an AI core"
      className="aspect-square w-full object-cover" />
    {CHIPS.map(({ icon: Icon, title, sub, pos }) => (
      <div key={title} className={`absolute ${pos} flex items-center gap-2.5 rounded-xl border border-white/15 bg-ink/75 px-3 py-2 backdrop-blur-md`}
        data-testid={`hero-visual-chip-${title.toLowerCase()}`}>
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-aqua text-ink"><Icon className="h-4 w-4" /></span>
        <span className="leading-tight">
          <span className="block font-display text-sm font-semibold text-white">{title}</span>
          <span className="hidden font-mono text-[10px] text-slate-300 sm:block">{sub}</span>
        </span>
      </div>
    ))}
  </div>
);
