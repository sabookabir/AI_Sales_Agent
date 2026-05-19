import axios from 'axios';
import { Client, ChatRequest, FollowUpRequest } from './types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

const api = axios.create({
  baseURL: API_BASE,
});

export const getClients = async () => {
  const res = await api.get('/clients');
  return res.data;
};

export const createClient = async (data: Partial<Client>) => {
  const res = await api.post('/clients', data);
  return res.data;
};

export const getClientMemory = async (clientId: string) => {
  const res = await api.get(`/clients/${clientId}/memory`);
  return res.data;
};

export const getClientSessions = async (clientId: string) => {
  const res = await api.get(`/clients/${clientId}/sessions`);
  return res.data;
};

export const sendChatMessage = async (data: ChatRequest) => {
  const res = await api.post('/chat', data);
  return res.data;
};

export const generateFollowUp = async (data: FollowUpRequest) => {
  const res = await api.post('/followup', data);
  return res.data;
};

export const getStats = async () => {
  const res = await api.get('/stats');
  return res.data;
};

export const getLogs = async (clientId?: string) => {
  const url = clientId ? `/logs?client_id=${clientId}` : '/logs';
  const res = await api.get(url);
  return res.data;
};

export default api;
