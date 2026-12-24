import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2, Search, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { errMsg } from "@/lib/site-events";
import { submitAuditRequest } from "@/lib/leads.functions";
import { auditSchema } from "@/lib/lead-validation";
import { INDUSTRY_OPTIONS } from "@/lib/content";
import { ZSelect } from "./ZSelect";
import { FormConsent } from "./FormConsent";

const GOALS = ["Attract more customers", "Convert more enquiries", "Automate repetitive work", "Not sure yet — advise me"];
const EMPTY = { name: "", business_name: "", email: "", phone: "", industry: "", website: "", goal: "", diagnostic: "" };
const field = "w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-hidden transition-colors duration-200 focus:border-aqua";
const INCLUDES = [
  "A review of your website, social and enquiry channels",
  "Where leads are being missed or slowed down",
  "2–3 practical AI quick wins across Attract, Engage and Automate",
  "A short written summary from the Zylo team",
];

export const AuditOffer = () => {
  const [form, setForm] = useState(EMPTY);
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const send = useServerFn(submitAuditRequest);
  const set = (k: keyof typeof EMPTY) => (e: ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const pick = (k: keyof typeof EMPTY) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    const handle = (event: Event) => {
      if (!(event instanceof CustomEvent) || !event.detail) return;
      const details = event.detail;
      if (typeof details.industry !== "string" || typeof details.goal !== "string" || typeof details.diagnostic !== "string") return;
      setForm((f) => ({ ...f, industry: details.industry, goal: details.goal, diagnostic: details.diagnostic.slice(0, 1200) }));
      setState("idle");
    };
    window.addEventListener("prefill-audit", handle);
    return () => window.removeEventListener("prefill-audit", handle);
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.goal) { toast.error("Please choose your main goal."); return; }
    const validated = auditSchema.safeParse(form);
    if (!validated.success) { toast.error(validated.error.issues[0]?.message ?? "Please complete the required fields."); return; }
    setState("loading");
    try { await send({ data: validated.data }); setState("done"); setForm(EMPTY); }
    catch (err) { setState("idle"); toast.error(errMsg(err)); }
  };

  return (
    <section id="audit" className="grain relative bg-ink py-24 text-white lg:py-32" data-testid="audit-section">
      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <span className="inline-flex items-center gap-2 rounded-full border border-aqua/50 bg-aqua/10 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-aqua">
            <Search className="h-3.5 w-3.5" /> Free · No obligation
          </span>
          <h2 className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl">Get a free AI growth audit.</h2>
          <p className="mt-5 text-slate-300">Tell us where your business is today. We'll look at how customers find you, how enquiries are handled, and where AI can realistically help.</p>
          <ul className="mt-8 space-y-3">
            {INCLUDES.map((t) => (
              <li key={t} className="flex items-start gap-3 text-sm text-slate-200"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-aqua" />{t}</li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-7">
          {state === "done" ? (
            <div className="flex h-full flex-col justify-center rounded-2xl border border-aqua/40 bg-white/[0.03] p-10" data-testid="audit-success">
              <CheckCircle2 className="h-10 w-10 text-aqua" />
              <h3 className="mt-6 text-2xl font-semibold">Audit request received.</h3>
              <p className="mt-3 text-slate-300">The Zylo team will review your business and reach out to share your free AI growth audit.</p>
              <button onClick={() => setState("idle")} data-testid="audit-new-request-btn" className="mt-8 w-fit rounded-full border border-white/20 px-6 py-2.5 text-sm font-semibold hover:border-aqua">Request another audit</button>
            </div>
          ) : (
            <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-aqua/30 bg-white/[0.03] p-6 sm:grid-cols-2 sm:p-8" data-testid="audit-form">
              {form.diagnostic && <div className="rounded-xl border border-aqua/30 bg-aqua/10 p-4 text-sm sm:col-span-2"><p>Your diagnostic estimate will accompany this request.</p><details className="mt-2 text-xs text-slate-300"><summary className="cursor-pointer py-2">Review included estimate</summary><p>{form.diagnostic}</p></details><button type="button" onClick={() => setForm((f) => ({ ...f, diagnostic: "" }))} className="min-h-11 text-xs font-semibold text-aqua">Remove estimate</button></div>}
              <input required value={form.name} onChange={set("name")} className={field} placeholder="Your name *" data-testid="audit-name-input" />
              <input required maxLength={160} value={form.business_name} onChange={set("business_name")} className={field} placeholder="Business name *" data-testid="audit-business-input" />
              <input required maxLength={200} type="email" value={form.email} onChange={set("email")} className={field} placeholder="Email *" data-testid="audit-email-input" />
              <input required type="tel" maxLength={40} value={form.phone} onChange={set("phone")} className={field} placeholder="Phone / WhatsApp *" data-testid="audit-phone-input" />
              <ZSelect value={form.industry} onChange={pick("industry")} options={INDUSTRY_OPTIONS} placeholder="Industry" testid="audit-industry-select" />
              <ZSelect value={form.goal} onChange={pick("goal")} options={GOALS} placeholder="Main goal *" testid="audit-goal-select" />
              <input value={form.website} onChange={set("website")} className={`${field} sm:col-span-2`} placeholder="Website or Instagram (optional)" data-testid="audit-website-input" />
              <FormConsent dark />
              <button disabled={state === "loading"} data-testid="audit-submit-btn"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-aqua px-7 py-3.5 font-semibold text-ink transition-transform duration-200 hover:-translate-y-0.5 disabled:opacity-60 sm:col-span-2 sm:w-fit">
                {state === "loading" ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Request My Free Audit <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
