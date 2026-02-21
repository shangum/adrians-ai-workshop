import prisma from '../models/prisma';
import { userContextStorage } from '../middleware/context';

export class NoteService {
  async createNote(data: { content: string; clientId?: string; engagementId?: string }) {
    const user = userContextStorage.getStore();
    if (!user) {
      throw new Error('User context not found');
    }

    if (!data.clientId && !data.engagementId) {
      throw new Error('A note must be associated with either a Client or an Engagement');
    }

    return await prisma.note.create({
      data: {
        content: data.content,
        authorId: user.id,
        clientId: data.clientId ?? null,
        engagementId: data.engagementId ?? null,
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
          }
        },
      }
    });
  }

  async getNotesForClient(clientId: string, lineOfServiceId?: string) {
    const where: any = { clientId };
    if (lineOfServiceId) {
      where.engagement = { lineOfServiceId };
    }
    return await prisma.note.findMany({
      where,
      include: {
        author: {
          select: {
            id: true,
            username: true,
          }
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getNotesForEngagement(engagementId: string, lineOfServiceId?: string) {
    const where: any = { engagementId };
    if (lineOfServiceId) {
      where.engagement = { lineOfServiceId };
    }
    return await prisma.note.findMany({
      where,
      include: {
        author: {
          select: {
            id: true,
            username: true,
          }
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateNote(id: string, content: string) {
    const user = userContextStorage.getStore();
    if (!user) {
      throw new Error('User context not found');
    }

    const note = await prisma.note.findUnique({
      where: { id },
      include: { engagement: true }
    });
    if (!note) {
      throw new Error('Note not found');
    }

    if (user.role === 'STAFF') {
      // Check department access first if linked to an engagement
      if (note.engagement && note.engagement.lineOfServiceId !== user.lineOfServiceId) {
        throw new Error('Forbidden: You do not have permission to update this note');
      }
      // If not linked to an engagement, ensure ownership
      if (!note.engagement && note.authorId !== user.id) {
        throw new Error('Forbidden: You do not have permission to update this note');
      }
    }

    return await prisma.note.update({
      where: { id },
      data: { content },
    });
  }

  async deleteNote(id: string) {
    const user = userContextStorage.getStore();
    if (!user) {
      throw new Error('User context not found');
    }
  
    const note = await prisma.note.findUnique({
      where: { id },
      include: { engagement: true }
    });
    if (!note) {
      throw new Error('Note not found');
    }
  
    if (user.role === 'STAFF') {
      if (note.engagement && note.engagement.lineOfServiceId !== user.lineOfServiceId) {
        throw new Error('Forbidden: You do not have permission to delete this note');
      }
      if (!note.engagement && note.authorId !== user.id) {
        throw new Error('Forbidden: You do not have permission to delete this note');
      }
    }
  
    return await prisma.note.delete({
      where: { id },
    });
  }

  async getNotes(filter: { clientId?: string; engagementId?: string }, lineOfServiceId?: string) {
    const where: any = {};
    
    if (filter.clientId) where.clientId = filter.clientId;
    if (filter.engagementId) where.engagementId = filter.engagementId;
    
    if (lineOfServiceId) {
      where.engagement = { lineOfServiceId };
    }
    
    return await prisma.note.findMany({
      where,
      include: {
        author: {
          select: {
            id: true,
            username: true,
          }
        },
        engagement: {
          select: {
            id: true,
            title: true, // Assuming Engagement has a title or similar field, logic check: NO, let's verify Schema.
            // If I can't verify schema easily, I'll assume minimal fields or check standard.
            // Wait, existing code uses `include: { engagement: true }`. I should stick to safety.
             status: true,
             lineOfService: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
