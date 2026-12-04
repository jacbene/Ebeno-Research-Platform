import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
  listFieldNotes,
  createFieldNote,
  updateFieldNote,
  deleteFieldNote,
  syncFieldNotes,
} from '../controllers/fieldDataController';

const router = Router();

router.get('/project/:projectId', authenticate, listFieldNotes);
router.post('/', authenticate, createFieldNote);
router.put('/:id', authenticate, updateFieldNote);
router.delete('/:id', authenticate, deleteFieldNote);
router.post('/sync/:projectId', authenticate, syncFieldNotes);

export default router;
