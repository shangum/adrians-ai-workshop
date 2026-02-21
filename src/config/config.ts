import dotenv from 'dotenv';
import { z } from 'zod';

// Load environment variables from .env file
dotenv.config();

const envSchema = z.object({
  // Node Environment
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  
  // Server Port
  PORT: z.coerce.number().default(3000),
  
  // Database Configuration
  DATABASE_URL: z.string().url(),
  
  // Security
  JWT_SECRET: z.string().min(32, { message: "JWT_SECRET must be at least 32 characters long" }),
  JWT_EXPIRES_IN: z.string().default('1d'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  
  // Langflow Integration
  LANGFLOW_API_URL: z.string().url().optional(),
  LANGFLOW_API_KEY: z.string().optional(),
});

// Validate environment variables
const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error('❌ Invalid environment variables:', result.error.format());
  process.exit(1);
}

export const config = result.data;

export type Config = z.infer<typeof envSchema>;
