import { useState, type FormEvent } from "react";
import { ArrowRight, Calculator, Clock3, Users, IndianRupee } from "lucide-react";
import { INDUSTRY_OPTIONS } from "@/lib/content";
import { BOTTLENECKS, DIAGNOSTIC_DEFAULTS, diagnosticAuditHandoff, diagnosticRecommendation, estimateDiagnostic, type DiagnosticInput } from "@/lib/diagnostic";
import { openAiraContext, prefillAudit } from "@/lib/site-events";
import { ZSelect } from "./ZSelect";

const money = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
const FIELDS: { key: keyof DiagnosticInput; label: string; max: number }[] = [
  { key: "enquiries", label: "Monthly enquiries", max: 100000 },
  { key: "minutes", label: "Minutes spent per enquiry", max: 60 },
  { key: "automationPercent", label: "Work you expect to automate (%)", max: 100 },
  { key: "missedPercent", label: "Enquiries currently missed (%)", max: 100 },
  { key: "recoveryPercent", label: "Missed enquiries you expect to recover (%)", max: 100 },
  { key: "hourlyCost", label: "Team cost per hour (₹)", max: 100000 },
  { key: "monthlyFee", label: "Estimated monthly automation cost (₹)", max: 10000000 },
];

export const Diagnostic = () => {
  const [industry, setIndustry] = useState("");
  const [bottleneck, setBottleneck] = useState("");
  const [values, setValues] = useState<DiagnosticInput>(DIAGNOSTIC_DEFAULTS);
  const [shown, setShown] = useState(false);
  const [error, setError] = useState("");
  const result = estimateDiagnostic(values);
  const calculate = (e: FormEvent) => {
    e.preventDefault();
    if (!industry || !bottleneck) { setError("Please choose your industry and main bottleneck."); return; }
    setError(""); setShown(true);
  };
  const handoff = () => prefillAudit(diagnosticAuditHandoff(industry, bottleneck, values));
  return (
    <section id="diagnostic" className="bg-slate-50 py-24 text-ink lg:py-32" data-testid="diagnostic-section">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <p className="eyebrow">Your opportunity, made tangible</p>
        <h2 className="mt-4 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">What could AI free up for your business?</h2>
        <p className="mt-5 max-w-2xl text-slate-600">Try this instant, rules-based diagnostic. No sign-up, no waiting. Adjust the example assumptions to reflect your business.</p>
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <form onSubmit={calculate} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8" aria-label="AI opportunity diagnostic">
            <div className="space-y-3"><p className="font-mono text-xs text-slate-500">01 / YOUR INDUSTRY</p><ZSelect theme="light" value={industry} onChange={(v) => { setIndustry(v); setShown(false); }} options={INDUSTRY_OPTIONS} placeholder="Choose your industry" testid="diagnostic-industry" /></div>
            <div className="space-y-3"><p className="font-mono text-xs text-slate-500">02 / YOUR BOTTLENECK</p><ZSelect theme="light" value={bottleneck} onChange={(v) => { setBottleneck(v); setShown(false); }} options={BOTTLENECKS} placeholder="Choose your main bottleneck" testid="diagnostic-bottleneck" /></div>
            <fieldset><legend className="mb-4 font-mono text-xs text-slate-500">03 / EDIT THE ASSUMPTIONS</legend>
              <div className="grid gap-4 sm:grid-cols-2">{FIELDS.map(({ key, label, max }) => (
                <label key={key} className="block text-sm text-slate-600">{label}<input type="number" min={0} max={max} step="any" required value={values[key]} onChange={(e) => setValues((v) => ({ ...v, [key]: Number(e.target.value) }))} className="mt-2 min-h-11 w-full rounded-lg border border-slate-200 px-3 py-2 text-base text-ink outline-hidden focus:border-aqua" /></label>
              ))}</div>
            </fieldset>
            <p className="text-xs leading-relaxed text-slate-500">These are editable example inputs, not industry benchmarks or a Zylo price quote. Leave automation cost at zero to hide ROI.</p>
            {error && <p role="alert" className="text-sm text-ink">{error}</p>}
            <button type="submit" className="flex min-h-11 items-center justify-center gap-2 rounded-full bg-aqua px-6 py-3 font-semibold"><Calculator className="h-4 w-4" /> Show my estimate</button>
          </form>
          <div className="flex flex-col justify-center rounded-2xl border border-aqua/25 bg-ink p-6 text-white sm:p-8" aria-live="polite">
            {shown ? <>
              <p className="font-mono text-xs uppercase tracking-widest text-aqua">Illustrative monthly potential</p>
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {[{ Icon: Clock3, value: `${result.hours.toFixed(1)} h`, label: "Team capacity freed" }, { Icon: Users, value: `${Math.round(result.recovered)}`, label: "Missed enquiries recovered" }, { Icon: IndianRupee, value: money(result.capacityValue), label: "Freed capacity value" }].map(({ Icon, value, label }) => <div key={label} className="min-w-0 rounded-xl border border-white/10 p-4"><Icon className="h-5 w-5 text-aqua" /><p className="mt-3 break-words font-display text-2xl font-semibold">{value}</p><p className="mt-2 text-xs text-slate-300">{label}</p></div>)}
              </div>
              {result.roiPercent !== null && <p className="mt-5 text-sm text-slate-200">Illustrative net capacity value: {money(result.netValue)} / month · ROI: {result.roiPercent.toFixed(0)}%</p>}
              <h3 className="mt-7 text-lg font-semibold">A practical starting point</h3><p className="mt-3 text-sm leading-relaxed text-slate-300">{diagnosticRecommendation(bottleneck)}</p>
              <details className="mt-5 text-xs text-slate-300"><summary className="min-h-11 cursor-pointer py-3 text-aqua">How this is calculated</summary><p className="leading-relaxed">Hours = enquiries × minutes ÷ 60 × automation %. Recovered enquiries = enquiries × missed % × recovery %. Capacity value = hours × hourly team cost. ROI = (capacity value − monthly automation cost) ÷ monthly cost × 100. Enquiry recovery is separate and not counted as revenue.</p></details>
              <p className="mt-4 text-xs leading-relaxed text-slate-400">Not guaranteed savings or an AI assessment. Freed time isn't necessarily cash saved. Integration, setup, training and oversight costs aren't included.</p>
              <button onClick={handoff} className="mt-7 flex min-h-11 items-center justify-center gap-2 rounded-full bg-aqua px-6 py-3 font-semibold text-ink">Get my full roadmap <ArrowRight className="h-4 w-4" /></button>
              <button onClick={() => openAiraContext({ topic: `${industry} · diagnostic`, message: `I run a ${industry} business. My main bottleneck is ${bottleneck.toLowerCase()}. We receive about ${values.enquiries} enquiries per month. Which AI solution should I start with?` })} className="mt-3 min-h-11 text-sm font-semibold text-aqua">Discuss this with Aira</button>
            </> : <><Calculator className="h-9 w-9 text-aqua" /><h3 className="mt-6 text-2xl font-semibold">Three inputs. A clearer starting point.</h3><p className="mt-4 leading-relaxed text-slate-300">Choose your industry, identify your bottleneck, then adjust the numbers. Your estimate stays in your browser until you choose to send an audit request or message Aira.</p></>}
          </div>
        </div>
      </div>
    </section>
  );
};