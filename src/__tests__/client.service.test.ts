import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ClientService } from '../services/client.service';
import { prisma } from '../models/prisma';
import { userContextStorage } from '../middleware/context';

// Mock dependencies
vi.mock('../models/prisma', () => ({
  prisma: {
    client: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    engagement: {
      findFirst: vi.fn(),
      create: vi.fn(),
    }
  },
}));

vi.mock('../middleware/context', () => ({
  userContextStorage: {
    getStore: vi.fn(),
  },
}));

describe('ClientService', () => {
  let service: ClientService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new ClientService();
  });

  describe('createClient', () => {
    it('should create a client successfully', async () => {
      const mockData = {
        name: 'Test Client',
        email: 'test@example.com',
        serviceLineIds: []
      };
      
      const mockCreatedClient = { id: '1', ...mockData };
      
      // Mock unique checks returning null (no duplicates)
      vi.mocked(prisma.client.findUnique).mockResolvedValue(null);
      vi.mocked(prisma.client.create).mockResolvedValue(mockCreatedClient as any);

      const result = await service.createClient(mockData);

      expect(prisma.client.findUnique).toHaveBeenCalledWith({ where: { email: mockData.email } });
      expect(prisma.client.create).toHaveBeenCalled();
      expect(result).toEqual(mockCreatedClient);
    });

    it('should throw error if email already exists', async () => {
      const mockData = { name: 'Test Client', email: 'existing@example.com' };
      
      vi.mocked(prisma.client.findUnique).mockResolvedValue({ id: '2', email: 'existing@example.com' } as any);

      await expect(service.createClient(mockData)).rejects.toThrow('Client with this email already exists');
    });
  });

  describe('getAllClients', () => {
    it('should return all clients', async () => {
      const mockClients = [{ id: '1', name: 'Client 1' }];
      vi.mocked(prisma.client.findMany).mockResolvedValue(mockClients as any);

      const result = await service.getAllClients();

      expect(result).toEqual(mockClients);
      expect(prisma.client.findMany).toHaveBeenCalledWith(expect.objectContaining({
        where: { isArchived: false }
      }));
    });
  });

  describe('updateClient', () => {
    it('should update client successfully', async () => {
      const clientId = '1';
      const updateData = { name: 'Updated Name', email: 'updated@example.com' };
      
      // Email check returns null
      vi.mocked(prisma.client.findFirst).mockResolvedValue(null);
      vi.mocked(prisma.client.update).mockResolvedValue({ id: clientId, ...updateData } as any);

      const result = await service.updateClient(clientId, updateData);

      expect(result.name).toBe('Updated Name');
      expect(prisma.client.update).toHaveBeenCalledWith(expect.objectContaining({
        where: { id: clientId },
        data: expect.objectContaining({ name: 'Updated Name' })
      }));
    });
  });

  describe('archiveClient', () => {
    it('should archive a client', async () => {
      const clientId = '1';
      vi.mocked(prisma.client.update).mockResolvedValue({ id: clientId, isArchived: true } as any);

      await service.archiveClient(clientId);

      expect(prisma.client.update).toHaveBeenCalledWith({
        where: { id: clientId },
        data: { isArchived: true }
      });
    });
  });
});
