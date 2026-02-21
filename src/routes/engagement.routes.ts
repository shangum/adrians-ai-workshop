import { Router } from 'express';
import { EngagementController } from '../controllers/engagement.controller';
import { validateRequest } from '../middleware/validate';
import { createEngagementSchema, updateEngagementSchema } from '../validators/engagement.validator';

const router = Router();
const engagementController = new EngagementController();

router.get('/', engagementController.getEngagements);
router.get('/client/:clientId', engagementController.getEngagementsByClient);
router.get('/:id', engagementController.getEngagement);
router.post('/', validateRequest(createEngagementSchema), engagementController.createEngagement);
router.put('/:id', validateRequest(updateEngagementSchema), engagementController.updateEngagement);
router.delete('/:id', engagementController.deleteEngagement);

export default router;
