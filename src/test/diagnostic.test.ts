import { describe, expect, it } from "vitest";
import { DIAGNOSTIC_DEFAULTS, diagnosticAuditHandoff, diagnosticRecommendation, estimateDiagnostic } from "@/lib/diagnostic";

describe("illustrative diagnostic", () => {
  it("computes hours from enquiry volume, handling time and automation share", () => {
    expect(estimateDiagnostic(DIAGNOSTIC_DEFAULTS).hours).toBe(12.5);
  });
  it("recovers only the selected share of missed enquiries", () => {
    expect(estimateDiagnostic(DIAGNOSTIC_DEFAULTS).recovered).toBe(30);
  });
  it("values freed capacity at the visitor's hourly cost, without inventing revenue", () => {
    expect(estimateDiagnostic(DIAGNOSTIC_DEFAULTS).capacityValue).toBe(3750);
  });
  it("requires a positive monthly fee to show ROI", () => {
    expect(estimateDiagnostic(DIAGNOSTIC_DEFAULTS).roiPercent).toBeNull();
    expect(estimateDiagnostic({ ...DIAGNOSTIC_DEFAULTS, monthlyFee: 1500 })).toMatchObject({ netValue: 2250, roiPercent: 150 });
  });
  it("supports a negative ROI rather than hiding an unfavourable result", () => {
    expect(estimateDiagnostic({ ...DIAGNOSTIC_DEFAULTS, monthlyFee: 7500 }).roiPercent).toBe(-50);
  });
  it("returns zero for zero volume and clamps invalid values", () => {
    expect(estimateDiagnostic({ ...DIAGNOSTIC_DEFAULTS, enquiries: 0 }).hours).toBe(0);
    expect(estimateDiagnostic({ ...DIAGNOSTIC_DEFAULTS, enquiries: NaN }).hours).toBe(0);
    expect(estimateDiagnostic({ ...DIAGNOSTIC_DEFAULTS, automationPercent: 200 }).hours).toBe(25);
    expect(estimateDiagnostic({ ...DIAGNOSTIC_DEFAULTS, minutes: -5 }).hours).toBe(0);
  });
  it("keeps diagnostic assumptions in the audit handoff and chooses the matching goal", () => {
    const handoff = diagnosticAuditHandoff("Real Estate", "Repetitive admin work", DIAGNOSTIC_DEFAULTS);
    expect(handoff).toMatchObject({ industry: "Real Estate", goal: "Automate repetitive work" });
    expect(handoff.diagnostic).toContain("automation: 50%");
    expect(handoff.diagnostic.length).toBeLessThan(1200);
    expect(diagnosticRecommendation("Slow follow-ups")).toContain("CRM reminders");
  });
});