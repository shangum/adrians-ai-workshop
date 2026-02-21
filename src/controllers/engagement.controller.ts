import { Request, Response } from 'express';
import { EngagementService } from '../services/engagement.service';
import { AuthRequest } from '../middleware/auth.middleware';

const engagementService = new EngagementService();

export class EngagementController {
  async getEngagements(req: Request, res: Response) {
    try {
      const authReq = req as AuthRequest;
      const lineOfServiceId = authReq.user?.role === 'STAFF' ? authReq.user.lineOfServiceId : undefined;
      
      const engagements = await engagementService.getAllEngagements(lineOfServiceId || undefined);
      res.json(engagements);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch engagements' });
    }
  }

  async getEngagement(req: Request, res: Response) {
    try {
      const engagement = await engagementService.getEngagementById(req.params.id);
      if (!engagement) {
        res.status(404).json({ error: 'Engagement not found' });
        return;
      }
      res.json(engagement);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch engagement' });
    }
  }

  async createEngagement(req: Request, res: Response) {
    try {
      const engagement = await engagementService.createEngagement(req.body);
      res.status(201).json(engagement);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to create engagement' });
    }
  }

  async updateEngagement(req: Request, res: Response) {
    try {
      const engagement = await engagementService.updateEngagement(req.params.id, req.body);
      res.json(engagement);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to update engagement' });
    }
  }

  async deleteEngagement(req: Request, res: Response) {
    try {
      await engagementService.deleteEngagement(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to delete engagement' });
    }
  }

  async getEngagementsByClient(req: Request, res: Response) {
    try {
      const authReq = req as AuthRequest;
      const lineOfServiceId = authReq.user?.role === 'STAFF' ? authReq.user.lineOfServiceId : undefined;

      const engagements = await engagementService.getEngagementsByClient(req.params.clientId, lineOfServiceId || undefined);
      res.json(engagements);
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to fetch engagements for client' });
    }
  }
}
