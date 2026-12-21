import { Megaphone, MessagesSquare, Workflow, ArrowUpRight } from "lucide-react";
import { PILLARS } from "@/lib/content";
import { openAiraContext } from "@/lib/site-events";

const ICONS = { attract: Megaphone, engage: MessagesSquare, automate: Workflow };

export const Services = () => (
  <section id="services" className="bg-slate-50 py-24 lg:py-32" data-testid="services-section">
    <div className="mx-auto max-w-7xl px-5 sm:px-8">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="eyebrow">Services</p>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-ink sm:text-4xl">Three pillars. One growth system.</h2>
        </div>
        <p className="text-base leading-relaxed text-slate-600 md:text-lg lg:col-span-6 lg:col-start-7 lg:pt-10">
          Every engagement maps to how your customers actually move: they discover you, they reach out, and your team follows through.
          We build for each step — and connect them.
        </p>
      </div>
      <div className="mt-16 grid gap-5 lg:grid-cols-3">
        {PILLARS.map((p) => {
          const Icon = ICONS[p.key];
          return (
            <article key={p.key} data-testid={`pillar-card-${p.key}`}
              className="lift group flex flex-col rounded-2xl border border-slate-200 bg-white p-7 hover:border-aqua/60">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs tracking-widest text-ink">{p.tag}</span>
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-ink text-aqua"><Icon className="h-5 w-5" /></span>
              </div>
              <h3 className="mt-8 text-2xl font-semibold tracking-tight text-ink">{p.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{p.copy}</p>
              <ul className="mt-7 space-y-2.5 border-t border-slate-100 pt-6">
                {p.items.map((it) => (
                  <li key={it} className="flex items-start gap-2.5 text-sm text-ink">
                    <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-aqua" />{it}
                  </li>
                ))}
              </ul>
              <button onClick={() => openAiraContext({ topic: p.title, message: `I'd like to explore ${p.title}. What would you recommend for my business?` })} className="mt-6 min-h-11 text-left text-sm font-semibold text-ink">Ask Aira about this →</button>
            </article>
          );
        })}
      </div>
    </div>
  </section>
);
