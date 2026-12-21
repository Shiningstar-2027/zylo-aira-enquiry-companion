export type DiagnosticInput = {
  enquiries: number; minutes: number; automationPercent: number;
  missedPercent: number; recoveryPercent: number; hourlyCost: number; monthlyFee: number;
};

export const DIAGNOSTIC_DEFAULTS: DiagnosticInput = {
  enquiries: 300, minutes: 5, automationPercent: 50,
  missedPercent: 20, recoveryPercent: 50, hourlyCost: 300, monthlyFee: 0,
};

export const BOTTLENECKS = ["Missed / after-hours enquiries", "Slow follow-ups", "Repetitive admin work"];
export const diagnosticRecommendation = (bottleneck: string) => {
  if (bottleneck === "Slow follow-ups") return "Start with a lead follow-up workflow and CRM reminders, with human handoff for qualified prospects.";
  if (bottleneck === "Repetitive admin work") return "Start with one repeatable workflow: enquiry entry, appointment reminders or reporting. Keep human approval for important decisions.";
  return "Start with an AI receptionist or chatbot that captures enquiries after hours and hands them to your team for confirmation.";
};

const bounded = (value: number, max: number) => Number.isFinite(value) ? Math.min(max, Math.max(0, value)) : 0;
export function estimateDiagnostic(input: DiagnosticInput) {
  const enquiries = bounded(input.enquiries, 100000);
  const hours = enquiries * bounded(input.minutes, 60) / 60 * bounded(input.automationPercent, 100) / 100;
  const recovered = enquiries * bounded(input.missedPercent, 100) / 100 * bounded(input.recoveryPercent, 100) / 100;
  const capacityValue = hours * bounded(input.hourlyCost, 100000);
  const monthlyFee = bounded(input.monthlyFee, 10000000);
  return { hours, recovered, capacityValue, netValue: capacityValue - monthlyFee,
    roiPercent: monthlyFee > 0 ? (capacityValue - monthlyFee) / monthlyFee * 100 : null };
}

export type AuditHandoff = { industry: string; goal: string; diagnostic: string };
export function diagnosticAuditHandoff(industry: string, bottleneck: string, input: DiagnosticInput): AuditHandoff {
  const result = estimateDiagnostic(input);
  return {
    industry,
    goal: bottleneck === "Repetitive admin work" ? "Automate repetitive work" : "Convert more enquiries",
    diagnostic: `Illustrative diagnostic, not verified savings. Bottleneck: ${bottleneck}. Monthly enquiries: ${input.enquiries}; minutes/enquiry: ${input.minutes}; automation: ${input.automationPercent}%; missed: ${input.missedPercent}%; recovery: ${input.recoveryPercent}%; hourly cost: INR ${input.hourlyCost}; monthly fee estimate: INR ${input.monthlyFee}. Estimated hours freed: ${result.hours.toFixed(1)}; enquiries recovered: ${Math.round(result.recovered)}; capacity value: INR ${Math.round(result.capacityValue)}.`,
  };
}