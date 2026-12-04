import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
  listSurveys,
  createSurvey,
  getSurveyPublic,
  submitSurvey,
  deleteSurvey,
  getSurveyResponses,
  submitInterviewResponse,
  analyzeSurvey,
} from '../controllers/surveyController';

const router = Router();

router.get('/public/:shareLink', getSurveyPublic);
router.post('/public/:shareLink/responses', submitSurvey);
router.get('/project/:projectId', authenticate, listSurveys);
router.post('/project/:projectId', authenticate, createSurvey);
router.delete('/:surveyId', authenticate, deleteSurvey);
router.get('/:surveyId/responses', authenticate, getSurveyResponses);
router.post('/:surveyId/interviews', authenticate, submitInterviewResponse);
router.post('/:surveyId/analyze', authenticate, analyzeSurvey);

export default router;
