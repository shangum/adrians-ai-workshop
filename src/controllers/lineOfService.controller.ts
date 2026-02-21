import type { Request, Response } from 'express';
import { LineOfServiceService } from '../services/lineOfService.service';

const lineOfServiceService = new LineOfServiceService();

export class LineOfServiceController {
  async getAllLinesOfService(req: Request, res: Response) {
    try {
      const lines = await lineOfServiceService.getAllLinesOfService();
      res.json(lines);
    } catch (error: any) {
        res.status(500).json({ error: 'Failed to fetch lines of service' });
    }
  }
}
