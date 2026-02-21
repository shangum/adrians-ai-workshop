import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import dotenv from 'dotenv';
import { userContextStorage } from '../middleware/context';

dotenv.config();

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prismaBase = new PrismaClient({ adapter });

export const prisma = prismaBase.$extends({
  query: {
    client: {
      async create({ model, operation, args, query }) {
        const result = await query(args);
        if (result.id) await logAudit('Client', result.id, 'CREATE', result);
        return result;
      },
      async update({ model, operation, args, query }) {
        const result = await query(args);
        if (result.id) await logAudit('Client', result.id, 'UPDATE', args.data);
        return result;
      },
      async delete({ model, operation, args, query }) {
        const result = await query(args);
        if (result.id) await logAudit('Client', result.id, 'DELETE', result);
        return result;
      },
    },
    engagement: {
      async create({ model, operation, args, query }) {
        const result = await query(args);
        if (result.id) await logAudit('Engagement', result.id, 'CREATE', result);
        return result;
      },
      async update({ model, operation, args, query }) {
        const result = await query(args);
        if (result.id) await logAudit('Engagement', result.id, 'UPDATE', args.data);
        return result;
      },
      async delete({ model, operation, args, query }) {
        const result = await query(args);
        if (result.id) await logAudit('Engagement', result.id, 'DELETE', result);
        return result;
      },
    },
    note: {
      async create({ model, operation, args, query }) {
        const result = await query(args);
        if (result.id) await logAudit('Note', result.id, 'CREATE', result);
        return result;
      },
      async update({ model, operation, args, query }) {
        const result = await query(args);
        if (result.id) await logAudit('Note', result.id, 'UPDATE', args.data);
        return result;
      },
      async delete({ model, operation, args, query }) {
        const result = await query(args);
        if (result.id) await logAudit('Note', result.id, 'DELETE', result);
        return result;
      },
    },
    documentMetadata: {
      async create({ model, operation, args, query }) {
        const result = await query(args);
        if (result.id) await logAudit('DocumentMetadata', result.id, 'CREATE', result);
        return result;
      },
      async update({ model, operation, args, query }) {
        const result = await query(args);
        if (result.id) await logAudit('DocumentMetadata', result.id, 'UPDATE', args.data);
        return result;
      },
      async delete({ model, operation, args, query }) {
        const result = await query(args);
        if (result.id) await logAudit('DocumentMetadata', result.id, 'DELETE', result);
        return result;
      },
    },
  },
});

async function logAudit(entityName: string, entityId: string, action: string, payload: any) {
  const user = userContextStorage.getStore();
  
  try {
    // Use prismaBase to avoid infinite recursion
    await prismaBase.auditLog.create({
      data: {
        entityName,
        entityId,
        action,
        userId: user?.id || null,
        payload: payload ? JSON.parse(JSON.stringify(payload)) : null,
      },
    });
  } catch (error) {
    console.error('Audit log write failed:', error);
  }
}

export default prisma;
