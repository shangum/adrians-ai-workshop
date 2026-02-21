import prisma from '../models/prisma';
import { userContextStorage } from '../middleware/context';

export class EngagementService {
  private getAuthFilter() {
    const user = userContextStorage.getStore();
    if (user && user.role === 'STAFF' && user.lineOfServiceId) {
      return { lineOfServiceId: user.lineOfServiceId };
    }
    return {};
  }

  async getAllEngagements(lineOfServiceId?: string) {
    const whereClause: any = {};
    if (lineOfServiceId) {
      whereClause.lineOfServiceId = lineOfServiceId;
    }

    return await prisma.engagement.findMany({
      where: whereClause,
      include: {
        client: true,
        lineOfService: true,
        owner: {
          select: {
            id: true,
            username: true,
            email: true,
            role: true,
          },
        },
      },
    });
  }

  async getEngagementById(id: string) {
    return await prisma.engagement.findFirst({
      where: { 
        id,
        ...this.getAuthFilter(),
      },
      include: {
        client: true,
        lineOfService: true,
        owner: {
          select: {
            id: true,
            username: true,
            email: true,
            role: true,
          },
        },
        notes: true,
        documentMetadata: true,
      },
    });
  }

  async getEngagementsByClient(clientId: string, lineOfServiceId?: string) {
    const whereClause: any = { clientId };
    if (lineOfServiceId) {
      whereClause.lineOfServiceId = lineOfServiceId;
    }

    return await prisma.engagement.findMany({
      where: whereClause,
      include: {
        lineOfService: true,
        owner: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    });
  }

  async createEngagement(data: any) {
    const { clientId, lineOfServiceId, ownerId, status, startDate, endDate } = data;

    // Validate if client exists
    const client = await prisma.client.findUnique({ where: { id: clientId } });
    if (!client) throw new Error('Client not found');

    // Validate if line of service exists
    const los = await prisma.lineOfService.findUnique({ where: { id: lineOfServiceId } });
    if (!los) throw new Error('Line of Service not found');

    // RBAC: Staff can only create engagements for their own department
    const user = userContextStorage.getStore();
    if (user && user.role === 'STAFF' && user.lineOfServiceId !== lineOfServiceId) {
      throw new Error('Forbidden: Staff can only create engagements for their own department');
    }

    // Validate if owner (User) exists
    if (ownerId) {
      const owner = await prisma.user.findUnique({ where: { id: ownerId } });
      if (!owner) throw new Error('Owner (User) not found');
    }

    return await prisma.engagement.create({
      data: {
        clientId,
        lineOfServiceId,
        ownerId,
        status: status || 'OPEN',
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
      },
      include: {
        client: true,
        lineOfService: true,
        owner: true,
      },
    });
  }

  async updateEngagement(id: string, data: any) {
    const { status, startDate, endDate, ownerId } = data;

    // Check if engagement exists and user has access
    const existing = await this.getEngagementById(id);
    if (!existing) throw new Error('Engagement not found or access denied');

    const updateData: any = {};
    if (status) updateData.status = status;
    if (startDate) updateData.startDate = new Date(startDate);
    if (endDate) updateData.endDate = new Date(endDate);
    if (ownerId) {
       const owner = await prisma.user.findUnique({ where: { id: ownerId } });
       if (!owner) throw new Error('Owner (User) not found');
       updateData.ownerId = ownerId;
    }

    return await prisma.engagement.update({
      where: { id },
      data: updateData,
      include: {
        client: true,
        lineOfService: true,
        owner: true,
      },
    });
  }

  async deleteEngagement(id: string) {
    return await prisma.engagement.delete({
      where: { id },
    });
  }

  async getEngagementsByClientId(clientId: string) {
    return await prisma.engagement.findMany({
      where: { clientId },
      include: {
        lineOfService: true,
        owner: true,
      },
    });
  }
}
