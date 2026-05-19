import axios from 'axios';
import { Client, ChatRequest, FollowUpRequest, Memory, Session, ChatResponse, FollowUpResponse, Log, Stats } from './types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

const api = axios.create({
  baseURL: API_BASE,
});

export const getClients = async (): Promise<Client[]> => {
  const res = await api.get('/clients');
  return res.data;
};

export const createClient = async (data: Partial<Client>): Promise<Client> => {
  const res = await api.post('/clients', data);
  return res.data;
};

export const getClientMemory = async (clientId: string): Promise<Memory[]> => {
  const res = await api.get(`/clients/${clientId}/memory`);
  return res.data;
};

export const clearClientMemory = async (clientId: string): Promise<void> => {
  await api.delete(`/clients/${clientId}/memory`);
};

export const getClientSessions = async (clientId: string): Promise<Session[]> => {
  const res = await api.get(`/clients/${clientId}/sessions`);
  return res.data;
};

export const sendChatMessage = async (data: ChatRequest): Promise<ChatResponse> => {
  const res = await api.post('/chat', data);
  return res.data;
};

export const generateFollowUp = async (data: FollowUpRequest): Promise<FollowUpResponse> => {
  const res = await api.post('/followup', data);
  return res.data;
};

export const getStats = async (): Promise<Stats> => {
  const res = await api.get('/stats');
  return res.data;
};

export const getLogs = async (clientId?: string): Promise<Log[]> => {
  const params = clientId ? { client_id: clientId } : {};
  const res = await api.get('/logs', { params });
  return res.data;
};

const apiService = {
  getClients,
  createClient,
  getClientMemory,
  clearClientMemory,
  getClientSessions,
  sendChatMessage,
  generateFollowUp,
  getStats,
  getLogs
};

export default apiService;
