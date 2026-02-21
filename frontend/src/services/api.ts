import axios from 'axios';
import type { Client, Engagement, Note, DocumentMetadata, LineOfService, DashboardStats } from '../types';
import { getCurrentUserId } from './auth';

const API_BASE_URL = 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add request interceptor to include x-user-id header
api.interceptors.request.use((config) => {
  config.headers['x-user-id'] = getCurrentUserId();
  return config;
});

export const clientService = {
  getClients: async () => {
    const response = await api.get<Client[]>('/clients');
    return response.data;
  },
  getClient: async (id: string) => {
    const response = await api.get<Client>(`/clients/${id}`);
    return response.data;
  },
  createClient: async (data: Partial<Client>) => {
    const response = await api.post<Client>('/clients', data);
    return response.data;
  },
  updateClient: async (id: string, data: Partial<Client>) => {
    const response = await api.put<Client>(`/clients/${id}`, data);
    return response.data;
  },
  deleteClient: async (id: string) => {
    await api.delete(`/clients/${id}`);
  },
};

export const engagementService = {
  getEngagements: async () => {
    const response = await api.get<Engagement[]>('/engagements');
    return response.data;
  },
};

export const noteService = {
  getNotes: async (clientId?: string, engagementId?: string) => {
    const params = { clientId, engagementId };
    const response = await api.get<Note[]>('/notes', { params });
    return response.data;
  },
  createNote: async (data: any) => {
    const response = await api.post<Note>('/notes', data);
    return response.data;
  },
};

export const documentService = {
  getDocuments: async (clientId?: string, engagementId?: string) => {
    const params = { clientId, engagementId };
    const response = await api.get<DocumentMetadata[]>('/documents', { params });
    return response.data;
  },
  createDocumentMetadata: async (data: any) => {
    const response = await api.post<DocumentMetadata>('/documents', data);
    return response.data;
  },
};

export const serviceLineService = {
  getServiceLines: async () => {
    const response = await api.get<LineOfService[]>('/lines-of-service');
    return response.data;
  },
};

export const dashboardService = {
  getStats: async () => {
    const response = await api.get<DashboardStats>('/dashboard');
    return response.data;
  },
};

export default api;
