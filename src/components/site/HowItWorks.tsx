import { STEPS } from "@/lib/content";

export const HowItWorks = () => (
  <section id="how" className="bg-white py-24 lg:py-32" data-testid="how-section">
    <div className="mx-auto max-w-7xl px-5 sm:px-8">
      <p className="eyebrow">How Zylo Works</p>
      <h2 className="mt-4 max-w-xl text-3xl font-bold tracking-tight text-ink sm:text-4xl">A clear path from challenge to growth.</h2>
      <ol className="mt-16 grid gap-0 border-t border-slate-200 md:grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={s.n} data-testid={`how-step-${s.title.toLowerCase()}`}
            className={`group relative py-10 md:px-8 md:first:pl-0 ${i > 0 ? "border-t border-slate-200 md:border-l md:border-t-0" : ""}`}>
            <span className="absolute -top-px left-0 h-0.5 w-0 bg-aqua transition-[width] duration-500 group-hover:w-24 md:left-8 md:group-first:left-0" />
            <span className="font-mono text-sm text-aqua">{s.n}</span>
            <h3 className="mt-6 text-3xl font-semibold tracking-tight text-ink">{s.title}</h3>
            <p className="mt-3 max-w-xs text-slate-600">{s.copy}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>
);
