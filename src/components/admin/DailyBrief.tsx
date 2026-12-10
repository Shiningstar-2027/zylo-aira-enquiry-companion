import { useEffect, useState, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { format } from "date-fns";
import { Sparkles, Loader2, Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { errMsg } from "@/lib/site-events";
import { generateBrief, getLatestBrief } from "@/lib/admin.functions";
import type { Brief } from "@/lib/lead-types";

const copyText = async (text: string) => {
  try { await navigator.clipboard.writeText(text); }
  catch {
    const t = document.createElement("textarea");
    t.value = text; document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove();
  }
};

const Block = ({ label, children, testid }: { label: string; children: ReactNode; testid: string }) => (
  <div data-testid={testid}><p className="font-mono text-[10px] uppercase tracking-widest text-aqua">{label}</p><div className="mt-1.5 text-sm leading-relaxed text-slate-200">{children}</div></div>
);

export const DailyBrief = () => {
  const [brief, setBrief] = useState<Brief | null>(null);
  const latest = useServerFn(getLatestBrief);
  const create = useServerFn(generateBrief);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => { latest().then(setBrief).catch(() => {}); }, [latest]);

  const generate = async () => {
    setBusy(true);
    try { setBrief(await create()); }
    catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };
  const copy = async () => { if (!brief) return; await copyText(brief.follow_up.message); setCopied(true); toast.success("Message copied"); setTimeout(() => setCopied(false), 2000); };

  return (
    <section className="grain relative overflow-hidden rounded-2xl bg-ink p-5 text-white" data-testid="daily-ai-brief">
      <div className="relative">
        <div className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-aqua" /><h2 className="text-lg font-semibold">Zylo Daily Brief</h2></div>
        <button onClick={generate} disabled={busy} data-testid="generate-brief-btn"
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-aqua py-2.5 text-sm font-semibold text-ink transition-transform duration-200 hover:-translate-y-0.5 disabled:opacity-60">
          {busy ? <><Loader2 className="h-4 w-4 animate-spin" />Analysing your leads...</> : "Generate My Daily AI Brief"}
        </button>
        {!brief && !busy && <p className="mt-4 text-sm text-slate-400" data-testid="brief-empty">Generate a brief to see today's priorities and a ready-to-send follow-up.</p>}
        {brief && (
          <div className="reveal mt-5 space-y-5" data-testid="brief-content">
            <div className="flex flex-wrap gap-2 font-mono text-[10px] text-slate-400">
              <span>{format(new Date(brief.created_at), "dd MMM, HH:mm")}</span>
              {brief.is_demo && <span className="rounded-full border border-aqua/50 px-2 text-aqua" data-testid="brief-demo-label">DEMO · sample data (no leads yet)</span>}
              {brief.mode === "fallback" && <span className="rounded-full border border-white/20 px-2" data-testid="brief-fallback-label">Fallback mode · AI unavailable</span>}
            </div>
            <Block label="Today's Snapshot" testid="brief-snapshot">{brief.snapshot}</Block>
            <Block label="Priority Lead" testid="brief-priority-lead">
              <p className="font-semibold text-white">{brief.priority_lead?.name}{brief.priority_lead?.business ? ` · ${brief.priority_lead.business}` : ""}</p>
              <p>{brief.priority_lead?.reason}</p>
            </Block>
            <Block label="Recommended Action" testid="brief-recommended-action">{brief.recommended_action}</Block>
            <Block label={`Ready-to-Send ${brief.follow_up?.channel || ""} Follow-Up`} testid="brief-follow-up">
              <p className="text-xs text-slate-400">To: {brief.follow_up?.recipient}</p>
              <p className="mt-2 whitespace-pre-wrap rounded-xl border border-white/10 bg-white/[0.04] p-3" data-testid="brief-follow-up-message">{brief.follow_up?.message}</p>
              <button onClick={copy} data-testid="brief-copy-message-btn" className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-1.5 text-xs font-semibold transition-colors duration-200 hover:border-aqua">
                {copied ? <Check className="h-3.5 w-3.5 text-aqua" /> : <Copy className="h-3.5 w-3.5" />} {copied ? "Copied" : "Copy Message"}
              </button>
            </Block>
          </div>
        )}
      </div>
    </section>
  );
};
