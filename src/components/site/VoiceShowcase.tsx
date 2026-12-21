import { useState } from "react";
import { Headphones, ArrowRight } from "lucide-react";
import clinic from "@/assets/zylo-clinic-voice.mp3.asset.json";
import property from "@/assets/zylo-property-voice.mp3.asset.json";
import service from "@/assets/zylo-service-voice.mp3.asset.json";
import { openAiraContext } from "@/lib/site-events";

const DEMOS = [
  { id: "clinic", title: "Clinic Appointment Booking", asset: clinic, industry: "Healthcare & Dental Clinics", outcome: "Capture the patient's needs and preferred time, then hand off for clinic confirmation.", transcript: "Namaste! Thank you for calling our dental clinic. I'm Aira, your virtual receptionist. I can help you request an appointment. Is this for a routine check-up, or are you having tooth pain? Of course. Which day and time would you prefer? Thank you. May I have your name and contact number? I'll pass your preferred time to the clinic team. They will confirm the doctor's availability before your appointment is booked. If you have severe pain or swelling, please speak to the clinic team directly." },
  { id: "property", title: "Real Estate Lead Qualification", asset: property, industry: "Real Estate", outcome: "Qualify home size, location, budget and purchase intent before a site-visit handoff.", transcript: "Hello! Thank you for your interest in our properties in Bengaluru. I'm Aira, your virtual assistant. Are you looking for a two BHK or a three BHK home? Lovely. Which area would you prefer, and what budget range are you comfortable with? Are you planning to move soon, or exploring for an investment? I can share these preferences with our property adviser. May I have your name, contact number, and a convenient time for a site visit? Our team will confirm the available properties and visit schedule with you." },
  { id: "service", title: "Customer Service & Enquiries", asset: service, industry: "Customer Service", outcome: "Capture after-hours order questions and new enquiries without promising unverified order status.", transcript: "Namaste! You've reached our customer support desk after office hours. I'm Aira, your virtual assistant. Are you calling about an existing order, or would you like to make a new enquiry? Certainly. Please share your order reference and the issue you're facing. Thank you. I don't have access to your live order status in this demonstration, but I can show how your request would be captured for the support team. May I have your name and contact number? The team will follow up during business hours. Thank you for your patience." },
];

export const VoiceShowcase = () => {
  const [activeId, setActiveId] = useState("clinic");
  const [error, setError] = useState(false);
  const active = DEMOS.find((d) => d.id === activeId) ?? DEMOS[0]!;
  return (
    <section id="voice-demo" className="bg-white py-24 text-ink lg:py-32" data-testid="voice-showcase">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <p className="eyebrow">Hear the possibility</p>
        <h2 className="mt-4 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">An AI receptionist. A familiar Indian voice.</h2>
        <p className="mt-5 max-w-2xl text-slate-600">Listen to a natural Indian-English female voice in three business scenarios. These are recorded examples of the agent's side, not live calls or customer recordings.</p>
        <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <div className="space-y-3" role="group" aria-label="Voice demo scenarios">{DEMOS.map((d, i) => <button key={d.id} aria-label={d.title} aria-pressed={d.id === activeId} onClick={() => { setActiveId(d.id); setError(false); }} className={`flex min-h-16 w-full items-center gap-4 rounded-xl border p-5 text-left transition-colors ${d.id === activeId ? "border-aqua bg-ink text-white" : "border-slate-200 bg-slate-50 text-ink"}`}><span className="shrink-0 font-mono text-xs text-aqua">0{i + 1}</span><span className="min-w-0 text-sm font-semibold">{d.title}</span></button>)}</div>
          <div className="min-w-0 rounded-2xl border border-aqua/30 bg-ink p-6 text-white sm:p-8">
            <div className="flex items-center gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-aqua/15 text-aqua"><Headphones className="h-5 w-5" /></span><div><p className="font-mono text-[10px] uppercase tracking-widest text-aqua">Recorded demonstration · Indian English</p><h3 className="mt-1 font-semibold">{active.title}</h3></div></div>
            <audio key={active.id} controls preload="none" src={active.asset.url} aria-label={`${active.title} recording`} onError={() => setError(true)} className="mt-6 w-full">Your browser does not support audio playback.</audio>
            {error && <p role="alert" className="mt-3 text-sm text-slate-300">Audio couldn't load. You can still read the transcript below or try again later.</p>}
            <p className="mt-5 text-sm leading-relaxed text-slate-300">{active.outcome}</p>
            <details key={`transcript-${active.id}`} className="mt-4 border-t border-white/10 text-sm"><summary className="min-h-11 cursor-pointer py-4 text-aqua">Read the agent's transcript</summary><p className="leading-relaxed text-slate-300">{active.transcript}</p></details>
            <button onClick={() => openAiraContext({ topic: `${active.industry} · AI Voice Agent`, message: `I'm interested in an AI Voice Agent for ${active.industry}. I just heard your ${active.title} demo. How could a similar solution work for my business?` })} className="mt-6 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-aqua px-5 py-3 text-sm font-semibold text-ink sm:w-auto">Explore this for my business <ArrowRight className="h-4 w-4 shrink-0" /></button>
            <p className="mt-4 text-xs leading-relaxed text-slate-400">Actual deployments need your business systems, human handoff rules and approval. No microphone access is needed to listen.</p>
          </div>
        </div>
        <a href="#diagnostic" className="mt-8 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink">Estimate the opportunity for your business <ArrowRight className="h-4 w-4" /></a>
      </div>
    </section>
  );
};