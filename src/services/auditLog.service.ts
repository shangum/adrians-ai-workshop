import prisma from '../models/prisma';

export class AuditLogService {
  static async getLogs(hours: number = 24) {
    const since = new Date(Date.now() - hours * 60 * 60 * 1000);
    return await prisma.auditLog.findMany({
      where: {
        timestamp: {
          gte: since,
        },
      },
      include: {
        user: {
          select: {
            username: true,
            role: true,
            lineOfService: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        timestamp: 'desc',
      },
    });
  }

  /**
   * Logs an action manually.
   * Note: Most audit logging is handled automatically via Prisma extension middleware (src/models/prisma.ts).
   * Use this method only for manual/explicit logging needs not covered by the middleware.
   */
  static async logAction(data: {
    entityName: string;
    entityId: string;
    action: string;
    userId?: string;
    payload?: any;
  }) {
    return await prisma.auditLog.create({
      data,
    });
  }
}
