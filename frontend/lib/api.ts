import { Client, ChatRequest, FollowUpRequest, Memory, Session, ChatResponse, FollowUpResponse, Log, Stats } from './types';

// Static default mock data to prevent hydration mismatches
const defaultClients: Client[] = [
  { id: '1', name: 'Marcus Webb', company: 'Acme Corp', role: 'CTO', notes: 'Wants API-first approach', created_at: '2026-05-19T07:00:00.000Z' },
  { id: '2', name: 'Sarah Jenkins', company: 'Global Tech', role: 'VP of Engineering', notes: 'Budget constraints', created_at: '2026-05-19T07:00:00.000Z' },
  { id: '3', name: 'Evelyn Reed', company: 'Vertex Analytics', role: 'CEO', notes: 'Looking for AI-driven insights and premium support', created_at: '2026-05-19T07:00:00.000Z' }
];

const defaultMemories: Memory[] = [
  { id: 'm1', client_id: '1', fact: 'Wants API-first approach', category: 'preference', confidence: 0.95, timestamp: '2026-05-19T07:00:00.000Z' },
  { id: 'm2', client_id: '1', fact: 'Using legacy systems, needs seamless migration', category: 'objection', confidence: 0.88, timestamp: '2026-05-19T07:00:00.000Z' },
  { id: 'm3', client_id: '2', fact: 'Strict budget limit of $50k Q3', category: 'preference', confidence: 0.99, timestamp: '2026-05-19T07:00:00.000Z' },
  { id: 'm4', client_id: '3', fact: 'Prioritizes data security and SOC2 compliance', category: 'preference', confidence: 0.98, timestamp: '2026-05-19T07:00:00.000Z' },
  { id: 'm5', client_id: '3', fact: 'Needs a tailored onboarding plan for her C-suite', category: 'action_item', confidence: 0.92, timestamp: '2026-05-19T07:00:00.000Z' },
  { id: 'm6', client_id: '3', fact: 'Concerned about vendor lock-in', category: 'objection', confidence: 0.85, timestamp: '2026-05-19T07:00:00.000Z' }
];

const defaultSessions: Session[] = [
  { id: 's1', client_id: '1', started_at: '2026-05-19T07:00:00.000Z' }
];

const defaultLogs: Log[] = [
  { id: 'l1', session_id: 's1', client_id: '1', model_used: 'llama-3.1-8b-instant', tokens_input: 120, tokens_output: 50, cost_usd: 0.0001, latency_ms: 250, task_complexity: 'SIMPLE', created_at: '2026-05-19T07:00:00.000Z' }
];

const defaultStats: Stats = {
  total_cost_usd: 0.0001,
  total_calls: 1,
  avg_latency_ms: 250,
  model_distribution: { 'llama-3.1-8b-instant': 1 },
  estimated_savings_vs_gpt4: 0.05
};

// Safe localStorage helper to persist data on refresh
const getLocalStorageData = <T>(key: string, defaultValue: T): T => {
  if (typeof window === 'undefined') return defaultValue;
  const stored = localStorage.getItem(key);
  if (!stored) {
    localStorage.setItem(key, JSON.stringify(defaultValue));
    return defaultValue;
  }
  try {
    return JSON.parse(stored);
  } catch {
    return defaultValue;
  }
};

const setLocalStorageData = <T>(key: string, data: T): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(key, JSON.stringify(data));
  }
};

export const getClients = async (): Promise<Client[]> => {
  return getLocalStorageData('recallos_clients', defaultClients);
};

export const createClient = async (data: Partial<Client>): Promise<Client> => {
  const clients = getLocalStorageData('recallos_clients', defaultClients);
  const memories = getLocalStorageData('recallos_memories', defaultMemories);

  const newClient: Client = {
    id: String(clients.length + 1),
    name: data.name || 'Unknown',
    company: data.company,
    role: data.role,
    email: data.email,
    notes: data.notes,
    created_at: new Date().toISOString()
  };
  clients.push(newClient);
  setLocalStorageData('recallos_clients', clients);
  
  if (data.notes) {
    memories.push({
      id: `m${memories.length + 1}`,
      client_id: newClient.id,
      fact: data.notes,
      category: 'preference',
      confidence: 1.0,
      timestamp: new Date().toISOString()
    });
    setLocalStorageData('recallos_memories', memories);
  }
  
  return newClient;
};

export const getClientMemory = async (clientId: string): Promise<Memory[]> => {
  const memories = getLocalStorageData('recallos_memories', defaultMemories);
  return memories.filter(m => m.client_id === clientId);
};

export const getClientSessions = async (clientId: string): Promise<Session[]> => {
  const sessions = getLocalStorageData('recallos_sessions', defaultSessions);
  return sessions.filter(s => s.client_id === clientId);
};

export const sendChatMessage = async (data: ChatRequest): Promise<ChatResponse> => {
  const clients = getLocalStorageData('recallos_clients', defaultClients);
  const memories = getLocalStorageData('recallos_memories', defaultMemories);
  const sessions = getLocalStorageData('recallos_sessions', defaultSessions);
  const logs = getLocalStorageData('recallos_logs', defaultLogs);
  const stats = getLocalStorageData('recallos_stats', defaultStats);

  const isComplex = data.message.toLowerCase().includes('strategy') || data.message.toLowerCase().includes('plan');
  const model = isComplex ? 'llama-3.3-70b-versatile' : 'llama-3.1-8b-instant';
  const latency = isComplex ? 1200 : 300;
  const cost = isComplex ? 0.002 : 0.0001;

  // Persist session if not already in mockSessions
  const sessionId = data.session_id || `s_${data.client_id}`;
  const sessionExists = sessions.some(s => s.id === sessionId);
  if (!sessionExists) {
    sessions.push({
      id: sessionId,
      client_id: data.client_id,
      started_at: new Date().toISOString()
    });
    setLocalStorageData('recallos_sessions', sessions);
  }
  
  stats.total_calls++;
  stats.total_cost_usd += cost;
  stats.avg_latency_ms = ((stats.avg_latency_ms * (stats.total_calls - 1)) + latency) / stats.total_calls;
  stats.model_distribution[model] = (stats.model_distribution[model] || 0) + 1;
  stats.estimated_savings_vs_gpt4 += isComplex ? 0.05 : 0.01;
  setLocalStorageData('recallos_stats', stats);

  logs.unshift({
    id: `l${logs.length + 1}`,
    session_id: sessionId,
    client_id: data.client_id,
    model_used: model,
    tokens_input: data.message.length,
    tokens_output: data.message.length * 2,
    cost_usd: cost,
    latency_ms: latency,
    task_complexity: isComplex ? 'COMPLEX' : 'SIMPLE',
    created_at: new Date().toISOString()
  });
  setLocalStorageData('recallos_logs', logs);

  // Find current client context
  const client = clients.find(c => c.id === data.client_id);
  const clientName = client?.name || "there";
  const clientCompany = client?.company || "your organization";
  const clientRole = client?.role || "key stakeholder";

  // Simulate dynamic memory extraction
  const msgLower = data.message.toLowerCase();
  if (msgLower.length > 5) {
    let category: 'preference' | 'event' | 'objection' | 'action_item' = 'preference';
    
    // Spelling variations / typo checking for "meeting" or "schedule"
    const isObjection = msgLower.includes('no') || msgLower.includes('but') || msgLower.includes('expensive') || msgLower.includes('cost') || msgLower.includes('budget');
    const isEvent = msgLower.includes('meeting') || msgLower.includes('meting') || msgLower.includes('call') || msgLower.includes('tomorrow') || msgLower.includes('schedule') || msgLower.includes('sedule') || msgLower.includes('sechdule') || msgLower.includes('schedul') || msgLower.includes('appoint') || msgLower.includes('calendar') || msgLower.includes('meet');
    const isActionItem = msgLower.includes('need') || msgLower.includes('want') || msgLower.includes('must') || msgLower.includes('action');

    if (isObjection) category = 'objection';
    else if (isEvent) category = 'event';
    else if (isActionItem) category = 'action_item';

    memories.unshift({
      id: `m${memories.length + 1}`,
      client_id: data.client_id,
      fact: `Extracted from chat: "${data.message.substring(0, 40)}${data.message.length > 40 ? '...' : ''}"`,
      category,
      confidence: 0.82 + (Math.random() * 0.15),
      timestamp: new Date().toISOString()
    });
    setLocalStorageData('recallos_memories', memories);
  }

  // Generate highly contextual conversational dynamic response
  let responseText = "";
  
  const isHello = msgLower.includes('hello') || msgLower.includes('hi');
  const isCost = msgLower.includes('cost') || msgLower.includes('budget') || msgLower.includes('expensive');
  const isMeeting = msgLower.includes('meeting') || msgLower.includes('meting') || msgLower.includes('call') || msgLower.includes('schedule') || msgLower.includes('sedule') || msgLower.includes('sechdule') || msgLower.includes('tomorrow');
  const isMigration = msgLower.includes('migration') || msgLower.includes('legacy') || msgLower.includes('api');

  if (isComplex) {
    responseText = `Here is a drafted multi-step negotiation and migration strategy for ${clientName} (${clientCompany}):

1. **Acknowledge Constraints**: Acknowledge current objections regarding "${client?.notes || 'budget/infrastructure migration'}".
2. **API-First Architecture Demonstration**: Provide a dedicated sandbox environment showcasing our backward-compatibility flags.
3. **Structured Tiered Pricing**: Propose a modular pricing schedule starting under their limit, scaling up as integration finishes.
4. **C-Suite Alignment**: Set up a 15-minute alignment sync to review security documentation and technical migration timelines.`;
  } else if (isHello) {
    responseText = `Hi ${clientName}, thanks for reaching out. As the ${clientRole} at ${clientCompany}, we want to make sure we support your goals. How can I assist you with your integration options or address any concerns today?`;
  } else if (isCost) {
    responseText = `I completely understand the budget considerations for ${clientCompany}. We offer tier-based pricing structures designed to scale with your volume. I can prepare a custom quote that stays well within your guidelines.`;
  } else if (isMeeting) {
    responseText = `I've noted that scheduling a call is a priority. Let's arrange a 15-minute sync to finalize the onboarding plan for ${clientCompany} and address any technical objections directly.`;
  } else if (isMigration) {
    responseText = `Regarding your infrastructure setup, we prioritize clean RESTful APIs. Our migration path features backward-compatibility flags so your legacy setup won't experience any downtime.`;
  } else {
    responseText = `I have updated the relationship profile for ${clientName} with this context. We will factor this into our next strategy session. Let me know if there's anything else you'd like to add!`;
  }

  return {
    response: responseText,
    model_used: model,
    tokens: 150,
    cost_usd: cost,
    latency_ms: latency,
    memories_recalled: memories.filter(m => m.client_id === data.client_id),
    session_id: sessionId
  };
};

export const generateFollowUp = async (data: FollowUpRequest): Promise<FollowUpResponse> => {
  const clients = getLocalStorageData('recallos_clients', defaultClients);
  const memories = getLocalStorageData('recallos_memories', defaultMemories);

  const client = clients.find(c => c.id === data.client_id);
  const clientName = client?.name || "there";
  const clientCompany = client?.company || "your organization";
  const clientRole = client?.role || "partner";

  const clientMemories = memories.filter(m => m.client_id === data.client_id);
  const memoryTexts = clientMemories.map(m => m.fact);

  let bodyText = `Hi ${clientName},\n\nIt was a pleasure speaking with you regarding ${clientCompany}. As the ${clientRole}, your feedback is invaluable to us.\n\n`;
  
  if (memoryTexts.length > 0) {
    bodyText += `Based on our notes, we are actively tracking the following details for your integration:\n`;
    clientMemories.slice(0, 3).forEach(m => {
      bodyText += `- [${m.category.toUpperCase()}] ${m.fact}\n`;
    });
    bodyText += `\nWe are committed to addressing these points to ensure a seamless alignment. Let's align on next steps later this week.\n\n`;
  } else {
    bodyText += `I've initialized your profile and set up the context router. I'll reach out shortly with a tailored migration and onboarding plan.\n\n`;
  }

  bodyText += `Best regards,\nRecallOS Partner Relations Team`;

  return {
    subject: `Strategy Sync & Follow-up: ${clientCompany}`,
    body: bodyText,
    memory_sources_used: memoryTexts.slice(0, 2)
  };
};

export const getStats = async (): Promise<Stats> => {
  return getLocalStorageData('recallos_stats', defaultStats);
};

export const getLogs = async (clientId?: string): Promise<Log[]> => {
  const logs = getLocalStorageData('recallos_logs', defaultLogs);
  if (clientId) {
    return logs.filter(l => l.client_id === clientId);
  }
  return [...logs];
};

const api = {
  getClients,
  createClient,
  getClientMemory,
  getClientSessions,
  sendChatMessage,
  generateFollowUp,
  getStats,
  getLogs
};

export default api;
