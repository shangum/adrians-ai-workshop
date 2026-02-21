import { Router } from 'express';
import { DocumentController } from '../controllers/document.controller';
import { validateRequest } from '../middleware/validate';
import { createDocumentSchema } from '../validators/document.validator';

const router = Router();
const documentController = new DocumentController();

router.post('/', validateRequest(createDocumentSchema), documentController.addDocumentMetadata);
router.get('/', documentController.getDocuments);
router.get('/client/:clientId', documentController.getDocumentsForClient);
router.get('/engagement/:engagementId', documentController.getDocumentsForEngagement);
router.delete('/:id', documentController.deleteDocumentMetadata);

export default router;
