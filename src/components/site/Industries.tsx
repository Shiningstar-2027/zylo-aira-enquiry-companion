import { INDUSTRIES } from "@/lib/content";
import { openAiraContext } from "@/lib/site-events";

export const Industries = () => (
  <section className="bg-slate-50 py-24 lg:py-32" data-testid="industries-section">
    <div className="mx-auto max-w-7xl px-5 sm:px-8">
      <p className="eyebrow">Industries</p>
      <h2 className="mt-4 max-w-xl text-3xl font-bold tracking-tight text-ink sm:text-4xl">Built for businesses where every enquiry counts.</h2>
      <div className="mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-cols-4">
        {INDUSTRIES.map(({ icon: Icon, name, copy }, i) => (
          <div key={name} className="group bg-white p-7 transition-colors duration-200 hover:bg-ink" data-testid={`industry-card-${i}`}>
            <Icon className="h-6 w-6 text-aqua" />
            <h3 className="mt-6 text-lg font-semibold text-ink transition-colors duration-200 group-hover:text-white">{name}</h3>
            <p className="mt-2 text-sm text-slate-600 transition-colors duration-200 group-hover:text-slate-300">{copy}</p>
            <button onClick={() => openAiraContext({ topic: name, message: `I run a business in ${name}. How could AI help us capture enquiries and save time?` })} className="mt-5 min-h-11 text-sm font-semibold text-ink group-hover:text-aqua">Explore with Aira →</button>
          </div>
        ))}
      </div>
    </div>
  </section>
);
