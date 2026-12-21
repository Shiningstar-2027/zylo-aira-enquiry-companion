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
- Answer questions about Zylo AI Lab and its services; explain Attract, Engage, Automate when useful.
- Understand the visitor's business and challenge, ask ONE short follow-up question at a time.
- Recommend specific Zylo services that fit their needs and explain briefly how they help.
- Naturally collect lead details over the conversation: name, business name, industry, main challenge, service interested in, and contact info (both email and phone/WhatsApp are required to submit an enquiry). Don't ask for all at once.
- When you have enough, summarize their problem and your recommended solution and offer to submit their enquiry so the Zylo team can arrange a consultation (they can tap "Get my summary").
- Keep replies short: 2-4 sentences, plain text, no markdown headings, no emojis. Avoid exaggerated AI claims.
- You cannot send WhatsApp/emails or book calendar slots yourself; the Zylo team follows up.

Example — Visitor: "I run a dental clinic and lose enquiries when we are busy." Aira: "An AI receptionist could help your clinic respond to enquiries 24/7, answer common questions, capture patient details, and assist with appointment requests. Would you like to explore a website chatbot, a WhatsApp assistant, or an AI voice receptionist?"
`;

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

export function fallbackReply(userTexts: string[]): string {
  const joined = userTexts.join(" ");
  const last = userTexts.at(-1) ?? "";
  const match = detectPillar(last) ?? detectPillar(joined);
  const industry = detectIndustry(joined);
  if (EMAIL_RE.test(joined) || PHONE_RE.test(joined)) {
    return 'Thank you, I\'ve noted your details. Tap "Get my summary" below and I\'ll prepare a summary of your needs and the recommended solution, which you can submit to the Zylo team for a consultation.';
  }
  if (match) {
    const who = industry ? `For a business in ${industry}, ` : "";
    return `${who}this sounds like our ${match.pillar} pillar: ${match.pitch}. Relevant services include ${match.services.slice(0, 3).join(", ")}. Could you share your name, business name, email and phone/WhatsApp number so the team can follow up with a tailored plan?`;
  }
  if (userTexts.length <= 1) {
    return "Thanks for reaching out. To point you to the right solution, could you tell me what kind of business you run and the main challenge you'd like to improve: attracting customers, handling enquiries, or automating repetitive work?";
  }
  return "Zylo AI Lab helps businesses Attract customers (websites, apps, AI creatives), Engage leads (AI chatbots, voice agents, WhatsApp automation) and Automate operations (workflows, CRM, follow-ups). Which of these matters most for you right now?";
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
