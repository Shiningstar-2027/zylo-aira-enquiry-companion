import { ArrowRight, Globe, MessageCircle, Instagram, Phone } from "lucide-react";
import { openAiraContext } from "@/lib/site-events";

const StudioVisual = () => (
  <div className="flex items-end gap-3">
    <div className="space-y-1.5">
      <p className="font-mono text-[10px] text-slate-500">BRAND KIT</p>
      <div className="flex gap-1"><span className="h-5 w-5 rounded bg-aqua" /><span className="h-5 w-5 rounded bg-white" /><span className="h-5 w-5 rounded border border-white/20 bg-ink" /></div>
    </div>
    <ArrowRight className="mb-1 h-4 w-4 text-slate-500" />
    <div className="flex items-end gap-1.5">
      <span className="h-12 w-12 rounded-md border border-aqua/40 bg-aqua/15" />
      <span className="h-16 w-9 rounded-md border border-aqua/40 bg-aqua/25" />
      <span className="h-9 w-16 rounded-md border border-aqua/40 bg-aqua/10" />
    </div>
  </div>
);

const EngageVisual = () => (
  <div className="space-y-3">
    <div className="flex gap-2">
      {[Globe, MessageCircle, Instagram, Phone].map((I, i) => (
        <span key={i} className="grid h-8 w-8 place-items-center rounded-full border border-white/15 text-aqua"><I className="h-3.5 w-3.5" /></span>
      ))}
    </div>
    <p className="w-fit rounded-xl rounded-bl-sm bg-aqua px-3 py-1.5 text-xs text-ink">Hi! How can I help you today?</p>
  </div>
);

const FlowVisual = () => (
  <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-300">
    {["New lead", "CRM sync", "Follow-up", "Report"].map((s, i) => (
      <div key={s} className="flex items-center gap-1.5">
        <span className={`rounded-md border px-2 py-1.5 ${i === 0 ? "border-aqua text-aqua" : "border-white/15"}`}>{s}</span>
        {i < 3 && <span className="h-px w-2 bg-aqua/60" />}
      </div>
    ))}
  </div>
);

const PRODUCTS = [
  { id: "studio", name: "Zylo Studio", problem: "Creatives take days and drift off-brand.", copy: "AI-powered social media ad image and promotional video generator tailored to brand kits.", cta: "Explore AI Creative Solutions", service: "AI Creatives", Visual: StudioVisual },
  { id: "engage", name: "Zylo Engage", problem: "Enquiries go unanswered after hours.", copy: "No-code AI chatbots and AI voice receptionists for websites, mobile apps, WhatsApp, and Instagram.", cta: "Explore AI Agents", service: "AI Chatbot", Visual: EngageVisual },
  { id: "flow", name: "Zylo Flow", problem: "Follow-ups and reports eat your team's week.", copy: "AI workflow automation templates for lead follow-ups, CRM synchronization, reporting, and repetitive business tasks.", cta: "Explore Automation", service: "Workflow Automation", Visual: FlowVisual },
];

export const Products = () => (
  <section className="grain relative bg-ink py-24 text-white lg:py-32" data-testid="products-section">
    <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
      <p className="eyebrow">Zylo Products</p>
      <h2 className="mt-4 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">Plug-and-play AI, ready to deploy for your business.</h2>
      <div className="mt-16 grid grid-cols-1 gap-5 md:grid-cols-3">
        {PRODUCTS.map(({ id, name, problem, copy, cta, service, Visual }) => (
          <article key={id} data-testid={`product-card-${id}`}
            className="lift flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-7 hover:border-aqua/50">
            <div className="flex min-h-[96px] items-center overflow-hidden rounded-xl border border-white/10 bg-ink p-4"><Visual /></div>
            <h3 className="mt-7 text-xl font-semibold">{name}</h3>
            <p className="mt-3 text-sm text-slate-400"><span className="font-mono text-[11px] uppercase tracking-widest text-slate-500">Problem · </span>{problem}</p>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-200"><span className="font-mono text-[11px] uppercase tracking-widest text-aqua">Solution · </span>{copy}</p>
            <button onClick={() => openAiraContext({ topic: name, message: `I'm interested in ${name}, especially ${service}. How could it help my business?` })} data-testid={`product-cta-${id}`}
              className="group mt-7 inline-flex items-center gap-2 text-sm font-semibold text-aqua">
              {cta} <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </article>
        ))}
      </div>
    </div>
  </section>
);
