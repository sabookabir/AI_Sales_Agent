export interface Client {
  id: string;
  name: string;
  company?: string;
  role?: string;
  email?: string;
  notes?: string;
  created_at: string;
}

export interface Memory {
  id: string;
  client_id: string;
  fact: string;
  category: "preference" | "event" | "objection" | "action_item";
  confidence: number;
  timestamp: string;
}

export interface Session {
  id: string;
  client_id: string;
  started_at: string;
  ended_at?: string;
}

export interface Message {
  role: "user" | "assistant";
  content: string;
  created_at?: string;
  // Meta fields from assistant
  model_used?: string;
  latency_ms?: number;
  cost_usd?: number;
}

export interface ChatRequest {
  client_id: string;
  message: string;
  session_id?: string;
}

export interface ChatResponse {
  response: string;
  model_used: string;
  tokens: number;
  cost_usd: number;
  latency_ms: number;
  memories_recalled: Memory[];
  session_id: string;
}

export interface FollowUpRequest {
  client_id: string;
  session_id: string;
}

export interface FollowUpResponse {
  subject: string;
  body: string;
  memory_sources_used: string[];
}

export interface Log {
  id: string;
  session_id: string;
  client_id: string;
  model_used: string;
  tokens_input: number;
  tokens_output: number;
  cost_usd: number;
  latency_ms: number;
  task_complexity: string;
  created_at: string;
}

export interface Stats {
  total_cost_usd: number;
  total_calls: number;
  avg_latency_ms: number;
  model_distribution: Record<string, number>;
  estimated_savings_vs_gpt4: number;
}
