import { Client, ChatRequest, FollowUpRequest, Memory, Session, ChatResponse, FollowUpResponse, Log, Stats } from './types';

// Mock Data
let mockClients: Client[] = [
  { id: '1', name: 'Marcus Webb', company: 'Acme Corp', role: 'CTO', notes: 'Wants API-first approach', created_at: new Date().toISOString() },
  { id: '2', name: 'Sarah Jenkins', company: 'Global Tech', role: 'VP of Engineering', notes: 'Budget constraints', created_at: new Date().toISOString() },
  { id: '3', name: 'Evelyn Reed', company: 'Vertex Analytics', role: 'CEO', notes: 'Looking for AI-driven insights and premium support', created_at: new Date().toISOString() }
];

let mockMemories: Memory[] = [
  { id: 'm1', client_id: '1', fact: 'Wants API-first approach', category: 'preference', confidence: 0.95, timestamp: new Date().toISOString() },
  { id: 'm2', client_id: '1', fact: 'Using legacy systems, needs seamless migration', category: 'objection', confidence: 0.88, timestamp: new Date().toISOString() },
  { id: 'm3', client_id: '2', fact: 'Strict budget limit of $50k Q3', category: 'preference', confidence: 0.99, timestamp: new Date().toISOString() },
  { id: 'm4', client_id: '3', fact: 'Prioritizes data security and SOC2 compliance', category: 'preference', confidence: 0.98, timestamp: new Date().toISOString() },
  { id: 'm5', client_id: '3', fact: 'Needs a tailored onboarding plan for her C-suite', category: 'action_item', confidence: 0.92, timestamp: new Date().toISOString() },
  { id: 'm6', client_id: '3', fact: 'Concerned about vendor lock-in', category: 'objection', confidence: 0.85, timestamp: new Date().toISOString() }
];

let mockSessions: Session[] = [
  { id: 's1', client_id: '1', started_at: new Date().toISOString() }
];

let mockLogs: Log[] = [
  { id: 'l1', session_id: 's1', client_id: '1', model_used: 'llama-3.1-8b-instant', tokens_input: 120, tokens_output: 50, cost_usd: 0.0001, latency_ms: 250, task_complexity: 'SIMPLE', created_at: new Date().toISOString() }
];

let mockStats: Stats = {
  total_cost_usd: 0.0001,
  total_calls: 1,
  avg_latency_ms: 250,
  model_distribution: { 'llama-3.1-8b-instant': 1 },
  estimated_savings_vs_gpt4: 0.05
};

export const getClients = async () => {
  return [...mockClients];
};

export const createClient = async (data: Partial<Client>) => {
  const newClient: Client = {
    id: String(mockClients.length + 1),
    name: data.name || 'Unknown',
    company: data.company,
    role: data.role,
    email: data.email,
    notes: data.notes,
    created_at: new Date().toISOString()
  };
  mockClients.push(newClient);
  
  if (data.notes) {
    mockMemories.push({
      id: `m${mockMemories.length + 1}`,
      client_id: newClient.id,
      fact: data.notes,
      category: 'preference',
      confidence: 1.0,
      timestamp: new Date().toISOString()
    });
  }
  
  return newClient;
};

export const getClientMemory = async (clientId: string) => {
  return mockMemories.filter(m => m.client_id === clientId);
};

export const getClientSessions = async (clientId: string) => {
  return mockSessions.filter(s => s.client_id === clientId);
};

export const sendChatMessage = async (data: ChatRequest): Promise<ChatResponse> => {
  let isComplex = data.message.toLowerCase().includes('strategy') || data.message.toLowerCase().includes('plan');
  let model = isComplex ? 'llama-3.3-70b-versatile' : 'llama-3.1-8b-instant';
  let latency = isComplex ? 1200 : 300;
  let cost = isComplex ? 0.002 : 0.0001;

  // Persist session if not already in mockSessions
  const sessionId = data.session_id || `s_${data.client_id}`;
  const sessionExists = mockSessions.some(s => s.id === sessionId);
  if (!sessionExists) {
    mockSessions.push({
      id: sessionId,
      client_id: data.client_id,
      started_at: new Date().toISOString()
    });
  }
  
  mockStats.total_calls++;
  mockStats.total_cost_usd += cost;
  mockStats.avg_latency_ms = ((mockStats.avg_latency_ms * (mockStats.total_calls - 1)) + latency) / mockStats.total_calls;
  mockStats.model_distribution[model] = (mockStats.model_distribution[model] || 0) + 1;
  mockStats.estimated_savings_vs_gpt4 += isComplex ? 0.05 : 0.01;

  mockLogs.unshift({
    id: `l${mockLogs.length + 1}`,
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

  // Find current client context
  const client = mockClients.find(c => c.id === data.client_id);
  const clientName = client?.name || "there";
  const clientCompany = client?.company || "your organization";
  const clientRole = client?.role || "key stakeholder";

  // Simulate dynamic memory extraction
  const msgLower = data.message.toLowerCase();
  if (msgLower.length > 5) {
    let category: 'preference' | 'event' | 'objection' | 'action_item' = 'preference';
    if (msgLower.includes('no') || msgLower.includes('but') || msgLower.includes('expensive') || msgLower.includes('cost') || msgLower.includes('budget')) category = 'objection';
    else if (msgLower.includes('meeting') || msgLower.includes('call') || msgLower.includes('tomorrow') || msgLower.includes('schedule')) category = 'event';
    else if (msgLower.includes('need') || msgLower.includes('want') || msgLower.includes('must') || msgLower.includes('action')) category = 'action_item';

    mockMemories.unshift({
      id: `m${mockMemories.length + 1}`,
      client_id: data.client_id,
      fact: `Extracted from chat: "${data.message.substring(0, 40)}${data.message.length > 40 ? '...' : ''}"`,
      category,
      confidence: 0.82 + (Math.random() * 0.15),
      timestamp: new Date().toISOString()
    });
  }

  // Generate highly contextual conversational dynamic response
  let responseText = `Hi ${clientName}, thanks for reaching out. As the ${clientRole} at ${clientCompany}, we want to make sure we support your goals. `;
  
  if (msgLower.includes('hello') || msgLower.includes('hi')) {
    responseText += `How can I assist you with your integration options or address any concerns today?`;
  } else if (msgLower.includes('cost') || msgLower.includes('budget') || msgLower.includes('expensive')) {
    responseText += `I completely understand the budget considerations. We offer tier-based pricing structures designed to scale with your volume. I can prepare a custom quote that stays well within your guidelines.`;
  } else if (msgLower.includes('meeting') || msgLower.includes('call') || msgLower.includes('schedule') || msgLower.includes('tomorrow')) {
    responseText += `I've noted that scheduling a call is a priority. Let's arrange a 15-minute sync to finalize the onboarding plan and address any technical objections directly.`;
  } else if (msgLower.includes('migration') || msgLower.includes('legacy') || msgLower.includes('api')) {
    responseText += `Regarding your infrastructure setup, we prioritize clean RESTful APIs. Our migration path features backward-compatibility flags so your legacy setup won't experience any downtime.`;
  } else {
    responseText += `That is a solid point. I have saved this context to your relationship profile so we can factor it into our next strategy session. Is there anything else you want to note?`;
  }

  return {
    response: responseText,
    model_used: model,
    tokens: 150,
    cost_usd: cost,
    latency_ms: latency,
    memories_recalled: mockMemories.filter(m => m.client_id === data.client_id),
    session_id: sessionId
  };
};

export const generateFollowUp = async (data: FollowUpRequest): Promise<FollowUpResponse> => {
  const client = mockClients.find(c => c.id === data.client_id);
  const clientName = client?.name || "there";
  const clientCompany = client?.company || "your organization";
  const clientRole = client?.role || "partner";

  const clientMemories = mockMemories.filter(m => m.client_id === data.client_id);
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

  bodyText += `Best regards,\nMemoryAI Partner Relations Team`;

  return {
    subject: `Strategy Sync & Follow-up: ${clientCompany}`,
    body: bodyText,
    memory_sources_used: memoryTexts.slice(0, 2)
  };
};

export const getStats = async () => {
  return { ...mockStats };
};

export const getLogs = async (clientId?: string) => {
  if (clientId) {
    return mockLogs.filter(l => l.client_id === clientId);
  }
  return [...mockLogs];
};

export default {};
