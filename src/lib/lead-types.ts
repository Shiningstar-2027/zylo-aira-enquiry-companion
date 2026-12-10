export type Temperature = "Hot" | "Warm" | "Cold";
export type FollowStatus = "New" | "Contacted" | "Pending" | "Completed";
export type LeadSource = "website_form" | "aira" | "audit";
export type ChecklistCategory = "new" | "hot" | "pending" | "no_response" | "recent";

export type Note = { text: string; created_at: string };

export type AiraSummary = {
  business: string;
  industry: string;
  challenge: string;
  recommended_solution: string;
  potential_services: string[];
  lead_status: string;
  next_action: string;
};

export type Lead = {
  id: string;
  name: string;
  business_name: string;
  email: string;
  phone: string;
  industry: string;
  service: string;
  description: string;
  source: LeadSource;
  temperature: Temperature;
  follow_up_status: FollowStatus;
  responded: boolean;
  checklist_done: Record<string, boolean>;
  notes: Note[];
  conversation_session_id: string | null;
  aira_summary: AiraSummary | null;
  created_at: string;
  updated_at: string;
};

export type ChatMsg = { role: "user" | "assistant"; content: string; mode: string; created_at: string };

export type Stats = { total: number; new_today: number; hot: number; warm: number; pending: number; date: string };

export type Brief = {
  id: string;
  snapshot: string;
  priority_lead: { name: string; business: string; reason: string };
  recommended_action: string;
  follow_up: { channel: string; recipient: string; message: string };
  is_demo: boolean;
  mode: string;
  created_at: string;
};

export type LeadSummary = {
  name: string;
  business_name: string;
  industry: string;
  email: string;
  phone: string;
  challenge: string;
  recommended_solution: string;
  potential_services: string[];
  service_interested: string;
  lead_status: "New" | "Warm" | "Hot";
  next_action: string;
};
