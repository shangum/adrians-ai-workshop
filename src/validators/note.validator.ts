import { z } from 'zod';

export const createNoteSchema = z.object({
  content: z.string().min(1, "Content is required"),
  authorId: z.string().uuid("Invalid Author ID"),
  clientId: z.string().uuid("Invalid Client ID").optional(),
  engagementId: z.string().uuid("Invalid Engagement ID").optional(),
});

export const updateNoteSchema = createNoteSchema.partial();
