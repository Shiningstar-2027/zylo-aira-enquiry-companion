import {
  Stethoscope, ShoppingBag, Building2, GraduationCap, Hotel, Briefcase, Handshake, Rocket,
  type LucideIcon,
} from "lucide-react";

export const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "Services", href: "#services" },
  { label: "How We Help", href: "#how" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

export type PillarKey = "attract" | "engage" | "automate";

export const PILLARS: { key: PillarKey; tag: string; title: string; copy: string; items: string[] }[] = [
  {
    key: "attract", tag: "01 — ATTRACT", title: "Digital Presence & Reach",
    copy: "Build a strong digital presence and attract the right audience using high-converting digital experiences and AI-powered creative content.",
    items: ["Custom Website Development", "Web Application Development", "Mobile App Development – iOS & Android", "AI-Powered Ad Creatives", "Promotional Video Creation", "AI Social Media Content"],
  },
  {
    key: "engage", tag: "02 — ENGAGE", title: "Lead Capture & Conversion",
    copy: "Respond to customers 24/7, capture enquiries, qualify prospects, and convert missed opportunities into potential business.",
    items: ["AI Chatbots", "AI Voice Agents", "Website AI Assistants", "WhatsApp AI Automation", "Instagram AI Automation", "AI Receptionists", "Lead Capture and Appointment Booking"],
  },
  {
    key: "automate", tag: "03 — AUTOMATE", title: "Intelligent Business Operations",
    copy: "Automate repetitive work, connect business systems, streamline operations, and help teams scale efficiently.",
    items: ["AI Workflow Automation", "Agentic AI Workflows", "CRM Automation", "Automated Follow-Ups", "Business Reporting", "Process Automation", "AI Integrations"],
  },
];

export const STEPS = [
  { n: "01", title: "Identify", copy: "Understand the business challenge and opportunity." },
  { n: "02", title: "Build", copy: "Design and implement the right AI-powered digital solution." },
  { n: "03", title: "Grow", copy: "Improve customer engagement, conversions, and operational efficiency." },
];

export const VALUES = [
  { title: "Outcome Over Hype", copy: "We measure success in enquiries answered, leads converted and hours saved — not buzzwords." },
  { title: "Agile Craftsmanship", copy: "Small, focused iterations with engineering quality you can rely on." },
  { title: "Empowerment by Design", copy: "Solutions your team can understand, own and grow with." },
];

export const INDUSTRIES: { icon: LucideIcon; name: string; copy: string }[] = [
  { icon: Stethoscope, name: "Healthcare & Dental Clinics", copy: "Never miss a patient enquiry or appointment request." },
  { icon: ShoppingBag, name: "E-commerce & D2C", copy: "Creatives, product support and repeat-purchase flows." },
  { icon: Building2, name: "Real Estate", copy: "Qualify property leads instantly, follow up automatically." },
  { icon: GraduationCap, name: "Education & EdTech", copy: "Answer admissions queries and nurture prospective students." },
  { icon: Hotel, name: "Hospitality", copy: "24/7 booking assistance across web and WhatsApp." },
  { icon: Briefcase, name: "Professional Services", copy: "Capture consultations and reduce admin overhead." },
  { icon: Handshake, name: "B2B Consultancies", copy: "Structured lead intake, CRM sync and reporting." },
  { icon: Rocket, name: "Growing Businesses & Startups", copy: "Scale operations without scaling headcount." },
];

export const SERVICE_OPTIONS = [
  "Website / Web Application", "Mobile Application", "AI Chatbot", "AI Voice Agent",
  "AI Creatives", "Workflow Automation", "SaaS Product", "Other",
];

export const INDUSTRY_OPTIONS = INDUSTRIES.map((i) => i.name).concat("Other");
