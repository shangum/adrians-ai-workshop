import { Router } from 'express';
import { LineOfServiceController } from '../controllers/lineOfService.controller';

const router = Router();
const lineOfServiceController = new LineOfServiceController();

router.get('/', lineOfServiceController.getAllLinesOfService);

export default router;
