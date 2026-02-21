
import { Request, Response } from 'express';
import { dashboardService } from '../services/dashboard.service';

export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const stats = await dashboardService.getStats();
    res.json(stats);
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard statistics' });
  }
};
