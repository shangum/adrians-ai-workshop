import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth.middleware';

export const rbacMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
  // Allow OPTIONS requests for CORS preflight
  if (req.method === 'OPTIONS') {
    return next();
  }

  const user = req.user;

  if (!user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  // Admin and Manager can see everything
  if (user.role === 'ADMIN' || user.role === 'MANAGER') {
    return next();
  }

  // Staff users are restricted to their department
  // We'll attach the department filter to the request so controllers/services can use it
  // Or we can intercept the response, but it's better to filter at the query level.
  // For now, let's just make sure they have a department.
  if (!user.lineOfServiceId) {
    res.status(403).json({ error: 'Forbidden: User has no assigned department' });
    return;
  }

  next();
};
