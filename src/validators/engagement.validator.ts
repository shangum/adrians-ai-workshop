import { z } from 'zod';

export const createEngagementSchema = z.object({
  clientId: z.string().uuid("Invalid Client ID"),
  lineOfServiceId: z.string().uuid("Invalid Line of Service ID"),
  status: z.enum(['OPEN', 'IN_PROGRESS', 'COMPLETED', 'ARCHIVED']).optional(),
  startDate: z.string().datetime().optional(), // Accepting ISO strings for dates
  endDate: z.string().datetime().optional(),
});

export const updateEngagementSchema = createEngagementSchema.partial();
