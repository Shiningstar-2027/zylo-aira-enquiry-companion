// Cross-section browser events: any "Ask Aira" button opens the chat, product cards prefill the contact form.
export const openAira = () => window.dispatchEvent(new CustomEvent("open-aira"));

export const prefillService = (service: string) => {
  window.dispatchEvent(new CustomEvent("prefill-service", { detail: service }));
  document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
};

export const errMsg = (e: unknown) =>
  e instanceof Error && e.message ? e.message : "Something went wrong. Please try again.";
