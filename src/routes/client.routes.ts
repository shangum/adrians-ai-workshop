import { Router } from 'express';
import { ClientController } from '../controllers/client.controller';
import { validateRequest } from '../middleware/validate';
import { createClientSchema, updateClientSchema } from '../validators/client.validator';

const router = Router();
const clientController = new ClientController();

router.get('/', clientController.getClients);
router.get('/:id', clientController.getClient);
router.post('/', validateRequest(createClientSchema), clientController.createClient);
router.put('/:id', validateRequest(updateClientSchema), clientController.updateClient);
router.delete('/:id', clientController.archiveClient);

export default router;
