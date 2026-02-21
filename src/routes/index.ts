import { Router } from 'express';
import authRoutes from './auth.routes';
import clientRoutes from './client.routes';
import engagementRoutes from './engagement.routes';
import noteRoutes from './note.routes';
import documentRoutes from './document.routes';
import lineOfServiceRoutes from './lineOfService.routes';
import aiRoutes from './ai.routes';
import dashboardRoutes from './dashboard.routes';
import { authMiddleware } from '../middleware/auth.middleware';
import { rbacMiddleware } from '../middleware/rbac.middleware';

const router = Router();

// public routes
router.use('/auth', authRoutes);

// Apply security middleware to all API routes
router.use(authMiddleware);
router.use(rbacMiddleware);

router.use('/clients', clientRoutes);
router.use('/engagements', engagementRoutes);
router.use('/notes', noteRoutes);
router.use('/documents', documentRoutes);
router.use('/lines-of-service', lineOfServiceRoutes);
router.use('/ai', aiRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;
