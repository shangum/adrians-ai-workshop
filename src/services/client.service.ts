import prisma from '../models/prisma';
import { userContextStorage } from '../middleware/context';

export class ClientService {
  private getEngagementFilter() {
    const user = userContextStorage.getStore();
    if (user && user.role === 'STAFF' && user.lineOfServiceId) {
      return { lineOfServiceId: user.lineOfServiceId };
    }
    return {};
  }

  async getAllClients() {
    return await prisma.client.findMany({
      where: { isArchived: false },
      include: {
        engagements: {
          where: this.getEngagementFilter(),
          include: {
            lineOfService: true,
          },
        },
      },
    });
  }

  async getClientById(id: string) {
    return await prisma.client.findUnique({
      where: { id },
      include: {
        engagements: {
          where: this.getEngagementFilter(),
          include: {
            lineOfService: true,
          },
        },
        notes: true,
      },
    });
  }

  async createClient(data: any) {
    const { email, taxId, serviceLineIds, ...clientData } = data;

    if (email) {
      const existing = await prisma.client.findUnique({ where: { email } });
      if (existing) throw new Error('Client with this email already exists');
    }

    if (taxId) {
      const existing = await prisma.client.findUnique({ where: { taxId } });
      if (existing) throw new Error('Client with this Tax ID already exists');
    }

    return await prisma.client.create({
      data: {
        ...clientData,
        email,
        taxId,
        engagements: serviceLineIds?.length > 0 ? {
          create: serviceLineIds.map((id: string) => ({
            lineOfServiceId: id,
          })),
        } : undefined,
      },
      include: {
        engagements: true,
      },
    });
  }

  async updateClient(id: string, data: any) {
    const { email, taxId, serviceLineIds, ...clientData } = data;

    // Check email uniqueness if changing
    if (email) {
      const existing = await prisma.client.findFirst({
        where: { email, NOT: { id } },
      });
      if (existing) throw new Error('Another client with this email already exists');
    }

    // Check taxId uniqueness if changing
    if (taxId) {
      const existing = await prisma.client.findFirst({
        where: { taxId, NOT: { id } },
      });
      if (existing) throw new Error('Another client with this Tax ID already exists');
    }

    // Handle service associations (PBI-7)
    // For simplicity, we'll just add new ones if they don't exist
    // A more robust implementation might sync the list
    if (serviceLineIds?.length > 0) {
      for (const lineOfServiceId of serviceLineIds) {
        const existingEngagement = await prisma.engagement.findFirst({
          where: { clientId: id, lineOfServiceId },
        });
        if (!existingEngagement) {
          await prisma.engagement.create({
            data: {
              clientId: id,
              lineOfServiceId,
            },
          });
        }
      }
    }

    return await prisma.client.update({
      where: { id },
      data: {
        ...clientData,
        email,
        taxId,
      },
      include: {
        engagements: true,
      },
    });
  }

  async archiveClient(id: string) {
    return await prisma.client.update({
      where: { id },
      data: { isArchived: true },
    });
  }
}
