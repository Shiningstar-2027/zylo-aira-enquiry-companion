import { useState, type FormEvent, type ChangeEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2 } from "lucide-react";
import { errMsg } from "@/lib/site-events";
import { submitAiraEnquiry } from "@/lib/leads.functions";
import { contactDetailsSchema } from "@/lib/lead-validation";
import type { LeadSummary } from "@/lib/lead-types";
import { FormConsent } from "@/components/site/FormConsent";

const input = "w-full rounded-lg border border-slate-200 min-h-11 px-3 py-2 text-sm outline-hidden focus:border-aqua";

type Props = {
  data: { summary: LeadSummary; mode: string }; sessionId: string; submitted: boolean;
  onSubmitted: () => void; onRestart: () => void;
};

export const LeadSummaryCard = ({ data, sessionId, submitted, onSubmitted, onRestart }: Props) => {
  const sendEnquiry = useServerFn(submitAiraEnquiry);
  const s = data.summary;
  const [contact, setContact] = useState({ name: s.name, email: s.email, phone: s.phone, business_name: s.business_name });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k: keyof typeof contact) => (e: ChangeEvent<HTMLInputElement>) => setContact((c) => ({ ...c, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const validated = contactDetailsSchema.safeParse(contact);
    if (!validated.success) {
      setErr(validated.error.issues[0]?.message ?? "Please complete the required fields.");
      return;
    }
    setBusy(true); setErr("");
    try {
      const res = await sendEnquiry({ data: { ...s, ...validated.data, session_id: sessionId } });
      if (res.ok) onSubmitted();
      else setErr(res.error ?? "Could not submit your enquiry.");
    } catch (e) { setErr(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <div className="rounded-2xl border border-aqua/50 bg-white p-4" data-testid="aira-lead-summary-card">
      <p className="font-display text-sm font-semibold text-ink">Connect with Zylo AI Lab</p>
      {!submitted && <p className="mt-1 text-xs text-slate-600">Please fill out this form so a Zylo AI Lab representative can get back to you.</p>}
      {submitted ? (
        <div className="mt-4 rounded-xl bg-ink p-4 text-white" data-testid="aira-submit-success">
          <CheckCircle2 className="h-5 w-5 text-aqua" />
          <p className="mt-2 text-sm">Thank you! Your enquiry has been sent to the Zylo AI Lab team. A representative will get back to you.</p>
          <button onClick={onRestart} data-testid="aira-start-new-btn" className="mt-3 text-xs font-semibold text-aqua">Start a new conversation</button>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-4 grid grid-cols-1 min-[380px]:grid-cols-2 gap-2">
          <input required maxLength={120} aria-label="Your name *" className={input} placeholder="Your name *" value={contact.name} onChange={set("name")} data-testid="aira-summary-name-input" />
          <input required maxLength={160} aria-label="Business name *" className={input} placeholder="Business name *" value={contact.business_name} onChange={set("business_name")} data-testid="aira-summary-business-input" />
          <input required type="email" maxLength={200} aria-label="Email *" className={input} placeholder="Email *" value={contact.email} onChange={set("email")} data-testid="aira-summary-email-input" />
          <input required type="tel" maxLength={40} aria-label="Phone / WhatsApp *" className={input} placeholder="Phone / WhatsApp *" value={contact.phone} onChange={set("phone")} data-testid="aira-summary-phone-input" />
          {err && <p className="col-span-full text-xs text-red-600" data-testid="aira-summary-error">{err}</p>}
          <FormConsent />
          <button type="submit" disabled={busy} data-testid="aira-submit-enquiry-btn"
            className="col-span-full mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-aqua py-2.5 text-sm font-semibold text-ink disabled:opacity-60">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />} Connect with Zylo Representative
          </button>
        </form>
      )}
    </div>
  );
};
