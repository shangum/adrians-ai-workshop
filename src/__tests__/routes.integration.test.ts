import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { prisma } from '../models/prisma';

// Mock Prisma
vi.mock('../models/prisma', () => ({
  prisma: {
    client: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
    },
    user: {
      findUnique: vi.fn(), 
    },
    // Add other models as needed
  },
}));

// Mock Auth Middleware
vi.mock('../middleware/auth.middleware', () => ({
  authMiddleware: (req, res, next) => {
    // Mock authenticated user
    req.user = { id: 'test-user', role: 'ADMIN', lineOfServiceId: null };
    next();
  },
}));

// Mock RBAC Middleware
vi.mock('../middleware/rbac.middleware', () => ({
  rbacMiddleware: (req, res, next) => {
    next();
  },
}));

import app from '../app';

describe('Routes Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('GET /health', () => {
    it('should return 200 OK', async () => {
      const response = await request(app).get('/health');
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ status: 'OK', message: 'API is running' });
    });
  });

  describe('GET /api/clients', () => {
    it('should return list of clients', async () => {
      const mockClients = [{ id: '1', name: 'Test Client', isArchived: false, engagements: [] }];
      vi.mocked(prisma.client.findMany).mockResolvedValue(mockClients as any);

      const response = await request(app).get('/api/clients');
      
      expect(response.status).toBe(200);
      expect(response.body).toEqual(expect.arrayContaining([expect.objectContaining({ name: 'Test Client' })]));
    });
  });
});

