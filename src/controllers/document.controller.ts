import type { Request, Response } from 'express';
import { DocumentService } from '../services/document.service';
import { AuthRequest } from '../middleware/auth.middleware';

const documentService = new DocumentService();

export class DocumentController {
  async addDocumentMetadata(req: Request, res: Response) {
    try {
      const doc = await documentService.addDocumentMetadata(req.body);
      res.status(201).json(doc);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to add document metadata' });
    }
  }

  async getDocuments(req: Request, res: Response) {
    try {
      const user = (req as AuthRequest).user;
      const lineOfServiceId = user?.role === 'STAFF' ? user.lineOfServiceId || undefined : undefined;
      const { clientId, engagementId } = req.query;
      
      const docs = await documentService.getDocuments(
        { 
          clientId: typeof clientId === 'string' ? clientId : undefined,
          engagementId: typeof engagementId === 'string' ? engagementId : undefined
        }, 
        lineOfServiceId
      );
      res.json(docs);
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to fetch documents' });
    }
  }

  async getDocumentsForClient(req: Request, res: Response) {
    try {
      const user = (req as AuthRequest).user;
      const lineOfServiceId = user?.role === 'STAFF' ? user.lineOfServiceId || undefined : undefined;
      const docs = await documentService.getDocumentsForClient(req.params.clientId as string, lineOfServiceId);
      res.json(docs);
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to fetch documents for client' });
    }
  }

  async getDocumentsForEngagement(req: Request, res: Response) {
    try {
      const user = (req as AuthRequest).user;
      const lineOfServiceId = user?.role === 'STAFF' ? user.lineOfServiceId || undefined : undefined;
      const docs = await documentService.getDocumentsForEngagement(req.params.engagementId as string, lineOfServiceId);
      res.json(docs);
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to fetch documents for engagement' });
    }
  }

  async deleteDocumentMetadata(req: Request, res: Response) {
    try {
      await documentService.deleteDocumentMetadata(req.params.id as string);
      res.status(204).send();
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to delete document metadata' });
    }
  }
}
