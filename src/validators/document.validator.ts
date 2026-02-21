import { z } from 'zod';

export const createDocumentSchema = z.object({
  name: z.string().min(1, "Name is required"),
  uri: z.string().url("Invalid URI format"),
  clientId: z.string().uuid("Invalid Client ID").optional(),
  engagementId: z.string().uuid("Invalid Engagement ID").optional(),
});

export const updateDocumentSchema = createDocumentSchema.partial();
