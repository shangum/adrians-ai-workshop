import { Router, Response } from 'express';
import { AIService } from '../services/ai.service';
import { AuthRequest } from '../middleware/auth.middleware';

const router = Router();

// Only ADMIN and MANAGER can access AI insights
router.get('/anomalies', async (req: AuthRequest, res: Response) => {
  if (req.user?.role !== 'ADMIN' && req.user?.role !== 'MANAGER') {
    return res.status(403).json({ error: 'Forbidden: Insufficient permissions for AI insights' });
  }
  try {
    const hours = req.query.hours ? parseInt(req.query.hours as string) : 24;
    const report = await AIService.detectAnomalies(hours);
    res.json(report);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/revenue-forecast', async (req: AuthRequest, res: Response) => {
  if (req.user?.role !== 'ADMIN' && req.user?.role !== 'MANAGER') {
    return res.status(403).json({ error: 'Forbidden: Insufficient permissions for AI insights' });
  }
  try {
    const report = await AIService.forecastRevenue();
    res.json(report);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
