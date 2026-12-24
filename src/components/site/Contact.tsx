import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2, MessageCircle, MapPin, Phone, Mail } from "lucide-react";
import { toast } from "sonner";
import { errMsg, openAira } from "@/lib/site-events";
import { submitEnquiry } from "@/lib/leads.functions";
import { enquirySchema } from "@/lib/lead-validation";
import { SERVICE_OPTIONS, INDUSTRY_OPTIONS } from "@/lib/content";
import { WHATSAPP_URL, WhatsAppIcon } from "./WhatsAppButton";
import { ZSelect } from "./ZSelect";
import { SocialLinks } from "./SocialLinks";
import { FormConsent } from "./FormConsent";

const EMPTY = { name: "", business_name: "", email: "", phone: "", industry: "", service: "", description: "" };
const field = "w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-hidden transition-colors duration-200 focus:border-aqua";

type Form = typeof EMPTY;

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="block">
    <span className="mb-2 block text-xs font-medium uppercase tracking-wider text-slate-400">{label}</span>
    {children}
  </label>
);

export const Contact = () => {
  const [form, setForm] = useState(EMPTY);
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const send = useServerFn(submitEnquiry);
  const set = (k: keyof Form) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  useEffect(() => {
    const h = (e: Event) => {
      const service = (e as CustomEvent<string>).detail;
      setForm((f) => ({ ...f, service }));
      setState("idle");
    };
    window.addEventListener("prefill-service", h);
    return () => window.removeEventListener("prefill-service", h);
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.service) { toast.error("Please select what you need."); return; }
    const validated = enquirySchema.safeParse(form);
    if (!validated.success) { toast.error(validated.error.issues[0]?.message ?? "Please complete the required fields."); return; }
    setState("loading");
    try {
      await send({ data: validated.data });
      setState("done");
      setForm(EMPTY);
    } catch (err) {
      setState("idle");
      toast.error(errMsg(err));
    }
  };

  return (
    <section id="contact" className="grain relative bg-ink py-24 text-white lg:py-32" data-testid="contact-section">
      <div className="relative mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="eyebrow">Contact</p>
          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Let's Build Something Intelligent.</h2>
          <p className="mt-6 text-slate-300">Tell us about your business and what you'd like to improve. Our team reviews every enquiry and follows up personally.</p>
          <ul className="mt-8 space-y-4 text-sm" data-testid="contact-details">
            <li className="flex items-start gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-aqua" /><span className="text-slate-200" data-testid="contact-address">46/5 10th Cross, Manjunatha Layout, Marathahalli, Bengaluru</span></li>
            <li className="flex items-center gap-3"><Phone className="h-4 w-4 shrink-0 text-aqua" /><a href="tel:+917411085246" className="text-slate-200 transition-colors duration-200 hover:text-aqua" data-testid="contact-phone-link">+91 74110 85246</a></li>
            <li className="flex items-center gap-3"><Mail className="h-4 w-4 shrink-0 text-aqua" /><a href="mailto:Info@Zyloailab.com" className="text-slate-200 transition-colors duration-200 hover:text-aqua" data-testid="contact-email-link">Info@Zyloailab.com</a></li>
          </ul>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" data-testid="contact-whatsapp-btn"
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-aqua/60 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-aqua/10">
            <WhatsAppIcon className="h-4 w-4 text-aqua" /> Chat on WhatsApp
          </a>
          <div className="mt-6 flex items-center gap-4">
            <span className="font-mono text-[11px] uppercase tracking-widest text-slate-400">Follow us</span>
            <SocialLinks prefix="contact" />
          </div>
          <div className="mt-10 rounded-2xl border border-aqua/30 bg-aqua/5 p-6">
            <p className="font-mono text-[11px] uppercase tracking-widest text-aqua">Experience AI in Action</p>
            <p className="mt-2 text-sm text-slate-300">Prefer a conversation? Aira can help you scope your needs in a few minutes.</p>
            <button onClick={openAira} data-testid="contact-talk-to-aira-btn" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-aqua">
              <MessageCircle className="h-4 w-4" /> Ask Aira
            </button>
          </div>
        </div>
        <div className="lg:col-span-7">
          {state === "done" ? (
            <div className="flex h-full flex-col items-start justify-center rounded-2xl border border-aqua/40 bg-white/[0.03] p-10" data-testid="contact-success">
              <CheckCircle2 className="h-10 w-10 text-aqua" />
              <h3 className="mt-6 text-2xl font-semibold">Enquiry received — thank you.</h3>
              <p className="mt-3 text-slate-300">The Zylo AI Lab team will review your requirements and get back to you shortly.</p>
              <button onClick={() => setState("idle")} data-testid="contact-new-enquiry-btn" className="mt-8 rounded-full border border-white/20 px-6 py-2.5 text-sm font-semibold transition-colors duration-200 hover:border-aqua">
                Submit another enquiry
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="grid gap-5 rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:grid-cols-2 sm:p-8" data-testid="contact-form">
              <Field label="Name *"><input required value={form.name} onChange={set("name")} className={field} placeholder="Your name" data-testid="contact-name-input" /></Field>
              <Field label="Business Name *"><input required maxLength={160} value={form.business_name} onChange={set("business_name")} className={field} placeholder="Company" data-testid="contact-business-input" /></Field>
              <Field label="Email *"><input required maxLength={200} type="email" value={form.email} onChange={set("email")} className={field} placeholder="you@company.com" data-testid="contact-email-input" /></Field>
              <Field label="Phone / WhatsApp *"><input required type="tel" maxLength={40} value={form.phone} onChange={set("phone")} className={field} placeholder="+91" data-testid="contact-phone-input" /></Field>
              <Field label="Industry">
                <ZSelect value={form.industry} onChange={(v) => setForm((f) => ({ ...f, industry: v }))} options={INDUSTRY_OPTIONS} placeholder="Select industry" testid="contact-industry-select" />
              </Field>
              <Field label="What do you need? *">
                <ZSelect value={form.service} onChange={(v) => setForm((f) => ({ ...f, service: v }))} options={SERVICE_OPTIONS} placeholder="Select a service" testid="contact-service-select" />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Brief description"><textarea rows={4} value={form.description} onChange={set("description")} className={field} placeholder="What would you like to improve?" data-testid="contact-description-input" /></Field>
              </div>
              <FormConsent dark />
              <button disabled={state === "loading"} data-testid="contact-submit-btn"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-aqua px-7 py-3.5 font-semibold text-ink transition-transform duration-200 hover:-translate-y-0.5 disabled:opacity-60 sm:col-span-2 sm:w-fit">
                {state === "loading" && <Loader2 className="h-4 w-4 animate-spin" />} Submit Enquiry
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
