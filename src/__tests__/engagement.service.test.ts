import { describe, it, expect, vi, beforeEach } from 'vitest';
import { EngagementService } from '../services/engagement.service';
import { prisma } from '../models/prisma';
import { userContextStorage } from '../middleware/context';

// Mock dependencies
vi.mock('../models/prisma', () => ({
  prisma: {
    engagement: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(), // Make sure delete is mocked
    },
    client: {
      findUnique: vi.fn(),
    },
    lineOfService: {
      findUnique: vi.fn(),
    },
    user: {
      findUnique: vi.fn(),
    }
  },
}));

vi.mock('../middleware/context', () => ({
  userContextStorage: {
    getStore: vi.fn(),
  },
}));

describe('EngagementService', () => {
  let service: EngagementService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new EngagementService();
  });

  describe('createEngagement', () => {
    it('should create an engagement successfully', async () => {
      const mockData = {
        clientId: 'client-1',
        lineOfServiceId: 'los-1',
        ownerId: 'user-1'
      };

      vi.mocked(prisma.client.findUnique).mockResolvedValue({ id: 'client-1' } as any);
      vi.mocked(prisma.lineOfService.findUnique).mockResolvedValue({ id: 'los-1' } as any);
      vi.mocked(prisma.user.findUnique).mockResolvedValue({ id: 'user-1' } as any); // Mock owner check
      vi.mocked(prisma.engagement.create).mockResolvedValue({ id: 'eng-1', ...mockData } as any);
      
      // Mock user context as Admin or matching LOS
      vi.mocked(userContextStorage.getStore).mockReturnValue({ id: 'u1', role: 'ADMIN', lineOfServiceId: null });

      const result = await service.createEngagement(mockData);

      expect(result.id).toBe('eng-1');
      expect(prisma.engagement.create).toHaveBeenCalled();
    });

    it('should prevent STAFF from creating engagement for different LOS', async () => {
      const mockData = {
        clientId: 'client-1',
        lineOfServiceId: 'los-2', // Different from user's LOS
      };

      vi.mocked(prisma.client.findUnique).mockResolvedValue({ id: 'client-1' } as any);
      vi.mocked(prisma.lineOfService.findUnique).mockResolvedValue({ id: 'los-2' } as any);
      
      // Mock STAFF user with different LOS
      vi.mocked(userContextStorage.getStore).mockReturnValue({ 
        id: 'u1', 
        role: 'STAFF', 
        lineOfServiceId: 'los-1' 
      });

      await expect(service.createEngagement(mockData)).rejects.toThrow('Forbidden');
    });
  });

  describe('getAllEngagements', () => {
    it('should filter by lineOfServiceId if provided', async () => {
      const mockEngagements = [{ id: 'eng-1', lineOfServiceId: 'los-1' }];
      vi.mocked(prisma.engagement.findMany).mockResolvedValue(mockEngagements as any);

      const result = await service.getAllEngagements('los-1');

      expect(result).toEqual(mockEngagements);
      expect(prisma.engagement.findMany).toHaveBeenCalledWith(expect.objectContaining({
        where: expect.objectContaining({ lineOfServiceId: 'los-1' })
      }));
    });

    it('should return all engagements if no filter provided', async () => {
       vi.mocked(prisma.engagement.findMany).mockResolvedValue([] as any);
       await service.getAllEngagements();
       expect(prisma.engagement.findMany).toHaveBeenCalledWith(expect.objectContaining({
         where: {}
       }));
    });
  });

  describe('getEngagementById', () => {
     it('should get engagement by ID with RBAC filter', async () => {
        vi.mocked(userContextStorage.getStore).mockReturnValue({ 
            id: 'u1', 
            role: 'STAFF', 
            lineOfServiceId: 'los-1' 
        } as any);

        vi.mocked(prisma.engagement.findFirst).mockResolvedValue({ id: 'eng-1', lineOfServiceId: 'los-1' } as any);

        await service.getEngagementById('eng-1');

        expect(prisma.engagement.findFirst).toHaveBeenCalledWith(expect.objectContaining({
            where: expect.objectContaining({
                lineOfServiceId: 'los-1' 
            })
        }));
     });
  });

  describe('updateEngagement', () => {
      it('should update engagement', async () => {
          const engId = 'eng-1';
          const updateData = { status: 'CLOSED' };

          vi.mocked(prisma.engagement.findFirst).mockResolvedValue({ id: engId } as any); 
          vi.mocked(prisma.engagement.update).mockResolvedValue({ id: engId, status: 'CLOSED' } as any);

          const result = await service.updateEngagement(engId, updateData);
          expect(result.status).toBe('CLOSED');
      });
  });

  describe('deleteEngagement', () => {
      it('should delete engagement', async () => {
          const engId = 'eng-1';
          vi.mocked(prisma.engagement.delete).mockResolvedValue({ id: engId } as any);

          await service.deleteEngagement(engId);

          expect(prisma.engagement.delete).toHaveBeenCalledWith({ where: { id: engId } });
      });
  });
});
