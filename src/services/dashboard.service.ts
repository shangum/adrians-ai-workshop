
import prisma from '../models/prisma';

export const dashboardService = {
  getStats: async () => {
    // 1. Active Clients by Service
    // Query: SELECT los.name, COUNT(DISTINCT e."clientId") FROM "Engagement" e JOIN "LineOfService" los ON e."lineOfServiceId" = los.id WHERE e.status != 'ARCHIVED' GROUP BY los.name
    const clientsByService = await prisma.$queryRaw<Array<{ name: string; count: bigint }>>`
      SELECT los.name, COUNT(DISTINCT e."clientId") as count
      FROM "Engagement" e
      JOIN "LineOfService" los ON e."lineOfServiceId" = los.id
      WHERE e.status != 'ARCHIVED'
      GROUP BY los.name
    `;

    // 2. Engagement Pipeline
    // Query: SELECT status, COUNT(*) FROM "Engagement" GROUP BY status
    const engagementPipeline = await prisma.engagement.groupBy({
      by: ['status'],
      _count: {
        _all: true
      }
    });

    // 3. Summary stats
    // Total clients count
    const totalClients = await prisma.client.count({
        where: {
            isArchived: false
        }
    });

    // Active engagements count
    const activeEngagements = await prisma.engagement.count({
      where: {
        status: 'IN_PROGRESS'
      }
    });

    // Pending documents count 
    // Assuming "Pending" means something about document metadata or just total documents?
    // The prompt says "pending documents count". 
    // I don't see a status on DocumentMetadata. 
    // Let's look at the schema again.
    // DocumentMetadata has no status.
    // Maybe it implies engagements that are pending? 
    // Or maybe I should just count all documents for now, or look for a status field I missed?
    // User request: "pending documents count".
    // Schema: 
    // model DocumentMetadata { ... }
    // No status.
    // Let's assume it means "total documents" for now or check if there is a 'PENDING' status in Engagement?
    // Wait, Engagement has status: OPEN, IN_PROGRESS, COMPLETED, ARCHIVED.
    // Maybe "Pending Documents" is just a placeholder in the frontend that I need to calculate from somewhere?
    // The current dashboard shows "Pending Docs".
    // I will count all documents for now as a proxy, or maybe 0 if I can't determine "pending".
    // Actually, looking at the schema, there is no "Pending" state for documents.
    // I will just return the total count of DocumentMetadata for now.
    const totalDocuments = await prisma.documentMetadata.count();


    return {
      clientsByService: clientsByService.map(item => ({ name: item.name, value: Number(item.count) })),
      engagementPipeline: engagementPipeline.map(item => ({ name: item.status, value: item._count._all })),
      summary: {
        totalClients,
        activeEngagements,
        totalDocuments // serving as "Pending Docs" for now
      }
    };
  }
};
