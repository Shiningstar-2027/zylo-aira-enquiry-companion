import { useState, type FormEvent, type ChangeEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2 } from "lucide-react";
import { errMsg } from "@/lib/site-events";
import { submitAiraEnquiry } from "@/lib/leads.functions";
import { contactDetailsSchema } from "@/lib/lead-validation";
import type { LeadSummary } from "@/lib/lead-types";

const Row = ({ label, value, testid }: { label: string; value: string; testid: string }) => (
  <div className="grid grid-cols-[110px_1fr] gap-2 py-1.5 text-xs">
    <span className="font-mono uppercase tracking-wider text-slate-500">{label}</span>
    <span className="text-ink" data-testid={testid}>{value || "—"}</span>
  </div>
);

const input = "w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-hidden focus:border-aqua";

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
      <div className="flex items-center justify-between">
        <p className="font-display text-sm font-semibold text-ink">Your enquiry summary</p>
        <span className="rounded-full bg-aqua/15 px-2.5 py-0.5 font-mono text-[10px] text-ink" data-testid="aira-summary-status">Lead status: {s.lead_status}</span>
      </div>
      {data.mode === "fallback" && <p className="mt-1 font-mono text-[10px] text-slate-500">Generated in demo / fallback mode</p>}
      <div className="mt-3 divide-y divide-slate-100">
        <Row label="Business" value={contact.business_name || s.business_name} testid="aira-summary-business" />
        <Row label="Industry" value={s.industry} testid="aira-summary-industry" />
        <Row label="Challenge" value={s.challenge} testid="aira-summary-challenge" />
        <Row label="Recommended" value={s.recommended_solution} testid="aira-summary-solution" />
        <Row label="Services" value={(s.potential_services || []).join(", ")} testid="aira-summary-services" />
        <Row label="Next action" value={s.next_action} testid="aira-summary-next-action" />
      </div>
      {submitted ? (
        <div className="mt-4 rounded-xl bg-ink p-4 text-white" data-testid="aira-submit-success">
          <CheckCircle2 className="h-5 w-5 text-aqua" />
          <p className="mt-2 text-sm">Enquiry submitted. The Zylo team will reach out to arrange a consultation.</p>
          <button onClick={onRestart} data-testid="aira-start-new-btn" className="mt-3 text-xs font-semibold text-aqua">Start a new conversation</button>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-4 grid grid-cols-2 gap-2">
          <input required maxLength={120} aria-label="Your name *" className={input} placeholder="Your name *" value={contact.name} onChange={set("name")} data-testid="aira-summary-name-input" />
          <input required maxLength={160} aria-label="Business name *" className={input} placeholder="Business name *" value={contact.business_name} onChange={set("business_name")} data-testid="aira-summary-business-input" />
          <input required type="email" maxLength={200} aria-label="Email *" className={input} placeholder="Email *" value={contact.email} onChange={set("email")} data-testid="aira-summary-email-input" />
          <input required type="tel" maxLength={40} aria-label="Phone / WhatsApp *" className={input} placeholder="Phone / WhatsApp *" value={contact.phone} onChange={set("phone")} data-testid="aira-summary-phone-input" />
          {err && <p className="col-span-2 text-xs text-red-600" data-testid="aira-summary-error">{err}</p>}
          <button type="submit" disabled={busy} data-testid="aira-submit-enquiry-btn"
            className="col-span-2 mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-aqua py-2.5 text-sm font-semibold text-ink disabled:opacity-60">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />} Submit My Enquiry
          </button>
        </form>
      )}
    </div>
  );
};
