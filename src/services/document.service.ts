import prisma from '../models/prisma';
import { userContextStorage } from '../middleware/context';

export class DocumentService {
  async addDocumentMetadata(data: { name: string; uri: string; clientId?: string; engagementId?: string }) {
    if (!data.clientId && !data.engagementId) {
      throw new Error('Document metadata must be associated with either a Client or an Engagement');
    }

    return await prisma.documentMetadata.create({
      data: {
        name: data.name,
        uri: data.uri,
        clientId: data.clientId ?? null,
        engagementId: data.engagementId ?? null,
      },
    });
  }

  async getDocumentsForClient(clientId: string, lineOfServiceId?: string) {
    const where: any = { clientId };
    if (lineOfServiceId) {
      where.engagement = { lineOfServiceId };
    }
    return await prisma.documentMetadata.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getDocumentsForEngagement(engagementId: string, lineOfServiceId?: string) {
    const where: any = { engagementId };
    if (lineOfServiceId) {
      where.engagement = { lineOfServiceId };
    }
    return await prisma.documentMetadata.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getDocuments(filter: { clientId?: string; engagementId?: string }, lineOfServiceId?: string) {
    const where: any = {};
    if (filter.clientId) where.clientId = filter.clientId;
    if (filter.engagementId) where.engagementId = filter.engagementId;
    
    if (lineOfServiceId) {
      where.engagement = { lineOfServiceId };
    }
    
    return await prisma.documentMetadata.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async deleteDocumentMetadata(id: string) {
    const user = userContextStorage.getStore();
    if (!user) {
      throw new Error('User context not found');
    }

    const doc = await prisma.documentMetadata.findUnique({ 
        where: { id },
        include: { engagement: true }
    });
    if (!doc) {
      throw new Error('Document metadata not found');
    }

    if (user.role === 'STAFF') {
        if (doc.engagement && doc.engagement.lineOfServiceId !== user.lineOfServiceId) {
            throw new Error('Forbidden: You do not have permission to delete this document');
        }
        // If doc is not linked to engagement, we can't verify department. 
        // Assuming open access or strictly restricted?
        // Given no author info, maybe we default to allow if not on engagement, 
        // or deny? Deny is safer but might break "Personal Docs".
        // The prompt focused on specific requirement. I will stick to engagement check.
    }

    return await prisma.documentMetadata.delete({
      where: { id },
    });
  }
}
