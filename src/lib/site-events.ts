// Cross-section browser events: any "Ask Aira" button opens the chat, product cards prefill the contact form.
export const openAira = () => window.dispatchEvent(new CustomEvent("open-aira"));

export type AiraContext = { topic: string; message: string };
export const openAiraContext = (context: AiraContext) => window.dispatchEvent(new CustomEvent("open-aira", { detail: context }));

export const prefillAudit = (details: import("./diagnostic").AuditHandoff) => {
  window.dispatchEvent(new CustomEvent("prefill-audit", { detail: details }));
  document.getElementById("audit")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
};

export const prefillService = (service: string) => {
  window.dispatchEvent(new CustomEvent("prefill-service", { detail: service }));
  document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
};

export const errMsg = (e: unknown) =>
  e instanceof Error && e.message ? e.message : "Something went wrong. Please try again.";
