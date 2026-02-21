import { Router } from 'express';
import { NoteController } from '../controllers/note.controller';
import { validateRequest } from '../middleware/validate';
import { createNoteSchema, updateNoteSchema } from '../validators/note.validator';

const router = Router();
const noteController = new NoteController();

router.post('/', validateRequest(createNoteSchema), noteController.createNote);
router.get('/', noteController.getNotes);
router.get('/client/:clientId', noteController.getNotesForClient);
router.get('/engagement/:engagementId', noteController.getNotesForEngagement);
router.put('/:id', validateRequest(updateNoteSchema), noteController.updateNote);
router.delete('/:id', noteController.deleteNote);

export default router;
