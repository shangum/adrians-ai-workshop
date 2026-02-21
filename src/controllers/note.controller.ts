import type { Request, Response } from 'express';
import { NoteService } from '../services/note.service';
import { AuthRequest } from '../middleware/auth.middleware';

const noteService = new NoteService();

export class NoteController {
  async createNote(req: Request, res: Response) {
    try {
      const note = await noteService.createNote(req.body);
      res.status(201).json(note);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to create note' });
    }
  }

  async getNotes(req: Request, res: Response) {
    try {
      const user = (req as AuthRequest).user;
      const lineOfServiceId = user?.role === 'STAFF' ? user.lineOfServiceId || undefined : undefined;
      const { clientId, engagementId } = req.query;
      
      const notes = await noteService.getNotes(
        { 
          clientId: typeof clientId === 'string' ? clientId : undefined,
          engagementId: typeof engagementId === 'string' ? engagementId : undefined
        }, 
        lineOfServiceId
      );
      res.json(notes);
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to fetch notes' });
    }
  }

  async getNotesForClient(req: Request, res: Response) {
    try {
      const user = (req as AuthRequest).user;
      const lineOfServiceId = user?.role === 'STAFF' ? user.lineOfServiceId || undefined : undefined;
      const notes = await noteService.getNotesForClient(req.params.clientId as string, lineOfServiceId);
      res.json(notes);
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to fetch notes for client' });
    }
  }

  async getNotesForEngagement(req: Request, res: Response) {
    try {
      const user = (req as AuthRequest).user;
      const lineOfServiceId = user?.role === 'STAFF' ? user.lineOfServiceId || undefined : undefined;
      const notes = await noteService.getNotesForEngagement(req.params.engagementId as string, lineOfServiceId);
      res.json(notes);
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to fetch notes for engagement' });
    }
  }

  async updateNote(req: Request, res: Response) {
    try {
      const note = await noteService.updateNote(req.params.id as string, req.body.content);
      res.json(note);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to update note' });
    }
  }

  async deleteNote(req: Request, res: Response) {
    try {
      await noteService.deleteNote(req.params.id as string);
      res.status(204).send();
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to delete note' });
    }
  }
}
