import { useEffect, useRef, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { MessageCircle, X, Send, Sparkles, RotateCcw, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { errMsg } from "@/lib/site-events";
import { getAiraSummary } from "@/lib/leads.functions";
import type { LeadSummary } from "@/lib/lead-types";
import { useAiraChat, GREETING } from "./useAiraChat";
import { LeadSummaryCard } from "./LeadSummaryCard";

const Bubble = ({ role, content, i }: { role: "user" | "assistant"; content: string; i: number | string }) => (
  <div className={`flex ${role === "user" ? "justify-end" : "justify-start"}`} data-testid={`aira-message-${role}-${i}`}>
    <p className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${role === "user" ? "rounded-br-sm bg-ink text-white" : "rounded-bl-sm bg-slate-100 text-ink"}`}>
      {content || <span className="typing flex gap-1 text-aqua"><span>●</span><span>●</span><span>●</span></span>}
    </p>
  </div>
);

export const AiraWidget = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [topic, setTopic] = useState("");
  const [summary, setSummary] = useState<{ summary: LeadSummary; mode: string } | null>(null);
  const fetchSummary = useServerFn(getAiraSummary);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const chat = useAiraChat();
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const userCount = chat.messages.filter((m) => m.role === "user").length;

  useEffect(() => {
    const h = (event: Event) => {
      setOpen(true);
      if (event instanceof CustomEvent && event.detail && typeof event.detail.topic === "string" && typeof event.detail.message === "string") {
        setTopic(event.detail.topic);
        setInput(event.detail.message);
      }
    };
    window.addEventListener("open-aira", h);
    return () => window.removeEventListener("open-aira", h);
  }, []);
  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [chat.messages, summary]);

  const onSend = (e: FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || chat.streaming) return;
    setInput("");
    setSummary(null);
    chat.send(text);
  };

  const getSummary = async () => {
    setLoadingSummary(true);
    try {
      const data = await fetchSummary({ data: { session_id: chat.sessionId } });
      if (data.summary) setSummary({ summary: data.summary, mode: data.mode });
      else toast.error(data.error ?? "Could not prepare your summary.");
    } catch (e) { toast.error(errMsg(e)); } finally { setLoadingSummary(false); }
  };

  const restart = () => { chat.reset(); setSummary(null); setTopic(""); setInput(""); };

  return (
    <>
      {!open && (
        <button onClick={() => window.dispatchEvent(new CustomEvent("open-aira"))} data-testid="aira-launcher-btn"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-full border border-aqua/50 bg-ink py-2.5 pl-2.5 pr-5 text-sm font-semibold text-white shadow-lg transition-transform duration-200 hover:-translate-y-0.5">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-aqua text-ink"><MessageCircle className="h-4 w-4" /></span>
          <span className="flex flex-col items-start leading-tight">Ask Aira<span className="font-mono text-[10px] font-normal text-aqua">AI assistant · online</span></span>
        </button>
      )}
      {open && (
        <div className="fixed inset-0 z-50 flex flex-col bg-white sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[640px] sm:max-h-[calc(100vh-40px)] sm:w-[410px] sm:rounded-2xl sm:border sm:border-slate-200 sm:shadow-2xl reveal" data-testid="aira-chat-panel">
          <div className="flex items-center justify-between bg-ink px-5 py-4 text-white sm:rounded-t-2xl">
            <div className="flex items-center gap-3">
              <span className="relative grid h-9 w-9 place-items-center rounded-full bg-aqua text-ink"><Sparkles className="h-4 w-4" />
                <span className="pulse-dot absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-ink bg-aqua" /></span>
              <div>
                <p className="font-display font-semibold leading-tight">Aira</p>
                <p className="font-mono text-[10px] uppercase tracking-widest text-aqua">Experience AI in Action</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={restart} title="New conversation" aria-label="New conversation" data-testid="aira-reset-btn" className="grid h-8 w-8 place-items-center rounded-full text-slate-300 hover:bg-white/10"><RotateCcw className="h-4 w-4" /></button>
              <button onClick={() => setOpen(false)} aria-label="Close chat" data-testid="aira-close-btn" className="grid h-8 w-8 place-items-center rounded-full text-slate-300 hover:bg-white/10"><X className="h-4 w-4" /></button>
            </div>
          </div>
          {topic && <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-aqua/10 px-4 py-3 text-xs text-ink"><span className="min-w-0">Exploring: {topic}. Review the draft below, then send.</span><button aria-label="Clear topic" onClick={() => { setTopic(""); setInput(""); }} className="grid h-11 w-11 shrink-0 place-items-center"><X className="h-4 w-4" /></button></div>}
          {chat.fallback && (
            <p className="border-b border-slate-200 bg-slate-50 px-5 py-2 font-mono text-[11px] text-slate-600" data-testid="aira-fallback-banner">
              Demo / fallback mode — live AI is temporarily unavailable, guided responses shown.
            </p>
          )}
          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-5" data-testid="aira-messages">
            <Bubble role="assistant" content={GREETING} i="greeting" />
            {chat.messages.map((m, i) => <Bubble key={i} i={i} role={m.role} content={m.content} />)}
            {chat.error && <p className="text-xs text-red-600" data-testid="aira-error">{chat.error}</p>}
            {summary && <LeadSummaryCard data={summary} sessionId={chat.sessionId} submitted={chat.submitted} onSubmitted={() => chat.setSubmitted(true)} onRestart={restart} />}
            {chat.submitted && !summary && <p className="rounded-xl bg-aqua/10 px-4 py-3 text-xs text-ink" data-testid="aira-submitted-note">Your enquiry from this conversation has been submitted. The Zylo team will be in touch.</p>}
            <div ref={endRef} />
          </div>
          {userCount >= 2 && !summary && !chat.submitted && (
            <button onClick={getSummary} disabled={loadingSummary || chat.streaming} data-testid="aira-get-summary-btn"
              className="mx-4 mb-2 inline-flex items-center justify-center gap-2 rounded-full border border-aqua py-2 text-sm font-semibold text-ink transition-colors duration-200 hover:bg-aqua/10 disabled:opacity-50">
              {loadingSummary ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />} Get my summary & submit enquiry
            </button>
          )}
          <form onSubmit={onSend} className="flex items-center gap-2 border-t border-slate-200 p-3">
            <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} aria-label="Message to Aira" placeholder="Tell Aira about your business..." data-testid="aira-chat-input"
              className="flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-hidden focus:border-aqua" />
            <button disabled={chat.streaming || !input.trim()} aria-label="Send message" data-testid="aira-send-btn"
              className="grid h-10 w-10 place-items-center rounded-full bg-aqua text-ink transition-transform duration-200 hover:scale-105 disabled:opacity-40">
              {chat.streaming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </button>
          </form>
        </div>
      )}
    </>
  );
};
