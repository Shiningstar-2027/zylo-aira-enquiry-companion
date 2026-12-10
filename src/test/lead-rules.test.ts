import { describe, expect, it } from "vitest";
import { airaTemperature, auditTemperature, checklistFields, computeStats, formTemperature, patchFields } from "@/lib/lead-rules";

describe("lead rules", () => {
  it("rates a contact-form enquiry Hot with a phone and a detailed description", () => {
    expect(formTemperature({ phone: "+91 98", description: "x".repeat(60) })).toBe("Hot");
  });
  it("rates a contact-form enquiry Warm with a phone or a short description", () => {
    expect(formTemperature({ phone: "+91 98", description: "" })).toBe("Warm");
    expect(formTemperature({ phone: "", description: "x".repeat(15) })).toBe("Warm");
  });
  it("rates a contact-form enquiry Cold with neither", () => {
    expect(formTemperature({ phone: "", description: "hi" })).toBe("Cold");
  });
  it("rates a free-audit request Hot only when a phone is given", () => {
    expect(auditTemperature("7411085246")).toBe("Hot");
    expect(auditTemperature("")).toBe("Warm");
  });
  it("maps Aira's New status to Cold", () => {
    expect(airaTemperature("New")).toBe("Cold");
    expect(airaTemperature("Hot")).toBe("Hot");
  });
  it("counts today in India time and leaves completed leads out of hot, warm and pending", () => {
    const now = new Date("2026-12-10T05:00:00Z"); // 10:30 in India
    const stats = computeStats([
      { created_at: "2026-12-09T19:00:00Z", temperature: "Hot", follow_up_status: "New" }, // 00:30 IST today
      { created_at: "2026-12-09T18:00:00Z", temperature: "Warm", follow_up_status: "Pending" }, // 23:30 IST yesterday
      { created_at: "2026-12-01T00:00:00Z", temperature: "Hot", follow_up_status: "Completed" },
    ], now);
    expect(stats).toMatchObject({ total: 3, new_today: 1, hot: 1, warm: 1, pending: 2, date: "Thursday, 10 December 2026" });
  });
  it("marks a lead responded when its status becomes Contacted or Completed", () => {
    expect(patchFields({ follow_up_status: "Contacted" }).responded).toBe(true);
    expect(patchFields({ temperature: "Hot" }).responded).toBeUndefined();
  });
  it("moves a New lead to Contacted when its checklist item is ticked", () => {
    expect(checklistFields({ follow_up_status: "New", checklist_done: {} }, "hot")).toEqual({
      checklist_done: { hot: true }, responded: true, follow_up_status: "Contacted",
    });
  });
  it("completes the follow-up when the pending checklist item is ticked", () => {
    expect(checklistFields({ follow_up_status: "Pending", checklist_done: {} }, "pending")).toMatchObject({
      follow_up_status: "Completed", responded: true,
    });
  });
});
