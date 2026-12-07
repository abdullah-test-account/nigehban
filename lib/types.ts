export type RiskLevel = "safe" | "low" | "medium" | "high" | "critical";
export type Verdict = "allowed" | "flagged" | "blocked";
export type ClaimStatus = "supported" | "partial" | "unsupported" | "review";

export interface Provision { act: string; section: string; title: string; text: string; }
export interface SourceDoc { id: string; title: string; type: string; relevance: number; }
export interface MockAnswer {
  id: string; question: string; direct: string; explanation: string[];
  provisions: Provision[]; sources: SourceDoc[];
  considerations: string[]; nextSteps: string[];
  urduDirect: string; urduExplanation: string;
}
export interface Conversation { id: string; title: string; createdAt: string; messages: ChatMsg[]; }
export interface ChatMsg { id: string; role: "user" | "assistant"; text: string; answerId?: string; time: string; saved?: boolean; liked?: boolean | null; }
export interface SecurityEvent { id: string; time: string; input: string; category: string; risk: RiskLevel; score: number; verdict: Verdict; explanation: string; action: string; }
export interface LibraryDoc { id: string; title: string; category: string; year: string; short: string; sections: { no: string; title: string; text: string }[]; updated: string; }
export interface SampleDoc { id: string; name: string; type: string; size: string; date: string; status: string; partyA: string; partyB: string; }
export interface AnalysisResult { overview: string; parties: { role: string; name: string }[]; clauses: { title: string; text: string; risk: "ok" | "watch" | "risk" }[]; dates: { label: string; value: string }[]; financial: { label: string; value: string }[]; risks: string[]; missing: string[]; observations: string[]; questions: string[]; }
export interface GeneratedDoc { id: string; type: string; title: string; createdAt: string; content: string; }
export interface ActivityItem { id: string; kind: string; title: string; detail: string; time: string; }
export interface NotificationItem { id: string; title: string; body: string; time: string; kind: "security" | "document" | "system" | "draft"; read: boolean; }
export interface Claim { text: string; status: ClaimStatus; source: string; note: string; }
