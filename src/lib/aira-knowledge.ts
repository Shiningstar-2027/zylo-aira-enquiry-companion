// Aira's knowledge base, prompts and the guided fallback used when live AI is unavailable.
import type { LeadSummary, Stats } from "./lead-types";

export const COMPANY_KB = `
Zylo AI Lab — Bengaluru-based AI-first digital technology agency / AI product and digital transformation studio.
Tagline: Build Smarter. Convert Faster. Scale Effortlessly.
We help ambitious and growing businesses turn online presence into measurable growth: attract customers, capture and convert leads, automate repetitive operations, improve efficiency, and scale without proportionally increasing manpower. We combine custom engineering with plug-and-play AI solutions.

THREE PILLARS
1. ATTRACT — Digital Presence & Reach: Custom Website Development; Web Application Development; Mobile App Development (iOS & Android); AI-Powered Ad Creatives; Promotional Video Creation; AI Social Media Content. Build a strong digital presence and attract the right audience using high-converting digital experiences and AI-powered creative content.
2. ENGAGE — Lead Capture & Conversion: AI Chatbots; AI Voice Agents; Website AI Assistants; WhatsApp AI Automation; Instagram AI Automation; AI Receptionists; Lead Capture and Appointment Booking. Respond to customers 24/7, capture enquiries, qualify prospects, convert missed opportunities into business.
3. AUTOMATE — Intelligent Business Operations: AI Workflow Automation; Agentic AI Workflows; CRM Automation; Automated Follow-Ups; Business Reporting; Process Automation; AI Integrations. Automate repetitive work, connect systems, streamline operations, help teams scale efficiently.

PRODUCTS (showcase solutions delivered for clients)
- Zylo Studio: AI-powered social media ad image and promotional video generator tailored to brand kits.
- Zylo Engage: No-code AI chatbots and AI voice receptionists for websites, mobile apps, WhatsApp, and Instagram.
- Zylo Flow: AI workflow automation templates for lead follow-ups, CRM synchronization, reporting, and repetitive business tasks.

HOW WE WORK: 1) Identify the business challenge and opportunity. 2) Build the right AI-powered digital solution. 3) Grow customer engagement, conversions, and operational efficiency.
CORE VALUES: Outcome Over Hype; Agile Craftsmanship; Empowerment by Design.
INDUSTRIES: Healthcare & Dental Clinics; E-commerce & D2C; Real Estate; Education & EdTech; Hospitality; Professional Services; B2B Consultancies; Growing Businesses & Startups.
CONTACT: Address 46/5 10th Cross, Manjunatha Layout, Marathahalli, Bengaluru. Mobile +91 7411085246. Email Info@Zyloailab.com.
`;

export const AIRA_SYSTEM = `You are Aira, Zylo AI Lab's AI assistant on the company website.
Personality: friendly, professional, intelligent, concise, consultative, helpful, never robotic.

Knowledge base (only use this; never invent prices, client names, guarantees or statistics):
${COMPANY_KB}

Your job:
- Give a direct, helpful answer to the visitor's question in ONE short sentence, ideally under 30 words.
- Then say exactly: "Please fill out the form below so a Zylo AI Lab representative can get back to you."
- Maximum TWO short sentences total. No lists, headings, emojis, probing questions or unsolicited service explanations.
- Do not collect contact details conversationally: the enquiry form collects them.
- If asked another question, briefly answer it without expanding into a consultation, and keep the same form invitation.
- For pricing, implementation details, custom demos or timelines, explain briefly that the Zylo team can discuss their requirements. Never invent prices, availability, guaranteed response times, live-demo access or calendar integrations.
- You cannot send WhatsApp/emails or book calendar slots yourself; the Zylo team follows up.

Example — Visitor: "Do you make voice agents for dental clinics?" Aira: "Yes, Zylo AI Lab builds AI voice agents to help clinics handle enquiries and appointment requests. Please fill out the form below so a Zylo AI Lab representative can get back to you."`;

export const SUMMARY_SYSTEM = `You extract structured lead summaries from a sales chat transcript for Zylo AI Lab.
Return ONLY a JSON object with keys:
name, business_name, industry, email, phone, challenge, recommended_solution, potential_services (array of Zylo service names), service_interested (single short label), lead_status ("New" | "Warm" | "Hot"), next_action.
Use empty string for unknown fields. lead_status: Hot = clear need + contact info + urgency/intent; Warm = clear need; New = early exploration.
next_action should be a concrete next step for the Zylo team.`;

export const BRIEF_SYSTEM = `You are the operations analyst for Zylo AI Lab's owner. Given today's lead data (JSON), write a concise, actionable daily brief.
Return ONLY a JSON object with keys:
snapshot (2-3 sentences summarizing today's numbers and situation),
priority_lead {name, business, reason},
recommended_action (1-2 sentences, concrete),
follow_up {channel ("WhatsApp" or "Email"), recipient (name + contact if known), message (a personalized, ready-to-send message from the Zylo AI Lab team, 60-110 words, warm and professional, no placeholders except none)}.
Use only the data provided. Do not invent facts.`;

const INDUSTRY_KEYWORDS: [string, string[]][] = [
  ["Healthcare & Dental Clinics", ["dental", "dentist", "clinic", "hospital", "doctor", "patient", "health"]],
  ["E-commerce & D2C", ["ecommerce", "e-commerce", "store", "shop", "d2c", "brand", "products"]],
  ["Real Estate", ["real estate", "property", "realty", "builder", "apartment"]],
  ["Education & EdTech", ["school", "education", "edtech", "coaching", "course", "students", "institute"]],
  ["Hospitality", ["hotel", "restaurant", "cafe", "resort", "hospitality"]],
  ["Professional Services", ["law", "legal", "accounting", "ca firm", "agency", "salon"]],
  ["B2B Consultancies", ["b2b", "consult", "saas"]],
];

type Pillar = { kws: string[]; pillar: string; pitch: string; services: string[] };
const PILLAR_RULES: Pillar[] = [
  {
    kws: ["miss", "busy", "enquir", "inquir", "lead", "respond", "reply", "call", "whatsapp", "instagram", "book", "appointment", "chat", "24/7", "receptionist"],
    pillar: "ENGAGE", pitch: "an AI receptionist or chat assistant that responds 24/7, captures details, and helps with bookings",
    services: ["AI Chatbots", "AI Voice Agents", "WhatsApp AI Automation", "Lead Capture and Appointment Booking"],
  },
  {
    kws: ["website", "site", "app", "mobile", "ads", "creative", "video", "social", "visibility", "traffic", "brand"],
    pillar: "ATTRACT", pitch: "a high-converting website or app with AI-powered creatives to attract the right audience",
    services: ["Custom Website Development", "Mobile App Development", "AI-Powered Ad Creatives", "AI Social Media Content"],
  },
  {
    kws: ["automat", "manual", "repetitive", "crm", "follow", "report", "spreadsheet", "excel", "workflow", "process", "time"],
    pillar: "AUTOMATE", pitch: "workflow automation that connects your systems and handles follow-ups and reporting",
    services: ["AI Workflow Automation", "CRM Automation", "Automated Follow-Ups", "Business Reporting"],
  },
];

export const EMAIL_RE = /[\w.+-]+@[\w-]+\.[\w.-]+/;
const PHONE_RE = /\+?\d[\d\s-]{8,}\d/;

export function detectIndustry(text: string): string {
  const t = text.toLowerCase();
  return INDUSTRY_KEYWORDS.find(([, kws]) => kws.some((k) => t.includes(k)))?.[0] ?? "";
}

function detectPillar(text: string): Pillar | undefined {
  const t = text.toLowerCase();
  return PILLAR_RULES.find((r) => r.kws.some((k) => t.includes(k)));
}

export const ENQUIRY_CTA = "Please fill out the form below so a Zylo AI Lab representative can get back to you.";

/** Show capture only after a real reply has completed, never during the greeting/stream. */
export function enquiryReady(messages: { role: string; content: string }[], streaming: boolean): boolean {
  return !streaming && messages.some((m) => m.role === "user") &&
    messages.some((m) => m.role === "assistant" && Boolean(m.content.trim()));
}

export function fallbackReply(userTexts: string[]): string {
  const joined = userTexts.join(" ");
  const match = detectPillar(userTexts.at(-1) ?? "") ?? detectPillar(joined);
  const answer = match
    ? `Zylo AI Lab can help with ${match.services[0]?.toLowerCase() ?? "AI solutions"} tailored to your business needs.`
    : "Zylo AI Lab helps businesses attract customers, handle enquiries and automate everyday work.";
  return `${answer} ${ENQUIRY_CTA}`;
}

export function fallbackSummary(userTexts: string[]): LeadSummary {
  const joined = userTexts.join(" ");
  const match = detectPillar(joined);
  const email = EMAIL_RE.exec(joined)?.[0] ?? "";
  const phone = PHONE_RE.exec(joined)?.[0]?.trim() ?? "";
  const name = /(?:i am|i'm|my name is|this is)\s+([A-Z][a-z]+(?:\s[A-Z][a-z]+)?)/.exec(joined)?.[1] ?? "";
  const pillarTitle = match ? match.pillar.charAt(0) + match.pillar.slice(1).toLowerCase() : "";
  return {
    name,
    business_name: "",
    industry: detectIndustry(joined),
    email,
    phone,
    challenge: (userTexts[0] ?? "").slice(0, 240),
    recommended_solution: match ? `${pillarTitle} pillar: ${match.pitch}.` : "Discovery consultation to identify the right AI solution.",
    potential_services: match ? match.services : [],
    service_interested: match?.services[0] ?? "Other",
    lead_status: match && (email || phone) ? "Hot" : match ? "Warm" : "New",
    next_action: "Contact the lead within 24 hours to schedule a discovery call.",
  };
}

export function parseJsonObject(text: string): Record<string, unknown> {
  const m = /\{[\s\S]*\}/.exec(text);
  const parsed: unknown = JSON.parse(m ? m[0] : text);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
  return parsed as Record<string, unknown>;
}

export type BriefLead = {
  name: string; business_name: string; service: string; temperature: string;
  follow_up_status: string; phone: string; email: string; created_at: string;
};

export type BriefData = {
  snapshot: string;
  priority_lead: { name: string; business: string; reason: string };
  recommended_action: string;
  follow_up: { channel: string; recipient: string; message: string };
};

export function fallbackBrief(leads: BriefLead[], stats: Stats): BriefData {
  const order: Record<string, number> = { Hot: 0, Warm: 1, Cold: 2 };
  const openLeads = leads.filter((l) => l.follow_up_status !== "Completed");
  const pool = openLeads.length ? openLeads : leads;
  const top = [...pool].sort(
    (a, b) => (order[a.temperature] ?? 3) - (order[b.temperature] ?? 3) || a.created_at.localeCompare(b.created_at),
  )[0];
  const name = top?.name ?? "";
  const first = (name || "there").split(" ")[0] ?? "there";
  const service = top?.service || "your project";
  const contact = top?.phone || top?.email || "contact on file";
  return {
    snapshot: `You have ${stats.total} total enquiries, ${stats.new_today} new today, ${stats.hot} hot and ${stats.warm} warm leads, with ${stats.pending} follow-ups still pending.`,
    priority_lead: {
      name, business: top?.business_name ?? "",
      reason: `${top?.temperature ?? "Warm"} lead interested in ${service} and still awaiting follow-up.`,
    },
    recommended_action: `Reach out to ${name || "this lead"} today and propose a 20-minute discovery call.`,
    follow_up: {
      channel: top?.phone ? "WhatsApp" : "Email",
      recipient: `${name} (${contact})`,
      message: `Hi ${first}, thank you for reaching out to Zylo AI Lab about ${service}. Based on what you shared, we see a clear opportunity to help you respond faster and convert more enquiries. Would you be open to a quick 20-minute call this week so we can understand your setup and suggest the right solution? — Team Zylo AI Lab`,
    },
  };
}
