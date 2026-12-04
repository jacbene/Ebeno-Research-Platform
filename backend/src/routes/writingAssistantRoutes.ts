import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { getTemplates, checkConventions, generateAbstract } from '../controllers/writingAssistantController';

const router = Router();

router.get('/templates', authenticate, getTemplates);
router.post('/conventions', authenticate, checkConventions);
router.post('/abstract', authenticate, generateAbstract);

export default router;
