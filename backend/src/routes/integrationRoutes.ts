import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import integrationController from '../controllers/integrationController';

const router = Router();

router.post('/google-scholar/search', authenticate, integrationController.searchGoogleScholar.bind(integrationController));
router.post('/google-scholar/import', authenticate, integrationController.importFromGoogleScholar.bind(integrationController));
router.get('/orcid/:orcidId', authenticate, integrationController.getOrcidProfile.bind(integrationController));
router.post('/orcid/link', authenticate, integrationController.linkOrcidAccount.bind(integrationController));

export default router;
