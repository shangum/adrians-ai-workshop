import { Request, Response } from 'express';
import { ClientService } from '../services/client.service';

const clientService = new ClientService();

export class ClientController {
  async getClients(req: Request, res: Response) {
    try {
      const clients = await clientService.getAllClients();
      res.json(clients);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch clients' });
    }
  }

  async getClient(req: Request, res: Response) {
    try {
      const client = await clientService.getClientById(req.params.id);
      if (!client) {
        res.status(404).json({ error: 'Client not found' });
        return;
      }
      res.json(client);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch client' });
    }
  }

  async createClient(req: Request, res: Response) {
    try {
      const client = await clientService.createClient(req.body);
      res.status(201).json(client);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to create client' });
    }
  }

  async updateClient(req: Request, res: Response) {
    try {
      const client = await clientService.updateClient(req.params.id, req.body);
      res.json(client);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to update client' });
    }
  }

  async archiveClient(req: Request, res: Response) {
    try {
      await clientService.archiveClient(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: 'Failed to archive client' });
    }
  }
}
