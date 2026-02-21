import { z } from 'zod';

export const createClientSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email format").optional(),
  taxId: z.string().optional(),
  phone: z.string().optional(),
  isArchived: z.boolean().optional(),
});

export const updateClientSchema = createClientSchema.partial();
