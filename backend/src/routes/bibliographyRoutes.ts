import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
  listReferences,
  createReference,
  updateReference,
  deleteReference,
  exportReferences,
  importReferences,
  suggestReadings,
  syncZotero,
} from '../controllers/bibliographyController';

const router = Router();

router.get('/project/:projectId', authenticate, listReferences);
router.post('/project/:projectId', authenticate, createReference);
router.put('/:referenceId', authenticate, updateReference);
router.delete('/:referenceId', authenticate, deleteReference);
router.get('/project/:projectId/export', authenticate, exportReferences);
router.post('/project/:projectId/import', authenticate, importReferences);
router.post('/project/:projectId/suggestions', authenticate, suggestReadings);
router.post('/project/:projectId/zotero', authenticate, syncZotero);

export default router;
