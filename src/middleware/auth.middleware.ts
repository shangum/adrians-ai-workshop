import { Request, Response, NextFunction } from 'express';
import prisma from '../models/prisma';
import { userContextStorage } from './context';
import jwt from 'jsonwebtoken';
import { config } from '../config/config';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: string;
    lineOfServiceId: string | null;
  };
}

export const authMiddleware = async (req: AuthRequest, res: Response, next: NextFunction) => {
  // Allow OPTIONS requests for CORS preflight
  if (req.method === 'OPTIONS') {
    return next();
  }

  // Development fallback: Trust x-user-id header if in development mode
  if (config.NODE_ENV === 'development' && req.headers['x-user-id']) {
    const userId = req.headers['x-user-id'] as string;
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          role: true,
          lineOfServiceId: true,
        },
      });

      if (user) {
        req.user = user as any; // Cast to match expected structure if needed, or rely on Prisma types
        // Run the rest of the request in the context of this user
        userContextStorage.run(user, () => {
          next();
        });
        return;
      }
      // If user not found, fall through to JWT check (or fail there)
    } catch (error) {
      // Ignore error and fall through to JWT check
      console.warn('Dev auth fallback failed', error);
    }
  }

  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: No token provided' });
    return; 
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, config.JWT_SECRET) as { id: string; role: string };
    
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        role: true,
        lineOfServiceId: true,
      },
    });

    if (!user) {
      res.status(401).json({ error: 'Unauthorized: User not found' });
      return;
    }

    req.user = user;
    
    // Run the rest of the request in the context of this user
    userContextStorage.run(user, () => {
      next();
    });
  } catch (error) {
    res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};

